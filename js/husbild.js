// Road Diner – husen och stationerna. Ritade snett uppifrån: taket syns som en yta, väggen under med riktiga material.
// Måtten är fasta (rutnätet, dörrarna och fönstren används av macken), nivåerna syns på huset.
import { bild, R, ramp, VIT, KONT, BRUN, platta, glasruta, tegel, panel, plattak, markis, lov, slump } from './konst.js';

// bokstäver 4×7 till neonskyltarna
const BOK = { D: '###./#..#/#..#/#..#/#..#/#..#/###.', I: '###/.#./.#./.#./.#./.#./###', N: '#..#/##.#/##.#/#.##/#.##/#..#/#..#', E: '####/#.../#.../###./#.../#.../####', R: '###./#..#/#..#/###./#.#./#..#/#..#',
  G: '.###/#.../#.../#.##/#..#/#..#/.###', A: '.##./#..#/#..#/####/#..#/#..#/#..#', S: '.###/#.../#.../.##./...#/...#/###.' };
function neonOrd(P, ord, x, y, r, extra = 3) {
  for (const ch of ord) {
    const rad = BOK[ch].split('/');
    rad.forEach((s, j) => { for (let i = 0; i < s.length; i++) if (s[i] === '#') { P.px(x + i + 1, y + j + 1, r[3]); } });
    rad.forEach((s, j) => { for (let i = 0; i < s.length; i++) if (s[i] === '#') P.px(x + i, y + j, j < 3 ? r[0] : r[1]); });
    x += rad[0].length + extra;
  }
}
function lampor(P, x, y, w, h, tant) { const r = R.gul; for (let i = 1; i < w - 1; i += 3) { P.px(x + i, y, tant ? r[i % 2 ? 0 : 1] : r[3]); P.px(x + i, y + h - 1, tant ? r[i % 2 ? 1 : 0] : r[3]); } }

