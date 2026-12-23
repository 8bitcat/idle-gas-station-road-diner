// Road Diner – allt som går att räkna: mackarna längs vägen, byggnaderna, fordonen, personalen, målen och köpen.
// Texter skrivs som par [engelska, svenska]; de andra tretton språken ligger i js/i18n/<kod>.js.

import { NYTT } from './config.js';

// ---------- mackarna längs ökenvägen ----------
// mult: hur mycket allt betalar · kost: hur mycket dyrare allt på macken är än det den betalar (balansen 2026-12-23)
// stjarnor: stjärnor som krävs vid förra macken · pris: mynt för att öppna · pris0: priset i 1.0, för den som redan sparade till den
export const MACKAR = [
  { id: 'kaktus', namn: ['Cactus Corner', 'Kaktushörnet'], mult: 1, kost: 1.5, stjarnor: 0, pris: 0, pris0: 0, typer: ['bil', 'mc', 'husbil', 'pickup'] },
  { id: 'berg', namn: ['Mountain Pass', 'Bergspasset'], mult: 8, kost: 2.5, stjarnor: 10, pris: 150000, pris0: 60000, typer: ['bil', 'mc', 'husbil', 'jeep'] },
  { id: 'kust', namn: ['Coast Road', 'Kustvägen'], mult: 60, kost: 4, stjarnor: 10, pris: 3000000, pris0: 900000, typer: ['bil', 'mc', 'husbil', 'surf'] },
  { id: 'stad', namn: ['Big City', 'Storstaden'], mult: 450, kost: 9.5, stjarnor: 10, pris: 70000000, pris0: 12000000, typer: ['bil', 'mc', 'taxi', 'pickup'] },
];
export const STJARNOR_KRAV = 10;
export const KOST_FRAN = 500;

// ---------- stationerna och husen (spelaren placerar ut allt på rutnätet) ----------
// w×h: rutor · bygg: pris för den första (× mult) · fler: pris för nästa av samma slag · max: hur många
// niva/steg: pris för nivå 2 och ökningen per nivå (nivån gäller alla av samma slag) · typ: hur bilarna använder den
//   'pump' en ruta, bilen ställer sig bredvid · 'hall' bilen kör in i huset · 'hus' förarna går in genom dörren
//   'plan' lastbilen parkerar på ytan · 'dekor' pynt som ger lite mer dricks · 'vag' infart och utfart
export const BYGG = {
  bensin: { namn: ['Petrol Pump', 'Bensinpump'], ikon: 'droppe', w: 1, h: 1, typ: 'pump', bygg: 0, fler: [45, 420, 2800], max: 4, niva: 30, steg: 1.42,
    text: ['Cars and motorbikes fill up with petrol here.', 'Bilar och motorcyklar tankar bensin här.'] },
  diesel: { namn: ['Diesel Pump', 'Dieselpump'], ikon: 'diesel', w: 1, h: 1, typ: 'pump', bygg: 260, fler: [1600, 9000], max: 3, niva: 140, steg: 1.44,
    text: ['Pickups, campers and big rigs fill up with diesel.', 'Pickuper, husbilar och långtradare tankar diesel.'] },
  ladd: { namn: ['EV Charger', 'Laddstolpe'], ikon: 'ladd', w: 1, h: 1, typ: 'pump', bygg: 3500, fler: [9000, 30000], max: 3, niva: 1800, steg: 1.46,
    text: ['Electric cars charge here, and their drivers love the diner.', 'Elbilar laddar här, och förarna älskar dinern.'] },
  luft: { namn: ['Air Station', 'Luftstation'], ikon: 'luft', w: 1, h: 1, typ: 'pump', bygg: 140, fler: [2200], max: 2, niva: 80, steg: 1.42,
    text: ['Soft tyres get pumped up. Quick coins!', 'Mjuka däck pumpas upp. Snabba mynt!'] },
  tvatt: { namn: ['Car Wash', 'Biltvätt'], ikon: 'tvatt', w: 3, h: 2, typ: 'hall', bygg: 1100, fler: [], max: 1, niva: 600, steg: 1.45,
    text: ['Dusty cars drive in for foam and brushes.', 'Dammiga bilar kör in för skum och borstar.'] },
  verkstad: { namn: ['Garage', 'Verkstad'], ikon: 'verkstad', w: 3, h: 2, typ: 'hall', bygg: 2400, fler: [], max: 1, niva: 1200, steg: 1.46,
    text: ['Smoking engines get fixed, and repairs pay well.', 'Rykande motorer lagas, och lagningar betalar bra.'] },
  kiosk: { namn: ['Shop & Till', 'Kiosk och kassa'], ikon: 'kassa', w: 4, h: 2, typ: 'hus', dorr: 2, bygg: 0, fler: [], max: 1, niva: 45, steg: 1.42,
    text: ['Drivers pay here, tip more and grab snacks.', 'Förarna betalar här, ger mer dricks och köper godis.'] },
  diner: { namn: ['Diner', 'Diner'], ikon: 'diner', w: 6, h: 3, typ: 'hus', dorr: 3, bygg: 120, fler: [], max: 1, niva: 90, steg: 1.45,
    text: ['Hungry drivers order pancakes and coffee. More tables and better food.', 'Hungriga förare beställer pannkakor och kaffe. Fler bord och godare mat.'] },
  lastbil: { namn: ['Truck Stop', 'Lastbilsparkering'], ikon: 'lastbil', w: 4, h: 2, typ: 'plan', bygg: 14000, fler: [40000], max: 2, niva: 6000, steg: 1.48,
    text: ['Big rigs park here and the truckers eat a lot.', 'Långtradare parkerar här och chaufförerna äter mycket.'] },
};
export const BYGGORDNING = ['bensin', 'kiosk', 'diner', 'luft', 'diesel', 'tvatt', 'verkstad', 'ladd', 'lastbil'];
// pynt: en ruta var, +1 % dricks var (högst +20 %)
export const DEKOR = {
  kaktus: { namn: ['Cactus', 'Kaktus'], pris: 40 }, blommor: { namn: ['Flower Box', 'Blomlåda'], pris: 60 },
  bank: { namn: ['Bench', 'Bänk'], pris: 80 }, lykta: { namn: ['Street Lamp', 'Gatlykta'], pris: 120 },
  skylt: { namn: ['Route Sign', 'Vägskylt'], pris: 150 }, palm: { namn: ['Palm Tree', 'Palm'], pris: 220 },
};
export const DEKORORDNING = ['kaktus', 'blommor', 'bank', 'lykta', 'skylt', 'palm'];
export const RUTA = 16, KOLS = 13, RADER = 13;

