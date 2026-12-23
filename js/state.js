// Road Diner – spelläget: mynt, mackarna, nivåerna, personalen, målen, dagens gåva och köpen. Sparas i localStorage.
import { KOST_FRAN, nivaPris, byggPris, MACKAR, BYGG, BYGGORDNING, PERSONAL, MAL, malN, DAGSMAL, DAGSMAL_GEMS, KOP, HANDELSER, BORTA_H, NATT_H,
  BORTA_ANDEL, BORTA_ANDEL0, ANDRA_ANDEL, MAL_GEMS, STJARNOR_KRAV } from './data.js';

const NYCKEL = 'roaddiner.spel';
const DAG = 864e5;
// balansen 2026-12-23: mackar som redan var öppna behåller sina gamla priser och sin gamla borta-intäkt (m.r = 1)
const REGLER = 2;

export const datum = (t = Date.now()) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const dagNr = (s) => Math.round(new Date(s + 'T12:00:00').getTime() / DAG);
export function vecka(t = Date.now()) {
  const d = new Date(t); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + 3 - ((d.getDay() + 6) % 7));
  const v1 = new Date(d.getFullYear(), 0, 4);
  return `${d.getFullYear()}-W${String(1 + Math.round(((d - v1) / DAG - 3 + ((v1.getDay() + 6) % 7)) / 7)).padStart(2, '0')}`;
}

function nyMack(i) {
  const niva = {}; for (const k of BYGGORDNING) niva[k] = 0;
  niva.bensin = 1; niva.kiosk = 1;
  // startläget: kiosken uppe i mitten, en bensinpump, infarten till vänster och utfarten till höger
  const objekt = [{ k: 'kiosk', c: 5, r: 1 }, { k: 'bensin', c: 6, r: 7 }, { k: 'infart', c: 2, r: 12 }, { k: 'utfart', c: 11, r: 12 }];
  return { open: i === 0, objekt, niva, personal: {}, klara: [], stjarnor: 0, rakn: {}, takt: 0.4 * MACKAR[i].mult, tjanat: 0, r: REGLER };
}
function nytt() {
  return {
    v: 1, regler: REGLER, mynt: 25, gems: 10, mack: 0, mackar: MACKAR.map((_, i) => nyMack(i)),
    dag: { datum: '', n: 0, mal: [], rakn: {} },
    gava: { idx: 0, senast: '', svit: 0, raddad: '' },
    boost: 0, guldpump: false, kop: { own: {}, tx: [] }, erbj: {},
    sessioner: 0, forst: Date.now(), sedd: Date.now(), totalt: 0,
    ljud: { musik: 0.55, ljud: 0.8 }, guide: { klar: false }, notisVisad: false,
    handelse: { vecka: '', har: 0, tagen: false }, nick: '', glada: 0, kopta: 0, tips: {},
  };
}
export let S = nytt();
export function ladda() {
  try {
    const r = JSON.parse(localStorage.getItem(NYCKEL) || 'null');
    if (r && r.v === 1) {
      const bas = nytt();
      S = Object.assign(bas, r);
      S.mackar = MACKAR.map((_, i) => Object.assign(nyMack(i), r.mackar?.[i] || {}));
      if (!r.regler) {   // sparning från före balansen: inget som är påbörjat får bli dyrare
        S.mackar.forEach((m, i) => { if (m.open) m.r = 1; else if (S.mackar[i - 1]?.open) m.pris0 = true; });
        S.natt0 = !!S.kop.own.natt;
      }
      S.regler = REGLER;
      for (const m of S.mackar) for (const k of BYGGORDNING) if (m.niva[k] == null) m.niva[k] = 0;
    }
  } catch { /* trasig sparning: börja om */ }
  return S;
}
let sparadT = 0;
export function spara(nu = false) {
  if (!nu && Date.now() - sparadT < 2500) return;
  sparadT = Date.now(); S.sedd = Date.now();
  try { localStorage.setItem(NYCKEL, JSON.stringify(S)); } catch { /* fullt */ }
}
export function nollstall() { S = nytt(); spara(true); }

