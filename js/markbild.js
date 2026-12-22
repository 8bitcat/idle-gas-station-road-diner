// Road Diner – platsen: himlen och landskapet bakom macken, tomten, vägen och vägrenen. En egen värld per mack.
import { A, bild, R, VIT, lov, slump, tuva } from './konst.js';

const PLATS = [
  { mark: [0xf4dcae, 0xe6c48a, 0xd8ae72, 0xb98a54, 0x94683c], platt: [0xf0e0c0, 0xe0cca4, 0xd2ba90, 0xb0946c], himmel: [0xf6b88c, 0xfac898, 0xfcd6a4, 0xfde2b4, 0xfeecc6], ljus: 0xfff6da },
  { mark: [0xc0d088, 0xa0b86c, 0x86a05a, 0x688448, 0x4c6638], platt: [0xe4e0d0, 0xd0cab6, 0xbeb69e, 0x988e78], himmel: [0x86bce4, 0x9cccec, 0xb4dcf2, 0xccE8f6, 0xe2f2f8], ljus: 0xffffff },
  { mark: [0xfcecc4, 0xf2daa4, 0xe4c688, 0xc8a468, 0xa07e4c], platt: [0xf2ead8, 0xe2d6be, 0xd2c4a8, 0xaa9a80], himmel: [0x6cc0ea, 0x88d0f0, 0xa4def4, 0xc2eaf6, 0xdef4f6], ljus: 0xffffff },
  { mark: [0xcac4bc, 0xb4ada6, 0xa0988f, 0x847c76, 0x686260], platt: [0xe0d8cc, 0xccc2b6, 0xbab0a4, 0x948a80], himmel: [0xb494c4, 0xd0a4bc, 0xe8b8b0, 0xf6cca8, 0xfce0b0], ljus: 0xfff0d8 },
];
export const HIMMEL_H = 170, FOT = 150;
const blanda = (a, b, t) => A().mix(a, b, t);