export const MAXNIVA = 40;
// delbelöningar på vägen mot nästa mack, när stjärnorna är klara: [andel av priset, ädelstenar] (rapporten m9: 25 000 och 45 000 av 60 000)
export const DELMAL = [[25 / 60, 5], [45 / 60, 10]];
// nivåns pris (× mult). n = nuvarande nivå (1 = byggd)
export const nivaPris = (k, n, mult) => Math.round(BYGG[k].niva * Math.pow(BYGG[k].steg, n - 1) * mult);
// priset för nästa av samma slag (antal = hur många som redan står)
export const byggPris = (k, antal, mult) => Math.round((antal === 0 ? BYGG[k].bygg : BYGG[k].fler[antal - 1] ?? Infinity) * mult);

// ---------- vad en nivå ger ----------
export const tankTid = (n) => Math.max(1.4, 5.5 * Math.pow(0.93, n - 1));            // sekunder per tank
export const betalTid = (n) => Math.max(0.4, 1.6 * Math.pow(0.92, n - 1));           // sekunder i kassan
export const lagaTid = (n) => Math.max(1.2, 4.5 * Math.pow(0.93, n - 1));
export const laddTid = (n) => Math.max(3, 10 * Math.pow(0.94, n - 1));
export const luftTid = (n) => Math.max(0.8, 2.6 * Math.pow(0.93, n - 1));
export const tvattTid = (n) => Math.max(1.5, 5 * Math.pow(0.93, n - 1));
// milstolpar (rapporten s1): vid nivå 10, 25 och 40 dubblas stationens betalning
export const MILSTOLPAR = NYTT ? [10, 25, 40] : [];
export const milstolpF = (n) => 2 ** MILSTOLPAR.filter((m) => n >= m).length;
export const prisF = (n) => (1 + 0.22 * (n - 1)) * milstolpF(n);                     // allt betalar mer per nivå
export const borden = (n) => Math.min(6, 2 + Math.floor((n + 1) / 3));               // bord i dinern
export const kioskChans = (n) => Math.min(0.85, 0.3 + 0.03 * n);
export const dricksF = (n) => 1 + 0.05 * (n - 1);

