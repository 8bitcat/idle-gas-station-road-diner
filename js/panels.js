// Road Diner – rutorna: menykorten som öppnas över macken (bygg, en station, personal, mål, kartan, gåvan, butiken,
// menyn, kompisar, fler spel) och de små korten (belöning, borta, erbjudande, notisfrågan, myntbrist).
// Rutan ritar bara; allt som ändrar spelet går genom `api` som main.js kopplar in.
import { S, M, mult, kpris, nivaKost, byggKost, mackPris, niva, antal, har, anstalld, takt, aktivaMal, dagsmal, gavaKlar, svitNu, handelseNu, nastaHandelse,
  stjarnorKvar, nastaMackOk } from './state.js';
import { MACKAR, BYGG, BYGGORDNING, DEKOR, DEKORORDNING, PERSONAL, PERSONALORDNING, KOP, KOPORDNING, GAVOR,
  tankTid, betalTid, lagaTid, laddTid, luftTid, tvattTid, prisF, MILSTOLPAR, borden, dricksF, BOOST_GEMS, BOOST_MIN,
  SACK_GEMS, SACK_MIN, KARAVAN_GEMS, HANDELSE_GEMS, MAL_GEMS, STJARNOR_KRAV, MAXNIVA, ALBUM, ALBUM_GEMS, FORDON, KOLS, RADER, MENY, MENYORDNING } from './data.js';
import { T, tal, tid, SPRAKLISTA, SPRAK, sprakNamn } from './sprak.js';
import * as G from './sprites.js';
import { g, U, F, fyll, rita, kakel, kort, skylt, knapp, matare, stycke, hojdFor, skriv, textW, yta, klipp, ytorNu,
  finger, lampa } from './ui.js';
import { NYTT } from './config.js';
import { dekorBild, L } from './mack.js';

export { MAXNIVA };
let api = {};
export function koppla(a) { api = a; }

// ---------- vilken ruta är öppen ----------
const A = { namn: null, d: null, rull: 0, innehall: 0, t0: 0 };
export const oppen = () => A.namn;
export const arkData = () => A.d;
const SENARE = [];   // ett kort som ska besvaras står kvar; nästa visas när det stängs
export function visa(namn, d = {}) {
  if (A.namn && SMA.has(A.namn)) { SENARE.push([namn, d]); return; }
  if (A.namn && SMA.has(namn) && !SMA.has(A.namn)) KO.push([A.namn, A.d, A.rull]);   // ett litet kort över en stor ruta
  Object.assign(A, { namn, d, rull: 0, innehall: 0, t0: performance.now() });
  api.oppnad?.(namn, d);
}
const KO = [];
export function stang() {
  const sedan = A.d?.sedan;
  A.namn = null; A.d = null;
  const forra = KO.pop();
  if (forra) { [A.namn, A.d, A.rull] = forra; A.t0 = performance.now() - 999; }
  api.stangd?.();
  if (typeof sedan === 'function') sedan();
  if (SENARE.length && (!A.namn || !SMA.has(A.namn))) { const [n, d] = SENARE.shift(); visa(n, d); }
}
export function stangAlla() { KO.length = 0; A.namn = null; A.d = null; api.stangd?.(); }
export function rulla(dy) {
  if (!A.namn) return;
  A.rull = Math.max(0, Math.min(Math.max(0, A.innehall - A.fonster), A.rull - dy));
  if (Math.abs(dy) > 0.5) finger.rull = true;
}
const SMA = new Set(['beloning', 'borta', 'erbjudande', 'notis', 'brist', 'kod', 'pass']);

// ---------- små ritverktyg ----------
const ik = (n) => G.ikon(n, 12);
function rad(x, y, w, h, bak = F.kram0) { kakel(x, y, w, h, 2, F.kram4); kakel(x + 1, y + 1, w - 2, h - 2, 1, bak); fyll(x + 2, y + 1, w - 4, 1, F.vit); fyll(x + 2, y + h - 2, w - 4, 1, F.kram3); fyll(x + w - 2, y + 2, 1, h - 4, F.kram2); }
function rubrik(s, x, y, w) { skriv(s, x, y, { color: F.rod3 }); fyll(x + textW(s) + 4, y + 5, w - textW(s) - 4, 1, F.kram3); return 14; }
function brodtext(s, x, y, w, c = F.blak2) { return stycke(s, x, y, w, { color: c }); }
const kanBetala = (n) => S.mynt >= n;
// prisknapp: mynt och pris, darrar när det inte räcker (och erbjuder ädelstenar)
function prisKnapp(id, x, y, w, pris, gor, o = {}) {
  const rad2 = Number.isFinite(pris);
  knapp(id, x, y, w, 20, rad2 ? tal(pris) : '-', () => { if (!rad2) return; if (kanBetala(pris)) gor(); else api.brist(pris, gor, id); },
    { ikon: ik('mynt'), farg: kanBetala(pris) ? o.farg || 'gron' : 'gra', tryckAv: true, ljud: kanBetala(pris) ? 'tap' : null });
}
function gemKnapp(id, x, y, w, n, gor) {
  knapp(id, x, y, w, 20, tal(n), () => { if (S.gems >= n) gor(); else api.gemBrist(n); }, { ikon: ik('gem'), farg: S.gems >= n ? 'tur' : 'gra', ljud: S.gems >= n ? 'tap' : null });
}
// vad ädelstenar kostar i pengar, räknat på den minsta påsen: «[ädelsten] 80 = pris» (utan ord, så att det gäller alla språk)
function gemPengar(x, y, align = 'l') {
  const s = `${KOP.gems80.gems} = ${api.pris('gems80')}`, b = textW(s) + 14, x0 = align === 'r' ? x - b : align === 'c' ? Math.round(x - b / 2) : x;
  rita(ik('gem'), x0, y - 2); skriv(s, x0 + 14, y, { color: F.blak3 });
}
function bock(x, y, s) { rita(ik('bock'), x, y); if (s) skriv(s, x + 14, y + 1, { color: F.gron3 }); }

// ---------- varje ruta: titel och innehåll ----------
// innehåll(x, y, w, d) ritar från y och svarar med höjden
const RUTOR = {
  bygg: { titel: () => T(['Build', 'Bygg']), rita: byggRuta },
  station: { titel: (d) => T(BYGG[d.k].namn), rita: stationRuta },
  personal: { titel: () => T(['Staff', 'Personal']), rita: personalRuta },
  mal: { titel: () => T(['Goals', 'Mål']), rita: malRuta },
  karta: { titel: () => T(['Road Map', 'Vägkartan']), rita: kartRuta },
  gava: { titel: () => T(['Daily Gift', 'Dagens gåva']), rita: gavaRuta },
  butik: { titel: () => T(['Shop', 'Butik']), rita: butikRuta },
  meny: { titel: () => T(['Settings', 'Inställningar']), rita: menyRuta },
  sprak: { titel: () => T(['Language', 'Språk']), rita: sprakRuta },
  vanner: { titel: () => T(['Friends', 'Kompisar']), rita: vanRuta },
  fler: { titel: () => T(['More Games', 'Fler spel']), rita: flerRuta },
  beloning: { titel: (d) => d.titel, rita: belRuta },
  borta: { titel: () => T(['Welcome back!', 'Välkommen tillbaka!']), rita: bortaRuta },
  erbjudande: { titel: (d) => T(KOP[d.k].namn), rita: erbRuta },
  notis: { titel: () => T(['Stay in the loop?', 'Vill du veta?']), rita: notisRuta },
  brist: { titel: () => T(['Not enough coins', 'Mynten räcker inte']), rita: bristRuta },
  kod: { titel: () => T(['Friend code', 'Kompiskod']), rita: kodRuta },
  album: { titel: () => T(['Car Album', 'Bilalbumet']), rita: albumRuta },
  besok: { titel: () => T(['Visiting', 'På besök']), rita: besokRuta },
  pass: { titel: () => T(['Get there sooner', 'Kom fram fortare']), rita: passRuta },
};

