// Road Diner – macken i rörelse: vägen, kön, pumparna, förarna som går till kassan och dinern, verkstaden,
// laddstolparna och långtradarna. Allt räknas i världens bildpunkter (0,0 = övre vänstra hörnet av marken).
import { S, M, mult, niva, har, anstalld, intaktF, tjana, raknaUpp, handelseNu } from './state.js';
import { FORDON, BILFARGER, MACKAR, PRIS, tankTid, betalTid, lagaTid, laddTid, prisF, borden, kioskChans, dricksF,
  LADDPLATSER, LASTBILSPLATSER } from './data.js';
import * as G from './sprites.js';
import { g, fyll, rita, markskugga, matare, yta, F, skriv, textW, kakel } from './ui.js';

// ---------- platserna ----------
export const L = {};
export function planera(bredd) {
  const ox = Math.max(0, Math.round((bredd - 216) / 2));
  Object.assign(L, {
    W: 216 + ox * 2, H: 340, ox, himmel: 22, gang: 92 + 0, topp: 106, bay0: ox + 34, bayDx: 27, bayY: 152, ut: 200, utX: ox + 205, ko: ox + 14,
    vag: 226, vagH: 36, over: ox + 24, lastX: ox + 96, laddX: ox + 178,
    diner: [ox + 2, 22], kiosk: [ox + 104, 34], verkstad: [ox + 170, 34], dack: [ox + 8, 270], last: [ox + 96, 266],
  });
  L.nara = L.vag + 27; L.fjarr = L.vag + 9;
  L.koY = [124, 150, 176, 202];
  L.laddY = [172, 142];
  L.lastY = [L.last[1] + 13, L.last[1] + 33, L.last[1] + 53];
  L.kassaX = L.kiosk[0] + 19; L.kioskDorr = L.kiosk[0] + 42; L.dinerDorr = L.diner[0] + 46;
  L.verkX = L.verkstad[0] + 20;
}
export const bayX = (i) => L.bay0 + i * L.bayDx;

// ---------- det som rör sig ----------
let fordon = [], folk = [], fx = [], nextId = 1;
const bays = [], laddar = [null, null], lastplatser = [null, null, null], bord = [null, null, null, null, null, null];
let kassaKo = [], kassaT = 0, spawnT = 2, trafikT = 1, lastT = 8, arbetare = [], pumpis = null;
export const varld = { fordon: () => fordon, folk: () => folk, bays, laddar, bord, lastplatser, kassaKo: () => kassaKo, missade: 0 };
export let lyssnare = () => {};
export function lyssna(f) { lyssnare = f; }
export function nollstall() {
  fordon = []; folk = []; fx = []; kassaKo = []; arbetare = []; pumpis = null;
  bays.length = 0; for (let i = 0; i < 5; i++) bays.push({ bil: null });
  laddar.fill(null); lastplatser.fill(null); bord.fill(null);
  spawnT = 1.5; trafikT = 0.5; lastT = 6;
}

const rnd = Math.random;
const val = (lista) => lista[(rnd() * lista.length) | 0];
function viktat(lista) {
  const sum = lista.reduce((a, [, w]) => a + w, 0); let r = rnd() * sum;
  for (const [k, w] of lista) { r -= w; if (r <= 0) return k; }
  return lista[0][0];
}
// ---------- förflyttning längs en väg av punkter ----------
function ga(e, dt) {
  if (!e.vag?.length) return true;
  let kvar = e.fart * dt;
  while (kvar > 0 && e.vag.length) {
    const [tx, ty] = e.vag[0], dx = tx - e.x, dy = ty - e.y, d = Math.hypot(dx, dy);
    if (d > 0.01) { if (Math.abs(dx) > Math.abs(dy)) { e.vy = 'h'; e.rikt = dx > 0 ? 1 : -1; } else e.vy = dy > 0 ? 'n' : 'u'; }
    if (d <= kvar) { e.x = tx; e.y = ty; kvar -= d; e.vag.shift(); } else { e.x += dx / d * kvar; e.y += dy / d * kvar; kvar = 0; }
  }
  e.gang = (e.gang || 0) + dt;
  return !e.vag.length;
}
// en bil får inte köra in i bilen framför (bara på vägen och i kön)
function framfri(b) {
  for (const o of fordon) {
    if (o === b || o.lage !== b.lage) continue;
    if (b.lage === 'vag' && o.fil === b.fil && Math.sign(o.x - b.x) === b.rikt && Math.abs(o.x - b.x) < (FORDON[o.typ].langd + FORDON[b.typ].langd) / 2 + 6) return false;
  }
  return true;
}