// ================= DINERN =================
// fonster: [mitten av gästen, överkanten av gästens huvud]; skylt = raderna som lyser på natten
export const DINER = { w: 96, h: 80, skylt: 25, dorrX: 56, bandY: 47, diskY: 58, fonster: [[84, 47], [71, 47], [10, 47], [21, 47], [32, 47], [43, 47]] };
export function diner(niva) {
  const lv = niva >= 15 ? 2 : niva >= 6 ? 1 : 0;
  return bild(`b/diner/${lv}`, DINER.w, DINER.h, (P) => {
    const kr = R.krom, rod = R.rod, kram = R.kram, tur = R.tur;
    P.skugga(49, 75, 47, 4, 0.28);
    // taket: ljus kant, papp med skarvar, fläktar
    P.rect(2, 25, 92, 14, R.asf[1]); P.rect(2, 25, 92, 1, kr[0]); P.rect(2, 26, 92, 1, kr[2]); P.rect(2, 25, 1, 13, kr[1]); P.rect(93, 25, 1, 13, kr[3]);
    for (let x = 14; x < 92; x += 16) P.rect(x, 27, 1, 8, R.asf[2]);
    for (let i = 0; i < 26; i++) P.px(4 + slump(i, 1, 5) * 88, 28 + slump(i, 2, 5) * 6, R.asf[i % 2 ? 0 : 2]);
    platta(P, 74, 26, 13, 8, kr); P.rect(75, 32, 11, 1, kr[4]); P.rect(75, 30, 11, 1, kr[3]); P.ellips(78, 28, 1, 1, kr[4]); P.ellips(83, 28, 1, 1, kr[4]);
    // takfoten i krom med röda ränder
    P.rect(1, 35, 94, 6, kr[1]); P.rect(1, 35, 94, 1, kr[0]); P.rect(1, 37, 94, 2, rod[2]); P.rect(1, 37, 94, 1, rod[1]); P.rect(1, 40, 94, 1, kr[3]);
    for (let x = 4; x < 94; x += 9) P.px(x, 36, VIT);
    // väggen: räfflad kromplåt med röda band och rundade hörn
    P.rect(3, 41, 90, 32, kr[1]); for (let y = 60; y < 72; y += 2) { P.rect(3, y, 90, 1, kr[0]); P.rect(3, y + 1, 90, 1, kr[2]); }
    P.rect(3, 41, 90, 1, kr[3]); P.rect(3, 42, 90, 2, kram[1]);
    P.rect(3, 64, 90, 3, rod[2]); P.rect(3, 64, 90, 1, rod[1]); P.rect(3, 66, 90, 1, rod[3]);
    P.rect(3, 71, 90, 3, R.bet[3]); P.rect(3, 71, 90, 1, R.bet[1]);
    P.rect(3, 41, 1, 32, kr[0]); P.rect(4, 60, 1, 11, VIT); P.rect(91, 41, 2, 32, kr[2]); P.rect(92, 41, 1, 32, kr[3]);
    // fönsterbandet: inredningen syns (kakel, lampor, hylla)
    for (const [x0, x1] of [[4, 49], [63, 92]]) {
      P.rect(x0, 45, x1 - x0, 15, kr[3]); P.rect(x0, 45, x1 - x0, 1, kr[4]);
      P.rect(x0 + 1, 46, x1 - x0 - 2, 13, R.varm[1]); P.rect(x0 + 1, 46, x1 - x0 - 2, 2, R.varm[2]);
      for (let x = x0 + 1; x < x1 - 1; x++) if (((x - x0) >> 1) % 2) P.rect(x, 54, 1, 2, tur[1]); else P.rect(x, 54, 1, 2, VIT);
      for (let x = x0 + 6; x < x1 - 2; x += 11) { P.px(x, 46, kr[4]); P.rect(x - 1, 47, 3, 1, rod[2]); P.px(x, 48, R.varm[0]); }
    }
    // dörren: rundat krom, glas med ljus inne, skylt
    P.rect(49, 43, 14, 30, kr[2]); P.rect(49, 43, 14, 1, kr[0]); P.rect(49, 43, 1, 30, kr[0]); P.rect(62, 43, 1, 30, kr[4]);
    P.rect(51, 45, 10, 26, R.varm[1]); P.rect(51, 45, 10, 2, R.varm[2]); P.rect(51, 64, 10, 7, tur[2]); for (let i = 0; i < 10; i++) for (let j = 0; j < 7; j++) if (((i >> 1) + (j >> 1)) % 2) P.px(51 + i, 64 + j, kram[1]);
    P.rect(47, 72, 18, 2, R.bet[1]); P.rect(47, 72, 18, 1, R.bet[0]); P.rect(46, 74, 20, 1, R.bet[3]);
    // markiserna
    markis(P, 4, 42, 45, 5, R.rod, R.kram); markis(P, 63, 42, 29, 5, R.rod, R.kram);
    // skylten: stor neonskylt med böjd pil och kaffekopp
    const sx = 6, sw = 60, neon = lv >= 2 ? tur : R.rosa;
    for (const x of [14, 56]) { P.rect(x, 20, 2, 7, kr[3]); P.px(x, 20, kr[1]); P.rect(x, 21, 1, 5, kr[1]); }
    P.rect(sx + 1, 3, sw - 2, 19, R.natt[2]); P.rect(sx, 4, sw, 17, R.natt[2]);
    P.rect(sx + 1, 3, sw - 2, 1, kr[0]); P.rect(sx, 4, 1, 17, kr[1]); P.rect(sx + sw - 1, 4, 1, 17, kr[3]); P.rect(sx + 1, 21, sw - 2, 1, kr[3]);
    P.rect(sx + 2, 5, sw - 4, 1, R.natt[3]); lampor(P, sx + 1, 5, sw - 2, 15, lv >= 1);
    neonOrd(P, 'DINER', sx + 10, 9, neon, 4);
    P.rect(sx + 3, 12, 3, 1, neon[1]); P.rect(sx + sw - 7, 12, 3, 1, neon[1]);
    // koppen bredvid skylten med ånga
    P.rect(71, 13, 12, 9, VIT); P.rect(72, 22, 10, 1, kram[2]); P.rect(71, 13, 1, 8, VIT); P.rect(82, 14, 1, 8, kram[2]); P.rect(83, 15, 3, 1, VIT); P.rect(85, 15, 1, 5, kram[1]); P.rect(83, 19, 3, 1, kram[2]);
    P.rect(72, 13, 10, 2, R.tra[4]); P.rect(73, 13, 4, 1, R.tra[2]); P.rect(74, 17, 5, 1, rod[1]); P.rect(75, 18, 3, 1, rod[1]); P.px(76, 19, rod[2]); P.rect(75, 16, 1, 1, rod[1]); P.rect(77, 16, 1, 1, rod[1]);
    P.rect(76, 22, 2, 4, kr[3]);
    for (const [x, y] of [[74, 10], [74, 9], [75, 8], [75, 7], [74, 6], [79, 10], [79, 9], [80, 8], [80, 7], [79, 6]]) P.px(x, y, kram[1]);
    // pynt vid foten
    lov(P, 8, 71, 4, 3, R.gras, 2); P.px(6, 70, R.rosa[1]); P.px(10, 71, R.gul[1]); lov(P, 88, 71, 4, 3, R.gras, 4); P.px(87, 70, R.rosa[1]);
    if (lv >= 1) { P.rect(66, 63, 7, 10, tur[2]); P.rect(66, 63, 7, 1, tur[0]); P.rect(67, 65, 5, 3, R.gul[1]); P.rect(67, 69, 5, 1, rod[1]); P.rect(67, 71, 5, 1, kr[0]); P.rect(72, 64, 1, 9, tur[3]); }   // jukeboxen
    if (lv >= 2) for (const x of [2, 93]) P.rect(x, 42, 1, 30, tur[0]);                                                                                                                                                          // neonrör i hörnen
  });
}
// disken framför gästerna: ritas ovanpå dem så att de sitter bakom fönstret
export function dinerDisk() {
  return bild('b/diner/disk', DINER.w, 7, (P) => {
    for (const [x0, x1] of [[4, 49], [63, 92]]) {
      P.rect(x0, 0, x1 - x0, 2, R.tra[1]); P.rect(x0, 0, x1 - x0, 1, R.tra[0]); P.rect(x0, 2, x1 - x0, 1, R.krom[0]); P.rect(x0, 3, x1 - x0, 1, R.krom[3]);
      for (let x = x0 + 5; x < x1 - 3; x += 11) { P.px(x + 5, 0, R.rod[1]); P.px(x + 6, 0, R.gul[1]); }
    }
  }, false);
}

