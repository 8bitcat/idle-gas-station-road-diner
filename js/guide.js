// Road Diner – guiden. Majken, som drev macken förut, visar de första stegen. Varje steg pekar på en riktig knapp
// i spelet: resten av skärmen tonas ner, knappen lyser, och guiden går vidare först när spelaren trycker på just den
// (ingen «Nästa» på steg som pekar på något). Guiden kan hoppas över och visas igen från inställningarna.
import { S, spara } from './state.js';
import { T } from './sprak.js';
import * as G from './sprites.js';
import { g, U, F, fyll, kakel, kort, stycke, hojdFor, knapp, ritadYta, baraDessa } from './ui.js';

// mal: tryckytan steget pekar på (* = början av id:t) · redo: när steget kan visas (annars väntar guiden)
const STEG = [
  { id: 'tanka', mal: 'st:bensin:*', text: ['Hi, I\'m Majken! This old station is yours now. A car is at the pump: tap the pump to fill it up.', 'Hej, jag heter Majken! Den här gamla macken är din nu. En bil står vid pumpen: tryck på pumpen för att tanka den.'], venta: ['Here comes your first customer...', 'Här kommer din första kund...'] },
  { id: 'kassa', mal: 'hus:kiosk', text: ['The driver pays inside the shop. Tap the shop to ring it up faster!', 'Föraren betalar inne i kiosken. Tryck på kiosken så går det fortare!'], venta: ['Now the driver walks to the till...', 'Nu går föraren till kassan...'] },
  { id: 'bygg', mal: 'bar:bygg', text: ['Here are some coins from me. Let\'s build a second pump: open Build.', 'Här får du lite mynt av mig. Nu bygger vi en pump till: öppna Bygg.'] },
  { id: 'pump', mal: 'bygg:bensin', text: ['Pick a petrol pump.', 'Välj en bensinpump.'] },
  { id: 'placera', mal: 'placera:ok', text: ['Drag it where you like. The cars find their own way to it. Then tap Place.', 'Dra den dit du vill. Bilarna hittar själva dit. Tryck sedan på Placera.'] },
  { id: 'mal', mal: 'bar:mal', text: ['Goals give stars. Ten stars open the next station down the road. Open Goals!', 'Mål ger stjärnor. Tio stjärnor öppnar nästa mack längs vägen. Öppna Mål!'] },
];
let redo = () => true, vidSteg = () => {};
export function koppla(o) { redo = o.redo || redo; vidSteg = o.vidSteg || vidSteg; }
export const aktiv = () => !S.guide.klar;
export const steg = () => (aktiv() ? STEG[S.guide.steg | 0]?.id || null : null);
export function starta() { S.guide = { klar: false, steg: 0 }; spara(true); vidSteg(STEG[0].id); }
export function hoppa() { S.guide = { klar: true, steg: STEG.length }; spara(true); vidSteg(null, true); }
function nasta() {
  S.guide.steg = (S.guide.steg | 0) + 1;
  if (S.guide.steg >= STEG.length) { S.guide.klar = true; spara(true); vidSteg(null, false); return; }
  spara(true); vidSteg(STEG[S.guide.steg].id);
}
const traff = (mal, id) => (mal.endsWith('*') ? id.startsWith(mal.slice(0, -1)) : id === mal);
// ett tryck i spelet: rätt knapp tar guiden vidare
export function tryck(id) {
  const s = STEG[S.guide.steg | 0];
  if (aktiv() && s && traff(s.mal, id)) nasta();
}

// ritas sist i varje bildruta, efter alla andra tryckytor
export function rita(t) {
  if (!aktiv()) return;
  const s = STEG[S.guide.steg | 0];
  if (!s) return;
  const klar = redo(s.id), r = klar ? ritadYta(s.mal) : null;
  // nedtonat runt den utpekade knappen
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
  // Majkens pratbubbla: över eller under den utpekade knappen
  const text = T(klar ? s.text : s.venta || s.text);
  const bw = Math.min(U.bw - 12, 220), bx = Math.round((U.W - bw) / 2), th = hojdFor(text, bw - 36);
  const bh = Math.max(40, th + 30);
  const nere = !r || r.y + r.h / 2 < U.H * 0.5;
  const by = nere ? Math.min(U.H - U.nere - bh - 52, Math.max(U.H * 0.5, (r ? r.y + r.h + 14 : U.H * 0.55))) : Math.max(U.uppe + 26, r.y - bh - 16);
  kort(bx, by, bw, bh, 'kort');
  kakel(bx + 6, by + 10, 18, 22, 2, F.kram2);
  g.drawImage(G.figur('majken', 0, 'n', 0), bx + 10, by + 13);
  stycke(text, bx + 30, by + 10, bw - 36, { color: F.blak });
  knapp('guide:hoppa', bx + bw - 64, by + bh - 19, 58, 14, T(['Skip guide', 'Hoppa över']), hoppa, { farg: 'krom', ljud: 'close' });
  // bara den utpekade knappen och «Hoppa över» går att trycka på
  baraDessa(r ? [s.mal, 'guide:hoppa'] : ['guide:hoppa'], null);
}
export const STEGLISTA = STEG.map((s) => s.id);