export function ritaArk(t) {
  if (!A.namn) return;
  const R = RUTOR[A.namn];
  if (!R) { A.namn = null; return; }
  const liten = SMA.has(A.namn), d = A.d || {};
  // mörkt bakom; ett tryck utanför stänger (inte för de små korten som måste besvaras)
  g.globalAlpha = 0.55; fyll(0, 0, U.W, U.H, F.natt4); g.globalAlpha = 1;
  yta('ark:bak', 0, 0, U.W, U.H, () => { if (!liten || d.fri) stang(); }, { ljud: liten ? null : 'close', marg: 0 });
  const x = U.bx + 6, w = U.bw - 12;
  const topp = U.uppe + 22, botten = U.H - U.nere - 8;
  let h, y;
  if (liten) { h = Math.min(botten - topp, A.innehall + 30); y = Math.round((topp + botten - h) / 2); }
  else { y = topp; h = botten - topp; }
  // kortet glider in
  const a = Math.min(1, (performance.now() - A.t0) / 160);
  y += Math.round((1 - a) * (1 - a) * 30);
  kort(x, y, w, h);
  yta('ark:kort', x, y, w, h, null, { ljud: null, marg: 0 });
  skylt(x + w / 2, y - 7, R.titel(d) || '');
  if (!liten || d.fri) knapp('ark:x', x + w - 28, y - 9, 26, 24, 'X', stang, { farg: 'rod', ljud: 'close', marg: 3 });
  // innehållet, klippt och rullat
  const iy = y + 14, ih = h - 20, ix = x + 8, iw = w - 16;
  A.fonster = ih;
  g.save(); g.beginPath(); g.rect(x + 3, iy, w - 6, ih); g.clip();
  const fran = ytorNu();
  A.innehall = R.rita(ix, iy - A.rull + 2, iw, d, t) + 6;
  klipp(fran, iy, iy + ih);
  g.restore();
  A.rull = Math.min(A.rull, Math.max(0, A.innehall - ih));
  // rullningslist
  if (A.innehall > ih + 2) {
    const del = ih / A.innehall, lh = Math.max(10, Math.round(ih * del)), ly = iy + Math.round((ih - lh) * (A.rull / (A.innehall - ih)));
    fyll(x + w - 6, ly, 2, lh, F.kram3);
  }
}

// ================= BYGG =================
function byggRuta(x, y, w) {
  const y0 = y;
  knapp('bygg:flytta', x, y, w, 20, T(['Move things around', 'Flytta saker']), () => api.flyttlage(), { farg: 'tur', ikon: ik('pil') });
  y += 26;
  y += rubrik(T(['Stations and buildings', 'Stationer och hus']), x, y, w);
  for (const k of BYGGORDNING) {
    const b = BYGG[k], n = antal(k), pris = byggKost(k, n), full = n >= b.max;
    const h = Math.max(44, 20 + hojdFor(T(b.text), w - 84));
    rad(x, y, w, h, full ? F.kram1 : F.kram0);
    rita(ik(b.ikon), x + 5, y + 5);
    skriv(T(b.namn), x + 21, y + 5, { color: F.blak });
    skriv(`${n}/${b.max}`, x + w - 6, y + 5, { color: F.blak3, align: 'r' });
    stycke(T(b.text), x + 21, y + 17, w - 84, { color: F.blak2 });
    if (full) bock(x + w - 50, y + 24, T(['Full', 'Fullt']));
    else prisKnapp(`bygg:${k}`, x + w - 58, y + 20, 54, pris, () => api.placeraNy({ k }, pris));
    y += h + 4;
  }
  y += 4;
  y += rubrik(T(['Decorations (+1% tips each)', 'Pynt (+1 % dricks var)']), x, y, w);
  const kol = 3, tw = Math.floor((w - (kol - 1) * 4) / kol);
  DEKORORDNING.forEach((d, i) => {
    const c = i % kol, tx = x + c * (tw + 4), ty = y + Math.floor(i / kol) * 66, pris = kpris(DEKOR[d].pris);
    rad(tx, ty, tw, 62);
    const bild = dekorBild(d);
    rita(bild, tx + ((tw - bild.width) >> 1), ty + 32 - bild.height);
    skriv(T(DEKOR[d].namn), tx + tw / 2, ty + 33, { align: 'c', color: F.blak2 });
    prisKnapp(`dekor:${d}`, tx + 3, ty + 42, tw - 6, pris, () => api.placeraNy({ k: 'dekor', d, dekor: true }, pris));
  });
  y += Math.ceil(DEKORORDNING.length / kol) * 66;
  return y - y0;
}

// ================= EN STATION =================
// vad nivån ger, som "nu → nästa"
function nivaRader(k, n) {
  const s = (v) => `${v.toFixed(1)} s`, p = (v) => `x${v.toFixed(2)}`;
  const r = [];
  if (k === 'bensin' || k === 'diesel') r.push([T(['Fill-up time', 'Tanktid']), s(tankTid(n)), s(tankTid(n + 1))]);
  if (k === 'ladd') r.push([T(['Charge time', 'Laddtid']), s(laddTid(n)), s(laddTid(n + 1))]);
  if (k === 'luft') r.push([T(['Pump time', 'Pumptid']), s(luftTid(n)), s(luftTid(n + 1))]);
  if (k === 'tvatt') r.push([T(['Wash time', 'Tvättid']), s(tvattTid(n)), s(tvattTid(n + 1))]);
  if (k === 'verkstad') r.push([T(['Repair time', 'Lagningstid']), s(lagaTid(n)), s(lagaTid(n + 1))]);
  if (k === 'kiosk') { r.push([T(['Till time', 'Kassatid']), s(betalTid(n)), s(betalTid(n + 1))]); r.push([T(['Tips', 'Dricks']), p(dricksF(n)), p(dricksF(n + 1))]); }
  if (k === 'diner') r.push([T(['Tables', 'Bord']), `${borden(n)}`, `${borden(n + 1)}`]);
  r.push([T(['Pays', 'Betalar']), p(prisF(n)), p(prisF(n + 1))]);
  return r;
}
let firadNiva = -1e9;
export function firaNiva() { firadNiva = performance.now(); }
function stationRuta(x, y, w, d) {
  const y0 = y, k = d.k, b = BYGG[k], n = niva(k);
  rad(x, y, w, 34);
  rita(ik(b.ikon), x + 5, y + 5);
  // just uppgraderad: nivån studsar och lyser, med några stjärnor runt (rapporten a9)
  const fd = (performance.now() - firadNiva) / 1000, studs = fd < 0.6 ? Math.round(Math.abs(Math.sin(fd / 0.6 * Math.PI * 2)) * (1 - fd / 0.6) * 4) : 0;
  skriv(T(['Level {0}', 'Nivå {0}'], n), x + 21, y + 5 - studs, { color: fd < 0.6 ? F.gron3 : F.blak });
  if (fd < 0.6) for (let i = 0; i < 4; i++) { const a = i * 1.57 + fd * 4, r = 6 + fd * 16; fyll(Math.round(x + 13 + Math.cos(a) * r), Math.round(y + 12 + Math.sin(a) * r * 0.6), 2, 2, i % 2 ? F.gul1 : F.gul0); }
  matare(x + 21, y + 18, w - 30, 6, n / MAXNIVA, F.gul1, F.kram2);
  // milstolparna som streck på mätaren: gröna när de är nådda
  for (const ms of MILSTOLPAR) fyll(x + 21 + Math.round((w - 30) * ms / MAXNIVA) - 1, y + 16, 2, 10, n >= ms ? F.gron1 : F.rod1);
  y += 38;
  const nastaMs = MILSTOLPAR.find((ms) => ms > n);
  if (nastaMs) {
    rad(x, y, w, 22, F.kram1);
    rita(ik('stjarna'), x + 4, y + 5);
    skriv(T(['Level {0}: pays double ({1} levels left)', 'Nivå {0}: betalar dubbelt ({1} nivåer kvar)'], nastaMs, nastaMs - n), x + 19, y + 7, { color: F.blak2 });
    y += 26;
  }
  y += brodtext(T(b.text), x, y, w) + 4;
  if (n < MAXNIVA) {
    for (const [namn, nu, sen] of nivaRader(k, n)) {
      skriv(namn, x, y, { color: F.blak2 });
      skriv(`${nu}  >  ${sen}`, x + w, y, { color: F.gron3, align: 'r' });
      y += 11;
    }
    y += 4;
    const pris = nivaKost(k, n);
    rad(x, y, w, 26, F.gul0);
    rita(ik('pil'), x + 5, y + 7);
    skriv(T(['Upgrade to level {0}', 'Uppgradera till nivå {0}'], n + 1), x + 21, y + 8, { color: F.blak });
    prisKnapp('station:upp', x + w - 66, y + 3, 62, pris, () => api.uppgradera(k));
    y += 30;
  } else { bock(x, y, T(['Top level!', 'Högsta nivån!'])); y += 16; }
  const st = antal(k);
  if (st < b.max) {
    const pris = byggKost(k, st);
    rad(x, y, w, 26);
    skriv(T(['Build another ({0}/{1})', 'Bygg en till ({0}/{1})'], st, b.max), x + 6, y + 8, { color: F.blak });
    prisKnapp('station:fler', x + w - 60, y + 3, 56, pris, () => api.placeraNy({ k }, pris));
    y += 30;
  }
  if (k === 'diner') y += dinerMeny(x, y, w, n) + 4;
  if (d.obj) { knapp('station:flytta', x, y, w, 20, T(['Move it', 'Flytta den']), () => api.flytta(d.obj), { farg: 'tur', ikon: ik('pil') }); y += 26; }
  for (const p of PERSONALORDNING) {
    if (PERSONAL[p].bygg !== k || anstalld(p)) continue;
    y += personalRad(p, x, y, w) + 4;
  }
  return y - y0;
}