// ---------- den aktiva macken ----------
export const M = () => S.mackar[S.mack];
export const mult = (i = S.mack) => MACKAR[i].mult;
// det som köps på macken: grundpriset × mult × mackens kost. På första macken gäller det bara det som kostar minst KOST_FRAN,
// så att de första minuterna är som förut.
const kostF = (bas) => (M().r >= 2 && (S.mack > 0 || bas >= KOST_FRAN) ? MACKAR[S.mack].kost : 1);
export const kpris = (bas) => Math.round(bas * mult() * kostF(bas));                             // personal, menyn, pynt
export const nivaKost = (k, n) => { const p = nivaPris(k, n, mult()); return Math.round(p * kostF(p / mult())); };
export const byggKost = (k, n) => { const p = byggPris(k, n, mult()); return Math.round(p * kostF(p / mult())); };
export const mackPris = (i) => (S.mackar[i].pris0 ? MACKAR[i].pris0 : MACKAR[i].pris);          // att öppna macken
export const niva = (k, m = M()) => m.niva[k] | 0;
export const antal = (k, m = M()) => m.objekt.filter((o) => o.k === k).length;
export const har = (k, m = M()) => antal(k, m) > 0;
export const anstalld = (p, m = M()) => !!m.personal[p];
// intäktsfaktorn: Dubbel kassa ×2, boost ×2
export const boostKvar = () => Math.max(0, S.boost - Date.now());
export const intaktF = () => (S.kop.own.dubbel ? 2 : 1) * (boostKvar() > 0 ? 2 : 1);
export const bortaTimmar = () => (S.kop.own.natt ? NATT_H : BORTA_H);

// pengar in: räknas in i taktmätaren (mynt per sekund) och i målen
let fonster = { t: Date.now(), sum: 0 };
export function tjana(n, mack = S.mack) {
  n = Math.max(0, Math.round(n));
  S.mynt += n; S.totalt += n;
  const m = S.mackar[mack]; m.tjanat += n;
  raknaUpp('tjana', n);
  if (mack === S.mack) fonster.sum += n;
  return n;
}
// mynt som inte är macken själv (borta, gåvor, säckar, dricks): in i kassan och målen, men aldrig i takten,
// annars växer nästa borta-intäkt av den förra
export function ge(n, mack = S.mack) { const f = fonster.sum; n = tjana(n, mack); fonster.sum = f; return n; }
export function nyTakt() { fonster = { t: Date.now(), sum: 0 }; }   // ny mack, eller tillbaka från bakgrunden
// taktmätaren: medel över minuter med spel, sparad per mack (för borta-intäkten)
export function mataTakt() {
  const dt = (Date.now() - fonster.t) / 1000;
  if (dt < 20) return;
  if (dt > 60) { nyTakt(); return; }   // appen har legat i bakgrunden: ingen riktig mätning
  const nu = fonster.sum / dt / intaktF(), m = M();
  m.takt = m.takt ? m.takt * 0.7 + nu * 0.3 : nu;
  fonster = { t: Date.now(), sum: 0 };
}
export const takt = (i = S.mack) => Math.max(0.2 * mult(i), S.mackar[i].takt || 0);
export function betala(n) { if (S.mynt < n) return false; S.mynt -= n; spara(); return true; }

