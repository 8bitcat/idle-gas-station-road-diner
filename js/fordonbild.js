// Road Diner – fordonen. Varje fordon är en liten modell (a = framåt, b = tvärs, z = uppåt) som ritas snett uppifrån:
// samma bil syns från sidan, framifrån, bakifrån och snett i svängen, med tak, huv, rutor och lyktor på rätt plats.
import { A, bild, R, ramp, KONT, VIT } from './konst.js';

const MAT = (typ, farg) => {
  if (typ === 'taxi') return 0xf6c840;
  if (typ === 'husbil') return farg === 0xe0503a ? 0xe8604c : farg === 0xf6d050 ? 0xe8aa38 : 0x4fa3a0;
  if (typ === 'surf') return 0xf08a50;
  if (typ === 'buss') return 0xf0b02c;
  if (typ === 'mattruck') return [0xf07ab0, 0x5cbcb4, 0xf0c040][farg % 3 | 0] || 0xf07ab0;
  if (typ === 'elbil') return 0xe8f0ea;
  if (typ === 'veteran') return [0xa82c34, 0x35649e, 0x46843a, 0xe0a030][farg % 4 | 0] || 0xa82c34;
  return farg;
};
// måtten: längd, bredd och höjd i bildpunkter
const MATT = { bil: [26, 13, 12], taxi: [26, 13, 14], elbil: [26, 13, 11], veteran: [27, 13, 12], pickup: [28, 13, 13], jeep: [24, 13, 13], surf: [28, 13, 16],
  husbil: [32, 14, 18], buss: [33, 14, 17], mattruck: [32, 14, 19], mc: [17, 8, 14], lastbil: [48, 15, 20] };
const DJUP = 0.6;   // hur mycket marken trycks ihop på höjden
export function fordonMatt(typ, vy) {
  const [l, b, h] = MATT[typ] || MATT.bil;
  return vy === 'h' ? [l + 2, h + Math.ceil(b * DJUP) + 2] : [b + 3, h + Math.ceil(l * DJUP) + 2];
}