// ================= KIOSKEN =================
export const KIOSK = { w: 64, h: 64, skylt: 17, dorrX: 40, kassaX: 17, bystY: 32, diskY: 43 };
export function kiosk(nivaKiosk) {
  const lv = nivaKiosk > 0 ? (nivaKiosk >= 10 ? 2 : 1) : 0;
  return bild(`b/kiosk/${lv}`, KIOSK.w, KIOSK.h, (P) => {
    const t = R.tur, kram = R.kram, kr = R.krom, rod = R.rod;
    P.skugga(33, 60, 31, 4, 0.28);
    // taket: turkos plåt
    plattak(P, 1, 15, 62, 12, t); P.rect(1, 15, 1, 11, t[1]); P.rect(62, 16, 1, 11, t[3]);
    platta(P, 50, 14, 8, 6, kr); P.rect(51, 18, 6, 1, kr[4]);
    // väggen: gräddvit panel med tegelsockel
    P.rect(2, 27, 60, 31, kram[1]); for (let y = 30; y < 50; y += 4) P.rect(2, y, 60, 1, kram[2]);
    P.rect(2, 27, 60, 2, kram[3]); P.rect(2, 29, 1, 28, kram[0]); P.rect(60, 29, 2, 28, kram[2]); P.rect(61, 29, 1, 28, kram[3]);
    tegel(P, 2, 50, 60, 8, R.rost, 7); P.rect(2, 50, 60, 1, kram[0]); P.rect(2, 57, 60, 1, R.rost[4]);
    // kassaluckan: hyllor med varor bakom, disk framför
    P.rect(5, 30, 26, 16, kr[2]); P.rect(5, 30, 26, 1, kr[0]); P.rect(30, 30, 1, 16, kr[3]); P.rect(6, 31, 24, 14, R.varm[1]); P.rect(6, 31, 24, 2, R.varm[2]);
    const vara = [rod[1], R.gul[1], R.gron[1], R.bla[1], R.rosa[1], R.tur[1]];
    for (const y of [36, 41]) { P.rect(6, y, 24, 1, R.tra[2]); for (let x = 7; x < 29; x += 2) P.rect(x, y - 2 - (slump(x, y, 2) > 0.5 ? 1 : 0), 1, 2, vara[(slump(x, y, 3) * 6) | 0]); }
    // dörren
    glasruta(P, 34, 31, 13, 26, { karm: R.tur }); P.rect(35, 48, 11, 8, t[2]); P.rect(35, 48, 11, 1, t[1]); P.rect(35, 47, 11, 1, t[3]); P.rect(44, 43, 1, 5, R.gul[1]);
    P.rect(37, 38, 6, 4, rod[2]); P.rect(38, 39, 4, 1, VIT); P.rect(38, 41, 2, 1, VIT);              // öppet-skylten
    P.rect(32, 57, 17, 2, R.bet[1]); P.rect(32, 57, 17, 1, R.bet[0]);
    // utebelysning
    P.rect(48, 31, 2, 3, kr[3]); P.rect(48, 34, 2, 1, R.varm[0]);
    // skyltfönstret med hyllor
    if (lv) {
      glasruta(P, 50, 31, 11, 17, { tyst: true, varm: true });
      for (let j = 0; j < 3; j++) { P.rect(51, 37 + j * 4, 9, 1, R.tra[2]); for (let i = 0; i < 4; i++) P.rect(52 + i * 2, 35 + j * 4, 1, 2, vara[(i * 2 + j) % 6]); }
      // läskkylen
      P.rect(53, 47, 9, 12, rod[2]); P.rect(53, 47, 9, 1, rod[0]); P.rect(53, 47, 1, 12, rod[1]); P.rect(61, 48, 1, 11, rod[3]); P.rect(54, 49, 6, 7, R.glas[1]); for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) P.rect(54 + i * 2, 50 + j * 3, 1, 2, vara[(i + j * 2) % 6]); P.rect(54, 57, 6, 1, rod[3]);
    } else { P.rect(52, 33, 7, 9, R.kram[0]); P.rect(53, 34, 5, 4, R.gul[1]); P.rect(53, 40, 5, 1, kr[2]); P.rect(53, 52, 3, 6, R.gron[2]); P.rect(53, 52, 3, 1, R.gron[1]); }
    if (lv >= 2) { P.rect(3, 47, 11, 12, R.bla[1]); P.rect(3, 47, 11, 2, VIT); P.rect(3, 47, 1, 12, R.bla[0]); P.rect(13, 48, 1, 11, R.bla[2]); P.rect(5, 51, 7, 4, VIT); P.rect(6, 52, 5, 1, R.bla[2]); P.rect(6, 53, 3, 1, R.bla[2]); P.rect(4, 57, 9, 1, R.bla[3]); }   // isboxen
    else { P.rect(5, 52, 4, 7, kr[2]); P.rect(5, 52, 4, 1, kr[0]); P.rect(8, 53, 1, 6, kr[3]); P.rect(6, 54, 1, 3, kr[3]); }   // soptunnan
    // skylten GAS med droppe
    P.rect(12, 1, 38, 15, rod[2]); P.rect(12, 1, 38, 1, rod[0]); P.rect(12, 2, 1, 13, rod[1]); P.rect(49, 2, 1, 14, rod[3]); P.rect(12, 15, 38, 1, rod[3]);
    P.rect(14, 3, 34, 11, kram[0]); P.rect(14, 3, 34, 1, kram[2]);
    P.rect(18, 7, 4, 4, rod[2]); P.rect(17, 8, 6, 2, rod[2]); P.rect(19, 5, 2, 7, rod[2]); P.px(20, 4, rod[2]); P.px(18, 8, rod[0]); P.px(19, 7, rod[0]);
    neonOrd(P, 'GAS', 28, 5, [rod[2], rod[2], rod[2], kram[2]], 2);
    if (lv >= 2) lampor(P, 12, 1, 38, 15, true);
  });
}
export function kioskDisk() {
  return bild('b/kiosk/disk', 28, 8, (P) => {
    P.rect(0, 1, 28, 3, R.tra[1]); P.rect(0, 1, 28, 1, R.tra[0]); P.rect(0, 3, 28, 1, R.tra[3]);
    P.rect(19, 0, 1, 1, R.krom[4]);
    for (let x = 2; x < 26; x++) P.rect(x, 4, 1, 3, ((x >> 1) % 2) ? R.tur[1] : R.kram[0]); P.rect(2, 4, 24, 1, R.tra[4]); P.rect(2, 7, 24, 1, R.tur[3]);
  }, false);
}
export function kassan() { return bild('b/kassan', 8, 8, (P) => { P.rect(1, 3, 6, 4, R.krom[2]); P.rect(1, 3, 6, 1, R.krom[0]); P.rect(2, 1, 4, 2, R.tur[3]); P.px(3, 1, R.gron[0]); P.px(2, 5, VIT); P.px(4, 5, VIT); }); }

