// Road Diner – ritytan, skalan, gränssnittets formspråk och fingret.
// En bildpunkt är alltid U.S × U.S skärmpixlar (Drömgården-stilen, en enda pixelstorlek i hela spelet).
// Formspråket kommer från en vägkrog vid ökenvägen:
//  - rutorna är menykort: gräddvitt papper med en rutig rand i rött och grädde överst och en kromlist runt om
//  - rubrikerna är vägskyltar i turkos emalj med två nitar
//  - knapparna är runda emaljknappar som på en jukebox, med en mörk kant som trycks ihop
import { text, textW, wrap, LINE } from './font.js';

// ---------- färgerna (ramperna går från ljust till mörkt, ljuset kommer uppifrån vänster) ----------
const RAMP = {
  krom: ['#f4eee4', '#cfc6ba', '#a39a90', '#776e68', '#4c4442'],
  kram: ['#fff8ec', '#f8ead0', '#ecd6ae', '#d4b484', '#a8865a'],
  rost: ['#f0a878', '#d07a4a', '#a8582e', '#7a3c22', '#4e2616'],
  rod: ['#ff9a84', '#e8604c', '#c8403a', '#962a30', '#64202a'],
  tur: ['#a6e4dc', '#6cc4bc', '#4fa3a0', '#367a7a', '#245252'],
  gul: ['#fff0a0', '#f6d050', '#e8aa38', '#b87a26', '#7c521c'],
  gron: ['#c8e88a', '#8ccc5c', '#5ea444', '#3e7a36', '#2a5428'],
  sand: ['#f6e2b8', '#e8c890', '#d0a46a', '#a87a4a', '#7a5434'],
  natt: ['#8c7aa8', '#5e5080', '#3e3660', '#2a2444', '#1c182e'],
  bla: ['#b8d8ff', '#7ab0ec', '#4a84cc', '#2e5c9c', '#1e3c6c'],
};
export const F = { kontur: '#2a1c1e', blak: '#3a2420', blak2: '#6e4e42', blak3: '#9a7e70', vit: '#fff8ec', skugga: 'rgba(30,26,20,0.30)' };
for (const [n, r] of Object.entries(RAMP)) r.forEach((c, i) => { F[n + i] = c; });

export const cv = document.getElementById('spel');
export const g = cv.getContext('2d');
// W×H = ritytan i bildpunkter, S = skärmpixlar per bildpunkt, uppe/nere = notch och hemlinje i bildpunkter
export const U = { W: 216, H: 440, S: 4, uppe: 0, nere: 0, bx: 0, bw: 216 };

const sakerKant = (() => {
  let m = null;
  return () => {
    if (!m) {
      m = document.createElement('div');
      m.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom)';
      document.body.appendChild(m);
    }
    const cs = getComputedStyle(m);
    return [parseFloat(cs.paddingTop) || 0, parseFloat(cs.paddingBottom) || 0];
  };
})();
// heltalsskala: minst 208 bildpunkter i bredd och 392 i höjd; en iPad får fler bildpunkter, inte större
function skalaFor(bredd, hojd) {
  let s = Math.max(1, Math.floor(bredd / 208));
  while (s > 1 && hojd / s < 392) s--;
  while (bredd / s > 330 && hojd / (s + 1) >= 392) s++;
  return s;
}
export function storlek() {
  const dpr = window.devicePixelRatio || 1;
  const pw = Math.round(innerWidth * dpr), ph = Math.round(innerHeight * dpr), s = skalaFor(pw, ph);
  U.S = s; U.W = Math.ceil(pw / s); U.H = Math.ceil(ph / s);
  cv.width = U.W; cv.height = U.H;
  cv.style.width = `${U.W * s / dpr}px`; cv.style.height = `${U.H * s / dpr}px`;
  g.imageSmoothingEnabled = false;
  let [t, b] = sakerKant();
  if (window.Capacitor?.isNativePlatform?.() && !t && innerHeight / innerWidth > 2) { t = 50; b = 30; }
  if (/[?&]notch/.test(location.search)) { t = 59; b = 34; }
  U.uppe = Math.ceil(t * dpr / s); U.nere = Math.ceil(b * dpr / s);
  U.bw = Math.min(U.W, 248); U.bx = (U.W - U.bw) >> 1;
}

