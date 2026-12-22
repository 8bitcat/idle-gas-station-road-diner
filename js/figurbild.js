// Road Diner – folket: stort huvud, tydlig frisyr och kläder, gång i fyra steg med armar som pendlar.
// roll: forare (slumpad stil), pumpis, servitris, mekaniker, dieselkille, forestandare, majken (Rosie), agare, kassor, chauffor
// vy: 'n' ner, 'u' upp, 'h' höger (vänster = spegling) · fötterna står på rad FIGUR.fot, mitten är FIGUR.mx
import { bild, R, ramp, VIT, BRUN } from './konst.js';

const HUD = [[0xffe6cc, 0xf8c8a0, 0xdc9a72], [0xf6c490, 0xdc9a62, 0xb4743e], [0xd09668, 0xae7046, 0x84502e], [0x986848, 0x744832, 0x503020], [0xffeee0, 0xf8d8c8, 0xdeae9e]];
const HAR = [0x6a4028, 0x3a2a30, 0xe0b040, 0xa83c34, 0xb8b0a8, 0x8a5a38];
const TROJA = [0xe0503a, 0x4fa3a0, 0x5a90dc, 0xf6c840, 0x86c04a, 0xa874d0, 0xf08a50, 0xf0e4cc];
const BYXA = [0x3d6cb8, 0x6a4a38, 0x6e6864, 0x35508c];
function rollStil(roll, v) {
  const s = { hud: HUD[v % 5], har: HAR[(v >> 3) % 6], troja: TROJA[(v >> 1) % 8], byxa: BYXA[(v >> 2) % 4], lang: v % 3 === 0, monster: v % 4, skagg: v % 7 === 4, sol: v % 11 === 5 };
  const satt = (o) => Object.assign(s, { monster: 0, skagg: false, sol: false }, o);
  if (roll === 'pumpis') satt({ troja: 0x4a84cc, byxa: 0x35508c, keps: 0xe0503a, lang: true, har: 0x8a5a38, hangsle: true });
  if (roll === 'mekaniker') satt({ troja: 0xf0e4cc, byxa: 0x3d6cb8, keps: 0x3d6cb8, nyckel: true, lang: false, hangsle: true, skagg: true, har: 0x6a4028 });
  if (roll === 'dieselkille') satt({ troja: 0xf08a50, byxa: 0x35508c, keps: 0xf6c840, lang: false, hangsle: true });
  if (roll === 'servitris') satt({ troja: 0xf06aa8, byxa: 0xf06aa8, forkl: true, kanna: true, lang: true, har: 0xe0b040, kjol: true, hatta: true });
  if (roll === 'kassor') satt({ troja: 0x5ea444, byxa: 0x6a4a38, lang: true, har: 0x3a2a30 });
  if (roll === 'forestandare') satt({ troja: 0xf0e4cc, byxa: 0x6a4a38, hat: 0xc98e52, lang: false, slips: true });
  if (roll === 'majken') satt({ hud: HUD[4], har: 0xd8d0cc, troja: 0xa874d0, byxa: 0x7a4ca8, knut: true, glas: true, lang: false, kjol: true, parlor: true });
  if (roll === 'agare') satt({ troja: 0xf0e4cc, byxa: 0x3d6cb8, keps: 0xe0503a, lang: false, hud: HUD[1], hangsle: true });
  if (roll === 'chauffor') satt({ troja: [0xe0503a, 0x3d6cb8, 0x86c04a][v % 3], byxa: 0x35508c, keps: 0xf0e4cc, lang: false, monster: 2, skagg: v % 2 === 0, stor: true });
  return s;
}
export const FIGUR = { w: 14, h: 22, mx: 7, fot: 20 };
export function figur(roll, v, vy, steg = 0) {
  return bild(`p/${roll}/${v}/${vy}/${steg}`, FIGUR.w, FIGUR.h, (P) => rita(P, roll, v, vy, steg));
}
// bara huvud och axlar, för den som sitter eller står bakom en disk
export const BYST = { w: 12, h: 14 };
export function byst(roll, v, vy = 'n') {
  return bild(`by/${roll}/${v}/${vy}`, BYST.w, BYST.h, (P) => { const Q = { ...P, px: (x, y, ...r) => P.px(x - 1, y, ...r), rect: (x, y, ...r) => P.rect(x - 1, y, ...r) }; rita(Q, roll, v, vy, 0); });
}
function rita(P, roll, v, vy, steg) {
  const s = rollStil(roll, v), t = ramp(s.troja), b = ramp(s.byxa), hy = s.hud, ha = ramp(s.har), kv = ramp(s.keps || s.hat || 0xe0503a);
  const gar = steg === 1 || steg === 3, y = gar ? 1 : 0, sv = steg === 1 ? 1 : steg === 3 ? -1 : 0;   // kroppen sänks när benen är isär
  const sko = 0x5a3a2c, skoM = BRUN;
  // ---- benen ----
  if (vy === 'h') {
    const ben = (x, lyft, r) => { P.rect(x, 16, 3, 3 - lyft, r); P.rect(x, 19 - lyft, 4, 1, skoM); P.px(x + 3, 19 - lyft, sko); };
    ben(5 - sv * 2, sv < 0 ? 0 : 0, b[3]); ben(5 + sv * 2, 0, b[2]);
    if (!gar) { P.rect(5, 16, 3, 3, b[2]); P.px(7, 17, b[3]); P.rect(5, 19, 4, 1, skoM); }
  } else {
    const l = steg === 1 ? 1 : 0, h = steg === 3 ? 1 : 0;
    P.rect(4, 16, 3, 3 - l, b[2]); P.rect(7, 16, 3, 3 - h, b[3]); P.px(4, 16, b[1]);
    P.rect(4, 19 - l, 3, 1, sko); P.rect(7, 19 - h, 3, 1, skoM); P.px(6, 17, b[4]); P.px(6, 18 - l, b[4]);
  }
  // ---- kroppen ----
  const k0 = vy === 'h' ? 4 : 3, kw = vy === 'h' ? 6 : 8;
  P.rect(k0, 11 + y, kw, 6, t[2]); P.rect(k0, 11 + y, kw, 1, t[1]); P.rect(k0, 12 + y, 1, 4, t[1]); P.rect(k0 + kw - 1, 12 + y, 1, 5, t[3]); P.rect(k0, 16 + y, kw, 1, t[3]);
  if (s.monster === 1) { P.rect(k0, 13 + y, kw, 1, VIT); }
  if (s.monster === 2) for (let j = 12; j < 17; j++) for (let i = k0; i < k0 + kw; i++) if ((i + j) % 3 === 0) P.px(i, j + y, t[j % 2 ? 3 : 1]);
  if (s.monster === 3 && vy === 'n') { P.rect(6, 11 + y, 2, 6, VIT); P.px(6, 11 + y, hy[1]); P.px(7, 11 + y, hy[1]); }   // öppen skjorta
  if (s.kjol) { P.rect(k0 - (vy === 'h' ? 0 : 0), 15 + y, kw, 2, t[2]); P.rect(k0 - 1, 16 + y, kw + 2, 2, t[3]); P.rect(k0 - 1, 16 + y, kw, 1, t[2]); }
  if (s.hangsle) { P.rect(k0 + 1, 13 + y, kw - 2, 4, b[2]); P.rect(k0 + 1, 13 + y, kw - 2, 1, b[1]); P.px(k0 + 1, 12 + y, b[2]); P.px(k0 + kw - 2, 12 + y, b[2]); P.px(k0 + 1, 11 + y, b[2]); P.px(k0 + kw - 2, 11 + y, b[2]); if (vy === 'n') { P.px(k0 + 1, 13 + y, R.gul[1]); P.px(k0 + kw - 2, 13 + y, R.gul[1]); P.rect(6, 15 + y, 2, 1, b[3]); } }
  if (s.forkl) { if (vy !== 'u') { P.rect(k0 + 2, 12 + y, kw - 4, 5, VIT); P.rect(k0 + 2, 16 + y, kw - 4, 1, 0xe4d4c4); P.px(k0 + 1, 11 + y, VIT); P.px(k0 + kw - 2, 11 + y, VIT); } else { P.rect(5, 14 + y, 4, 1, VIT); P.px(6, 15 + y, VIT); P.px(7, 15 + y, VIT); } }
  if (s.slips && vy === 'n') { P.rect(6, 11 + y, 1, 4, R.rod[2]); P.px(7, 12 + y, R.rod[3]); P.px(7, 11 + y, VIT); }
  if (s.parlor && vy === 'n') for (const x of [5, 7]) { P.px(x, 11 + y, VIT); P.px(x + 1, 11 + y, 0xe4d4c4); }
  // ---- armarna ----
  if (vy === 'h') {
    const ax = 6 - sv; P.rect(ax, 12 + y, 2, 3, t[3]); P.rect(ax, 12 + y, 1, 2, t[2]); P.rect(ax, 15 + y, 2, 1, hy[1]);
    if (s.kanna) { P.rect(ax + 3, 12 + y, 3, 3, R.krom[1]); P.px(ax + 3, 12 + y, R.krom[0]); P.rect(ax + 3, 13 + y, 3, 1, R.tra[4]); P.rect(ax + 2, 14 + y, 2, 1, hy[1]); }
    if (s.nyckel) { P.rect(ax + 2, 12 + y, 1, 4, R.krom[1]); P.px(ax + 3, 12 + y, R.krom[0]); P.px(ax + 1, 11 + y, R.krom[0]); }
  } else {
    P.rect(2, 12 + y, 1, 3 + (sv > 0 ? 1 : 0), t[2]); P.px(2, 11 + y, t[1]); P.rect(11, 12 + y, 1, 3 + (sv < 0 ? 1 : 0), t[3]);
    P.px(2, 15 + y + (sv > 0 ? 1 : 0), hy[0]); P.px(11, 15 + y + (sv < 0 ? 1 : 0), hy[1]);
    if (vy === 'n' && s.kanna) { P.rect(10, 12 + y, 3, 3, R.krom[1]); P.px(10, 12 + y, R.krom[0]); P.rect(10, 13 + y, 3, 1, R.tra[4]); P.px(12, 11 + y, R.krom[2]); }
    if (vy === 'n' && s.nyckel) { P.rect(12, 11 + y, 1, 5, R.krom[1]); P.px(11, 10 + y, R.krom[0]); P.px(13, 10 + y, R.krom[2]); P.px(12, 15 + y, R.krom[3]); }
  }
  // ---- huvudet: 8 brett, rundade hörn ----
  const hx = 3, hy0 = 3 + y;
  const rund = (x, yy, w, h, c) => { P.rect(x + 1, yy, w - 2, h, c); P.rect(x, yy + 1, w, h - 2, c); };
  rund(hx, hy0, 8, 8, hy[1]); P.rect(hx + 1, hy0 + 7, 6, 1, hy[2]); P.rect(hx + 7, hy0 + 3, 1, 4, hy[2]);
  if (vy === 'u') {
    rund(hx, hy0 - 1, 8, 8, ha[2]); P.rect(hx + 1, hy0 - 1, 5, 1, ha[1]); P.rect(hx, hy0, 1, 4, ha[1]); P.rect(hx + 2, hy0, 3, 1, ha[0]); P.rect(hx + 7, hy0 + 1, 1, 5, ha[3]);
    if (s.lang) { P.rect(hx, hy0 + 5, 8, 4, ha[2]); P.rect(hx, hy0 + 8, 8, 1, ha[3]); P.px(hx + 2, hy0 + 6, ha[3]); P.px(hx + 5, hy0 + 7, ha[3]); }
    else P.rect(hx + 1, hy0 + 6, 6, 1, ha[3]);
  } else if (vy === 'n') {
    P.px(hx + 1, hy0 + 5, hy[0]);
    // luggen
    P.rect(hx + 1, hy0 - 1, 6, 1, ha[1]); P.rect(hx, hy0, 8, 2, ha[2]); P.rect(hx + 1, hy0, 3, 1, ha[0]); P.px(hx, hy0 + 2, ha[2]); P.px(hx + 7, hy0 + 2, ha[3]);
    if (v % 2) { P.rect(hx + 1, hy0 + 2, 3, 1, ha[2]); P.px(hx + 7, hy0 + 3, ha[3]); } else P.rect(hx + 5, hy0 + 2, 2, 1, ha[3]);
    // ögonen med glimt, kinder och mun
    for (const x of [hx + 1, hx + 5]) { P.rect(x + (x > 5 ? 0 : 1), hy0 + 4, 1, 2, BRUN); P.px(x + (x > 5 ? 1 : 0), hy0 + 4, hy[0]); }
    P.px(hx + 1, hy0 + 6, 0xf49a90); P.px(hx + 6, hy0 + 6, 0xf08a84);
    P.rect(hx + 3, hy0 + 6, 2, 1, s.skagg ? ha[3] : 0xb05a50);
    if (s.skagg) { P.rect(hx + 1, hy0 + 7, 6, 1, ha[2]); P.px(hx, hy0 + 6, ha[2]); P.px(hx + 7, hy0 + 6, ha[3]); }
    if (s.glas) { P.rect(hx + 1, hy0 + 3, 2, 1, 0xa05070); P.rect(hx + 5, hy0 + 3, 2, 1, 0xa05070); P.px(hx + 3, hy0 + 4, 0xa05070); P.px(hx + 4, hy0 + 4, 0xa05070); }
    if (s.sol) { P.rect(hx + 1, hy0 + 4, 6, 1, 0x2a2030); P.rect(hx + 1, hy0 + 5, 2, 1, 0x2a2030); P.rect(hx + 5, hy0 + 5, 2, 1, 0x2a2030); P.px(hx + 1, hy0 + 4, 0x8c7aa8); P.px(hx + 5, hy0 + 4, 0x8c7aa8); }
    if (s.lang) { P.rect(hx - 1, hy0 + 1, 1, 7, ha[2]); P.rect(hx + 8, hy0 + 1, 1, 7, ha[3]); P.px(hx - 1, hy0 + 2, ha[1]); }
  } else {
    P.rect(hx + 1, hy0 - 1, 6, 1, ha[1]); P.rect(hx, hy0, 7, 2, ha[2]); P.rect(hx + 1, hy0, 3, 1, ha[0]); P.rect(hx, hy0 + 1, 3, 5, ha[2]); P.px(hx, hy0 + 2, ha[1]); P.px(hx + 7, hy0 + 1, ha[3]); P.px(hx + 3, hy0 + 2, ha[3]);
    P.px(hx + 3, hy0 + 4, hy[2]);                                                   // örat
    P.rect(hx + 6, hy0 + 4, 1, 2, BRUN); P.px(hx + 8, hy0 + 5, hy[1]); P.px(hx + 5, hy0 + 6, 0xf49a90); P.rect(hx + 7, hy0 + 3, 1, 4, hy[1]);
    if (s.skagg) { P.rect(hx + 3, hy0 + 7, 4, 1, ha[2]); P.px(hx + 7, hy0 + 6, ha[2]); }
    if (s.glas) { P.rect(hx + 5, hy0 + 3, 3, 1, 0xa05070); P.px(hx + 4, hy0 + 4, 0xa05070); }
    if (s.sol) { P.rect(hx + 5, hy0 + 4, 3, 2, 0x2a2030); P.px(hx + 5, hy0 + 4, 0x8c7aa8); }
    if (s.lang) { P.rect(hx - 1, hy0 + 2, 3, 7, ha[2]); P.rect(hx - 1, hy0 + 8, 3, 1, ha[3]); P.px(hx - 1, hy0 + 3, ha[1]); }
  }
  // ---- det som sitter på huvudet ----
  if (s.knut) { P.rect(hx + (vy === 'h' ? 0 : 2), hy0 - 3, 4, 3, ha[2]); P.rect(hx + (vy === 'h' ? 0 : 2), hy0 - 3, 3, 1, ha[0]); P.px(hx + (vy === 'h' ? 3 : 5), hy0 - 1, ha[3]); }
  if (s.hatta) { P.rect(hx + 2, hy0 - 2, 4, 2, VIT); P.rect(hx + 2, hy0 - 1, 4, 1, 0xf06aa8); }
  if (s.keps) {
    P.rect(hx + 1, hy0 - 2, 6, 1, kv[1]); P.rect(hx, hy0 - 1, 8, 3, kv[2]); P.rect(hx + 1, hy0 - 1, 3, 1, kv[0]); P.rect(hx + 7, hy0 - 1, 1, 3, kv[3]);
    if (vy === 'n') { P.rect(hx + 3, hy0 - 1, 2, 2, VIT); P.rect(hx, hy0 + 2, 8, 1, kv[3]); P.rect(hx + 1, hy0 + 2, 6, 1, kv[2]); }
    else if (vy === 'h') { P.rect(hx + 5, hy0 + 1, 6, 1, kv[2]); P.rect(hx + 6, hy0 + 2, 5, 1, kv[3]); }
    else P.rect(hx + 3, hy0 + 1, 2, 1, ha[2]);
  }
  if (s.hat) {
    P.rect(hx + 1, hy0 - 3, 6, 3, kv[2]); P.rect(hx + 1, hy0 - 3, 5, 1, kv[1]); P.rect(hx + 6, hy0 - 2, 1, 2, kv[3]); P.rect(hx + 1, hy0 - 1, 6, 1, R.rod[3]);
    P.rect(hx - 2, hy0, 12, 1, kv[1]); P.rect(hx - 1, hy0 + 1, 10, 1, kv[3]);
  }
}
