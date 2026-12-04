import pdfMake from "pdfmake/build/pdfmake";
import fonts from "pdfmake/build/vfs_fonts";
import { download, isPaid } from "./event-plan";
import type { Expense } from "./event-plan";

const disclaimer = "PRO FORMA / DOKUMENT DEMONSTRACYJNY – NIE JEST FAKTURĄ VAT";
const money = (value: number) => value.toLocaleString("en-GB",{minimumFractionDigits:2,maximumFractionDigits:2})+" PLN";
const blue="#243B67", slate="#475569";

export function createDocument(expense: Expense, count: number, event: string, date: string) {
  const receipt=expense.receipt;
  if(!receipt||!isPaid(expense,count)) return;
  const number="EV-DEMO-"+receipt.date.replaceAll("-","")+"-"+(expense.calendarKey??expense.id).toUpperCase();
  const gross=receipt.amount;
  const net=Math.round(gross/1.23*100)/100;
  const vat=Math.round((gross-net)*100)/100;
  const quantity=expense.perGuest===undefined?1:count;
  const unit=expense.perGuest??gross;
  pdfMake.addVirtualFileSystem(fonts);
  const doc=pdfMake.createPdf({
    pageSize:"A4",pageMargins:[44,45,44,55],
    info:{title:number,author:"Evently AI",subject:"Demonstration pro forma"},
    defaultStyle:{fontSize:10,color:"#17253D"},
    footer:{text:"Evently AI  /  Demonstration document  /  No payment requested",alignment:"center",fontSize:9,color:slate,margin:[0,14,0,0]},
    content:[
      {text:"Evently AI",color:blue,fontSize:12,bold:true,margin:[0,0,0,12]},
      {text:"Pro forma",fontSize:32,bold:true,color:blue,margin:[0,0,0,7]},
      {table:{widths:["*"],body:[[{text:disclaimer,bold:true,fontSize:10,color:"#6B204E",fillColor:"#FCE7F3",margin:[6,5,6,5]}]]},layout:"noBorders",margin:[0,0,0,20]},
      {columns:[{stack:[{text:"DOCUMENT NUMBER",bold:true,fontSize:9,color:slate},number]},
        {stack:[{text:"ISSUED / RECORDED PAID",bold:true,fontSize:9,color:slate},receipt.date]},
        {stack:[{text:"EVENT DATE",bold:true,fontSize:9,color:slate},date||"Not set"]}],columnGap:12,margin:[0,0,0,24]},
      {columns:[{stack:[{text:"SELLER · FICTIONAL",bold:true,fontSize:9,color:slate},"Evently Demo Services","Warsaw, Poland (demo)","billing@example.com"],width:"*"},
        {stack:[{text:"BUYER",bold:true,fontSize:9,color:slate},receipt.buyer,receipt.address],width:"*"}],columnGap:20,margin:[0,0,0,24]},
      {text:event||"Untitled event",fontSize:16,bold:true,margin:[0,0,0,12]},
      {table:{headerRows:1,widths:["*",38,78,84],body:[
        ["Service scenario","Qty","Unit price","Gross"].map(text=>({text,bold:true,color:"white",fillColor:blue,margin:[3,5]})),
        [{text:expense.name+"\n"+expense.cat,margin:[3,6]},
          {text:String(quantity),alignment:"right",margin:[3,6]},
          {text:money(unit),alignment:"right",margin:[3,6]},
          {text:money(gross),alignment:"right",margin:[3,6]}],
      ]},layout:"lightHorizontalLines",margin:[0,0,0,18]},
      {columns:[{text:"The named service is a planning reference. The seller above is fictional. VAT is simulated for illustration.",fontSize:9,color:slate},
        {width:238,table:{widths:["*",84],body:[
          ["Simulated net",{text:money(net),alignment:"right"}],
          ["Simulated VAT (23%)",{text:money(vat),alignment:"right"}],
          [{text:"Demo gross total",bold:true,fillColor:"#EAF1FB"},{text:money(gross),alignment:"right",bold:true,fillColor:"#EAF1FB"}],
          ["Amount due",{text:money(0),alignment:"right"}],
        ]},layout:"lightHorizontalLines"}],columnGap:18},
    ],
  });
  return {doc,number};
}

export function downloadDocument(expense: Expense, count: number, event: string, date: string) {
  const result=createDocument(expense,count,event,date);
  if(result) result.doc.getBlob((blob:Blob)=>download(blob,result.number+".pdf"));
}