// dinerns meny (rapporten s6): varje rätt med vad den betalar, och de låsta med nivån eller priset
function dinerMeny(x, y, w, n) {
  const y0 = y;
  y += rubrik(T(['On the menu', 'På menyn']), x, y, w);
  for (const r of MENYORDNING) {
    const m = MENY[r], finns = !m.kost || !!M().meny?.[r], betal = Math.round(m.pris * prisF(n) * mult());
    rad(x, y, w, 24, finns ? F.kram1 : F.kram0);
    rita(G.ikon(r, 12), x + 5, y + 6);
    skriv(T(m.namn), x + 21, y + 3, { color: finns ? F.blak : F.blak2 });
    skriv(T(['Pays {0}', 'Betalar {0}'], tal(betal)), x + 21, y + 13, { color: F.blak3 });
    if (finns) bock(x + w - 16, y + 6);
    else if (n < m.niva) skriv(T(['Diner level {0}', 'Dinern nivå {0}'], m.niva), x + w - 4, y + 9, { color: F.blak3, align: 'r' });
    else prisKnapp(`meny:${r}`, x + w - 62, y + 2, 58, kpris(m.kost), () => api.menyLas(r));
    y += 28;
  }
  return y - y0;
}

// ================= PERSONAL =================
function personalRad(p, x, y, w) {
  const P = PERSONAL[p], h = Math.max(50, 20 + hojdFor(T(P.text), w - 90)), hyrd = anstalld(p), pris = kpris(P.pris);
  rad(x, y, w, h, hyrd ? F.kram1 : F.kram0);
  kakel(x + 4, y + 4, 19, 28, 2, F.tur3); kakel(x + 5, y + 5, 17, 26, 1, F.tur1); fyll(x + 6, y + 25, 15, 5, F.tur2); rita(G.figur(P.figur, 0, 'n', 0), x + 6, y + 7);
  skriv(T(P.namn), x + 27, y + 5, { color: F.blak });
  stycke(T(P.text), x + 27, y + 17, w - 90, { color: F.blak2 });
  if (hyrd) bock(x + w - 52, y + 28, T(['Hired', 'Anställd']));
  else if (P.bygg && !har(P.bygg)) stycke(T(['Build the {0} first', 'Bygg {0} först'], T(BYGG[P.bygg].namn).toLowerCase()), x + w - 60, y + 22, 56, { color: F.blak3 });
  else prisKnapp(`anstall:${p}`, x + w - 58, y + 24, 54, pris, () => api.anstall(p));
  return h;
}
function personalRuta(x, y, w) {
  const y0 = y;
  y += brodtext(T(['Staff work by themselves, so you do not have to tap.', 'Personalen jobbar själv, så du slipper trycka.']), x, y, w) + 4;
  for (const p of PERSONALORDNING) y += personalRad(p, x, y, w) + 4;
  return y - y0;
}