// ---------- räknare: mål, dagens mål, händelsen ----------
export function raknaUpp(typ, n = 1) {
  const m = M();
  m.rakn[typ] = (m.rakn[typ] || 0) + n;
  S.dag.rakn[typ] = (S.dag.rakn[typ] || 0) + n;
  const h = handelseNu();
  if (h && typ === (h.rakna || `tank:${h.typ}`)) S.handelse.har += n;
}
// målens tal räknas från när målet blev aktivt (startvärdet sparas när det visas)
function malVarde(mal, m) {
  const t = mal.typ;
  if (t.startsWith('antal:')) return antal(t.slice(6), m);
  if (t === 'pynt') return m.objekt.filter((o) => o.dekor).length;
  if (t.startsWith('anstall:')) return anstalld(t.slice(8), m) ? 1 : 0;
  if (t.startsWith('niva:')) return niva(t.slice(5), m);
  return m.rakn[t] || 0;
}
export function aktivaMal(i = S.mack) {
  const m = S.mackar[i], ut = [];
  m.bas = m.bas || {};
  for (const mal of MAL) {
    if (m.klara.includes(mal.id)) continue;
    const raknat = !/^(antal:|pynt|anstall:|niva:)/.test(mal.typ);
    if (raknat && m.bas[mal.id] == null) m.bas[mal.id] = m.rakn[mal.typ] || 0;
    const n = malN(mal, i, m.r >= 2), v = malVarde(mal, m) - (raknat ? m.bas[mal.id] : 0);
    ut.push({ mal, n, har: Math.min(n, Math.max(0, v)), klar: v >= n });
    if (ut.length >= 3) break;
  }
  return ut;
}
// ett klart mål ger en stjärna och ädelstenar → id, eller null
export function taMal(id, i = S.mack) {
  const a = aktivaMal(i).find((x) => x.mal.id === id && x.klar);
  if (!a) return null;
  const m = S.mackar[i];
  m.klara.push(id); m.stjarnor++; S.gems += MAL_GEMS;
  spara(true);
  return id;
}
export const stjarnorKvar = (i = S.mack) => Math.max(0, STJARNOR_KRAV - S.mackar[i].stjarnor);
export const nastaMackOk = (i = S.mack) => i + 1 < MACKAR.length && S.mackar[i].stjarnor >= MACKAR[i + 1].stjarnor;

// ---------- dagen: dagens mål, speldagar ----------
const hashS = (s) => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
// dagens mål väljs bland det som går att göra på macken (rapporten u4)
const gorbart = (i) => !DAGSMAL[i].kraver || har(DAGSMAL[i].kraver);
export function nyDag() {
  const d = datum();
  if (S.dag.datum === d) { fixaDagsmal(); return false; }
  const forra = S.dag.datum;
  const valda = [], pool = DAGSMAL.map((_, i) => i).filter(gorbart);
  let h = hashS(d);
  while (valda.length < 3 && pool.length) { const j = h % pool.length; valda.push(pool.splice(j, 1)[0]); h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0; }
  const skala = 1 + 0.25 * S.mack;
  S.dag = { datum: d, n: (S.dag.n | 0) + 1, mal: valda.map((i, k) => ({ i, n: Math.max(1, Math.round(DAGSMAL[i].n * (DAGSMAL[i].typ === 'bygg' ? 1 : skala))), gems: DAGSMAL_GEMS[k], tagen: false })), rakn: {} };
  if (forra) S.sessioner = S.sessioner | 0;
  spara(true);
  return true;
}
// ett mål som inte går att göra (äldre sparning, eller stationen flyttades bort) och inte har påbörjats byts ut
function fixaDagsmal() {
  const tagna = new Set(S.dag.mal.map((x) => x.i));
  for (const x of S.dag.mal) {
    if (gorbart(x.i) || x.tagen || (S.dag.rakn[DAGSMAL[x.i].typ] || 0) > 0) continue;
    const ny = DAGSMAL.findIndex((_, i) => !tagna.has(i) && gorbart(i));
    if (ny < 0) continue;
    tagna.add(ny); x.i = ny; x.n = Math.max(1, Math.round(DAGSMAL[ny].n * (DAGSMAL[ny].typ === 'bygg' ? 1 : 1 + 0.25 * S.mack)));
  }
}
export const dagsmal = () => S.dag.mal.map((x) => ({ ...x, def: DAGSMAL[x.i], har: Math.min(x.n, S.dag.rakn[DAGSMAL[x.i].typ] || 0) }));
export function taDagsmal(k) {
  const x = dagsmal()[k];
  if (!x || x.tagen || x.har < x.n) return 0;
  S.dag.mal[k].tagen = true; S.gems += x.gems; spara(true);
  return x.gems;
}

