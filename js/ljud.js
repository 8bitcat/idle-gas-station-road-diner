// Road Diner – ljudet. WebAudio: effekter → effektvolym → huvud, musik → musikvolym → huvud.
// Ljudfilerna (audio/sfx/<namn>.m4a, audio/music/<låt>.m4a) görs av vår lokala AI (Stable Audio, ACE-Step) och används
// när de finns. Saknas en fil spelar en liten syntes: korta toner för effekterna och en lugn countryslinga med
// slidegitarr för musiken. iOS släpper fram ljudet först efter ett tryck, så grafen byggs i vacka().
import { S } from './state.js';

const NAMN = ['tap', 'open', 'close', 'mynt', 'kassa', 'pump', 'luft', 'tvatt', 'verktyg', 'klocka', 'tuta', 'bygg', 'upp', 'gava', 'stjarna', 'kop', 'fel', 'motor', 'ladd'];
const ALIAS = { buy: 'kop', warn: 'fel', coins: 'mynt' };
const PAUS = { mynt: 0.09, kassa: 0.15, pump: 0.12, tuta: 0.9, motor: 0.5, tvatt: 0.2, luft: 0.2 };
const VOL = { tap: 0.5, mynt: 0.5, kassa: 0.6, pump: 0.55, tuta: 0.4, motor: 0.35, tvatt: 0.5, luft: 0.5 };

