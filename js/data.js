// Road Diner – allt som går att räkna: mackarna längs vägen, byggnaderna, fordonen, personalen, målen och köpen.
// Texter skrivs som par [engelska, svenska]; de andra tretton språken ligger i js/i18n/<kod>.js.

// ---------- mackarna längs ökenvägen ----------
// mult: hur mycket allt kostar och betalar · stjarnor: stjärnor som krävs vid förra macken · pris: mynt för att öppna
export const MACKAR = [
  { id: 'kaktus', namn: ['Cactus Corner', 'Kaktushörnet'], mult: 1, stjarnor: 0, pris: 0, typer: ['bil', 'mc', 'husbil', 'pickup'] },
  { id: 'berg', namn: ['Mountain Pass', 'Bergspasset'], mult: 8, stjarnor: 10, pris: 60000, typer: ['bil', 'mc', 'husbil', 'jeep'] },
  { id: 'kust', namn: ['Coast Road', 'Kustvägen'], mult: 60, stjarnor: 10, pris: 900000, typer: ['bil', 'mc', 'husbil', 'surf'] },
  { id: 'stad', namn: ['Big City', 'Storstaden'], mult: 450, stjarnor: 10, pris: 12000000, typer: ['bil', 'mc', 'taxi', 'pickup'] },
];
export const STJARNOR_KRAV = 10;

// ---------- byggnaderna ----------
// bygg: pris att bygga (× mackens mult) · niva: grundpris för nivå 2 · steg: prisökning per nivå · max: högsta nivå
export const BYGG = {
  pump: { namn: ['Fuel Pumps', 'Pumparna'], ikon: 'pump', bygg: 0, niva: 30, steg: 1.42, max: 30,
    text: ['Faster fuelling and more coins for every tank.', 'Snabbare tankning och mer mynt för varje tank.'] },
  kassa: { namn: ['Till', 'Kassan'], ikon: 'kassa', bygg: 0, niva: 45, steg: 1.42, max: 30,
    text: ['Drivers pay faster and leave bigger tips.', 'Förarna betalar fortare och ger mer dricks.'] },
  diner: { namn: ['Diner', 'Dinern'], ikon: 'diner', bygg: 120, niva: 90, steg: 1.45, max: 30,
    text: ['Hungry drivers order pancakes and coffee. More tables and better food.', 'Hungriga förare beställer pannkakor och kaffe. Fler bord och godare mat.'] },
  kiosk: { namn: ['Snack Shop', 'Kiosken'], ikon: 'kiosk', bygg: 500, niva: 260, steg: 1.45, max: 30,
    text: ['Drivers grab snacks when they pay.', 'Förarna köper godis och läsk när de betalar.'] },
  verkstad: { namn: ['Garage', 'Verkstaden'], ikon: 'verkstad', bygg: 1800, niva: 900, steg: 1.46, max: 30,
    text: ['Smoking engines get fixed here, and repairs pay well.', 'Rykande motorer lagas här, och lagningar betalar bra.'] },
  dack: { namn: ['Tyre Shop', 'Däckbytet'], ikon: 'dack', bygg: 5500, niva: 2600, steg: 1.47, max: 30,
    text: ['Flat tyres get a new wheel.', 'Punkterade bilar får ett nytt däck.'] },
  ladd: { namn: ['EV Chargers', 'Laddstolparna'], ikon: 'ladd', bygg: 14000, niva: 6500, steg: 1.48, max: 30,
    text: ['Electric cars stop to charge, and their drivers love the diner.', 'Elbilar stannar och laddar, och förarna älskar dinern.'] },
  lastbil: { namn: ['Truck Stop', 'Lastbilsparkeringen'], ikon: 'lastbil', bygg: 38000, niva: 17000, steg: 1.5, max: 30,
    text: ['Big rigs park, fill up with diesel and eat a lot.', 'Långtradare parkerar, tankar diesel och äter mycket.'] },
};
export const BYGGORDNING = ['pump', 'kassa', 'diner', 'kiosk', 'verkstad', 'dack', 'ladd', 'lastbil'];
// fler pumpar: priset för pump nummer 2–5 (× mult)
export const PUMPPRIS = [0, 45, 420, 2800, 15000];
export const MAX_PUMPAR = 5;
export const LADDPLATSER = 2, LASTBILSPLATSER = 3;

