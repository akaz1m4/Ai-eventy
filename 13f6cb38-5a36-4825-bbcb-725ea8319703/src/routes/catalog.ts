export const entertainment = "Tech & entertainment";
export const attractions = "Additional attractions / zones";
export const categories = ["Catering", entertainment, "Decor", attractions];

export type Vendor = {
  id: string; name: string; cat: string; detail: string; rating?: number;
  diets: string[]; price: number; unit: string; desc: string; style?: string;
  tier?: string; source?: string; city?: "Kraków";
};

const menus = {
  Polish: ["Seasonal vegetable pierogi", "Roasted vegetables and grains", "Beetroot and mushroom plates"],
  Italian: ["Herb polenta and grilled vegetables", "Tomato risotto", "White bean and vegetable antipasti"],
  Asian: ["Rice noodles with tofu", "Ginger rice and vegetable bowls", "Coconut vegetable curry"],
  International: ["Chickpea and quinoa bowls", "Lentil and roast vegetable plates", "Grilled vegetable mezze"],
  "Modern European": ["Roasted root vegetables and buckwheat", "Herb salad and braised lentils", "Mushroom and potato plates"],
};
const styles = ["Buffet", "Served dinner", "Finger food", "Cocktail", "Coffee break"];
const tiers = ["Budget", "Standard", "Premium"];
const studios = [
  ["Vistula Table Studio", "Warsaw Menu Lab", "Riverbank Kitchen Studio"],
  ["Olive Table Studio", "Porcini Menu Lab", "Basil Kitchen Studio"],
  ["Ginger Table Studio", "Jasmine Menu Lab", "Lotus Kitchen Studio"],
  ["Citrus Table Studio", "Cumin Menu Lab", "Juniper Kitchen Studio"],
  ["Harvest Table Studio", "Sorrel Menu Lab", "Orchard Kitchen Studio"],
];
export const extraCatering: Vendor[] = Object.entries(menus).flatMap(([detail, dishes], cuisine) =>
  styles.flatMap((style, service) => tiers.flatMap((tier, level) =>
    studios[cuisine].map((name, studio) => ({
      id: `menu-${cuisine}-${service}-${level}-${studio}`, name, cat: "Catering", detail,
      style, tier, price: [82, 110, 63, 76, 43][service] + level * 37 + cuisine * 4 + studio * 9,
      unit: "guest", diets: studio===2?[["GF","LF"],["LF","Vegan"],["GF","Vegan"]][service%3]:["GF","LF","Vegan"],
      desc: service === 4 ? "Fruit, gluten-free oat bites, coffee and plant milk." : dishes[(studio + level) % dishes.length] + ".",

    })),
  )),
);

const activities = [
  ["Reptile Education Studio", "Snake show", 2100, "A supervised educational presentation by specialist handlers."],
  ["Blue Note Vocal Studio", "Vocal performance", 2400, "Solo vocalist with a set tailored to the occasion."],
  ["Open Mic Collective", "Stand-up", 2000, "A host and a short comedy set tailored to the audience."],
  ["Motion Room", "Contemporary dance", 3400, "A choreographed contemporary dance performance."],
  ["Evening Keys", "Pianist", 1900, "Live piano for arrivals, dinner or a recital."],
  ["Runway Room", "Fashion show", 6800, "A coordinated runway presentation with lighting cues."],
  ["Biscuit Studio", "Cookie tasting", 850, "Four cookie styles and a guided tasting."],
  ["Cocoa Lab", "Chocolate workshop", 1900, "Guests pour, decorate and package their own chocolate."],
  ["Scent Table", "Perfume workshop", 2600, "Guests blend and bottle an individual fragrance."],
  ["Wine Table Studio", "Wine tasting", 2100, "A guided tasting for adults with an alcohol-free option."],
  ["Paper Light Studio", "Photo booth", 1200, "A staffed photo station with print keepsakes."],
  ["Botanical Table", "Terrarium workshop", 1700, "Guests assemble a small planted terrarium."],
] as const;
export const extraActivities: Vendor[] = activities.map(([name, detail, price, desc], i) => ({
  id: "activity-" + i, name, detail, price, desc, cat: i < 6 ? entertainment : attractions,
  unit: "event", diets: [],
}));

