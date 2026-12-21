// Road Diner – all grafik, ritad i kod med Drömgårdens kit (window.ARK): platta ytor, ljus uppifrån vänster,
// 1 bildpunkt sel-out-kontur, varma toner och markskugga. Varje bild byggs en gång och sparas.
const A = () => window.ARK;
const lager = new Map();
function bild(nyckel, w, h, rita, kontur = true) {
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
const VIT = 0xfff8ec, KONT = 0x2a1c1e, BRUN = 0x3a2420;
export const R = {
  sand: [0xf6e2b8, 0xe8c890, 0xd0a46a, 0xa87a4a, 0x7a5434],
  rost: [0xf0a878, 0xd07a4a, 0xa8582e, 0x7a3c22, 0x4e2616],
  tur: [0xa6e4dc, 0x6cc4bc, 0x4fa3a0, 0x367a7a, 0x245252],
  krom: [0xf4eee4, 0xcfc6ba, 0xa39a90, 0x776e68, 0x4c4442],
  asf: [0x8e8078, 0x766a64, 0x625854, 0x4c4442, 0x3a3434],
  bet: [0xe4dccc, 0xccc2b0, 0xb0a694, 0x8c8272],
  rod: [0xff9a84, 0xe8604c, 0xc8403a, 0x962a30, 0x64202a],
  kram: [0xfff8ec, 0xf8ead0, 0xecd6ae, 0xd4b484, 0xa8865a],
  rosa: [0xffd0e8, 0xff9ac8, 0xf06aa8, 0xb84480],
  gul: [0xfff0a0, 0xf6d050, 0xe8aa38, 0xb87a26],
  gron: [0xc8e88a, 0x8ccc5c, 0x5ea444, 0x3e7a36, 0x2a5428],
  glas: [0xd8f4f8, 0xa8e4f0, 0x6cc4e4, 0x3e8ab4],
  dack: [0x6a6260, 0x4a4240, 0x302828],
  tra: [0xe8b878, 0xc98e52, 0xa46a3a, 0x7c4a2a, 0x56321e],
  sten: [0xd8d0c0, 0xb0a898, 0x8a8278, 0x645e58, 0x443e3c],
  gras: [0xa8d65a, 0x86c04a, 0x67a63e, 0x4c8a36, 0x386c2e],
  vatten: [0xa8e4f0, 0x6cc4e4, 0x3e9ad0, 0x2a70b0, 0x1e4c84],
  lila: [0xe0b8f0, 0xa874d0, 0x7a4ca8, 0x52307c],
  bla: [0xb8d8ff, 0x7ab0ec, 0x4a84cc, 0x2e5c9c, 0x1e3c6c],
};
// en ramp ur en färg: [ljus, ljus-mellan, bas, skugga, mörk]
export function ramp(c) {
  const a = A();
  return [a.mix(c, VIT, 0.45), a.mix(c, VIT, 0.2), c, a.mix(a.mul(c, 0.72), BRUN, 0.22), a.mix(a.mul(c, 0.5), KONT, 0.3)];
}
// ruta med ljus överkant/vänsterkant och skugga nere/höger
function platta(P, x, y, w, h, r) {
  P.rect(x, y, w, h, r[2]);
  P.rect(x, y, w, 1, r[1]); P.rect(x, y, 1, h, r[1]);
  P.rect(x, y + h - 1, w, 1, r[3]); P.rect(x + w - 1, y, 1, h, r[3]);
  P.px(x, y, r[0]);
}

// ================= FORDON =================
// tre vyer: 'h' åt höger (sidan; vänster = spegling), 'n' ner mot kameran (fronten), 'u' uppåt (bakdelen)
// typ: bil, mc, husbil, pickup, jeep, surf, taxi, elbil, lastbil, veteran
const MAT = (typ, farg) => {
  if (typ === 'taxi') return 0xf6d050;
  if (typ === 'husbil') return farg === 0xe0503a ? 0x6cc4bc : 0x8cd4cc;
  if (typ === 'surf') return 0xf08a50;
  if (typ === 'buss') return 0xe8aa38;     // skolbussgul
  if (typ === 'mattruck') return [0xff9ac8, 0x6cc4bc, 0xf6d050][farg % 3 | 0] || 0xff9ac8;
  if (typ === 'elbil') return 0xf0e4cc;
  if (typ === 'lastbil') return farg;
  if (typ === 'veteran') return [0x962a30, 0x2e5c9c, 0x3e7a36, 0xe8aa38][farg % 4 | 0] || 0x962a30;
  return farg;
};
function hjul(P, cx, cy, ram = 0) {
  P.rect(cx - 2, cy - 2, 5, 5, R.dack[1]); P.rect(cx - 1, cy - 3, 3, 7, R.dack[1]); P.rect(cx - 3, cy - 1, 7, 3, R.dack[1]);
  P.px(cx - 2, cy - 2, R.dack[0]); P.rect(cx - 1, cy - 1, 3, 3, R.krom[2]); P.px(cx - 1, cy - 1, R.krom[0]);
  P.px(cx + (ram ? 1 : -1), cy + (ram ? 1 : 0), R.krom[3]);
}
export function fordon(typ, farg, vy, ram = 0) {
  return bild(`f/${typ}/${farg}/${vy}/${ram}`, ...fordonMatt(typ, vy), (P) => {
    const c = ramp(MAT(typ, farg));
    if (vy === 'h') sida(P, typ, c, ram); else if (vy === 'n') fram(P, typ, c, ram); else bak(P, typ, c, ram);
  });
}
// snett, mitt i en sväng (rapporten a2): en gemensam kaross i bilens egna färger, nosen ner till höger (ner) eller upp
// till höger (!ner). Spegla vågrätt för vänster. a = längs bilen, b = tvärs; ljuset uppifrån vänster.
export const SNETT = [24, 22];
export function fordonSnett(typ, farg, ner, ram = 0) {
  const [W, H] = SNETT;
  return bild(`fs/${typ}/${farg}/${ner ? 1 : 0}/${ram}`, W, H, (P) => {
    const c = ramp(MAT(typ, farg)), glas = R.glas, lang = typ === 'husbil' || typ === 'buss' || typ === 'mattruck' ? 17 : 15;
    const pt = (a, b) => { const x = (a + b) / 2, y = (a - b) / 2; return [Math.round(11.5 + x), Math.round(10.5 + (ner ? y : -y))]; };
    // hjulen först (karossen täcker det mesta av dem); de två på den nedre sidan syns
    for (const a of [-lang + 5, lang - 5]) for (const b of [-8, 8]) { const [x, y] = pt(a, b); P.rect(x - 1, y - 1, 3, 3, R.dack[1]); P.px(x, y, R.krom[2 + ram]); }
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const dx = x - 11.5, dy = (ner ? 1 : -1) * (y - 10.5), a = dx + dy, b = dx - dy;
      if (Math.abs(a) > lang || Math.abs(b) > 7) continue;
      let col = c[2];
      if (b > 4.5) col = ner ? c[1] : c[3]; else if (b < -4.5) col = ner ? c[3] : c[1];
      if (Math.abs(b) <= 4.5) {
        if (a > 3 && a <= 6) col = glas[ner ? 1 : 2];                 // vindrutan
        else if (a >= -6 && a <= 3) col = c[1];                     // taket
        else if (a >= -9 && a < -6) col = glas[ner ? 2 : 1];        // bakrutan
        else if (a > 6 && Math.abs(b) <= 1.5) col = c[1];           // en ljus rand på motorhuven
      }
      if (typ === 'husbil' && a < 3 && Math.abs(b) <= 6) col = a >= -6 && Math.abs(b) <= 4.5 ? 0xf0e4cc : 0xd8c8a8;
      P.px(x, y, col);
    }
    for (const b of [-5, 5]) { P.px(...pt(lang - 1, b), 0xfff8ec); P.px(...pt(-lang + 1, b), R.rod[1]); }   // lyktor fram och bak
  });
}
export function fordonMatt(typ, vy) {
  const stor = typ === 'husbil' || typ === 'buss' || typ === 'mattruck';
  if (vy === 'h') return typ === 'lastbil' ? [50, 24] : typ === 'mc' ? [18, 16] : stor ? [34, 22] : typ === 'surf' ? [30, 20] : [28, 16];
  return typ === 'lastbil' ? [20, 34] : typ === 'mc' ? [8, 18] : stor ? [18, 30] : [16, 24];
}
function sida(P, typ, c, ram) {
  const [w, h] = fordonMatt(typ, 'h');
  const y0 = h - 16, glas = R.glas, b = ram ? 1 : 0;   // b: karossen guppar en bildpunkt
  if (typ === 'mc') {
    hjul(P, 4, h - 4, ram); hjul(P, 14, h - 4, ram);
    P.rect(5, h - 8 - b, 9, 3, c[2]); P.rect(5, h - 8 - b, 9, 1, c[1]); P.rect(11, h - 9 - b, 4, 2, c[1]);   // tank och sadel
    P.rect(4, h - 9 - b, 5, 1, R.dack[1]);
    P.rect(14, h - 11 - b, 1, 4, R.krom[2]); P.px(15, h - 11 - b, R.krom[0]); P.px(16, h - 8 - b, R.gul[0]);
    // föraren
    P.rect(6, h - 13 - b, 4, 5, 0x5a6ea8); P.rect(7, h - 16 - b, 4, 3, c[2]); P.rect(7, h - 16 - b, 4, 1, c[0]);
    P.rect(10, h - 12 - b, 3, 1, 0x5a6ea8); P.rect(6, h - 8 - b, 2, 3, 0x3e4468);
    return;
  }
  if (typ === 'lastbil') {
    // släpet
    platta(P, 1, 2 + b, 32, 15, ramp(0xf0e4cc)); P.rect(2, 7 + b, 30, 2, c[2]); P.rect(2, 9 + b, 30, 1, c[3]);
    P.rect(3, 4 + b, 2, 1, R.kram[0]);
    // hytten
    platta(P, 34, 5 + b, 13, 12, c); P.rect(41, 7 + b, 5, 4, glas[1]); P.px(41, 7 + b, glas[0]); P.rect(36, 7 + b, 4, 6, c[1]);
    P.rect(47, 13 + b, 2, 3, R.krom[1]); P.px(48, 12 + b, R.gul[0]); P.rect(36, 3 + b, 1, 2, R.krom[2]); P.px(36, 2 + b, R.krom[3]);
    P.rect(1, 17 + b, 47, 2, R.dack[2]);
    for (const x of [6, 12, 26, 38, 44]) hjul(P, x, h - 4, ram);
    return;
  }
  if (typ === 'husbil') {
    platta(P, 1, 1 + b, 31, 15, c); P.rect(2, 9 + b, 29, 2, 0xfff8ec); P.rect(2, 11 + b, 29, 1, c[3]);
    P.rect(5, 4 + b, 7, 4, glas[1]); P.px(5, 4 + b, glas[0]); P.rect(15, 4 + b, 5, 4, glas[1]);
    P.rect(26, 3 + b, 5, 6, glas[1]); P.px(26, 3 + b, glas[0]); P.rect(21, 4 + b, 3, 11, c[3]); P.px(23, 9 + b, R.krom[0]);
    P.rect(4, 0 + b, 10, 1, R.krom[2]);
    P.px(32, 12 + b, R.gul[0]); P.px(1, 12 + b, R.rod[1]);
    P.rect(1, 16 + b, 31, 1, R.dack[2]);
    hjul(P, 7, h - 4, ram); hjul(P, 26, h - 4, ram);
    return;
  }
  if (typ === 'buss') {   // skolbussen (rapporten s7): gul, svarta ränder, en rad fönster och stoppskylten
    platta(P, 1, 1 + b, 31, 15, c); P.rect(2, 10 + b, 29, 1, KONT); P.rect(2, 12 + b, 29, 1, KONT);
    for (const x of [3, 8, 13, 18]) { P.rect(x, 4 + b, 4, 4, glas[1]); P.px(x, 4 + b, glas[0]); }
    P.rect(26, 3 + b, 5, 6, glas[1]); P.px(26, 3 + b, glas[0]); P.rect(23, 4 + b, 2, 10, c[3]);
    P.rect(22, 6 + b, 1, 3, R.rod[2]); P.px(21, 7 + b, R.rod[2]);
    P.rect(4, 0 + b, 18, 1, c[1]); P.px(32, 12 + b, R.gul[0]); P.px(1, 12 + b, R.rod[1]);
    P.rect(1, 16 + b, 31, 1, KONT);
    hjul(P, 7, h - 4, ram); hjul(P, 26, h - 4, ram);
    return;
  }
  if (typ === 'mattruck') {   // matbilen: luckan med randig markis, disken och en burgare på taket
    platta(P, 1, 3 + b, 31, 13, c);
    P.rect(6, 6 + b, 13, 5, R.tra[4]); P.rect(6, 10 + b, 13, 1, R.krom[1]); P.px(9, 8 + b, R.gul[1]); P.px(14, 8 + b, R.rod[1]);
    for (let x = 5; x < 20; x++) P.rect(x, 4 + b, 1, 2, (x >> 1) % 2 ? VIT : R.rod[1]);
    P.rect(26, 5 + b, 5, 5, glas[1]); P.px(26, 5 + b, glas[0]); P.rect(23, 5 + b, 2, 10, c[3]);
    P.rect(10, 0 + b, 6, 1, R.tra[1]); P.rect(9, 1 + b, 8, 1, R.gron[1]); P.rect(9, 2 + b, 8, 1, R.tra[3]);
    P.px(32, 12 + b, R.gul[0]); P.px(1, 12 + b, R.rod[1]); P.rect(1, 16 + b, 31, 1, R.dack[2]);
    hjul(P, 7, h - 4, ram); hjul(P, 26, h - 4, ram);
    return;
  }
  if (typ === 'surf') {
    platta(P, 1, 3 + b, 27, 12, c); P.rect(2, 9 + b, 25, 1, VIT); P.rect(4, 5 + b, 6, 3, glas[1]); P.rect(13, 5 + b, 5, 3, glas[1]); P.rect(21, 5 + b, 5, 3, glas[1]); P.px(21, 5 + b, glas[0]);
    P.rect(3, 1 + b, 24, 2, 0x6cc4e4); P.rect(3, 1 + b, 24, 1, 0xa8e4f0); P.px(26, 2 + b, 0xf6d050);   // surfbrädan
    P.px(28, 11 + b, R.gul[0]); P.rect(1, 15 + b, 27, 1, R.dack[2]);
    hjul(P, 6, h - 4, ram); hjul(P, 22, h - 4, ram);
    return;
  }
  // personbilarna: bil, taxi, elbil, pickup, jeep, veteran
  const k = y0 + 5 + b;    // karossens överkant
  if (typ === 'veteran') {
    platta(P, 2, k, 24, 6, c); P.rect(1, k + 3, 6, 4, c[2]); P.rect(21, k + 3, 6, 4, c[2]); P.rect(1, k + 3, 6, 1, c[1]); P.rect(21, k + 3, 6, 1, c[1]);
    platta(P, 8, k - 5, 10, 6, c); P.rect(10, k - 4, 3, 3, glas[1]); P.rect(14, k - 4, 3, 3, glas[1]); P.px(10, k - 4, glas[0]);
    P.rect(2, k + 3, 24, 1, R.krom[1]); P.px(26, k + 1, R.gul[0]); P.rect(0, k + 5, 3, 1, R.krom[2]); P.rect(25, k + 5, 3, 1, R.krom[2]);
  } else if (typ === 'pickup') {
    platta(P, 1, k, 26, 6, c); platta(P, 14, k - 5, 9, 6, c);
    P.rect(16, k - 4, 6, 3, glas[1]); P.px(16, k - 4, glas[0]); P.rect(2, k - 1, 11, 1, c[3]); P.rect(3, k + 1, 9, 2, c[3]);   // flaket
    P.rect(4, k - 2, 4, 2, R.tra[2]); P.px(4, k - 2, R.tra[1]);   // låda på flaket
  } else if (typ === 'jeep') {
    platta(P, 2, k, 23, 6, c); P.rect(9, k - 6, 1, 6, R.dack[1]); P.rect(18, k - 6, 1, 6, R.dack[1]); P.rect(9, k - 6, 10, 1, R.dack[1]);
    P.rect(11, k - 4, 6, 3, glas[1]); P.rect(0, k + 1, 3, 4, R.dack[1]); P.px(1, k + 2, R.krom[2]);   // reservhjulet
  } else {
    platta(P, 1, k, 26, 6, c);
    P.rect(7, k - 5, 13, 5, c[2]); P.rect(8, k - 6, 11, 1, c[1]); P.rect(7, k - 5, 1, 1, c[1]);
    P.rect(9, k - 4, 4, 4, glas[1]); P.rect(14, k - 4, 5, 4, glas[1]); P.px(9, k - 4, glas[0]); P.px(14, k - 4, glas[0]); P.px(20, k - 1, glas[2]);
    if (typ === 'taxi') { P.rect(11, k - 8, 5, 2, VIT); P.px(12, k - 7, R.rod[2]); P.px(14, k - 7, R.rod[2]); for (let x = 2; x < 26; x += 2) P.px(x, k + 3, KONT); }
    if (typ === 'elbil') { P.px(12, k + 2, 0x6cc4bc); P.px(13, k + 3, 0x6cc4bc); P.px(14, k + 2, 0x6cc4bc); P.rect(2, k + 4, 24, 1, 0x6cc4bc); }
  }
  P.px(27, k + 1, R.gul[0]); P.px(1, k + 1, R.rod[1]); P.rect(1, k + 5, 26, 1, R.krom[2]);
  hjul(P, 6, h - 4, ram); hjul(P, 21, h - 4, ram);
}
// framifrån (bilen kör nedåt): taket uppifrån och fronten under
function fram(P, typ, c, ram) {
  const [w, h] = fordonMatt(typ, 'n'), glas = R.glas;
  if (typ === 'mc') {
    P.rect(3, 4, 2, 13, R.dack[1]); P.rect(2, 6, 4, 6, c[2]); P.rect(2, 6, 4, 1, c[1]);
    P.rect(1, 2, 6, 3, 0x5a6ea8); P.rect(2, 0, 4, 3, c[2]); P.rect(2, 0, 4, 1, c[0]); P.px(3, 13, R.gul[0]); P.px(4, 13, R.gul[0]);
    P.rect(0, 5, 8, 1, R.krom[2]);
    return;
  }
  const s = typ === 'lastbil' ? 3 : typ === 'husbil' || typ === 'buss' || typ === 'mattruck' ? 2 : 0;
  // hjulen syns i hörnen
  P.rect(0, h - 8, 2, 5, R.dack[1]); P.rect(w - 2, h - 8, 2, 5, R.dack[1]); P.rect(0, 5, 2, 4, R.dack[1]); P.rect(w - 2, 5, 2, 4, R.dack[1]);
  platta(P, 1, 1, w - 2, h - 2, c);
  if (typ === 'lastbil') {
    platta(P, 1, 1, w - 2, 18, ramp(0xf0e4cc)); P.rect(2, 9, w - 4, 2, c[2]);
    P.rect(3, 21, w - 6, 4, glas[1]); P.px(3, 21, glas[0]); P.rect(3, 27, w - 6, 3, R.krom[2]); for (let x = 4; x < w - 4; x += 2) P.px(x, 28, R.krom[4]);
    P.px(2, 30, R.gul[0]); P.px(w - 3, 30, R.gul[0]);
    return;
  }
  const tak0 = 4 + s, takH = Math.round(h * 0.36);
  P.rect(3, tak0, w - 6, takH, c[1]); P.rect(3, tak0, w - 6, 1, c[0]);
  if (typ === 'husbil') { P.rect(4, tak0 + 2, 4, 3, R.krom[1]); P.rect(9, tak0 + 1, w - 13, 1, c[3]); }
  if (typ === 'surf') { P.rect(5, 1, 6, h - 6, 0x6cc4e4); P.rect(5, 1, 6, 1, 0xa8e4f0); }
  if (typ === 'buss') { P.rect(2, 1, w - 4, 1, KONT); for (let y = tak0 + 2; y < tak0 + takH; y += 3) P.rect(4, y, w - 8, 1, c[2]); }
  if (typ === 'mattruck') { P.rect(5, tak0 + 1, w - 10, 4, R.tra[1]); P.rect(5, tak0 + 2, w - 10, 1, R.gron[1]); for (let y = 2; y < tak0; y++) P.px(1, y, y % 2 ? VIT : R.rod[1]); }
  if (typ === 'taxi') { P.rect(5, tak0 + 3, w - 10, 2, VIT); P.px(7, tak0 + 3, R.rod[2]); }
  if (typ === 'pickup') { P.rect(3, 2, w - 6, 6, c[3]); P.rect(5, 3, 4, 3, R.tra[2]); }
  const vy = tak0 + takH;
  P.rect(3, vy, w - 6, 4, glas[1]); P.rect(3, vy, w - 6, 1, glas[0]); P.px(w - 5, vy + 2, glas[2]);   // vindrutan
  P.rect(2, h - 6, w - 4, 2, c[3]); P.rect(4, h - 6, w - 8, 1, R.krom[3]);                     // grillen
  P.rect(2, h - 7, 2, 2, R.gul[0]); P.rect(w - 4, h - 7, 2, 2, R.gul[0]);
  P.rect(1, h - 3, w - 2, 1, R.krom[2]);
  if (ram) P.px(w >> 1, h - 4, R.krom[0]);
}
function bak(P, typ, c, ram) {
  const [w, h] = fordonMatt(typ, 'u'), glas = R.glas;
  if (typ === 'mc') {
    P.rect(3, 4, 2, 13, R.dack[1]); P.rect(2, 3, 4, 7, 0x5a6ea8); P.rect(2, 0, 4, 4, c[2]); P.rect(2, 0, 4, 1, c[0]);
    P.px(3, 12, R.rod[1]); P.px(4, 12, R.rod[1]); P.rect(0, 6, 8, 1, R.krom[2]);
    return;
  }
  P.rect(0, 3, 2, 5, R.dack[1]); P.rect(w - 2, 3, 2, 5, R.dack[1]); P.rect(0, h - 8, 2, 4, R.dack[1]); P.rect(w - 2, h - 8, 2, 4, R.dack[1]);
  platta(P, 1, 1, w - 2, h - 2, c);
  if (typ === 'lastbil') {
    P.rect(3, 3, w - 6, 4, glas[2]); platta(P, 1, 9, w - 2, h - 10, ramp(0xf0e4cc)); P.rect(2, 20, w - 4, 2, c[2]);
    P.rect(2, h - 4, 3, 2, R.rod[1]); P.rect(w - 5, h - 4, 3, 2, R.rod[1]); P.rect(w / 2 - 3, h - 4, 6, 2, VIT);
    return;
  }
  P.rect(3, 3, w - 6, 3, glas[2]); P.rect(3, 3, w - 6, 1, glas[1]);   // vindrutan bortifrån
  const tak0 = 7, takH = Math.round(h * 0.34);
  P.rect(3, tak0, w - 6, takH, c[1]); P.rect(3, tak0, w - 6, 1, c[0]);
  if (typ === 'surf') { P.rect(5, 2, 6, h - 6, 0x6cc4e4); P.rect(5, 2, 6, 1, 0xa8e4f0); }
  if (typ === 'buss') { for (let y = tak0 + 2; y < tak0 + takH; y += 3) P.rect(4, y, w - 8, 1, c[2]); P.rect(2, h - 4, w - 4, 1, KONT); }
  if (typ === 'mattruck') { P.rect(5, tak0 + 1, w - 10, 4, R.tra[1]); P.rect(5, tak0 + 2, w - 10, 1, R.gron[1]); }
  if (typ === 'husbil') { P.rect(4, tak0 + 2, 4, 3, R.krom[1]); P.rect(w - 6, h - 12, 3, 6, R.dack[1]); P.px(w - 5, h - 10, R.krom[2]); }
  if (typ === 'pickup') { P.rect(3, tak0 + takH, w - 6, 5, c[3]); P.rect(5, tak0 + takH + 1, 4, 3, R.tra[2]); }
  const by = tak0 + takH + (typ === 'pickup' ? 5 : 0);
  P.rect(3, by, w - 6, 3, glas[1]); P.px(3, by, glas[0]);
  P.rect(2, h - 6, 2, 2, R.rod[1]); P.rect(w - 4, h - 6, 2, 2, R.rod[1]); P.rect(w / 2 - 2, h - 5, 4, 2, VIT);
  P.rect(1, h - 3, w - 2, 1, R.krom[2]);
  if (ram) P.px(2, h - 6, R.rod[0]);
}

