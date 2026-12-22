// Road Diner – guiden. Rosie, som drev macken förut, visar de första stegen. Varje steg pekar på en riktig knapp
// i spelet: resten av skärmen tonas ner, knappen lyser, och guiden går vidare först när spelaren trycker på just den
// (ingen «Nästa» på steg som pekar på något). Guiden kan hoppas över och visas igen från inställningarna.
// Bubblan ligger överst under menyraden när det går, så att vägen och den första bilen syns (rapporten u3/m1).
// Steg med `fri` låser inte spelet medan de väntar (målet är inte klart, mynten räcker inte): då visas bara en liten
// rad överst, och spelaren spelar vidare tills knappen finns att peka på.
import { S, spara } from './state.js';
import { T } from './sprak.js';
import * as G from './sprites.js';
import { g, U, F, fyll, kakel, kort, stycke, hojdFor, knapp, ritadYta, baraDessa } from './ui.js';

// mal: tryckytan steget pekar på (* = början av id:t), eller en funktion som väljer den · klar: trycket som tar
// guiden vidare (annars mal) · redo: när steget kan visas (annars väntar guiden) · hoppaOm: steget behövs inte
const STEG = [
  { id: 'tanka', mal: 'bil:bensin:*', text: ['Hi, I\'m Rosie! This old station is yours now. A car is at the pump: tap the car to fill it up.', 'Hej, jag heter Rosie! Den här gamla macken är din nu. En bil står vid pumpen: tryck på bilen för att tanka den.'], venta: ['Here comes your first customer! Watch the road.', 'Här kommer din första kund! Titta på vägen.'] },
  { id: 'kassa', mal: 'hus:kiosk', text: ['The driver pays inside the shop. Tap the shop to ring it up faster!', 'Föraren betalar inne i kiosken. Tryck på kiosken så går det fortare!'], venta: ['Now the driver walks to the till...', 'Nu går föraren till kassan...'] },
  { id: 'bygg', mal: 'bar:bygg', text: ['Here are some coins from me. Let\'s build a second pump: open Build.', 'Här får du lite mynt av mig. Nu bygger vi en pump till: öppna Bygg.'] },
  { id: 'pump', mal: 'bygg:bensin', text: ['Pick a petrol pump.', 'Välj en bensinpump.'] },
  { id: 'placera', mal: 'placera:ok', text: ['Drag it where you like. The cars find their own way to it. Then tap Place.', 'Dra den dit du vill. Bilarna hittar själva dit. Tryck sedan på Placera.'] },
  { id: 'mal', mal: 'bar:mal', text: ['Goals give stars. Ten stars open the next station down the road. Open Goals!', 'Mål ger stjärnor. Tio stjärnor öppnar nästa mack längs vägen. Öppna Mål!'] },
  { id: 'hamta', fri: true, mal: (o) => (o === 'mal' ? 'mal:*' : 'bar:mal'), klar: 'mal:*',
    text: ['Your first goal is done! Tap Collect to get the star.', 'Ditt första mål är klart! Tryck på Hämta för att få stjärnan.'],
    oppna: ['Your first goal is done! Open Goals to collect the star.', 'Ditt första mål är klart! Öppna Mål och hämta stjärnan.'],
    venta: ['Keep filling up cars to finish your first goal.', 'Tanka fler bilar så blir ditt första mål klart.'] },
  { id: 'pumpis', fri: true, mal: (o) => (o === 'personal' ? 'anstall:pumpis' : 'bar:personal'), klar: 'anstall:pumpis',
    text: ['Hire the pump attendant. She starts every fill-up, so you don\'t have to tap.', 'Anställ pumpskötaren. Hon startar varje tankning, så du slipper trycka.'],
    oppna: ['You have enough coins for a pump attendant! Open Staff.', 'Nu räcker mynten till en pumpskötare! Öppna Personal.'],
    venta: ['Save up {0} coins to hire a pump attendant.', 'Spara ihop {0} mynt till en pumpskötare.'] },
];
// engångspekare efter guiden: visas en gång när knappen finns på skärmen och inget annat är öppet (rapporten m6)
const ENGANG = [
  { id: 'servera', mal: 'bord:*', text: ['A guest has ordered! Tap the bubble to serve the food.', 'En gäst har beställt! Tryck på bubblan för att servera maten.'] },
];
let engangHoppa = () => false;
let redo = () => true, vidSteg = () => {}, oppen = () => null, hoppaOm = () => false, ventaArg = () => [];
export function koppla(o) {
  engangHoppa = o.engangHoppa || engangHoppa;
  redo = o.redo || redo; vidSteg = o.vidSteg || vidSteg; oppen = o.oppen || oppen; hoppaOm = o.hoppaOm || hoppaOm; ventaArg = o.ventaArg || ventaArg;
}
export const aktiv = () => !S.guide.klar;
export const steg = () => (aktiv() ? STEG[S.guide.steg | 0]?.id || null : null);
// låser guiden spelet just nu? (fria steg som väntar gör det inte)
let laser = false;
export const blockerar = () => laser;
let engangNu = null;
function engangKlar(e) { S.tips = { ...S.tips, [e.id]: true }; spara(true); engangNu = null; }
export function starta() { S.guide = { klar: false, steg: 0 }; spara(true); vidSteg(STEG[0].id); }
export function hoppa() { S.guide = { klar: true, steg: STEG.length }; spara(true); vidSteg(null, true); }
function nasta() {
  S.guide.steg = (S.guide.steg | 0) + 1;
  while (S.guide.steg < STEG.length && hoppaOm(STEG[S.guide.steg].id)) S.guide.steg++;
  if (S.guide.steg >= STEG.length) { S.guide.klar = true; spara(true); vidSteg(null, false); return; }
  spara(true); vidSteg(STEG[S.guide.steg].id);
}
const traff = (mal, id) => (mal.endsWith('*') ? id.startsWith(mal.slice(0, -1)) : id === mal);
const malFor = (s) => (typeof s.mal === 'function' ? s.mal(oppen()) : s.mal);
// ett tryck i spelet: rätt knapp tar guiden vidare
export function tryck(id) {
  if (engangNu && traff(engangNu.mal, id)) { engangKlar(engangNu); return; }
  const s = STEG[S.guide.steg | 0];
  if (aktiv() && s && traff(s.klar || malFor(s), id)) nasta();
}