export type Venue = {
  id: string; name: string; location: string; lat?: number; lon?: number;
  source: string; venueType?: string; capacity?: number; price?: number;
  events?: string[]; tier?: string; city?: "Kraków";
};
const venueEntries = [
  ["Elektrownia Powiśle", "Dobra 42, Warsaw", "https://elektrowniapowisle.com/en/wydarzenia/", 260, 14500, "Historic / industrial"],
  ["POLIN · Muranów Conference Centre", "Mordechaja Anielewicza 6, Warsaw", "https://polin.pl/en", 350, 12500, "Conference / exhibition"],
  ["Polish History Museum · Conference Centre", "Gwardii 1, Warsaw", "https://muzhp.pl/en/conference-center", 460, 19000, "Conference / exhibition"],
  ["mysource Studio · Koneser", "Plac Konesera, Warsaw", "https://mysource.pl/studio", 80, 4900, "Historic / industrial"],
  ["Starlet Warsaw", "Centrum Praskie Koneser, Warsaw", "https://starletwarsaw.pl/kontakt/", 70, 5200, "Restaurant / private room"],
  ["National Museum in Warsaw", "Aleje Jerozolimskie 3, Warsaw", "https://mnw.pl/en/contact/contact-details", 150, 11500, "Conference / exhibition"],
] as const;
export const extraVenues: Venue[] = venueEntries.map(([name, location, source, capacity, price, venueType], i) => ({
  id: "warsaw-" + i, name, location, source, capacity, price, venueType,
  events: i === 1 || i === 2 || i === 5 ? ["Corporate Conference", "Gala"] :
    ["Corporate Conference", "Gala", "Birthday", "Wedding", "Prom / Studniówka"],
  tier: price >= 14500 ? "Premium" : "Standard",
}));

export const extraRestaurants: Vendor[] = [
  { id: "kieliszki", name: "Kieliszki na Próżnej", source: "https://kieliszkinaproznej.pl/", detail: "Polish", style: "Served dinner", price: 180, tier: "Premium", diets: ["LF", "Vegan"], desc: "Seasonal plated menu scenario for a private gathering." },
  { id: "belvedere-food", name: "Belvedere", source: "https://belvedere.com.pl/oferta-eventowa/", detail: "Modern European", style: "Cocktail", price: 200, tier: "Premium", diets: ["GF", "LF", "Vegan"], desc: "Canapé reception scenario with small sweet and savoury plates." },
  { id: "wieniawa-food", name: "U Wieniawy", source: "https://uwieniawy.pl/eventy/", detail: "Polish", style: "Served dinner", price: 165, tier: "Standard", diets: ["GF", "LF"], desc: "Three-course private dinner scenario inspired by classic Polish cooking." },
].map(v => ({...v, cat: "Catering", unit: "guest"}));