// nivåns pris (× mult). n = nuvarande nivå (1 = byggd)
export const nivaPris = (k, n, mult) => Math.round(BYGG[k].niva * Math.pow(BYGG[k].steg, n - 1) * mult);
export const byggPris = (k, mult) => Math.round(BYGG[k].bygg * mult);

// ---------- vad en nivå ger ----------
export const tankTid = (n) => Math.max(1.4, 5.5 * Math.pow(0.93, n - 1));            // sekunder per tank
export const betalTid = (n) => Math.max(0.6, 2.2 * Math.pow(0.92, n - 1));           // sekunder i kassan
export const lagaTid = (n) => Math.max(1.2, 4.5 * Math.pow(0.93, n - 1));
export const laddTid = (n) => Math.max(3, 10 * Math.pow(0.94, n - 1));
export const prisF = (n) => 1 + 0.22 * (n - 1);                                      // allt betalar mer per nivå
export const borden = (n) => Math.min(6, 2 + Math.floor((n + 1) / 3));               // bord i dinern
export const kioskChans = (n) => Math.min(0.85, 0.4 + 0.02 * n);
export const dricksF = (n) => 1 + 0.05 * (n - 1);

// grundpris i mynt (× mult × nivå)
export const PRIS = { tank: 7, maltid: 9, kaffe: 4, godis: 4, laga: 30, dack: 24, ladd: 16, diesel: 26, parkering: 12 };

// ---------- fordonen ----------
// tank: hur mycket bränsle (× tankpriset och × tanktiden) · vikt: hur ofta · hunger: chans att gå till dinern
export const FORDON = {
  bil: { namn: ['car', 'bil'], tank: 1, vikt: 10, hunger: 0.45, langd: 24 },
  mc: { namn: ['motorbike', 'motorcykel'], tank: 0.55, vikt: 4, hunger: 0.35, langd: 16 },
  husbil: { namn: ['camper', 'husbil'], tank: 2, vikt: 3, hunger: 0.75, langd: 32 },
  pickup: { namn: ['pickup', 'pickup'], tank: 1.4, vikt: 5, hunger: 0.5, langd: 26 },
  jeep: { namn: ['jeep', 'jeep'], tank: 1.3, vikt: 5, hunger: 0.45, langd: 24 },
  surf: { namn: ['surf van', 'surfbuss'], tank: 1.7, vikt: 5, hunger: 0.7, langd: 28 },
  taxi: { namn: ['taxi', 'taxi'], tank: 1.1, vikt: 6, hunger: 0.3, langd: 24 },
  elbil: { namn: ['electric car', 'elbil'], tank: 1, vikt: 0, hunger: 0.9, langd: 24 },
  lastbil: { namn: ['big rig', 'långtradare'], tank: 3, vikt: 0, hunger: 1, langd: 46 },
  veteran: { namn: ['vintage car', 'veteranbil'], tank: 1.2, vikt: 0, hunger: 0.8, langd: 26 },
};
export const BILFARGER = [0xe0503a, 0xf6d050, 0x4fa3a0, 0x5a90dc, 0xf0e4cc, 0x86c04a, 0xf08a50, 0xa874d0];

// ---------- personalen ----------
// pris × mult. Utan dem trycker spelaren själv; med dem sköts det av sig självt.
export const PERSONAL = {
  pumpis: { namn: ['Pump Attendant', 'Pumpskötare'], bygg: 'pump', pris: 160,
    text: ['Starts every tank by herself.', 'Startar varje tankning själv.'], figur: 'pumpis' },
  servitris: { namn: ['Waitress', 'Servitris'], bygg: 'diner', pris: 650,
    text: ['Serves pancakes and coffee without a tap.', 'Serverar pannkakor och kaffe utan att du trycker.'], figur: 'servitris' },
  mekaniker: { namn: ['Mechanic', 'Mekaniker'], bygg: 'verkstad', pris: 4200,
    text: ['Fixes smoking engines and flat tyres by himself.', 'Lagar rykande motorer och punkteringar själv.'], figur: 'mekaniker' },
  dieselkille: { namn: ['Diesel Guy', 'Dieselkille'], bygg: 'lastbil', pris: 30000,
    text: ['Fills up the big rigs by himself.', 'Tankar långtradarna själv.'], figur: 'dieselkille' },
  forestandare: { namn: ['Station Manager', 'Föreståndare'], bygg: null, pris: 1200,
    text: ['Runs the station while you are away: up to 8 hours of income.', 'Sköter macken när du är borta: upp till 8 timmars intäkt.'], figur: 'forestandare' },
};
export const PERSONALORDNING = ['pumpis', 'servitris', 'forestandare', 'mekaniker', 'dieselkille'];
export const BORTA_H = 8, NATT_H = 24, BORTA_ANDEL = 0.6;