// ---------- ritverktyg ----------
export function fyll(x, y, w, h, c) { if (w > 0 && h > 0) { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); } }
export const punkt = (x, y, c) => fyll(x, y, 1, 1, c);
export function rita(c, x, y, vand = false) {
  if (!c) return;
  const rx = Math.round(x), ry = Math.round(y);
  if (!vand) { g.drawImage(c, rx, ry); return; }
  g.save(); g.translate(rx + c.width, ry); g.scale(-1, 1); g.drawImage(c, 0, 0); g.restore();
}
// avfasade hörn (r bildpunkter), bara hela bildpunkter
export function kakel(x, y, w, h, r, c) {
  x = Math.round(x); y = Math.round(y);
  for (let i = 0; i < r; i++) { fyll(x + r - i, y + i, w - 2 * (r - i), 1, c); fyll(x + r - i, y + h - 1 - i, w - 2 * (r - i), 1, c); }
  fyll(x, y + r, w, h - 2 * r, c);
}
// menyraderna uppe och nere: mörk disk med kromlist och en rutig bård
export function disk(y, h, uppe) {
  fyll(0, y, U.W, h, F.natt3);
  const k = uppe ? y + h - 6 : y;
  fyll(0, k, U.W, 1, F.kontur); fyll(0, k + 1, U.W, 1, F.krom0); fyll(0, k + 2, U.W, 1, F.krom2); fyll(0, k + 5, U.W, 1, F.kontur);
  for (let x = 0; x < U.W; x += 2) { const r = (x >> 1) % 2; fyll(x, k + 3, 2, 1, r ? F.rod2 : F.kram0); fyll(x, k + 4, 2, 1, r ? F.kram1 : F.rod3); }
  if (!uppe) fyll(0, k + 6, U.W, 1, F.natt2);
}
const skuggCache = new Map();
export function markskugga(cx, cy, rx, ry = Math.max(1, Math.round(rx * 0.38))) {
  const k = rx * 100 + ry;
  let c = skuggCache.get(k);
  if (!c) { const P = window.ARK.Pix(rx * 2 + 1, ry * 2 + 1); P.ellips(rx, ry, rx, ry, 0x1e1a14); c = P.canvas(); skuggCache.set(k, c); }
  g.globalAlpha = 0.28; g.drawImage(c, Math.round(cx - rx), Math.round(cy - ry)); g.globalAlpha = 1;
}