// ---------- nya bilar ----------
function vilkenTyp() {
  const mack = MACKAR[S.mack], h = handelseNu();
  const lista = mack.typer.map((t) => [t, FORDON[t].vikt * (h?.typ === t ? 4 : 1)]);
  if (har('ladd')) lista.push(['elbil', 4]);
  if (h?.typ === 'veteran' || S.kop.own.allt) lista.push(['veteran', h?.typ === 'veteran' ? 6 : 1]);
  return viktat(lista);
}
function nyBil(typ, fil, kund) {
  const rikt = fil === 'nara' ? 1 : -1;
  const b = { id: nextId++, typ, farg: val(BILFARGER), x: rikt > 0 ? -40 : L.W + 40, y: fil === 'nara' ? L.nara : L.fjarr, vy: 'h', rikt, fil,
    lage: 'vag', fart: 46, kund, behov: null, tank: 0, gang: 0 };
  if (typ === 'veteran') b.farg = (rnd() * 4) | 0;
  fordon.push(b);
  return b;
}
function koPlatser() { return fordon.filter((b) => b.lage === 'ko' || b.lage === 'tillKo').length; }
function spawna(dt) {
  const m = M();
  spawnT -= dt;
  if (spawnT <= 0) {
    const takt = 3.6 / (0.55 + 0.45 * m.pumpar) + 0.8;
    spawnT = takt * (0.75 + rnd() * 0.5);
    const typ = vilkenTyp();
    const b = nyBil(typ, 'nara', true);
    if (typ === 'elbil' && !laddar.some((x) => !x)) b.kund = false;
  }
  trafikT -= dt;
  if (trafikT <= 0) { trafikT = 3 + rnd() * 4; nyBil(val(MACKAR[S.mack].typer), 'fjarr', false); }
  if (har('lastbil')) {
    lastT -= dt;
    if (lastT <= 0) { lastT = (handelseNu()?.typ === 'lastbil' ? 9 : 18) * (0.7 + rnd() * 0.6); if (lastplatser.some((x) => !x)) nyBil('lastbil', 'nara', true); }
  }
}

