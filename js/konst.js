// Road Diner – grunden för all grafik: bildförrådet, paletten och materialen (glas, tegel, plåt, trä, växter).
// Allt ritas i Drömgårdens kit (window.ARK): platta toner, ljus uppifrån vänster, 1 bildpunkt varm sel-out-kontur.
export const A = () => window.ARK;
const lager = new Map();
export function bild(nyckel, w, h, rita, kontur = true) {
  let c = lager.get(nyckel);
  if (c) return c;
  const P = A().Pix(w, h);
  rita(P);
  if (kontur) P.kontur();
  c = P.canvas(); lager.set(nyckel, c);
  return c;
}
export const finns = (k) => lager.has(k);

// ---------- färger ----------
export const VIT = 0xfff8ec, KONT = 0x2a1c1e, BRUN = 0x3a2420;
export const R = {
  sand: [0xf6e2b8, 0xe8c890, 0xd0a46a, 0xa87a4a, 0x7a5434],
  rost: [0xf0a878, 0xd07a4a, 0xa8582e, 0x7a3c22, 0x4e2616],
  tur: [0xa6e4dc, 0x6cc4bc, 0x4fa3a0, 0x367a7a, 0x245252],
  krom: [0xf4eee4, 0xcfc6ba, 0xa39a90, 0x776e68, 0x4c4442],
  asf: [0x958880, 0x7c706a, 0x6a605c, 0x544b4a, 0x403838],
  bet: [0xf0e6d2, 0xdccfb6, 0xc4b498, 0xa08e76, 0x7a6a58],
  rod: [0xff9a84, 0xe8604c, 0xc8403a, 0x962a30, 0x64202a],
  kram: [0xfff8ec, 0xf8ead0, 0xecd6ae, 0xd4b484, 0xa8865a],
  rosa: [0xffd0e8, 0xff9ac8, 0xf06aa8, 0xb84480, 0x7c2c5c],
  gul: [0xfff0a0, 0xf6d050, 0xe8aa38, 0xb87a26, 0x7c521c],
  gron: [0xc8e88a, 0x8ccc5c, 0x5ea444, 0x3e7a36, 0x2a5428],
  glas: [0xe4fafa, 0xa8e4f0, 0x6cc4e4, 0x3e8ab4, 0x2a5c84],
  dack: [0x7a706c, 0x544a48, 0x3c3232, 0x2a2024, 0x1e1618],
  tra: [0xe8b878, 0xc98e52, 0xa46a3a, 0x7c4a2a, 0x56321e],
  sten: [0xd8d0c0, 0xb0a898, 0x8a8278, 0x645e58, 0x443e3c],
  gras: [0xa8d65a, 0x86c04a, 0x67a63e, 0x4c8a36, 0x386c2e],
  vatten: [0xa8e4f0, 0x6cc4e4, 0x3e9ad0, 0x2a70b0, 0x1e4c84],
  lila: [0xe0b8f0, 0xa874d0, 0x7a4ca8, 0x52307c, 0x382056],
  bla: [0xb8d8ff, 0x7ab0ec, 0x4a84cc, 0x2e5c9c, 0x1e3c6c],
  natt: [0x8c7aa8, 0x5e5080, 0x3e3660, 0x2a2444, 0x1c182e],
  varm: [0xfff4c0, 0xffe08a, 0xf6bc5c, 0xd08a3c, 0x8a5428],   // lampljus inomhus
};
// en ramp ur en färg: [ljus, ljus-mellan, bas, skugga, mörk]; skuggan drar åt blåviolett, ljuset åt gult
export function ramp(c) {
  const a = A();
  return [a.mix(c, 0xfff2cc, 0.5), a.mix(c, 0xfff0d0, 0.22), c, a.mix(a.mul(c, 0.74), 0x4a2848, 0.2), a.mix(a.mul(c, 0.5), KONT, 0.32)];
}
export const slump = (x, y, s) => A().hash(x, y, s);

