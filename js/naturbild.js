// Road Diner – pyntet spelaren ställer ut och växterna och stenarna runt macken.
import { bild, R, VIT, KONT, lov, slump, tuva } from './konst.js';

const KG = [0xb4dc7c, 0x7cbc5c, 0x549848, 0x3a743c, 0x28522e];   // kaktusgrönt
export function kaktus(v) {
  return bild(`d/kaktus/${v}`, 18, 27, (P) => {
    P.skugga(9, 24, 7, 2, 0.28);
    const stam = (x, y0, y1, w) => { for (let y = y0; y <= y1; y++) for (let i = 0; i < w; i++) { if (y === y0 && (i === 0 || i === w - 1)) continue; P.px(x + i, y, i === 0 ? KG[1] : i === w - 1 ? KG[3] : i % 2 ? KG[2] : KG[1]); } P.rect(x + 1, y0, w - 2, 1, KG[0]); };
    stam(6, 3, 24, 6);
    if (v % 2 === 0) { stam(1, 8, 14, 3); P.rect(2, 13, 5, 3, KG[2]); P.rect(2, 15, 4, 1, KG[3]); }
    else { stam(1, 10, 15, 3); P.rect(2, 14, 5, 3, KG[2]); P.rect(2, 16, 4, 1, KG[3]); }
    stam(13, 7, 13, 3); P.rect(11, 12, 5, 3, KG[2]); P.rect(11, 14, 4, 1, KG[4]);
    for (let y = 6; y < 23; y += 3) { P.px(7, y, VIT); P.px(10, y + 1, KG[4]); }
    for (const [x, y] of v ? [[7, 2], [9, 1], [14, 5], [2, 8]] : [[8, 2]]) { P.rect(x, y, 2, 2, R.rosa[1]); P.px(x, y, R.rosa[0]); P.px(x + 1, y + 1, R.rosa[2]); }
    P.ellips(3, 24, 2, 1, R.sten[1]); P.px(2, 23, R.sten[0]); tuva(P, 13, 25, [0xe8d890, 0xd0b468, 0xb0944c, 0x8a7038]);
  });
}
export function blommor() {
  return bild('d/blommor', 16, 17, (P) => {
    P.skugga(8, 14, 7, 2, 0.28);
    lov(P, 8, 7, 6, 3, R.gras, 5);
    P.rect(1, 9, 14, 6, R.tra[2]); P.rect(1, 9, 14, 1, R.tra[0]); P.rect(1, 11, 14, 1, R.tra[3]); P.rect(1, 12, 14, 1, R.tra[1]); P.rect(1, 14, 14, 1, R.tra[3]); P.rect(3, 9, 1, 6, R.tra[3]); P.rect(12, 9, 1, 6, R.tra[3]);
    for (const [x, y, r] of [[2, 5, R.rosa], [6, 3, R.gul], [10, 4, R.rod], [13, 6, R.rosa], [8, 7, R.lila], [4, 7, R.gul]]) { P.px(x, y - 1, r[0]); P.px(x - 1, y, r[1]); P.px(x + 1, y, r[1]); P.px(x, y + 1, r[2]); P.px(x, y, r === R.gul ? R.rost[1] : R.gul[0]); }
  });
}
export function bank() {
  return bild('d/bank', 18, 16, (P) => {
    P.skugga(9, 13, 8, 2, 0.28);
    for (const x of [2, 14]) { P.rect(x, 3, 1, 11, R.krom[4]); P.rect(x + 1, 9, 1, 5, R.krom[3]); }
    for (const y of [2, 5]) { P.rect(1, y, 16, 2, R.rod[1]); P.rect(1, y, 16, 1, R.rod[0]); P.rect(1, y + 1, 16, 1, R.rod[2]); P.px(3, y, VIT); P.px(14, y, VIT); }
    P.rect(1, 8, 16, 3, R.rod[1]); P.rect(1, 8, 16, 1, R.rod[0]); P.rect(1, 9, 16, 1, R.rod[2]); P.rect(1, 10, 16, 1, R.rod[3]);
    P.px(2, 13, R.krom[4]); P.px(15, 13, R.krom[4]);
  });
}
export const LYKTA = { w: 14, h: 36, ljus: [5, 6] };
export function lykta() {
  return bild('d/lykta', 14, 36, (P) => {
    const k = [0x8a9494, 0x5e6c70, 0x445056, 0x303a42];
    P.skugga(8, 33, 4, 1, 0.28);
    P.rect(6, 31, 5, 3, k[2]); P.rect(6, 31, 5, 1, k[0]); P.rect(7, 28, 3, 3, k[2]); P.rect(7, 28, 1, 3, k[1]);
    P.rect(8, 9, 1, 19, k[1]); P.rect(9, 9, 1, 19, k[3]); P.rect(7, 18, 4, 1, k[2]);
    // armen och kupan
    P.rect(4, 2, 6, 1, k[1]); P.rect(8, 3, 2, 6, k[2]); P.px(3, 3, k[1]);
    P.rect(2, 4, 6, 1, k[1]); P.rect(1, 5, 8, 1, k[2]); P.rect(2, 6, 6, 2, R.varm[0]); P.rect(3, 8, 4, 1, R.varm[1]); P.px(3, 6, VIT);
  });
}
export function skylt66() {
  return bild('d/skylt', 18, 27, (P) => {
    P.skugga(9, 24, 5, 2, 0.28);
    P.rect(8, 14, 2, 11, R.tra[2]); P.rect(8, 14, 1, 11, R.tra[1]); P.px(9, 20, R.tra[4]);
    // vägskölden
    P.rect(2, 1, 14, 9, R.kram[0]); P.rect(3, 10, 12, 2, R.kram[0]); P.rect(5, 12, 8, 1, R.kram[1]); P.rect(7, 13, 4, 1, R.kram[1]); P.rect(15, 2, 1, 8, R.kram[2]);
    P.rect(3, 2, 12, 2, R.bla[2]); P.rect(3, 2, 12, 1, R.bla[1]); P.px(5, 3, VIT); P.px(8, 3, VIT); P.px(12, 3, VIT);
    for (const x of [4, 10]) { P.rect(x, 5, 4, 1, KONT); P.rect(x, 5, 1, 5, KONT); P.rect(x, 7, 4, 1, KONT); P.rect(x + 3, 7, 1, 3, KONT); P.rect(x, 9, 4, 1, KONT); }
    tuva(P, 5, 25, [0xe8d890, 0xd0b468, 0xb0944c, 0x8a7038]); P.ellips(13, 24, 1, 1, R.sten[1]);
  });
}
export function sten(v) {
  return bild(`d/sten/${v}`, 14, 11, (P) => {
    const s = v ? R.sten : R.rost; P.skugga(7, 8, 6, 2, 0.25);
    for (let y = -3; y <= 3; y++) for (let x = -5; x <= 5; x++) { const d = (x * x) / 27 + (y * y) / 11; if (d > 1) continue; const l = -x * 0.12 - y * 0.32 + (slump(x >> 1, y >> 1, v + 9) - 0.5) * 0.5; P.px(6 + x, 5 + y, l > 0.7 ? s[0] : l > 0.15 ? s[1] : l > -0.5 ? s[2] : s[3]); }
    P.ellips(11, 7, 1, 1, s[2]); P.px(10, 6, s[1]);
  });
}
export function tumla() {
  return bild('d/tumla', 13, 12, (P) => { for (let y = 0; y < 11; y++) for (let x = 0; x < 11; x++) { const d = Math.hypot(x - 5, y - 5); if (d > 5.2) continue; const r = Math.sin(d * 2.4 + Math.atan2(y - 5, x - 5) * 3); if (r > 0.2) P.px(x + 1, y, d < 3 || y < 4 ? R.tra[1] : R.tra[2]); else if (r > -0.4) P.px(x + 1, y, R.tra[3]); } });
}
export function palm() {
  return bild('d/palm', 30, 38, (P) => {
    P.skugga(15, 35, 6, 2, 0.28);
    // stammen: böjd, ringar
    for (let y = 11; y < 36; y++) { const x = 14 + Math.round(Math.sin((y - 11) / 25 * 1.6) * 2); P.rect(x - 1, y, 3, 1, R.tra[2]); P.px(x - 1, y, R.tra[1]); P.px(x + 1, y, R.tra[3]); if (y % 3 === 0) P.rect(x - 1, y, 3, 1, R.tra[3]); }
    // bladen: bågar med flikar
    const blad = (dx, dy, bojd, g) => { const n = 13; for (let i = 0; i <= n; i++) { const k = i / n, x = 15 + dx * k, y = 11 + dy * k + bojd * k * k, br = Math.sin(k * Math.PI) * 2.4 + 0.6; for (let j = -1; j < br; j++) P.px(Math.round(x), Math.round(y + j), j < 0 ? g[0] : j < 1 ? g[1] : i % 2 ? g[2] : g[3]); } };
    const g = R.gras, m = [g[2], g[2], g[3], g[4], g[4]];
    blad(-9, -5, 14, m); blad(9, -5, 14, m); blad(-13, -3, 9, g); blad(13, -3, 9, g); blad(-9, -9, 6, g); blad(9, -9, 6, g); blad(-1, -9, 3, g);
    for (const [x, y] of [[13, 13], [16, 14], [14, 15]]) { P.rect(x, y, 2, 2, R.tra[3]); P.px(x, y, R.tra[1]); }
  });
}
export function gran() {
  return bild('d/gran', 20, 32, (P) => {
    P.skugga(10, 29, 6, 2, 0.28); P.rect(9, 25, 3, 5, R.tra[3]); P.rect(9, 25, 1, 5, R.tra[2]);
    const g = [0x8cc068, 0x5c9c50, 0x417c44, 0x2e5e3c, 0x204432];
    for (let j = 3; j >= 0; j--) { const w = 3 + j * 2, y0 = 1 + j * 6; for (let y = 0; y < 9; y++) { const b = Math.round(w * (y + 1) / 9); for (let x = -b; x <= b; x++) { const l = -x / (b + 1) * 0.6 + (slump(x, y + j * 9, 4) - 0.5) * 0.7; if (y === 8 && (x + 40) % 3 === 0) continue; P.px(10 + x, y0 + y, y > 6 ? g[3 + (x > 0 ? 1 : 0)] : l > 0.35 ? g[0] : l > 0 ? g[1] : l > -0.4 ? g[2] : g[3]); } } }
  });
}
