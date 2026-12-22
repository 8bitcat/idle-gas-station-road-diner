// Skärmbilder till App Store ur riktigt spel (aldrig startbilden, APPLE-FEL B 2.3.3), stående, utan rubriker.
//   node tools/storebilder.mjs [en|sv|de…|alla] [iphone69|iphone65|ipad]
//   → app/store/skarmbilder/<språk>/iphone69-N.png (1320×2868), iphone65-N.png (1242×2688), ipad-N.png (2064×2752)
//   node tools/storebilder.mjs iap  → app/store/iap/granskning.jpg (butiken med köpen, 1206×2622)
// Bilderna: 1 Kaktushörnet fullt utbyggt med bilar, 2 en dieselpump som placeras (rutnätet), 3 Bygg, 4 Mål,
// 5 Bergspasset, 6 Vägkartan.
import { chromium } from 'file:///C:/GamesProjects/car-wash-tycoon-pixel-garage/node_modules/playwright/index.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startServer } from './serve.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORT = 9100 + Math.floor(Math.random() * 300);
const IAP = process.argv[2] === 'iap';
const ALLA = ['en', 'sv', 'de', 'fr', 'es', 'it', 'pt', 'nl', 'da', 'nb', 'fi', 'pl', 'tr', 'id', 'ms'];
const SPRAK = IAP ? ['en'] : process.argv[2] === 'alla' ? ALLA : process.argv[2] ? [process.argv[2]] : ['en', 'sv'];
const ENHET = { iphone69: { vp: [440, 956], dpr: 3 }, iphone65: { vp: [414, 896], dpr: 3 }, ipad: { vp: [1032, 1376], dpr: 2 }, iap: { vp: [402, 874], dpr: 3 } };
const ENHETER = IAP ? ['iap'] : process.argv[3] ? [process.argv[3]] : ['iphone69', 'ipad'];

// en spelare som kommit en bit: Kaktushörnet fullt utbyggt, Bergspasset öppnat
function spar() {
  const nu = Date.now(), d = new Date(), idag = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const niva = (n) => ({ bensin: n, kiosk: n, diner: n, luft: Math.max(1, n - 3), diesel: Math.max(1, n - 2), tvatt: Math.max(1, n - 4), verkstad: Math.max(1, n - 5), ladd: Math.max(1, n - 6), lastbil: 0 });
  const kaktus = {
    open: true, stjarnor: 7, takt: 40, tjanat: 120000, rakn: {}, bas: {},
    klara: ['tanka1', 'pump2', 'diner', 'mat1', 'luft', 'pumpis', 'diesel'],
    niva: niva(9), personal: { pumpis: true, servitris: true, forestandare: true },
    objekt: [
      { k: 'kiosk', c: 0, r: 0 }, { k: 'diner', c: 6, r: 0 },
      { k: 'bensin', c: 2, r: 5 }, { k: 'bensin', c: 4, r: 5 }, { k: 'diesel', c: 6, r: 5 }, { k: 'ladd', c: 8, r: 5 },
      { k: 'luft', c: 10, r: 5 }, { k: 'tvatt', c: 1, r: 8 }, { k: 'verkstad', c: 6, r: 8 },
      { k: 'dekor', d: 'palm', dekor: true, c: 12, r: 0 }, { k: 'dekor', d: 'kaktus', dekor: true, c: 12, r: 3 },
      { k: 'dekor', d: 'lykta', dekor: true, c: 0, r: 3 }, { k: 'dekor', d: 'blommor', dekor: true, c: 4, r: 3 },
      { k: 'dekor', d: 'bank', dekor: true, c: 12, r: 9 }, { k: 'dekor', d: 'skylt', dekor: true, c: 10, r: 9 },
      { k: 'infart', c: 1, r: 12 }, { k: 'utfart', c: 11, r: 12 },
    ],
  };
  const berg = {
    open: true, stjarnor: 2, takt: 300, tjanat: 0, rakn: {}, bas: {}, klara: ['tanka1', 'pump2'],
    niva: niva(4), personal: { pumpis: true },
    objekt: [
      { k: 'kiosk', c: 1, r: 1 }, { k: 'diner', c: 7, r: 1 },
      { k: 'bensin', c: 3, r: 6 }, { k: 'bensin', c: 6, r: 6 }, { k: 'diesel', c: 9, r: 6 }, { k: 'luft', c: 11, r: 8 },
      { k: 'dekor', d: 'lykta', dekor: true, c: 0, r: 4 }, { k: 'dekor', d: 'bank', dekor: true, c: 12, r: 4 },
      { k: 'infart', c: 2, r: 12 }, { k: 'utfart', c: 10, r: 12 },
    ],
  };
  return {
    v: 1, mynt: 48250, gems: 135, mack: 0, mackar: [kaktus, berg],
    dag: { datum: '', n: 0, mal: [], rakn: {} }, gava: { idx: 5, senast: idag, svit: 6, raddad: '' },
    boost: 0, guldpump: false, kop: { own: {}, tx: [] }, erbj: { roadtrip: nu - 100 * 3600e3, forstaVinst: true },
    sessioner: 30, forst: nu - 9 * 864e5, sedd: nu, totalt: 150000,
    ljud: { musik: 0, ljud: 0 }, guide: { klar: true, steg: 6 }, notisVisad: true,
    album: Object.fromEntries('bil/mc/husbil/pickup/jeep/surf/taxi/elbil/lastbil/veteran/vip/buss/mattruck'.split('/').map((k) => [k, 9])), tips: { ko: 1, meny: 1, missade: 1, natt: 1, uppgr: 1, vip: 1 },
    handelse: { vecka: '', har: 0, tagen: false }, nick: 'Dusty Driver 42', glada: 0, kopta: 0,
  };
}