// ================= VERKSTADEN =================
export const VERKSTAD = { w: 48, h: 64 };
export function verkstad(oppen) {
  return bild(`b/verkstad/${oppen ? 1 : 0}`, 48, 64, (P) => {
    const kr = R.krom, r = R.rost, t = R.tur;
    P.skugga(25, 60, 23, 3, 0.26);
    plattak(P, 1, 14, 46, 14, r); P.rect(1, 14, 1, 13, r[1]); P.rect(46, 15, 1, 13, r[3]);
    for (const [x, y] of [[8, 18], [30, 21], [40, 17]]) P.rect(x, y, 3, 2, r[1]);
    platta(P, 38, 9, 6, 9, kr); P.rect(38, 8, 6, 2, kr[3]); P.rect(39, 8, 4, 1, kr[4]);      // skorstenen
    tegel(P, 2, 28, 44, 32, R.sten, 3); P.rect(2, 28, 44, 2, R.sten[4]); P.rect(45, 30, 1, 30, R.sten[3]);
    P.rect(2, 57, 44, 3, R.bet[3]); P.rect(2, 57, 44, 1, R.bet[1]);
    // porten
    P.rect(11, 32, 26, 28, kr[3]); P.rect(11, 32, 26, 1, kr[1]); P.rect(11, 32, 1, 28, kr[1]);
    if (!oppen) for (let y = 34; y < 60; y += 4) { P.rect(13, y, 22, 3, t[1]); P.rect(13, y, 22, 1, t[0]); P.rect(13, y + 3, 22, 1, t[3]); if (y === 42) for (let x = 15; x < 33; x += 6) { P.rect(x, y, 4, 3, R.glas[1]); P.px(x, y, R.glas[0]); } }
    else {
      P.rect(13, 34, 22, 26, 0x4a3e44); P.rect(13, 34, 22, 3, t[2]); P.rect(13, 36, 22, 1, t[3]);
      P.rect(15, 40, 18, 12, 0x6a5a58); for (const [x, c] of [[17, R.rod[1]], [20, kr[1]], [23, kr[1]], [26, R.gul[1]], [29, kr[1]]]) P.rect(x, 41, 1, 4, c);
      P.rect(15, 46, 18, 1, R.tra[1]); P.rect(16, 48, 7, 4, R.rod[2]); P.rect(16, 48, 7, 1, R.rod[1]); P.rect(17, 50, 5, 1, R.rod[3]); P.rect(13, 54, 22, 6, 0x5e5250); P.rect(17, 55, 1, 5, R.gul[1]); P.rect(30, 55, 1, 5, R.gul[1]);
      P.rect(23, 37, 2, 1, kr[2]); P.rect(22, 38, 4, 1, R.varm[0]);
    }
    for (let x = 11; x < 37; x++) P.rect(x, 31, 1, 2, ((x + 40) >> 1) % 2 ? R.gul[1] : KONT);
    // däckhögen, oljefatet
    for (let j = 0; j < 4; j++) { P.rect(38, 56 - j * 3, 8, 3, R.dack[2]); P.rect(39, 56 - j * 3, 6, 1, R.dack[0]); P.rect(38, 57 - j * 3, 8, 1, R.dack[1]); }
    P.rect(3, 49, 7, 11, R.bla[2]); P.rect(3, 49, 7, 1, R.bla[0]); P.rect(3, 49, 1, 11, R.bla[1]); P.rect(9, 50, 1, 10, R.bla[3]); P.rect(3, 53, 7, 1, R.bla[3]); P.rect(3, 56, 7, 1, R.bla[3]); P.px(5, 51, R.gul[1]);
    P.rect(4, 33, 5, 6, VIT); P.rect(5, 34, 3, 1, R.rod[1]); P.rect(5, 36, 3, 1, kr[2]); P.rect(5, 37, 2, 1, kr[2]);
    // skylten med skiftnyckeln
    P.rect(8, 1, 28, 15, t[3]); P.rect(8, 1, 28, 1, t[0]); P.rect(8, 1, 1, 15, t[1]); P.rect(35, 2, 1, 14, t[4]); P.rect(10, 3, 24, 11, R.kram[0]); P.rect(10, 3, 24, 1, R.kram[2]);
    P.rect(16, 8, 12, 2, kr[2]); P.rect(16, 8, 12, 1, kr[1]); for (const [x, s] of [[13, 0], [27, 1]]) { P.rect(x, 6, 4, 2, kr[2]); P.rect(x, 10, 4, 1, kr[3]); P.rect(x + (s ? 0 : 2), 7, 2, 4, kr[2]); P.px(x, 6, kr[0]); P.px(x + (s ? 0 : 3), 8, kr[1]); }
  });
}