// ---------- material ----------
// en låda med ljus över- och vänsterkant och skugga nere och till höger
export function platta(P, x, y, w, h, r) {
  P.rect(x, y, w, h, r[2]);
  P.rect(x, y, w, 1, r[1]); P.rect(x, y, 1, h, r[1]);
  P.rect(x, y + h - 1, w, 1, r[3]); P.rect(x + w - 1, y, 1, h, r[3]);
  P.px(x, y, r[0]);
}
// glasrutan: karm, himmelsreflex överst, varmt ljus inne och ett snett ljusstreck
export function glasruta(P, x, y, w, h, o = {}) {
  const k = o.karm || R.krom, inne = o.varm ? R.varm : R.glas;
  P.rect(x, y, w, h, k[2]); P.rect(x, y, w, 1, k[0]); P.rect(x, y, 1, h, k[1]); P.rect(x + w - 1, y, 1, h, k[3]); P.rect(x, y + h - 1, w, 1, k[3]);
  P.rect(x + 1, y + 1, w - 2, h - 2, inne[2]);
  P.rect(x + 1, y + 1, w - 2, 1, inne[3]); P.rect(x + 1, y + 2, w - 2, Math.max(1, (h - 2) >> 2), inne[1]);
  if (!o.tyst) for (let j = 0; j < h - 3; j++) { const xx = x + w - 3 - j; if (xx > x + 1) { P.px(xx, y + 2 + j, inne[0]); if (w > 9 && xx - 3 > x + 1) P.px(xx - 3, y + 2 + j, inne[1]); } }
}
// tegelrader: ljus överkant, förskjutna fogar, några udda stenar
export function tegel(P, x, y, w, h, r, s = 1) {
  P.rect(x, y, w, h, r[2]);
  for (let j = 0; j < h; j++) {
    const rad = Math.floor(j / 4), jj = j % 4;
    for (let i = 0; i < w; i++) {
      const o = i + (rad % 2) * 4, st = Math.floor(o / 8), v = slump(st, rad, s);
      if (jj === 3 || o % 8 === 7) P.px(x + i, y + j, r[3]);
      else if (jj === 0) P.px(x + i, y + j, v > 0.8 ? r[0] : r[1]);
      else if (v < 0.22) P.px(x + i, y + j, A().mix(r[2], r[3], 0.35));
    }
  }
}
// stående plåt eller panel med en ljus rygg var fjärde punkt
export function panel(P, x, y, w, h, r, steg = 4) {
  for (let i = 0; i < w; i++) { const m = i % steg; P.rect(x + i, y, 1, h, m === 0 ? r[1] : m === steg - 1 ? r[3] : r[2]); }
  P.rect(x, y, w, 1, r[1]);
}
// takets plåt uppifrån: rader som blir mörkare neråt och en takfot med skugga
export function plattak(P, x, y, w, h, r) {
  P.rect(x, y, w, h, r[2]); P.rect(x, y, w, 1, r[0]); P.rect(x, y + 1, w, 1, r[1]);
  for (let i = 5; i < w - 2; i += 7) { P.rect(x + i, y + 1, 1, h - 3, r[3]); P.rect(x + i + 1, y + 1, 1, h - 3, r[1]); }
  P.rect(x, y + h - 2, w, 1, r[1]); P.rect(x, y + h - 1, w, 1, r[3]);
}
// markisen: ränder med bågar i nederkanten
export function markis(P, x, y, w, h, a, b) {
  for (let i = 0; i < w; i++) {
    const s = Math.floor(i / 3) % 2 === 0, r = s ? a : b, m = i % 3;
    P.rect(x + i, y, 1, h - 1, r[1]); P.px(x + i, y, r[0]); P.px(x + i, y + h - 2, r[2]);
    if (m === 1) P.px(x + i, y + h - 1, r[3]); else P.px(x + i, y + h - 1, r[2]);
  }
}
// en bladklump: ljusa bollar uppe till vänster, mörka nere till höger
export function lov(P, cx, cy, rx, ry, g = R.gras, s = 1) {
  for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) {
    const d = (x * x) / (rx * rx + 0.4) + (y * y) / (ry * ry + 0.4);
    if (d > 1 || (d > 0.8 && slump(cx + x, cy + y, s) > 0.7)) continue;
    const l = (-x / rx - y / ry * 1.3) * 0.5 + (slump((cx + x) >> 1, (cy + y) >> 1, s + 3) - 0.5) * 0.9;
    P.px(cx + x, cy + y, l > 0.62 ? g[0] : l > 0.2 ? g[1] : l > -0.3 ? g[2] : l > -0.72 ? g[3] : g[4]);
  }
}
export function tuva(P, x, y, g = R.gras) { P.px(x, y, g[2]); P.px(x, y - 1, g[1]); P.px(x + 1, y, g[3]); P.px(x + 2, y, g[2]); P.px(x + 2, y - 1, g[1]); P.px(x + 1, y - 1, g[1]); P.px(x + 1, y - 2, g[0]); }
