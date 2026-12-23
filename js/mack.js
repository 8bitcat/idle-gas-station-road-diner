// Road Diner – macken i rörelse. Tomten är ett rutnät (16 bildpunkter per ruta) där spelaren ställer ut stationer och
// hus själv. Bilarna svänger in vid infarten, hittar vägen till en ledig station av rätt slag (bredden-först över fria
// rutor), ställer sig i kö om den är upptagen, och kör ut genom utfarten. Förarna går till kassan och dinern.
import { S, M, mult, niva, har, antal, anstalld, intaktF, tjana, raknaUpp, handelseNu } from './state.js';
import { FORDON, BILFARGER, MACKAR, PRIS, BYGG, DEKOR, RUTA, KOLS, RADER, tankTid, betalTid, lagaTid, laddTid, luftTid,
  tvattTid, prisF, borden, kioskChans, dricksF, MAXNIVA, nivaPris, MENY, MENYORDNING } from './data.js';
import { NYTT } from './config.js';
import { T, kortTal } from './sprak.js';
import * as G from './sprites.js';
import { g, fyll, rita, markskugga, matare, yta, F, skriv, textW, kakel } from './ui.js';

// ================= PLATSERNA =================
export const L = {};
export function planera(bredd) {
  const lx = Math.max(4, Math.round((bredd - KOLS * RUTA) / 2));
  const ly = 26, vag = ly + RADER * RUTA + 6;
  Object.assign(L, { W: Math.max(bredd, KOLS * RUTA + 8), lx, ly, kols: KOLS, rader: RADER, himmel: ly - 2, vag, vagH: 36 });
  L.ovre = vag + 9; L.nedre = vag + 27; L.H = vag + L.vagH + 12;
}
export const cx = (c) => L.lx + c * RUTA + 8;
export const cy = (r) => L.ly + r * RUTA + 8;
export const fot = (o) => (o.k === 'dekor' || o.k === 'infart' || o.k === 'utfart' ? [1, 1] : [BYGG[o.k].w, BYGG[o.k].h]);
const typAv = (o) => (o.k === 'dekor' ? 'dekor' : o.k === 'infart' || o.k === 'utfart' ? 'vag' : BYGG[o.k].typ);

// ================= RUTNÄTET =================
// karta[r][c]: null = fri, annars { o, sp } (sp: 'blockerad' | 'mal' bara som slutmål | 'plan' går att köra över)
let karta = [];
const inne = (c, r) => c >= 0 && r >= 0 && c < KOLS && r < RADER;
function byggKarta(objekt) {
  const k = Array.from({ length: RADER }, () => Array(KOLS).fill(null));
  for (const o of objekt) {
    const [w, h] = fot(o), t = typAv(o);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      if (!inne(o.c + i, o.r + j)) continue;
      let sp = 'blockerad';
      if (t === 'vag') sp = 'vag';
      if (t === 'plan') sp = 'plan';
      if (t === 'hall' && i === (w >> 1) && j === h - 1) sp = 'mal';
      k[o.r + j][o.c + i] = { o, sp };
    }
  }
  return k;
}
const fri = (k, c, r) => inne(c, r) && (!k[r][c] || k[r][c].sp === 'vag' || k[r][c].sp === 'plan');
const GRANNAR = [[-1, 0], [1, 0], [0, 1], [0, -1]];
// bredden först från (c0,r0); → avstånd och föregångare
function bfs(k, c0, r0, mal) {
  const fore = new Map(), key = (c, r) => r * 100 + c;
  const ko = [[c0, r0]]; fore.set(key(c0, r0), null);
  while (ko.length) {
    const [c, r] = ko.shift();
    if (mal && c === mal[0] && r === mal[1]) break;
    for (const [dc, dr] of GRANNAR) {
      const nc = c + dc, nr = r + dr, nk = key(nc, nr);
      if (!inne(nc, nr) || fore.has(nk)) continue;
      const arMal = mal && nc === mal[0] && nr === mal[1];
      if (!fri(k, nc, nr) && !arMal) continue;
      fore.set(nk, key(c, r)); ko.push([nc, nr]);
    }
  }
  return fore;
}
function vagFran(fore, mal) {
  const ut = []; let k = mal[1] * 100 + mal[0];
  if (!fore.has(k)) return null;
  while (k != null) { ut.unshift([k % 100, Math.floor(k / 100)]); k = fore.get(k); }
  return ut;
}
const infartO = (m = M()) => m.objekt.find((o) => o.k === 'infart');
const utfartO = (m = M()) => m.objekt.find((o) => o.k === 'utfart');
// var bilen ställer sig vid en station (pump: en fri granne som går att nå, hall: rutan inne i huset, plan: mitt på)
function platsFor(o, k, nar) {
  const t = typAv(o), [w, h] = fot(o);
  if (t === 'hall') return [o.c + (w >> 1), o.r + h - 1];
  if (t === 'plan') return [o.c + 1, o.r + 1];
  if (t === 'hus') return [o.c + BYGG[o.k].dorr, o.r + h];
  if (t === 'pump') {
    for (const [dc, dr] of [[-1, 0], [1, 0], [0, 1], [0, -1]]) {
      const c = o.c + dc, r = o.r + dr;
      if (fri(k, c, r) && (!nar || nar.has(r * 100 + c)) && !(k[r]?.[c]?.sp === 'vag')) return [c, r];
    }
  }
  return null;
}
// kontrollera en hel uppställning: allt ska gå att nå från infarten, och utfarten ska gå att nå
function provaUppstallning(objekt) {
  const k = byggKarta(objekt);
  const inf = objekt.find((o) => o.k === 'infart'), utf = objekt.find((o) => o.k === 'utfart');
  if (!inf || !utf) return { ok: false };
  const nar = bfs(k, inf.c, inf.r);
  if (!nar.has(utf.r * 100 + utf.c)) return { ok: false, varfor: 'utfart' };
  const platser = new Map();
  for (const o of objekt) {
    const t = typAv(o);
    if (t === 'dekor' || t === 'vag') continue;
    const p = platsFor(o, k, nar);
    if (!p) return { ok: false, varfor: o.k };
    if (t === 'hall') { if (!GRANNAR.some(([dc, dr]) => nar.has((p[1] + dr) * 100 + p[0] + dc) && fri(k, p[0] + dc, p[1] + dr))) return { ok: false, varfor: o.k }; }
    else if (t === 'hus') { if (!inne(p[0], p[1]) || !nar.has(p[1] * 100 + p[0])) return { ok: false, varfor: o.k }; }
    else if (!nar.has(p[1] * 100 + p[0])) return { ok: false, varfor: o.k };
    platser.set(o, p);
  }
  return { ok: true, karta: k, platser };
}
// får objektet stå där? (inom tomten, krockar inte, infarten och utfarten på nedersta raden)
export function kanStalla(o, c, r) {
  const m = M(), [w, h] = fot(o);
  if (c < 0 || r < 0 || c + w > KOLS || r + h > RADER) return false;
  if ((o.k === 'infart' || o.k === 'utfart') && r !== RADER - 1) return false;
  const andra = m.objekt.filter((x) => x !== o);
  const k = byggKarta(andra);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (k[r + j][c + i]) return false;
  if (typAv(o) === 'hus') { const dc = c + BYGG[o.k].dorr, dr = r + h; if (!inne(dc, dr) || k[dr][dc]?.sp === 'blockerad') return false; }
  return provaUppstallning([...andra, { ...o, c, r }]).ok;
}
// ett förslag på var något nytt kan stå (närmast mitten först)
export function forslag(o) {
  // finns redan en av samma sort: bredvid den på samma rad först, så att tryckytorna inte täcker varandra (rapporten m2)
  const [w] = fot(o);
  for (const s of M().objekt.filter((x) => x.k === o.k && x !== o)) {
    const [sw] = fot(s);
    for (const c of [s.c + sw, s.c - w, s.c + sw + 1, s.c - w - 1]) if (kanStalla(o, c, s.r)) return [c, s.r];
  }
  const lista = [];
  for (let r = 0; r < RADER; r++) for (let c = 0; c < KOLS; c++) lista.push([c, r, Math.abs(c - 6) + Math.abs(r - 6) * 0.9]);
  lista.sort((a, b) => a[2] - b[2]);
  for (const [c, r] of lista) if (kanStalla(o, c, r)) return [c, r];
  return null;
}

// ================= DET SOM RÖR SIG =================
let fordon = [], folk = [], fx = [], arbetare = [], nextId = 1, pumpis = null;
let kassaKo = [], kassaT = 0, spawnT = 2, trafikT = 1, lastT = 9, vipT = 90;
const VIP_F = 10, VIP_TID = 8, VIP_VAR = 150;   // VIP: tio gånger betalt om du trycker inom 8 s, ungefär var 2,5 minut
const bord = [null, null, null, null, null, null];
const stationer = new Map();   // objekt → { o, plats:[c,r], ko:[bilar] }
export const varld = { fordon: () => fordon, folk: () => folk, bord, kassaKo: () => kassaKo, stationer, missade: 0 };
export let lyssnare = () => {};
export function lyssna(f) { lyssnare = f; }
const rnd = Math.random, val = (l) => l[(rnd() * l.length) | 0];
function viktat(l) { const sum = l.reduce((a, [, w]) => a + w, 0); let r = rnd() * sum; for (const [k, w] of l) { r -= w; if (r <= 0) return k; } return l[0][0]; }