// ================= FOLK =================
// roll: forare (slumpad stil), pumpis, servitris, mekaniker, dieselkille, forestandare, majken, agare, kassor, chauffor
// vy: 'n' ner, 'u' upp, 'h' höger (vänster = spegling) · steg 0–3 gångcykel
const HUD = [[0xffe0c0, 0xf4c098, 0xd8986e], [0xf0b880, 0xd8945c, 0xb0703c], [0xc88a5c, 0xa86a40, 0x804c2c], [0x8c5a3c, 0x6c4028, 0x4c2c1c], [0xffe8d8, 0xf6d2c0, 0xdaa898]];
const HAR = [0x52301e, 0x2a1c1e, 0xd8a030, 0x8c2636, 0xb0a898, 0x74482c];
const TROJA = [0xe0503a, 0x4fa3a0, 0x5a90dc, 0xf6d050, 0x86c04a, 0xa874d0, 0xf08a50, 0xf0e4cc];
function rollStil(roll, v) {
  const s = { hud: HUD[v % 5], har: HAR[(v >> 3) % 6], troja: TROJA[(v >> 1) % 8], byxa: [0x3d6cb8, 0x52301e, 0x645e58, 0x2e5c9c][(v >> 2) % 4], keps: null, hat: null, forkl: null, kanna: false, nyckel: false, knut: false, glas: false, lang: (v % 3) === 0 };
  if (roll === 'pumpis') Object.assign(s, { troja: 0x4a84cc, byxa: 0x2e5c9c, keps: 0xe0503a, lang: true });
  if (roll === 'mekaniker') Object.assign(s, { troja: 0x3d6cb8, byxa: 0x3d6cb8, keps: 0x3d6cb8, nyckel: true, lang: false });
  if (roll === 'dieselkille') Object.assign(s, { troja: 0xf08a50, byxa: 0x2e5c9c, keps: 0xf6d050, lang: false });
  if (roll === 'servitris') Object.assign(s, { troja: 0xf06aa8, byxa: 0xf06aa8, forkl: 0xfff8ec, kanna: true, lang: true, har: 0xd8a030 });
  if (roll === 'kassor') Object.assign(s, { troja: 0x5ea444, byxa: 0x52301e, lang: true });
  if (roll === 'forestandare') Object.assign(s, { troja: 0xf0e4cc, byxa: 0x52301e, hat: 0xc98e52, lang: false });
  if (roll === 'majken') Object.assign(s, { hud: HUD[4], har: 0xd8d0c0, troja: 0xa874d0, byxa: 0x7a4ca8, knut: true, glas: true, lang: true });
  if (roll === 'agare') Object.assign(s, { troja: 0xf0e4cc, byxa: 0x3d6cb8, keps: 0xe0503a, lang: false, hud: HUD[1] });
  if (roll === 'chauffor') Object.assign(s, { troja: [0xe0503a, 0x3d6cb8, 0x86c04a][v % 3], byxa: 0x2e5c9c, keps: 0xf0e4cc, lang: false });
  return s;
}
export const FIGUR = { w: 10, h: 16 };
export function figur(roll, v, vy, steg = 0) {
  return bild(`p/${roll}/${v}/${vy}/${steg}`, 10, 16, (P) => {
    const s = rollStil(roll, v), t = ramp(s.troja), b = ramp(s.byxa), hy = s.hud, ha = ramp(s.har);
    const ben = [[0, 0], [1, -1], [0, 0], [-1, 1]][steg];   // benens fram/bak
    const gupp = steg === 1 || steg === 3 ? 1 : 0;
    const y = gupp ? 1 : 0;
    // benen och skorna
    if (vy === 'h') {
      P.rect(3 + ben[0], 11, 2, 4, b[2]); P.rect(5 + ben[1], 11, 2, 4, b[3]);
      P.rect(3 + ben[0], 14, 3, 1, BRUN); P.rect(5 + ben[1], 14, 3, 1, 0x52301e);
    } else {
      P.rect(3, 11 - (steg === 1 ? 1 : 0), 2, 4, b[2]); P.rect(5, 11 - (steg === 3 ? 1 : 0), 2, 4, b[3]);
      P.rect(3, 14 - (steg === 1 ? 1 : 0), 2, 1, BRUN); P.rect(5, 14 - (steg === 3 ? 1 : 0), 2, 1, BRUN);
    }
    // kroppen
    P.rect(2, 6 + y, 6, 6, t[2]); P.rect(2, 6 + y, 6, 1, t[1]); P.rect(7, 7 + y, 1, 5, t[3]);
    if (s.forkl) { P.rect(3, 8 + y, 4, 4, s.forkl); P.px(3, 8 + y, 0xf0e4cc); }
    if (roll === 'mekaniker' || roll === 'pumpis') { P.rect(3, 9 + y, 4, 1, b[3]); P.px(3, 7 + y, VIT); }   // overall-bröstlappen
    if (vy !== 'u') { P.rect(1, 7 + y, 1, 4, t[2]); P.rect(8, 7 + y, 1, 4, t[3]); P.px(1, 11 + y, hy[1]); P.px(8, 11 + y, hy[1]); }
    else { P.rect(1, 7 + y, 1, 4, t[2]); P.rect(8, 7 + y, 1, 4, t[3]); }
    if (s.kanna && vy !== 'u') { P.rect(8, 9 + y, 2, 3, R.krom[1]); P.px(9, 9 + y, R.krom[0]); P.px(8, 12 + y, R.tra[3]); }
    if (s.nyckel && vy !== 'u') { P.rect(9, 8 + y, 1, 4, R.krom[1]); P.px(9, 8 + y, R.krom[0]); }
    // huvudet
    P.rect(2, 1 + y, 6, 5, hy[1]); P.rect(2, 1 + y, 6, 1, hy[0]); P.rect(7, 2 + y, 1, 4, hy[2]);
    if (vy === 'u') { P.rect(2, 0 + y, 6, 5, ha[2]); P.rect(2, 0 + y, 6, 1, ha[1]); if (s.lang) P.rect(2, 5 + y, 6, 2, ha[3]); }
    else {
      P.rect(2, 0 + y, 6, 2, ha[2]); P.rect(2, 0 + y, 6, 1, ha[1]);
      if (vy === 'n') {
        P.px(2, 2 + y, ha[2]); P.px(7, 2 + y, ha[2]);
        P.px(3, 3 + y, BRUN); P.px(6, 3 + y, BRUN); P.px(3, 2 + y, s.glas ? 0xb0a898 : hy[1]);   // ögon
        P.px(2, 4 + y, 0xf0a0a0); P.px(7, 4 + y, 0xf0a0a0);                                          // kinder
        if (s.glas) { P.px(4, 3 + y, 0xb0a898); P.px(5, 3 + y, 0xb0a898); }
        if (s.lang) { P.rect(1, 1 + y, 1, 5, ha[3]); P.rect(8, 1 + y, 1, 5, ha[3]); }
      } else {
        P.rect(2, 1 + y, 2, 4, ha[2]); P.px(6, 3 + y, BRUN); P.px(7, 4 + y, 0xf0a0a0);
        if (s.lang) P.rect(2, 2 + y, 2, 5, ha[3]);
      }
    }
    if (s.knut) { P.rect(4, -1 + y + 1, 3, 2, ha[1]); }
    if (s.keps) { const k = ramp(s.keps); P.rect(2, 0 + y, 6, 2, k[2]); P.rect(2, 0 + y, 6, 1, k[1]); if (vy === 'n') P.rect(2, 2 + y, 6, 1, k[3]); else if (vy === 'h') P.rect(7, 1 + y, 3, 1, k[3]); }
    if (s.hat) { const k = ramp(s.hat); P.rect(1, 1 + y, 8, 1, k[3]); P.rect(3, -1 + y + 1, 4, 2, k[2]); P.px(3, 0 + y, k[1]); }
  });
}