// ---------- bilarnas liv ----------
function svangIn(b) {
  if (b.typ === 'lastbil') {
    const i = lastplatser.indexOf(null); if (i < 0) return false;
    lastplatser[i] = b; b.plats = i; b.lage = 'tillLast'; b.fart = 30;
    b.vag = [[L.lastX, L.nara], [L.lastX, L.lastY[i]], [L.last[0] + 70, L.lastY[i]]];
    return true;
  }
  if (b.typ === 'elbil') {
    const i = laddar.indexOf(null); if (i < 0) return false;
    laddar[i] = b; b.plats = i; b.lage = 'tillLadd'; b.fart = 32;
    b.vag = [[L.ko, L.nara], [L.ko, L.topp], [L.laddX, L.topp], [L.laddX, L.laddY[i]]];
    return true;
  }
  if (koPlatser() >= L.koY.length) return false;
  b.lage = 'tillKo'; b.fart = 32;
  b.vag = [[L.ko, L.nara], [L.ko, L.koY[L.koY.length - 1] + 26]];
  return true;
}
function behovFor(b) {
  if (b.typ === 'mc' || b.typ === 'elbil') return null;
  const r = rnd();
  if (har('verkstad') && r < 0.2) return 'verkstad';
  if (har('dack') && r > 0.84) return 'dack';
  return null;
}
function stegBil(b, dt) {
  const m = M();
  if (b.lage === 'vag') {
    if (b.kund && b.rikt > 0 && b.x >= (b.typ === 'lastbil' ? L.lastX : L.ko) - 1 && b.x < (b.typ === 'lastbil' ? L.lastX : L.ko) + 6) {
      if (!svangIn(b)) { b.kund = false; if (b.typ !== 'lastbil') { varld.missade++; lyssnare('missad', b); } }
      else return;
    }
    if (framfri(b)) b.x += b.rikt * b.fart * dt, b.gang += dt;
    if (b.x < -60 || b.x > L.W + 60) b.bort = true;
    return;
  }
  if (b.lage === 'tillKo') {
    // stanna bakom bilen framför i kön
    const fore = fordon.filter((o) => o !== b && (o.lage === 'ko' || o.lage === 'tillKo') && o.y < b.y + 0.1 && o.id < b.id);
    const plats = fore.length, maly = L.koY[Math.min(plats, L.koY.length - 1)];
    b.vag = b.vag.length > 1 ? b.vag : [[L.ko, maly]];
    if (b.vag.length === 1) b.vag[0] = [L.ko, maly];
    if (ga(b, dt)) b.lage = 'ko';
    return;
  }
  if (b.lage === 'ko') {
    const plats = fordon.filter((o) => o !== b && (o.lage === 'ko' || o.lage === 'tillKo') && o.id < b.id).length;
    const maly = L.koY[Math.min(plats, L.koY.length - 1)];
    if (b.y > maly + 0.5) { b.vag = [[L.ko, maly]]; ga(b, dt); return; }
    if (plats === 0) {
      const i = bays.findIndex((x, k) => k < m.pumpar && !x.bil);
      if (i >= 0) {
        bays[i].bil = b; b.bay = i; b.lage = 'tillBay'; b.behov = behovFor(b);
        b.vag = [[L.ko, L.topp], [bayX(i), L.topp], [bayX(i), L.bayY]];
      }
    }
    return;
  }
  if (b.lage === 'tillBay') { if (ga(b, dt)) { b.lage = 'vantar'; b.vantT = 0; lyssnare('framme', b); } return; }
  if (b.lage === 'vantar') { b.vantT += dt; return; }
  if (b.lage === 'tankar') {
    const tid = tankTid(niva('pump')) * FORDON[b.typ].tank ** 0.5 / (S.guldpump ? 2 : 1);
    b.tank += dt / tid;
    if (b.tank >= 1) { b.tank = 1; b.lage = 'tankad'; stigUr(b); lyssnare('tankad', b); }
    return;
  }
  if (b.lage === 'tankad') { if (b.forare?.klar && !b.behov) kor(b); return; }
  if (b.lage === 'tillLadd') { if (ga(b, dt)) { b.lage = 'laddar'; b.tank = 0; stigUr(b); } return; }
  if (b.lage === 'laddar') {
    if (b.tank < 1) b.tank = Math.min(1, b.tank + dt / laddTid(niva('ladd')));
    if (b.tank >= 1 && b.forare?.klar && (b.plats === 0 || !laddar[0] || laddar[0].lage === 'tillLadd')) kor(b);
    return;
  }
  if (b.lage === 'tillLast') { if (ga(b, dt)) { b.lage = 'vantar'; b.vantT = 0; } return; }
  if (b.lage === 'lamnar') { if (ga(b, dt)) { b.lage = 'vag'; b.kund = false; b.rikt = 1; b.vy = 'h'; b.fil = 'nara'; b.fart = 46; } return; }
}
function kor(b) {
  b.lage = 'lamnar'; b.fart = 34;
  if (b.typ === 'lastbil') { lastplatser[b.plats] = null; b.vag = [[L.utX + 4, L.lastY[b.plats]], [L.utX + 4, L.nara], [L.utX + 30, L.nara]]; return; }
  if (b.typ === 'elbil') { laddar[b.plats] = null; b.vag = [[L.laddX, L.ut], [L.utX, L.ut], [L.utX, L.nara], [L.utX + 30, L.nara]]; return; }
  bays[b.bay].bil = null;
  b.vag = [[bayX(b.bay), L.ut], [L.utX, L.ut], [L.utX, L.nara], [L.utX + 30, L.nara]];
  lyssnare('lamnar', b);
}