// räkna om kartan och stationerna (vid start och varje gång något flyttas)
export function ordna() {
  const m = M(), prov = provaUppstallning(m.objekt);
  karta = prov.karta || byggKarta(m.objekt);
  const gamla = new Map(stationer);
  stationer.clear();
  for (const o of m.objekt) {
    const t = typAv(o);
    if (t === 'dekor' || t === 'vag') continue;
    const st = gamla.get(o) || { o, ko: [] };
    st.plats = prov.platser?.get(o) || platsFor(o, karta) || [o.c, o.r];
    stationer.set(o, st);
  }
  for (const st of stationer.values()) st.maxKo = koPlatser(st);
  // bilar och folk som är på väg någonstans får en ny väg
  for (const b of fordon) if (b.station && b.lage !== 'vag') { if (!stationer.has(b.station.o)) b.station = null; vagTillStation(b); }
  for (const p of [...folk, ...arbetare]) if (p.malRuta) p.vag = gangVag(p, p.malRuta);
  if (pumpis) pumpis.mal = null;
}
export function nollstall() {
  fordon = []; folk = []; fx = []; arbetare = []; kassaKo = []; pumpis = null; bord.fill(null); stationer.clear();
  spawnT = 1.5; trafikT = 0.5; lastT = 9;
  ordna();
}

// ---------- förflyttning ----------
function ga(e, dt) {
  if (!e.vag?.length) return true;
  let kvar = e.fart * dt;
  while (kvar > 0 && e.vag.length) {
    const [tx, ty] = e.vag[0], dx = tx - e.x, dy = ty - e.y, d = Math.hypot(dx, dy);
    if (d > 0.01) { e.mdx = dx; e.mdy = dy; }
    if (d > 0.01) { if (Math.abs(dx) >= Math.abs(dy)) { e.vy = 'h'; e.rikt = dx > 0 ? 1 : -1; } else e.vy = dy > 0 ? 'n' : 'u'; }
    if (d <= kvar) { e.x = tx; e.y = ty; kvar -= d; e.vag.shift(); } else { e.x += dx / d * kvar; e.y += dy / d * kvar; kvar = 0; }
  }
  e.gang = (e.gang || 0) + dt;
  return !e.vag.length;
}
const rutaAv = (x, y) => [Math.max(0, Math.min(KOLS - 1, Math.floor((x - L.lx) / RUTA))), Math.max(0, Math.min(RADER - 1, Math.floor((y - L.ly) / RUTA)))];
// bilens väg till sin station (stannar så många rutor före platsen som den står i kön)
function vagTillStation(b) {
  const st = b.station; if (!st) return;
  const [c0, r0] = b.ruta || rutaAv(b.x, b.y);
  const fore = bfs(karta, c0, r0, st.plats);
  let rutor = vagFran(fore, st.plats);
  if (!rutor) { rutor = [st.plats]; }
  const plats = Math.max(0, st.ko.indexOf(b));
  const stopp = Math.max(1, koIndex(rutor, plats) + 1);
  b.rutor = rutor;
  b.vag = rutor.slice(1, stopp).map(([c, r]) => punktFor(b, st, c, r, rutor));
  if (stopp <= 1 && plats === 0) b.vag = [punktFor(b, st, ...st.plats, rutor)];
  b.vag = runda([b.x, b.y], b.vag);
  b.koPlats = plats;
}
// svängar skärs av: hörnpunkten byts mot två punkter 6 bildpunkter före och efter, så bilen kör snett en kort bit
// i stället för att vända på stället (rapporten a2)
function runda(fran, vag) {
  const alla = [fran, ...vag], ut = [];
  for (let i = 1; i < alla.length; i++) {
    const p = alla[i], f = alla[i - 1], n = alla[i + 1];
    if (!n) { ut.push(p); continue; }
    const d1 = [Math.sign(p[0] - f[0]), Math.sign(p[1] - f[1])], d2 = [Math.sign(n[0] - p[0]), Math.sign(n[1] - p[1])];
    const rak = d1[0] === d2[0] && d1[1] === d2[1], k = Math.min(6, Math.hypot(p[0] - f[0], p[1] - f[1]) / 2, Math.hypot(n[0] - p[0], n[1] - p[1]) / 2);
    if (rak || !(d1[0] || d1[1]) || !(d2[0] || d2[1]) || (d1[0] && d1[1]) || (d2[0] && d2[1])) { ut.push(p); continue; }
    ut.push([p[0] - d1[0] * k, p[1] - d1[1] * k], [p[0] + d2[0] * k, p[1] + d2[1] * k]);
  }
  return ut;
}
// var i vägen bilen nummer `plats` i kön stannar (index i rutor, -1 = ingen plats): två rutor mellan bilarna, eftersom en
// bil är längre än en ruta, och aldrig på rutan rakt ovanför ett hus, där taket ritas (rapporten a1)
const underTak = (c, r) => { const x = karta[r + 1]?.[c]; return !!x && (x.sp === 'blockerad' || x.sp === 'mal') && typAv(x.o) !== 'pump'; };
function koIndex(rutor, plats) {
  let i = rutor.length - 1;
  for (let k = 0; k < plats; k++) {
    i -= 2;
    while (i > 0 && underTak(...rutor[i])) i--;
    if (i <= 0) return -1;
  }
  return i;
}
// hur många bilar som får plats i kön till en station, räknat från infarten (högst tre)
function koPlatser(st) {
  const inf = infartO(); if (!inf) return 3;
  const rutor = vagFran(bfs(karta, inf.c, inf.r, st.plats), st.plats);
  if (!rutor) return 1;
  let n = 1; while (n < 3 && koIndex(rutor, n) > 0) n++;
  return n;
}
function punktFor(b, st, c, r) {
  if (st && st.o.k === 'lastbil' && c === st.plats[0] && r === st.plats[1]) return [cx(c) + 8, cy(r) - 8];
  return [cx(c), cy(r)];
}
function vagTillUtfart(b) {
  const u = utfartO(), [c0, r0] = rutaAv(b.x, b.y);
  const rutor = vagFran(bfs(karta, c0, r0, [u.c, u.r]), [u.c, u.r]) || [[u.c, u.r]];
  b.vag = runda([b.x, b.y], [...rutor.slice(1).map(([c, r]) => [cx(c), cy(r)]), [cx(u.c), L.ovre], [cx(u.c) + 26, L.ovre]]);
}
function gangVag(p, mal) {
  const [c0, r0] = rutaAv(p.x, p.y);
  const rutor = vagFran(bfs(karta, c0, r0, mal), mal) || [mal];
  return rutor.slice(1).map(([c, r]) => [cx(c) + (p.dx || 0), cy(r) + 4]);
}

// ---------- vilka bilar kommer ----------
// bara fordon vars bränsle finns på macken svänger in; de andra kör förbi
function vilkenTyp() {
  const mack = MACKAR[S.mack], h = handelseNu();
  const l = mack.typer.map((t) => [t, FORDON[t].vikt * (h?.typ === t ? 4 : 1)]);
  if (har('ladd')) l.push(['elbil', 4]);
  if (h?.typ === 'veteran' || S.kop.own.allt) l.push(['veteran', h?.typ === 'veteran' ? 6 : 1]);
  if (h?.typ === 'buss' || h?.typ === 'mattruck') l.push([h.typ, 5]);   // helgens gäster (rapporten s7)
  return viktat(l);
}
function behov(typ) {
  const ut = [FORDON[typ].bransle];
  if (typ === 'lastbil') { ut.push('lastbil'); return ut; }
  if (typ !== 'mc' && har('luft') && rnd() < 0.3) ut.push('luft');
  if (typ !== 'mc' && har('tvatt') && rnd() < (typ === 'veteran' ? 0.8 : 0.3)) ut.push('tvatt');
  if (typ !== 'mc' && typ !== 'elbil' && har('verkstad') && rnd() < 0.16) ut.push('verkstad');
  return ut;
}
// den station av rätt slag som har kortast kö (högst två väntar per station)
function ledigStation(slag) {
  let bast = null;
  for (const st of stationer.values()) if (st.o.k === slag && st.ko.length < (st.maxKo || 3) && (!bast || st.ko.length < bast.ko.length)) bast = st;
  return bast;
}
function nyBil(typ, fil, kund) {
  const rikt = fil === 'ovre' ? 1 : -1;
  const b = { id: nextId++, typ, farg: val(BILFARGER), x: rikt > 0 ? -40 : L.W + 40, y: fil === 'ovre' ? L.ovre : L.nedre, vy: 'h', rikt, fil, lage: 'vag', fart: 46, kund, behov: kund ? behov(typ) : [], tank: 0, gang: 0 };
  if (typ === 'veteran') b.farg = (rnd() * 4) | 0;
  fordon.push(b);
  return b;
}
const vagKo = () => fordon.filter((b) => b.lage === 'vag' && b.kund && b.fil === 'ovre');
function spawna(dt) {
  spawnT -= dt;
  if (spawnT <= 0) {
    const n = antal('bensin') + antal('diesel') + antal('ladd');
    spawnT = (3.4 / (0.5 + 0.5 * n) + 0.8) * (0.75 + rnd() * 0.5);
    const typ = vilkenTyp(), bransle = FORDON[typ].bransle;
    const kund = har(bransle) && vagKo().length < 3;
    if (!kund && har(bransle)) { varld.missade++; lyssnare('missad', { typ, x: null }); }
    const b = nyBil(typ, kund ? 'ovre' : 'nedre', kund);
    // då och då en VIP-kund (inte under guiden) (rapporten s2)
    vipT -= spawnT;
    if (NYTT && kund && b && vipT <= 0 && S.guide?.klar && typ !== 'mc') { b.vip = true; vipT = VIP_VAR * (0.7 + rnd() * 0.6); }
  }
  trafikT -= dt;
  if (trafikT <= 0) { trafikT = 3 + rnd() * 4; nyBil(val(MACKAR[S.mack].typer), 'nedre', false); }
  if (har('lastbil') && har('diesel')) {
    lastT -= dt;
    if (lastT <= 0) { lastT = (handelseNu()?.typ === 'lastbil' ? 10 : 20) * (0.7 + rnd() * 0.6); if (vagKo().length < 3) nyBil('lastbil', 'ovre', true); }
  }
}