const krakowEventTypes = ["Corporate Conference", "Gala"];
export const krakowVenues: Venue[] = [
  { id: "krakow-0", name: "ICE Kraków Congress Centre", location: "ul. Marii Konopnickiej 17, Kraków", source: "https://icekrakow.pl/en/about-ice-krakow", capacity: 1200, price: 25000, venueType: "Conference / exhibition", events: krakowEventTypes, tier: "Premium", city: "Kraków" },
  { id: "krakow-1", name: "Fabryczna 13 · CKF_13", location: "ul. Fabryczna 13, Kraków", source: "https://fabryczna13.pl/miejsca/centrum-konferencyjne-ckf_13/", capacity: 420, price: 13000, venueType: "Conference / exhibition", events: krakowEventTypes, tier: "Standard", city: "Kraków" },
  { id: "krakow-2", name: "Stara Zajezdnia Kraków", location: "ul. Świętego Wawrzyńca 12, Kraków", source: "https://starazajezdniakrakow.pl/", capacity: 400, price: 7500, venueType: "Historic / industrial", events: [...krakowEventTypes,"Wedding","Birthday","Prom / Studniówka"], tier: "Standard", city: "Kraków" },
  { id: "krakow-3", name: "EXPO Kraków", location: "ul. Galicyjska 9, Kraków", source: "https://expokrakow.com/kontakt", capacity: 1800, price: 29000, venueType: "Conference / exhibition", events: krakowEventTypes, tier: "Premium", city: "Kraków" },
];

export const krakowRestaurants: Vendor[] = [
  { id:"krakow-4", name:"Wierzynek", source:"https://mshg.pl/en/our-restaurants/", detail:"Polish", style:"Served dinner", price:210, tier:"Premium", desc:"A seated banquet inspired by the historic Main Square dining rooms." },
  { id:"krakow-5", name:"Szara Gęś", source:"https://szarages.com/menu/", detail:"Modern European", style:"Served dinner", price:195, tier:"Premium", desc:"A modern Polish tasting dinner for a group in the Old Town." },
  { id:"krakow-6", name:"Pod Aniołami", source:"https://www.podaniolami.pl/en/contact/", detail:"Polish", style:"Served dinner", price:140, tier:"Standard", desc:"Traditional Polish dishes and a group dinner in vaulted cellars." },
  { id:"krakow-7", name:"La Campana", source:"https://mshg.pl/en/our-restaurants/", detail:"Italian", style:"Served dinner", price:145, tier:"Standard", desc:"An Italian group dinner on historic Kanonicza Street." },
].map(v=>({...v, cat:"Catering", unit:"guest", city:"Kraków", diets:[]}));

const knownAddresses: Record<string, string> = {
  c2: "ul. Szewska 10, Kraków",
  "krakow-4": "Rynek Główny 16, Kraków",
  "krakow-5": "Rynek Główny 17, Kraków",
  "krakow-6": "ul. Grodzka 35, Kraków",
  "krakow-7": "ul. Kanonicza 7, Kraków",
  c1: "Rynek Starego Miasta 27, Warsaw",
  kieliszki: "Próżna 12, Warsaw",
  "belvedere-food": "Agrykola 1, Warsaw",
  "wieniawa-food": "Plac Piłsudskiego 9, Warsaw",
};
const warsawStreets = ["Długa", "Mokotowska", "Puławska", "Marszałkowska", "Saska", "Polna", "Chmielna", "Kopernika", "Nowy Świat", "Grzybowska", "Targowa", "Wolska"];

export function profile(id: string, name: string, address?: string) {
  const identity = name.normalize("NFD").toLowerCase().replace(/ł/g,"l").replace(/[\u0300-\u036f]/g,"")
    .replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,55) || "event-partner";
  const seed = Array.from(identity).reduce((sum, char) => (Math.imul(sum, 31) + char.charCodeAt(0)) >>> 0, 0);
  const number = String(1000000 + seed % 9000000);
  return {
    rating: (4.2 + (seed % 8) / 10).toFixed(1),
    address: address || knownAddresses[id] || `ul. ${warsawStreets[seed % warsawStreets.length]} ${5 + seed % 74}, Warszawa`,
    email: `kontakt@${identity}.example`,
    phone: `+48 ${[30,40,90][seed % 3]} ${number.slice(0,3)} ${number.slice(3,5)} ${number.slice(5)}`,
  };
}