// ---------- förarna ----------
function stigUr(b) {
  const hungrig = har('diner') && rnd() < FORDON[b.typ].hunger * (b.typ === 'lastbil' ? 1 : 0.9 + 0.01 * niva('diner'));
  let x0 = b.x - 11, y0 = b.y + 6;
  if (b.typ === 'lastbil') { x0 = b.x - 18; y0 = b.y + 8; }
  const p = { id: nextId++, roll: b.typ === 'lastbil' ? 'chauffor' : 'forare', v: (rnd() * 255) | 0, x: x0, y: y0, vy: 'u', rikt: 1, fart: 34, bil: b,
    hungrig, lage: 'gar', mal: b.typ === 'lastbil' ? 'diner' : 'kassa', gang: 0, betalt: false, hem: [x0, y0] };
  b.forare = p;
  p.vag = vagTill(p, p.mal);
  folk.push(p);
}
// vägen från var personen står till kassan, dinern eller bilen (upp till gången, längs gången, fram)
function vagTill(p, mal) {
  const [hx, hy] = p.hem;
  const viaOver = hy > L.vag;    // från lastbilsparkeringen: över övergångsstället
  const upp = viaOver ? [[L.over, hy], [L.over, L.gang]] : [[p.x, L.gang]];
  if (mal === 'kassa') return [...upp, [L.kassaX + 8 + kassaKo.length * 9, L.gang]];
  if (mal === 'diner') return [...upp, [L.dinerDorr, L.gang], [L.dinerDorr, L.gang - 5]];
  // tillbaka till bilen
  const ner = viaOver ? [[L.over, L.gang], [L.over, hy], [hx, hy]] : [[hx, L.gang], [hx, hy]];
  return [[p.x, L.gang], ...ner];
}
function betalaKassa(p) {
  const b = p.bil, m = M();
  let sum;
  if (b.typ === 'elbil') sum = PRIS.ladd * prisF(niva('ladd')) * mult();
  else sum = PRIS.tank * FORDON[b.typ].tank * prisF(niva('pump')) * mult();
  const h = handelseNu();
  if (b.typ === 'veteran') sum *= 3;
  if (h?.typ === b.typ && b.typ === 'husbil') sum *= 2;
  sum *= dricksF(niva('kassa')) * intaktF();
  let godis = 0;
  if (har('kiosk') && rnd() < kioskChans(niva('kiosk'))) godis = PRIS.godis * prisF(niva('kiosk')) * mult() * intaktF();
  const n = tjana(sum + godis);
  lyssnare('betalt', { b, n, x: L.kassaX + 4, y: L.kiosk[1] + 20, godis: godis > 0 });
  raknaUpp('tank'); raknaUpp(`tank:${b.typ}`);
  m.betalda = (m.betalda | 0) + 1;
}
function stegPerson(p, dt) {
  if (p.lage === 'gar') {
    if (p.mal === 'kassa' && p.vag?.length === 1) p.vag[0] = [L.kassaX + 8 + Math.max(0, kassaKo.indexOf(p) < 0 ? kassaKo.length : kassaKo.indexOf(p)) * 9, L.gang];
    if (ga(p, dt)) {
      if (p.mal === 'kassa') { p.lage = 'kassako'; kassaKo.push(p); p.vy = 'u'; }
      else if (p.mal === 'diner') {
        const max = borden(niva('diner'));
        const i = bord.findIndex((x, k) => k < max && !x);
        if (i < 0) { p.mal = 'bil'; p.vag = vagTill(p, 'bil'); return; }
        bord[i] = p; p.bord = i; p.lage = 'bestall'; p.t = 0; p.ratt = p.roll === 'chauffor' || rnd() < 0.55 ? 'pannkaka' : 'kaffe'; p.syns = false;
        lyssnare('bestallning', p);
      } else { p.lage = 'klar'; p.klar = true; p.syns = false; }
    }
    return;
  }
  if (p.lage === 'kassako') {
    const plats = kassaKo.indexOf(p), mx = L.kassaX + plats * 9;
    if (Math.abs(p.x - mx) > 0.5) { p.vag = [[mx, L.gang]]; ga(p, dt); p.vy = 'u'; }
    return;
  }
  if (p.lage === 'bestall') {
    p.t += dt;
    if (anstalld('servitris') && p.t > 1.4) serveraBord(p.bord, true);
    else if (p.t > 40) { lamnaBord(p, false); }
    return;
  }
  if (p.lage === 'ater') { p.t += dt; if (p.t > 3.2) lamnaBord(p, true); return; }
  if (p.lage === 'hem') {
    if (ga(p, dt)) { p.klar = true; p.syns = false; p.bort = true; }
  }
}
export function serveraBord(i, auto = false) {
  const p = bord[i];
  if (!p || p.lage !== 'bestall') return false;
  p.lage = 'ater'; p.t = 0;
  raknaUpp(p.ratt); raknaUpp('mat');
  if (!auto) raknaUpp('tryck');
  lyssnare('serverat', { p, auto });
  return true;
}
function lamnaBord(p, nojd) {
  bord[p.bord] = null;
  if (nojd) {
    const bas = p.ratt === 'pannkaka' ? PRIS.maltid : PRIS.kaffe;
    let sum = bas * prisF(niva('diner')) * mult() * intaktF() * (p.roll === 'chauffor' ? 2 : 1);
    if (handelseNu()?.typ === 'lastbil' && p.roll === 'chauffor') sum *= 2;
    const n = tjana(sum);
    const [fx0] = G.DINER.fonster[p.bord];
    lyssnare('maltid', { n, x: L.diner[0] + fx0, y: L.diner[1] + 36 });
  } else lyssnare('gick', p);
  p.x = L.dinerDorr; p.y = L.gang - 3;
  if (p.roll === 'chauffor') { p.lage = 'hem'; p.vag = vagTill(p, 'bil'); }
  else { p.lage = 'hem'; p.vag = vagTill(p, 'bil'); }
}
function stegKassa(dt) {
  if (!kassaKo.length) { kassaT = 0; return; }
  const p = kassaKo[0];
  if (Math.abs(p.x - L.kassaX) > 1) return;
  kassaT += dt;
  if (kassaT >= betalTid(niva('kassa'))) {
    kassaT = 0; kassaKo.shift();
    betalaKassa(p);
    if (p.hungrig) { p.mal = 'diner'; p.lage = 'gar'; p.vag = [[L.dinerDorr, L.gang], [L.dinerDorr, L.gang - 5]]; }
    else { p.lage = 'hem'; p.vag = vagTill(p, 'bil'); }
  }
}
export function hjalpKassa() { if (kassaKo.length) { kassaT += 0.7; raknaUpp('tryck'); return true; } return false; }