// ================= BILTVÄTTEN =================
export const TVATT = { w: 40, h: 56, dx: 4 };
export function tvattBak() {
  return bild('b/tvatt/bak', 40, 56, (P) => {
    const t = R.bla, kr = R.krom;
    P.skugga(20, 52, 19, 3, 0.24);
    P.rect(4, 22, 32, 31, 0x5a6a86); P.rect(4, 22, 32, 4, 0x46526e);
    for (let y = 27; y < 52; y += 4) for (let x = 5 + ((y >> 2) % 2) * 3; x < 35; x += 6) { P.rect(x, y, 5, 3, 0x6c7e9c); P.rect(x, y, 5, 1, 0x8296b4); }
    P.rect(10, 48, 20, 5, 0x4a546c); for (let x = 11; x < 30; x += 3) P.rect(x, 49, 1, 4, 0x363e54);     // brunnen i golvet
    for (const [x, y] of [[13, 47], [18, 46], [25, 47], [22, 49]]) { P.ellips(x, y, 1, 1, VIT); }
    // taket uppifrån
    plattak(P, 1, 11, 38, 13, t); P.rect(1, 11, 1, 12, t[1]); P.rect(38, 12, 1, 12, t[3]);
  });
}
export function tvattFram(steg, igang) {
  return bild(`b/tvatt/fram/${steg}/${igang ? 1 : 0}`, 40, 56, (P) => {
    const kr = R.krom, t = R.bla;
    // borstarna: höga rullar som snurrar
    const s = igang ? steg : 0;
    for (const x of [6, 28]) for (let y = 26; y < 50; y++) for (let i = 0; i < 6; i++) { const m = (y + i * 2 + s * 2) % 6; P.px(x + i, y, i === 0 || i === 5 ? (m < 3 ? R.rod[2] : R.rod[3]) : m < 2 ? R.rod[0] : m < 4 ? R.rod[1] : R.rod[2]); }
    // pelarna och skylten med bubblor
    for (const x of [1, 34]) { P.rect(x, 22, 5, 31, t[2]); P.rect(x, 22, 1, 31, t[0]); P.rect(x + 1, 22, 1, 31, t[1]); P.rect(x + 4, 22, 1, 31, t[3]); for (let y = 42; y < 52; y++) P.rect(x, y, 5, 1, ((y >> 1) % 2) ? R.gul[1] : KONT); }
    P.rect(1, 53, 5, 1, t[4]); P.rect(34, 53, 5, 1, t[4]);
    P.rect(0, 20, 40, 6, VIT); P.rect(0, 20, 40, 1, VIT); P.rect(0, 25, 40, 1, R.kram[3]); for (let x = 2; x < 39; x += 4) P.rect(x, 22, 2, 2, t[1]);
    P.rect(9, 1, 22, 17, t[2]); P.rect(9, 1, 22, 1, t[0]); P.rect(9, 1, 1, 17, t[1]); P.rect(30, 2, 1, 16, t[3]); P.rect(9, 17, 22, 1, t[3]); P.rect(13, 18, 2, 3, kr[3]); P.rect(25, 18, 2, 3, kr[3]);
    // en skummig bil på skylten
    P.rect(13, 10, 14, 4, R.gul[1]); P.rect(16, 7, 8, 3, R.gul[1]); P.rect(17, 8, 3, 2, R.glas[1]); P.rect(21, 8, 2, 2, R.glas[1]); P.rect(13, 13, 14, 1, R.gul[3]); P.rect(14, 14, 3, 2, KONT); P.rect(23, 14, 3, 2, KONT);
    for (const [x, y, q] of [[13, 7, 2], [26, 6, 2], [20, 4, 1], [16, 4, 1], [27, 10, 1]]) { P.ellips(x, y, q, q, VIT); P.px(x + q - 1, y + q - 1, R.bla[0]); }
    if (igang) {   // skum och droppar
      for (let i = 0; i < 9; i++) { const x = 7 + ((i * 11 + steg * 5) % 26), y = 28 + ((i * 7 + steg * 6) % 20); P.px(x, y, i % 2 ? VIT : R.glas[1]); if (i % 3 === 0) P.ellips(x, y, 1, 1, VIT); }
      P.rect(19, 26, 2, 1, R.gron[0]);
    } else P.rect(19, 26, 2, 1, R.rod[1]);
  });
}

