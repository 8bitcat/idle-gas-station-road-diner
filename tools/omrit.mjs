// Före- och efterbilder för omritningen: node tools/omrit.mjs <fore|efter> [regex]
//   → tools/out/omritning/<scen>-<fore|efter>.png. Samma scener båda gångerna. Sex sidor körs samtidigt.
import { chromium } from 'file:///C:/GamesProjects/car-wash-tycoon-pixel-garage/node_modules/playwright/index.mjs';
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { startServer } from './serve.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const LAGE = process.argv[2] || 'efter', RE = new RegExp(process.argv[3] || '.');
const UT = path.join(ROOT, 'tools/out/omritning'); fs.mkdirSync(UT, { recursive: true });

const pynt = [
  { k: 'dekor', d: 'palm', c: 12, r: 0 }, { k: 'dekor', d: 'kaktus', c: 12, r: 3 }, { k: 'dekor', d: 'lykta', c: 0, r: 3 },
  { k: 'dekor', d: 'blommor', c: 4, r: 3 }, { k: 'dekor', d: 'bank', c: 12, r: 9 }, { k: 'dekor', d: 'skylt', c: 10, r: 9 },
].map((o) => ({ ...o, dekor: true }));
const full = (n) => ({
  open: true, stjarnor: 7, takt: 40, tjanat: 120000, rakn: {}, bas: {}, klara: ['tanka1', 'pump2', 'diner', 'mat1', 'luft', 'pumpis', 'diesel'],
  niva: { bensin: n, kiosk: n, diner: n, luft: n, diesel: n, tvatt: n, verkstad: n, ladd: n, lastbil: n },
  personal: { pumpis: true, servitris: true, forestandare: true, mekaniker: true, tvattare: true },
  objekt: [{ k: 'kiosk', c: 0, r: 0 }, { k: 'diner', c: 6, r: 0 }, { k: 'bensin', c: 2, r: 5 }, { k: 'bensin', c: 4, r: 5 }, { k: 'diesel', c: 6, r: 5 },
    { k: 'ladd', c: 8, r: 5 }, { k: 'luft', c: 10, r: 5 }, { k: 'tvatt', c: 1, r: 8 }, { k: 'verkstad', c: 6, r: 8 }, ...pynt,
    { k: 'infart', c: 1, r: 12 }, { k: 'utfart', c: 11, r: 12 }],
});
const plan = (n) => { const m = full(n); m.objekt = m.objekt.filter((o) => o.k !== 'verkstad' && o.k !== 'tvatt').concat([{ k: 'lastbil', c: 5, r: 8 }]); return m; };
function spar() {
  const nu = Date.now(), d = new Date(), idag = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  return { v: 1, mynt: 48250, gems: 135, mack: 0, mackar: [full(9), full(16), plan(9), full(4)], dag: { datum: '', n: 0, mal: [], rakn: {} }, gava: { idx: 5, senast: idag, svit: 6, raddad: '' },
    boost: 0, guldpump: false, kop: { own: {}, tx: [] }, erbj: { roadtrip: nu - 100 * 3600e3, forstaVinst: true }, sessioner: 30, forst: nu - 9 * 864e5, sedd: nu, totalt: 150000,
    ljud: { musik: 0, ljud: 0 }, guide: { klar: true, steg: 9 }, notisVisad: true, tips: { uppgr: 1, meny: 1 }, album: { bil: 12, mc: 4, husbil: 3, pickup: 5, jeep: 1, surf: 2, taxi: 1, elbil: 1, lastbil: 1, veteran: 1, vip: 1, buss: 1, mattruck: 1 },
    handelse: { vecka: '', har: 0, tagen: false }, nick: 'Dusty Driver 42', glada: 0, kopta: 0 };
}
// fast slump så att före och efter visar samma bilar på samma plats
const SLUMP = () => { let s = 12345; Math.random = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const mackScen = (i, natt = 0) => async (p) => { await p.evaluate(([i, n]) => { globalThis.__natt = n; if (i) window.__api.bytMack(i); }, [i, natt]); await p.evaluate(() => window.__sim(40)); await p.waitForTimeout(900); await p.evaluate(() => window.__ark.stangAlla()); await p.waitForTimeout(150); };
const ruta = (namn, d) => async (p) => { await p.evaluate(([n, d]) => { globalThis.__natt = 0; window.__visa(n, d); }, [namn, d || {}]); await p.waitForTimeout(700); };
// arken: rita alla spritar i ett rutnät, ×4
const ark = (fn, W, H) => async (p) => {
  await p.evaluate(async ([src, W, H]) => {
    const G = await import('/js/sprites.js'); const D = await import('/js/data.js');
    const c = document.createElement('canvas'); c.width = W; c.height = H; c.id = 'arket';
    c.style.cssText = `position:fixed;left:0;top:0;z-index:9;width:${W * 4}px;height:${H * 4}px;image-rendering:pixelated`;
    const g = c.getContext('2d'); g.fillStyle = '#e2c48c'; g.fillRect(0, 0, W, H);
    new Function('G', 'D', 'g', src)(G, D, g); document.body.append(c);
  }, [fn, W, H]);
  await p.setViewportSize({ width: W * 4, height: H * 4 });
};
const SCENER = {
  'mack-kaktus': mackScen(0), 'mack-berg': mackScen(1), 'mack-kust': mackScen(2), 'mack-stad': mackScen(3), 'natt-kaktus': mackScen(0, 1), 'natt-stad': mackScen(3, 1),
  'placera': async (p) => { await p.evaluate(() => { globalThis.__natt = 0; window.__api.placeraNy({ k: 'luft' }, 1600); const P = window.__P(); if (P) { P.c = 9; P.r = 9; P.ok = window.__mack.kanStalla(P.obj, 9, 9); } }); await p.waitForTimeout(500); },
  'guide-start': async () => {},
  'ruta-bygg': ruta('bygg'), 'ruta-mal': ruta('mal'), 'ruta-karta': ruta('karta'), 'ruta-butik': ruta('butik'), 'ruta-meny': ruta('meny'), 'ruta-personal': ruta('personal'), 'ruta-album': ruta('album'), 'ruta-gava': ruta('gava'), 'ruta-notis': ruta('notis'),
  'ruta-besok': ruta('besok', { namn: 'Rusty Ranger 7', mack: { st: 1, stj: 8, obj: [['kiosk', 0, 0], ['diner', 6, 0], ['bensin', 2, 5], ['bensin', 4, 5], ['diesel', 6, 5], ['ladd', 8, 5], ['luft', 10, 5], ['tvatt', 1, 8], ['verkstad', 6, 8], ['dekor', 12, 3, 'kaktus'], ['dekor', 10, 9, 'skylt'], ['infart', 1, 12], ['utfart', 11, 12]], niva: { diner: 7, kiosk: 7, bensin: 7 } } }),
  'ruta-diner': ruta('station', { k: 'diner' }), 'ruta-pump': ruta('station', { k: 'bensin' }),
  'ark-bilar': ark(`let y=2;const T=['bil','taxi','elbil','pickup','jeep','veteran','surf','husbil','buss','mattruck','mc','lastbil'];
    T.forEach((t,i)=>{const f=[0xe0503a,0,0,0x4fa3a0,0x86c04a,1,0,0x5a90dc,0,1,0x5a90dc,0xe0503a][i];const h=G.fordonMatt(t,'h'),n=G.fordonMatt(t,'n');const x=(i%2)*124+2;y=2+Math.floor(i/2)*37;
    g.drawImage(G.fordon(t,f,'h',0),x,y+34-h[1]);g.drawImage(G.fordon(t,f,'n',0),x+54,y+34-n[1]);g.drawImage(G.fordon(t,f,'u',0),x+77,y+34-n[1]);if(t!=='mc'&&t!=='lastbil')g.drawImage(G.fordonSnett(t,f,true,0),x+97,y+10);});`, 250, 226),
  'ark-figurer': ark(`['pumpis','servitris','mekaniker','dieselkille','kassor','forestandare','majken','agare','chauffor'].forEach((r,i)=>{['n','h','u'].forEach((v,j)=>g.drawImage(G.figur(r,0,v,0),4+i*16,4+j*20));});
    for(let v=0;v<20;v++)g.drawImage(G.figur('forare',v,'n',v%4),4+(v%9)*16,66+Math.floor(v/9)*20);`, 150, 128),
  'ark-hus': ark(`[1,6,15].forEach((n,i)=>{g.drawImage(G.diner(n),2+i*98,2);g.drawImage(G.kiosk(n===1?1:n===6?4:15),2+i*66,76);});g.drawImage(G.verkstad(false),202,76);g.drawImage(G.verkstad(true),250,76);
    g.drawImage(G.tvattBak(),4,140);g.drawImage(G.tvattFram(0,false),4,140);g.drawImage(G.tvattBak(),42,140);g.drawImage(G.tvattFram(2,true),42,140);g.drawImage(G.lastbilsplan(),82,150);
    [1,5,15].forEach((n,i)=>{g.drawImage(G.pump('bensin',n,false,0),152+i*14,156);g.drawImage(G.pump('diesel',n,false,0),196+i*14,156);});g.drawImage(G.pump('bensin',1,true,1),240,156);g.drawImage(G.laddstolpe(false),256,156);g.drawImage(G.laddstolpe(true),268,156);g.drawImage(G.luftstation(false),280,156);`, 300, 196),
  'ark-pynt': ark(`let x=4;for(const f of [()=>G.kaktus(0),()=>G.kaktus(1),G.blommor,G.bank,G.lykta,G.skylt66,G.palm,G.gran,()=>G.sten(0),()=>G.sten(1),G.tumla]){const c=f();g.drawImage(c,x,38-c.height);x+=c.width+4;}g.drawImage(G.infart(false),4,44);g.drawImage(G.infart(true),24,44);`, 210, 68),
  'ark-ikoner': ark(`'mynt gem stjarna stjarnaTom pump kassa diner kaffe burgare paj shake pannkaka kiosk verkstad dack ladd lastbil personal karta mal gava butik kugge vanner flerspel las bock klocka boost notis ljud musik rok droppe diesel plus pil krona eld husbil mc buss mattruck veteran luft tvatt dela'.split(' ').forEach((n,i)=>g.drawImage(G.ikon(n,12),3+(i%10)*16,3+Math.floor(i/10)*16));
    ['droppe','burgare','luft','tvatt','ladd'].forEach((n,i)=>g.drawImage(G.bubbla(n),4+i*22,86));`, 162, 108),
};
const srv = await startServer(9400 + Math.floor(Math.random() * 300)), PORT = srv.address().port;
const br = await chromium.launch({ args: ['--use-angle=d3d11'] });
const ko = Object.entries(SCENER).filter(([n]) => RE.test(n)), fel = [];
async function jobb() {
  for (let e; (e = ko.shift());) {
    const [namn, gor] = e, t0 = Date.now();
    const p = await br.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: namn.startsWith('ark') ? 1 : 2, bypassCSP: true });
    p.on('pageerror', (x) => fel.push(`${namn}: ${x.message}`)); p.on('console', (m) => { if (m.type() === 'error' && !/ERR_|Failed to load/.test(m.text())) fel.push(`${namn}: ${m.text()}`); });
    await p.route(/8bitcat\.io|github\.io/, (r) => r.fulfill({ status: 503, body: '' }));
    await p.addInitScript(SLUMP);
    if (namn !== 'guide-start') await p.addInitScript((s) => { localStorage.setItem('roaddiner.spel', JSON.stringify(s)); }, spar());
    try {
      await p.goto(`http://127.0.0.1:${PORT}/?lang=sv${namn.startsWith('ark') ? '' : '&notch=1'}`);
      await p.waitForFunction(() => !!window.__api && !!window.__yta, null, { timeout: 20000 });
      await p.waitForTimeout(500); if (namn !== 'guide-start') await p.evaluate(() => window.__ark.stangAlla());
      await gor(p); await p.screenshot({ path: path.join(UT, `${namn}-${LAGE}.png`) }); console.log('✓', namn, `${((Date.now() - t0) / 1000).toFixed(1)} s`);
    } catch (x) { fel.push(`${namn}: ${x.message.split('\n')[0]}`); }
    await p.close();
  }
}
await Promise.all(Array.from({ length: 6 }, jobb));
await Promise.race([br.close(), new Promise((k) => setTimeout(k, 400))]); srv.close();   // br.close() kan ta 30 s; process.exit stänger resten
if (fel.length) console.log('FEL:\n' + fel.join('\n'));
process.exit(fel.length ? 1 : 0);
