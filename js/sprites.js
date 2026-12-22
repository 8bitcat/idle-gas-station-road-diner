// Road Diner – all grafik samlad: varje del ritas i en egen fil och hämtas härifrån.
import { A, bild, finns, R, ramp, VIT, KONT, BRUN, platta } from './konst.js';
export { finns, R, ramp };
export { fordon, fordonSnett, fordonMatt, SNETT } from './fordonbild.js';

export { figur, FIGUR, byst, BYST } from './figurbild.js';
export { diner, dinerDisk, DINER, kiosk, kioskDisk, kassan, KIOSK, verkstad, VERKSTAD, tvattBak, tvattFram, TVATT, lastbilsplan, LAST, pump, PUMP, laddstolpe, LADD, luftstation, LUFT, ofarligOn } from './husbild.js';
export { kaktus, blommor, bank, lykta, LYKTA, skylt66, sten, tumla, palm, gran } from './naturbild.js';

// ================= MARKEN (hela macken, en gång per mack) =================
export function mark(mack, L) {
  return bild(`m/${mack}/${L.W}/${L.H}`, L.W, L.H, (P) => {
    const a = A(), s = mack === 0 ? R.sand : mack === 1 ? [0xd8d0b0, 0xc0b896, 0xa49a7a, 0x7e7660, 0x5a5444] : mack === 2 ? [0xf6e8c0, 0xecd8a4, 0xd8c088, 0xb09a68, 0x80704c] : [0xd0c8c0, 0xb8b0a8, 0xa09890, 0x7e7670, 0x5c5652];
    for (let y = 0; y < L.H; y++) for (let x = 0; x < L.W; x++) { const h = a.hash(x, y, mack + 7); P.px(x, y, h < 0.05 ? s[2] : h > 0.985 ? s[0] : s[1]); }
    for (let i = 0; i < 90; i++) { const x = (a.hash(i, 3, mack) * L.W) | 0, y = (a.hash(i, 9, mack) * L.H) | 0; P.rect(x, y, 2, 1, s[3]); P.px(x + 1, y + 1, s[2]); }
    if (mack === 1 || mack === 2) for (let i = 0; i < 70; i++) { const x = (a.hash(i, 5, 2) * L.W) | 0, y = (a.hash(i, 6, 2) * L.H) | 0; P.rect(x, y, 2, 1, R.gras[2]); P.px(x, y - 1, R.gras[1]); }
    // tomten: packat grus i rutor med mjuka fogar (inga konturer, rutorna sitter ihop)
    const x0 = L.lx, y0 = L.ly, w = L.kols * 16, h = L.rader * 16;
    for (let r = 0; r < L.rader; r++) for (let c = 0; c < L.kols; c++) {
      const v = a.hash(c, r, mack + 3);
      const bas = v < 0.33 ? s[1] : v < 0.66 ? a.mix(s[1], s[2], 0.18) : a.mix(s[1], s[0], 0.16);
      P.rect(x0 + c * 16, y0 + r * 16, 16, 16, bas);
      for (let k = 0; k < 3; k++) P.px(x0 + c * 16 + ((a.hash(c, r, k) * 15) | 0), y0 + r * 16 + ((a.hash(r, c, k) * 15) | 0), s[3]);
    }
    P.rect(x0 - 1, y0 - 1, w + 2, 1, s[3]); P.rect(x0 - 1, y0, 1, h, s[3]); P.rect(x0 + w, y0, 1, h, s[3]);
    horisont(P, mack, L);
    // trottoaren och vägen
    P.rect(0, L.vag - 4, L.W, 4, R.bet[1]); P.rect(0, L.vag - 4, L.W, 1, R.bet[0]); for (let x = 0; x < L.W; x += 10) P.px(x, L.vag - 3, R.bet[2]);
    P.rect(0, L.vag, L.W, L.vagH, R.asf[1]); P.dither(0, L.vag, L.W, L.vagH, R.asf[1], R.asf[2], 0.12);
    P.rect(0, L.vag, L.W, 1, R.asf[3]);
    for (let x = 0; x < L.W; x += 14) P.rect(x, L.vag + (L.vagH >> 1), 8, 1, R.gul[1]);
    P.rect(0, L.vag + L.vagH, L.W, 3, R.bet[2]); P.rect(0, L.vag + L.vagH + 3, L.W, L.H - L.vag - L.vagH - 3, s[2]);
  }, false);
}
// infarten och utfarten: asfalt i trottoaren med en pil
export function infart(ut) {
  return bild(`b/infart/${ut ? 1 : 0}`, 16, 20, (P) => {
    P.rect(0, 0, 16, 20, R.asf[1]); P.dither(0, 0, 16, 20, R.asf[1], R.asf[2], 0.12);
    P.rect(0, 0, 1, 20, R.bet[2]); P.rect(15, 0, 1, 20, R.bet[2]);
    pil(P, 8, 9, ut ? 'n' : 'u');
    P.rect(2, 1, 2, 2, ut ? R.rod[2] : R.gron[2]);
  }, false);
}
function pil(P, x, y, r) {
  const c = R.kram[1];
  if (r === 'u') { P.rect(x, y - 3, 1, 7, c); P.px(x - 1, y - 2, c); P.px(x + 1, y - 2, c); P.px(x - 2, y - 1, c); P.px(x + 2, y - 1, c); }
  else if (r === 'n') { P.rect(x, y - 3, 1, 7, c); P.px(x - 1, y + 2, c); P.px(x + 1, y + 2, c); P.px(x - 2, y + 1, c); P.px(x + 2, y + 1, c); }
  else { P.rect(x - 3, y, 7, 1, c); P.px(x + 2, y - 1, c); P.px(x + 2, y + 1, c); P.px(x + 1, y - 2, c); P.px(x + 1, y + 2, c); }
}
function horisont(P, mack, L) {
  const a = A(), H = L.himmel;
  const himmel = mack === 3 ? [0xf8d8b0, 0xf2c098] : mack === 2 ? [0xc8ecf8, 0xa8e0f4] : mack === 1 ? [0xd8ecf8, 0xb8dcf0] : [0xfce0b0, 0xf8c890];
  for (let y = 0; y < H; y++) P.rect(0, y, L.W, 1, y < H * 0.45 ? himmel[0] : himmel[1]);
  if (mack === 0) {
    P.ellips(170, 8, 6, 6, 0xfff0a0); P.ellips(170, 8, 4, 4, 0xfff8d0);
    for (const [x0, w, h] of [[8, 44, 10], [70, 30, 7], [120, 40, 9]]) { P.rect(x0, H - h, w, h, R.rost[2]); P.rect(x0 + 3, H - h - 2, w - 6, 2, R.rost[2]); P.rect(x0 + 3, H - h - 2, w - 6, 1, R.rost[1]); P.rect(x0, H - 3, w, 3, R.rost[3]); }
  } else if (mack === 1) {
    for (let x = 0; x < L.W; x++) { const h = 6 + Math.abs(((x * 7) % 46) - 23) * 0.6 + a.hash(x, 1, 1) * 2; P.rect(x, H - h, 1, h, 0x8a8278); if (h > 14) P.rect(x, H - h, 1, 3, VIT); }
    for (let i = 0; i < 18; i++) { const x = (i * 13 + 4) % L.W; P.rect(x, H - 5, 3, 5, R.gras[4]); P.px(x + 1, H - 6, R.gras[3]); }
  } else if (mack === 2) {
    P.rect(0, H - 8, L.W, 8, R.vatten[2]); P.rect(0, H - 8, L.W, 1, R.vatten[1]);
    for (let i = 0; i < 20; i++) P.rect((i * 23) % L.W, H - 6 + (i % 3), 3, 1, R.vatten[0]);
    P.rect(150, H - 13, 1, 5, R.tra[3]); P.rect(146, H - 12, 4, 3, VIT); P.ellips(30, 6, 5, 5, 0xfff0a0);
  } else {
    for (let i = 0; i < 14; i++) { const x = i * 16 + (i % 2) * 3, h = 8 + ((i * 7) % 12); P.rect(x, H - h, 12, h, i % 2 ? 0x8c7e88 : 0x9a8c90); for (let y = H - h + 2; y < H - 1; y += 3) for (let k = x + 2; k < x + 11; k += 3) P.px(k, y, 0xfff0a0); }
  }
}

