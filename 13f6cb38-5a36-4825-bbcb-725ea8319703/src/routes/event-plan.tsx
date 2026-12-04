import { useState } from "react";
import type { Dispatch, SetStateAction } from "react";
import { attractions, entertainment } from "./catalog";
import type { Venue } from "./catalog";

type Settlement = { due?: string; amount?: number; paid?: string };
type Slot = { day: number; time: string; minutes: number };
export type Expense = {
  id: string; name: string; cat: string; cost: number; paid: number; perGuest?: number;
  calendarKey?: string; deposit?: Settlement; balance?: Settlement; slot?: Slot;
  receipt?: { date: string; amount: number; buyer: string; address: string };
};

export const expenseCost = (e: Expense, count: number) => Math.round((e.perGuest === undefined ? e.cost : e.perGuest * count) * 100) / 100;
export const openAmount = (e: Expense, count: number) => Math.round((expenseCost(e, count) - (e.deposit?.amount ?? 0)) * 100) / 100;
export const isPaid = (e: Expense, count: number) =>
  Boolean(e.balance?.paid && e.receipt?.amount === expenseCost(e, count) &&
    openAmount(e,count) >= 0 && (!e.deposit?.amount || e.deposit.paid));

const zone = "Europe/Warsaw";
const clock = new Intl.DateTimeFormat("sv-SE", {timeZone: zone, year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"});
const dayInWarsaw = () => clock.format(new Date()).slice(0,10);
const stamp = (date: Date) => date.toISOString().replaceAll(/[-:]/g,"").replace(/\.\d{3}Z$/,"Z");
const amount = (cost: number) => new Intl.NumberFormat("en-GB",{style:"currency",currency:"PLN"}).format(cost);

export function nextDay(date: string, days = 1) {
  const utc = new Date(date+"T00:00:00Z");
  utc.setUTCDate(utc.getUTCDate()+days);
  return Number.isNaN(+utc) ? "" : utc.toISOString().slice(0,10);
}
export function localInstant(date: string, time: string) {
  const local = date + " " + time;
  const wall = Date.parse(date + "T" + time + ":00Z");
  if (!Number.isFinite(wall)) return NaN;
  // Warsaw has UTC+01 and UTC+02. Choose the earlier instant in an autumn fold.
  return [2,1].map(offset=>wall-offset*3600000).find(instant=>clock.format(instant)===local) ?? NaN;
}
export function download(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(()=>URL.revokeObjectURL(url),30_000);
}
type CalendarEntry = { key: string; title: string; start: number|string; end: number|string; description?: string; location?: string };
const text = (value:string) => value.replaceAll("\\","\\\\").replaceAll(/\r\n|\r|\n/g,"\\n").replaceAll(/[,;]/g,match=>"\\"+match);
function fold(line: string) {
  const encoder = new TextEncoder();
  let bytes = 0, result = "";
  for (const char of line) {
    const size = encoder.encode(char).length;
    if (bytes+size>75) { result+="\r\n "; bytes=1; }
    result+=char;
    bytes+=size;
  }
  return result;
}
export function calendar(entries: CalendarEntry[], id: string) {
  const now=stamp(new Date());
  const period=(name:string,value:number|string)=>typeof value==="string" ?
    name+";VALUE=DATE:"+value.replaceAll("-","") : name+":"+stamp(new Date(value));
  return ["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Evently AI//Event Planner//EN","CALSCALE:GREGORIAN",
    ...entries.flatMap(e=>["BEGIN:VEVENT","UID:"+e.key+"-"+id+"@evently.example.com","DTSTAMP:"+now,
      period("DTSTART",e.start),period("DTEND",e.end),"SUMMARY:"+text(e.title),
      ...(e.description?["DESCRIPTION:"+text(e.description)]:[]),...(e.location?["LOCATION:"+text(e.location)]:[]),"END:VEVENT"]),
    "END:VCALENDAR"].map(fold).join("\r\n")+"\r\n";
}

export function markPaid(e: Expense, count: number, buyer: string, address: string): Expense {
  if(isPaid(e,count)) return {...e,paid:e.deposit?.paid ? e.deposit.amount??0 : 0,balance:{...e.balance,paid:undefined},receipt:undefined};
  if(openAmount(e,count)<0 || (e.deposit?.amount && !e.deposit.paid)) return e;
  const date=dayInWarsaw();
  const total=expenseCost(e,count);
  return {...e,paid:total,balance:{...e.balance,paid:date},receipt:{date,amount:total,buyer:buyer.trim()||"Event organizer (demo)",address:address.trim()||"Warsaw, Poland (demo)"}};
}

type PlanProps = {
  name:string; date:string; start:string; end:string; venue:Venue|null; count:number;
  expenses:Expense[]; setExpenses:Dispatch<SetStateAction<Expense[]>>; buyer:string; address:string;
  setBuyer:(v:string)=>void; setAddress:(v:string)=>void;
};
export function EventPlan({name,date,start,end,venue,count,expenses,setExpenses,buyer,address,setBuyer,setAddress}:PlanProps) {
  const [eventId]=useState(()=>crypto.randomUUID());
  const [confirmed,setConfirmed]=useState("");
  const [copyState,setCopyState]=useState("");
  const signature=JSON.stringify([name,date,start,end,venue?.id,count,expenses,buyer,address]);
  const next=end<start;
  const startAt=localInstant(date,start), endAt=localInstant(next?nextDay(date):date,end);
  const scheduled=expenses.filter(e=>e.cat===entertainment||e.cat===attractions).map(e=>{
    const slot=e.slot??{day:0,time:"",minutes:30};
    const at=localInstant(nextDay(date,slot.day),slot.time);
    return {e,slot,at,until:at+slot.minutes*60000};
  });
  const conflicts=scheduled.map(({e,at,until,slot})=>{
    if(!slot.time) return "Enter the start time.";
    if(!Number.isFinite(at)||at<startAt||until>endAt||until<=at||!Number.isInteger(slot.minutes)) return "Choose a valid time and duration within the event.";
    const other=scheduled.find(o=>o.e.id!==e.id&&at<o.until&&until>o.at);
    return other?"Overlaps with "+other.e.name+".":"";
  });
  const dateValid=Boolean(date&&start&&end&&start!==end&&Number.isFinite(startAt)&&Number.isFinite(endAt)&&endAt>startAt);
  const payments=expenses.flatMap(e=>[
    ...(e.deposit?.amount ? [{e,label:"Deposit",due:e.deposit.due,paid:e.deposit.paid,amount:e.deposit.amount}]:[]),
    {e,label:"Final payment",due:e.balance?.due,paid:isPaid(e,count)?e.balance?.paid:undefined,amount:openAmount(e,count)},
  ]);
  const paymentInvalid=payments.some(p=>!p.due||!Number.isFinite(p.amount)||p.amount<0)||
    expenses.some(e=>Boolean((e.deposit?.amount??0)<0||(e.deposit?.amount&&e.deposit.due&&e.balance?.due&&e.deposit.due>e.balance.due)));
  const ready=Boolean(venue&&expenses.some(e=>e.id==="venue")&&expenses.some(e=>e.id!=="venue")&&name.trim()&&dateValid&&!conflicts.some(Boolean)&&!paymentInvalid);
  const canExport=ready&&confirmed===signature;
  const location=venue ? venue.name+" · "+venue.location : "";
  const entries:CalendarEntry[]=[
    {key:"event",title:name,start:startAt,end:endAt,location},
    ...scheduled.map(({e,at,until})=>({key:"slot-"+(e.calendarKey??e.id),title:e.name,start:at,end:until,location})),
    ...payments.flatMap(p=>p.due?[{key:(p.e.calendarKey??p.e.id)+"-"+p.label.replaceAll(" ","-"),title:p.label+" · "+p.e.name,
      start:p.due,end:nextDay(p.due),description:amount(p.amount)+(p.paid?" · recorded paid":" · due")}]:[]),
  ];
  const reminderList=payments.filter(p=>!p.paid&&p.due).map(p=>p.due+" — "+p.label+" · "+p.e.name+" · "+amount(p.amount)).join("\n");
  function update(id:string, change:(e:Expense)=>Expense) {
    setExpenses(items=>items.map(e=>e.id===id?change(e):e));
  }
  function exportFile() {
    download(new Blob([calendar(entries,eventId)],{type:"text/calendar;charset=utf-8"}),"evently-plan.ics");
  }
  async function copyPayments(){
    try { await navigator.clipboard.writeText(reminderList); setCopyState("Copied."); }
    catch { setCopyState("Select and copy the list below."); }
  }
  return <>
    <div className="ev-heading"><div><h1>Schedule & payments</h1><p>{date || "Set a date in Overview"} · {start}–{end}{next?" next day":""} · Warsaw time</p></div></div>
    {!dateValid&&<p className="alert" role="status">Set a valid date and different start and end times in Overview. Times skipped by daylight saving are unavailable.</p>}
    <section className="ev-card evently-feature">
      <h2>Activity schedule</h2>
      {!scheduled.length&&<p className="muted">Add entertainment or an attraction from the marketplace.</p>}
      {scheduled.map(({e,slot},i)=><article className="task" key={e.id}>
        <b>{e.name}</b>
        <div className="filters">
          <label>Activity day<select value={slot.day} onChange={ev=>{const day=Number(ev.target.value);update(e.id,x=>({...x,slot:{...slot,day}}));}}><option value={0}>Event day</option>{(next||slot.day===1)&&<option value={1}>Next day</option>}</select></label>
          <label>Activity start<input type="time" value={slot.time} onInput={ev=>{const time=ev.target.value;update(e.id,x=>({...x,slot:{...slot,time}}));}}/></label>
          <label>Duration (minutes)<input type="number" min="1" max="1440" value={slot.minutes||""} onChange={ev=>{const minutes=Number(ev.target.value);update(e.id,x=>({...x,slot:{...slot,minutes}}));}}/></label>
        </div>
        {conflicts[i]&&<p className="danger small" role="status">{conflicts[i]}</p>}
      </article>)}
    </section>
    <section className="ev-card evently-feature">
      <h2>Payment deadlines</h2>
      {!expenses.length&&<p className="muted">Add your venue rental and services to the live budget.</p>}
      <div className="filters"><label>Document buyer<input maxLength={100} value={buyer} onChange={e=>setBuyer(e.target.value)}/></label><label>Buyer address<input maxLength={140} value={address} onChange={e=>setAddress(e.target.value)}/></label></div>
      {expenses.map(e=>{
        const cost=expenseCost(e,count), deposit=e.deposit??{}, balance=e.balance??{};
        const rest=openAmount(e,count), fullyPaid=isPaid(e,count), depositAmount=deposit.amount??0;
        const inconsistentPayment=Boolean(e.receipt&&!fullyPaid);
        const depositTooLate=Boolean(depositAmount&&deposit.due&&balance.due&&deposit.due>balance.due);
        return <article className="task" key={e.id}>
          <b>{e.name} · {amount(cost)}</b>
          <div className="filters">
            <label>Deposit amount (PLN)<input type="number" min="0" max={cost} step=".01" disabled={Boolean(deposit.paid||balance.paid)} value={deposit.amount??""} onChange={ev=>{const value=ev.target.value;update(e.id,x=>({...x,deposit:{...deposit,amount:value===""?undefined:Math.max(0,Math.round(Number(value)*100)/100)}}));}}/></label>
            {!!depositAmount&&<label>Deposit due<input type="date" value={deposit.due??""} onInput={ev=>{const due=ev.target.value;update(e.id,x=>({...x,deposit:{...deposit,due}}));}}/></label>}
            <label>Final payment due<input type="date" value={balance.due??""} onInput={ev=>{const due=ev.target.value;update(e.id,x=>({...x,balance:{...balance,due}}));}}/></label>
          </div>
          {depositTooLate&&<p className="danger small">The deposit must be due by the final payment deadline.</p>}
          {rest<0&&<p className="danger small">The deposit exceeds the current total. Adjust the deposit or expense amount.</p>}
          {inconsistentPayment&&<p className="danger small">The total changed after payment. Review and record the updated settlement.</p>}
          <div className="inline-buttons">
            {!!depositAmount&&<button className="outline" disabled={Boolean(balance.paid)||(!deposit.paid&&(rest<0||depositAmount<=0))} onClick={()=>update(e.id,x=>({...x,paid:deposit.paid?0:depositAmount,deposit:{...deposit,paid:deposit.paid?undefined:dayInWarsaw()}}))}>{deposit.paid?"Undo deposit paid":"Mark deposit paid"}</button>}
            <button className="approve" disabled={!fullyPaid&&(rest<0||Boolean(depositAmount&&!deposit.paid))} onClick={()=>update(e.id,x=>markPaid(x,count,buyer,address))}>{fullyPaid?"Mark unpaid":inconsistentPayment?"Record updated payment":"Mark paid"}</button>
            {inconsistentPayment&&<button className="outline" onClick={()=>update(e.id,x=>({...x,paid:deposit.paid?depositAmount:0,balance:{...balance,paid:undefined},receipt:undefined}))}>Undo payment record</button>}
          </div>
          <p className="small muted">{depositAmount>0&&<>Deposit {amount(depositAmount)} · {deposit.paid?"paid":"unpaid"} · </>}Final payment {amount(rest)} · {fullyPaid?"paid":"unpaid"}</p>
        </article>;
      })}
    </section>
    <section className="ev-card evently-feature">
      <h2>Confirm and export</h2>
      <p className="muted small">Add a venue rental and at least one service, then complete each activity time and payment deadline. Changes require a new confirmation.</p>
      <button className="approve" disabled={!ready||canExport} onClick={()=>{setConfirmed(signature);setCopyState("");}}>{canExport?"Details confirmed":"Confirm event details"}</button>
      {canExport&&<>
        <div className="inline-buttons evently-feature"><button className="primary" onClick={exportFile}>Download for Google Calendar (.ics)</button><button className="outline" onClick={exportFile}>Download for Apple Calendar (.ics)</button></div>
        <p className="small muted">In Google Calendar, use Settings → Import &amp; export. In Apple Calendar on Mac, use File → Import. The file contains separate entries for the event, activities and payment deadlines.</p>
        {reminderList&&<><h3>Apple Reminders</h3><p className="small muted">Copy the open payment list. In Reminders, create one reminder for each line and set its due date manually.</p><label>Open payment list<textarea readOnly rows={Math.min(6,payments.length)} value={reminderList}/></label><div className="inline-buttons"><button className="outline" onClick={copyPayments}>Copy payment list</button><span role="status">{copyState}</span></div></>}
      </>}
    </section>
  </>;
}