// ---------- modellerna: (a, b, z) → material eller null ----------
// material: [ramp, tonförskjutning, fast ton] (fast ton används rakt av, t.ex. lyktor)
const inom = (v, lo, hi) => v >= lo && v < hi;
function hjulen(a, b, z, W, axlar, r = 2.9, ram = 0) {
  const ab = Math.abs(b);
  if (ab < W / 2 - 2.2 || ab > W / 2 + 0.35) return null;
  for (const ax of axlar) {
    const d2 = (a - ax) ** 2 + (z - r) ** 2;
    if (d2 > r * r + 0.4) continue;
    if (d2 < 1.9) return [R.krom, 0, d2 < 0.5 ? 0 : ((a - ax > 0) !== (ram > 0) ? 1 : 2)];
    return [R.dack, 0, z > r + 0.8 ? 1 : 2];
  }
  return null;
}
const hjulhus = (a, z, axlar, r = 3.6) => axlar.some((ax) => (a - ax) ** 2 + (z - 2.9) ** 2 < r * r && z < 6);
// hytten på en personbil: glas runt om, stolpar och tak
function hytt(a, b, z, c, [bak, fram], z0, z1, hb, o = {}) {
  if (z < z0 || z >= z1) return null;
  const k = z - z0, a0 = bak + k * (o.lb ?? 0.5), a1 = fram - k * (o.lf ?? 0.8), ab = Math.abs(b), bb = hb - k * 0.12;
  if (a < a0 || a > a1 || ab > bb) return null;
  if (z >= z1 - 1.1) return [c, 0];
  const sida = ab > bb - 0.9;
  if (sida && (a < a0 + 1.2 || a > a1 - 1 || (o.stolpar || [-1]).some((s) => Math.abs(a - s) < 0.55))) return [c, 0];
  return [R.glas, 0, null, (a * 1.1 + z * 1.2 + (sida ? 0 : b)) % 8];
}
const MODELL = {
  bil(a, b, z, c, W, L, typ) {
    const ab = Math.abs(b), H = L / 2, ax = [-7.5, 7.5];
    const h = hytt(a, b, z, c, [-9.2, 5.6], 7, 11.6, 5.7, { stolpar: [-1.6] }); if (h) return h;
    if (typ === 'taxi' && inom(z, 11.6, 13.8) && inom(a, -3.2, 0.4) && ab < 3.4) return [R.gul, 0, z > 13 ? 0 : ab < 2 ? 4 : 0];
    const topp = a > 5 ? 7 - (a - 5) * 0.12 : 7.2;
    if (z < 1.6 || z > topp || Math.abs(a) > H - (ab > W / 2 - 1.4 ? 1.1 : 0) || ab > W / 2 - (z > 6 ? 0.6 : 0)) return null;
    if (ab > W / 2 - 1.2 && hjulhus(a, z, ax)) return [R.dack, 0, 3];
    if (a > H - 1) { if (z < 3) return [R.krom, 0, 1]; if (ab > 3.4 && inom(z, 3.6, 6)) return [R.gul, 0, z > 5 ? 0 : 1]; if (ab <= 3.4 && inom(z, 3.4, 5.4)) return [R.dack, 0, z % 1.4 < 0.7 ? 1 : 3]; }
    if (a < -H + 1) { if (z < 3) return [R.krom, 0, 1]; if (ab > 3.6 && inom(z, 4, 6)) return [R.rod, 0, 1]; if (ab < 2.2 && inom(z, 3.4, 5.2)) return [R.kram, 0, 0]; }
    if (z < 2.8) return [c, 2];
    if (typ === 'taxi' && ab > W / 2 - 1 && inom(z, 4.4, 5.6)) return [R.dack, 0, Math.floor(a + 40) % 2 ? 3 : null, null, R.kram];
    if (typ === 'elbil' && ab > W / 2 - 1 && inom(z, 3, 4.1)) return [R.tur, 0, 1];
    if (typ === 'elbil' && z > 6 && inom(a, 7.4, 10) && ab < 1) return [R.tur, 0, 2];
    if (ab > W / 2 - 1 && Math.abs(a + 1.6) < 0.5) return [c, 1];                    // dörrspringan
    if (ab > W / 2 - 1 && inom(a, 0.6, 2.2) && inom(z, 5.4, 6.3)) return [R.krom, 0, 0];   // handtaget
    if (z > 6 && a > 6 && ab < 0.5 && typ !== 'elbil') return [c, -1];                   // rand på huven
    return [c, z > 5.6 ? -0.4 : 0];
  },
  taxi: (a, b, z, c, W, L) => MODELL.bil(a, b, z, c, W, L, 'taxi'),
  elbil: (a, b, z, c, W, L) => MODELL.bil(a, b, z, c, W, L, 'elbil'),
  veteran(a, b, z, c, W, L) {
    const ab = Math.abs(b), H = L / 2, ax = [-8, 8];
    const h = hytt(a, b, z, c, [-7.6, 2.6], 7.4, 12, 4.8, { stolpar: [-2.2], lb: 0.9, lf: 0.5 }); if (h) return h;
    // stänkskärmarna: bullar över hjulen
    for (const x of ax) if (ab > 3.6 && ab < W / 2 && (a - x) ** 2 / 22 + (z - 3) ** 2 / 17 < 1 && z > 2) return ab > W / 2 - 1.2 && hjulhus(a, z, ax, 3.3) ? [R.dack, 0, 3] : [c, 0];
    if (a > H - 2 && a <= H && ab > 3.4 && ab < 5.8 && inom(z, 5, 7.6)) return [R.gul, 0, a > H - 1.2 ? 0 : 2];
    if (z < 1.8 || z > 7.6 || Math.abs(a) > H || ab > (a > 3 ? 4.6 : 5.2)) return Math.abs(a) > H - 1 && Math.abs(a) <= H && inom(z, 2.4, 4) && ab < W / 2 ? [R.krom, 0, 0] : null;
    if (a > H - 1.4) return z < 4 ? [R.krom, 0, 0] : ab < 3 ? [R.krom, 0, Math.floor(b + 20) % 2 ? 0 : 3] : [c, 0];
    if (a < -H + 1) return z < 4 ? [R.krom, 0, 0] : ab > 3.4 ? [R.rod, 0, 1] : [c, 0];
    if (inom(z, 2, 3)) return [R.krom, 0, 1];
    if (z > 6.6 && a > 4 && ab < 0.5) return [R.krom, 0, 0];
    return [c, 0];
  },
  pickup(a, b, z, c, W, L) {
    const ab = Math.abs(b), H = L / 2, ax = [-8.5, 8.5];
    const h = hytt(a, b, z, c, [-2.6, 6.6], 8, 12.8, 5.8, { stolpar: [1.6], lb: 0.1 }); if (h) return h;
    // lådor på flaket
    if (inom(a, -11, -7) && inom(b, -4, 0.6) && inom(z, 4, 9.4)) return [R.tra, 0, null];
    if (inom(a, -7, -3.6) && inom(b, -1, 4) && inom(z, 4, 7.6)) return [R.gron, 0, null];
    const flak = a < -2.6 && a > -H + 1.2 && ab < W / 2 - 1.3;
    if (z < 2 || z > (flak ? 4.2 : 8) || Math.abs(a) > H - (ab > W / 2 - 1.2 ? 0.8 : 0) || ab > W / 2) return null;
    if (flak) return [R.dack, 0, 1];
    if (ab > W / 2 - 1.2 && hjulhus(a, z, ax, 3.9)) return [R.dack, 0, 3];
    if (a > H - 1) { if (z < 3.6) return [R.krom, 0, 0]; if (ab > 3.6 && inom(z, 4.4, 6.8)) return [R.gul, 0, 0]; if (inom(z, 4.4, 6.8)) return [R.krom, 0, Math.floor(z * 2) % 2 ? 2 : 4]; }
    if (a < -H + 1) { if (z < 3.4) return [R.krom, 0, 1]; if (ab > 4.6 && inom(z, 4, 6.6)) return [R.rod, 0, 1]; if (ab < 2 && inom(z, 4, 5.6)) return [R.kram, 0, 0]; }
    if (z < 3.2) return [c, 2];
    if (ab > W / 2 - 1 && inom(z, 4.6, 5.6)) return [R.kram, 0, 1];
    if (ab > W / 2 - 1 && Math.abs(a + 2.4) < 0.5) return [c, 1];
    return [c, 0];
  },
  jeep(a, b, z, c, W, L) {
    const ab = Math.abs(b), H = L / 2, ax = [-7, 7];
    // reservhjulet
    if (a < -H + 1.6 && a > -H - 0.6) { const d = b * b + (z - 6.4) ** 2; if (d < 9.5) return d < 1.6 ? [R.krom, 0, 1] : [R.dack, 0, 1]; }
    if (z >= 7 && z < 12.6 && ab < 5.6) {      // sufletten
      const a0 = -9.6, a1 = 3.4 - (z - 7) * 0.35;
      if (a > a0 && a < a1) { if (z > 11.4) return [R.kram, 0, Math.floor(a + 40) % 4 ? null : 3]; if (ab > 4.7 && (a < a0 + 1.2 || Math.abs(a + 3) < 0.6 || a > a1 - 0.9)) return [R.dack, 0, 1]; return [R.glas, 0, null, (a + z) % 7]; }
    }
    if (z < 2.4 || z > (a > 3 ? 7 : 7.4) || Math.abs(a) > H - 1 || ab > W / 2) return null;
    if (ab > W / 2 - 1.2 && hjulhus(a, z, ax, 3.8)) return [R.dack, 0, 2];
    if (a > H - 2) { if (z < 3.6) return [R.dack, 0, 1]; if (ab > 3.4 && ab < 5.8 && inom(z, 4, 6.6)) return [R.gul, 0, 0]; if (ab <= 3 && inom(z, 4, 6.6)) return [R.dack, 0, Math.floor(b + 20) % 2 ? 3 : null, null, c]; }
    if (a < -H + 2 && ab > 4.4 && inom(z, 4, 6)) return [R.rod, 0, 1];
    if (z < 3.2) return [c, 2];
    if (z > 6.4 && a > 4 && ab < 3 && ab > 2) return [c, 1];
    return [c, 0];
  },
  surf(a, b, z, c, W, L) {
    const ab = Math.abs(b), H = L / 2, ax = [-8, 8];
    // surfbrädan på taket
    if (z >= 14 && z < 15.6) { const s = 1 - (a / 13.4) ** 2; if (s > 0 && ab < 3.6 * Math.sqrt(s)) return ab < 0.6 ? [R.kram, 0, 0] : Math.abs(a - 5) < 1.2 ? [R.gul, 0, 1] : [R.tur, 0, null]; }
    if (z < 1.8 || z > 13.4 || ab > W / 2 - (z > 12.4 ? 0.9 : 0)) return null;
    const nos = H - (z > 8 ? (z - 8) * 0.45 : 0) - (ab > W / 2 - 1.4 ? 1 : 0);
    if (a > nos || a < -H + (ab > W / 2 - 1.4 ? 0.8 : 0)) return null;
    if (ab > W / 2 - 1.2 && hjulhus(a, z, ax)) return [R.dack, 0, 3];
    if (z > 12.4) return [R.kram, 0, null];
    if (a > nos - 1.2) { if (inom(z, 8, 12) && ab < 5.6 && ab > 0.5) return [R.glas, 0, null, (b + z) % 7]; if (z < 3) return [R.krom, 0, 0]; if (inom(z, 4, 6.4) && ab > 3.2 && ab < 5.8) return [R.gul, 0, 0]; if (z >= 7 - ab * 0.5 && z < 8) return [R.kram, 0, 0]; if (z > 5 && ab < 1.3) return [R.kram, 0, 0]; }
    if (a < -H + 1) { if (inom(z, 8.4, 11.6) && ab < 4.6) return [R.glas, 0, null, 3]; if (z < 3) return [R.krom, 0, 1]; if (ab > 4.4 && inom(z, 4, 6)) return [R.rod, 0, 1]; }
    if (ab > W / 2 - 1 && inom(z, 8.4, 11.8) && a > -11.5 && a < 11 && Math.floor(a + 12.4) % 6 > 0) return [R.glas, 0, null, (a + z) % 7];
    if (inom(z, 7, 8.2)) return [R.kram, 0, 0];
    if (z > 8.2) return [R.kram, -0.8];
    return [c, z < 2.8 ? 2 : 0];
  },
  husbil(a, b, z, c, W, L) {
    const ab = Math.abs(b), H = L / 2, ax = [-9, 10];
    if (inom(z, 16, 17.6) && inom(a, -9, -4) && ab < 3) return [R.krom, 0, null];                 // takluckan
    if (inom(z, 16, 17) && inom(a, 0, 5) && ab < 3.4) return [R.bla, 0, Math.floor(a) % 2 ? 3 : 2];   // solpanelen
    if (z < 1.8 || z > 16 || ab > W / 2 - (z > 15 ? 0.8 : 0)) return null;
    const nos = z > 11 ? H - 1 - (z - 11) * 0.3 : z > 7 ? H - 2.5 - (z - 7) * 0.4 : H; // alkoven sticker ut över hytten
    if (a > nos || a < -H) return null;
    if (ab > W / 2 - 1.2 && hjulhus(a, z, ax)) return [R.dack, 0, 3];
    if (z > 15) return [R.kram, 0, null];
    if (a > nos - 1.2) { if (inom(z, 7.4, 10.8) && ab < 6) return [R.glas, 0, null, (b + z) % 7]; if (z < 3) return [R.krom, 0, 0]; if (inom(z, 3.6, 5.8) && ab > 3.6 && ab < 6.4) return [R.gul, 0, 0]; if (inom(z, 3.6, 5.6)) return [R.krom, 0, Math.floor(z * 2) % 2 ? 1 : 3]; if (inom(z, 12, 14) && ab < 3.4) return [R.glas, 0, 2]; }
    if (a < -H + 1) { if (inom(z, 9, 13) && ab < 4) return [R.glas, 0, null, 3]; if (ab > 5 && inom(z, 3.6, 5.6)) return [R.rod, 0, 1]; const d = (b - 3) ** 2 + (z - 5.6) ** 2; if (d < 6) return d < 1.2 ? [R.krom, 0, 0] : [R.dack, 0, 1]; }
    if (ab > W / 2 - 1) {
      if (inom(a, 1.6, 5.4) && z < 13.4) return inom(z, 9, 12.4) && inom(a, 2.4, 4.8) ? [R.glas, 0, 1] : (a < 2.2 || a > 4.8 || z > 12.8) ? [R.kram, 0, 3] : [R.kram, 0, 0];   // dörren
      if (inom(z, 9, 12.6) && (inom(a, -13.4, -8) || inom(a, -5.6, -0.6))) return z > 11.8 ? [c, 0, 1] : [R.glas, 0, null, (a + z) % 7];
      if (inom(z, 7.4, 10.8) && inom(a, 8.6, 12)) return [R.glas, 0, 1];
    }
    if (inom(z, 5.4, 8)) return [c, 0];
    if (inom(z, 4.4, 5.4) && z < 5) return [c, 1];
    return [R.kram, z < 2.8 ? 2 : -0.8];
  },
  buss(a, b, z, c, W, L) {
    const ab = Math.abs(b), H = L / 2, ax = [-9.5, 9.5];
    if (z < 1.8 || z > 15.4 || ab > W / 2 - (z > 14.4 ? 1 : 0)) return null;
    const nos = z > 8 ? H - 4.5 - (z - 8) * 0.12 : H;   // den korta huven
    if (a > nos || a < -H) return null;
    if (ab > W / 2 - 1.2 && hjulhus(a, z, ax)) return [R.dack, 0, 3];
    if (z > 14.4) return Math.floor(a + 40) % 6 === 0 ? [c, 1] : [c, -0.5];
    if (a > nos - 1.2) { if (z > 8) { if (inom(z, 8.6, 12) && ab < 6 && ab > 0.4) return [R.glas, 0, null, (b + z) % 7]; if (z > 12.4 && ab > 4) return [R.rod, 0, 1]; if (z > 12.4) return [R.dack, 0, 3]; } else { if (z < 3) return [R.dack, 0, 2]; if (inom(z, 4, 6.4)) return ab > 3.8 && ab < 6.4 ? [R.gul, 0, 0] : ab < 3.4 ? [R.dack, 0, Math.floor(z * 2) % 2 ? 1 : 3] : [c, 0]; } }
    if (a < -H + 1) { if (inom(z, 9, 12.4) && ab < 4.6 && ab > 0.4) return [R.glas, 0, null, 3]; if (z > 12.6 && ab > 3.6) return [R.rod, 0, 1]; if (inom(z, 3.6, 5.4) && ab > 4.6) return [R.rod, 0, 1]; if (z < 3) return [R.dack, 0, 2]; }
    if (ab > W / 2 - 1) {
      if (inom(z, 9, 12.6) && a > -15 && a < 11 && Math.floor(a + 15.5) % 5 > 0) return [R.glas, 0, null, (a + z) % 7];
      if (inom(z, 7, 8) || inom(z, 4.6, 5.6)) return [R.dack, 0, 3];
      if (inom(a, 11, 12.4) && inom(z, 5.4, 8.6)) return [R.rod, 0, 2];
    }
    return [c, z < 2.8 ? 2 : 0];
  },
  mattruck(a, b, z, c, W, L) {
    const ab = Math.abs(b), H = L / 2, ax = [-9.5, 10];
    // burgaren på taket
    if (z >= 15) { const d = ((a + 3) / 4.4) ** 2 + (b / 4) ** 2; if (d < 1 && z < 19) { if (z < 16) return [R.tra, 0, 2]; if (z < 16.8) return [R.rost, 0, 3]; if (z < 17.4) return [R.gron, 0, 1]; return d < 1 - (z - 17.4) * 0.3 ? [R.tra, 0, d < 0.4 && Math.floor(a * 1.3 + b * 2 + 40) % 3 === 0 ? 0 : 1] : null; } }
    if (ab > W / 2 && ab < W / 2 + 2 && b > 0 && inom(a, -11, 4) && z > 11.4 - (ab - W / 2) && z < 12.6 - (ab - W / 2)) return Math.floor(a + 40) % 4 < 2 ? [R.rod, 0, 1] : [R.kram, 0, 0];   // markisen
    if (z < 1.8 || z > 15 || ab > W / 2 - (z > 14 ? 0.9 : 0)) return null;
    const nos = z > 7 ? H - 1.5 - (z - 7) * 0.45 : H;
    if (a > nos || a < -H) return null;
    if (ab > W / 2 - 1.2 && hjulhus(a, z, ax)) return [R.dack, 0, 3];
    if (z > 14) return [R.kram, 0, null];
    if (a > nos - 1.2) { if (inom(z, 7.6, 12) && ab < 6) return [R.glas, 0, null, (b + z) % 7]; if (z < 3) return [R.krom, 0, 0]; if (inom(z, 3.8, 6) && ab > 3.6 && ab < 6.4) return [R.gul, 0, 0]; if (inom(z, 3.8, 6)) return [R.krom, 0, 2]; }
    if (a < -H + 1) { if (inom(z, 4, 6) && ab > 4.8) return [R.rod, 0, 1]; if (inom(z, 5, 12) && ab < 4) return ab < 0.5 ? [c, 1] : [c, -0.6]; }
    if (ab > W / 2 - 1) {
      if (inom(a, -10.6, 3.6) && inom(z, 7, 11.6)) { if (z < 8) return [R.krom, 0, 0]; if (inom(a, -6, -3) && z < 11) return z > 9.6 ? [R.hud || R.sand, 0, 1] : [R.kram, 0, 0]; return Math.floor(a + 40) % 5 === 0 && z < 9.4 ? [R.gul, 0, 1] : [R.varm, 0, z > 10.6 ? 3 : 2]; }
      if (inom(z, 7.6, 11.4) && inom(a, 7.6, 12)) return [R.glas, 0, 1];
      if (inom(z, 4.4, 5.6)) return [R.kram, 0, 0];
      if (Math.abs(a - 5.6) < 0.5) return [c, 1];
    }
    return [c, z < 2.8 ? 2 : 0];
  },
  lastbil(a, b, z, c, W, L) {
    const ab = Math.abs(b), H = L / 2, ax = [-20, -14.6, 6, 11.4, 19];
    if (a <= -H) return null;
    // avgasrören bakom hytten
    if (inom(a, 8.4, 10) && ab > 5.4 && ab < 7 && z < 19.6 && z > 4) return [R.krom, 0, z > 18 ? 3 : 0];
    if (a < 8 && a > -H) {   // släpet
      if (z > 5 && z < 18.6 && ab < W / 2) {
        if (z > 17.6) return [R.kram, 0, Math.floor(a + 60) % 8 === 0 ? 2 : null];
        if (a < -H + 1) { if (ab < 0.5) return [R.krom, 0, 3]; if (ab > 5 && z < 7) return [R.rod, 0, 1]; if (ab < 5 && ab > 4 && z < 15) return [R.krom, 0, 1]; return [R.kram, -0.8]; }
        if (inom(z, 9.4, 12.6)) return [c, 0]; if (inom(z, 8.2, 9.4)) return [R.gul, 0, 1];
        return [R.kram, z < 6.4 ? 2 : Math.floor(a + 60) % 8 === 0 ? 0.4 : -0.8];
      }
      if (z > 3 && z <= 5 && ab < W / 2 - 1.5) return [R.dack, 0, 3];
      return null;
    }
    if (a >= 8 && a < 10.4) return z > 3 && z < 5 && ab < 5 ? [R.dack, 0, 3] : null;
    if (z < 2 || ab > W / 2) return null;
    const nos = z > 9.6 ? 18.6 - (z - 9.6) * 0.25 : H;
    if (z > 16.8 || a > nos || (a > 18 && z > 9.4)) return z < 19.4 && z >= 16.8 && a > 10.4 && a < 16 - (z - 16.8) && ab < 6 ? [c, 0] : null;   // luftriktaren
    if (ab > W / 2 - 1.2 && hjulhus(a, z, ax, 3.8)) return [R.dack, 0, 3];
    if (a > nos - 1.1) { if (z > 10.4 && z < 14.8 && ab < 6.4 && ab > 0.4) return [R.glas, 0, null, (b + z) % 7]; if (z < 3.6) return [R.krom, 0, 0]; if (z < 9) return ab > 4.4 && z > 4.4 && z < 6.8 ? [R.gul, 0, 0] : ab < 4 ? [R.krom, 0, Math.floor(b + 20) % 2 ? 0 : 3] : [c, 0]; if (z > 15.4 && Math.floor(b + 20) % 4 === 0) return [R.gul, 0, 0]; }
    if (ab > W / 2 - 1) { if (inom(z, 10.4, 14.4) && inom(a, 13.4, 17)) return [R.glas, 0, null, (a + z) % 7]; if (inom(z, 6.4, 7.6)) return [R.kram, 0, 0]; if (inom(a, 11, 16) && z < 5) return [R.krom, 0, 1]; if (Math.abs(a - 12.6) < 0.5) return [c, 1]; }
    return [c, z < 3.4 ? 2 : 0];
  },
  mc(a, b, z, c, W, L, ram = 0) {
    const ab = Math.abs(b);
    for (const ax of [-5.4, 5.6]) { const d = (a - ax) ** 2 + (z - 2.9) ** 2; if (ab < 1.1 && d < 9.4) return d < 1.4 ? [R.krom, 0, ram ? 1 : 0] : d > 3.2 ? [R.dack, 0, z > 3.6 ? 1 : 2] : [R.krom, 0, 3]; }
    // föraren: hjälm, jacka, ben
    if ((a + 0.4) ** 2 / 6.6 + b * b / 6 + (z - 12.6) ** 2 / 4.6 < 1) return a > 0.9 && inom(z, 11.4, 13.2) ? [R.glas, 0, z > 12.4 ? 1 : 3] : ab < 0.6 && z > 12 ? [R.kram, 0, 0] : [c, -0.3];
    if (inom(z, 6.4, 10.6) && ab < (z > 8 ? 3.6 : 2.6) && a > -4 + (z - 6.4) * 0.3 && a < -0.2 + (z - 6.4) * 0.3) return [R.bla, ab > 2.6 ? 1.4 : z > 9.6 ? 0 : 1];
    if (inom(z, 7.6, 9.4) && ab > 2 && ab < 3.6 && a >= -0.4 && a < 4) return a > 2.8 ? [R.tra, 0, 1] : [R.bla, 1];
    if (inom(z, 3.4, 6.8) && ab > 1.3 && ab < 2.8 && inom(a, -2.4, 1.6)) return z < 4.4 ? [R.dack, 0, 1] : [R.bla, 1.6];
    if (inom(z, 7, 9.4) && inom(a, 3.4, 4.6) && ab < 3.8) return [R.krom, 0, 0];
    if (inom(z, 6, 8.4) && inom(a, 4.6, 6.4) && ab < 1.3) return [R.gul, 0, 0];
    if (inom(z, 3, 6.6) && inom(a, -7.4, 4.4) && ab < 1.8) return a < -6.4 ? [R.rod, 0, 1] : z < 4.4 ? [R.krom, 0, 2] : a < -3 ? [R.dack, 0, 1] : [c, 0];
    if (inom(z, 2.4, 3.6) && inom(a, -7, -1) && ab > 1 && ab < 2.3) return [R.krom, 0, 0];
    return null;
  },
};
const HJUL = { bil: [-7.5, 7.5], taxi: [-7.5, 7.5], elbil: [-7.5, 7.5], veteran: [-8, 8], pickup: [-8.5, 8.5], jeep: [-7, 7], surf: [-8, 8], husbil: [-9, 10], buss: [-9.5, 9.5], mattruck: [-9.5, 10], lastbil: [-20, -14.6, 6, 11.4, 19] };