// ---------- målen (stjärnorna) ----------
// typ: vad som räknas · n: hur många (× skala per mack) · bara visa när villkoret finns
export const MAL = [
  { id: 'tanka1', typ: 'tank', n: 8, text: ['Fill up {0} vehicles', 'Tanka {0} fordon'] },
  { id: 'pump2', typ: 'pumpar', n: 2, text: ['Buy a second pump', 'Köp en andra pump'] },
  { id: 'diner', typ: 'bygg:diner', n: 1, text: ['Open the diner', 'Öppna dinern'] },
  { id: 'mat1', typ: 'mat', n: 10, text: ['Serve {0} meals', 'Servera {0} måltider'] },
  { id: 'pumpis', typ: 'anstall:pumpis', n: 1, text: ['Hire a pump attendant', 'Anställ en pumpskötare'] },
  { id: 'husbil', typ: 'tank:husbil', n: 6, text: ['Fill up {0} campers', 'Tanka {0} husbilar'] },
  { id: 'kiosk', typ: 'bygg:kiosk', n: 1, text: ['Open the snack shop', 'Öppna kiosken'] },
  { id: 'pumpniva', typ: 'niva:pump', n: 5, text: ['Upgrade the pumps to level {0}', 'Uppgradera pumparna till nivå {0}'] },
  { id: 'forest', typ: 'anstall:forestandare', n: 1, text: ['Hire a station manager', 'Anställ en föreståndare'] },
  { id: 'verkstad', typ: 'bygg:verkstad', n: 1, text: ['Open the garage', 'Öppna verkstaden'] },
  { id: 'laga', typ: 'laga', n: 8, text: ['Fix {0} cars', 'Laga {0} bilar'] },
  { id: 'pump4', typ: 'pumpar', n: 4, text: ['Have 4 pumps', 'Ha 4 pumpar'] },
  { id: 'dack', typ: 'bygg:dack', n: 1, text: ['Open the tyre shop', 'Öppna däckbytet'] },
  { id: 'tjana', typ: 'tjana', n: 15000, text: ['Earn {0} coins', 'Tjäna {0} mynt'] },
  { id: 'ladd', typ: 'bygg:ladd', n: 1, text: ['Build the EV chargers', 'Bygg laddstolparna'] },
  { id: 'elbil', typ: 'tank:elbil', n: 10, text: ['Charge {0} electric cars', 'Ladda {0} elbilar'] },
  { id: 'lastbil', typ: 'bygg:lastbil', n: 1, text: ['Build the truck stop', 'Bygg lastbilsparkeringen'] },
  { id: 'trucks', typ: 'tank:lastbil', n: 6, text: ['Fill up {0} big rigs', 'Tanka {0} långtradare'] },
  { id: 'pump5', typ: 'pumpar', n: 5, text: ['Have 5 pumps', 'Ha 5 pumpar'] },
  { id: 'dinerniva', typ: 'niva:diner', n: 10, text: ['Upgrade the diner to level {0}', 'Uppgradera dinern till nivå {0}'] },
];
export const MAL_GEMS = 5;   // ädelstenar per klart mål (plus en stjärna)
// räknade mål växer med macken (andra macken vill ha fler bilar), mynt med mult
export const malN = (m, mack) => (m.typ === 'tjana' ? Math.round(m.n * MACKAR[mack].mult) : /^(tank|mat|laga)/.test(m.typ) ? Math.round(m.n * (1 + 0.5 * mack)) : m.n);

// ---------- dagens mål (tre om dagen, samma för alla den dagen) ----------
export const DAGSMAL = [
  { typ: 'tank', n: 25, text: ['Fill up {0} vehicles today', 'Tanka {0} fordon i dag'] },
  { typ: 'tank:husbil', n: 8, text: ['Fill up {0} campers today', 'Tanka {0} husbilar i dag'] },
  { typ: 'tank:mc', n: 8, text: ['Fill up {0} motorbikes today', 'Tanka {0} motorcyklar i dag'] },
  { typ: 'mat', n: 15, text: ['Serve {0} meals today', 'Servera {0} måltider i dag'] },
  { typ: 'kaffe', n: 10, text: ['Pour {0} cups of coffee today', 'Häll upp {0} koppar kaffe i dag'] },
  { typ: 'pannkaka', n: 10, text: ['Serve {0} pancakes today', 'Servera {0} pannkakor i dag'] },
  { typ: 'tryck', n: 40, text: ['Help out {0} times by hand', 'Hjälp till {0} gånger för hand'] },
  { typ: 'uppgr', n: 3, text: ['Make {0} upgrades today', 'Gör {0} uppgraderingar i dag'] },
];
export const DAGSMAL_GEMS = [6, 10, 15];