// ================= BYGGNADER =================
export const DINER = { w: 96, h: 70, fonster: [[18, 43], [32, 43], [58, 43], [72, 43], [46, 43], [84, 43]] };
export function diner(niva) {
  const lv = niva >= 15 ? 2 : niva >= 6 ? 1 : 0;
  return bild(`b/diner/${lv}`, DINER.w, DINER.h, (P) => {
    const kram = R.kram, rod = R.rod, kr = R.krom;
    P.skugga(48, 66, 46, 4, 0.26);
    // väggen
    P.rect(4, 30, 88, 34, kram[1]); P.rect(4, 30, 88, 1, kram[0]); P.rect(4, 30, 1, 34, kram[0]); P.rect(91, 30, 1, 34, kram[3]);
    P.rect(88, 32, 4, 32, kram[2]);                                           // rundade hörnet
    P.rect(4, 58, 88, 6, rod[2]); P.rect(4, 58, 88, 1, rod[1]); P.rect(4, 63, 88, 1, rod[3]);   // röda sockeln
    for (let x = 6; x < 90; x += 4) P.px(x, 60, rod[3]);
    P.rect(4, 35, 88, 2, rod[2]); P.rect(4, 37, 88, 1, kr[1]);                // röd rand + krom
    // fönstren (platserna där gästerna sitter)
    for (const [fx] of DINER.fonster.slice(0, 6)) {
      if (fx === 46) continue;
      P.rect(fx - 6, 41, 13, 13, kr[2]); P.rect(fx - 5, 42, 11, 11, R.glas[2]); P.rect(fx - 5, 42, 11, 4, R.glas[1]); P.px(fx - 5, 42, R.glas[0]);
      P.rect(fx - 5, 50, 11, 3, 0xf2e0b8); P.rect(fx - 5, 50, 11, 1, 0xd8c8ac);   // bordet i fönstret
      P.rect(fx - 6, 54, 13, 1, kr[3]);
    }
    // dörren i mitten
    P.rect(40, 40, 13, 18, kr[2]); P.rect(41, 41, 11, 17, R.glas[2]); P.rect(41, 41, 11, 5, R.glas[1]); P.rect(46, 41, 1, 17, kr[2]);
    P.px(44, 50, kr[0]); P.px(48, 50, kr[0]); P.rect(39, 58, 15, 1, kr[1]);
    // markis över fönstren
    for (const [x0, x1] of [[9, 39], [54, 90]]) for (let x = x0; x < x1; x++) { const r = ((x - x0) >> 1) % 2 === 0; P.rect(x, 38, 1, 3, r ? rod[1] : kram[0]); P.px(x, 41, r ? rod[3] : kram[3]); }
    // taket uppifrån
    P.rect(2, 22, 92, 8, R.asf[2]); P.rect(2, 22, 92, 1, R.asf[1]); P.rect(2, 29, 92, 1, kr[2]); P.rect(2, 28, 92, 1, kr[0]);
    P.rect(70, 24, 8, 4, kr[2]); P.rect(70, 24, 8, 1, kr[0]); P.rect(80, 24, 5, 4, kr[3]);   // fläktar
    // neonskylten på taket
    const sx = 10, sy = 2, sw = 56, sh = 18;
    P.rect(sx + 6, sy + sh, 2, 4, kr[3]); P.rect(sx + sw - 8, sy + sh, 2, 4, kr[3]);
    P.rect(sx, sy, sw, sh, 0x3a2a3e); P.rect(sx, sy, sw, 1, 0x5e4a62); P.rect(sx, sy + sh - 1, sw, 1, 0x22182a);
    for (let x = sx + 2; x < sx + sw - 1; x += 3) { P.px(x, sy + 1, lv >= 1 ? R.gul[0] : R.gul[2]); P.px(x, sy + sh - 2, lv >= 1 ? R.gul[0] : R.gul[2]); }
    neonOrd(P, 'DINER', sx + 6, sy + 5, lv >= 2 ? 0x6cc4bc : 0xff9ac8, lv >= 2 ? 0xa6e4dc : 0xffd0e8);
    // kaffekoppen
    P.rect(70, 8, 10, 8, VIT); P.rect(70, 8, 10, 1, 0xfff0e0); P.rect(80, 10, 2, 4, VIT); P.rect(71, 9, 8, 2, R.tra[3]);
    P.px(73, 5, 0xd8c8ac); P.px(74, 4, 0xd8c8ac); P.px(76, 5, 0xd8c8ac); P.px(77, 4, 0xd8c8ac);
    if (lv >= 1) { P.rect(84, 44, 4, 10, 0x6cc4bc); P.px(84, 44, 0xa6e4dc); }           // jukeboxen vid hörnet
  });
}
// neonbokstäver 4×7 (fylls med två toner: glöd och kärna)
const NEON = { D: '###./#..#/#..#/#..#/#..#/#..#/###.', I: '###/.#./.#./.#./.#./.#./###', N: '#..#/##.#/##.#/#.##/#.##/#..#/#..#', E: '####/#.../#.../###./#.../#.../####', R: '###./#..#/#..#/###./#.#./#..#/#..#' };
function neonOrd(P, ord, x, y, glod, karna) {
  for (const ch of ord) {
    const rad = NEON[ch].split('/');
    rad.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] === '#') { P.px(x + i, y + j, karna); P.px(x + i + 1, y + j + 1, glod); } });
    x += rad[0].length + 3;
  }
}
export const KIOSK = { w: 64, h: 56, dorr: [42, 52], disk: [18, 34] };
export function kiosk(nivaKiosk) {
  const lv = nivaKiosk > 0 ? (nivaKiosk >= 10 ? 2 : 1) : 0;
  return bild(`b/kiosk/${lv}`, KIOSK.w, KIOSK.h, (P) => {
    const t = R.tur, kram = R.kram, kr = R.krom;
    P.skugga(32, 52, 31, 4, 0.26);
    P.rect(2, 22, 60, 30, kram[1]); P.rect(2, 22, 60, 1, kram[0]); P.rect(2, 22, 1, 30, kram[0]); P.rect(61, 22, 1, 30, kram[3]);
    P.rect(2, 46, 60, 6, t[2]); P.rect(2, 46, 60, 1, t[1]); P.rect(2, 51, 60, 1, t[3]);
    // kassafönstret med disken
    P.rect(8, 27, 22, 16, kr[2]); P.rect(9, 28, 20, 14, R.glas[2]); P.rect(9, 28, 20, 4, R.glas[1]); P.px(9, 28, R.glas[0]);
    P.rect(8, 38, 22, 3, R.tra[2]); P.rect(8, 38, 22, 1, R.tra[1]);
    P.rect(24, 34, 4, 4, kr[1]); P.px(25, 35, 0x86c04a);                       // kassaapparaten
    // dörren
    P.rect(36, 30, 12, 16, kr[2]); P.rect(37, 31, 10, 15, R.glas[2]); P.rect(37, 31, 10, 4, R.glas[1]); P.px(45, 39, kr[0]);
    // hyllorna (kiosken)
    if (lv) {
      P.rect(51, 27, 9, 16, kr[2]); P.rect(52, 28, 7, 14, R.glas[2]);
      for (let j = 0; j < 3; j++) { P.rect(52, 31 + j * 4, 7, 1, R.tra[2]); for (let i = 0; i < 3; i++) P.px(53 + i * 2, 30 + j * 4, [0xe0503a, 0xf6d050, 0x86c04a, 0x5a90dc][(i + j) % 4]); }
      // läskkylen utanför
      P.rect(54, 44, 7, 8, R.rod[2]); P.rect(54, 44, 7, 1, R.rod[1]); P.rect(55, 46, 5, 3, R.glas[1]);
    }
    if (lv >= 2) { P.rect(3, 44, 5, 8, 0x6cc4e4); P.rect(3, 44, 5, 1, 0xa8e4f0); P.px(5, 46, VIT); }   // isboxen
    // taket och skylten
    P.rect(0, 15, 64, 8, t[2]); P.rect(0, 15, 64, 1, t[1]); P.rect(0, 22, 64, 1, t[3]); for (let x = 1; x < 64; x += 4) P.px(x, 18, t[1]);
    P.rect(14, 2, 36, 13, R.rod[2]); P.rect(14, 2, 36, 1, R.rod[1]); P.rect(14, 14, 36, 1, R.rod[3]); P.rect(16, 4, 32, 9, kram[0]);
    // droppe + kopp på skylten
    P.rect(20, 6, 3, 5, R.rod[2]); P.px(21, 5, R.rod[2]); P.px(20, 6, R.rod[0]);
    P.rect(27, 7, 6, 4, R.tra[3]); P.rect(33, 8, 1, 2, R.tra[3]); P.rect(37, 6, 8, 5, 0xf6d050); P.px(38, 7, VIT); P.rect(39, 8, 4, 1, R.rod[2]);
  });
}
export const VERKSTAD = { w: 48, h: 58 };
export function verkstad(oppen) {
  return bild(`b/verkstad/${oppen ? 1 : 0}`, 48, 58, (P) => {
    const kr = R.krom, r = R.rost;
    P.rect(2, 22, 44, 34, kr[2]); for (let x = 3; x < 46; x += 3) P.rect(x, 22, 1, 34, kr[1]);   // korrugerad plåt
    P.rect(2, 22, 44, 1, kr[0]); P.rect(45, 22, 1, 34, kr[3]);
    // portöppningen mitt på (bilen kör in här)
    P.rect(14, 28, 20, 28, 0x4a403c); P.rect(14, 28, 20, 2, kr[3]);
    if (!oppen) { for (let y = 30; y < 56; y += 3) { P.rect(15, y, 18, 2, kr[1]); P.rect(15, y + 2, 18, 1, kr[2]); } }
    else { P.rect(15, 30, 18, 4, kr[1]); P.rect(15, 33, 18, 1, kr[3]); P.rect(16, 40, 3, 10, 0x6a5e58); P.rect(29, 44, 3, 6, R.rod[3]); }
    P.rect(14, 28, 20, 1, R.gul[2]); for (let x = 14; x < 34; x += 4) P.rect(x, 28, 2, 1, KONT);
    for (let j = 0; j < 3; j++) { P.rect(38, 50 - j * 3, 6, 3, R.dack[1]); P.rect(39, 50 - j * 3, 4, 1, R.dack[0]); }
    P.rect(4, 48, 6, 8, r[2]); P.rect(4, 48, 6, 1, r[1]); P.rect(4, 51, 6, 1, r[3]);
    P.rect(0, 16, 48, 7, r[2]); P.rect(0, 16, 48, 1, r[1]); P.rect(0, 22, 48, 1, r[3]);
    P.rect(12, 3, 24, 13, R.tur[3]); P.rect(12, 3, 24, 1, R.tur[2]); P.rect(14, 5, 20, 9, R.kram[0]);
    P.rect(17, 8, 14, 2, kr[2]); P.rect(16, 7, 3, 4, kr[2]); P.px(16, 8, R.kram[0]); P.px(16, 9, R.kram[0]); P.rect(29, 7, 3, 4, kr[2]); P.px(31, 8, R.kram[0]); P.px(31, 9, R.kram[0]);
  });
}
// biltvätten: bakvägg och tak (ritas bakom bilen) och fronten med borstarna (ritas framför)
export const TVATT = { w: 34, h: 48 };
export function tvattBak() {
  return bild('b/tvatt/bak', 34, 48, (P) => {
    const t = R.tur, kr = R.krom;
    P.rect(2, 14, 30, 32, R.bet[1]); P.rect(2, 14, 30, 1, R.bet[0]);
    for (let y = 18; y < 46; y += 5) P.rect(6, y, 22, 1, R.bet[2]);
    P.rect(1, 6, 32, 9, t[2]); P.rect(1, 6, 32, 1, t[1]); P.rect(1, 14, 32, 1, t[3]);
    for (let i = 0; i < 4; i++) P.ellips(8 + i * 6, 10, 2, 2, i % 2 ? 0xa8e4f0 : VIT);   // skumbubblor på skylten
    P.rect(12, 0, 10, 6, kr[1]); P.rect(13, 1, 8, 4, 0x6cc4e4); P.px(14, 2, VIT);
  });
}
export function tvattFram(steg, igang) {
  return bild(`b/tvatt/fram/${steg}/${igang ? 1 : 0}`, 34, 48, (P) => {
    const kr = R.krom;
    for (const x of [1, 29]) { P.rect(x, 12, 4, 34, kr[2]); P.rect(x, 12, 1, 34, kr[0]); P.rect(x + 3, 12, 1, 34, kr[3]); }
    // borstarna: blå rullar som snurrar
    for (const x of [5, 25]) for (let y = 18; y < 42; y++) { const b = ((y + steg * (igang ? 1 : 0)) >> 1) % 2; P.rect(x, y, 4, 1, b ? 0x5a90dc : 0x7ab0ec); }
    P.rect(0, 44, 34, 2, R.gul[2]); for (let x = 0; x < 34; x += 4) P.rect(x, 44, 2, 2, KONT);
  }, false);
}
export const LAST = { w: 64, h: 32 };
export function lastbilsplan() {
  return bild('b/lastbil', 64, 32, (P) => {
    const a = R.asf;
    P.rect(0, 0, 64, 32, a[2]); P.dither(0, 0, 64, 32, a[2], a[3], 0.08);
    P.rect(0, 0, 64, 1, R.gul[1]); P.rect(0, 31, 64, 1, R.gul[1]);
    for (let x = 4; x < 60; x += 8) P.rect(x, 15, 4, 1, R.kram[2]);
    P.rect(58, 3, 4, 8, R.kram[0]); P.rect(58, 3, 4, 1, VIT); P.rect(59, 5, 2, 2, R.bla[2]); P.rect(59, 11, 1, 3, R.krom[3]);
  }, false);
}
export function luftstation(igang) {
  return bild(`b/luft/${igang ? 1 : 0}`, 11, 20, (P) => {
    P.skugga(5, 18, 5, 2, 0.3);
    P.rect(2, 4, 7, 13, R.bla[2]); P.rect(2, 4, 7, 1, R.bla[1]); P.rect(2, 4, 1, 13, R.bla[1]); P.rect(8, 5, 1, 12, R.bla[3]);
    P.ellips(5, 8, 2, 2, VIT); P.px(5, 8, KONT); P.px(igang ? 6 : 4, 7, R.rod[2]);
    P.rect(1, 1, 9, 3, R.kram[0]); P.rect(3, 2, 5, 1, R.bla[2]);
    P.rect(9, 9, 1, 6, KONT); P.rect(9, 15, 2, 2, R.krom[2]);
    P.rect(2, 16, 7, 2, R.bla[4]);
  });
}
export function blommor() {
  return bild('d/blommor', 14, 12, (P) => {
    P.skugga(7, 10, 6, 2, 0.28); P.rect(1, 5, 12, 5, R.tra[2]); P.rect(1, 5, 12, 1, R.tra[1]); P.rect(1, 9, 12, 1, R.tra[3]);
    for (let i = 0; i < 5; i++) { P.rect(2 + i * 2, 2, 2, 3, R.gras[2]); P.px(2 + i * 2, 1 + (i % 2), [0xff9ac8, 0xf6d050, 0xe8604c][i % 3]); }
  });
}
export function bank() {
  return bild('d/bank', 16, 12, (P) => {
    P.skugga(8, 10, 7, 2, 0.28); P.rect(1, 3, 14, 2, R.tra[1]); P.rect(1, 6, 14, 2, R.tra[1]); P.rect(1, 6, 14, 1, R.tra[0]); P.rect(1, 8, 14, 1, R.tra[3]);
    P.rect(2, 8, 1, 3, R.krom[3]); P.rect(13, 8, 1, 3, R.krom[3]); P.rect(2, 3, 1, 3, R.krom[3]); P.rect(13, 3, 1, 3, R.krom[3]);
  });
}
export const LADD = { w: 8, h: 20 };
export function laddstolpe(aktiv) {
  return bild(`b/ladd/${aktiv ? 1 : 0}`, 8, 20, (P) => {
    P.skugga(4, 18, 4, 2, 0.3);
    P.rect(1, 2, 6, 16, R.tur[2]); P.rect(1, 2, 6, 1, R.tur[1]); P.rect(1, 2, 1, 16, R.tur[1]); P.rect(6, 3, 1, 15, R.tur[3]);
    P.rect(2, 4, 4, 4, aktiv ? 0xc8e88a : 0x2a3434); if (aktiv) P.px(3, 5, VIT);
    P.px(3, 10, R.gul[0]); P.px(4, 11, R.gul[0]); P.px(3, 12, R.gul[0]);
    P.rect(0, 0, 8, 2, R.krom[1]); P.rect(7, 12, 1, 5, R.dack[1]);
  });
}
// pumpen: rostig på låg nivå, blank röd från nivå 5, krom från nivå 15, guld med Roadtrip-paketet
export const PUMP = { w: 11, h: 22 };
export function pump(slag, niva, guld, pagar = 0) {
  const lv = guld && slag === 'bensin' ? 3 : niva >= 15 ? 2 : niva >= 5 ? 1 : 0;
  return bild(`b/pump/${slag}/${lv}/${pagar}`, 11, 22, (P) => {
    const c = lv === 3 ? ramp(0xf6c840) : ramp(slag === 'diesel' ? 0x5ea444 : 0xe0503a), kr = R.krom;
    P.skugga(5, 20, 5, 2, 0.3);
    P.rect(1, 3, 8, 16, c[2]); P.rect(1, 3, 8, 1, c[1]); P.rect(1, 3, 1, 16, c[1]); P.rect(8, 4, 1, 15, c[3]);
    P.rect(1, 0, 8, 3, lv >= 2 ? kr[1] : c[3]); P.rect(1, 0, 8, 1, lv >= 2 ? kr[0] : c[2]); P.rect(2, 1, 6, 1, pagar ? 0xfff0a0 : 0xf2e0b8);
    // runda mätaren
    P.rect(3, 5, 4, 4, VIT); P.rect(2, 6, 6, 2, VIT); P.px(3, 5, 0xf0e4cc); P.px(5, 6, KONT); P.px(pagar ? 6 : 4, pagar ? 6 : 7, KONT);
    P.rect(2, 11, 6, 3, lv >= 2 ? kr[2] : c[3]); P.px(3, 12, R.gul[1]);
    P.rect(1, 18, 8, 2, lv >= 2 ? kr[3] : c[4]);
    // slangen och pistolen
    P.rect(9, 8, 1, 8, KONT); P.rect(9, 6, 2, 3, kr[2]); P.px(10, 6, kr[0]);
    if (lv === 0) { P.px(2, 15, R.rost[2]); P.px(6, 17, R.rost[2]); P.px(7, 9, R.rost[1]); P.px(3, 16, R.rost[3]); }
  });
}
// taket över pumparna (bara kanten syns snett uppifrån)
export function tak(w, niva) {
  const neon = niva >= 10;
  return bild(`b/tak/${w}/${neon ? 1 : 0}`, w, 10, (P) => {
    P.rect(0, 0, w, 6, R.rod[2]); P.rect(0, 0, w, 1, R.rod[1]); P.rect(0, 2, w, 2, R.kram[0]); P.rect(0, 5, w, 1, R.rod[3]);
    P.rect(0, 6, w, 2, R.krom[3]); for (let x = 4; x < w; x += 9) { P.rect(x, 8, 4, 1, neon ? 0xa6e4dc : 0xfff0a0); P.px(x + 1, 9, neon ? 0x6cc4bc : 0xf6d050); }
  });
}
export const ON = { w: 10, h: 6 };
export function ofarligOn(w) {
  return bild(`b/o/${w}`, w, 6, (P) => {
    P.rect(0, 0, w, 6, R.bet[1]); P.rect(0, 0, w, 1, R.bet[0]); P.rect(0, 5, w, 1, R.bet[3]);
    for (let x = 0; x < w; x += 4) { P.rect(x, 1, 2, 1, R.gul[1]); }
  });
}