// grundpris i mynt (× mult × nivå)
// dinerns meny (rapporten s6): kaffe och pannkakor från start, resten låses upp i dinerns ruta för mynt (× mult)
// när dinern nått nivån. pris = vad gästen betalar (× dinerns prisF, mult, natt osv.)
export const MENY = {
  kaffe: { namn: ['Coffee', 'Kaffe'], pris: 4 },
  pannkaka: { namn: ['Pancakes', 'Pannkakor'], pris: 9 },
  burgare: { namn: ['Burger', 'Hamburgare'], pris: 15, niva: 4, kost: 1500 },
  paj: { namn: ['Apple Pie', 'Äppelpaj'], pris: 22, niva: 8, kost: 9000 },
  shake: { namn: ['Milkshake', 'Milkshake'], pris: 30, niva: 12, kost: 40000 },
};
export const MENYORDNING = ['kaffe', 'pannkaka', 'burgare', 'paj', 'shake'].filter((r) => NYTT || !MENY[r].kost);
export const PRIS = { tank: 7, diesel: 9, maltid: 9, kaffe: 4, godis: 3, laga: 30, ladd: 16, luft: 3, tvatt: 14, parkering: 20 };

// ---------- fordonen ----------
// tank: hur mycket bränsle (× tankpriset och × tanktiden) · vikt: hur ofta · hunger: chans att gå till dinern
export const FORDON = {
  bil: { namn: ['car', 'bil'], bransle: 'bensin', tank: 1, vikt: 10, hunger: 0.45, langd: 24 },
  mc: { namn: ['motorbike', 'motorcykel'], bransle: 'bensin', tank: 0.55, vikt: 4, hunger: 0.35, langd: 16 },
  husbil: { namn: ['camper', 'husbil'], bransle: 'diesel', tank: 2, vikt: 3, hunger: 0.75, langd: 32 },
  pickup: { namn: ['pickup', 'pickup'], bransle: 'diesel', tank: 1.4, vikt: 5, hunger: 0.5, langd: 26 },
  jeep: { namn: ['jeep', 'jeep'], bransle: 'bensin', tank: 1.3, vikt: 5, hunger: 0.45, langd: 24 },
  surf: { namn: ['surf van', 'surfbuss'], bransle: 'diesel', tank: 1.7, vikt: 5, hunger: 0.7, langd: 28 },
  taxi: { namn: ['taxi', 'taxi'], bransle: 'bensin', tank: 1.1, vikt: 6, hunger: 0.3, langd: 24 },
  elbil: { namn: ['electric car', 'elbil'], bransle: 'ladd', tank: 1, vikt: 0, hunger: 0.9, langd: 24 },
  lastbil: { namn: ['big rig', 'långtradare'], bransle: 'diesel', tank: 3, vikt: 0, hunger: 1, langd: 46 },
  veteran: { namn: ['vintage car', 'veteranbil'], bransle: 'bensin', tank: 1.2, vikt: 0, hunger: 0.8, langd: 26 },
  // bara under helgens händelser (rapporten s7)
  buss: { namn: ['school bus', 'skolbuss'], bransle: 'diesel', tank: 2.4, vikt: 0, hunger: 1, langd: 32 },
  mattruck: { namn: ['food truck', 'matbil'], bransle: 'diesel', tank: 1.8, vikt: 0, hunger: 0.2, langd: 32 },
};
// bilalbumet (rapporten s3): varje fordonstyp som tankar hos dig; en full sida ger ädelstenar
export const ALBUM = [
  { id: 'vag', namn: ['Road regulars', 'Vägens vanliga'], typer: ['bil', 'mc', 'husbil', 'pickup'] },
  { id: 'fjarran', namn: ['From far away', 'Långväga'], typer: ['jeep', 'surf', 'taxi', 'elbil'] },
  { id: 'sallsynt', namn: ['Rare rides', 'Sällsynta'], typer: ['lastbil', 'veteran', 'vip'] },
  { id: 'helg', namn: ['Weekend guests', 'Helgens gäster'], typer: ['buss', 'mattruck',] },   // kommat: inte en text att översätta
];
export const ALBUM_GEMS = 25;
export const BILFARGER = [0xe0503a, 0xf6d050, 0x4fa3a0, 0x5a90dc, 0xf0e4cc, 0x86c04a, 0xf08a50, 0xa874d0];