// ================= IKONER (12×12, ritas ×1 som allt annat) =================
export function ikon(namn, st = 12) {
  return bild(`i/${namn}/${st}`, st, st, (P) => IKONER[namn]?.(P, st));
}
const IKONER = {
  mynt: (P) => { P.ellips(6, 6, 5, 5, R.gul[2]); P.ellips(5, 5, 4, 4, R.gul[1]); P.rect(5, 3, 2, 6, R.gul[3]); P.px(4, 3, R.gul[0]); P.px(3, 4, R.gul[0]); },
  gem: (P) => { P.rect(3, 2, 6, 2, 0xa6e4dc); P.rect(2, 4, 8, 2, 0x6cc4bc); P.rect(3, 6, 6, 2, 0x4fa3a0); P.rect(4, 8, 4, 1, 0x367a7a); P.rect(5, 9, 2, 1, 0x367a7a); P.px(3, 2, VIT); P.px(4, 4, VIT); },
  stjarna: (P) => { const c = R.gul; P.rect(5, 1, 2, 3, c[1]); P.rect(1, 4, 10, 2, c[1]); P.rect(3, 6, 6, 2, c[1]); P.rect(2, 8, 3, 2, c[2]); P.rect(7, 8, 3, 2, c[2]); P.px(5, 2, c[0]); P.px(3, 4, c[0]); },
  stjarnaTom: (P) => { const c = R.krom; P.rect(5, 1, 2, 3, c[2]); P.rect(1, 4, 10, 2, c[2]); P.rect(3, 6, 6, 2, c[2]); P.rect(2, 8, 3, 2, c[3]); P.rect(7, 8, 3, 2, c[3]); },
  pump: (P) => { P.rect(2, 2, 6, 9, R.rod[2]); P.rect(2, 2, 6, 1, R.rod[1]); P.rect(3, 4, 4, 3, VIT); P.px(5, 5, KONT); P.rect(8, 4, 2, 1, KONT); P.rect(9, 4, 1, 5, KONT); P.rect(1, 10, 8, 1, R.rod[3]); },
  kassa: (P) => { P.rect(1, 5, 10, 6, R.tur[2]); P.rect(1, 5, 10, 1, R.tur[1]); P.rect(3, 2, 6, 3, R.krom[1]); P.rect(4, 3, 4, 1, 0x86c04a); P.rect(3, 7, 6, 1, R.tur[3]); P.rect(3, 9, 6, 1, R.tur[3]); },
  diner: (P) => { P.ellips(6, 7, 5, 3, R.kram[2]); P.ellips(6, 6, 4, 2, R.tra[1]); P.rect(3, 4, 6, 2, R.tra[0]); P.rect(5, 2, 3, 2, R.gul[0]); P.px(5, 2, VIT); P.rect(1, 9, 10, 1, R.krom[2]); },
  kaffe: (P) => { P.rect(2, 4, 7, 6, VIT); P.rect(9, 5, 2, 3, VIT); P.rect(3, 5, 5, 1, R.tra[3]); P.px(4, 1, R.krom[1]); P.px(5, 2, R.krom[1]); P.px(6, 1, R.krom[1]); P.rect(1, 10, 9, 1, R.krom[2]); },
  burgare: (P) => { P.rect(3, 2, 6, 1, R.tra[1]); P.rect(2, 3, 8, 2, R.tra[1]); P.px(4, 3, R.kram[0]); P.px(7, 3, R.kram[0]); P.px(5, 2, R.tra[0]); P.rect(1, 5, 10, 1, R.gron[1]); P.rect(2, 6, 8, 1, R.gul[1]); P.rect(1, 7, 10, 2, R.tra[3]); P.rect(2, 9, 8, 1, R.tra[1]); P.rect(2, 10, 8, 1, R.tra[2]); },
  paj: (P) => { P.rect(1, 10, 10, 1, R.krom[2]); P.ellips(6, 7, 5, 3, R.tra[2]); P.ellips(6, 6, 5, 3, R.tra[0]); for (const x of [3, 6, 9]) P.rect(x, 4, 1, 5, R.tra[1]); P.rect(2, 6, 8, 1, R.tra[1]); P.px(4, 5, R.rod[2]); P.px(7, 7, R.rod[2]); P.px(5, 4, VIT); },
  shake: (P) => { P.rect(8, 0, 1, 4, R.rod[1]); P.rect(3, 2, 6, 2, VIT); P.px(6, 1, R.rod[2]); P.rect(3, 4, 6, 6, R.rosa[1]); P.rect(3, 4, 1, 6, R.rosa[0]); P.rect(8, 4, 1, 6, R.rosa[2]); P.rect(4, 10, 4, 1, R.rosa[3]); P.rect(3, 11, 6, 1, R.krom[2]); },
  pannkaka: (P) => { P.ellips(6, 8, 5, 2, R.kram[2]); P.rect(2, 5, 8, 2, R.tra[1]); P.rect(2, 3, 8, 2, R.tra[0]); P.rect(5, 1, 3, 2, R.gul[0]); P.rect(3, 7, 2, 2, R.tra[2]); P.px(8, 6, R.tra[3]); },
  kiosk: (P) => { P.rect(3, 2, 6, 9, R.rod[2]); P.rect(3, 2, 6, 1, R.rod[1]); P.rect(4, 5, 4, 3, VIT); P.rect(4, 1, 4, 1, R.krom[2]); P.px(5, 6, R.rod[2]); },
  verkstad: (P) => { P.rect(2, 5, 8, 2, R.krom[2]); P.rect(1, 3, 3, 6, R.krom[2]); P.rect(8, 3, 3, 6, R.krom[2]); P.px(2, 5, R.krom[0]); P.px(9, 5, R.krom[0]); P.rect(2, 5, 8, 1, R.krom[1]); },
  dack: (P) => { P.ellips(6, 6, 5, 5, R.dack[1]); P.ellips(6, 6, 2, 2, R.krom[2]); P.px(6, 6, R.krom[0]); P.px(3, 3, R.dack[0]); },
  ladd: (P) => { const c = R.gul; P.rect(6, 1, 3, 2, c[1]); P.rect(5, 3, 3, 2, c[1]); P.rect(3, 5, 6, 2, c[1]); P.rect(5, 7, 3, 2, c[2]); P.rect(4, 9, 2, 2, c[2]); P.px(6, 1, c[0]); },
  lastbil: (P) => { P.rect(1, 3, 6, 6, R.kram[1]); P.rect(7, 5, 4, 4, R.rod[2]); P.rect(8, 6, 2, 1, R.glas[1]); P.rect(2, 9, 2, 2, R.dack[1]); P.rect(8, 9, 2, 2, R.dack[1]); P.rect(5, 9, 1, 1, R.dack[1]); },
  personal: (P) => { P.rect(4, 1, 4, 4, 0xf8c8a0); P.rect(4, 1, 4, 1, R.rod[2]); P.rect(3, 6, 6, 5, R.bla[2]); P.rect(3, 6, 6, 1, R.bla[1]); P.px(5, 3, KONT); },
  karta: (P) => { P.rect(1, 2, 10, 8, R.kram[1]); P.rect(1, 2, 10, 1, R.kram[0]); P.rect(4, 2, 1, 8, R.kram[3]); P.rect(7, 2, 1, 8, R.kram[3]); P.linje(2, 8, 9, 4, R.rod[2]); P.px(9, 4, R.rod[1]); },
  mal: (P) => { P.rect(2, 1, 1, 10, R.tra[3]); P.rect(3, 1, 7, 5, R.rod[2]); P.rect(3, 1, 7, 1, R.rod[1]); P.rect(5, 3, 3, 1, VIT); },
  gava: (P) => { P.rect(1, 5, 10, 6, R.rod[2]); P.rect(1, 3, 10, 3, R.rod[1]); P.rect(5, 3, 2, 8, R.gul[1]); P.rect(3, 1, 2, 2, R.gul[1]); P.rect(7, 1, 2, 2, R.gul[1]); },
  butik: (P) => { P.rect(2, 3, 8, 7, R.tur[2]); P.rect(2, 3, 8, 1, R.tur[1]); P.rect(4, 1, 1, 3, R.tra[3]); P.rect(7, 1, 1, 3, R.tra[3]); P.rect(4, 1, 4, 1, R.tra[3]); P.rect(4, 6, 4, 2, R.kram[0]); },
  kugge: (P) => { P.ellips(6, 6, 4, 4, R.krom[2]); for (const [x, y] of [[5, 0], [5, 10], [0, 5], [10, 5], [1, 1], [9, 1], [1, 9], [9, 9]]) P.rect(x, y, 2, 2, R.krom[2]); P.ellips(6, 6, 1, 1, R.krom[4]); P.px(4, 3, R.krom[0]); },
  vanner: (P) => { P.rect(1, 3, 4, 4, 0xdc9a62); P.rect(1, 3, 4, 1, 0x52301e); P.rect(0, 7, 6, 4, R.rod[2]); P.rect(7, 2, 4, 4, 0xf8c8a0); P.rect(7, 2, 4, 1, 0xd8a030); P.rect(6, 6, 6, 5, R.tur[2]); },
  flerspel: (P) => { P.rect(1, 4, 10, 6, R.lila[1]); P.rect(1, 4, 10, 1, R.lila[0]); P.rect(3, 6, 1, 3, VIT); P.rect(2, 7, 3, 1, VIT); P.px(8, 6, R.gul[1]); P.px(9, 8, R.rod[1]); },
  las: (P) => { P.rect(3, 1, 6, 1, R.krom[3]); P.rect(3, 1, 1, 5, R.krom[3]); P.rect(8, 1, 1, 5, R.krom[3]); P.rect(2, 5, 8, 6, R.gul[2]); P.rect(2, 5, 8, 1, R.gul[1]); P.rect(5, 7, 2, 2, R.gul[3]); },
  bock: (P) => { const c = R.gron; P.rect(1, 6, 2, 2, c[2]); P.rect(3, 8, 2, 2, c[2]); P.rect(5, 6, 2, 2, c[2]); P.rect(7, 4, 2, 2, c[2]); P.rect(9, 2, 2, 2, c[2]); P.px(9, 2, c[0]); },
  klocka: (P) => { P.ellips(6, 6, 5, 5, R.kram[0]); P.rect(6, 3, 1, 4, KONT); P.rect(6, 6, 3, 1, KONT); P.px(6, 1, R.rod[2]); },
  boost: (P) => { P.rect(4, 2, 4, 6, R.rod[1]); P.rect(5, 1, 2, 1, R.rod[1]); P.rect(5, 4, 2, 2, R.glas[1]); P.rect(3, 6, 1, 3, R.rod[2]); P.rect(8, 6, 1, 3, R.rod[2]); P.rect(5, 8, 2, 3, R.gul[1]); P.px(5, 10, R.gul[0]); },
  notis: (P) => { P.rect(3, 3, 6, 6, R.gul[1]); P.rect(4, 2, 4, 1, R.gul[1]); P.rect(2, 8, 8, 1, R.gul[2]); P.rect(5, 9, 2, 2, R.gul[3]); P.px(4, 3, R.gul[0]); },
  ljud: (P) => { P.rect(1, 4, 3, 4, R.krom[1]); P.rect(4, 3, 2, 6, R.krom[1]); P.rect(6, 2, 1, 8, R.krom[1]); P.px(8, 4, R.krom[2]); P.px(8, 7, R.krom[2]); P.rect(9, 5, 1, 2, R.krom[2]); },
  musik: (P) => { P.rect(7, 1, 1, 7, R.krom[1]); P.rect(8, 1, 3, 1, R.krom[1]); P.ellips(5, 8, 2, 2, R.krom[1]); },
  rok: (P) => { P.ellips(4, 7, 3, 3, R.krom[2]); P.ellips(7, 5, 3, 3, R.krom[1]); P.ellips(6, 3, 2, 2, R.krom[0]); },
  droppe: (P) => { P.rect(4, 4, 4, 6, R.rod[2]); P.rect(5, 2, 2, 2, R.rod[2]); P.rect(3, 6, 6, 3, R.rod[2]); P.px(4, 5, R.rod[0]); P.px(5, 3, R.rod[1]); },
  diesel: (P) => { P.rect(4, 4, 4, 6, R.gron[2]); P.rect(5, 2, 2, 2, R.gron[2]); P.rect(3, 6, 6, 3, R.gron[2]); P.px(4, 5, R.gron[0]); },
  plus: (P) => { P.rect(5, 2, 2, 8, R.gron[1]); P.rect(2, 5, 8, 2, R.gron[1]); P.px(5, 2, R.gron[0]); },
  pil: (P) => { P.rect(5, 1, 2, 7, R.gron[1]); P.rect(3, 3, 6, 2, R.gron[1]); P.rect(4, 2, 4, 1, R.gron[1]); P.rect(3, 9, 6, 2, R.gron[2]); },
  krona: (P) => { P.rect(1, 4, 10, 6, R.gul[1]); P.rect(1, 2, 2, 2, R.gul[1]); P.rect(5, 1, 2, 3, R.gul[1]); P.rect(9, 2, 2, 2, R.gul[1]); P.px(5, 6, R.rod[1]); P.rect(1, 9, 10, 1, R.gul[3]); },
  eld: (P) => { P.rect(3, 4, 6, 7, R.rod[1]); P.rect(4, 2, 3, 2, R.rod[1]); P.rect(7, 1, 1, 3, R.rod[1]); P.rect(4, 6, 4, 5, R.gul[1]); P.rect(5, 8, 2, 3, R.gul[0]); },
  husbil: (P) => { P.rect(1, 3, 10, 6, 0x6cc4bc); P.rect(1, 3, 10, 1, 0xa6e4dc); P.rect(2, 4, 3, 2, R.glas[1]); P.rect(8, 4, 2, 2, R.glas[1]); P.rect(1, 6, 10, 1, VIT); P.rect(2, 9, 2, 2, R.dack[1]); P.rect(8, 9, 2, 2, R.dack[1]); },
  mc: (P) => { P.rect(1, 8, 3, 3, R.dack[1]); P.rect(8, 8, 3, 3, R.dack[1]); P.px(2, 9, R.krom[1]); P.px(9, 9, R.krom[1]); P.rect(3, 6, 6, 2, R.rod[2]); P.rect(3, 6, 6, 1, R.rod[1]); P.rect(8, 3, 1, 4, R.krom[2]); P.rect(4, 3, 3, 3, 0x5a6ea8); P.rect(4, 1, 3, 2, R.gul[1]); },
  buss: (P) => { P.rect(1, 2, 10, 7, R.gul[2]); P.rect(1, 2, 10, 1, R.gul[1]); for (const x of [2, 5]) P.rect(x, 4, 2, 2, R.glas[1]); P.rect(8, 3, 2, 3, R.glas[1]); P.rect(1, 7, 10, 1, KONT); P.rect(2, 9, 2, 2, R.dack[1]); P.rect(8, 9, 2, 2, R.dack[1]); },
  mattruck: (P) => { P.rect(1, 3, 10, 6, R.rosa[1]); P.rect(1, 3, 10, 1, R.rosa[0]); P.rect(2, 5, 5, 3, R.tra[4]); for (let x = 2; x < 7; x++) P.px(x, 4, x % 2 ? VIT : R.rod[1]); P.rect(8, 4, 2, 2, R.glas[1]); P.rect(3, 1, 3, 1, R.tra[1]); P.rect(2, 9, 2, 2, R.dack[1]); P.rect(8, 9, 2, 2, R.dack[1]); },
  veteran: (P) => { P.rect(2, 4, 7, 4, R.rod[3]); P.rect(1, 6, 10, 3, R.rod[3]); P.rect(3, 5, 4, 2, R.glas[1]); P.rect(2, 9, 2, 2, R.dack[1]); P.rect(8, 9, 2, 2, R.dack[1]); P.px(10, 7, R.gul[0]); },
  luft: (P) => { P.ellips(6, 7, 5, 4, R.dack[1]); P.ellips(6, 7, 2, 1, R.krom[2]); P.rect(9, 1, 1, 4, R.bla[2]); P.rect(8, 1, 3, 1, R.bla[1]); P.px(3, 4, R.dack[0]); },
  tvatt: (P) => { P.ellips(4, 5, 3, 3, VIT); P.ellips(8, 4, 3, 3, 0xa8e4f0); P.ellips(6, 8, 3, 2, VIT); P.px(3, 4, 0xfff8ec); P.rect(2, 10, 8, 1, R.bla[2]); },
  dela: (P) => { P.ellips(3, 6, 2, 2, R.tur[2]); P.ellips(9, 3, 2, 2, R.tur[2]); P.ellips(9, 9, 2, 2, R.tur[2]); P.linje(3, 6, 9, 3, R.tur[3]); P.linje(3, 6, 9, 9, R.tur[3]); },
};
// en liten pratbubbla med en ikon i (beställningen eller vad bilen vill)
export function bubbla(namn) {
  return bild(`bub/${namn}`, 18, 19, (P) => {
    P.rect(1, 1, 16, 14, VIT); P.rect(2, 0, 14, 1, VIT); P.rect(2, 15, 14, 1, VIT); P.rect(1, 13, 16, 2, 0xf0e4cc);
    P.rect(7, 16, 4, 1, VIT); P.rect(8, 17, 2, 1, VIT);
    const ik = A().Pix(12, 12); IKONER[namn]?.(ik, 12);
    for (let y = 0; y < 12; y++) for (let x = 0; x < 12; x++) { const c = ik.get(x, y); if (c >= 0) P.px(3 + x, 2 + y, c); }
  });
}
// gnistor och mynt som flyger
export function gnista() { return bild('fx/gnista', 5, 5, (P) => { P.rect(2, 0, 1, 5, R.gul[0]); P.rect(0, 2, 5, 1, R.gul[0]); P.px(2, 2, VIT); }, false); }
export function rokpuff(n) { return bild(`fx/rok/${n}`, 8, 8, (P) => { P.ellips(4, 4, 2 + n, 2 + n, n > 1 ? R.krom[0] : R.krom[1]); }, false); }
