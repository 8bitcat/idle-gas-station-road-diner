// Notiserna (grundreglerna: lokala påminnelser + push från vår egen server roaddiner.8bitcat.io).
// - Lokalt, schemalagt när appen går i bakgrunden: kassan är full (när föreståndarens timmar är slut), dagens gåva
//   (vid den tid man brukar spela, texterna roterar), veckans händelse på vägen, och en sista efter 3 och 7 dagar.
//   Högst 2 per dag, aldrig 21–08, och ingenting efter 14 dagar utan appen.
// - Frågan ställs efter första stjärnan: först spelets egen ruta (rutor.js «notis»), sedan Apples.
// - Pushkoden går till servern via vanner.reg({ token }) – servern skickar «din kompis öppnade just sin andra mack».
import { T, SPRAK, tal } from './sprak.js';
import { S, svitNu, takt, bortaTimmar, handelseNu, nastaHandelse } from './state.js';
import { MACKAR, BORTA_ANDEL } from './data.js';
import { vanner } from './vanner.js';

const KEY = 'roaddiner.notis';
const plugins = () => { try { return window.Capacitor?.isNativePlatform?.() ? window.Capacitor.Plugins || {} : {}; } catch { return {}; } };
const TESTN = (() => { try { return new URLSearchParams(location.search).has('testnotis'); } catch { return false; } })();
const LN = () => plugins().LocalNotifications || (TESTN ? { checkPermissions: async () => ({ display: 'prompt' }), requestPermissions: async () => ({ display: 'granted' }) } : null);
const PN = () => plugins().PushNotifications || null;
const DAY = 864e5;
const IDS = { kassa: 501, dag: 502, back3: 504, back7: 505, handelse: 506 };
const st8 = (h) => { try { window.stats8?.h(h); } catch { /* ingen statistik */ } };
function read() { try { return { asked: false, token: '', hour: 18, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return { asked: false, token: '', hour: 18 }; } }
const N = read();
const persistN = () => { try { localStorage.setItem(KEY, JSON.stringify(N)); } catch { /* ok */ } };

export const DAGTEXT = [
  ['The coffee is on at the diner, and your daily gift is waiting!', 'Kaffet är på i dinern, och dagens gåva väntar!'],
  ['A dusty pickup just rolled in from the desert. Your daily gift is waiting too!', 'En dammig pickup rullade just in från öknen. Dagens gåva väntar också!'],
  ['Aunt Majken saved you a stack of pancakes. Come and get your gift!', 'Faster Majken har sparat en hög pannkakor åt dig. Kom och hämta gåvan!'],
  ['The sun is up over the desert road, and the first cars are queuing.', 'Solen är uppe över ökenvägen, och de första bilarna köar redan.'],
  ['Truckers are asking for the best diner on the road. Your gift is waiting!', 'Chaufförerna frågar efter vägens bästa diner. Gåvan väntar!'],
];
function allowed(ms) { const d = new Date(ms); if (d.getHours() >= 21) { d.setDate(d.getDate() + 1); d.setHours(9, 0, 0, 0); } else if (d.getHours() < 8) d.setHours(9, 0, 0, 0); return d.getTime(); }
const at = (daysAhead, h, m = 0) => { const d = new Date(); d.setDate(d.getDate() + daysAhead); d.setHours(h, m, 0, 0); return d.getTime(); };

// alla notiser som borde ligga i kö just nu: [{ id, prio, t, body }]
export function plan(now = Date.now()) {
  const out = [], h = Math.min(20, Math.max(9, N.hour | 0));
  const dayNo = Math.floor(now / DAY);
  const med = S.mackar.map((m, i) => (m.open && m.personal.forestandare ? i : -1)).filter((i) => i >= 0);
  if (med.length) {
    const tim = bortaTimmar(), sum = med.reduce((a, i) => a + takt(i) * BORTA_ANDEL * tim * 3600, 0);
    const namn = T(MACKAR[med[0]].namn);
    out.push({ id: IDS.kassa, prio: 0, t: now + tim * 3600e3, body: T(['The till is full! {0} hours of income are waiting at {1}: {2} coins.', 'Kassan är full! {0} timmars intäkt väntar vid {1}: {2} mynt.'], tim, namn, tal(sum)) });
  }
  out.push({ id: IDS.dag, prio: 1, t: at(1, h, 5), body: T(DAGTEXT[(dayNo + 1) % DAGTEXT.length]) });
  const nh = nastaHandelse(now);
  if (nh && nh.dagar > 0 && !handelseNu(now)) out.push({ id: IDS.handelse, prio: 0, t: at(nh.dagar, 10, 0), body: T(['{0} is coming down the road! {1}', '{0} kommer längs vägen! {1}'], T(nh.h.namn), T(nh.h.text)) });
  out.push({ id: IDS.back3, prio: 2, t: at(3, h, 5), body: T(['The queue at the pumps is getting long. A welcome-back gift is waiting!', 'Kön vid pumparna börjar bli lång. En välkommen-tillbaka-gåva väntar!']) });
  out.push({ id: IDS.back7, prio: 2, t: at(7, h, 5), body: T(['Hungry drivers all along the desert road! Time to open the diner again?', 'Hungriga förare längs hela ökenvägen! Dags att öppna dinern igen?']) });
  for (const n of out) { n.t = allowed(n.t); n.title = 'Road Diner'; }
  const perDay = new Map(), keep = [];
  for (const n of out.sort((a, b) => a.prio - b.prio)) { const d = new Date(n.t).toDateString(), k = perDay.get(d) || 0; if (k < 2) { perDay.set(d, k + 1); keep.push(n); } }
  return keep.filter((n) => n.t > now && n.t < now + 14 * DAY).sort((a, b) => a.t - b.t);
}
async function granted() { const ln = LN(); if (!ln) return false; try { return (await ln.checkPermissions())?.display === 'granted'; } catch { return false; } }
async function clearLocal() { const ln = LN(); if (!ln?.cancel) return; try { await ln.cancel({ notifications: Object.values(IDS).map((id) => ({ id })) }); } catch { /* ok */ } }
async function schedule() {
  const ln = LN(); if (!ln?.schedule || N.on === false || !(await granted())) return;
  try {
    await clearLocal();
    const list = plan();
    if (list.length) await ln.schedule({ notifications: list.map((n) => ({ id: n.id, title: n.title, body: n.body, extra: { djup: n.id === IDS.kassa ? 'kassa' : 'gava' }, schedule: { at: new Date(n.t), allowWhileIdle: true } })) });
  } catch (e) { console.warn('notiser:', e?.message || e); }
}
// servern får veta att vi finns (och pushkoden om lov getts); anropas vid start och när appen kommer fram
export function tellServer() {
  try { vanner.reg({ namn: S.nick, sprak: SPRAK, rang: S.mack + 1, streak: svitNu(), ...(N.token ? { token: N.on === false ? null : N.token } : {}) }); } catch { /* inget nät */ }
}
async function registerPush() {
  const pn = PN(); if (!pn) return;
  try { const p = await pn.checkPermissions(); if (p?.receive === 'prompt') await pn.requestPermissions(); if ((await pn.checkPermissions())?.receive === 'granted') await pn.register(); } catch { /* ok */ }
}
// Apples ruta, en gång (efter spelets egen ruta)
export async function askOnce() {
  const ln = LN(); if (N.asked) return;
  N.asked = true; N.on = true; persistN();
  if (!ln) return;
  try { if ((await ln.checkPermissions())?.display === 'prompt') { const r = await ln.requestPermissions(); st8(r?.display === 'granted' ? 'notis_ja' : 'notis_nej'); } } catch { /* ok */ }
  registerPush();
}
export const canAsk = () => !N.asked && !!LN();
export function declineAsk() { N.asked = true; N.on = false; persistN(); st8('notis_nej'); }
export const notisOn = () => N.asked && N.on !== false;
export function setNotis(on) {
  N.on = !!on; persistN();
  if (on && !N.asked) askOnce(); else if (on) registerPush();
  if (!on) clearLocal();
  tellServer();
}
export function startNotify(onOpen) {
  const ln = LN(), pn = PN();
  N.hour = new Date().getHours(); persistN();
  if (ln?.addListener) ln.addListener('localNotificationActionPerformed', (a) => { st8('notis_oppnad'); onOpen?.(a?.notification?.extra?.djup || 'gava'); });
  if (pn?.addListener) {
    pn.addListener('registration', (tok) => { if (tok?.value) { N.token = tok.value; persistN(); tellServer(); } });
    pn.addListener('pushNotificationActionPerformed', (a) => { st8('notis_oppnad'); onOpen?.(a?.notification?.data?.djup || 'vanner'); });
    if (N.asked && N.on !== false) registerPush();
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) schedule(); else { clearLocal(); tellServer(); } });
  clearLocal(); tellServer();
}
export const _notis = { N, plan };