// ---------- personalen ----------
// pris × mult. Utan dem trycker spelaren själv; med dem sköts det av sig självt.
export const PERSONAL = {
  pumpis: { namn: ['Pump Attendant', 'Pumpskötare'], bygg: 'bensin', pris: 160,
    text: ['Starts every tank and pumps up the tyres by herself.', 'Startar varje tankning och pumpar däcken själv.'], figur: 'pumpis' },
  servitris: { namn: ['Waitress', 'Servitris'], bygg: 'diner', pris: 650,
    text: ['Serves pancakes and coffee without a tap.', 'Serverar pannkakor och kaffe utan att du trycker.'], figur: 'servitris' },
  mekaniker: { namn: ['Mechanic', 'Mekaniker'], bygg: 'verkstad', pris: 4200,
    text: ['Fixes smoking engines by himself.', 'Lagar rykande motorer själv.'], figur: 'mekaniker' },
  tvattare: { namn: ['Washer', 'Tvättare'], bygg: 'tvatt', pris: 2500,
    text: ['Washes twice as fast with a sponge and a hose.', 'Tvättar dubbelt så fort med svamp och slang.'], figur: 'dieselkille' },
  forestandare: { namn: ['Station Manager', 'Föreståndare'], bygg: null, pris: 1200,
    text: ['Runs the station and earns coins while you are away, for up to 8 hours.', 'Sköter macken och tjänar mynt när du är borta, i upp till 8 timmar.'], figur: 'forestandare' },
};
export const PERSONALORDNING = ['pumpis', 'servitris', 'forestandare', 'tvattare', 'mekaniker'];
// borta: 8 timmar ger ungefär en halvtimmes spelande (24 timmar med Nattskiftet tre gånger så mycket). Mackar som öppnades före
// balansen (m.r < 2) behåller 0,6. ANDRA_ANDEL: de andra mackarna medan man spelar.
export const BORTA_H = 8, NATT_H = 24, BORTA_ANDEL = 0.06, BORTA_ANDEL0 = 0.6, ANDRA_ANDEL = 0.6;