// ---------- bilarnas liv ----------
// vägen: köra fram, stanna bakom bilen framför, svänga in vid infarten när en station är ledig
function stegVag(b, dt) {
  const inf = infartO();
  if (b.kund && inf) {
    const x0 = cx(inf.c), ko = vagKo().filter((o) => o !== b && o.x > b.x).length;
    const stopp = x0 - ko * 30;
    if (b.x >= x0 - 0.5 && ko === 0) {
      const st = ledigStation(b.behov[0]);
      if (st) { b.x = x0; gaTill(b, st, [inf.c, inf.r]); b.vag.unshift([x0, cy(inf.r)]); return; }
      b.vantInf = (b.vantInf || 0) + dt;   // väntar vid infarten; tröttnar efter en stund och kör vidare
      if (b.vantInf > 5) { b.kund = false; varld.missade++; lyssnare('missad', { typ: b.typ, x: b.x, y: b.y }); }
      return;
    }
    const framfor = fordon.some((o) => o !== b && o.lage === 'vag' && o.fil === b.fil && o.x > b.x && o.x - b.x < (FORDON[o.typ].langd + FORDON[b.typ].langd) / 2 + 5);
    if (!framfor && b.x < stopp) b.x = Math.min(stopp, b.x + b.fart * dt);
    b.gang += dt;
    return;
  }
  const framfor = fordon.some((o) => o !== b && o.lage === 'vag' && o.fil === b.fil && Math.sign(o.x - b.x) === b.rikt && Math.abs(o.x - b.x) < (FORDON[o.typ].langd + FORDON[b.typ].langd) / 2 + 5);
  if (!framfor) b.x += b.rikt * b.fart * dt;
  b.gang += dt;
  if (b.x < -60 || b.x > L.W + 60) b.bort = true;
}
function gaTill(b, st, fran) {
  st.ko.push(b); b.station = st; b.lage = 'kor'; b.fart = 30;
  b.ruta = fran; vagTillStation(b); b.ruta = null;
}
function nastaBehov(b) {
  b.behov.shift();
  if (b.station) { b.station.ko = b.station.ko.filter((x) => x !== b); for (const o of b.station.ko) vagTillStation(o); }
  b.station = null; b.tank = 0; b.serv = 0;
  while (b.behov.length) {
    const st = ledigStation(b.behov[0]);
    if (st) { gaTill(b, st); return; }
    b.behov.shift();   // ingen ledig: hoppa över (bilen kör hellre vidare)
  }
  b.lage = 'lamnar'; b.fart = 32; vagTillUtfart(b);
  lyssnare('lamnar', b);
}
function stegBil(b, dt) {
  if (b.lage === 'vag') return stegVag(b, dt);
  if (b.lage === 'kor') {
    if (b.station && b.station.ko.indexOf(b) !== b.koPlats) vagTillStation(b);
    if (ga(b, dt) && b.station && b.station.ko[0] === b) framme(b);
    return;
  }
  if (b.lage === 'lamnar') {
    // vid utfarten: vänta på en lucka i filen (högst 4 s, så att inget kan låsa sig) (rapporten a2)
    const u = utfartO(), ut = u && b.vag?.[0] && b.y <= cy(u.r) + 1 && b.vag[0][1] > cy(u.r) + 1;
    if (ut && (b.luckaT = (b.luckaT || 0) + dt) < 4 && fordon.some((o) => o !== b && o.lage === 'vag' && o.fil === 'ovre' && o.x > cx(u.c) - 70 && o.x < cx(u.c) + 34)) return;
    if (ga(b, dt)) { b.lage = 'vag'; b.kund = false; b.rikt = 1; b.vy = 'h'; b.fil = 'ovre'; b.fart = 46; b.y = L.ovre; } return; }
  const slag = b.behov[0], st = b.station;
  if (b.lage === 'vantar') {
    b.vantT = (b.vantT || 0) + dt;
    if (pumpisGor(slag) && b.vantT > 9) starta(b, true);
    // självbetjäning: utan tryck tankar kunden själv efter en stund, tre gånger så långsamt (rapporten m4). Inte i guidens första steg.
    else if (b.vantT > (b.vip ? VIP_TID : SJALV_EFTER) && (S.guide?.klar || (S.guide?.steg ?? 0) >= 2)) { b.sjalv = true; starta(b, true); }
    return;
  }
  if (b.lage === 'jobbar') {
    const tid = tidFor(b, slag);
    b.tank += dt / tid;
    if (slag === 'tvatt' && rnd() < dt * 6) fx.push({ typ: 'bubbla', x: b.x - 8 + rnd() * 16, y: b.y - 8 + rnd() * 10, t: 0, liv: 0.8 });
    if (slag === 'verkstad' && rnd() < dt * 5) fx.push({ typ: 'gnista', x: b.x - 6 + rnd() * 12, y: b.y - 4 + rnd() * 8, t: 0 });
    if (b.tank >= 1) { b.tank = 1; klarMed(b, slag); }
    return;
  }
  if (b.lage === 'tankad') { if (!b.forare || b.forare.klar) { if (b.forare) { b.forare.bort = true; b.forare = null; } nastaBehov(b); } return; }
  void st;
}
const pumpisGor = (slag) => anstalld('pumpis') && (slag === 'bensin' || slag === 'diesel' || slag === 'luft');
function framme(b) {
  const slag = b.behov[0];
  b.lage = 'vantar'; b.vantT = 0; b.tank = 0; b.sjalv = false;
  // utan personal väntar bilen på ett tryck; laddning och lastbilsparkering går av sig själv
  if (slag === 'ladd' || slag === 'lastbil' || slag === 'tvatt' || (slag === 'verkstad' && anstalld('mekaniker'))) starta(b, true);
  lyssnare('framme', b);
}
const SJALV_EFTER = 6, SJALV_LANGSAM = 3;
const tidFor = (b, slag) => tidBas(b, slag) * (b.sjalv ? SJALV_LANGSAM : 1);
function tidBas(b, slag) {
  const f = FORDON[b.typ].tank ** 0.5;
  if (slag === 'bensin') return tankTid(niva('bensin')) * f / (S.guldpump ? 2 : 1);
  if (slag === 'diesel') return tankTid(niva('diesel')) * f;
  if (slag === 'ladd') return laddTid(niva('ladd'));
  if (slag === 'luft') return luftTid(niva('luft'));
  if (slag === 'tvatt') return tvattTid(niva('tvatt')) / (anstalld('tvattare') ? 2 : 1);
  if (slag === 'verkstad') return lagaTid(niva('verkstad'));
  if (slag === 'lastbil') return 1.5;
  return 3;
}
// ett tryck: starta arbetet, eller skynda på det som pågår
export function starta(b, auto = false) {
  if (!b) return false;
  if (b.lage === 'vantar') { b.lage = 'jobbar'; b.tank = 0; if (!auto) raknaUpp('tryck'); if (b.vip && !auto && b.vantT <= VIP_TID) { b.vipTryck = true; lyssnare('vip', b); } lyssnare('start', { b, auto }); return true; }
  if (b.lage === 'jobbar' && !auto && b.behov[0] !== 'lastbil') { b.sjalv = false; b.tank = Math.min(0.999, b.tank + 0.16); raknaUpp('tryck'); lyssnare('puff', b); return true; }
  return false;
}
function klarMed(b, slag) {
  const m = mult(), f = intaktF();
  if (slag === 'bensin' || slag === 'diesel' || slag === 'ladd') {
    raknaUpp('tank'); raknaUpp(`tank:${b.typ}`);
    albumet(b.typ); if (b.vip) albumet('vip');
    b.lage = 'tankad';
    if (b.typ === 'lastbil') {   // chauffören betalar dieseln vid pumpen
      const n = tjana(PRIS.diesel * FORDON.lastbil.tank * prisF(niva('diesel')) * m * f);
      lyssnare('betalt', { b, n, x: b.x, y: b.y - 16 });
      b.forare = { klar: true };
      return;
    }
    stigUr(b);
    lyssnare('tankad', b);
    return;
  }
  let sum = 0;
  if (slag === 'luft') { sum = PRIS.luft * prisF(niva('luft')); raknaUpp('luft'); }
  if (slag === 'tvatt') { sum = PRIS.tvatt * prisF(niva('tvatt')) * (b.typ === 'husbil' || b.typ === 'surf' ? 1.6 : 1); raknaUpp('tvatt'); b.ren = true; }
  if (slag === 'verkstad') { sum = PRIS.laga * prisF(niva('verkstad')); raknaUpp('laga'); }
  if (slag === 'lastbil') {   // parkerad: chauffören går och äter
    b.lage = 'tankad';
    const n = tjana(PRIS.parkering * prisF(niva('lastbil')) * m * f);
    lyssnare('betalt', { b, n, x: b.x, y: b.y - 16 });
    stigUr(b, true);
    return;
  }
  const n = tjana(sum * m * f * pyntF());
  lyssnare('tjanst', { b, slag, n, x: b.x, y: b.y - 14 });
  b.lage = 'tankad';
}
export const pyntF = () => 1 + Math.min(0.2, 0.01 * M().objekt.filter((o) => o.dekor).length);