// ================= DEKOR =================
export function kaktus(v) {
  return bild(`d/kaktus/${v}`, 14, 22, (P) => {
    const g = R.gras;
    P.skugga(7, 20, 5, 2, 0.28);
    P.rect(5, 2, 4, 18, g[2]); P.rect(5, 2, 1, 18, g[1]); P.rect(8, 3, 1, 17, g[3]); P.rect(5, 1, 4, 1, g[1]);
    if (v % 2 === 0) { P.rect(1, 7, 2, 7, g[2]); P.rect(1, 13, 4, 2, g[2]); P.px(1, 7, g[1]); }
    P.rect(10, 9, 2, 6, g[2]); P.rect(9, 14, 3, 2, g[2]); P.px(11, 9, g[3]);
    for (let y = 4; y < 18; y += 3) P.px(6, y, g[4]);
    if (v === 1) { P.px(6, 0, 0xff9ac8); P.px(7, 0, 0xf06aa8); }
  });
}
export function skylt66() {
  return bild('d/skylt', 14, 22, (P) => {
    P.skugga(7, 20, 4, 2, 0.28);
    P.rect(6, 10, 2, 10, R.tra[3]);
    P.rect(1, 1, 12, 10, R.kram[1]); P.rect(1, 1, 12, 1, R.kram[0]); P.rect(2, 2, 10, 8, R.kram[0]);
    P.rect(4, 3, 6, 4, KONT); P.px(5, 4, R.kram[0]); P.px(8, 5, R.kram[0]); P.rect(3, 8, 8, 1, KONT);
    P.px(11, 9, R.rost[2]); P.px(2, 2, R.rost[1]);
  });
}
export function sten(v) {
  return bild(`d/sten/${v}`, 12, 8, (P) => { const s = R.sand; P.skugga(6, 6, 5, 2, 0.25); P.ellips(6, 4, 5, 3, s[3]); P.ellips(5, 3, 4, 2, s[2]); P.px(4, 2, s[1]); P.px(3, 3, s[1]); if (v) P.px(8, 4, s[4]); });
}
export function tumla() {
  return bild('d/tumla', 10, 9, (P) => { P.ellips(5, 4, 4, 4, R.tra[2]); for (let i = 0; i < 9; i++) P.px(1 + (i * 5) % 9, 1 + (i * 3) % 7, R.tra[1]); P.px(3, 2, R.tra[0]); });
}
export function palm() {
  return bild('d/palm', 22, 30, (P) => {
    P.skugga(11, 28, 5, 2, 0.28);
    for (let y = 8; y < 28; y++) P.rect(10 + ((y < 18) ? 1 : 0), y, 3, 1, (y % 3) ? R.tra[2] : R.tra[3]);
    const g = R.gras;
    for (const [dx, dy] of [[-9, 3], [9, 3], [-7, -2], [7, -2], [0, -5]]) P.linje(11, 8, 11 + dx, 8 + dy, g[2]);
    for (const [dx, dy] of [[-8, 2], [8, 2], [-6, -3], [6, -3]]) P.linje(11, 7, 11 + dx, 7 + dy, g[1]);
    P.rect(9, 7, 5, 3, g[3]); P.px(10, 9, R.tra[3]); P.px(13, 9, R.tra[3]);
  });
}
export function gran() {
  return bild('d/gran', 16, 26, (P) => {
    P.skugga(8, 24, 5, 2, 0.28); P.rect(7, 19, 2, 5, R.tra[3]);
    const g = R.gras;
    for (let j = 0; j < 4; j++) { const w = 3 + j * 2, y = 2 + j * 4; P.rect(8 - w, y, w * 2, 5, g[3]); P.rect(8 - w, y, w, 4, g[2]); P.rect(8 - w, y, w * 2, 1, 0xfff8ec); }
    P.px(7, 1, 0xfff8ec); P.px(8, 1, 0xfff8ec);
  });
}
export function lykta() {
  return bild('d/lykta', 8, 30, (P) => { P.skugga(4, 28, 3, 1, 0.28); P.rect(3, 6, 2, 22, R.krom[3]); P.rect(3, 6, 1, 22, R.krom[2]); P.rect(1, 2, 6, 5, R.krom[3]); P.rect(2, 3, 4, 3, 0xfff0a0); P.px(2, 3, VIT); });
}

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
  personal: (P) => { P.rect(4, 1, 4, 4, HUD[0][1]); P.rect(4, 1, 4, 1, R.rod[2]); P.rect(3, 6, 6, 5, R.bla[2]); P.rect(3, 6, 6, 1, R.bla[1]); P.px(5, 3, KONT); },
  karta: (P) => { P.rect(1, 2, 10, 8, R.kram[1]); P.rect(1, 2, 10, 1, R.kram[0]); P.rect(4, 2, 1, 8, R.kram[3]); P.rect(7, 2, 1, 8, R.kram[3]); P.linje(2, 8, 9, 4, R.rod[2]); P.px(9, 4, R.rod[1]); },
  mal: (P) => { P.rect(2, 1, 1, 10, R.tra[3]); P.rect(3, 1, 7, 5, R.rod[2]); P.rect(3, 1, 7, 1, R.rod[1]); P.rect(5, 3, 3, 1, VIT); },
  gava: (P) => { P.rect(1, 5, 10, 6, R.rod[2]); P.rect(1, 3, 10, 3, R.rod[1]); P.rect(5, 3, 2, 8, R.gul[1]); P.rect(3, 1, 2, 2, R.gul[1]); P.rect(7, 1, 2, 2, R.gul[1]); },
  butik: (P) => { P.rect(2, 3, 8, 7, R.tur[2]); P.rect(2, 3, 8, 1, R.tur[1]); P.rect(4, 1, 1, 3, R.tra[3]); P.rect(7, 1, 1, 3, R.tra[3]); P.rect(4, 1, 4, 1, R.tra[3]); P.rect(4, 6, 4, 2, R.kram[0]); },
  kugge: (P) => { P.ellips(6, 6, 4, 4, R.krom[2]); for (const [x, y] of [[5, 0], [5, 10], [0, 5], [10, 5], [1, 1], [9, 1], [1, 9], [9, 9]]) P.rect(x, y, 2, 2, R.krom[2]); P.ellips(6, 6, 1, 1, R.krom[4]); P.px(4, 3, R.krom[0]); },
  vanner: (P) => { P.rect(1, 3, 4, 4, HUD[1][1]); P.rect(1, 3, 4, 1, 0x52301e); P.rect(0, 7, 6, 4, R.rod[2]); P.rect(7, 2, 4, 4, HUD[0][1]); P.rect(7, 2, 4, 1, 0xd8a030); P.rect(6, 6, 6, 5, R.tur[2]); },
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