const fel = [];
const srv = await startServer(PORT);
const br = await chromium.launch({ args: ['--use-angle=d3d11'] });
// sex sidor �t g�ngen: alla spr�k p� n�gon minut
const ko = SPRAK.flatMap((l) => ENHETER.map((e) => [l, e]));
const kor = async (lang, enh) => {
  const E = ENHET[enh];
  const pg = await br.newPage({ viewport: { width: E.vp[0], height: E.vp[1] }, deviceScaleFactor: E.dpr });
  pg.on('pageerror', (e) => fel.push(`${lang} ${enh}: ${e.message}`));
  await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
  await pg.route('**/appar.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
  await pg.route('**/roaddiner.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"kod":"482915","vanner":[]}' }));
  await pg.addInitScript((s) => { if (!sessionStorage.getItem('lagd')) { localStorage.setItem('roaddiner.spel', JSON.stringify(s)); sessionStorage.setItem('lagd', '1'); } }, spar());
  await pg.goto(`http://127.0.0.1:${PORT}/?lang=${lang}${enh.startsWith('iphone') || IAP ? '&notch=1' : ''}`);
  await pg.waitForFunction(() => !!window.__api && !!window.__yta, null, { timeout: 20000 });
  const ev = (f, a) => pg.evaluate(f, a);
  const stang = () => ev(() => window.__ark.stangAlla());
  await pg.waitForTimeout(400); await stang();
  const mapp = IAP ? path.join(ROOT, 'app', 'store', 'iap') : path.join(ROOT, 'app', 'store', 'skarmbilder', lang);
  fs.mkdirSync(mapp, { recursive: true });
  const bild = async (n) => { const f = path.join(mapp, `${enh}-${n}.png`); await pg.screenshot({ path: f }); console.log('✓', path.relative(ROOT, f)); };
  if (IAP) {
    await ev(() => window.__visa('butik')); await pg.waitForTimeout(400);
    await ev(() => { window.__ark.rulla(-150); });
    await pg.waitForTimeout(300);
    const png = path.join(mapp, 'granskning.png');
    await pg.screenshot({ path: png });
    const { execFileSync } = await import('node:child_process');
    execFileSync('python', ['-c', `from PIL import Image\nImage.open(r'${png}').convert('RGB').save(r'${path.join(mapp, 'granskning.jpg')}', quality=92)`]);
    fs.unlinkSync(png); console.log('✓ app/store/iap/granskning.jpg');
    await pg.close(); return;
  }
  // 1: macken full av bilar (spola fram så att kön och dinern fylls)
  await ev(() => { globalThis.__natt = 0; window.__sim(40); }); await pg.waitForTimeout(3600); await stang();
  await bild(1);
  // 2: en dieselpump placeras (rutnätet och det gröna spöket)
  await ev(() => { window.__api.placeraNy({ k: 'diesel' }, 1600); const P = window.__P(); if (P) { P.c = 9; P.r = 8; P.ok = window.__mack.kanStalla(P.obj, 9, 8); } });
  await pg.waitForTimeout(500); await bild(2);
  await ev(() => { const P = window.__P(); if (P) window.__yta('placera:nej')?.gor(); });
  // 3: Bygg
  await ev(() => window.__visa('bygg')); await pg.waitForTimeout(500); await bild(3); await stang();
  // 4: Mål
  await ev(() => window.__visa('mal')); await pg.waitForTimeout(500); await bild(4); await stang();
  // 5: Bergspasset
  await ev(() => { globalThis.__natt = 1; window.__api.bytMack(1); }); await ev(() => window.__sim(30)); await pg.waitForTimeout(3600); await stang(); await bild(5);
  // 6: Vägkartan
  await ev(() => window.__visa('karta')); await pg.waitForTimeout(500); await bild(6);
  await pg.close();
};
await Promise.all(Array.from({ length: 6 }, async () => { while (ko.length) { const [l, e] = ko.shift(); await kor(l, e).catch((x) => fel.push(`${l} ${e}: ${x.message.split('\n')[0]}`)); } }));
await Promise.race([br.close(), new Promise((k) => setTimeout(k, 400))]); srv.close();
if (fel.length) { console.log('FEL:\n' + fel.join('\n')); process.exit(1); }
process.exit(0);