// ---------- målen (stjärnorna) ----------
// lang: antalet på mack 2 och 3 (balansen 2026-12-23). De räknas samtidigt som mynten till nästa mack samlas ihop, och ett av
// dem räcker för att komma vidare till de tio stjärnorna. Utan dem hoppar den som köpt ädelstenar förbi hela macken.
// typ: vad som räknas · n: hur många (× skala per mack) · bara visa när villkoret finns
export const MAL = [
  { id: 'tanka1', typ: 'tank', n: 8, lang: [700, 1400], text: ['Fill up {0} vehicles', 'Tanka {0} fordon'] },
  { id: 'pump2', typ: 'antal:bensin', n: 2, text: ['Place a second petrol pump', 'Ställ ut en andra bensinpump'] },
  { id: 'diner', typ: 'antal:diner', n: 1, text: ['Open the diner', 'Öppna dinern'] },
  { id: 'mat1', typ: 'mat', n: 10, lang: [400, 700], text: ['Serve {0} meals', 'Servera {0} måltider'] },
  { id: 'luft', typ: 'antal:luft', n: 1, text: ['Build an air station', 'Bygg en luftstation'] },
  { id: 'pumpis', typ: 'anstall:pumpis', n: 1, text: ['Hire a pump attendant', 'Anställ en pumpskötare'] },
  { id: 'diesel', typ: 'antal:diesel', n: 1, text: ['Build a diesel pump', 'Bygg en dieselpump'] },
  { id: 'husbil', typ: 'tank:husbil', n: 6, lang: [100, 140], text: ['Fill up {0} campers', 'Tanka {0} husbilar'] },
  { id: 'pynt', typ: 'pynt', n: 3, text: ['Decorate with {0} things', 'Pynta med {0} saker'] },
  { id: 'pumpniva', typ: 'niva:bensin', n: 5, text: ['Upgrade the petrol pumps to level {0}', 'Uppgradera bensinpumparna till nivå {0}'] },
  { id: 'tvatt', typ: 'antal:tvatt', n: 1, text: ['Build the car wash', 'Bygg biltvätten'] },
  { id: 'forest', typ: 'anstall:forestandare', n: 1, text: ['Hire a station manager', 'Anställ en föreståndare'] },
  { id: 'tvatta', typ: 'tvatt', n: 10, text: ['Wash {0} cars', 'Tvätta {0} bilar'] },
  { id: 'verkstad', typ: 'antal:verkstad', n: 1, text: ['Open the garage', 'Öppna verkstaden'] },
  { id: 'laga', typ: 'laga', n: 8, text: ['Fix {0} cars', 'Laga {0} bilar'] },
  { id: 'tjana', typ: 'tjana', n: 15000, text: ['Earn {0} coins', 'Tjäna {0} mynt'] },
  { id: 'ladd', typ: 'antal:ladd', n: 1, text: ['Build an EV charger', 'Bygg en laddstolpe'] },
  { id: 'elbil', typ: 'tank:elbil', n: 10, text: ['Charge {0} electric cars', 'Ladda {0} elbilar'] },
  { id: 'lastbil', typ: 'antal:lastbil', n: 1, text: ['Build the truck stop', 'Bygg lastbilsparkeringen'] },
  { id: 'trucks', typ: 'tank:lastbil', n: 6, text: ['Fill up {0} big rigs', 'Tanka {0} långtradare'] },
  { id: 'pump4', typ: 'antal:bensin', n: 4, text: ['Have 4 petrol pumps', 'Ha 4 bensinpumpar'] },
  { id: 'dinerniva', typ: 'niva:diner', n: 10, text: ['Upgrade the diner to level {0}', 'Uppgradera dinern till nivå {0}'] },
];
export const MAL_GEMS = 5;   // ädelstenar per klart mål (plus en stjärna)
// räknade mål växer med macken (andra macken vill ha fler bilar), mynt med mult
export const malN = (m, mack, nya = true) => (nya && m.lang?.[mack - 1] ? m.lang[mack - 1] : m.typ === 'tjana' ? Math.round(m.n * MACKAR[mack].mult) : /^(tank|mat|laga|tvatt)/.test(m.typ) ? Math.round(m.n * (1 + 0.5 * mack)) : m.n);

// ---------- dagens mål (tre om dagen, samma för alla den dagen) ----------
// kraver: väljs bara när den stationen är byggd (rapporten u4: inga måltider utan diner)
export const DAGSMAL = [
  { typ: 'tank', n: 25, text: ['Fill up {0} vehicles today', 'Tanka {0} fordon i dag'] },
  { typ: 'tank:husbil', n: 8, kraver: 'diesel', text: ['Fill up {0} campers today', 'Tanka {0} husbilar i dag'] },
  { typ: 'tank:mc', n: 8, text: ['Fill up {0} motorbikes today', 'Tanka {0} motorcyklar i dag'] },
  { typ: 'mat', n: 15, kraver: 'diner', text: ['Serve {0} meals today', 'Servera {0} måltider i dag'] },
  { typ: 'kaffe', n: 10, kraver: 'diner', text: ['Pour {0} cups of coffee today', 'Häll upp {0} koppar kaffe i dag'] },
  { typ: 'pannkaka', n: 10, kraver: 'diner', text: ['Serve {0} pancakes today', 'Servera {0} pannkakor i dag'] },
  { typ: 'tryck', n: 40, text: ['Help out {0} times by hand', 'Hjälp till {0} gånger för hand'] },
  { typ: 'uppgr', n: 3, text: ['Make {0} upgrades today', 'Gör {0} uppgraderingar i dag'] },
  { typ: 'tvatt', n: 6, kraver: 'tvatt', text: ['Wash {0} cars today', 'Tvätta {0} bilar i dag'] },
  { typ: 'luft', n: 10, kraver: 'luft', text: ['Pump up {0} tyres today', 'Pumpa {0} däck i dag'] },
  { typ: 'kassa', n: 15, text: ['Ring up {0} sales at the till today', 'Slå in {0} köp i kassan i dag'] },
  { typ: 'bygg', n: 1, text: ['Build or place something today', 'Bygg eller ställ ut något i dag'] },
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
  // rapporten s7: tre till, så att samma händelse kommer var sjätte vecka. rakna: vad målet räknar (annars tankningar av typ)
  { id: 'mcklubb', typ: 'mc', namn: ['Motorbike Club', 'Motorcykelklubben'], text: ['A biker club rides through. Bikers pay triple!', 'En motorcykelklubb kör igenom. Motorcyklisterna betalar trefaldigt!'], mal: 25 },
  { id: 'skolbuss', typ: 'buss', namn: ['School Bus Trip', 'Skolutflykten'], text: ['School buses stop for lunch. A class lunch pays x4!', 'Skolbussar stannar för lunch. En klasslunch betalar x4!'], mal: 8 },
  { id: 'festival', typ: 'mattruck', rakna: 'mat', namn: ['Food Truck Festival', 'Matbilsfestivalen'], text: ['Food trucks roll by on the way to the festival. Every meal pays double!', 'Matbilar rullar förbi på väg till festivalen. Varje måltid betalar dubbelt!'], mal: 50 },
];
if (!NYTT) HANDELSER.length = 3;   // de tre första fanns i 1.0
export const HANDELSE_GEMS = 30;