// ---------- dagens gåva: sju kort ----------
// typ mynt = så många minuter av mackens intäkt (minst min × mult) · gems = ädelstenar · boost = minuter dubbel intäkt
export const GAVOR = [
  { typ: 'mynt', min: 3, minst: 60 }, { typ: 'gems', n: 10 }, { typ: 'mynt', min: 5, minst: 120 }, { typ: 'gems', n: 15 },
  { typ: 'boost', min: 15 }, { typ: 'mynt', min: 10, minst: 300 }, { typ: 'gems', n: 40 },
];

// ---------- veckans händelse på vägen (torsdag–söndag) ----------
export const HANDELSER = [
  { id: 'karavan', typ: 'husbil', namn: ['Camper Caravan', 'Husbilskaravanen'], text: ['Campers everywhere, and they tip double!', 'Husbilar överallt, och de ger dubbel dricks!'], mal: 20 },
  { id: 'rally', typ: 'veteran', namn: ['Vintage Car Rally', 'Veteranbilsrallyt'], text: ['Shiny vintage cars roll in and pay triple!', 'Blanka veteranbilar rullar in och betalar trefaldigt!'], mal: 15 },
  { id: 'konvoj', typ: 'lastbil', namn: ['Truck Convoy', 'Lastbilskonvojen'], text: ['A convoy of hungry truckers. The diner pays double!', 'En konvoj hungriga chaufförer. Dinern betalar dubbelt!'], mal: 12 },
];
export const HANDELSE_GEMS = 30;

// ---------- ädelstenar ----------
export const BOOST_MIN = 30, BOOST_GEMS = 25;       // dubbel intäkt i 30 minuter
export const SACK_MIN = 20, SACK_GEMS = 20;         // en säck med 20 minuters intäkt
export const KARAVAN_GEMS = 12;                      // fem husbilar på en gång
export const gemsForMynt = (brist, takt) => Math.max(2, Math.ceil(brist / Math.max(1, takt * 60) * 2));   // 1 ädelsten ≈ en halv minut

// ---------- köpen i App Store (priser i USD, USA som basland; BESLUT.md 2026-12-21) ----------
export const KOP = {
  roadtrip: { namn: ['Road Trip Pack', 'Roadtrip-paketet'], text: ['50 gems, a golden pump that fuels twice as fast and 2 hours of double income.', '50 ädelstenar, en guldpump som tankar dubbelt så snabbt och 2 timmar dubbel intäkt.'], usd: '$1.99', gems: 50 },
  dubbel: { namn: ['Double Till', 'Dubbel kassa'], text: ['All income doubled, forever.', 'All intäkt dubblas, för alltid.'], usd: '$4.99' },
  natt: { namn: ['Night Shift', 'Nattskiftet'], text: ['Your manager earns for 24 hours while you are away instead of 8.', 'Föreståndaren tjänar i 24 timmar när du är borta i stället för 8.'], usd: '$2.99' },
  gems80: { namn: ['Handful of Gems', 'Näve ädelstenar'], text: ['80 gems.', '80 ädelstenar.'], usd: '$0.99', gems: 80, forbruk: true },
  gems250: { namn: ['Bag of Gems', 'Påse ädelstenar'], text: ['250 gems.', '250 ädelstenar.'], usd: '$2.99', gems: 250, forbruk: true, popular: true },
  gems1300: { namn: ['Chest of Gems', 'Kista ädelstenar'], text: ['1,300 gems.', '1 300 ädelstenar.'], usd: '$9.99', gems: 1300, forbruk: true, varde: true },
  allt: { namn: ['The Whole Road', 'Hela vägen'], text: ['Double Till, Night Shift, 3,000 gems, neon signs and vintage cars as customers.', 'Dubbel kassa, Nattskiftet, 3 000 ädelstenar, neonskyltar och veteranbilar som kunder.'], usd: '$19.99', gems: 3000, basta: true },
};
export const KOPORDNING = ['allt', 'roadtrip', 'dubbel', 'natt', 'gems250', 'gems1300', 'gems80'];