// ---------- dagens gåva och svit (förlåtande: en missad dag i veckan räddas, annars nollas bara bonusen) ----------
export function gavaKlar() { return S.gava.senast !== datum(); }
export function svitNu() {
  if (!S.gava.senast) return 0;
  const gap = dagNr(datum()) - dagNr(S.gava.senast);
  return gap <= 1 ? S.gava.svit : gap === 2 && S.gava.raddad !== vecka() ? S.gava.svit : 0;
}
export function taGava() {
  if (!gavaKlar()) return null;
  const gap = S.gava.senast ? dagNr(datum()) - dagNr(S.gava.senast) : 1;
  let raddad = false;
  if (gap === 2 && S.gava.raddad !== vecka() && S.gava.svit > 0) { S.gava.raddad = vecka(); raddad = true; }
  S.gava.svit = gap <= 1 || raddad ? S.gava.svit + 1 : 1;
  const idx = S.gava.idx % 7;
  S.gava.idx = idx + 1; S.gava.senast = datum();
  return { idx, svit: S.gava.svit, raddad, bonus: Math.min(1, 0.1 * (S.gava.svit - 1)) };
}

// ---------- veckans händelse: torsdag–söndag ----------
export function handelseNu(t = Date.now()) {
  if (globalThis.__handelse) {   // provkörning: tvinga fram en händelse
    const h = HANDELSER.find((x) => x.id === globalThis.__handelse);
    if (h) { if (S.handelse.id !== h.id) S.handelse = { vecka: vecka(t), id: h.id, har: 0, tagen: false }; return h; }
  }
  const d = new Date(t).getDay();
  if (!(d === 4 || d === 5 || d === 6 || d === 0)) return null;
  const v = vecka(t), nr = parseInt(v.slice(-2), 10) || 0;
  const h = HANDELSER[nr % HANDELSER.length];
  // ny vecka, eller en annan händelse än den som räknades (fler händelser i en uppdatering): börja om
  if (S.handelse.vecka !== v || (S.handelse.id && S.handelse.id !== h.id)) S.handelse = { vecka: v, id: h.id, har: 0, tagen: false };
  else if (!S.handelse.id) S.handelse.id = h.id;
  return h;
}
export function nastaHandelse(t = Date.now()) {
  for (let k = 0; k < 8; k++) { const tt = t + k * DAG; const d = new Date(tt).getDay(); if (d === 4) return { dagar: k, h: HANDELSER[(parseInt(vecka(tt).slice(-2), 10) || 0) % HANDELSER.length] }; }
  return null;
}

// ---------- borta-intäkten: bara mackar med föreståndare ----------
export function bortaIntakt(nu = Date.now()) {
  const sek = Math.min(Math.max(0, (nu - (S.sedd || nu)) / 1000), bortaTimmar() * 3600);
  const fullSek = (nu - (S.sedd || nu)) / 1000;
  let sum = 0;
  S.mackar.forEach((m, i) => { if (m.open && m.personal.forestandare) sum += takt(i) * (m.r >= 2 && !S.natt0 ? BORTA_ANDEL : BORTA_ANDEL0) * sek; });
  return { mynt: Math.round(sum * intaktF()), sek, fullSek, tak: fullSek > bortaTimmar() * 3600 && sum > 0 };
}
// de andra mackarna med föreståndare tjänar också medan man spelar här (lite långsammare)
export function andraMackar(dt) {
  let sum = 0;
  S.mackar.forEach((m, i) => { if (i !== S.mack && m.open && m.personal.forestandare) sum += takt(i) * ANDRA_ANDEL * dt; });
  return sum * intaktF();
}

// ---------- köpen ----------
export function geProdukt(k) {
  const p = KOP[k]; if (!p) return;
  if (!p.forbruk) S.kop.own[k] = true;
  if (p.gems) S.gems += p.gems;
  if (k === 'roadtrip') { S.guldpump = true; S.boost = Math.max(S.boost, Date.now()) + 2 * 3600e3; }
  if (k === 'start') { const m = S.mackar[S.mack]; m.personal = { ...m.personal, pumpis: true, servitris: true }; S.boost = Math.max(S.boost, Date.now()) + 30 * 60e3; }
  if (k === 'allt') { S.kop.own.dubbel = true; S.kop.own.natt = true; S.kop.own.neon = true; }
  S.kopta = (S.kopta | 0) + 1;
  spara(true);
}
export const BYGGNAMN = (k) => BYGG[k].namn;
export const PERSONALNAMN = (k) => PERSONAL[k].namn;
export const forstaDag = () => dagNr(datum()) - dagNr(datum(S.forst));