// ---------- menykortet ----------
// 'kort' gräddvitt menykort med rutig rand · 'skylt' turkos emaljskylt · 'remsa' mörk remsa för korta besked
export function kort(x, y, w, h, typ = 'kort') {
  x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
  if (typ === 'remsa') {
    g.globalAlpha = 0.92; kakel(x, y, w, h, 2, F.natt3); g.globalAlpha = 1;
    fyll(x + 2, y, w - 4, 1, F.natt1); fyll(x + 2, y + h - 1, w - 4, 1, F.natt4); for (const [px, py] of [[x + 2, y + 2], [x + w - 3, y + 2]]) punkt(px, py, F.natt0);
    return;
  }
  const skyltlik = typ === 'skylt';
  kakel(x + 1, y + 3, w, h, 4, F.skugga);
  kakel(x, y, w, h, 4, F.kontur);
  // kromlisten: ljus över- och vänsterkant, mörk under, en skåra i mitten och nitar i hörnen
  kakel(x + 1, y + 1, w - 2, h - 2, 3, F.krom2);
  fyll(x + 4, y + 1, w - 8, 1, F.krom0); fyll(x + 1, y + 4, 1, h - 8, F.krom0); fyll(x + w - 2, y + 4, 1, h - 8, F.krom3); fyll(x + 4, y + h - 2, w - 8, 1, F.krom3);
  punkt(x + 3, y + 2, F.krom0); punkt(x + 2, y + 3, F.krom0); punkt(x + w - 4, y + h - 3, F.krom4); punkt(x + w - 3, y + h - 4, F.krom4);
  const yta = skyltlik ? [F.tur1, F.tur2, F.tur3] : [F.kram0, F.kram1, F.kram2];
  kakel(x + 3, y + 3, w - 6, h - 6, 2, F.krom4);
  kakel(x + 4, y + 4, w - 8, h - 8, 1, yta[1]);
  fyll(x + 5, y + 4, w - 10, 1, yta[0]); fyll(x + 5, y + h - 5, w - 10, 1, yta[2]);
  if (skyltlik || h < 26) return;
  // rutig bård som ett diner-golv: rött och grädde, två rader om två bildpunkter
  for (let i = 0; i < w - 8; i++) for (let j = 0; j < 4; j++) {
    const r = ((i >> 1) + (j >> 1)) % 2 === 0;
    fyll(x + 4 + i, y + 4 + j, 1, 1, r ? (j % 2 ? F.rod3 : F.rod2) : j % 2 ? F.kram2 : F.kram0);
  }
  fyll(x + 4, y + 8, w - 8, 1, F.kram3);
}
// vägskylten: turkos emalj, gräddvit ram och text, nitar i kanterna och två krokar
export function skylt(cx, y, s, c = F.tur2) {
  const w = textW(s) + 24, x = Math.round(cx - w / 2), h = 16;
  kakel(x + 1, y + 2, w, h, 3, F.skugga);
  kakel(x, y, w, h, 3, F.kontur);
  kakel(x + 1, y + 1, w - 2, h - 2, 2, F.kram0); fyll(x + 3, y + h - 2, w - 6, 1, F.kram3);
  kakel(x + 2, y + 2, w - 4, h - 4, 1, F.tur4); kakel(x + 3, y + 3, w - 6, h - 6, 1, c);
  fyll(x + 4, y + 3, w - 8, 1, 'rgba(255,248,236,0.45)'); fyll(x + 4, y + h - 4, w - 8, 1, 'rgba(30,26,20,0.18)');
  for (const nx of [x + 5, x + w - 7]) { fyll(nx, y + 7, 2, 2, F.krom1); punkt(nx, y + 7, F.vit); punkt(nx + 1, y + 8, F.krom4); }
  text(g, s, cx, y + 4, { align: 'c', color: F.vit, shadow: 'rgba(30,26,20,0.45)' });
}