// ================= STATIONERNA =================
export const LAST = { w: 64, h: 32 };
export function lastbilsplan() {
  return bild('b/lastbil', 64, 32, (P) => {
    const a = R.asf;
    P.rect(0, 0, 64, 32, a[2]); for (let y = 0; y < 32; y++) for (let x = 0; x < 64; x++) { const h = slump(x, y, 21); if (h > 0.94) P.px(x, y, a[1]); else if (h < 0.05) P.px(x, y, a[3]); }
    P.rect(1, 1, 62, 1, VIT); P.rect(1, 30, 62, 1, R.kram[2]); P.rect(1, 1, 1, 30, VIT);
    for (let x = 6; x < 58; x += 8) { P.rect(x, 15, 5, 1, R.gul[1]); P.px(x, 15, R.gul[0]); }
    // ett stort P i vägfärg och oljefläckar
    P.rect(6, 5, 2, 8, R.kram[1]); P.rect(8, 5, 4, 1, R.kram[1]); P.rect(11, 6, 1, 3, R.kram[1]); P.rect(8, 9, 4, 1, R.kram[1]);
    P.ellips(34, 23, 4, 2, a[3]); P.ellips(36, 22, 2, 1, a[4]); P.ellips(46, 8, 3, 1, a[3]);
    P.linje(20, 3, 24, 9, a[4]); P.linje(24, 9, 23, 13, a[4]);
    // stoppklackar
    for (const y of [4, 20]) { P.rect(58, y, 3, 8, R.gul[1]); P.rect(58, y, 3, 1, R.gul[0]); P.rect(60, y, 1, 8, R.gul[3]); P.rect(58, y + 3, 3, 2, KONT); P.rect(58, y + 8, 4, 1, a[4]); }
  }, false);
}
// pumpen: rostig på låg nivå, blank från nivå 5, krom från nivå 15, guld med Roadtrip-paketet
export const PUMP = { w: 14, h: 28 };
export function pump(slag, niva, guld, pagar = 0) {
  const lv = guld && slag === 'bensin' ? 3 : niva >= 15 ? 2 : niva >= 5 ? 1 : 0;
  return bild(`b/pump/${slag}/${lv}/${pagar}`, PUMP.w, PUMP.h, (P) => {
    const c = lv === 3 ? R.gul : slag === 'diesel' ? R.gron : R.rod, kr = R.krom, d = lv ? 0 : 1;
    P.skugga(7, 25, 6, 2, 0.28);
    // sockeln
    P.rect(1, 23, 11, 3, lv >= 2 ? kr[2] : R.bet[2]); P.rect(1, 23, 11, 1, lv >= 2 ? kr[0] : R.bet[0]);
    // lampan överst: en glob
    P.rect(4, 1, 5, 6, pagar ? R.varm[0] : R.kram[0]); P.rect(3, 2, 7, 4, pagar ? R.varm[0] : R.kram[0]); P.rect(9, 3, 1, 3, pagar ? R.varm[2] : R.kram[2]); P.rect(4, 6, 5, 1, kr[2]);
    if (slag === 'diesel') { P.rect(5, 2, 1, 4, c[2]); P.rect(6, 2, 1, 1, c[2]); P.rect(6, 5, 1, 1, c[2]); P.rect(7, 3, 1, 2, c[2]); } else { P.rect(6, 2, 1, 1, c[2]); P.rect(5, 3, 3, 2, c[2]); P.px(6, 5, c[2]); P.px(5, 3, c[0]); }
    // skåpet
    P.rect(2, 7, 9, 16, c[2 + d * 0]); P.rect(2, 7, 9, 1, c[0 + d]); P.rect(2, 8, 1, 15, c[1]); P.rect(10, 8, 1, 15, c[3]);
    if (lv >= 2) { P.rect(2, 7, 9, 1, kr[0]); P.rect(2, 17, 9, 1, kr[0]); P.rect(2, 22, 9, 1, kr[2]); }
    // mätarfönstret med siffror eller visare
    P.rect(3, 9, 7, 6, R.krom[lv ? 0 : 1]); P.rect(4, 10, 5, 4, pagar ? 0x2c4430 : VIT); if (pagar) { P.px(4 + (pagar % 2), 11, R.gron[0]); P.rect(6, 11, 2, 1, R.gron[0]); P.rect(5, 13, 3, 1, R.gron[1]); } else { P.px(6, 13, KONT); P.px(7, 12, R.rod[2]); P.px(8, 11, R.rod[2]); P.px(4, 11, kr[2]); P.px(5, 10, kr[2]); }
    P.rect(4, 18, 5, 3, c[1]); P.rect(4, 20, 5, 1, c[3]); P.px(5, 19, VIT); P.px(7, 19, VIT);
    // slangen och pistolen på sidan
    P.rect(11, 9, 2, 4, kr[3]); P.px(11, 9, kr[1]); P.px(12, 13, KONT); P.rect(12, 13, 1, 7, KONT); P.px(11, 20, KONT); P.px(11, 21, KONT); P.px(12, 15, R.dack[0]);
    if (lv === 0) { for (const [x, y, k] of [[3, 21, 2], [4, 22, 3], [8, 16, 1], [9, 21, 2], [9, 17, 2], [2, 15, 2], [6, 22, 2]]) P.px(x, y, R.rost[k]); }
    if (lv === 3) { P.px(3, 8, VIT); P.px(4, 16, VIT); }
  });
}
export const LADD = { w: 12, h: 28 };
export function laddstolpe(aktiv) {
  return bild(`b/ladd/${aktiv ? 1 : 0}`, LADD.w, LADD.h, (P) => {
    const t = R.tur, kr = R.krom;
    P.skugga(6, 25, 5, 2, 0.28); P.rect(1, 23, 9, 3, R.bet[2]); P.rect(1, 23, 9, 1, R.bet[0]);
    P.rect(2, 3, 7, 20, VIT); P.rect(2, 3, 1, 20, VIT); P.rect(8, 4, 1, 19, R.kram[3]); P.rect(3, 2, 5, 1, VIT);
    P.rect(2, 16, 7, 7, t[2]); P.rect(2, 16, 7, 1, t[0]); P.rect(8, 17, 1, 6, t[3]);
    P.rect(3, 5, 5, 5, 0x24343c); if (aktiv) { P.rect(4, 8, 3, 1, R.gron[0]); P.rect(4, 7, 2, 1, R.gron[1]); P.px(4, 6, R.gron[1]); } else P.rect(4, 7, 3, 1, t[1]);
    P.px(6, 11, R.gul[1]); P.rect(5, 12, 2, 1, R.gul[1]); P.rect(4, 13, 3, 1, R.gul[1]); P.px(5, 14, R.gul[2]); P.px(4, 15, R.gul[2]);
    P.rect(2, 1, 7, 1, aktiv ? R.gron[1] : t[1]);
    P.rect(9, 12, 2, 3, kr[4]); P.rect(10, 15, 1, 6, KONT); P.px(9, 21, KONT);
  });
}
export const LUFT = { w: 13, h: 27 };
export function luftstation(igang) {
  return bild(`b/luft/${igang ? 1 : 0}`, LUFT.w, LUFT.h, (P) => {
    const b = R.bla, kr = R.krom;
    P.skugga(6, 24, 6, 2, 0.28); P.rect(1, 22, 10, 3, R.bet[2]); P.rect(1, 22, 10, 1, R.bet[0]);
    // skylten överst med ett däck
    P.rect(2, 1, 8, 7, VIT); P.rect(2, 7, 8, 1, R.kram[2]); P.ellips(6, 4, 2, 2, R.dack[2]); P.px(6, 4, kr[0]); P.px(5, 3, R.dack[0]);
    P.rect(2, 8, 8, 14, b[2]); P.rect(2, 8, 8, 1, b[0]); P.rect(2, 9, 1, 13, b[1]); P.rect(9, 9, 1, 13, b[3]);
    P.rect(4, 10, 4, 4, VIT); P.rect(3, 11, 6, 2, VIT); P.px(5, 12, KONT); P.px(igang ? 7 : 4, igang ? 11 : 11, R.rod[1]);
    P.rect(4, 16, 4, 3, b[3]); P.rect(4, 16, 4, 1, b[4]); P.px(5, 17, R.gul[1]);
    // röd slang i en ring
    P.rect(10, 10, 2, 1, R.rod[2]); P.rect(11, 11, 1, 7, R.rod[1]); P.rect(10, 18, 1, 1, R.rod[2]); P.px(10, 12, kr[1]); P.rect(10, 13, 1, 2, kr[2]);
  });
}
// ön under pumpen: upphöjd betong med gula kanter
export function ofarligOn(w) {
  return bild(`b/o/${w}`, w, 8, (P) => {
    P.rect(1, 0, w - 2, 7, R.bet[1]); P.rect(0, 1, w, 5, R.bet[1]); P.rect(1, 0, w - 2, 1, R.bet[0]); P.rect(0, 5, w, 1, R.bet[2]); P.rect(1, 6, w - 2, 1, R.bet[3]);
    for (let x = 1; x < w - 1; x += 4) P.rect(x, 5, 2, 1, R.gul[1]);
  });
}
void ramp; void BRUN; void panel;