// ---------- förarna ----------
function stigUr(b, barMat = false) {
  const hungrig = har('diner') && (barMat || rnd() < FORDON[b.typ].hunger * (0.9 + 0.01 * niva('diner')));
  const p = { id: nextId++, roll: b.typ === 'lastbil' ? 'chauffor' : 'forare', v: (rnd() * 255) | 0, x: b.x - (b.vy === 'h' ? 0 : 6), y: b.y + 4, vy: 'u', rikt: 1, fart: 34, bil: b,
    hungrig, lage: 'gar', mal: barMat ? 'diner' : 'kassa', gang: 0, dx: ((rnd() * 7) | 0) - 3 };
  b.forare = p;
  if (p.mal === 'diner' && !hungrig) { p.klar = true; return; }
  p.malRuta = dorr(p.mal);
  if (!p.malRuta) { p.klar = true; return; }
  p.vag = gangVag(p, p.malRuta);
  folk.push(p);
}
function dorr(k) {
  const o = M().objekt.find((x) => x.k === (k === 'kassa' ? 'kiosk' : k));
  if (!o) return null;
  return [o.c + BYGG[o.k].dorr, o.r + BYGG[o.k].h];
}
export const husO = (k) => M().objekt.find((x) => x.k === k);
function betalaKassa(p) {
  const b = p.bil;
  let sum = b.typ === 'elbil' ? PRIS.ladd * prisF(niva('ladd')) : (FORDON[b.typ].bransle === 'diesel' ? PRIS.diesel * prisF(niva('diesel')) : PRIS.tank * prisF(niva('bensin'))) * FORDON[b.typ].tank;
  if (b.typ === 'veteran') sum *= 3;
  if (b.vip) sum *= b.vipTryck ? VIP_F : 2;
  if (natt()) sum *= NATT_F;   // VIP: tio gånger om du tryckte i tid, annars dubbelt (rapporten s2)
  const h = handelseNu();
  sum *= mult() * dricksF(niva('kiosk')) * intaktF() * pyntF() * (h?.typ === 'husbil' && b.typ === 'husbil' ? 2 : 1) * (h?.typ === 'mc' && b.typ === 'mc' ? 3 : 1);
  let godis = 0;
  if (rnd() < kioskChans(niva('kiosk'))) godis = PRIS.godis * prisF(niva('kiosk')) * mult() * intaktF();
  raknaUpp('kassa');
  const n = tjana(sum + godis), o = husO('kiosk');
  lyssnare('betalt', { b, n, x: cx(o.c) + 22, y: cy(o.r) - 6, godis: godis > 0 });
  if (b.vip) { fx.push({ typ: 'text', x: cx(o.c) + 22, y: cy(o.r) - 22, text: b.vipTryck ? `VIP x${VIP_F}!` : 'VIP x2', farg: F.gul0, t: 0, liv: 1.6 }); raknaUpp('vip'); }
}
function stegPerson(p, dt) {
  if (p.lage === 'gar') {
    if (ga(p, dt)) {
      if (p.mal === 'kassa') { p.lage = 'kassako'; kassaKo.push(p); p.syns = kassaKo.length === 1; p.vy = 'u'; }
      else if (p.mal === 'diner') {
        const i = bord.findIndex((x, k) => k < borden(niva('diner')) && !x);
        if (i < 0) { hem(p); return; }
        bord[i] = p; p.bord = i; p.lage = 'bestall'; p.t = 0; p.syns = false;
        p.ratt = valjRatt(p);
        lyssnare('bestallning', p);
      }
    }
    return;
  }
  if (p.lage === 'kassako') { p.syns = kassaKo[0] === p; return; }
  if (p.lage === 'bestall') {
    p.t += dt;
    if (anstalld('servitris') && p.t > 1.4) serveraBord(p.bord, true);
    else if (p.t > 40) lamnaBord(p, false);
    return;
  }
  if (p.lage === 'ater') { p.t += dt; if (p.t > 3.2) lamnaBord(p, true); return; }
  if (p.lage === 'hem' && ga(p, dt)) { p.klar = true; p.syns = false; }
}
function hem(p) {
  const b = p.bil;
  p.lage = 'hem'; p.syns = true;
  p.malRuta = rutaAv(b.x, b.y);
  p.vag = [...gangVag(p, p.malRuta), [b.x - 6, b.y + 4]];
}
// vad gästen beställer (rapporten s6): kaffe ibland (aldrig chaufförerna), annars en av rätterna på menyn
export const menyHar = (r) => !MENY[r].kost || !!M().meny?.[r];
function valjRatt(p) {
  const mat = MENYORDNING.filter((r) => r !== 'kaffe' && menyHar(r));
  mat.push('pannkaka');   // pannkakorna är husets rätt: dubbelt så vanliga (dagsmålet räknar dem)
  if (p.roll !== 'chauffor' && rnd() < 0.35) return 'kaffe';
  return mat[(rnd() * mat.length) | 0] || 'pannkaka';
}
export function serveraBord(i, auto = false) {
  const p = bord[i];
  if (!p || p.lage !== 'bestall') return false;
  p.lage = 'ater'; p.t = 0;
  servering = { i, t: 0 };
  raknaUpp(p.ratt); raknaUpp('mat');
  if (!auto) raknaUpp('tryck');
  lyssnare('serverat', { p, auto });
  return true;
}
function lamnaBord(p, nojd) {
  bord[p.bord] = null;
  const o = husO('diner');
  if (nojd && o) {
    let sum = (MENY[p.ratt]?.pris || PRIS.maltid) * prisF(niva('diner')) * mult() * intaktF() * pyntF() * (p.roll === 'chauffor' ? 2 : 1) * (natt() ? NATT_F : 1);
    const h = handelseNu();
    if (h?.typ === 'lastbil' && p.roll === 'chauffor') sum *= 2;
    if (h?.typ === 'mattruck') sum *= 2;                            // matbilsfestivalen: varje måltid dubbelt
    const klass = h?.typ === 'buss' && p.bil?.typ === 'buss';        // skolutflykten: hela klassen äter
    if (klass) sum *= 4;
    const n = tjana(sum), [fx0, fy0] = G.DINER.fonster[p.bord];
    lyssnare('maltid', { n, x: L.lx + o.c * RUTA + fx0, y: L.ly + o.r * RUTA - 18 + fy0 });
    if (klass) fx.push({ typ: 'text', x: L.lx + o.c * RUTA + fx0, y: L.ly + o.r * RUTA - 32 + fy0, text: T(['Class lunch x4!', 'Klasslunch x4!']), farg: F.gul0, t: 0, liv: 1.6 });
  } else lyssnare('gick', p);
  if (o) { p.x = cx(o.c + BYGG.diner.dorr); p.y = cy(o.r + 3) - 4; }
  hem(p);
}
function stegKassa(dt) {
  if (!kassaKo.length) { kassaT = 0; return; }
  kassaT += dt;
  if (kassaT >= betalTid(niva('kiosk'))) {
    kassaT = 0;
    const p = kassaKo.shift();
    betalaKassa(p);
    if (p.hungrig && har('diner')) { p.mal = 'diner'; p.lage = 'gar'; p.syns = true; p.malRuta = dorr('diner'); p.vag = gangVag(p, p.malRuta); }
    else hem(p);
  }
}
export function hjalpKassa() { if (kassaKo.length) { kassaT += 0.7; raknaUpp('tryck'); return true; } return false; }