const AC = window.AudioContext || window.webkitAudioContext;
const A = { ctx: null, huvud: null, fx: null, mus: null, buf: {}, sist: {}, latar: {} };
async function las(url) {
  const r = await fetch(url);
  if (!r.ok && r.status !== 0) throw new Error('saknas');   // Capacitor svarar 0 på lokala filer
  const d = await r.arrayBuffer();
  if (!d.byteLength) throw new Error('tom');
  return new Promise((ok, fel) => A.ctx.decodeAudioData(d, ok, fel));
}
export function vacka() {
  if (!AC) return;
  if (!A.ctx) {
    const c = new AC();
    A.ctx = c;
    A.huvud = c.createGain(); A.huvud.gain.value = 0.9; A.huvud.connect(c.destination);
    A.fx = c.createGain(); A.fx.connect(A.huvud);
    A.mus = c.createGain(); A.mus.gain.value = 0; A.mus.connect(A.huvud);
    NAMN.forEach((n) => las(`audio/sfx/${n}.m4a`).then((b) => { A.buf[n] = b; }).catch(() => {}));
  }
  if (A.ctx.state === 'suspended') A.ctx.resume().catch(() => {});
  if (musik.vill && !musik.spelar) spelaMusik(musik.vill, true);
}
export function ljud(namn, o = {}) {
  const c = A.ctx;
  if (!c || S.ljud.ljud <= 0) return;
  const n = ALIAS[namn] || namn;
  if (!NAMN.includes(n)) return;
  if (c.currentTime - (A.sist[n] ?? -9) < (PAUS[n] || 0.03)) return;
  A.sist[n] = c.currentTime;
  const v = (o.vol ?? 1) * (VOL[n] || 0.7) * S.ljud.ljud;
  const b = A.buf[n];
  if (!b) { synt(n, v); return; }
  const s = c.createBufferSource(), gn = c.createGain();
  s.buffer = b; s.playbackRate.value = o.ton || 0.95 + Math.random() * 0.1;
  gn.gain.value = v; s.connect(gn); gn.connect(A.fx); s.start();
}
// ---------- syntesen ----------
function ton(f, start, len, typ = 'square', v = 0.2, glid = 0) {
  const c = A.ctx, o = c.createOscillator(), gn = c.createGain(), t = c.currentTime + start;
  o.type = typ; o.frequency.setValueAtTime(f, t);
  if (glid) o.frequency.exponentialRampToValueAtTime(Math.max(30, f * glid), t + len);
  gn.gain.setValueAtTime(0.0001, t); gn.gain.exponentialRampToValueAtTime(v, t + 0.01); gn.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(gn); gn.connect(A.fx); o.start(t); o.stop(t + len + 0.02);
}
function brus(start, len, v = 0.15, f = 1200) {
  const c = A.ctx, n = Math.floor(c.sampleRate * len), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const s = c.createBufferSource(), fl = c.createBiquadFilter(), gn = c.createGain(), t = c.currentTime + start;
  fl.type = 'bandpass'; fl.frequency.value = f; gn.gain.value = v;
  s.buffer = b; s.connect(fl); fl.connect(gn); gn.connect(A.fx); s.start(t);
}
function synt(n, v) {
  const s = (f, a, l, typ, g) => ton(f, a, l, typ, (g || 0.2) * v);
  switch (n) {
    case 'tap': s(880, 0, 0.05, 'square', 0.12); break;
    case 'open': s(523, 0, 0.07, 'triangle'); s(784, 0.05, 0.09, 'triangle'); break;
    case 'close': s(659, 0, 0.06, 'triangle'); s(440, 0.05, 0.08, 'triangle'); break;
    case 'mynt': s(1318, 0, 0.06, 'square', 0.12); s(1760, 0.05, 0.12, 'square', 0.12); break;
    case 'kassa': s(1046, 0, 0.08, 'triangle', 0.25); s(1568, 0.06, 0.2, 'triangle', 0.25); brus(0, 0.05, 0.1 * v, 3000); break;
    case 'pump': for (let i = 0; i < 3; i++) s(180 + i * 30, i * 0.07, 0.07, 'sine', 0.35); break;
    case 'luft': brus(0, 0.3, 0.25 * v, 2500); break;
    case 'tvatt': brus(0, 0.35, 0.22 * v, 900); s(400, 0, 0.2, 'sine', 0.1); break;
    case 'verktyg': s(1400, 0, 0.04, 'square', 0.15); s(1100, 0.08, 0.04, 'square', 0.15); brus(0, 0.05, 0.12 * v, 4000); break;
    case 'klocka': s(1567, 0, 0.5, 'sine', 0.3); s(3134, 0, 0.3, 'sine', 0.08); break;
    case 'tuta': s(330, 0, 0.18, 'sawtooth', 0.12); s(415, 0, 0.18, 'sawtooth', 0.1); break;
    case 'motor': s(70, 0, 0.5, 'sawtooth', 0.07, 1.4); break;
    case 'bygg': s(110, 0, 0.12, 'square', 0.25, 0.6); brus(0.02, 0.15, 0.2 * v, 400); s(660, 0.16, 0.12, 'triangle'); break;
    case 'upp': [523, 659, 784, 1046].forEach((f, i) => s(f, i * 0.06, 0.12, 'square', 0.14)); break;
    case 'gava': [784, 988, 1175, 1568].forEach((f, i) => s(f, i * 0.08, 0.18, 'triangle', 0.22)); break;
    case 'stjarna': [659, 784, 988, 1318, 1568].forEach((f, i) => s(f, i * 0.07, 0.2, 'triangle', 0.22)); break;
    case 'kop': s(988, 0, 0.08, 'square', 0.15); s(1318, 0.07, 0.16, 'square', 0.15); break;
    case 'fel': s(196, 0, 0.12, 'square', 0.15); s(165, 0.1, 0.16, 'square', 0.15); break;
    case 'ladd': s(440, 0, 0.3, 'sine', 0.12, 2); break;
    default: s(660, 0, 0.06);
  }
}
// ---------- musiken ----------
// låtarna: 'dag' (lugn countryrock), 'kvall' (solnedgång). Filerna audio/music/<låt>.m4a går före syntesen.
const musik = { vill: null, spelar: null, kalla: null, timer: null };
export function spelaMusik(lat = 'dag', tvinga = false) {
  musik.vill = lat;
  if (!A.ctx) return;
  A.mus.gain.setTargetAtTime(0.45 * S.ljud.musik, A.ctx.currentTime, 0.4);
  if (musik.spelar === lat && !tvinga) return;
  stoppaMusik(false);
  musik.spelar = lat;
  const fil = A.latar[lat];
  if (fil) { slinga(fil); return; }
  las(`audio/music/${lat}.m4a`).then((b) => { A.latar[lat] = b; if (musik.spelar === lat) { stoppaMusik(false); musik.spelar = lat; slinga(b); } }).catch(() => {});
  syntSlinga(lat);
}
function slinga(b) {
  const s = A.ctx.createBufferSource(); s.buffer = b; s.loop = true; s.connect(A.mus); s.start(); musik.kalla = s;
}
function stoppaMusik(alla = true) {
  try { musik.kalla?.stop(); } catch { /* redan stoppad */ }
  musik.kalla = null; clearTimeout(musik.timer); musik.timer = null;
  if (alla) { musik.spelar = null; musik.vill = null; }
}
export function musikVolym() { if (A.ctx) A.mus.gain.setTargetAtTime(0.45 * S.ljud.musik, A.ctx.currentTime, 0.2); }
// G-dur, I–IV–V–I, med växelbas och en slidegitarr som glider upp till tonen
const ACK = [[196, 247, 294], [262, 330, 392], [294, 370, 440], [196, 247, 294]];
const MELODI = [[392, 0, 1], [440, 1, 1], [494, 2, 2], [440, 4, 1], [392, 5, 1], [330, 6, 2], [294, 8, 2], [330, 10, 1], [392, 11, 1], [440, 12, 3], [392, 15, 1]];
function syntSlinga(lat) {
  const c = A.ctx, takt = lat === 'kvall' ? 0.34 : 0.28, langd = 16 * takt;
  const spela = () => {
    if (musik.spelar !== lat || A.latar[lat]) return;
    const t0 = c.currentTime + 0.05;
    const nt = (f, at, len, typ, v, glid) => {
      const o = c.createOscillator(), gn = c.createGain(), t = t0 + at;
      o.type = typ; o.frequency.setValueAtTime(glid ? f * 0.94 : f, t); if (glid) o.frequency.linearRampToValueAtTime(f, t + 0.12);
      gn.gain.setValueAtTime(0.0001, t); gn.gain.exponentialRampToValueAtTime(v, t + 0.015); gn.gain.exponentialRampToValueAtTime(0.0001, t + len);
      o.connect(gn); gn.connect(A.mus); o.start(t); o.stop(t + len + 0.03);
    };
    for (let k = 0; k < 4; k++) {
      const [r, t, q] = ACK[k], b = k * 4 * takt;
      nt(r / 2, b, takt * 0.9, 'triangle', 0.22); nt(q / 2, b + 2 * takt, takt * 0.9, 'triangle', 0.18);
      for (let i = 0; i < 4; i++) { nt(t, b + i * takt + takt / 2, takt * 0.4, 'square', 0.035); nt(q, b + i * takt + takt / 2, takt * 0.4, 'square', 0.03); }
    }
    for (const [f, at, len] of MELODI) nt(f * (lat === 'kvall' ? 0.84 : 1), at * takt, len * takt * 0.95, 'sawtooth', 0.045, true);
    musik.timer = setTimeout(spela, langd * 1000 - 60);
  };
  spela();
}
export function tystaMusik() { stoppaMusik(true); }