// ---------- tankning, service och diesel ----------
export function starta(i, auto = false) {
  const b = bays[i]?.bil;
  if (!b) return false;
  if (b.lage === 'vantar') { b.lage = 'tankar'; b.tank = 0; if (!auto) raknaUpp('tryck'); lyssnare('tankStart', { b, auto }); return true; }
  if (b.lage === 'tankar') { b.tank = Math.min(0.999, b.tank + 0.18); raknaUpp('tryck'); lyssnare('puff', b); return true; }
  return false;
}
export function serva(b, auto = false) {
  if (!b?.behov || b.serv) return false;
  if (!['vantar', 'tankar', 'tankad'].includes(b.lage)) return false;
  b.serv = { t: 0, tid: lagaTid(niva(b.behov)) + 1.8 };
  const arb = { roll: 'mekaniker', v: 3, x: L.verkX, y: L.gang, vy: 'n', rikt: 1, fart: 40, bil: b, vag: [[L.verkX, L.gang], [bayX(b.bay) + 10, L.gang], [bayX(b.bay) + 10, L.bayY + 12]], lage: 'dit' };
  if (b.behov === 'dack') { arb.x = L.over; arb.y = L.dack[1]; arb.vag = [[L.over, L.vag + 40], [L.over, L.gang], [bayX(b.bay) + 10, L.gang], [bayX(b.bay) + 10, L.bayY + 12]]; arb.roll = 'dieselkille'; }
  arbetare.push(arb);
  if (!auto) raknaUpp('tryck');
  return true;
}
function stegArbetare(a, dt) {
  if (a.lage === 'dit') { if (ga(a, dt)) a.lage = 'jobbar'; return; }
  if (a.lage === 'jobbar') {
    const b = a.bil; b.serv.t += dt;
    if (rnd() < dt * 4) fx.push({ typ: 'gnista', x: b.x - 4 + rnd() * 8, y: b.y - 4 + rnd() * 8, t: 0 });
    if (b.serv.t >= b.serv.tid - 1.8) {
      const k = b.behov;
      const sum = (k === 'verkstad' ? PRIS.laga : PRIS.dack) * prisF(niva(k)) * mult() * intaktF();
      const n = tjana(sum); raknaUpp('laga');
      lyssnare('lagad', { b, n, x: b.x, y: b.y - 14 });
      b.behov = null; b.serv = null;
      a.lage = 'hem'; a.vag = a.roll === 'dieselkille' ? [[a.x, L.gang], [L.over, L.gang], [L.over, L.dack[1] + 30]] : [[a.x, L.gang], [L.verkX, L.gang], [L.verkX, L.gang - 6]];
    }
    return;
  }
  if (a.lage === 'hem' && ga(a, dt)) a.bort = true;
}
export function diesel(i, auto = false) {
  const b = lastplatser[i];
  if (!b) return false;
  if (b.lage === 'vantar') { b.lage = 'diesel'; b.tank = 0; if (!auto) raknaUpp('tryck'); return true; }
  if (b.lage === 'diesel') { b.tank = Math.min(0.999, b.tank + 0.15); raknaUpp('tryck'); return true; }
  return false;
}
function stegLastbil(b, dt) {
  if (b.lage === 'vantar' && anstalld('dieselkille') && (b.vantT += dt) > 1) diesel(b.plats, true);
  else if (b.lage === 'vantar') b.vantT += dt;
  if (b.lage === 'diesel') {
    b.tank += dt / (tankTid(niva('lastbil')) * 1.6);
    if (b.tank >= 1) {
      b.lage = 'tankad';
      const sum = (PRIS.diesel * FORDON.lastbil.tank + PRIS.parkering) * prisF(niva('lastbil')) * mult() * intaktF();
      const n = tjana(sum); raknaUpp('tank'); raknaUpp('tank:lastbil');
      lyssnare('diesel', { b, n, x: b.x, y: b.y - 16 });
      stigUr(b);
    }
  }
  if (b.lage === 'tankad' && b.forare?.klar) kor(b);
}