// pumpskötaren går mellan pumparna och luftstationerna och startar det som väntar
function stegPumpis(dt) {
  if (!anstalld('pumpis')) { pumpis = null; return; }
  const k = husO('kiosk');
  if (!pumpis) pumpis = { roll: 'pumpis', v: 1, x: cx(k.c + 1), y: cy(k.r + 2) + 4, vy: 'n', rikt: 1, fart: 46, mal: null };
  if (!pumpis.mal) {
    for (const st of stationer.values()) { const b = st.ko[0]; if (b?.lage === 'vantar' && pumpisGor(b.behov[0]) && !b.pumpisPa && !(b.vip && b.vantT < VIP_TID)) { pumpis.mal = b; b.pumpisPa = true; break; } }
    if (pumpis.mal) { pumpis.malRuta = rutaAv(pumpis.mal.x, pumpis.mal.y); pumpis.vag = gangVag(pumpis, pumpis.malRuta); }
  } else if (ga(pumpis, dt)) {
    const b = pumpis.mal; b.pumpisPa = false; pumpis.mal = null; pumpis.malRuta = null;
    if (b.lage === 'vantar') starta(b, true);
  }
}

export function steg(dt) {
  if (servering) servering.t += dt;
  spawna(dt);
  for (const b of fordon) stegBil(b, dt);
  for (const p of folk) stegPerson(p, dt);
  stegKassa(dt);
  stegPumpis(dt);
  fordon = fordon.filter((b) => !b.bort);
  folk = folk.filter((p) => !p.klar && !p.bort);
  for (const f of fx) f.t += dt;
  fx = fx.filter((f) => f.t < (f.liv || 0.5));
}
export function lagg(f) {
  // myntlappar på samma ställe staplas uppåt och lite isär i stället för ovanpå varandra (rapporten a4)
  if (f.typ === 'mynt') {
    const nara = fx.filter((o) => o.typ === 'mynt' && o.t < 0.6 && Math.abs(o.x0 - f.x) < 24 && Math.abs(o.y0 - f.y) < 24).length;
    f.x0 = f.x; f.y0 = f.y; f.x += ((nara % 3) - 1) * 12; f.y -= nara * 9;
  }
  fx.push(Object.assign({ t: 0 }, f));
}
export function kundNu(typ = 'bil') { const b = nyBil(typ, 'ovre', true); const inf = infartO(); b.x = Math.max(-30, cx(inf.c) - 40); return b; }
export function karavan(n = 5) { for (let i = 0; i < n; i++) { const b = nyBil('husbil', 'ovre', true); b.x = -40 - i * 44; } }
// stationen som en ruta hör till (för trycken)
export function stationVid(c, r) {
  for (const st of stationer.values()) {
    const [w, h] = fot(st.o);
    if (c >= st.o.c && r >= st.o.r && c < st.o.c + w && r < st.o.r + h) return st;
    if (st.plats && c === st.plats[0] && r === st.plats[1] && typAv(st.o) !== 'hus') return st;
  }
  return null;
}
export const rutaVid = (x, y) => [Math.floor((x - L.lx) / RUTA), Math.floor((y - L.ly) / RUTA)];