// ---------- himlen ----------
function moln(P, x, y, w, c) {
  const b = Math.round(w / 5);
  for (const [dx, dy, r] of [[-w * 0.3, 0, b], [-w * 0.08, -b * 0.8, b * 1.35], [w * 0.18, -b * 0.4, b * 1.1], [w * 0.36, b * 0.1, b * 0.8]]) {
    const R0 = Math.round(r); for (let j = -R0; j <= R0; j++) for (let i = -R0; i <= R0; i++) if (i * i + j * j <= R0 * R0 + 1 && y + dy + j <= y + b * 0.7) P.px(Math.round(x + dx + i), Math.round(y + dy + j), j < -R0 * 0.35 && i < R0 * 0.5 ? c[0] : j > R0 * 0.35 ? c[2] : c[1]);
  }
}
const NATTHIMMEL = [0x181338, 0x211a48, 0x2d2358, 0x3e2e6a, 0x553c7a], LYSER = new Set([0xfbd8a0, 0xffe89a, 0xfff0a0]);
let ljusDag = true;
export function himmel(mack, W, natt = false) {
  return bild(`him/${mack}/${W}/${natt ? 1 : 0}`, W, HIMMEL_H, (P) => {
    const H = HIMMEL_H, pl = PLATS[mack] || PLATS[0], b = natt ? NATTHIMMEL : pl.himmel, n = b.length;
    // banden, med en prickad rad i varje övergång
    for (let y = 0; y < H; y++) {
      const v = Math.max(0, (y - 20) / (H - 34)) * n, i = Math.min(n - 1, v | 0), d = Math.min(n - 1, i + 1);
      P.rect(0, y, W, 1, b[i]);
      const f = v - i; if (f > 0.9) for (let x = y % 2; x < W; x += 2) P.px(x, y, b[d]); else if (f > 0.8) for (let x = (y * 2) % 4; x < W; x += 4) P.px(x, y, b[d]);
    }
    ljusDag = !natt;
    if (!natt) { [OKEN, BERG, KUST, STAD][mack](P, W, H, b, [pl.ljus, blanda(pl.ljus, b[2], 0.3), blanda(pl.ljus, b[1], 0.62)]); return; }
    stjarnor(P, W, mack === 3 ? 0.3 : 0.44, mack === 3 ? 84 : 66);
    // landskapet i månljus: samma former, mörkade; fönster och fyren lyser
    const Q = A().Pix(W, H); [OKEN, BERG, KUST, STAD][mack](Q, W, H, b, [0x5a4a86, 0x4a3c78, 0x3a2e68]);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const c = Q.get(x, y); if (c < 0) continue; P.px(x, y, LYSER.has(c) || c === 0x5a4a86 || c === 0x4a3c78 || c === 0x3a2e68 ? c : blanda(A().mul(c, 0.52), 0x2a2466, 0.5)); }
    ljusDag = true;
  }, false);
}
// ett mesaberg: platt topp, lodräta väggar med skikt, rasbrant nere, ljus vänstersida
function mesa(P, x0, w, h, H, r, s) {
  const bas = Math.round(h * 0.38);
  for (let i = -bas; i < w + bas; i++) {
    const kant = i < 0 ? -i : i >= w ? i - w + 1 : 0, ojamn = (slump((x0 + i) >> 2, s, 3) * 3) | 0;
    const topp = kant ? Math.round(bas - kant * 1.05) : h - ojamn;
    for (let k = 0; k < topp; k++) {
      const y = H - 1 - k, skikt = Math.floor((k + ((x0 + i) >> 5)) / 4) % 3, i2 = i / w;
      let t = i2 < 0.24 ? 1 : i2 < 0.7 ? 2 : 3;
      if (k > bas) { if (skikt === 1 && k % 4 === 0) t += 1; if (slump((x0 + i) >> 1, 7, s) > 0.8) t += 1; } else t = i2 < 0.5 ? 2 : 3;
      if (k >= topp - 1) t = 0; else if (k === topp - 2) t = 1;
      P.px(x0 + i, y, r[Math.min(4, t)]);
    }
  }
}
function OKEN(P, W, H, b, mc) {
  const sx = Math.round(W * 0.64), sy = H - 46;
  if (ljusDag) { P.ellips(sx, sy, 24, 24, blanda(b[3], 0xfff0b0, 0.35)); P.ellips(sx, sy, 17, 17, 0xffe89a); P.ellips(sx - 1, sy - 1, 14, 14, 0xfff4c4); }
  moln(P, W * 0.22, 62, 46, mc); moln(P, W * 0.86, 48, 34, mc); moln(P, W * 0.55, 88, 26, mc);
  const fjarr = [0xf4bc94, 0xeaa884, 0xe09a7c, 0xd48c76, 0xc47e70], mellan = [0xf4a878, 0xdc8658, 0xc8704a, 0xac5a42, 0x8c4638];
  mesa(P, Math.round(W * 0.3), 34, 30, H, fjarr, 1); mesa(P, Math.round(W * 0.84), 40, 36, H, fjarr, 2); mesa(P, -6, 26, 34, H, fjarr, 5);
  mesa(P, Math.round(W * 0.07), 46, 24, H, mellan, 3); mesa(P, Math.round(W * 0.47), 30, 17, H, mellan, 4); mesa(P, Math.round(W * 0.92), 40, 22, H, mellan, 6);
  mesa(P, Math.round(W * 0.42), 6, 26, H, mellan, 8);
  P.rect(0, H - 4, W, 4, 0xd8a468); for (let x = 0; x < W; x += 3) if (slump(x, 1, 8) > 0.45) P.rect(x, H - 5 - ((slump(x, 2, 8) * 2) | 0), 2, 3, slump(x, 3, 8) > 0.5 ? 0x8a9450 : 0xa8a45c);
}
function kam(P, W, H, bas, amp, s, r, sno) {   // en bergskam med ljusa och mörka sidor
  const h = (x) => { let v = 0; for (const [p, a] of [[61, 1], [27, 0.45], [11, 0.16]]) { const q = (x + s * 37) / p; v += Math.abs((q - Math.floor(q)) * 2 - 1) * a * (0.6 + 0.4 * slump(Math.floor(q), p, s)); } return bas + v * amp; };
  for (let x = 0; x < W; x++) {
    const hh = Math.round(h(x)), lut = h(x + 2) - h(x - 2);
    for (let k = 0; k < hh; k++) {
      const y = H - 1 - k, djup = hh - k, l = lut + (slump(x >> 1, (y - x) >> 2, s) - 0.5) * 1.6;
      let c = l > 0.2 ? r[1] : r[3]; if (djup < 2) c = r[0];
      if (sno && k > sno + slump(x >> 1, 3, s) * 9) c = l > 0.2 ? VIT : 0xc4d4ec;
      P.px(x, y, c);
    }
  }
}
function BERG(P, W, H, b, mc) {
  if (ljusDag) { P.ellips(Math.round(W * 0.2), 74, 11, 11, 0xfffbe4); P.ellips(Math.round(W * 0.2), 74, 9, 9, 0xfff4b8); }
  moln(P, W * 0.66, 56, 48, mc); moln(P, W * 0.1, 98, 30, mc);
  kam(P, W, H, 20, 42, 2, [0xd4e0f0, 0xb4c8e0, 0, 0x9cb4d4], 38);
  kam(P, W, H, 10, 34, 5, [0xb8b8c8, 0x9498b0, 0, 0x767c9a], 32);
  kam(P, W, H, 8, 9, 9, [0x9cc07c, 0x7ca868, 0, 0x5e8c5a], 0);
  const g = [0x74a860, 0x4c8450, 0x386844, 0x28503a];
  for (let i = 0; i < W / 5; i++) { const x = i * 5 + ((slump(i, 1, 4) * 4) | 0), h = 8 + ((slump(i, 2, 4) * 10) | 0); for (let k = 0; k < h; k++) { const w = Math.round(k * 0.34 + (k % 3 ? 0 : 0.8)); for (let q = -w; q <= w; q++) P.px(x + q, H - 1 - h + k, q < 0 ? g[1] : g[2]); P.px(x - w, H - 1 - h + k, g[k % 3 ? 1 : 0]); } P.rect(x, H - 2, 1, 2, 0x5a4030); }
}
function KUST(P, W, H, b, mc) {
  if (ljusDag) { P.ellips(Math.round(W * 0.76), 66, 13, 13, 0xfffbe0); P.ellips(Math.round(W * 0.76), 66, 10, 10, 0xfff2a8); }
  moln(P, W * 0.28, 70, 52, mc); moln(P, W * 0.92, 96, 30, mc); moln(P, W * 0.6, 108, 22, mc);
  const v = R.vatten, y0 = H - 36;
  // ön med fyr
  const ox = Math.round(W * 0.5); for (let x = -26; x <= 26; x++) { const h = Math.round(9 * Math.sqrt(1 - (x / 27) ** 2) + slump(ox + x, 2, 2) * 2); P.rect(ox + x, y0 - h, 1, h, x < -4 ? 0x7cb46c : 0x5c9860); P.px(ox + x, y0 - h, 0xa4d084); P.rect(ox + x, y0 - 2, 1, 2, x < 0 ? 0xd8c498 : 0xb89c74); }
  for (let k = 0; k < 22; k++) { const w = k < 4 ? 2 : 3, c = k < 4 ? (k === 0 ? R.rod[3] : k < 3 ? 0xfff0a0 : R.rod[2]) : Math.floor((k - 4) / 5) % 2 ? VIT : R.rod[1]; P.rect(ox + 8 - (w >> 1), y0 - 28 + k, w, 1, c); P.px(ox + 8 + (w >> 1), y0 - 28 + k, blanda(c, 0x3a2420, 0.3)); }
  P.rect(0, y0, W, 36, v[2]); P.rect(0, y0, W, 1, v[0]); P.rect(0, y0 + 1, W, 2, v[3]);
  for (let y = y0 + 3; y < H - 6; y++) for (let x = 0; x < W; x += 4) { const q = slump(x, y, 6); if (q > 0.9) P.rect(x, y, 4 + ((q * 40) % 3 | 0), 1, v[1]); else if (q < 0.07) P.rect(x, y, 5, 1, v[3]); }
  for (let y = y0 + 2; y < H - 8; y += 3) P.rect(Math.round(W * 0.76) - 6 + ((y * 5) % 7), y, 9 - (y % 4), 1, ljusDag ? 0xfff2c8 : v[1]);
  // segelbåtarna
  for (const [x, y, s] of [[W * 0.2, y0 + 9, 1], [W * 0.88, y0 + 5, 0]]) { const bx = Math.round(x); for (let k = 0; k < 10; k++) { P.rect(bx + 1, y - 12 + k, Math.round(k * 0.7), 1, VIT); P.rect(bx - Math.round(k * 0.45), y - 11 + k, Math.round(k * 0.45), 1, s ? R.rod[1] : R.gul[1]); } P.rect(bx, y - 13, 1, 12, 0x7c4a2a); P.rect(bx - 6, y - 1, 14, 2, VIT); P.rect(bx - 5, y + 1, 12, 1, R.rod[2]); P.rect(bx - 7, y + 2, 16, 1, v[1]); }
  for (const [x, y] of [[0.4, 92], [0.46, 86], [0.13, 104]]) { const mx = Math.round(W * x); P.px(mx, y, 0x5c6c80); P.px(mx - 1, y - 1, 0x5c6c80); P.px(mx - 2, y - 1, 0x5c6c80); P.px(mx + 1, y - 1, 0x5c6c80); P.px(mx + 2, y - 1, 0x5c6c80); }
  // strandlinjen
  P.rect(0, H - 6, W, 2, v[1]); for (let x = 0; x < W; x++) { const h = 4 + Math.round(Math.sin(x / 9) * 1.4); P.rect(x, H - h, 1, h, 0xecd098); P.px(x, H - h, VIT); P.px(x, H - h + 1, 0xd8b880); }
}
function STAD(P, W, H, b, mc) {
  if (ljusDag) { P.ellips(Math.round(W * 0.38), H - 52, 19, 19, blanda(b[3], 0xfff0b0, 0.4)); P.ellips(Math.round(W * 0.38), H - 52, 14, 14, 0xfff0b8); }
  moln(P, W * 0.8, 50, 46, mc); moln(P, W * 0.16, 66, 36, mc);
  const rad = (s, minH, varH, c, ljus) => {
    let x = -4, i = 0;
    while (x < W) {
      const w = 10 + ((slump(i, 1, s) * 14) | 0), h = minH + ((slump(i, 2, s) * varH) | 0), typ = (slump(i, 3, s) * 4) | 0, y = H - h;
      P.rect(x, y, w, h, c[1]); P.rect(x, y, 2, h, c[0]); P.rect(x + w - 3, y, 3, h, c[2]); P.rect(x, y, w, 1, c[0]);
      if (typ === 0) { P.rect(x + 3, y - 4, w - 6, 4, c[1]); P.rect(x + 3, y - 4, w - 6, 1, c[0]); P.rect(x + (w >> 1), y - 12, 1, 8, c[2]); }
      if (typ === 1) { const m = x + (w >> 1); P.rect(m - 3, y - 7, 6, 5, c[2]); P.rect(m - 3, y - 7, 2, 5, c[1]); P.rect(m - 2, y - 9, 4, 2, c[2]); P.rect(m - 3, y - 2, 1, 2, c[2]); P.rect(m + 2, y - 2, 1, 2, c[2]); }
      if (typ === 2) for (let k = 1; k < 5; k++) P.rect(x + k * 2, y - k, Math.max(1, w - k * 4), 1, k === 4 ? c[0] : c[1]);
      if (ljus) for (let yy = y + 3; yy < H - 4; yy += 4) for (let xx = x + 3; xx < x + w - 3; xx += 3) P.rect(xx, yy, 1, 2, slump(xx, yy, s) > 0.42 ? ljus : c[2]);
      x += w + (slump(i, 4, s) > 0.6 ? 2 : 0); i++;
    }
  };
  rad(11, 48, 44, [0xe2b0b8, 0xd4a0b4, 0xc492ac], null);
  rad(23, 30, 38, [0xb890b0, 0xa07ca4, 0x8a6a96], 0xfbd8a0);
  rad(37, 14, 22, [0x9478a0, 0x785e8c, 0x604a78], 0xffe89a);
  P.rect(0, H - 3, W, 3, 0x7a7088);
}
// stjärnorna och månen
function stjarnor(P, W, mk, mh) {
  for (let i = 0; i < 90; i++) { const x = (slump(i, 1, 50) * W) | 0, y = (slump(i, 2, 50) * (HIMMEL_H - 40)) | 0, l = slump(i, 3, 50); P.px(x, y, l > 0.7 ? VIT : l > 0.3 ? 0xb8b0e0 : 0x8078b8); if (l > 0.94) { P.px(x - 1, y, 0x9890d0); P.px(x + 1, y, 0x9890d0); P.px(x, y - 1, 0x9890d0); P.px(x, y + 1, 0x9890d0); } }
  const mx = Math.round(W * mk), my = HIMMEL_H - mh;
  P.ellips(mx, my, 16, 16, 0x4a3a78); P.ellips(mx, my, 10, 10, 0xf4e8c0); P.ellips(mx - 1, my - 1, 8, 8, 0xfff8dc);
  for (const [x, y, r] of [[-3, -3, 2], [3, 2, 2], [-2, 4, 1], [4, -4, 1]]) P.ellips(mx + x, my + y, r, r, 0xe4d4a8);
}