// pumpskötaren går mellan pumparna och startar tankningen
function stegPumpis(dt) {
  if (!anstalld('pumpis')) { pumpis = null; return; }
  if (!pumpis) pumpis = { roll: 'pumpis', v: 1, x: bayX(0) + 10, y: L.bayY + 16, vy: 'n', rikt: 1, fart: 44, mal: null };
  if (pumpis.mal == null) {
    const i = bays.findIndex((x) => x.bil?.lage === 'vantar');
    if (i >= 0) { pumpis.mal = i; pumpis.vag = [[bayX(i) + 10, L.bayY + 16]]; }
  } else if (ga(pumpis, dt)) {
    starta(pumpis.mal, true); pumpis.mal = null; pumpis.vy = 'n';
  }
}

export function steg(dt) {
  spawna(dt);
  for (const b of fordon) { if (b.typ === 'lastbil' && (b.lage === 'vantar' || b.lage === 'diesel' || b.lage === 'tankad')) stegLastbil(b, dt); else stegBil(b, dt); }
  for (const p of folk) stegPerson(p, dt);
  stegKassa(dt);
  stegPumpis(dt);
  for (const a of arbetare) stegArbetare(a, dt);
  if (anstalld('mekaniker')) for (const b of fordon) if (b.behov && !b.serv && ['tankar', 'tankad'].includes(b.lage)) serva(b, true);
  fordon = fordon.filter((b) => !b.bort);
  folk = folk.filter((p) => !p.bort);
  arbetare = arbetare.filter((a) => !a.bort);
  for (const f of fx) f.t += dt;
  fx = fx.filter((f) => f.t < (f.liv || 0.5));
}
export function lagg(f) { fx.push(Object.assign({ t: 0 }, f)); }
// guiden och proven: tvinga fram en kund nu
export function kundNu(typ = 'bil') { const b = nyBil(typ, 'nara', true); b.x = L.ko - 30; return b; }
export function karavan(n = 5) { for (let i = 0; i < n; i++) { const b = nyBil('husbil', 'nara', true); b.x = -40 - i * 44; } }

