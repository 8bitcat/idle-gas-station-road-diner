// Ritar appikonen (assets/ui/appicon.png, 1024×1024) och startbilden (assets/ui/splash.png, 2732×2732) ur tools/ikon.html.
// app/build.mjs kopierar dem till app/ios/App/App/Assets.xcassets (utan alfakanal).
import { chromium } from 'file:///C:/GamesProjects/car-wash-tycoon-pixel-garage/node_modules/playwright/index.mjs';
import { startServer } from './serve.mjs';
import fs from 'fs';
const srv = await startServer(0);
const b = await chromium.launch(); const pg = await b.newPage(); pg.on('pageerror', (e) => { console.error(e.message); process.exit(1); });
await pg.goto(`http://127.0.0.1:${srv.address().port}/tools/ikon.html`); await pg.waitForFunction(() => window.__ut, null, { timeout: 8000 });
for (const [n, f] of [['appicon', 'ikon'], ['splash', 'splash']]) { const d = await pg.evaluate((f) => window.__ut[f](), f); fs.writeFileSync(`assets/ui/${n}.png`, Buffer.from(d.split(',')[1], 'base64')); console.log('✓ assets/ui/' + n + '.png'); }
// utan alfakanal (App Store vill inte ha genomskinlighet i ikonen)
const { execFileSync } = await import('child_process');
execFileSync('python', ['-c', "from PIL import Image\nfor f in ['assets/ui/appicon.png','assets/ui/splash.png']: Image.open(f).convert('RGB').save(f)"]);
process.exit(0);