// ---------- jukeboxknapparna ----------
// [glans, yta, kant under, text]
const KNAPP = {
  rod: ['rod0', 'rod1', 'rod3', 'vit'], tur: ['tur0', 'tur2', 'tur4', 'vit'], gul: ['gul0', 'gul1', 'gul3', 'blak'],
  gron: ['gron0', 'gron2', 'gron4', 'vit'], kram: ['vit', 'kram1', 'kram3', 'blak'], krom: ['krom0', 'krom1', 'krom3', 'blak'],
  natt: ['natt0', 'natt2', 'natt4', 'vit'], gra: ['krom1', 'krom2', 'krom4', 'krom0'],
};
const knappFarg = (n) => (KNAPP[n] || KNAPP.rod).map((k) => F[k]);
export function emalj(x, y, w, h, farg = 'rod', intryckt = false) {
  const [glans, yta, under] = knappFarg(farg);
  const kant = intryckt ? 1 : 3, ty = Math.round(y) + (intryckt ? 2 : 0), tx = Math.round(x), th = h - 3;
  kakel(tx, ty, w, th + kant, 3, F.kontur);
  kakel(tx + 1, ty + 1, w - 2, th + kant - 2, 2, under);
  kakel(tx + 1, ty + 1, w - 2, th - 2, 2, yta);
  // emaljens glans: ljus kant upptill och till vänster, en blänk i hörnet, mörkare nederkant
  fyll(tx + 3, ty + 1, w - 6, 1, glans); fyll(tx + 1, ty + 3, 1, th - 7, glans); punkt(tx + 2, ty + 2, glans);
  fyll(tx + 3, ty + th - 2, w - 6, 1, 'rgba(42,28,30,0.16)'); fyll(tx + w - 2, ty + 3, 1, th - 6, 'rgba(42,28,30,0.16)');
  if (w > 16) { fyll(tx + 4, ty + 3, 3, 1, 'rgba(255,248,236,0.7)'); punkt(tx + 3, ty + 4, 'rgba(255,248,236,0.7)'); punkt(tx + 9, ty + 3, 'rgba(255,248,236,0.5)'); }
  return ty;
}
export function knappYta(x, y, w, h, s, o = {}) {
  const farg = o.av ? 'gra' : o.farg || 'rod', tf = knappFarg(farg)[3];
  const ty = emalj(x, y, w, h, farg, !!o.nere), my = ty + Math.round((h - 10) / 2) - 1;
  const sk = o.av ? null : 'rgba(30,26,20,0.28)';
  if (!o.ikon) { if (s) text(g, s, x + w / 2, my, { align: 'c', color: o.av ? F.krom3 : tf, shadow: sk }); return; }
  const tw = s ? textW(s) + 3 : 0, ix = Math.round(x + (w - o.ikon.width - tw) / 2);
  g.drawImage(o.ikon, ix, Math.round(ty + (h - 3 - o.ikon.height) / 2));
  if (s) text(g, s, ix + o.ikon.width + 3, my, { color: o.av ? F.krom3 : tf, shadow: sk });
}
// mätaren: en bensinmätare som fylls, med glans
export function matare(x, y, w, h, del, c = F.gul1, bak = F.natt3) {
  fyll(x, y, w, h, F.kontur);
  fyll(x + 1, y + 1, w - 2, h - 2, bak);
  const n = Math.round((w - 2) * Math.max(0, Math.min(1, del)));
  if (n > 0) { fyll(x + 1, y + 1, n, h - 2, c); fyll(x + 1, y + 1, n, 1, 'rgba(255,248,236,0.5)'); if (h > 4) fyll(x + 1, y + h - 2, n, 1, 'rgba(42,28,30,0.2)'); if (n > 3) fyll(x + n, y + 1, 1, h - 2, 'rgba(255,248,236,0.55)'); }
}
// röd lampa: något väntar
export function lampa(x, y) {
  kakel(x - 2, y - 2, 6, 6, 1, F.kontur);
  fyll(x - 1, y - 1, 4, 4, F.rod1); fyll(x - 1, y - 1, 2, 1, F.rod0); punkt(x - 1, y - 1, F.vit); fyll(x - 1, y + 2, 4, 1, F.rod2); punkt(x + 2, y + 1, F.rod2);
}
export function stycke(s, x, y, maxW, o = {}) {
  const rader = wrap(s, maxW), lh = o.lh || LINE, cx = o.align === 'c' ? x + maxW / 2 : x;
  rader.forEach((r, i) => text(g, r, cx, y + i * lh, o));
  return rader.length * lh;
}
export const hojdFor = (s, maxW, lh = LINE) => wrap(s, maxW).length * lh;
export function skriv(s, x, y, o) { text(g, s, x, y, o); }
export { textW, wrap, LINE };