// Rosies pratbubbla: överst under menyraden, eller under knappen om den ligger överst
function bubbla(text, r, t, liten = false, knappText = T(['Skip guide', 'Hoppa över']), knappGor = hoppa) {
  const bw = Math.min(U.bw - 12, 220), bx = Math.round((U.W - bw) / 2), th = hojdFor(text, bw - 36);
  const knappH = liten ? 22 : 26, bh = Math.max(liten ? 36 : 44, th + 14 + knappH);
  const topp = U.uppe + 36;
  let by = topp;
  if (r && r.y < topp + bh + 12) by = Math.min(U.H - U.nere - bh - 52, r.y + r.h + 14);
  kort(bx, by, bw, bh, 'kort');
  kakel(bx + 6, by + 10, 20, 25, 2, F.tur1); kakel(bx + 7, by + 11, 18, 23, 1, F.tur0);
  g.drawImage(G.figur('majken', 0, 'n', 0), bx + 9, by + 12);
  stycke(text, bx + 30, by + 10, bw - 36, { color: F.blak });
  knapp('guide:hoppa', bx + bw - 78, by + bh - knappH - 4, 72, knappH, knappText, knappGor, { farg: 'krom', ljud: 'close', marg: 2 });
  void t;
}

// ritas sist i varje bildruta, efter alla andra tryckytor
export function rita(t) {
  laser = false;
  if (!aktiv()) { ritaEngang(t); return; }
  let s = STEG[S.guide.steg | 0];
  if (s && hoppaOm(s.id)) { nasta(); s = STEG[S.guide.steg | 0]; if (!aktiv()) return; }
  if (!s) return;
  const klar = redo(s.id), mal = malFor(s), r = klar ? ritadYta(mal) : null;
  // ett fritt steg som väntar: bara en rad överst när ingen ruta är öppen, och spelet går att spela
  if (s.fri && !r) {
    if (!oppen()) bubbla(T(s.venta, ...ventaArg(s.id)), null, t, true);
    return;
  }
  laser = true;
  ton(r, t);
  const text = !klar ? T(s.venta || s.text) : s.oppna && mal !== (s.klar || mal) ? T(s.oppna) : T(s.text);
  bubbla(text, r, t);
  // bara den utpekade knappen och «Hoppa över» går att trycka på
  baraDessa(r ? [mal, 'guide:hoppa'] : ['guide:hoppa'], null);
}
function ritaEngang(t) {
  engangNu = null;
  if (oppen()) return;
  for (const e of ENGANG) {
    if (S.tips?.[e.id]) continue;
    if (engangHoppa(e.id)) { engangKlar(e); continue; }
    const r = ritadYta(e.mal);
    if (!r) continue;
    engangNu = e; laser = true;
    ton(r, t);
    bubbla(T(e.text), r, t, false, T(['Got it', 'Okej']), () => engangKlar(e));
    baraDessa([r.id || e.mal, 'guide:hoppa'], null);
    return;
  }
}
// nedtonat runt den utpekade knappen, en blinkande ram och en pil
function ton(r, t) {
  g.globalAlpha = 0.55;
  if (r) {
    const m = 3, x0 = r.x - m, y0 = r.y - m, x1 = r.x + r.w + m, y1 = r.y + r.h + m;
    fyll(0, 0, U.W, y0, F.natt4); fyll(0, y1, U.W, U.H - y1, F.natt4);
    fyll(0, y0, x0, y1 - y0, F.natt4); fyll(x1, y0, U.W - x1, y1 - y0, F.natt4);
  } else fyll(0, 0, U.W, U.H, F.natt4);
  g.globalAlpha = 1;
  if (r) {
    const blink = Math.floor(t * 3) % 2, m = 3 + blink;
    const x0 = r.x - m, y0 = r.y - m, w = r.w + 2 * m, h = r.h + 2 * m;
    fyll(x0, y0, w, 2, F.gul1); fyll(x0, y0 + h - 2, w, 2, F.gul1); fyll(x0, y0, 2, h, F.gul1); fyll(x0 + w - 2, y0, 2, h, F.gul1);
    // en pekande hand: en liten pil som gungar
    const px = Math.round(r.x + r.w / 2), py = r.y - 8 - (Math.floor(t * 4) % 2) * 2;
    fyll(px - 1, py - 6, 3, 6, F.kontur); fyll(px, py - 5, 1, 5, F.gul0);
    fyll(px - 3, py - 1, 7, 1, F.kontur); fyll(px - 2, py, 5, 1, F.kontur); fyll(px - 1, py + 1, 3, 1, F.kontur);
    fyll(px - 2, py - 1, 5, 1, F.gul0); fyll(px - 1, py, 3, 1, F.gul0); fyll(px, py + 1, 1, 1, F.gul0);
  }
}
export const STEGLISTA = STEG.map((s) => s.id);