// ritar modellen vriden (ca, sa) = riktningen framåt på marken; strålen går uppifrån och ner mot kameran
function modell(P, typ, farg, ca, sa, ram) {
  const [L, W, Hz] = MATT[typ], c = ramp(MAT(typ, farg)), M = MODELL[typ], ax = HJUL[typ];
  const w = P.w, h = P.h, mx = w / 2, halv = (Math.abs(sa) * L + Math.abs(ca) * W) / 2 * DJUP;
  const y0 = h - 1.2 - halv;                                   // markens mitt på duken
  const mat = (x, y, z) => { const a = x * ca + y * sa, b = -x * sa + y * ca; return (ax && hjulen(a, b, z, W, ax, 2.9, ram)) || M(a, b, z, c, W, L, typ === 'mc' ? ram : undefined); };
  const ton = new Int8Array(w * h).fill(-1), djup = new Float32Array(w * h), ytor = [];
  for (let py = 0; py < h; py++) for (let px = 0; px < w; px++) {
    const x = px + 0.5 - mx, sy = py + 0.5 - y0;
    let fx = 0;
    for (let z = Hz + 0.5; z > 0; z -= 0.25) {
      const y = (sy + z) / DJUP, m = mat(x, y, z);
      if (!m) { fx = y; continue; }
      const topp = !!mat(x, fx || y, z) || !mat(x, y, z + 0.55), r = m[4] || m[0];
      let t = m[2];
      if (t == null) {
        if (m[0] === R.glas && !m[4]) { const g = ((m[3] || 0) + 8) % 8; t = topp ? (g < 1.4 ? 0 : g < 3.6 ? 1 : 2) : g < 1.2 ? 1 : g < 2.6 ? 2 : 3; if (sa < 0 && topp) t = Math.min(3, t + 1); }
        else t = Math.max(0, Math.min(4, Math.round((topp ? 1 : 2.2) + (m[1] || 0) + (!topp && x > w * 0.2 && sa ? 0.5 : 0))));
      }
      P.px(px, py, r[t]); ton[py * w + px] = topp ? 1 : 0; djup[py * w + px] = z; ytor.push([px, py, r, t, topp, m[2] == null && !(m[0] === R.glas)]);
      break;
    }
  }
  // kanterna: ljus där en ovansida börjar uppe eller till vänster, en skuggad rad där nästa del ligger lägre
  for (const [x, y, r, t, topp, fri] of ytor) {
    if (!fri) continue;
    const z = djup[y * w + x], upp = y > 0 ? djup[(y - 1) * w + x] : 0, van = x > 0 ? djup[y * w + x - 1] : 0, hog = x < w - 1 ? djup[y * w + x + 1] : 0;
    if (topp && (upp < z - 1.5 || van < z - 1.5)) P.px(x, y, r[Math.max(0, t - 1)]);
    else if (hog < z - 2.5) P.px(x, y, r[Math.min(4, t + 1)]);
    else if (topp && upp > z + 2.2) P.px(x, y, r[Math.min(4, t + 1)]);
  }
}
export function fordon(typ, farg, vy, ram = 0) {
  return bild(`f/${typ}/${farg}/${vy}/${ram}`, ...fordonMatt(typ, vy), (P) => modell(P, typ, farg, vy === 'h' ? 1 : 0, vy === 'h' ? 0 : vy === 'n' ? 1 : -1, ram));
}
// snett, mitt i en sväng: nosen ner till höger (ner) eller upp till höger (!ner). Spegla vågrätt för vänster.
export const SNETT = [32, 34];
export function fordonSnett(typ, farg, ner, ram = 0) {
  return bild(`fs/${typ}/${farg}/${ner ? 1 : 0}/${ram}`, ...SNETT, (P) => modell(P, typ, farg, Math.SQRT1_2, ner ? Math.SQRT1_2 : -Math.SQRT1_2, ram));
}
void A; void KONT; void VIT;
