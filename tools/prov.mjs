// Prov av hela spelet: node tools/prov.mjs [nytt|gammalt]   (utan argument: som config.js NYTT, cirka 30 s, allt körs samtidigt)
//  1 utan nät: ny spelare startar, går guidens första tryck och öppnar varje ruta  2 köp med ?testkop=1  3 alla 15 språk: varje ruta utan fel
//  4 skärmstorlekar (SE, iPhone, Pro Max, iPad): inget utanför skärmen, bilder i tools/out/prov  5 bildtakt med full mack, dag och natt
import { chromium } from 'file:///C:/GamesProjects/car-wash-tycoon-pixel-garage/node_modules/playwright/index.mjs';
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { startServer } from './serve.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), UT = path.join(ROOT, 'tools/out/prov'); fs.mkdirSync(UT, { recursive: true });
const RUTOR = ['bygg', 'personal', 'mal', 'karta', 'gava', 'butik', 'meny', 'sprak', 'vanner', 'fler', 'album', 'notis', 'brist'];
const LAGE = process.argv[2];
const ALLA = ['en', 'sv', 'de', 'fr', 'es', 'it', 'pt', 'nl', 'da', 'nb', 'fi', 'pl', 'tr', 'id', 'ms'];
const srv = await startServer(9800 + Math.floor(Math.random() * 150)), PORT = srv.address().port;
const br = await chromium.launch({ args: ['--use-angle=d3d11'] }), fel = [];
const kolla = (ok, s) => { console.log(ok ? '✓' : '✗', s); if (!ok) fel.push(s); };
async function sida(namn, { w = 390, h = 844, dpr = 2, q = '', full = false } = {}) {
  const c = await br.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, bypassCSP: true }), p = await c.newPage();
  p.on('pageerror', (e) => fel.push(`${namn}: ${e.message}`));
  await p.route((u) => u.port !== String(PORT), (r) => r.abort('internetdisconnected'));
  if (LAGE) await p.addInitScript((v) => { globalThis.__nytt = v; }, LAGE === 'nytt');
  if (full) await p.addInitScript(() => localStorage.setItem('roaddiner.spel', JSON.stringify((() => { const n = { bensin: 12, kiosk: 12, diner: 12, luft: 12, diesel: 12, tvatt: 12, verkstad: 12, ladd: 12, lastbil: 5 };
    const m = () => ({ open: true, stjarnor: 7, takt: 40, tjanat: 1e5, rakn: {}, bas: {}, klara: [], niva: { ...n }, personal: { pumpis: true, servitris: true, forestandare: true, mekaniker: true, tvattare: true }, objekt: [['kiosk', 0, 0], ['diner', 6, 0], ['bensin', 2, 5], ['bensin', 4, 5], ['diesel', 6, 5], ['ladd', 8, 5], ['luft', 10, 5], ['tvatt', 1, 8], ['verkstad', 6, 8], ['infart', 1, 12], ['utfart', 11, 12]].map(([k, c, r]) => ({ k, c, r })).concat([{ k: 'dekor', d: 'palm', dekor: true, c: 12, r: 0 }, { k: 'dekor', d: 'lykta', dekor: true, c: 0, r: 3 }]) });
    const d = new Date(), i = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    return { v: 1, mynt: 5e6, gems: 500, mack: 0, mackar: [m(), m(), m(), m()], dag: { datum: '', n: 0, mal: [], rakn: {} }, gava: { idx: 5, senast: i, svit: 6, raddad: '' }, boost: 0, guldpump: false, kop: { own: {}, tx: [] }, erbj: { roadtrip: 1, forstaVinst: true }, sessioner: 30, forst: 1, sedd: Date.now(), totalt: 1e5, ljud: { musik: 0, ljud: 0 }, guide: { klar: true, steg: 9 }, notisVisad: true, handelse: { vecka: '', har: 0, tagen: false }, nick: 'Prov', glada: 0, kopta: 0 }; })())));
  await p.goto(`http://127.0.0.1:${PORT}/?${q || 'lang=sv'}`); await p.waitForFunction(() => !!window.__api && !!window.__yta, null, { timeout: 15000 }); await p.waitForTimeout(400);
  return p;
}
const oppna = (p, r) => p.evaluate(async (r) => { window.__visa(r); await new Promise((k) => setTimeout(k, 60)); const n = window.__ark.arNamn?.() ?? null; window.__ark.stangAlla(); return n; }, r);
const jobb = [
  async () => {   // nytt innehåll: allt på eller allt av (config.js NYTT)
    const p = await sida('innehåll', { full: true });
    const r = await p.evaluate(async () => { const D = await import('/js/data.js'), C = await import('/js/config.js'); globalThis.__natt = 1; window.__sim(400);
      window.__visa('mal'); await new Promise((k) => setTimeout(k, 200)); const album = !!window.__yta('album:oppna'); window.__ark.stangAlla();
      return { nytt: C.NYTT, meny: D.MENYORDNING.length, handelser: D.HANDELSER.length, milstolpar: D.MILSTOLPAR.length, album, vip: !!window.__S.album?.vip }; });
    const v = r.nytt; kolla(r.meny === (v ? 5 : 2) && r.handelser === (v ? 6 : 3) && r.milstolpar === (v ? 3 : 0) && r.album === v && (v || !r.vip), `nytt innehåll ${v ? 'på' : 'av'}: ${JSON.stringify(r)}`);
  },
  async () => {
    const p = await sida('utan nät'); let traff = 0;
    for (let i = 0; i < 40 && traff < 4; i++) {   // guiden: tryck på det som går att trycka på (inte «hoppa över»)
      const y = await p.evaluate(() => { const g = window.__guide, s = window.__S.guide; if (s.klar) return 'klar'; for (const id of ['bil:*', 'hus:kiosk', 'st:*', 'bar:bygg']) { const z = window.__yta(id); if (z) { const u = window.__U, k = innerWidth / u.W; return [(z.x + z.w / 2) * k, (z.y + z.h / 2) * k, s.steg | 0]; } } return null; });
      if (y === 'klar') break; if (y) { await p.mouse.click(y[0], y[1]); traff++; } await p.waitForTimeout(250);
    }
    const f = await p.evaluate(() => { for (let i = 0; i < 6; i++) window.__sim(20); return [window.__S.mynt, window.__S.guide.steg | 0]; });
    kolla(traff > 0 && Number.isFinite(f[0]), `utan nät: startar och går att spela (mynt ${Math.round(f[0])}, guidesteg ${f[1]})`);
    for (const r of RUTOR) await oppna(p, r); kolla(true, 'utan nät: alla rutor öppnade');
  },
  async () => {
    const p = await sida('köp', { q: 'lang=en&testkop=1', full: true });
    const ut = await p.evaluate(async () => { const före = window.__S.gems; for (const k of ['dubbel', 'natt', 'gems80']) { try { await window.__api.kop(k); } catch (e) { return String(e); } await new Promise((r) => setTimeout(r, 500)); window.__ark.stangAlla(); } return [före, window.__S.gems, Object.keys(window.__S.kop.own)]; });
    kolla(Array.isArray(ut) && ut[2].includes('dubbel'), `testköp: ${JSON.stringify(ut)}`);
    const p2 = await p.evaluate(async () => { const a = window.__M().niva.bensin, m = window.__S.mynt; window.__visa('station', { k: 'bensin' }); await new Promise((r) => setTimeout(r, 300)); const z = window.__yta('station:upp'); z?.gor(); await new Promise((r) => setTimeout(r, 200)); return [a, window.__M().niva.bensin, m > window.__S.mynt]; });
    kolla(p2[1] > p2[0], `uppgradering i stationsrutan: nivå ${p2[0]} → ${p2[1]}`);
  },
  ...[0, 1, 2].map((d) => async () => { for (const l of ALLA.filter((_, i) => i % 3 === d)) { const n0 = fel.length, p = await sida(`språk ${l}`, { q: `lang=${l}&notch=1`, full: true }); for (const r of RUTOR) await oppna(p, r); if (['de', 'fi', 'pl'].includes(l)) for (const r of ['personal', 'karta']) { await p.evaluate((r) => window.__visa(r), r); await p.waitForTimeout(350); await p.screenshot({ path: path.join(UT, `${l}-${r}.png`) }); await p.evaluate(() => window.__ark.stangAlla()); } kolla(fel.length === n0, `språk ${l}: ${RUTOR.length} rutor`); await p.context().close(); } }),
  async () => { for (const [n, w, h, dpr] of [['se', 375, 667, 2], ['mini', 375, 812, 3], ['promax', 440, 956, 3], ['ipad', 1032, 1376, 2]]) {
    const p = await sida(n, { w, h, dpr, full: true, q: `lang=de${n === 'se' || n === 'ipad' ? '' : '&notch=1'}` }); await p.evaluate(() => { globalThis.__natt = 0; window.__sim(40); }); await p.waitForTimeout(500);
    const ute = await p.evaluate(() => { const u = window.__U; return ['hud:mynt', 'hud:gems', 'hud:butik', 'hud:meny', 'bar:bygg', 'bar:gava'].filter((i) => { const z = window.__yta(i); return !z || z.x < 0 || z.y < 0 || z.x + z.w > u.W || z.y + z.h > u.H; }); });
    await p.screenshot({ path: path.join(UT, `${n}.png`) }); kolla(!ute.length, `skärm ${n} ${w}×${h}: knapparna innanför ${ute.join(' ')}`); await p.context().close(); } },
];
setTimeout(() => { console.log('✗ provet hann inte klart på 4 min'); process.exit(2); }, 240000).unref();
await Promise.all(jobb.map((f) => f().catch((e) => fel.push(e.message.split('\n')[0]))));
// bildtakten mäts för sig, när inget annat körs
{ const p = await sida('takt', { full: true, dpr: 3 }); for (const natt of [0, 1]) { const ms = await p.evaluate(async (n) => { globalThis.__natt = n; window.__sim(40); await new Promise((r) => setTimeout(r, 600)); const t = []; let s = performance.now(); for (let i = 0; i < 90; i++) { await new Promise(requestAnimationFrame); const nu = performance.now(); t.push(nu - s); s = nu; } t.sort((a, b) => a - b); return [t[45], t[85]]; }, natt); kolla(ms[0] < 20, `bildtakt ${natt ? 'natt' : 'dag'}: median ${ms[0].toFixed(1)} ms, 95 % ${ms[1].toFixed(1)} ms`); } }
await Promise.race([br.close(), new Promise((k) => setTimeout(k, 400))]); srv.close();
console.log(fel.length ? 'FEL:\n' + fel.join('\n') : 'ALLT OK'); process.exit(fel.length ? 1 : 0);