// ---------- marken, tomten och vägen ----------
export function mark(mack, L) {
  return bild(`m/${mack}/${L.W}/${L.H}`, L.W, L.H + FOT, (P) => {
    const pl = PLATS[mack] || PLATS[0], s = pl.mark, p = pl.platt, W = L.W, H = L.H + FOT, h0 = L.himmel, sl = slump;
    // marken: stora mjuka fläckar i två toner och enstaka korn
    for (let y = h0; y < H; y++) for (let x = 0; x < W; x++) {
      const v = Math.sin(x / 17 + mack) + Math.sin(y / 11 + x / 23) + Math.sin((x + y) / 31), k = sl(x, y, mack + 7);
      P.px(x, y, k > 0.985 ? s[0] : k < 0.018 ? s[3] : v > 1.1 || (v > 0.95 && (x + y) % 2) ? s[0] : v < -1.1 || (v < -0.95 && (x + y) % 2) ? s[2] : s[1]);
    }
    const utanfor = (x, y) => (x < L.lx - 5 || x > L.lx + L.kols * 16 + 3) && y > h0 + 4 && y < L.vag - 8;
    const vaxt = mack === 0 || mack === 2 ? [0xc8c878, 0xa4ac58, 0x848c44, 0x646c34, 0x4c5228] : R.gras;
    for (let i = 0; i < 260; i++) {
      const x = (sl(i, 1, mack + 31) * W) | 0, y = h0 + ((sl(i, 2, mack + 31) * (H - h0)) | 0), q = sl(i, 3, mack + 31);
      if (!utanfor(x, y) && y < L.vag + L.vagH + 9) continue;
      if (mack === 3 && y < L.vag) { if (q < 0.3) P.rect(x, y, 3, 1, s[3]); continue; }
      if (q < 0.34) tuva(P, x, y, vaxt); else if (q < 0.5) { P.ellips(x, y, 2, 1, s[3]); P.rect(x - 1, y - 1, 2, 1, s[0]); P.px(x + 1, y, s[4]); } else if (q < 0.58) lov(P, x, y, 4, 3, vaxt, i); else if (q < 0.66 && mack !== 0) { P.px(x, y, R.rosa[1]); P.px(x + 1, y - 1, R.gul[1]); } else if (q < 0.8) { P.rect(x, y, 5, 1, s[2]); P.rect(x + 1, y + 1, 5, 1, s[0]); }
    }
    // tomten: betongplattor med fogar, slitna kanter, fläckar och sprickor
    const x0 = L.lx, y0 = L.ly, w = L.kols * 16, h = L.rader * 16;
    P.rect(x0 - 3, y0 - 2, w + 6, h + 2, p[3]); P.rect(x0 - 3, y0 - 2, w + 6, 1, p[0]); P.rect(x0 - 3, y0 - 2, 1, h + 2, p[0]); P.rect(x0 - 2, y0 - 1, w + 4, h + 1, p[1]); P.rect(x0 - 1, y0 - 1, w + 2, 1, p[3]); P.rect(x0 - 1, y0 - 1, 1, h, p[3]); P.rect(x0 + w, y0 - 1, 1, h, p[2]);
    for (let x = x0 - 3; x < x0 + w + 3; x += 12) P.px(x, y0 - 1, p[0]); for (let y = y0; y < y0 + h; y += 12) { P.px(x0 - 2, y, p[3]); P.px(x0 + w + 1, y, p[3]); }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const c = x >> 5, r = (y + 0) >> 5, v = sl(c, r, mack + 3), fx = x & 31, fy = y & 31, k = sl(x, y, mack + 61);
      let f = v < 0.3 ? blanda(p[1], p[2], 0.35) : v > 0.75 ? blanda(p[1], p[0], 0.3) : p[1];
      if (fx === 31 || fy === 31) f = p[3]; else if (fx === 0 || fy === 0) f = p[0];
      else if (k < 0.022) f = p[2]; else if (k > 0.984) f = p[0];
      P.px(x0 + x, y0 + y, f);
    }
    for (let i = 0; i < 9; i++) {   // sprickor
      let x = x0 + 8 + sl(i, 1, mack + 71) * (w - 24), y = y0 + 8 + sl(i, 2, mack + 71) * (h - 24);
      for (let k = 0; k < 9; k++) { P.px(x, y, p[3]); if (k === 4) { P.px(x - 1, y + 1, p[3]); P.px(x - 2, y + 2, p[3]); } x += sl(i, k + 5, 72) > 0.4 ? 1 : 0; y += sl(i, k + 25, 72) > 0.35 ? 1 : 0; }
    }
    for (let i = 0; i < 7; i++) { const x = x0 + 14 + ((sl(i, 3, mack + 75) * (w - 28)) | 0), y = y0 + 60 + ((sl(i, 4, mack + 75) * (h - 80)) | 0), q = 3 + ((sl(i, 5, 75) * 3) | 0); P.ellips(x, y, q, q >> 1, blanda(p[1], 0x6a5a58, 0.22)); P.ellips(x - 1, y, q - 2, 1, blanda(p[1], 0x6a5a58, 0.4)); }
    for (let i = 0; i < 22; i++) { const c = (sl(i, 6, mack + 77) * (L.kols / 2)) | 0, y = y0 + ((sl(i, 7, mack + 77) * (h - 6)) | 0); if (mack !== 3) tuva(P, x0 + c * 32 + 30, y + 4, vaxt); }
    // drivor av sand eller gräs som kryper in över kanten
    for (let y = y0; y < y0 + h; y++) for (const [kant, d] of [[x0 - 3, 1], [x0 + w + 2, -1]]) { const n = Math.round(Math.max(0, Math.sin(y / 9 + kant) * 3 + Math.sin(y / 4) * 1.5)); for (let k = 0; k < n; k++) P.px(kant + d * k, y, k === n - 1 ? s[2] : s[1]); }
    vagen(P, L, W, pl, mack);
  }, false);
}
function vagen(P, L, W, pl, mack) {
  const a = R.asf, b = R.bet, y0 = L.vag, vh = L.vagH, sl = slump, s = pl.mark;
  // trottoaren med plattor och kantsten
  P.rect(0, y0 - 5, W, 5, b[1]); P.rect(0, y0 - 5, W, 1, b[0]); for (let x = 5; x < W; x += 11) { P.rect(x, y0 - 4, 1, 2, b[3]); if (sl(x, 1, 3) > 0.6) P.rect(x + 2, y0 - 4, 7, 1, b[2]); }
  P.rect(0, y0 - 2, W, 1, b[3]); P.rect(0, y0 - 1, W, 1, b[2]); for (let x = 9; x < W; x += 22) P.px(x, y0 - 1, b[4]);
  // asfalten: korn, hjulspår och lagningar
  for (let y = 0; y < vh; y++) for (let x = 0; x < W; x++) {
    const k = sl(x, y, 91), spar = [6, 13, 24, 31].some((q) => Math.abs(y - q) < 1.5);
    P.px(x, y0 + y, k > 0.965 ? a[1] : k < 0.04 ? a[3] : spar && (x + y * 3) % 5 ? blanda(a[2], a[3], 0.45) : a[2]);
  }
  P.rect(0, y0, W, 2, a[3]);
  for (const [f, y, w, h] of [[0.16, 6, 20, 7], [0.7, 22, 26, 8]]) { const x = Math.round(W * f); P.rect(x, y0 + y, w, h, a[3]); P.rect(x, y0 + y, w, 1, a[4]); for (let i = 0; i < 20; i++) P.px(x + sl(i, 1, 12) * w, y0 + y + 1 + sl(i, 2, 12) * (h - 1), a[2]); }
  for (let i = 0; i < 7; i++) { let x = (sl(i, 1, 95) * W) | 0, y = y0 + 4 + ((sl(i, 2, 95) * (vh - 14)) | 0); for (let k = 0; k < 10; k++) { P.px(x, y, a[4]); x += sl(i, k, 96) > 0.3 ? 1 : 0; y += sl(i, k, 97) > 0.6 ? 1 : 0; } }
  P.rect(0, y0 + 3, W, 1, R.kram[1]); P.rect(0, y0 + vh - 4, W, 1, R.kram[1]); for (let x = 0; x < W; x++) if (sl(x, 4, 98) > 0.82) { P.px(x, y0 + 3, a[1]); P.px(x + 1, y0 + vh - 4, a[1]); }
  const m = y0 + (vh >> 1); for (let x = 2; x < W; x += 16) { P.rect(x, m - 1, 9, 2, R.gul[1]); P.rect(x, m - 1, 9, 1, R.gul[0]); P.px(x + 3 + (x % 4), m, R.gul[3]); }
  // vägrenen: grus och ett räcke eller en trottoar
  const v0 = y0 + vh;
  P.rect(0, v0, W, 1, a[4]);
  if (mack === 3) { P.rect(0, v0 + 1, W, 9, b[1]); P.rect(0, v0 + 1, W, 1, b[0]); P.rect(0, v0 + 2, W, 1, b[3]); for (let x = 7; x < W; x += 13) P.rect(x, v0 + 3, 1, 7, b[3]); P.rect(0, v0 + 10, W, 1, b[4]); return; }
  for (let y = 0; y < 6; y++) for (let x = 0; x < W; x++) { const k = sl(x, y, 99); if (k > y / 7) P.px(x, v0 + 1 + y, k > 0.86 ? b[1] : k < 0.3 + y / 10 ? s[3] : s[2]); }
  const r0 = v0 + 7;
  if (mack === 0) {   // staketet av stolpar och tråd
    P.rect(0, r0 + 3, W, 1, R.krom[2]); P.rect(0, r0 + 7, W, 1, R.krom[2]);
    for (let x = 8; x < W; x += 28) { P.rect(x, r0, 3, 12, R.tra[2]); P.rect(x, r0, 1, 12, R.tra[0]); P.rect(x + 2, r0, 1, 12, R.tra[4]); P.rect(x, r0, 3, 1, R.tra[1]); P.rect(x - 1, r0 + 11, 7, 2, s[3]); }
  } else {            // vägräcket
    P.rect(0, r0 + 2, W, 5, R.krom[1]); P.rect(0, r0 + 2, W, 1, R.krom[0]); P.rect(0, r0 + 4, W, 1, R.krom[2]); P.rect(0, r0 + 6, W, 1, R.krom[3]);
    for (let x = 12; x < W; x += 24) { P.rect(x, r0 + 1, 3, 11, R.krom[3]); P.rect(x, r0 + 1, 1, 11, R.krom[1]); P.px(x + 1, r0 + 3, R.rod[1]); P.rect(x - 1, r0 + 11, 7, 1, s[3]); }
  }
}
// infarten och utfarten: en nedsänkt ramp i asfalt med pil och en liten lampa
export function infart(ut) {
  return bild(`b/infart/${ut ? 1 : 0}`, 16, 20, (P) => {
    const a = R.asf;
    P.rect(0, 0, 16, 20, a[2]); for (let y = 0; y < 20; y++) for (let x = 1; x < 15; x++) { const k = slump(x, y, ut ? 44 : 45); if (k > 0.93) P.px(x, y, a[1]); else if (k < 0.06) P.px(x, y, a[3]); }
    P.rect(0, 0, 16, 1, a[4]); P.rect(0, 0, 1, 20, R.bet[0]); P.rect(15, 0, 1, 20, R.bet[3]); P.rect(1, 1, 1, 19, a[4]);
    for (const x of [0, 15]) for (let y = 1; y < 18; y += 6) P.rect(x, y, 1, 3, ut ? R.rod[1] : R.gron[1]);
    const c = R.kram[0], pil = ut ? [0, 0, 0, 0, 2, 1] : [1, 2, 0, 0, 0, 0];
    P.rect(7, 5, 2, 9, c); if (ut) { P.rect(5, 11, 6, 1, c); P.rect(6, 12, 4, 1, c); P.rect(4, 10, 2, 1, c); P.rect(10, 10, 2, 1, c); } else { P.rect(6, 6, 4, 1, c); P.rect(5, 7, 6, 1, c); P.rect(4, 8, 2, 1, c); P.rect(10, 8, 2, 1, c); }
    void pil;
  }, false);
}
// en smal vy över platsen till vägkartan: landskapet, en remsa väg och en liten mack
export function vykort(mack, w) {
  return bild(`vy/${mack}/${w}`, w, 29, (P) => {
    const him = A().Pix(w, HIMMEL_H), pl = PLATS[mack], b = pl.himmel; ljusDag = true;
    him.rect(0, 0, w, HIMMEL_H, b[3]); [OKEN, BERG, KUST, STAD][mack](him, w, HIMMEL_H, b, [pl.ljus, blanda(pl.ljus, b[2], 0.3), blanda(pl.ljus, b[1], 0.62)]);
    for (let y = 0; y < 22; y++) for (let x = 0; x < w; x++) P.px(x, y, him.get(x, HIMMEL_H - (mack === 2 ? 40 : 28) + Math.round(y * (mack === 2 ? 1.78 : 1.24))));
    P.rect(0, 22, w, 1, pl.platt[0]); P.rect(0, 23, w, 6, R.asf[2]); P.rect(0, 23, w, 1, R.asf[4]); for (let x = 3; x < w; x += 9) P.rect(x, 26, 5, 1, R.gul[1]);
    // macken: tak på två stolpar, pump och kiosk
    const m = w - 48; P.rect(m, 9, 24, 4, R.rod[2]); P.rect(m, 9, 24, 1, R.rod[0]); P.rect(m, 11, 24, 1, VIT); P.rect(m, 13, 24, 1, R.krom[4]); for (const x of [m + 3, m + 19]) P.rect(x, 14, 2, 8, R.krom[1]);
    P.rect(m + 9, 15, 4, 7, R.rod[1]); P.rect(m + 10, 16, 2, 2, VIT); P.rect(m + 12, 16, 1, 6, R.rod[3]);
    P.rect(m + 26, 12, 16, 10, R.kram[1]); P.rect(m + 25, 10, 18, 3, R.tur[2]); P.rect(m + 25, 10, 18, 1, R.tur[0]); P.rect(m + 28, 15, 6, 4, R.varm[1]); P.rect(m + 36, 15, 4, 7, R.tur[3]); P.rect(m + 41, 13, 1, 9, R.kram[3]);
  }, false);
}