// ================= BILALBUMET (rapporten s3) =================
const siluetter = new Map();
function siluett(c) {   // fordonet i en enda mörk ton: inte sett än
  let k = siluetter.get(c); if (k) return k;
  k = document.createElement('canvas'); k.width = c.width; k.height = c.height;
  const x = k.getContext('2d'); x.drawImage(c, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = F.kram3; x.fillRect(0, 0, k.width, k.height);
  siluetter.set(c, k); return k;
}
export const albumAntal = () => ALBUM.reduce((a, sd) => a + sd.typer.filter((t) => S.album?.[t]).length, 0);
export const albumTyper = () => ALBUM.reduce((a, sd) => a + sd.typer.length, 0);
export const albumRedo = () => ALBUM.some((sd) => !S.albumTagen?.[sd.id] && sd.typer.every((t) => S.album?.[t]));
function albumRuta(x, y, w) {
  const y0 = y;
  y += brodtext(T(['Every kind of vehicle that fills up at your station lands here. Fill a page for gems!', 'Varje sorts fordon som tankar hos dig hamnar här. Fyll en sida för ädelstenar!']), x, y, w) + 4;
  for (const sd of ALBUM) {
    y += rubrik(T(sd.namn), x, y, w);
    const c1 = Math.floor(w / 4); let plats = 0;
    sd.typer.forEach((typ) => {
      const cw = typ === 'lastbil' ? c1 * 2 : c1, cx0 = x + plats, sett = S.album?.[typ] || 0;
      rad(cx0, y, cw - 3, 52, sett ? F.kram0 : F.kram1);
      if (sett) { fyll(cx0 + 2, y + 2, cw - 7, 20, F.tur0); fyll(cx0 + 2, y + 17, cw - 7, 5, F.sand1); fyll(cx0 + 2, y + 22, cw - 7, 8, F.krom3); fyll(cx0 + 2, y + 22, cw - 7, 1, F.krom4); for (let q = 3; q < cw - 9; q += 8) fyll(cx0 + 2 + q, y + 28, 4, 1, F.gul1); }
      const bild = G.fordon(typ === 'vip' ? 'bil' : typ, typ === 'vip' ? 0xf6d050 : typ === 'veteran' ? 0 : 0x5a90dc, 'h', 0);
      const bit = sett ? bild : siluett(bild), maxW = cw - 9, bw = Math.min(bild.width, maxW);   // långtradaren har två rutor
      const bx = cx0 + Math.round((cw - 3 - bw) / 2), by = y + 30 - bild.height;
      g.drawImage(bit, bild.width - bw, 0, bw, bild.height, Math.round(bx), Math.round(by), bw, bild.height);
      if (typ === 'vip' && sett) skriv('VIP', cx0 + (cw - 3) / 2, by - 2, { align: 'c', color: F.gul0, outline: F.kontur });
      const namn = typ === 'vip' ? 'VIP' : T(FORDON[typ].namn);
      skriv(sett ? namn.charAt(0).toUpperCase() + namn.slice(1) : '?', cx0 + (cw - 3) / 2, y + 33, { align: 'c', color: sett ? F.blak : F.blak3 });
      if (sett) skriv(`x${tal(sett)}`, cx0 + (cw - 3) / 2, y + 42, { align: 'c', color: F.blak3 });
      plats += cw;
    });
    y += 56;
    const har = sd.typer.filter((t) => S.album?.[t]).length;
    if (S.albumTagen?.[sd.id]) { bock(x, y, T(['Page done', 'Sidan är klar'])); y += 18; }
    else if (har === sd.typer.length) { knapp(`album:ta:${sd.id}`, x, y, w, 22, T(['Collect +{0}', 'Hämta +{0}'], ALBUM_GEMS), () => api.taAlbum(sd.id), { farg: 'gron', ikon: ik('gem'), ljud: null }); y += 28; }
    else { skriv(T(['{0}/{1} seen. A full page gives {2} gems.', '{0}/{1} sedda. En full sida ger {2} ädelstenar.'], har, sd.typer.length, ALBUM_GEMS), x, y, { color: F.blak3 }); y += 16; }
    y += 4;
  }
  return y - y0;
}

// ================= MÅL =================
function malRuta(x, y, w) {
  const y0 = y, m = M(), nasta = MACKAR[S.mack + 1], stangd = nasta && !S.mackar[S.mack + 1].open;
  rad(x, y, w, stangd ? 62 : 40);
  rita(ik('stjarna'), x + 5, y + 5);
  skriv(T(['Stars {0}/{1}', 'Stjärnor {0}/{1}'], Math.min(m.stjarnor, STJARNOR_KRAV), STJARNOR_KRAV), x + 21, y + 5, { color: F.blak });
  matare(x + 21, y + 17, w - 28, 6, m.stjarnor / STJARNOR_KRAV, F.gul1, F.kram2);
  skriv(nasta ? (stjarnorKvar() ? T(['{0} more opens {1}', '{0} till öppnar {1}'], stjarnorKvar(), T(nasta.namn)) : T(['{0} is ready on the map!', '{0} väntar på kartan!'], T(nasta.namn))) : T(['The whole road is yours!', 'Hela vägen är din!']), x + 21, y + 27, { color: F.blak3 });
  // och mynten som krävs efter stjärnorna, i förväg (rapporten u4)
  if (stangd) {
    rita(ik('mynt'), x + 5, y + 40);
    skriv(T(['Then {0} coins to drive there', 'Sedan {0} mynt för att åka dit'], tal(mackPris(S.mack + 1))), x + 21, y + 40, { color: F.blak2 });
    matare(x + 21, y + 52, w - 28, 4, S.mynt / mackPris(S.mack + 1), S.mynt >= mackPris(S.mack + 1) ? F.gron1 : F.gul1, F.kram2);
  }
  y += stangd ? 68 : 46;
  y += rubrik(T(['Station goals', 'Mackens mål']), x, y, w);
  const mal = aktivaMal();
  if (!mal.length) { y += brodtext(T(['All goals done here. Drive on down the road!', 'Alla mål klara här. Kör vidare längs vägen!']), x, y, w) + 4; }
  for (const a of mal) {
    rad(x, y, w, 40, a.klar ? F.gul0 : F.kram0);
    stycke(T(a.mal.text, tal(a.n)), x + 6, y + 5, w - 70, { color: F.blak });
    matare(x + 6, y + 29, w - 76, 5, a.har / a.n, a.klar ? F.gron1 : F.gul1, F.kram2);
    if (a.klar) knapp(`mal:${a.mal.id}`, x + w - 62, y + 10, 58, 20, T(['Collect', 'Hämta']), () => api.taMal(a.mal.id), { farg: 'gron', ljud: null });
    else { rita(ik('stjarna'), x + w - 62, y + 13); skriv(`+${MAL_GEMS}`, x + w - 34, y + 15, { color: F.blak2, align: 'r' }); rita(ik('gem'), x + w - 32, y + 13); }
    y += 44;
  }
  y += 4;
  y += rubrik(T(['Today', 'I dag']), x, y, w);
  dagsmal().forEach((x2, k) => {
    // texten bryts före knappen, så långa språk (tyska) inte hamnar under den
    const text = T(x2.def.text, tal(x2.n)), th = hojdFor(text, w - 76), h = Math.max(30, th + 15);
    rad(x, y, w, h, x2.tagen ? F.kram1 : x2.har >= x2.n ? F.gul0 : F.kram0);
    stycke(text, x + 6, y + 5, w - 76, { color: x2.tagen ? F.blak3 : F.blak });
    matare(x + 6, y + h - 11, w - 76, 5, x2.har / x2.n, F.tur1, F.kram2);
    const my = y + Math.round(h / 2) - 15;
    if (x2.tagen) bock(x + w - 20, my + 9);
    else if (x2.har >= x2.n) knapp(`dag:${k}`, x + w - 62, my + 5, 58, 20, `+${x2.gems}`, () => api.taDagsmal(k), { farg: 'tur', ikon: ik('gem'), ljud: null });
    else { skriv(`+${x2.gems}`, x + w - 20, my + 11, { color: F.blak2, align: 'r' }); rita(ik('gem'), x + w - 18, my + 9); }
    y += h + 4;
  });
  // bilalbumet
  if (NYTT) {
  y += 4;
  knapp('album:oppna', x, y, w, 22, T(['Car Album {0}/{1}', 'Bilalbumet {0}/{1}'], albumAntal(), albumTyper()), () => visa('album'), { farg: albumRedo() ? 'gron' : 'tur', ikon: ik('stjarna') });
  if (albumRedo()) lampa(x + w - 4, y + 1);
  y += 26;
  }
  // veckans händelse
  const h = handelseNu();
  y += 4;
  y += rubrik(T(['Weekend event', 'Helgens händelse']), x, y, w);
  if (h) {
    const klar = S.handelse.har >= h.mal;
    const th = hojdFor(T(h.text), w - 12), hh = 38 + th, my = y + 22 + th;   // rutan växer med texten
    rad(x, y, w, hh, F.gul0);
    rita(ik(h.typ), x + 5, y + 5);
    skriv(T(h.namn), x + 21, y + 5, { color: F.rod3 });
    stycke(T(h.text), x + 6, y + 18, w - 12, { color: F.blak2 });
    matare(x + 6, my + 2, w - 108, 6, S.handelse.har / h.mal, F.gul2, F.kram2);
    skriv(`${Math.min(S.handelse.har, h.mal)}/${h.mal}`, x + w - 66, my, { color: F.blak2, align: 'r' });
    if (S.handelse.tagen) bock(x + w - 20, my - 2);
    else if (klar) knapp('handelse:ta', x + w - 62, my - 6, 58, 18, `+${HANDELSE_GEMS}`, () => api.taHandelse(), { farg: 'tur', ikon: ik('gem'), ljud: null });
    y += hh + 4;
  } else {
    const n = nastaHandelse();
    if (n) y += brodtext(T(['Next: {0} in {1} days (Thursday to Sunday).', 'Nästa: {0} om {1} dagar (torsdag till söndag).'], T(n.h.namn), n.dagar), x, y, w) + 4;
  }
  return y - y0;
}

// ================= KARTAN =================
function kartRuta(x, y, w) {
  const y0 = y;
  y += brodtext(T(['Every station down the road pays more. Stations with a manager keep earning while you are elsewhere.', 'Varje mack längre bort betalar mer. Mackar med föreståndare tjänar vidare medan du är någon annanstans.']), x, y, w) + 6;
  MACKAR.forEach((mk, i) => {
    const m = S.mackar[i], har2 = i === S.mack, vh = 30, h = 46 + vh;
    rad(x, y, w, h, har2 ? F.gul0 : m.open ? F.kram0 : F.kram1);
    { const v = G.vykort(i, w - 4); g.drawImage(v, x + 2, y + 2); if (!m.open) { g.globalAlpha = 0.5; fyll(x + 2, y + 2, w - 4, vh - 1, F.natt3); g.globalAlpha = 1; } fyll(x + 2, y + vh + 1, w - 4, 1, F.kram4); }
    y += vh;
    rita(ik(m.open ? 'karta' : 'las'), x + 5, y + 5);
    skriv(T(mk.namn), x + 21, y + 5, { color: F.blak });
    skriv(T(['Pays x{0}', 'Betalar x{0}'], tal(mk.mult)), x + 21, y + 17, { color: F.blak3 });
    if (m.open) {
      for (let s = 0; s < Math.min(STJARNOR_KRAV, m.stjarnor); s += 2) rita(ik('stjarna'), x + 20 + (s / 2) * 11, y + 29);
      if (har2) skriv(T(['You are here', 'Du är här']), x + w - 6, y + 31, { color: F.gron3, align: 'r' });
      else knapp(`mack:${i}`, x + w - 62, y + 22, 58, 20, T(['Drive', 'Åk dit']), () => api.bytMack(i), { farg: 'tur' });
    } else {
      const ok = nastaMackOk(i - 1);
      if (!ok) skriv(T(['Needs {0} stars at {1}', 'Kräver {0} stjärnor vid {1}'], mk.stjarnor, T(MACKAR[i - 1].namn)), x + 21, y + 30, { color: F.rod3 });
      else prisKnapp(`mack:${i}`, x + w - 70, y + 22, 66, mackPris(i), () => api.oppnaMack(i));
    }
    y += h - vh + 4;
  });
  if (!S.kop.own.dubbel) {
    y += 4;
    const pi = api.passInfo?.();   // rapporten p4: med tiden till nästa mack när stjärnorna är klara
    const dt = pi?.sekDubbel != null ? T(['At your pace you reach {0} in {1}. With Double Till: {2}.', 'I din takt når du {0} om {1}. Med Dubbel kassa: {2}.'], pi.namn, hm(pi.sek), hm(pi.sekDubbel))
      : T(['Get down the road twice as fast: all income x2, forever.', 'Kom längs vägen dubbelt så fort: all intäkt x2, för alltid.']);
    const dh = Math.max(44, 22 + hojdFor(dt, w - 92));
    rad(x, y, w, dh, F.gul0);
    rita(ik('mynt'), x + 5, y + 5);
    skriv(T(KOP.dubbel.namn), x + 21, y + 5, { color: F.rod3 });
    stycke(dt, x + 21, y + 17, w - 92, { color: F.blak2 });
    knapp('kop:dubbel', x + w - 66, y + (dh >> 1) - 10, 62, 20, api.pris('dubbel'), () => api.kop('dubbel'), { farg: 'rod', ljud: null });
    api.sett?.('dubbel');
    y += dh + 4;
  }
  return y - y0;
}

// ================= GÅVAN =================
function gavaText(i) {
  const gv = GAVOR[i];
  if (gv.typ === 'gems') return ['gem', `${gv.n}`];
  if (gv.typ === 'boost') return ['boost', `${gv.min} min`];
  return ['mynt', tal(api.gavaMynt(i))];
}
function gavaRuta(x, y, w) {
  const y0 = y, klar = gavaKlar(), cur = S.gava.idx % 7;
  y += brodtext(T(['A gift every day. Come back tomorrow for the next one!', 'En gåva varje dag. Kom tillbaka i morgon för nästa!']), x, y, w) + 6;
  const kol = 4, tw = Math.floor((w - 3 * 4) / kol);
  for (let i = 0; i < 7; i++) {
    const c = i % kol, tx = x + c * (tw + 4) + (i >= 4 ? (tw + 4) / 2 : 0), ty = y + Math.floor(i / kol) * 56;
    const tagen = i < cur || (!klar && i === (cur + 6) % 7 && cur === 0 && S.gava.idx > 0), nu = i === cur;
    rad(tx, ty, tw, 52, nu && klar ? F.gul0 : tagen ? F.kram2 : F.kram0);
    if (nu && klar && Math.floor(performance.now() / 400) % 2) kakel(tx, ty, tw, 52, 2, 'rgba(232,170,56,0.25)');
    skriv(T(['Day {0}', 'Dag {0}'], i + 1), tx + tw / 2, ty + 4, { align: 'c', color: F.blak2 });
    const [ikn, s] = gavaText(i);
    rita(ik(i === 6 ? 'gava' : ikn), tx + (tw >> 1) - 6, ty + 17);
    skriv(s, tx + tw / 2, ty + 34, { align: 'c', color: F.blak });
    if (tagen) rita(ik('bock'), tx + tw - 13, ty + 15);
  }
  y += 116;
  const svit = svitNu();
  if (svit > 0) { rita(ik('eld'), x, y); skriv(T(['{0} day streak: +{1}% bonus', '{0} dagar i rad: +{1} % bonus'], svit, Math.round(Math.min(1, 0.1 * svit) * 100)), x + 15, y + 2, { color: F.rod3 }); y += 16; }
  if (klar) knapp('gava:ta', x, y, w, 24, T(['Collect', 'Hämta']), () => api.taGava(), { farg: 'gron', ikon: ik('gava'), ljud: null });
  else knapp('gava:imorgon', x, y, w, 24, T(['Come back tomorrow', 'Kom tillbaka i morgon']), null, { farg: 'gra', av: true });
  y += 30;
  return y - y0;
}

// ================= BUTIKEN =================
// ett köp i butiken (rad med namn, text, lapp och prisknapp) → höjden
function kopRad(k, x, y, w, o = {}) {
  const p = KOP[k], agd = !p.forbruk && S.kop.own[k], text = T(p.text), bast = p.basta || o.erbjudande;
  const extra = o.slut ? 12 : 0, th = hojdFor(text, w - 84), h = Math.max(42, 18 + th + 4 + extra);
  rad(x, y, w, h, bast ? F.gul0 : agd ? F.kram1 : F.kram0);
  if (o.erbjudande) kakel(x, y, w, 2, 1, F.rod2);
  rita(ik(p.gems && p.forbruk ? 'gem' : k === 'dubbel' ? 'mynt' : k === 'natt' ? 'klocka' : k === 'roadtrip' ? 'boost' : 'krona'), x + 5, y + 5);
  skriv(T(p.namn), x + 21, y + 5, { color: bast ? F.rod3 : F.blak });
  stycke(text, x + 21, y + 17, w - 84, { color: F.blak2 });
  if (o.slut) {
    const kvar = Math.max(0, o.slut - Date.now()) / 1000;
    skriv(T(['Only for {0} more', 'Bara i {0} till'], `${Math.floor(kvar / 3600)}h ${String(Math.floor((kvar % 3600) / 60)).padStart(2, '0')}m`), x + 21, y + h - 13, { color: F.rod3 });
  }
  const lapp = o.erbjudande ? T(['Offer', 'Erbjudande']) : p.basta ? T(['Best deal', 'Bästa köpet']) : p.varde ? T(['Best value', 'Bäst värde']) : '';
  if (lapp) { const lw = textW(lapp) + 8; kakel(x + w - lw - 4, y - 4, lw, 11, 1, bast ? F.rod2 : F.tur2); skriv(lapp, x + w - lw, y - 3, { color: F.vit }); }
  if (agd) bock(x + w - 54, y + h / 2 - 6, T(['Owned', 'Köpt']));
  else knapp(`kop:${k}`, x + w - 62, y + h / 2 - 10, 58, 22, api.pris(k), () => api.kop(k), { farg: bast ? 'rod' : 'tur', ljud: null });
  return h;
}
function butikRuta(x, y, w, d) {
  const y0 = y;
  // köpen först; startpaketet ligger överst med nedräkning de 48 timmar det säljs (rapporten u5)
  const erb = api.erbjudande?.();
  if (erb) { y += kopRad(erb.k, x, y + 4, w, { erbjudande: true, slut: erb.slut }) + 10; api.sett?.(erb.k); }
  y += rubrik(T(['Road shop', 'Vägbutiken']), x, y, w);
  if (d.fokus === 'gems') y += brodtext(T(['Gems help you build faster.', 'Ädelstenar hjälper dig att bygga fortare.']), x, y, w, F.rod3) + 4;
  for (const k of KOPORDNING) {
    if (erb && k === erb.k) continue;
    y += kopRad(k, x, y, w) + 6;
  }
  knapp('butik:aterstall', x, y, w, 22, T(['Restore purchases', 'Återställ köp']), () => api.aterstall(), { farg: 'krom' });
  y += 30;
  y += rubrik(T(['Use gems', 'Använd ädelstenar']), x, y, w);
  rad(x, y, w, 30); rita(ik('gem'), x + 5, y + 9); skriv(T(['You have {0}', 'Du har {0}'], tal(S.gems)), x + 21, y + 11, { color: F.blak }); gemPengar(x + w - 6, y + 11, 'r'); y += 34;
  const sack = api.sackMynt();
  const gemRader = [
    ['boost', T(['Double income for {0} min', 'Dubbel intäkt i {0} min'], BOOST_MIN), BOOST_GEMS, () => api.gemBoost()],
    ['mynt', T(['A bag of {0} coins', 'En säck med {0} mynt'], tal(sack)), SACK_GEMS, () => api.gemSack()],
    ['husbil', T(['A camper caravan arrives now', 'En husbilskaravan kommer nu'], 5), KARAVAN_GEMS, () => api.gemKaravan()],
  ];
  for (const [ikn, s, n, gor] of gemRader) {
    rad(x, y, w, 28);
    rita(ik(ikn), x + 5, y + 8);
    stycke(s, x + 21, y + 4, w - 84, { color: F.blak });
    if (ikn === 'husbil' && !har('diesel')) skriv(T(['Needs diesel', 'Kräver diesel']), x + w - 6, y + 10, { color: F.blak3, align: 'r' });
    else gemKnapp(`gem:${ikn}`, x + w - 58, y + 4, 54, n, gor);
    y += 32;
  }
  y += 4;
  y += brodtext(T(['One-time purchases are yours forever and can be restored on a new phone. No ads, ever.', 'Engångsköp är dina för alltid och kan återställas på en ny telefon. Aldrig reklam.']), x, y, w, F.blak3);
  return y - y0 + 4;
}
// ================= MENYN =================
// volymen: minus, mätare, plus (rapporten u6: förut bara ett plus som stegade runt)
function vredRad(id, ikn, namn, del, x, y, w, gor) {
  rad(x, y, w, 30);
  rita(ik(ikn), x + 5, y + 9);
  skriv(namn, x + 21, y + 10, { color: F.blak });
  knapp(`${id}:ner`, x + w - 84, y + 3, 24, 24, '-', () => gor(-1), { farg: del > 0 ? 'krom' : 'gra', tryckAv: true });
  matare(x + w - 57, y + 12, 30, 7, del / 0.85, F.tur1, F.kram2);
  knapp(`${id}:upp`, x + w - 26, y + 3, 24, 24, '', () => gor(1), { farg: del < 0.85 ? 'tur' : 'gra', ikon: ik('plus'), tryckAv: true });
}
function menyRuta(x, y, w) {
  const y0 = y;
  vredRad('meny:musik', 'musik', T(['Music', 'Musik']), S.ljud.musik, x, y, w, (d) => api.vred('musik', d)); y += 34;
  vredRad('meny:ljud', 'ljud', T(['Sound', 'Ljud']), S.ljud.ljud, x, y, w, (d) => api.vred('ljud', d)); y += 34;
  const notis = api.notisPa();
  rad(x, y, w, 26); rita(ik('notis'), x + 5, y + 7); skriv(T(['Notifications', 'Notiser']), x + 21, y + 8, { color: F.blak });
  knapp('meny:notis', x + w - 52, y + 3, 48, 20, notis ? T(['On', 'På']) : T(['Off', 'Av']), () => api.notis(!notis), { farg: notis ? 'gron' : 'gra' });
  y += 30;
  rad(x, y, w, 26); rita(ik('karta'), x + 5, y + 7); skriv(T(['Language', 'Språk']), x + 21, y + 8, { color: F.blak });
  knapp('meny:sprak', x + w - 96, y + 3, 92, 20, sprakNamn(), () => visa('sprak'), { farg: 'krom' });
  y += 34;
  const lista = [
    ['meny:vanner', 'vanner', T(['Friends', 'Kompisar']), () => visa('vanner'), 'tur'],
    ['meny:fler', 'flerspel', T(['More games', 'Fler spel']), () => visa('fler'), 'tur'],
    ['meny:guide', 'mal', T(['Show the guide again', 'Visa guiden igen']), () => api.guideIgen(), 'krom'],
    ['meny:betyg', 'stjarna', T(['Rate the game', 'Betygsätt spelet']), () => api.betyg(), 'gul'],
    ['meny:aterstall', 'butik', T(['Restore purchases', 'Återställ köp']), () => api.aterstall(), 'krom'],
    ['meny:integritet', 'las', T(['Privacy', 'Integritet']), () => api.lank('privacy'), 'krom'],
    ['meny:support', 'kugge', T(['Support', 'Support']), () => api.lank('support'), 'krom'],
  ];
  for (const [id, ikn, s, gor, farg] of lista) { knapp(id, x, y, w, 22, s, gor, { farg, ikon: ik(ikn) }); y += 26; }
  y += 2;
  y += stycke(api.versionsrad(), x, y, w, { color: F.blak3, align: 'c' });
  return y - y0 + 2;
}
function sprakRuta(x, y, w) {
  const y0 = y;
  for (const [kod, namn] of SPRAKLISTA) {
    knapp(`sprak:${kod}`, x, y, w, 20, namn, () => api.sprak(kod), { farg: kod === SPRAK ? 'gron' : 'kram' });
    y += 24;
  }
  return y - y0;
}

// ================= KOMPISAR =================
function vanRuta(x, y, w) {
  const y0 = y, v = api.vanner();
  y += brodtext(T(['Share your code with friends. You see each other\'s stations, stars and streaks here.', 'Dela din kod med kompisar. Här ser ni varandras mackar, stjärnor och svitter.']), x, y, w) + 6;
  rad(x, y, w, 30, F.gul0);
  skriv(T(['Your code', 'Din kod']), x + 6, y + 4, { color: F.blak2 });
  skriv(v.kod ? `${v.kod.slice(0, 3)} ${v.kod.slice(3)}` : '...', x + 6, y + 16, { color: F.rod3 });
  knapp('van:dela', x + w - 70, y + 5, 66, 20, T(['Invite', 'Bjud in']), () => api.delaKod(), { farg: 'tur', ikon: ik('dela') });
  y += 36;
  knapp('van:lagg', x, y, w, 22, T(['Add a friend code', 'Lägg till en kompiskod']), () => visa('kod', { fri: true, kod: '' }), { farg: 'gron', ikon: ik('plus') });
  y += 28;
  if (!v.lista.length) y += brodtext(v.laddar ? T(['Loading...', 'Laddar...']) : T(['No friends yet.', 'Inga kompisar än.']), x, y, w, F.blak3) + 4;
  for (const f of v.lista) {
    rad(x, y, w, 28);
    rita(ik('vanner'), x + 5, y + 8);
    skriv(String(f.namn || '?').slice(0, 22), x + 21, y + 4, { color: F.blak });
    const mk = MACKAR[Math.max(0, Math.min(MACKAR.length - 1, (f.rang | 0) - 1))];
    skriv(`${T(mk.namn)}${f.streak ? `  ${f.streak}d` : ''}`, x + 21, y + 15, { color: F.blak3 });
    if (f.streak) rita(ik('eld'), x + w - 74, y + 8);
    if (NYTT && f.kod) knapp(`besok:${f.kod}`, x + w - 58, y + 4, 54, 20, T(['Visit', 'Hälsa på']), () => api.besok(f), { farg: 'tur' });
    y += 32;
  }
  return y - y0;
}
// en väns mack (rapporten s5): tomten ovanifrån med husen, nivåerna och stjärnorna, och dagens dricks
function besokRuta(x, y, w, d) {
  const y0 = y;
  if (d.laddar) return brodtext(T(['Driving over...', 'Kör dit...']), x, y, w, F.blak3) + 4;
  const m = d.mack;
  if (!m) {
    y += brodtext(d.fel === 'van' || d.fel === 'kod' ? T(['You can only visit friends.', 'Du kan bara hälsa på kompisar.']) : d.fel ? T(['No connection right now.', 'Ingen uppkoppling just nu.']) : T(['{0} has not opened the station since the update. Try again later!', '{0} har inte öppnat macken sedan uppdateringen. Försök igen senare!'], String(d.namn || '?')), x, y, w, F.blak2) + 6;
    knapp('besok:stang', x, y, w, 20, T(['Close', 'Stäng']), stang, { farg: 'krom', ljud: 'close' });
    return y + 24 - y0;
  }
  const mk = MACKAR[Math.max(0, Math.min(MACKAR.length - 1, m.st | 0))];
  rad(x, y, w, 24, F.gul0);
  skriv(String(d.namn || '?').slice(0, 22), x + 6, y + 3, { color: F.blak });
  skriv(T(mk.namn), x + 6, y + 13, { color: F.blak3 });
  rita(ik('stjarna'), x + w - 16, y + 6);
  skriv(String(m.stj | 0), x + w - 20, y + 8, { align: 'r', color: F.rod3 });
  y += 28;
  // tomten: 13×13 rutor, vägen under; skyltarna på översta raden sticker upp
  y += 30;
  const ts = Math.floor(w / KOLS), tw = ts * KOLS, tx = x + ((w - tw) >> 1);
  const vy = y + ts * RADER, mb = G.mark(Math.max(0, Math.min(3, m.st | 0)), L);   // samma mark som i spelet, beskuren
  g.drawImage(mb, L.lx, L.ly, tw, ts * RADER, tx, y, tw, ts * RADER);
  g.drawImage(mb, 0, L.vag - 3, tw, 15, tx, vy, tw, 15);
  fyll(tx - 1, y - 1, tw + 2, 1, F.kram4); fyll(tx - 1, y - 1, 1, ts * RADER + 16, F.kram4); fyll(tx + tw, y - 1, 1, ts * RADER + 16, F.kram4); fyll(tx - 1, vy + 15, tw + 2, 1, F.kram4);
  // husen, stationerna och pyntet i samma bilder som i spelet, bakifrån och fram
  const saker = (m.obj || []).map(([k, c, r, extra]) => ({ k, c, r, extra, w: BYGG[k]?.w || 1, h: BYGG[k]?.h || 1 })).sort((a, b) => a.r + a.h - b.r - b.h);
  for (const o of saker) {
    const n = m.niva?.[o.k] | 0, mx = tx + (o.c + o.w / 2) * ts, bot = y + (o.r + o.h) * ts;
    if (o.k === 'infart' || o.k === 'utfart') { g.drawImage(G.infart(o.k === 'utfart'), 0, 0, 16, 20, Math.round(mx - 8), bot - ts, 16, 20); continue; }
    if (o.k === 'lastbil') { g.drawImage(G.lastbilsplan(), Math.round(mx - 32), bot - 30); continue; }
    if (o.k === 'tvatt') { for (const b of [G.tvattBak(), G.tvattFram(0, false)]) rita(b, mx - b.width / 2, bot - b.height + 2); continue; }
    const b = o.k === 'dekor' ? dekorBild(o.extra || 'kaktus') : o.k === 'diner' ? G.diner(n) : o.k === 'kiosk' ? G.kiosk(n) : o.k === 'verkstad' ? G.verkstad(false) : o.k === 'ladd' ? G.laddstolpe(false) : o.k === 'luft' ? G.luftstation(false) : o.k === 'bensin' || o.k === 'diesel' ? G.pump(o.k, n, false, 0) : null;
    if (b) rita(b, mx - b.width / 2, bot - b.height + 1);
  }
  y = vy + 18;
  // dricksen: en gång per vän och dag, båda får mynt
  const n = api.dricksMynt();
  if (d.gav) {
    rad(x, y, w, 24, F.gron0);
    bock(x + 6, y + 6, T(['Tip given today. Come back tomorrow!', 'Dricks given i dag. Kom tillbaka i morgon!']));
    y += 28;
  } else {
    y += brodtext(T(['Leave a tip: you both get {0} coins.', 'Lämna dricks: ni får båda {0} mynt.'], tal(n)), x, y, w, F.blak2) + 4;
    knapp('besok:dricks', x, y, w, 22, d.skickar ? '...' : T(['Leave a tip', 'Lämna dricks']), () => api.dricks(), { farg: 'gron', ikon: ik('mynt') });
    y += 26;
  }
  return y - y0;
}
function kodRuta(x, y, w, d) {
  const y0 = y, kod = d.kod || '';
  rad(x, y, w, 24, F.kram0);
  const visas = (kod + '______').slice(0, 6);
  skriv(`${visas.slice(0, 3)} ${visas.slice(3)}`, x + w / 2, y + 7, { align: 'c', color: F.rod3, scale: 1 });
  y += 30;
  if (d.fel) { y += brodtext(d.fel, x, y, w, F.rod3) + 2; }
  const kw = Math.floor((w - 8) / 3);
  ['1', '2', '3', '4', '5', '6', '7', '8', '9', '<', '0', 'OK'].forEach((s, i) => {
    const c = i % 3, r = Math.floor(i / 3);
    knapp(`kod:${s}`, x + c * (kw + 4), y + r * 26, kw, 22, s, () => api.kodTryck(s), { farg: s === 'OK' ? (kod.length === 6 ? 'gron' : 'gra') : s === '<' ? 'krom' : 'kram' });
  });
  y += 4 * 26 + 2;
  knapp('kod:avbryt', x, y, w, 20, T(['Cancel', 'Avbryt']), stang, { farg: 'krom', ljud: 'close' });
  y += 24;
  return y - y0;
}

// ================= FLER SPEL =================
function flerRuta(x, y, w) {
  const y0 = y, appar = api.flerSpel();
  y += brodtext(T(['More games from 8bitcat.', 'Fler spel från 8bitcat.']), x, y, w) + 6;
  const kol = 3, tw = Math.floor((w - 8) / kol);
  appar.forEach((a, i) => {
    const tx = x + (i % kol) * (tw + 4), ty = y + Math.floor(i / kol) * 66;
    rad(tx, ty, tw, 62);
    const s = 36, ix = tx + ((tw - s) >> 1);
    if (a.bild?.complete && a.bild.naturalWidth) { g.imageSmoothingEnabled = true; g.drawImage(a.bild, ix, ty + 4, s, s); g.imageSmoothingEnabled = false; }
    else kakel(ix, ty + 4, s, s, 4, F.tur2);
    const namn = String(a.namn || '').split(/[:\-–]/)[0].trim(), rader = [];
    for (const ord of namn.split(' ')) { const sist = rader.at(-1); if (sist && textW(`${sist} ${ord}`) <= tw - 4) rader[rader.length - 1] = `${sist} ${ord}`; else rader.push(ord); }
    rader.slice(0, 2).forEach((r, k) => skriv(r.length > 12 ? r.slice(0, 11) + '.' : r, tx + tw / 2, ty + 42 + k * 9, { align: 'c', color: F.blak }));
    yta(`fler:${a.id}`, tx, ty, tw, 62, () => api.oppnaSpel(a));
  });
  y += Math.ceil(appar.length / kol) * 66;
  return y - y0;
}

// ================= DE SMÅ KORTEN =================
function belRuta(x, y, w, d) {
  const y0 = y;
  if (d.ikon) { const c = ik(d.ikon); g.save(); g.translate(x + w / 2 - 12, y + 2); g.scale(2, 2); g.drawImage(c, 0, 0); g.restore(); y += 30; }
  y += stycke(d.text || '', x, y, w, { color: F.blak, align: 'c' }) + 8;
  knapp('bel:ok', x + 20, y, w - 40, 22, d.knapp || T(['Great!', 'Toppen!']), stang, { farg: 'gron', ljud: 'tap' });
  return y + 26 - y0;
}
function bortaRuta(x, y, w, d) {
  const y0 = y;
  const tim = Math.floor(d.sek / 3600), min = Math.floor((d.sek % 3600) / 60);
  y += stycke(T(['Your manager ran the station for {0}h {1}m and earned:', 'Föreståndaren skötte macken i {0} h {1} min och tjänade:'], tim, min), x, y, w, { color: F.blak2, align: 'c' }) + 4;
  rita(ik('mynt'), x + w / 2 - textW(tal(d.mynt)) / 2 - 8, y);
  skriv(tal(d.mynt), x + w / 2 + 7, y + 2, { align: 'c', color: F.rod3 });
  y += 18;
  if (d.natt && !S.kop.own.natt) {
    const nt = T(['You were away longer than {0} hours. Night Shift lets your manager work for 24.', 'Du var borta längre än {0} timmar. Med Nattskiftet jobbar föreståndaren i 24.'], 8);
    const nh = Math.max(50, 20 + hojdFor(nt, w - 76));
    rad(x, y, w, nh, F.gul0);
    skriv(T(KOP.natt.namn), x + 6, y + 4, { color: F.rod3 });
    stycke(nt, x + 6, y + 16, w - 76, { color: F.blak2 });
    knapp('kop:natt', x + w - 64, y + (nh >> 1) - 8, 60, 20, api.pris('natt'), () => api.kop('natt'), { farg: 'rod', ljud: null });
    api.sett?.('natt');
    y += nh + 6;
  }
  const dubbelGems = Math.max(5, Math.ceil(d.mynt / Math.max(1, takt() * 60) / 3));
  if (d.mynt > 0) {
    knapp('borta:dubbla', x, y, w, 22, T(['Double it', 'Dubbla']), () => api.bortaTa(true, dubbelGems), { farg: S.gems >= dubbelGems ? 'tur' : 'gra', ljud: null });
    skriv(`${dubbelGems}`, x + w - 22, y + 6, { color: F.vit, align: 'r' }); rita(ik('gem'), x + w - 20, y + 4);
    gemPengar(x + w / 2, y + 26, 'c');
    y += 40;
  }
  knapp('borta:ta', x, y, w, 22, T(['Collect', 'Hämta']), () => api.bortaTa(false), { farg: 'gron', ljud: null });
  return y + 26 - y0;
}
function erbRuta(x, y, w, d) {
  const y0 = y, p = KOP[d.k];
  if (d.mur) y += stycke(T(['Short on coins? This gets you going.', 'Räcker inte mynten? Det här får fart på dig.']), x, y, w, { color: F.rod3, align: 'c' }) + 4;
  const c = ik(d.k === 'roadtrip' ? 'boost' : d.k === 'dubbel' ? 'mynt' : 'gem');
  g.save(); g.translate(x + w / 2 - 12, y + 2); g.scale(2, 2); g.drawImage(c, 0, 0); g.restore();
  y += 30;
  y += stycke(T(p.text), x, y, w, { color: F.blak, align: 'c' }) + 4;
  if (d.slut) { const kvar = Math.max(0, d.slut - Date.now()) / 1000; y += stycke(T(['Only for {0} more', 'Bara i {0} till'], `${Math.floor(kvar / 3600)}h ${Math.floor((kvar % 3600) / 60)}m`), x, y, w, { color: F.rod3, align: 'c' }) + 4; }
  knapp(`erb:${d.k}`, x + 10, y, w - 20, 24, api.pris(d.k), () => api.kop(d.k), { farg: 'rod', ljud: null });
  y += 28;
  knapp('erb:nej', x + 30, y, w - 60, 26, T(['Not now', 'Inte nu']), stang, { farg: 'krom', ljud: 'close' });
  return y + 30 - y0;
}
// tid i timmar och minuter (eller «nu»)
const hm = (s) => (s < 60 ? T(['right away', 'direkt']) : s >= 3600 ? T(['{0}h {1}m', '{0} h {1} min'], Math.floor(s / 3600), Math.floor((s % 3600) / 60)) : T(['{0} min', '{0} min'], Math.ceil(s / 60)));
// rapporten p4: stjärnorna är klara men mynten räcker inte till nästa mack
function passRuta(x, y, w) {
  const y0 = y, p = api.passInfo();
  if (!p) { knapp('pass:ok', x + 30, y, w - 60, 24, T(['Great!', 'Toppen!']), stang, { farg: 'gron' }); return 28; }
  y += stycke(T(['You have the stars for {0}! Now it needs {1} more coins.', 'Du har stjärnorna till {0}! Nu behövs {1} mynt till.'], p.namn, tal(p.kvar)), x, y, w, { color: F.blak, align: 'c' }) + 4;
  y += stycke(T(['At your pace: {0}', 'I din takt: {0}'], hm(p.sek)), x, y, w, { color: F.blak2, align: 'c' }) + 6;
  const rader = [p.sekDubbel != null && ['dubbel', 'mynt', p.sekDubbel], ['allt', 'krona', p.sekAllt]].filter(Boolean);
  for (const [k, ikn, sek] of rader) {
    rad(x, y, w, 32, k === 'allt' ? F.gul0 : F.kram0);
    rita(ik(ikn), x + 5, y + 6);
    skriv(T(KOP[k].namn), x + 21, y + 5, { color: F.rod3 });
    stycke(sek < 60 ? T(['There right away', 'Framme direkt']) : T(['There in {0}', 'Framme om {0}'], hm(sek)), x + 21, y + 17, w - 92, { color: F.gron3 });
    knapp(`pass:${k}`, x + w - 66, y + 6, 62, 20, api.pris(k), () => api.kop(k), { farg: 'rod', ljud: null });
    y += 36;
  }
  knapp('pass:nej', x + 30, y + 2, w - 60, 26, T(['Not now', 'Inte nu']), stang, { farg: 'krom', ljud: 'close' });
  return y + 32 - y0;
}
function notisRuta(x, y, w) {
  const y0 = y;
  rita(G.figur('majken', 0, 'n', 0), x + w / 2 - G.FIGUR.mx, y);
  y += 26;
  y += stycke(T(['Can I tell you when the till is full, your daily gift is ready or a convoy is on its way?', 'Får jag säga till när kassan är full, dagens gåva väntar eller en konvoj är på väg?']), x, y, w, { color: F.blak, align: 'c' }) + 8;
  knapp('notis:ja', x + 10, y, w - 20, 22, T(['Yes please', 'Ja tack']), () => { stang(); api.notisSvar(true); }, { farg: 'gron' });
  y += 26;
  knapp('notis:nej', x + 30, y, w - 60, 26, T(['Not now', 'Inte nu']), () => { stang(); api.notisSvar(false); }, { farg: 'krom', ljud: 'close' });
  return y + 30 - y0;
}
function bristRuta(x, y, w, d) {
  const y0 = y, brist = d.pris - S.mynt, gems = api.gemsFor(brist);
  y += stycke(T(['You need {0} more coins. Use {1} gems instead?', 'Du behöver {0} mynt till. Vill du använda {1} ädelstenar?'], tal(brist), gems), x, y, w, { color: F.blak, align: 'c' }) + 8;
  knapp('brist:ja', x + 10, y, w - 20, 22, tal(gems), () => api.bristGems(d, gems), { farg: S.gems >= gems ? 'tur' : 'gra', ikon: ik('gem'), ljud: null });
  gemPengar(x + w / 2, y + 26, 'c');
  y += 40;
  knapp('brist:nej', x + 30, y, w - 60, 26, T(['Not now', 'Inte nu']), stang, { farg: 'krom', ljud: 'close' });
  return y + 30 - y0;
}
export { lampa, tid };