// ---------- ädelstenar ----------
export const BOOST_MIN = 30, BOOST_GEMS = 25;       // dubbel intäkt i 30 minuter
export const SACK_MIN = 20, SACK_GEMS = 20;         // en säck med 20 minuters intäkt
export const KARAVAN_GEMS = 12;                      // fem husbilar på en gång
export const gemsForMynt = (brist, takt) => Math.max(2, Math.ceil(brist / Math.max(1, takt * 60) * 2));   // 1 ädelsten ≈ en halv minut

// ---------- köpen i App Store (priser i USD, USA som basland; BESLUT.md 2026-12-21) ----------
export const KOP = {
  roadtrip: { namn: ['Road Trip Pack', 'Roadtrip-paketet'], text: ['50 gems, a golden pump that fuels twice as fast and 2 hours of double income.', '50 ädelstenar, en guldpump som tankar dubbelt så snabbt och 2 timmar dubbel intäkt.'], usd: '$1.99', gems: 50 },
  // rapporten p5: bara de första 48 timmarna, och bara när App Store har produkten (skapas med asc-iap.mjs efter 1.0)
  start: { namn: ['Starter Pack', 'Startpaketet'], text: ['100 gems, a pump attendant and a waitress at your station, and 30 minutes of double income.', '100 ädelstenar, en pumpskötare och en servitris på din mack och 30 minuter dubbel intäkt.'], usd: '$0.99', gems: 100 },
  dubbel: { namn: ['Double Till', 'Dubbel kassa'], text: ['All income doubled, forever.', 'All intäkt dubblas, för alltid.'], usd: '$4.99' },
  natt: { namn: ['Night Shift', 'Nattskiftet'], text: ['Your manager earns for 24 hours while you are away instead of 8.', 'Föreståndaren tjänar i 24 timmar när du är borta i stället för 8.'], usd: '$2.99' },
  gems80: { namn: ['Handful of Gems', 'Näve ädelstenar'], text: ['80 gems.', '80 ädelstenar.'], usd: '$0.99', gems: 80, forbruk: true },
  gems250: { namn: ['Bag of Gems', 'Påse ädelstenar'], text: ['250 gems.', '250 ädelstenar.'], usd: '$2.99', gems: 250, forbruk: true },
  gems1300: { namn: ['Chest of Gems', 'Kista ädelstenar'], text: ['1,300 gems.', '1 300 ädelstenar.'], usd: '$9.99', gems: 1300, forbruk: true, varde: true },
  allt: { namn: ['The Whole Road', 'Hela vägen'], text: ['Double Till, Night Shift, 3,000 gems, neon signs and vintage cars as customers.', 'Dubbel kassa, Nattskiftet, 3 000 ädelstenar, neonskyltar och veteranbilar som kunder.'], usd: '$19.99', gems: 3000, basta: true },
};
export const KOPORDNING = ['roadtrip', 'allt', 'dubbel', 'natt', 'gems250', 'gems1300', 'gems80'];