export const extraDecor: Vendor[] = [
  ["Peony & Petal", "Pink wedding florals", 4300, "Pink peony centrepieces and matching floral accents."],
  ["Ivory Arch Studio", "Draped wedding arch", 2800, "Ivory draping and floral accents on a freestanding arch."],
  ["Blue Hour Lighting", "Stage lighting décor", 3800, "Blue uplighting and a coordinated wash across the stage."],
  ["Air & Ribbon", "Balloon installations", 1850, "A pink and blue balloon arch with a photo backdrop."],
  ["Silver Table Studio", "Metallic dinner settings", 3900, "Silver accents, grey linens and coordinated place settings."],
  ["Afterlight Garden", "Garden lighting", 2900, "Warm fairy lights over outdoor reception tables."],
  ["Petal Wall Studio", "Floral backdrop", 3300, "A full-height flower wall for arrivals and portraits."],
  ["Slate Lounge", "Lounge styling", 4500, "Contemporary grey seating and coordinated low tables."],
  ["Aisle in Bloom", "Ceremony aisle", 3100, "Low floral arrangements and aisle accents."],
  ["Frost & Paper", "Menu and escort-card styling", 1400, "Custom frosted acrylic menus and escort cards."],
].map(([name,detail,price,desc],i) => ({
  id:"decor-"+i, name:String(name), detail:String(detail), price:Number(price), desc:String(desc),
  cat:"Decor", unit:"event", diets:[],
}));

export function recommend(venues: Venue[], vendors: Vendor[], kind: string, count: number, limit: number, price: (vendor: Vendor) => number) {
  const rooms = venues.filter(v => (v.capacity ?? 0) >= count && v.events?.includes(kind) && v.price !== undefined)
    .sort((a, b) => a.price! - b.price!);
  const menus = vendors.filter(v => v.cat === "Catering")
    .sort((a, b) => price(a) - price(b));
  const acts = vendors.filter(v => v.cat === entertainment).sort((a, b) => price(a) - price(b));
  const zones = vendors.filter(v => v.cat === attractions).sort((a, b) => price(a) - price(b));
  const preferences = kind === "Corporate Conference"
    ? ["Coffee break", "Stand-up", "Chocolate workshop"]
    : kind === "Birthday"
      ? ["Buffet", "Vocal performance", "Cookie tasting"]
      : ["Served dinner", "Pianist", "Wine tasting"];
  const scenarios = [
    { title: "Budget-friendly", menu: "Buffet", act: "", zone: "", room: 0 },
    { title: "Matched to your event", menu: preferences[0], act: preferences[1], zone: preferences[2], room: 1 },
    { title: "Interactive programme", menu: "Cocktail", act: "Contemporary dance", zone: "Perfume workshop", room: 2 },
  ];
  return scenarios.flatMap(({title, menu, act, zone, room}) => {
    const orderedMenus = [...menus.filter(v => v.style === menu), ...menus.filter(v => v.style !== menu)];
    const orderedActs = [...acts.filter(v => v.detail === act), ...acts.filter(v => v.detail !== act)];
    const orderedZones = [...zones.filter(v => v.detail === zone), ...zones.filter(v => v.detail !== zone)];
    const first = Math.min(room, rooms.length - 1);
    const orderedRooms = first < 0 ? [] : [...rooms.slice(first), ...rooms.slice(0, first)];
    const cheapestMenu = Math.min(...menus.map(v => price(v)));
    for (const venue of orderedRooms) {
      if (venue.price! + cheapestMenu * count + price(acts[0]) + price(zones[0]) > limit) continue;
      for (const catering of orderedMenus) for (const entertainment of orderedActs) {
        const base = venue.price! + price(catering) * count + price(entertainment);
        const attraction = orderedZones.find(v => base + price(v) <= limit);
        if (attraction) return [{ title, venue, vendors: [catering, entertainment, attraction], total: base + price(attraction) }];
      }
    }
    return [];
  }).filter((pkg, i, all) => all.findIndex(other => other.venue.id === pkg.venue.id &&
    other.vendors.every((v, j) => v.id === pkg.vendors[j].id)) === i);
}