// ================= RITA =================
const NYCKEL = (st) => st.o.k;
export function ritaVarld(cam, t, o = {}) {
  const m = M(), ox = cam.x, oy = cam.y;
  rita(G.himmel(S.mack, L.W), ox, oy + L.himmel - G.HIMMEL_H);
  { const n0 = nattNiva(); if (n0 > 0) { g.globalAlpha = n0; rita(G.himmel(S.mack, L.W, true), ox, oy + L.himmel - G.HIMMEL_H); g.globalAlpha = 1; } }
  rita(G.mark(S.mack, L), ox, oy);
  if (o.rutnat) ritaRutnat(ox, oy, o.rutnat);
  const lista = [];
  const add = (y, f) => lista.push([y, f]);
  // infart och utfart ligger i marken
  for (const obj of m.objekt) if (obj.k === 'infart' || obj.k === 'utfart') rita(G.infart(obj.k === 'utfart'), ox + L.lx + obj.c * RUTA, oy + L.ly + obj.r * RUTA + 2);
  for (const obj of m.objekt) {
    if (obj === o.flyttar) continue;
    ritaObjekt(obj, ox, oy, t, add);
  }
  // bilarna
  for (const b of fordon) {
    // mitt i en avskuren sväng: den sneda bilden (inte lastbil och mc)
    const rorlig = b.vag?.length && b.mdx != null, kvot = rorlig ? Math.abs(b.mdx) / (Math.abs(b.mdy) || 0.001) : 0;
    if (rorlig && kvot > 0.5 && kvot < 2 && b.typ !== 'lastbil' && b.typ !== 'mc') {
      const [w, h] = G.SNETT, ner = b.mdy > 0, ram = Math.floor((b.gang || 0) * 8) % 2;
      add(oy + b.y + h / 2 - 2, () => {
        markskugga(ox + b.x, oy + b.y + h / 2 - 3, 9, 2);
        rita(G.fordonSnett(b.typ, b.farg, ner, ram), ox + Math.round(b.x - w / 2), oy + Math.round(b.y - h / 2), b.mdx < 0);
      });
      continue;
    }
    const vy = b.vy, [w, h] = G.fordonMatt(b.typ, vy);
    const ram = (b.lage === 'vag' || b.vag?.length) ? (Math.floor((b.gang || 0) * 8) % 2) : 0;
    const iHall = b.station?.o.k === 'tvatt' && b.lage !== 'kor';
    add(oy + b.y + h / 2 - (iHall ? 30 : 0), () => {
      markskugga(ox + b.x, oy + b.y + h / 2 - 1, Math.round(w / 2), 2);
      rita(G.fordon(b.typ, b.farg, vy, ram), ox + Math.round(b.x - w / 2), oy + Math.round(b.y - h / 2), vy === 'h' && b.rikt < 0);
      if (b.ren && b.lage === 'lamnar' && Math.floor(t * 6) % 3 === 0) rita(G.gnista(), ox + b.x - 3, oy + b.y - h / 2 - 2);
    });
  }
  // folk
  const allaFolk = folk.filter((p) => p.syns !== false && !['bestall', 'ater', 'kassako'].includes(p.lage));
  if (pumpis) allaFolk.push(pumpis);
  const k = husO('kiosk');
  if (anstalld('forestandare') && k) allaFolk.push({ roll: 'forestandare', v: 2, x: cx(k.c + 3) + 6, y: cy(k.r + 2) + 2, vy: 'n', rikt: 1, stilla: true });
  for (const p of allaFolk) {
    const st = p.stilla || !p.vag?.length ? 0 : Math.floor((p.gang || 0) * 9) % 4;
    add(oy + p.y, () => {
      markskugga(ox + p.x, oy + p.y, 4, 1);
      rita(G.figur(p.roll, p.v, p.vy, st), ox + Math.round(p.x) - G.FIGUR.mx, oy + Math.round(p.y) - G.FIGUR.fot, p.vy === 'h' && p.rikt < 0);
    });
  }
  lista.sort((a, b) => a[0] - b[0]).forEach(([, f]) => f());
  const nl = nattNiva();
  if (nl > 0) ritaNatt(ox, oy, t, nl);
  ritaOvanpa(ox, oy, t, o);
  for (const f of fx) ritaFx(f, ox, oy);
}
function ritaRutnat(ox, oy, lage) {
  g.globalAlpha = 0.22;
  for (let c = 0; c <= KOLS; c++) fyll(ox + L.lx + c * RUTA, oy + L.ly, 1, RADER * RUTA, F.blak);
  for (let r = 0; r <= RADER; r++) fyll(ox + L.lx, oy + L.ly + r * RUTA, KOLS * RUTA, 1, F.blak);
  g.globalAlpha = 1;
  if (lage.ghost) {
    const { obj, c, r, ok } = lage.ghost, [w, h] = fot(obj);
    g.globalAlpha = 0.5; fyll(ox + L.lx + c * RUTA, oy + L.ly + r * RUTA, w * RUTA, h * RUTA, ok ? F.gron1 : F.rod1); g.globalAlpha = 1;
  }
}
// firning vid bygge och uppgradering (rapporten a9): stationen studsar, damm vid foten och stjärnor som stiger
const studsar = new Map();
export function fira(obj) {
  studsar.set(obj, performance.now());
  const [w, h] = fot(obj), x0 = L.lx + obj.c * RUTA, y1 = L.ly + (obj.r + h) * RUTA;
  for (let i = 0; i < 5; i++) fx.push({ typ: 'bubbla', x: x0 + 2 + ((w * RUTA - 4) * i) / 4, y: y1 - 2, t: -i * 0.03, liv: 0.7 });
  for (let i = 0; i < 6; i++) fx.push({ typ: 'stjarna', x: x0 + w * RUTA / 2, y: y1 - h * RUTA / 2 - 6, vx: Math.cos(i * 1.05) * 26, vy: -20 - Math.abs(Math.sin(i * 1.05)) * 22, t: 0, liv: 0.9 });
}
function studsY(obj) {
  const s = studsar.get(obj); if (s == null) return 0;
  const d = (performance.now() - s) / 1000;
  if (d > 0.5) { studsar.delete(obj); return 0; }
  return Math.round(Math.abs(Math.sin(d / 0.5 * Math.PI * 2)) * (1 - d / 0.5) * 5);
}
export function ritaObjekt(obj, ox, oy, t, add, spoke = false) {
  const [w, h] = fot(obj), x = ox + L.lx + obj.c * RUTA, y = oy + L.ly + obj.r * RUTA - studsY(obj), bot = y + h * RUTA;
  const st = stationer.get(obj), b = st?.ko[0], jobbar = b && b.lage === 'jobbar' && b.station === st;
  const alfa = (f) => () => { if (spoke) g.globalAlpha = 0.75; f(); g.globalAlpha = 1; };
  switch (obj.k) {
    case 'kiosk': add(bot, alfa(() => { rita(G.kiosk(niva('kiosk')), x, bot - G.KIOSK.h + 2); kioskLiv(obj, x, bot); })); break;
    case 'diner': add(bot, alfa(() => { rita(G.diner(niva('diner')), x, bot - G.DINER.h + 4); dinerGaster(x, bot - G.DINER.h + 4, t); })); break;
    case 'verkstad':
      add(bot - 2, alfa(() => rita(G.verkstad(!!b && b.lage !== 'kor'), x, bot - G.VERKSTAD.h + 2)));
      if (anstalld('mekaniker') && !spoke) add(bot + 2, () => personalVid('mekaniker', x + 43, bot, jobbar, t));
      break;
    case 'tvatt':
      add(bot - 30, alfa(() => rita(G.tvattBak(), x + G.TVATT.dx, bot - G.TVATT.h + 2)));
      add(bot + 1, alfa(() => rita(G.tvattFram(Math.floor(t * 12) % 4, jobbar), x + G.TVATT.dx, bot - G.TVATT.h + 2)));
      if (anstalld('tvattare') && !spoke) add(bot + 2, () => personalVid('dieselkille', x + 44, bot, jobbar, t));
      break;
    case 'lastbil': rita(G.lastbilsplan(), x, y); break;
    case 'bensin': case 'diesel':
      add(bot - 4, alfa(() => { rita(G.ofarligOn(16), x, bot - 8); rita(G.pump(obj.k, niva(obj.k), S.guldpump, jobbar ? 1 + Math.floor(t * 6) % 2 : 0), x + 2, bot - G.PUMP.h - 1); }));
      if (jobbar && !spoke) slang(add, x, bot, b, ox, oy, 'slang'); break;
    case 'ladd': add(bot - 4, alfa(() => rita(G.laddstolpe(jobbar), x + 2, bot - G.LADD.h - 1))); if (jobbar && !spoke) slang(add, x, bot, b, ox, oy, 'kabel'); break;
    case 'luft': add(bot - 4, alfa(() => rita(G.luftstation(jobbar), x + 2, bot - G.LUFT.h - 1))); if (jobbar && !spoke) slang(add, x, bot, b, ox, oy, 'luft'); break;
    case 'dekor': add(bot - 2, alfa(() => { const c = dekorBild(obj.d); rita(c, x + ((RUTA - c.width) >> 1), bot - c.height - 1); })); break;
    default: break;
  }
}
export function dekorBild(d) {
  return d === 'kaktus' ? G.kaktus(1) : d === 'blommor' ? G.blommor() : d === 'bank' ? G.bank() : d === 'lykta' ? G.lykta() : d === 'skylt' ? G.skylt66() : G.palm();
}
function kioskLiv(o, x, bot) {
  const top = bot - G.KIOSK.h + 2;
  rita(G.byst('majken', 0), x + G.KIOSK.kassaX - 6, top + G.KIOSK.bystY);
  rita(G.kioskDisk(), x + 4, top + G.KIOSK.diskY); rita(G.kassan(), x + 21, top + G.KIOSK.diskY - 5);
  const p = kassaKo[0];
  if (p) {
    rita(G.figur(p.roll, p.v, 'u', 0), x + G.KIOSK.kassaX - G.FIGUR.mx, bot - 8);
    matare(x + 7, top + 27, 22, 4, kassaT / betalTid(niva('kiosk')), F.gron1);
    if (kassaKo.length > 1) skriv(`+${kassaKo.length - 1}`, x + 27, bot, { color: F.vit, outline: F.kontur });
  }
}
function dinerGaster(dx, dy, t) {
  const max = borden(niva('diner')), D = G.DINER, W2 = G.BYST.w >> 1;
  const sv = servering, hem = D.dorrX, betjanar = anstalld('servitris') && sv && sv.t < 1.15 && bord[sv.i];
  // servitrisen går bakom disken till bordet med tallriken och tillbaka (rapporten a5): 0–0,35 s dit, sedan står hon
  // kvar, 0,8–1,15 s tillbaka. Annars väntar hon i dörren.
  if (betjanar) {
    const [fx0] = D.fonster[sv.i], mal = fx0 + (fx0 < hem ? 8 : -8), k = sv.t < 0.35 ? sv.t / 0.35 : sv.t < 0.8 ? 1 : 1 - (sv.t - 0.8) / 0.35;
    const x = Math.round(hem + (mal - hem) * k), gar = sv.t < 0.35 || sv.t >= 0.8, at = (sv.t < 0.35) === (mal > hem);
    rita(G.byst('servitris', 0, gar ? 'h' : 'n'), dx + x - W2, dy + D.bandY - 1 - (gar ? Math.floor(t * 9) % 2 : 0), gar && !at);
    if (sv.t < 0.35) rita(G.ikon(bord[sv.i].ratt, 12), dx + x - 6, dy + D.bandY + 5);
  } else if (anstalld('servitris')) rita(G.figur('servitris', 0, 'n', 0), dx + hem - G.FIGUR.mx, dy + 73 - G.FIGUR.fot - (Math.floor(t * 2) % 2 ? 0 : 0));
  D.fonster.forEach(([fx0, fy0], i) => {
    const p = bord[i]; if (!p || i >= max) return;
    rita(G.byst(p.roll, p.v), dx + fx0 - W2, dy + fy0 - 1 + (p.lage === 'ater' ? (Math.floor(t * 4) % 2) : 0));
  });
  rita(G.dinerDisk(), dx, dy + D.diskY);
  D.fonster.forEach(([fx0], i) => {
    const p = bord[i]; if (!p || i >= max || p.lage !== 'ater' || (betjanar && sv.i === i && sv.t < 0.35)) return;
    rita(G.ikon(p.ratt, 12), dx + fx0 - 6, dy + D.diskY - 8);
  });
}
let servering = null;
// dag och natt efter telefonens klocka (rapporten s4): skymning 18–19, natt 19–06, gryning 06–07.
// På natten tonas macken mörkblå, neonskyltarna lyser, bilarna har strålkastare och nattkunderna betalar 25 % mer.
export const NATT_F = NYTT ? 1.25 : 1;
export function nattNiva() {
  if (typeof globalThis.__natt === 'number') return globalThis.__natt;
  const d = new Date(), h = d.getHours() + d.getMinutes() / 60;
  if (h >= 19 || h < 6) return 1;
  if (h >= 18) return h - 18;
  if (h < 7) return 1 - (h - 6);
  return 0;
}
export const natt = () => nattNiva() >= 0.5;
// neonskenet: skyltens form i neonfärg, utvidgad 3 bildpunkter åt alla håll (byggs en gång per skylt)
const sken = new Map();
function skenBild(sp, sh, farg) {
  const nyckel = `${sp.width}/${sh}/${farg}/${sp.dataset?.k || ''}`;
  let c = sken.get(sp)?.[nyckel]; if (c) return c;
  const form = document.createElement('canvas'); form.width = sp.width; form.height = sh;
  const f = form.getContext('2d'); f.drawImage(sp, 0, 0, sp.width, sh, 0, 0, sp.width, sh); f.globalCompositeOperation = 'source-in'; f.fillStyle = farg; f.fillRect(0, 0, sp.width, sh);
  c = document.createElement('canvas'); c.width = sp.width + 6; c.height = sh + 6;
  const x = c.getContext('2d');
  for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) if (dx * dx + dy * dy <= 10) { x.globalAlpha = dx * dx + dy * dy <= 2 ? 0.5 : 0.22; x.drawImage(form, 3 + dx, 3 + dy); }
  sken.set(sp, { ...(sken.get(sp) || {}), [nyckel]: c });
  return c;
}
const NATTFARG = [0x7a, 0x70, 0xc4], nattBilder = new Map();
function nattBild(c) {
  let n = nattBilder.get(c); if (n) return n;
  n = document.createElement('canvas'); n.width = c.width; n.height = c.height;
  const x = n.getContext('2d'); x.drawImage(c, 0, 0); x.globalCompositeOperation = 'multiply'; x.fillStyle = `rgb(${NATTFARG})`; x.fillRect(0, 0, c.width, c.height);
  x.globalCompositeOperation = 'destination-in'; x.drawImage(c, 0, 0); nattBilder.set(c, n); return n;
}
function lysa(c, x, y, a = 1, vand = false) { g.globalAlpha = a; g.globalCompositeOperation = 'lighter'; rita(c, x, y, vand); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
function ritaNatt(ox, oy, t, nl) {
  // allt multipliceras med månljusets blålila; himlen har redan sin egen nattbild
  g.globalCompositeOperation = 'multiply';
  const c = NATTFARG.map((v) => Math.round(255 + (v - 255) * nl)), y0 = Math.max(0, oy + L.himmel);
  fyll(0, y0, g.canvas.width, g.canvas.height - y0, `rgb(${c[0]},${c[1]},${c[2]})`); g.globalCompositeOperation = 'source-over';
  // det som sticker upp framför himlen (träd och tak) får samma månljus, i sin egen form
  if (oy + L.himmel > 0) {
    g.save(); g.beginPath(); g.rect(0, 0, g.canvas.width, oy + L.himmel); g.clip(); g.globalAlpha = nl;
    for (const obj of M().objekt) {
      const [w, h] = fot(obj), x = ox + L.lx + obj.c * RUTA, bot = oy + L.ly + (obj.r + h) * RUTA;
      const [c2, dx, dy] = obj.k === 'dekor' ? [dekorBild(obj.d), 0, -1] : obj.k === 'diner' ? [G.diner(niva('diner')), 0, 4] : obj.k === 'kiosk' ? [G.kiosk(niva('kiosk')), 0, 2] : obj.k === 'verkstad' ? [G.verkstad(false), 0, 2] : obj.k === 'tvatt' ? [G.tvattFram(0, false), G.TVATT.dx, 2] : BYGG[obj.k]?.typ === 'pump' ? [G.pump(obj.k === 'diesel' ? 'diesel' : 'bensin', niva(obj.k), S.guldpump, 0), 2, -1] : [null, 0, 0];
      if (!c2 || bot - c2.height + dy >= oy + L.himmel || obj.k === 'ladd' || obj.k === 'luft') continue;
      rita(nattBild(c2), obj.k === 'dekor' ? x + ((w * RUTA - c2.width) >> 1) : x + dx, bot - c2.height + dy);
    }
    g.restore(); g.globalAlpha = 1;
  }
  const flimmer = Math.floor(t * 7) % 23 === 0 ? 0.5 : 1;
  for (const obj of M().objekt) {
    const [, h] = fot(obj), x = ox + L.lx + obj.c * RUTA, bot = oy + L.ly + (obj.r + h) * RUTA;
    if (obj.k === 'diner' || obj.k === 'kiosk') {
      const sp = obj.k === 'diner' ? G.diner(niva('diner')) : G.kiosk(niva('kiosk')), top = obj.k === 'diner' ? bot - G.DINER.h + 4 : bot - G.KIOSK.h + 2, sh = obj.k === 'diner' ? G.DINER.skylt : G.KIOSK.skylt;
      const sken = skenBild(sp, sh, obj.k === 'diner' ? '#ff6ad5' : '#6ae0ff');
      g.globalAlpha = 0.45 * nl * flimmer; g.drawImage(sken, x - 3, top - 3);
      g.globalAlpha = nl * flimmer; g.drawImage(sp, 0, 0, sp.width, sh, x, top, sp.width, sh); g.globalAlpha = 1;
      // ljuset inifrån: fönstren glöder och lägger en ljuspöl på marken
      const [px, pw, py, ph] = obj.k === 'diner' ? [4, 88, G.DINER.bandY - 1, 13] : [6, 54, 31, 14];
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5 * nl; fyll(x + px, top + py, pw, ph, '#6a4a1c'); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
      lysa(G.ljuspol(obj.k === 'diner' ? 46 : 30, 9), x + sp.width / 2 - (obj.k === 'diner' ? 46 : 30), bot - 6, 0.8 * nl);
    } else if (obj.k === 'dekor' && obj.d === 'lykta') {
      const lx = x + ((RUTA - G.LYKTA.w) >> 1) + G.LYKTA.ljus[0], ly = bot - G.LYKTA.h - 1 + G.LYKTA.ljus[1];
      lysa(G.ljuspol(16, 6), lx - 16, bot - 9, nl); lysa(G.ljuspol(8, 6), lx - 8, ly - 5, nl);
      g.globalAlpha = nl; fyll(lx - 3, ly, 6, 2, '#fff0a0'); g.globalAlpha = 1;
    } else if (BYGG[obj.k]?.typ === 'pump') lysa(G.ljuspol(9, 5), x - 1, bot - 28, 0.8 * nl);
  }
  // strålkastarna
  for (const b of fordon) {
    const [w, h] = G.fordonMatt(b.typ, b.vy), x = ox + b.x, y = oy + b.y;
    if (b.lage === 'jobbar' || b.lage === 'tankad') continue;
    if (b.vy === 'h') { const k = G.kagla(), hoger = b.rikt > 0; lysa(k, hoger ? x + w / 2 - 1 : x - w / 2 + 1 - k.width, y + h / 2 - 13, nl, !hoger); }
    else if (b.vy === 'n') lysa(G.kaglaNed(), x - 7, y + h / 2 - 2, nl);
  }
}
// bilalbumet: räkna varje fordonstyp som tankat; första gången säger macken till (rapporten s3)
function albumet(typ) {
  S.album = S.album || {};
  const ny = !S.album[typ];
  S.album[typ] = (S.album[typ] || 0) + 1;
  if (ny) lyssnare('album', typ);
}
// slangen från pumpen, laddkabeln eller luftslangen till bilen medan den jobbar (rapporten a7/a8): en hängande båge
// i 1 bildpunkt. Luftslangen slutar i ett litet däck som pumpas upp i takt med mätaren.
function slang(add, x, bot, b, ox, oy, sort) {
  if (!b || b.typ === 'lastbil') return;
  const [w, h] = G.fordonMatt(b.typ, b.vy), bx = ox + b.x, by = oy + b.y, mitt = x + RUTA / 2, vanster = bx < mitt;
  const x0 = vanster ? x + 3 : x + 13, y0 = bot - (sort === 'luft' ? 15 : 19);
  const x1 = Math.round(bx + (vanster ? 1 : -1) * (b.vy === 'h' ? w / 2 - 7 : w / 2 - 5)), y1 = Math.round(sort === 'luft' ? by - 1 : by - 4);
  const farg = sort === 'kabel' ? '#3a3a44' : sort === 'luft' ? '#c8403a' : '#2a1c1e', ljus = sort === 'kabel' ? '#6a6a78' : sort === 'luft' ? '#e8604c' : '#4a4240';
  add(Math.max(bot, by + h / 2) + 1, () => {
    const n = Math.max(6, Math.abs(x1 - x0) + Math.abs(y1 - y0)), hang = 8;
    let fore = null;
    for (let i = 0; i <= n; i++) {
      const k = i / n, px = Math.round(x0 + (x1 - x0) * k), py = Math.round(y0 + (y1 - y0) * k + Math.sin(k * Math.PI) * hang);
      if (fore && fore[0] === px && fore[1] === py) continue;
      fyll(px, py, 1, 1, farg); if (i % 3 === 0) fyll(px, py - 1, 1, 1, ljus);
      fore = [px, py];
    }
    if (sort === 'kabel') { fyll(x1 - 1, y1 - 1, 3, 3, '#2a1c1e'); fyll(x1, y1, 1, 1, '#7ad070'); }
    else if (sort === 'slang') { fyll(x1 - 1, y1 - 1, 3, 2, '#776e68'); }
    else {
      const r = 2 + Math.round(Math.min(1, b.tank || 0) * 2), dx = x1 + (vanster ? -4 : 4), dy = y1 + 3;
      for (let yy = -r; yy <= r; yy++) for (let xx = -r; xx <= r; xx++) if (xx * xx + yy * yy <= r * r + 1) fyll(dx + xx, dy + yy, 1, 1, xx * xx + yy * yy >= (r - 1) * (r - 1) ? '#302828' : '#4a4240');
      fyll(dx, dy, 1, 1, '#a39a90');
    }
  });
}
// mekanikern och tvättaren vid sin station (rapporten a6). När en bil är inne jobbar de i tre bilder: mekanikern
// vänd mot porten med skiftnyckeln som blänker, tvättaren med en svamp som går upp och ner.
function personalVid(roll, x, bot, jobbar, t) {
  markskugga(x, bot - 1, 4, 1);
  if (!jobbar) { rita(G.figur(roll, 0, 'n', Math.floor(t * 1.5) % 2 ? 0 : 2), x - G.FIGUR.mx, bot - G.FIGUR.fot); return; }
  const k = Math.floor(t * 6) % 3, gupp = k === 1 ? 1 : 0;
  rita(G.figur(roll, 0, 'h', 0), x - G.FIGUR.mx, bot - G.FIGUR.fot + gupp, true);   // vänd åt vänster, mot porten
  if (roll === 'mekaniker') {
    fyll(x - 7, bot - 9 - k * 2, 2, 2, F.krom1); if (k === 2) fyll(x - 8, bot - 14, 1, 1, F.vit);
  } else {
    fyll(x - 8, bot - 8 - k * 3, 3, 2, F.gul0); fyll(x - 8, bot - 7 - k * 3, 3, 1, F.gul1);
    if (k === 0) fyll(x - 9, bot - 4, 1, 1, F.tur0);
  }
}
function ritaFx(f, ox, oy) {
  const x = ox + f.x, y = oy + f.y;
  if (f.typ === 'gnista') { rita(G.gnista(), x - 3, y - 3 - f.t * 10); return; }
  if (f.typ === 'bubbla') { rita(G.rokpuff(Math.min(2, (f.t * 3) | 0)), x - 5, y - 5 - f.t * 6); return; }
  if (f.typ === 'mynt') {
    const yy = y - f.t * 16, s = `+${f.text}`, w = textW(s) + 14;
    rita(G.ikon('mynt', 12), x - w / 2, yy - 1);
    skriv(s, x - w / 2 + 14, yy + 1, { color: F.gul0, outline: F.kontur });
  }
  if (f.typ === 'stjarna') {
    if (f.t < 0) return;
    const sx = Math.round(x + f.vx * f.t), sy = Math.round(y + f.vy * f.t + 40 * f.t * f.t), c = Math.floor(f.t * 10) % 2 ? F.gul0 : F.vit;
    fyll(sx - 1, sy, 3, 1, c); fyll(sx, sy - 1, 1, 3, c); fyll(sx, sy, 1, 1, F.gul1);
    return;
  }
  if (f.typ === 'text') skriv(f.text, x, y - f.t * 10, { align: 'c', color: f.farg || F.vit, outline: F.kontur });
}
// bubblor, mätare och tryckytor för stationerna
const BUBBLA = { bensin: 'droppe', diesel: 'diesel', luft: 'luft', verkstad: 'verkstad', tvatt: 'tvatt', ladd: 'ladd', lastbil: 'lastbil' };
function ritaOvanpa(ox, oy, t, o) {
  const gupp = Math.floor(t * 3) % 2, bilYtor = [];
  // VIP-bilarna: en guldlapp ovanför och en mätare som visar tiden kvar att trycka (rapporten s2)
  for (const b of fordon) {
    if (!b.vip || !b.kund || !['vag', 'kor', 'vantar', 'jobbar'].includes(b.lage) || b.vipTryck === undefined && b.lage === 'jobbar') continue;
    const [, h] = G.fordonMatt(b.typ, b.vy), tw = textW('VIP') + 6, vx = Math.round(ox + b.x), vy = Math.round(oy + b.y - (b.lage === 'vantar' ? 41 : h / 2 + 12) - gupp);
    fyll(vx - (tw >> 1) - 1, vy - 1, tw + 2, 11, F.kontur); fyll(vx - (tw >> 1), vy, tw, 9, Math.floor(t * 4) % 2 ? F.gul0 : F.gul1);
    skriv('VIP', vx, vy + 1, { align: 'c', color: F.blak });
    if (b.lage === 'vantar' && !b.vipTryck) matare(vx - (tw >> 1), vy - 4, tw, 2, Math.max(0, 1 - (b.vantT || 0) / VIP_TID), F.gron1, F.natt4);
    if (Math.floor(t * 5 + b.id) % 7 === 0 && rnd() < 0.3) fx.push({ typ: 'gnista', x: b.x - 8 + rnd() * 16, y: b.y - 6, t: 0 });
  }
  for (const st of stationer.values()) {
    const obj = st.o, [w, h] = fot(obj), x = ox + L.lx + obj.c * RUTA, y = oy + L.ly + obj.r * RUTA;
    const b = st.ko[0], framme = b && b.lage !== 'kor' && b.station === st;
    if (framme && b.lage === 'vantar' && (!pumpisGor(b.behov[0]) || (b.vip && (b.vantT || 0) < VIP_TID))) rita(G.bubbla(BUBBLA[b.behov[0]] || 'droppe'), ox + b.x - 10, oy + b.y - 33 - gupp);
    if (framme && b.lage === 'jobbar') matare(ox + b.x - 9, oy + b.y - 18, 18, 4, b.tank, b.behov[0] === 'tvatt' ? F.tur1 : b.behov[0] === 'ladd' ? F.gron1 : F.gul1);
    if (framme && b.lage === 'tankad' && b.forare && !b.forare.klar && b.behov[0] !== 'lastbil') rita(G.ikon('klocka', 12), ox + b.x - 6, oy + b.y - 26);
    if (st.ko.length > 1) skriv(`${st.ko.length - 1}`, x + w * RUTA - 4, y - 2, { color: F.gul0, outline: F.kontur });
    if (o.bygglage) continue;
    if (obj.k === 'kiosk' || obj.k === 'diner') {
      yta(`hus:${obj.k}`, x, y - 20, w * RUTA, h * RUTA + 20, () => { if (obj.k === 'kiosk' && hjalpKassa()) o.ljud?.('kassa'); else o.oppna?.(obj.k, obj); }, { ljud: 'tap' });
      continue;
    }
    // stationen själv öppnar alltid uppgraderingen; bilen har en egen tryckyta (läggs sist, så att den vinner)
    yta(`st:${obj.k}:${obj.c}:${obj.r}`, x, y - 12, w * RUTA, h * RUTA + 12, () => o.oppna?.(obj.k, obj), { ljud: 'tap' });
    if (framme && (b.lage === 'vantar' || b.lage === 'jobbar') && b.behov[0] !== 'lastbil') {
      const [fw, fh] = G.fordonMatt(b.typ, b.vy);
      bilYtor.push([`bil:${obj.k}:${obj.c}:${obj.r}`, ox + b.x - fw / 2 - 2, oy + b.y - 32, fw + 4, fh / 2 + 34, () => {
        if (starta(b)) o.ljud?.(b.behov[0] === 'tvatt' ? 'tvatt' : b.behov[0] === 'luft' ? 'luft' : b.behov[0] === 'verkstad' ? 'verktyg' : 'pump');
      }]);
    }
  }
  // nivålappen: en per slag, under den första stationen av slaget (grön med pil när uppgraderingen går att köpa)
  if (!o.bygglage && o.lappar !== false) {
    const sedda = new Set(), lappar = [];
    for (const st of stationer.values()) {
      const obj = st.o, k = obj.k;
      if (sedda.has(k) || !BYGG[k]) continue;
      sedda.add(k);
      const [w, h] = fot(obj), n = niva(k), max = n >= MAXNIVA, pris = nivaPris(k, n, mult()), rad = !max && S.mynt >= pris;
      const s1 = T(['Lv {0}', 'Nv {0}'], n), s2 = max ? 'MAX' : kortTal(pris);
      const tw = textW(s1) + textW(s2) + (rad ? 18 : 10), th = 11;
      const tx = Math.round(ox + L.lx + obj.c * RUTA + (w * RUTA - tw) / 2), ty = Math.round(oy + L.ly + (obj.r + h) * RUTA - 3);
      // krockar lappen med en annan (pumpar sida vid sida): bara den gröna pilen på stationen
      if (lappar.some(([a, b2, c, d]) => tx < a + c + 1 && a < tx + tw + 1 && ty < b2 + d && b2 < ty + th)) {
        const px = ox + L.lx + (obj.c + w) * RUTA - 9, py = oy + L.ly + (obj.r + h) * RUTA - 14 - (Math.floor(t * 3) % 2);
        if (rad) { rita(G.ikon('pil', 12), px, py); yta(`niva:${k}`, px - 2, py - 2, 16, 16, () => o.oppna?.(k, obj), { ljud: 'tap' }); }
        continue;
      }
      lappar.push([tx, ty, tw, th]);
      if (!rad) g.globalAlpha = 0.8;
      kakel(tx, ty, tw, th, 2, F.kontur);
      kakel(tx + 1, ty + 1, tw - 2, th - 2, 1, rad ? F.gron3 : F.natt3);
      skriv(s1, tx + 3, ty + 2, { color: F.kram0 });
      if (rad) rita(G.ikon('pil', 12), tx + 3 + textW(s1), ty - 1 - (Math.floor(t * 3) % 2));
      skriv(s2, tx + tw - 3, ty + 2, { color: rad ? F.gul0 : F.krom1, align: 'r' });
      g.globalAlpha = 1;
      yta(`niva:${k}`, tx, ty, tw, th, () => o.oppna?.(k, obj), { ljud: 'tap' });
    }
  }
  // dinerns beställningar
  const d = husO('diner');
  if (d) G.DINER.fonster.forEach(([fx0, fy0], i) => {
    const p = bord[i]; if (!p || p.lage !== 'bestall') return;
    const x = ox + L.lx + d.c * RUTA + fx0, y = oy + L.ly + (d.r + 3) * RUTA - G.DINER.h + 4 + fy0;
    rita(G.bubbla(p.ratt), x - 10, y - 20 - gupp);
    if (p.t > 25) matare(x - 6, y - 24, 12, 3, 1 - (p.t - 25) / 15, F.rod1);
    if (!o.bygglage) yta(`bord:${i}`, x - 10, y - 20, 20, 34, () => { if (serveraBord(i)) o.ljud?.('klocka'); }, { ljud: null });
  });
  for (const [id, x, y, w, h, gor] of bilYtor) yta(id, x, y, w, h, gor, { ljud: null });
}
void NYCKEL; void kakel; void DEKOR;