// ---------- fingret ----------
// Varje bildruta lämnar ritkoden en lista med tryckytor. Ett tryck går till den översta ytan under fingret,
// och bara om fingret släpps på samma yta som det sattes på.
const lista = { nu: [], ny: [] };
export const finger = { ner: false, x: 0, y: 0, x0: 0, y0: 0, t0: 0, yta: null, drar: false, sparr: false, rull: false };
export function yta(id, x, y, w, h, gor, o = {}) { lista.ny.push({ id, x, y, w, h, gor, marg: o.marg ?? 4, ljud: o.ljud === undefined ? 'tap' : o.ljud }); }
export function ytorKlara() { lista.nu = lista.ny; lista.ny = []; }
export const ytorNu = () => lista.ny.length;
// rullande listor: ytor efter index `fran` klipps mot fönstret [y0, y1)
export function klipp(fran, y0, y1) {
  const kvar = lista.ny.slice(0, fran);
  for (const z of lista.ny.slice(fran)) {
    const a = Math.max(z.y, y0), b = Math.min(z.y + z.h, y1);
    if (b - a > 3) kvar.push({ ...z, y: a, h: b - a, marg: Math.min(z.marg, 2) });
  }
  lista.ny = kvar;
}
export const ritadYta = (id) => (id.endsWith('*') ? lista.ny.find((z) => z.id.startsWith(id.slice(0, -1))) : lista.ny.find((z) => z.id === id)) || null;
export const ytaFinns = (id) => lista.nu.some((z) => z.id === id);
export function ytaMed(id) {
  if (!id.endsWith('*')) return lista.nu.find((z) => z.id === id) || null;
  const pre = id.slice(0, -1);
  return lista.nu.find((z) => z.id.startsWith(pre)) || null;
}
// guiden: allt utom de utpekade ytorna stängs
export function baraDessa(ids, annars) {
  const valda = lista.ny.filter((z) => ids.some((i) => (i.endsWith('*') ? z.id.startsWith(i.slice(0, -1)) : z.id === i)));
  lista.ny.push({ id: 'sparr', x: -999, y: -999, w: 9999, h: 9999, gor: annars, marg: 0, ljud: null }, ...valda);
}
function under(x, y) {
  for (let i = lista.nu.length - 1; i >= 0; i--) {
    const z = lista.nu[i];
    if (x >= z.x - z.marg && y >= z.y - z.marg && x < z.x + z.w + z.marg && y < z.y + z.h + z.marg) return z;
  }
  return null;
}
export function lyssna({ tryckt, ljud, rorelse }) {
  const pos = (e) => { const b = cv.getBoundingClientRect(); return { x: (e.clientX - b.left) * U.W / b.width, y: (e.clientY - b.top) * U.H / b.height }; };
  cv.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    const p = pos(e);
    Object.assign(finger, { ner: true, id: e.pointerId, x: p.x, y: p.y, x0: p.x, y0: p.y, t0: performance.now(), drar: false, rull: false, yta: under(p.x, p.y) });
    try { cv.setPointerCapture(e.pointerId); } catch { /* äldre webbvy */ }
    rorelse?.('ner', p);
  }, { passive: false });
  cv.addEventListener('pointermove', (e) => {
    if (!finger.ner || finger.id !== e.pointerId) return;
    const p = pos(e);
    finger.x = p.x; finger.y = p.y;
    if (!finger.drar && Math.hypot(p.x - finger.x0, p.y - finger.y0) > 6) finger.drar = true;
    rorelse?.('drag', p);
  });
  cv.addEventListener('pointerup', (e) => {
    if (!finger.ner || finger.id !== e.pointerId) return;
    const p = pos(e), start = finger.yta;
    finger.ner = false; finger.yta = null;
    rorelse?.('upp', p);
    const z = under(p.x, p.y);
    const drog = finger.drar && (!start || !start.id.startsWith('karta'));
    finger.drar = false;
    if (!z || !start || z.id !== start.id || finger.sparr || finger.rull || drog) return;
    if (z.ljud) ljud?.(z.ljud);
    z.gor?.();
    tryckt?.(z.id);
  });
  cv.addEventListener('pointercancel', (e) => { finger.ner = false; finger.yta = null; rorelse?.('upp', pos(e)); });
}

// knapp = ritad emaljknapp + tryckyta; den darrar och ikonen blinkar rött när mynten inte räcker
let darr = { id: null, t: 0 };
export function darra(id) { darr = { id, t: performance.now() }; }
const rodCache = new WeakMap();
function rodIkon(c) {
  let r = rodCache.get(c);
  if (r) return r;
  r = document.createElement('canvas'); r.width = c.width; r.height = c.height;
  const k = r.getContext('2d');
  k.drawImage(c, 0, 0); k.globalCompositeOperation = 'source-atop'; k.globalAlpha = 0.65; k.fillStyle = F.rod2; k.fillRect(0, 0, r.width, r.height);
  rodCache.set(c, r);
  return r;
}
const DARR = [0, -2, 2, -1, 1, -1, 1, 0];
export function knapp(id, x, y, w, h, s, gor, o = {}) {
  const nere = finger.ner && finger.yta?.id === id;
  const a = darr.id === id ? (performance.now() - darr.t) / 420 : 1;
  const opt = { ...o, nere };
  let dx = 0;
  if (a < 1) { dx = DARR[Math.floor(a * DARR.length)] || 0; if (o.ikon && Math.floor(a * 6) % 2 === 0) opt.ikon = rodIkon(o.ikon); }
  knappYta(x + dx, y, w, h, s, opt);
  if (o.av && !o.tryckAv) return;
  yta(id, x, y, w, h, gor, o);
}