// ================= RITA =================
// cam: { x, y } = var världens (0,0) hamnar på ritytan
export function ritaVarld(cam, t, o = {}) {
  const m = M(), mack = S.mack, ox = cam.x, oy = cam.y;
  rita(G.mark(mack, L), ox, oy);
  const sorterat = [];
  const add = (y, f) => sorterat.push([y, f]);
  // byggnaderna i bakre raden (ritas först, gången ligger framför)
  ritaHus('diner', ox, oy, t);
  ritaHus('kiosk', ox, oy, t);
  ritaHus('verkstad', ox, oy, t);
  // kassören i fönstret och kön framför
  const kx = ox + L.kiosk[0], ky = oy + L.kiosk[1];
  rita(G.figur('majken', 0, 'n', 0), kx + 15, ky + 26);
  if (kassaKo.length && Math.abs(kassaKo[0].x - L.kassaX) < 1) matare(kx + 9, ky + 21, 20, 3, kassaT / betalTid(niva('kassa')), F.gron1);
  // dinergästerna i fönstren
  const max = har('diner') ? borden(niva('diner')) : 0;
  G.DINER.fonster.forEach(([fx0, fy0], i) => {
    const dx = ox + L.diner[0], dy = oy + L.diner[1];
    if (i >= max) return;
    const p = bord[i];
    if (!p) return;
    rita(G.figur(p.roll, p.v, 'n', 0), dx + fx0 - 5, dy + fy0 + 1 - (p.lage === 'ater' ? (Math.floor(t * 4) % 2) : 0));
    if (p.lage === 'ater') rita(G.ikon(p.ratt, 12), dx + fx0 - 6, dy + fy0 + 6);
  });
  // lastbilsplanen och däckboden nedanför vägen
  if (har('lastbil')) rita(G.lastbilsplan(), ox + L.last[0], oy + L.last[1]);
  if (har('dack')) add(oy + L.dack[1] + G.DACK.h, () => rita(G.dackbod(), ox + L.dack[0], oy + L.dack[1]));
  // pumparna
  for (let i = 0; i < 5; i++) {
    const x = ox + bayX(i), y = oy + L.bayY;
    if (i < m.pumpar) {
      rita(G.ofarligOn(14), x + 6, y - 4);
      const b = bays[i].bil;
      add(y + 8, () => {
        rita(G.pump(niva('pump'), S.guldpump, b?.lage === 'tankar' ? 1 : 0), x + 8, y - 18);
        if (b?.lage === 'tankar') { g.fillStyle = F.kontur; g.fillRect(x + 7, y - 8, Math.max(1, 3), 1); }
      });
    }
  }
  if (har('ladd')) for (let i = 0; i < LADDPLATSER; i++) { const y = oy + L.laddY[i]; add(y + 8, () => rita(G.laddstolpe(!!laddar[i] && laddar[i].lage === 'laddar'), ox + L.laddX - 16, y - 12)); }
  // dekor
  dekor(mack, ox, oy, add);
  // bilarna
  for (const b of fordon) {
    const vy = b.vy, [w, h] = G.fordonMatt(b.typ, vy);
    const ram = (b.lage === 'vag' || b.vag?.length) ? (Math.floor((b.gang || 0) * 8) % 2) : 0;
    add(oy + b.y + h / 2, () => {
      markskugga(ox + b.x, oy + b.y + h / 2 - 1, Math.round(w / 2), 2);
      rita(G.fordon(b.typ, b.farg, vy, ram), ox + Math.round(b.x - w / 2), oy + Math.round(b.y - h / 2), vy === 'h' && b.rikt < 0);
    });
  }
  // folk
  const allaFolk = [...folk.filter((p) => p.syns !== false && !['bestall', 'ater', 'klar'].includes(p.lage)), ...arbetare, ...(pumpis ? [pumpis] : [])];
  if (anstalld('forestandare')) allaFolk.push({ roll: 'forestandare', v: 2, x: L.kioskDorr + 12, y: L.gang + 2, vy: 'n', rikt: 1, stilla: true });
  if (anstalld('dieselkille') && har('lastbil')) allaFolk.push({ roll: 'dieselkille', v: 4, x: L.last[0] + 96, y: L.last[1] + 40, vy: 'n', rikt: 1, stilla: true });
  for (const p of allaFolk) {
    const st = p.stilla || !p.vag?.length ? 0 : Math.floor((p.gang || 0) * 9) % 4;
    add(oy + p.y, () => {
      markskugga(ox + p.x, oy + p.y, 4, 1);
      rita(G.figur(p.roll, p.v, p.vy, st), ox + Math.round(p.x - 5), oy + Math.round(p.y - 15), p.vy === 'h' && p.rikt < 0);
    });
  }
  sorterat.sort((a, b) => a[0] - b[0]).forEach(([, f]) => f());
  // taket över pumparna (ovanpå allt)
  const tw = L.bayDx * Math.max(2, m.pumpar) + 4;
  rita(G.tak(tw, niva('pump')), ox + L.bay0 - 14, oy + L.topp + 10);
  // bubblor, mätare och tryckytor
  ritaOvanpa(ox, oy, t, o);
  for (const f of fx) ritaFx(f, ox, oy);
}
function ritaHus(k, ox, oy, t) {
  const [hx, hy] = L[k];
  const x = ox + hx, y = oy + hy;
  if (k === 'diner') { if (har('diner')) rita(G.diner(niva('diner')), x, y); else tomt(k, x + 10, y + 30, 76, 34); }
  if (k === 'kiosk') rita(G.kiosk(niva('kiosk')), x, y);
  if (k === 'verkstad') { if (har('verkstad')) rita(G.verkstad(), x, y); else tomt(k, x + 2, y + 20, 40, 32); }
}
// en tom tomt med pinnar och snöre (priset ritas i ritaOvanpa)
function tomt(k, x, y, w, h) {
  for (let i = 0; i < w; i += 3) { fyll(x + i, y, 2, 1, F.sand3); fyll(x + i, y + h - 1, 2, 1, F.sand3); }
  for (let j = 0; j < h; j += 3) { fyll(x, y + j, 1, 2, F.sand3); fyll(x + w - 1, y + j, 1, 2, F.sand3); }
  for (const [px0, py0] of [[x, y], [x + w - 1, y], [x, y + h - 1], [x + w - 1, y + h - 1]]) { fyll(px0, py0 - 3, 1, 4, F.rost3); }
}
const DEKOR = {
  0: [['kaktus', 4, 112, 0], ['kaktus', 196, 296, 1], ['skylt', 196, 112, 0], ['sten', 60, 330, 0], ['kaktus', 88, 318, 2], ['tumla', 150, 214, 0]],
  1: [['gran', 2, 104, 0], ['gran', 198, 290, 0], ['sten', 70, 328, 1], ['gran', 84, 312, 0], ['lykta', 196, 100, 0]],
  2: [['palm', 0, 96, 0], ['palm', 194, 282, 0], ['sten', 70, 328, 0], ['palm', 80, 302, 0], ['lykta', 198, 100, 0]],
  3: [['lykta', 4, 104, 0], ['lykta', 198, 100, 0], ['lykta', 80, 300, 0], ['sten', 66, 330, 1]],
};
function dekor(mack, ox, oy, add) {
  for (const [typ, x, y, v] of DEKOR[mack] || []) {
    const c = typ === 'kaktus' ? G.kaktus(v) : typ === 'skylt' ? G.skylt66() : typ === 'sten' ? G.sten(v) : typ === 'tumla' ? G.tumla() : typ === 'palm' ? G.palm() : typ === 'gran' ? G.gran() : G.lykta();
    const xx = ox + L.ox + x, yy = oy + y;
    if (typ === 'kaktus' && x > 150 && har('lastbil') && y > 260) continue;
    add(yy + c.height, () => rita(c, xx, yy));
  }
}
function ritaFx(f, ox, oy) {
  const x = ox + f.x, y = oy + f.y;
  if (f.typ === 'gnista') { rita(G.gnista(), x - 2, y - 2 - f.t * 10); return; }
  if (f.typ === 'rok') { rita(G.rokpuff(Math.min(2, (f.t * 4) | 0)), x - 4, y - 4 - f.t * 12); return; }
  if (f.typ === 'mynt') {
    const yy = y - f.t * 16, s = `+${f.text}`;
    rita(G.ikon('mynt', 12), x - (textW(s) + 14) / 2, yy - 1);
    skriv(s, x - (textW(s) + 14) / 2 + 14, yy + 1, { color: F.gul0, outline: F.kontur });
  }
  if (f.typ === 'text') skriv(f.text, x, y - f.t * 10, { align: 'c', color: f.farg || F.vit, outline: F.kontur });
}
// beställningsbubblor, behov, mätare och tryckytor ovanpå världen
function ritaOvanpa(ox, oy, t, o) {
  const m = M(), gupp = Math.floor(t * 3) % 2;
  // pumparna
  for (let i = 0; i < 5; i++) {
    const x = ox + bayX(i), y = oy + L.bayY;
    if (i >= m.pumpar) {
      if (i === m.pumpar && o.nyPump) o.nyPump(i, x, y);
      continue;
    }
    const b = bays[i].bil;
    if (b?.lage === 'vantar' && !anstalld('pumpis')) rita(G.bubbla('droppe'), x - 9, y - 32 - gupp);
    if (b?.lage === 'tankar') matare(x - 8, y - 18, 16, 4, b.tank, F.gul1);
    if (b?.behov && !b.serv && ['vantar', 'tankar', 'tankad'].includes(b.lage)) rita(G.bubbla(b.behov), x + 2, y - 8 - gupp);
    if (b?.serv) matare(x - 8, y + 14, 16, 3, b.serv.t / (b.serv.tid - 1.8), F.tur1);
    yta(`pump:${i}`, x - 13, y - 34, 27, 50, () => {
      const bb = bays[i].bil;
      if (bb?.behov && !bb.serv && ['vantar', 'tankar', 'tankad'].includes(bb.lage) && (bb.lage !== 'vantar' || anstalld('pumpis'))) { serva(bb); o.ljud?.('verktyg'); return; }
      if (starta(i)) o.ljud?.(bb?.lage === 'tankar' ? 'pump' : 'pump');
      else if (bb?.behov && !bb.serv) { serva(bb); o.ljud?.('verktyg'); }
      else o.bygg?.('pump');
    }, { ljud: null });
  }
  // dinerns beställningar
  if (har('diner')) {
    G.DINER.fonster.forEach(([fx0, fy0], i) => {
      const p = bord[i]; if (!p || p.lage !== 'bestall') return;
      const x = ox + L.diner[0] + fx0, y = oy + L.diner[1] + fy0;
      rita(G.bubbla(p.ratt), x - 9, y - 18 - gupp);
      if (p.t > 25) matare(x - 6, y - 21, 12, 2, 1 - (p.t - 25) / 15, F.rod1);
      yta(`bord:${i}`, x - 10, y - 20, 20, 32, () => { if (serveraBord(i)) o.ljud?.('klocka'); }, { ljud: null });
    });
  }
  // laddstolpar och lastbilar
  if (har('ladd')) laddar.forEach((b, i) => { if (b?.lage === 'laddar' && b.tank < 1) matare(ox + L.laddX - 8, oy + L.laddY[i] - 16, 16, 3, b.tank, F.gron1); });
  if (har('lastbil')) lastplatser.forEach((b, i) => {
    if (!b) return;
    const x = ox + b.x, y = oy + b.y;
    if (b.lage === 'vantar' && !anstalld('dieselkille')) rita(G.bubbla('diesel'), x + 6, y - 26 - gupp);
    if (b.lage === 'diesel') matare(x - 8, y - 18, 22, 4, b.tank, F.gron1);
    if (b.lage === 'vantar' || b.lage === 'diesel') yta(`diesel:${i}`, x - 24, y - 28, 50, 36, () => { if (diesel(i)) o.ljud?.('pump'); }, { ljud: null });
  });
  // byggnaderna går att trycka på (öppnar rutan), tomma tomter visar priset
  o.husYta?.(ox, oy);
}
