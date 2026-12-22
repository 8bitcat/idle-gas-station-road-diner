// Road Diner – spelets nav. Du tar över Rosies gamla mack vid ökenvägen och bygger den till en vägkrog:
// bensin, diesel, el, luft, biltvätt, verkstad, kiosk och diner. Allt ställs ut fritt på tomten, och bilarna hittar
// själva vägen dit. Skärmen: instrumentbrädan överst (mynt, ädelstenar, stjärnor, butik, inställningar), macken i
// mitten och fem knappar längst ner (Bygg, Personal, Mål, Kartan, Gåvan).
import { VERSION, WEB, APP_STORE_ID, BUNDLE, STATS_APP as APPNAMN } from './config.js';
import * as st from './state.js';
import { S, M, mult, niva, antal, har, anstalld, takt, betala, tjana, raknaUpp, boostKvar, intaktF } from './state.js';
import * as D from './data.js';
import { BYGG, MACKAR, GAVOR, KOP, PERSONAL, HANDELSE_GEMS, BOOST_GEMS, BOOST_MIN, SACK_GEMS, SACK_MIN, KARAVAN_GEMS,
  nivaPris, byggPris, gemsForMynt, RUTA } from './data.js';
import * as mack from './mack.js';
import { L } from './mack.js';
import * as G from './sprites.js';
import * as ui from './ui.js';
import { g, U, F, fyll, rita, kakel, kort, knapp, matare, skriv, textW, yta, lampa, finger, darra } from './ui.js';
import * as ark from './panels.js';
import * as guide from './guide.js';
import { ljud, vacka, spelaMusik, musikVolym, tystaMusik } from './ljud.js';
import * as butik from './shop.js';
import * as notiser from './notify.js';
import { happyMoment } from './rate.js';
import { delaInbjudan } from './share.js';
import { vanner as kompisar } from './vanner.js';
import * as uppd from './appupdate.js';
import { T, tal, tid, bytSprak, kortTal } from './sprak.js';
import { known } from './font.js';

uppd.startaAppuppdatering();      // inom 15 s, annars rullar Capgo tillbaka till förra versionen
const mat = (h) => { try { window.stats8?.h(h); } catch { /* ingen statistik */ } };
// köpflödet i stats8 version 2 (rapporten p2): varifrån butiken öppnades och vad som hände med varje köp
const s8 = (f, ...a) => { try { window.stats8?.[f]?.(...a); } catch { /* ingen statistik */ } };

// ---------- start ----------
st.ladda();
const nySpelare = !(S.sessioner > 0);
S.sessioner = (S.sessioner | 0) + 1;
const dagarBorta = S.sedd ? Math.floor((Date.now() - S.sedd) / 864e5) : 0;
st.nyDag();
if (!S.nick) {
  const a = ['Dusty', 'Rusty', 'Sunny', 'Lucky', 'Speedy', 'Cactus', 'Desert', 'Neon', 'Chrome', 'Turbo', 'Happy', 'Road'];
  const b = ['Driver', 'Trucker', 'Cook', 'Pumper', 'Racer', 'Ranger', 'Rider', 'Diner', 'Boss', 'Biker'];
  const v = (l) => l[(Math.random() * l.length) | 0];
  S.nick = `${v(a)} ${v(b)} ${10 + ((Math.random() * 90) | 0)}`;
}
// spara() sätter S.sedd = nu; förra besöket behövs för borta-intäkten i forstaBilden() (annars blir den alltid 0 vid kallstart)
const seddVidStart = S.sedd;
st.spara(true);
S.sedd = seddVidStart;
try { window.stats8?.start(APPNAMN, { version: VERSION, befintlig: false, forsta: st.datum(S.forst) }); } catch { /* ok */ }
if (nySpelare) mat('ny_spelare');

ui.storlek();
mack.planera(U.W);
mack.nollstall();

// det som bara lever medan appen är öppen
// bilalbumet för den som spelat före albumet: fyll det från tankningarna som redan är räknade (rapporten s3)
if (!S.album) { S.album = {}; for (const m of S.mackar) for (const [k, v] of Object.entries(m.rakn || {})) if (k.startsWith('tank:')) S.album[k.slice(5)] = (S.album[k.slice(5)] || 0) + v; }
const spel = { meddelanden: [], visMynt: S.mynt, vanner: [], vannerLaddar: false, flerSpel: [], sett: new Set(), versionsrad: '', notadeMal: new Set(), missT: 0, gickT: 0, kopT: {}, tipsKo: [], tipsT: -1e9, flyg: [], myntPuls: 0, fira: new Set(), stjFlyg: [], stjPuls: 0 };
// tips som förklarar något visas ett i taget och lite längre, så att en ny spelare hinner läsa
function tipsa(s, farg) { if (!spel.tipsKo.some(([x]) => x === s)) spel.tipsKo.push([s, farg]); }
const kam = { x: 0, y: 0, dx: 0, dy: 0 };
let P = null;          // placering: { obj, ny, pris, c, r, ok }
let flyttlage = false;
Object.assign(window, { __spel: spel, __S: S, __M: M, __mack: mack, __L: L, __ark: ark, __guide: guide, __P: () => P, __U: U });

function meddela(s, farg = F.vit, liv = 3200) { if (spel.meddelanden.some((m) => m.s === s)) return; spel.meddelanden.push({ s, farg, t: performance.now(), liv }); if (spel.meddelanden.length > 3) spel.meddelanden.shift(); }
function oppnaLank(url) {
  const B = window.Capacitor?.Plugins?.Browser;
  if (B?.open) { B.open({ url }).catch(() => window.open(url, '_blank')); return; }
  window.open(url, '_blank');
}
const kvall = () => { const h = new Date().getHours(); return h >= 19 || h < 6; };
const allaStjarnor = () => S.mackar.reduce((a, m) => a + m.stjarnor, 0);

// ---------- händelser från macken ----------
mack.lyssna((typ, d) => {
  if (typ === 'betalt' || typ === 'tjanst' || typ === 'maltid') {
    mack.lagg({ typ: 'mynt', x: d.x, y: d.y, text: tal(d.n), liv: 1.1 });
    // några mynt flyger upp till räknaren (rapporten a4)
    if (spel.flyg.length < 10) for (let i = 0, n = typ === 'betalt' ? 3 : 2; i < n; i++) spel.flyg.push({ x: d.x + (i - 1) * 5, y: d.y, t: -i * 0.07 });
    ljud(typ === 'betalt' ? 'kassa' : 'mynt');
    if (!S.erbj.forstaVinst) { S.erbj.forstaVinst = true; mat('forsta_vinst'); }
  } else if (typ === 'missad') {
    // de första gångerna: «Kunden körde vidare» vid bilen och ett tips om vad som hjälper (rapporten m5)
    const forsta = (S.tips?.missade || 0) < 3 && allaStjarnor() < 5 && (S.guide.klar || S.guide.steg >= 2);
    if (forsta && d.x != null) mack.lagg({ typ: 'text', x: d.x, y: d.y - 14, text: T(['Drove on', 'Körde vidare']), farg: F.rod0, liv: 2.2 });
    if (forsta || (performance.now() - spel.missT > 45000 && S.guide.klar)) {
      if (forsta) { S.tips = { ...S.tips, missade: (S.tips?.missade || 0) + 1 }; st.spara(true); }
      spel.missT = performance.now();
      const pumpTips = har('bensin') && !anstalld('pumpis');
      tipsa(pumpTips
        ? T(['A customer drove on! The pump attendant fills up cars faster, or build one more pump.', 'En kund körde vidare! Pumpskötaren tankar bilarna snabbare, eller bygg en pump till.'])
        : T(['A customer drove on! More pumps bring more customers.', 'En kund körde vidare! Fler pumpar ger fler kunder.']), F.gul0);
    }
  } else if (typ === 'gick') {
    if (performance.now() - spel.gickT > 60000 && !anstalld('servitris')) { spel.gickT = performance.now(); meddela(T(['A guest got tired of waiting. Tap the orders, or hire a waitress!', 'En gäst tröttnade på att vänta. Tryck på beställningarna, eller anställ en servitris!']), F.rod0); }
  } else if (typ === 'album') {
    if (S.guide.klar) meddela(T(['New in your car album: {0}!', 'Nytt i bilalbumet: {0}!'], d === 'vip' ? 'VIP' : T(D.FORDON[d].namn)), F.tur0);
  } else if (typ === 'vip') {
    ljud('kop'); mack.lagg({ typ: 'text', x: d.x, y: d.y - 30, text: T(['VIP bonus!', 'VIP-bonus!']), farg: F.gul0, liv: 1.4 });
  } else if (typ === 'framme' && d.vip) {
    ljud('tuta');
    if ((S.tips?.vip || 0) < 2) { S.tips = { ...S.tips, vip: (S.tips?.vip || 0) + 1 }; st.spara(true); tipsa(T(['A VIP customer! Tap the car within 8 seconds for 10 times the pay.', 'En VIP-kund! Tryck på bilen inom 8 sekunder så betalar den tio gånger så mycket.']), F.gul0); }
  } else if (typ === 'framme' && d.typ === 'veteran') ljud('tuta');
  else if (typ === 'bestallning') ljud('klocka');
  else if (typ === 'start' && !d.auto) ljud(d.b.behov[0] === 'ladd' ? 'ladd' : 'pump');
});

// ---------- placering och flyttning ----------
function placeraNy(obj, pris) {
  ark.stangAlla(); flyttlage = false;
  const o = { ...obj, c: 0, r: 0 };
  const plats = mack.forslag(o);
  if (!plats) { meddela(T(['No room left! Move things to make space.', 'Ingen plats kvar! Flytta saker för att få plats.']), F.rod0); ljud('fel'); return; }
  P = { obj: o, ny: true, pris, c: plats[0], r: plats[1], ok: true };
  ljud('open');
}
function flytta(obj) { ark.stangAlla(); P = { obj, ny: false, c: obj.c, r: obj.r, ok: true }; ljud('open'); }
function placera() {
  if (!P || !P.ok) { ljud('fel'); return; }
  if (P.ny) {
    if (!betala(P.pris)) { api.brist(P.pris, placera, 'placera:ok'); return; }
    const o = { ...P.obj, c: P.c, r: P.r };
    M().objekt.push(o);
    raknaUpp('bygg');
    if (BYGG[o.k] && !niva(o.k)) M().niva[o.k] = 1;
    mat(`bygg_${o.k === 'dekor' ? 'dekor' : o.k}`);
    if (o.k !== 'dekor' && antal(o.k) === 1) happyMoment('bygg', st.forstaDag());
    mack.lagg({ typ: 'text', x: mack.cx(P.c) + 8, y: mack.cy(P.r) - 12, text: T(['Built!', 'Byggd!']), farg: F.gul0, liv: 1.2 });
    mack.fira(o);
  } else { P.obj.c = P.c; P.obj.r = P.r; }
  ljud('bygg');
  mack.ordna();
  st.spara(true);
  P = null;
}
function objektVid(c, r) {
  const lista = M().objekt;
  for (let i = lista.length - 1; i >= 0; i--) {
    const o = lista[i], [w, h] = mack.fot(o);
    if (c >= o.c && r >= o.r && c < o.c + w && r < o.r + h) return o;
  }
  return null;
}
const varldsYta = () => ({ y0: U.uppe + HUD_H, y1: U.H - U.nere - BAR_H - (visaNasta() ? NASTA_H : 0) });
function satGhost(p) {
  const [w, h] = mack.fot(P.obj), wx = p.x - kam.x, wy = p.y - kam.y - 14;
  let c = Math.round((wx - L.lx) / RUTA - w / 2), r = Math.round((wy - L.ly) / RUTA - h / 2);
  c = Math.max(0, Math.min(D.KOLS - w, c)); r = Math.max(0, Math.min(D.RADER - h, r));
  if (P.obj.k === 'infart' || P.obj.k === 'utfart') r = D.RADER - 1;
  if (c !== P.c || r !== P.r) { P.c = c; P.r = r; P.ok = mack.kanStalla(P.obj, c, r); if (P.ok) ljud('tap'); }
}

// ---------- fingret ----------
let sistY = 0, sistX = 0;
ui.lyssna({
  tryckt: (id) => guide.tryck(id),
  ljud: (n) => { vacka(); ljud(n); },
  rorelse(fas, p) {
    vacka();
    if (fas === 'ner') { sistX = p.x; sistY = p.y; finger.rull = false; }
    const dy = p.y - sistY, dx = p.x - sistX;
    sistX = p.x; sistY = p.y;
    const { y0, y1 } = varldsYta(), iVarlden = p.y >= y0 && p.y < y1;
    if (ark.oppen()) { if (fas === 'drag') ark.rulla(dy); return; }
    if (guide.blockerar() && guide.steg() !== 'placera') return;
    if (P) { if (iVarlden && (fas === 'ner' || fas === 'drag')) satGhost(p); return; }
    if (flyttlage && fas === 'upp' && !finger.drar && iVarlden) {
      const [c, r] = mack.rutaVid(p.x - kam.x, p.y - kam.y);
      const o = objektVid(c, r);
      if (o) { flytta(o); flyttlage = true; } else ljud('fel');
      return;
    }
    if (fas === 'drag' && finger.drar) { kam.dx += dx; kam.dy += dy; }
  },
});

// ---------- api till rutorna ----------
const pris = (k) => { const p = butik.priceText(k); return p && known(p) ? p : KOP[k].usd; };
function kopKlart(k) {
  if (performance.now() - (spel.kopT[k] || 0) < 4000) return;
  spel.kopT[k] = performance.now();
  ljud('kop'); mat(`kop_${k}`);
  if (['erbjudande', 'borta', 'brist', 'pass'].includes(ark.oppen())) ark.stang();
  ark.visa('beloning', { titel: T(['Thank you!', 'Tack!']), ikon: KOP[k].forbruk ? 'gem' : 'krona', text: T(KOP[k].text) });
}
const VRED = [0, 0.3, 0.55, 0.85];
const api = {
  pris,
  oppnad(namn) {
    ljud('open');
    if (namn === 'butik') { mat('butik_oppnad'); s8('butik', ark.arkData()?.plats || 'hud'); }
    if (namn === 'vanner') laddaVanner();
    if (namn === 'fler') laddaFlerSpel();
  },
  sett(k) { if (!spel.sett.has(k)) { spel.sett.add(k); mat(`erbjudande_visat_${k}`); } },
  brist(p, gor, id) { if (id) darra(id); ljud('fel'); ark.visa('brist', { pris: p, gor, fri: true }); muren(); },
  gemsFor: (brist) => gemsForMynt(brist, takt()),
  bristGems(d, gems) {
    if (S.gems < gems) { api.gemBrist(gems); return; }
    S.gems -= gems; S.mynt = Math.max(S.mynt, d.pris); st.spara(true); mat('gems_mynt');
    ark.stang(); d.gor?.();
  },
  gemBrist() { ljud('fel'); ark.stangAlla(); ark.visa('butik', { fokus: 'gems', plats: 'slut_pa_gems' }); api.sett('gems'); },
  sackMynt: () => Math.round(Math.max(100 * mult(), takt() * 60 * SACK_MIN)),
  gemBoost() { S.gems -= BOOST_GEMS; S.boost = Math.max(S.boost, Date.now()) + BOOST_MIN * 60e3; st.spara(true); ljud('upp'); mat('gems_boost'); meddela(T(['Double income for {0} minutes!', 'Dubbel intäkt i {0} minuter!'], BOOST_MIN), F.gul0); },
  gemSack() { const n = api.sackMynt(); S.gems -= SACK_GEMS; tjana(n); st.spara(true); ljud('mynt'); mat('gems_sack'); meddela(`+${tal(n)}`, F.gul0); },
  gemKaravan() { S.gems -= KARAVAN_GEMS; mack.karavan(5); st.spara(true); ljud('tuta'); mat('gems_karavan'); ark.stangAlla(); meddela(T(['A camper caravan is on its way!', 'En husbilskaravan är på väg!']), F.gul0); },
  kop(k) {
    vacka();
    const plats = ark.oppen() || 'okand', p = butik.prisInfo(k);
    s8('kopStart', k, plats);
    butik.buy(k).then((r) => {
      if (r === 'ok') s8('kop', k, p?.pris, p?.valuta, plats);
      else if (r === 'cancel') s8('kopAvbrutet', k, plats, 'avbrot');
      else if (r === 'pending') s8('kopVantar', k, plats);
      else if (r === 'error') s8('kopFel', k, plats, butik.senasteFel() || 'fel');
      if (r === 'ok') kopKlart(k);
      else if (r === 'web') meddela(T(['Purchases are in the App Store version.', 'Köpen finns i App Store-versionen.']), F.gul0);
      else if (r === 'owned') meddela(T(['You already own it.', 'Du har det redan.']));
      else if (r === 'error') meddela(T(['The purchase did not go through. Try again later.', 'Köpet gick inte igenom. Försök igen senare.']), F.rod0);
    });
  },
  aterstall() {
    s8('aterstall');
    butik.restore().then((n) => meddela(n ? T(['Purchases restored!', 'Köpen är återställda!']) : T(['Nothing to restore.', 'Inget att återställa.'])));
  },
  placeraNy, flytta,
  flyttlage() { ark.stangAlla(); flyttlage = true; P = null; },
  uppgradera(k) {
    const p = nivaPris(k, niva(k), mult());
    if (niva(k) >= ark.MAXNIVA || !betala(p)) return;
    M().niva[k]++; raknaUpp('uppgr'); ljud('upp'); st.spara(true);
    mat(`uppgr_${k}_${niva(k)}`);
    if (D.MILSTOLPAR.includes(niva(k))) {   // milstolpe: dubbel betalning och en egen firning (rapporten s1)
      spel.milstolpe = k; mat(`milstolpe_${k}_${niva(k)}`);
    }
    // rutan ligger över macken: firningen i världen väntar tills den stängs (rapporten a9); i rutan studsar nivån
    spel.fira.add(k); ark.firaNiva();
  },
  menyLas(r) {   // en ny rätt på dinerns meny (rapporten s6)
    const m = D.MENY[r];
    if (!m?.kost || M().meny?.[r] || niva('diner') < m.niva || !betala(Math.round(m.kost * mult()))) return;
    M().meny = { ...M().meny, [r]: true }; st.spara(true); ljud('bygg'); mat(`meny_${r}`);
    meddela(T(['New on the menu: {0}! Guests pay more for it.', 'Nytt på menyn: {0}! Gästerna betalar mer för den.'], T(m.namn)), F.gul0);
  },
  anstall(p) {
    if (!betala(Math.round(PERSONAL[p].pris * mult()))) return;
    M().personal[p] = true; st.spara(true); ljud('bygg'); mat(`anstall_${p}`);
    meddela(T(['{0} has started working!', '{0} har börjat jobba!'], T(PERSONAL[p].namn)), F.gron0);
  },
  taAlbum(id) {
    const sida = D.ALBUM.find((x) => x.id === id);
    S.albumTagen = S.albumTagen || {};
    if (!sida || S.albumTagen[id] || !sida.typer.every((t) => S.album?.[t])) return;
    S.albumTagen[id] = true; S.gems += D.ALBUM_GEMS; st.spara(true); ljud('gava'); mat(`album_${id}`);
    meddela(T(['Album page done! +{0} gems', 'Albumsidan är klar! +{0} ädelstenar'], D.ALBUM_GEMS), F.gul0);
  },
  taMal(id) {
    const fran = ui.ytaMed(`mal:${id}`);
    if (!st.taMal(id)) return;
    // stjärnan flyger från knappen till mätaren uppe i menyraden (rapporten a10)
    if (fran) spel.stjFlyg.push({ x: fran.x + fran.w / 2, y: fran.y + fran.h / 2, t: 0 });
    ljud('stjarna'); mat(`mal_${id}`);
    meddela(T(['A new star! +{0} gems', 'En ny stjärna! +{0} ädelstenar'], D.MAL_GEMS), F.gul0);
    happyMoment('stjarna', st.forstaDag());
    if (st.nastaMackOk()) meddela(T(['{0} is open on the map!', '{0} har öppnat på kartan!'], T(MACKAR[S.mack + 1].namn)), F.gron0);
    if (allaStjarnor() === 1 && notiser.canAsk() && !S.notisVisad) { S.notisVisad = true; st.spara(true); setTimeout(() => ark.visa('notis'), 700); }
    setTimeout(visaErbjudande, 1500); setTimeout(passErbjudande, 1700);
  },
  taDagsmal(k) { const n = st.taDagsmal(k); if (n) { ljud('gava'); mat('dagsmal'); meddela(`+${n}`, F.tur0); } },
  taHandelse() {
    const h = st.handelseNu();
    if (!h || S.handelse.tagen || S.handelse.har < h.mal) return;
    S.handelse.tagen = true; S.gems += HANDELSE_GEMS; st.spara(true); ljud('gava'); mat(`handelse_${h.id}`);
    meddela(`+${HANDELSE_GEMS}`, F.tur0);
  },
  bytMack(i) {
    if (!S.mackar[i]?.open) return;
    S.mack = i; st.spara(true); mack.nollstall(); P = null; flyttlage = false; ark.stangAlla();
    ljud('motor'); meddela(T(MACKAR[i].namn), F.gul0);
  },
  oppnaMack(i) {
    if (!st.nastaMackOk(i - 1) || !betala(MACKAR[i].pris)) return;
    S.mackar[i].open = true; mat(`mack_${i}`);
    api.bytMack(i);
    happyMoment('mack', st.forstaDag());
    ark.visa('beloning', { titel: T(MACKAR[i].namn), ikon: 'karta', text: T(['A new station down the road! Everything here pays x{0}. Your old stations keep earning if they have a manager.', 'En ny mack längs vägen! Allt här betalar x{0}. De gamla mackarna tjänar vidare om de har en föreståndare.'], tal(MACKAR[i].mult)) });
  },
  gavaMynt(i) { const gv = GAVOR[i]; return Math.round(Math.max(gv.minst * mult(), takt() * 60 * gv.min)); },
  taGava() {
    const r = st.taGava();
    if (!r) return;
    const gv = GAVOR[r.idx], f = 1 + r.bonus;
    let text;
    if (gv.typ === 'gems') { const n = Math.round(gv.n * f); S.gems += n; text = T(['{0} gems!', '{0} ädelstenar!'], n); }
    else if (gv.typ === 'boost') { const min = Math.round(gv.min * f); S.boost = Math.max(S.boost, Date.now()) + min * 60e3; text = T(['Double income for {0} minutes!', 'Dubbel intäkt i {0} minuter!'], min); }
    else { const n = Math.round(api.gavaMynt(r.idx) * f); tjana(n); text = T(['{0} coins!', '{0} mynt!'], tal(n)); }
    if (r.raddad) text += ' ' + T(['(Your streak was saved this week.)', '(Din svit räddades den här veckan.)']);
    st.spara(true); ljud('gava'); mat('gava');
    ark.visa('beloning', { titel: T(['Day {0}', 'Dag {0}'], r.idx + 1), ikon: gv.typ === 'gems' ? 'gem' : gv.typ === 'boost' ? 'boost' : 'mynt', text });
  },
  // rapporten p4: stjärnorna till nästa mack är klara men mynten räcker inte. Hur lång tid det tar i spelarens takt,
  // med Dubbel kassa (halva tiden) och med Hela vägen (dubbelt + 3 000 ädelstenar, som köper mynt i butikens kurs).
  passInfo() {
    const i = S.mack + 1;
    if (!st.nastaMackOk() || S.mackar[i]?.open || S.kop.own.allt) return null;
    const kvar = MACKAR[i].pris - S.mynt;
    if (kvar <= 0) return null;
    const v = Math.max(0.1, takt()), x2 = S.kop.own.dubbel ? 1 : 2, gemMynt = v * 30;
    return { i, namn: T(MACKAR[i].namn), kvar, sek: kvar / v, sekDubbel: S.kop.own.dubbel ? null : kvar / (v * 2), sekAllt: Math.max(0, kvar - (D.KOP.allt.gems + S.gems) * gemMynt) / (v * x2) };
  },
  erbjudande: () => (roadtripAktiv() ? { k: 'roadtrip', slut: S.erbj.roadtrip + 72 * 3600e3 } : startAktiv() ? { k: 'start', slut: S.forst + START_H * 3600e3 } : null),
  vred(k, d = 1) {
    const i = Math.max(0, VRED.findIndex((v) => Math.abs(v - S.ljud[k]) < 0.05));
    S.ljud[k] = VRED[Math.max(0, Math.min(VRED.length - 1, i + d))]; st.spara(true);
    if (k === 'musik') { musikVolym(); if (S.ljud.musik > 0) spelaMusik(kvall() ? 'kvall' : 'dag'); }
  },
  notisPa: () => notiser.notisOn(),
  notis(on) { notiser.setNotis(on); },
  notisSvar(ja) { if (ja) notiser.askOnce(); else notiser.declineAsk(); },
  sprak(k) { bytSprak(k); },
  guideIgen() { ark.stangAlla(); P = null; flyttlage = false; guide.starta(); },
  betyg() { mat('betyg_lank'); s8('betyg', 'knapp'); oppnaLank(`https://apps.apple.com/app/id${APP_STORE_ID}?action=write-review`); },
  lank(vad) { oppnaLank(`${WEB}${vad}.html`); },
  versionsrad: () => spel.versionsrad || `Road Diner ${VERSION}`,
  vanner: () => ({ kod: kompisar.kod(), lista: spel.vanner, laddar: spel.vannerLaddar }),
  delaKod() { const k = kompisar.kod(); if (k) { mat('dela'); delaInbjudan(k); } else meddela(T(['No connection right now.', 'Ingen uppkoppling just nu.'])); },
  kodTryck(s) {
    const d = ark.arkData(); if (!d) return;
    d.fel = '';
    if (s === '<') d.kod = (d.kod || '').slice(0, -1);
    else if (s === 'OK') {
      if ((d.kod || '').length !== 6) return;
      kompisar.laggTill(d.kod).then((r) => {
        if (r.ok) { ark.stang(); meddela(T(['Friend added!', 'Kompisen är tillagd!']), F.gron0); mat('van_lagg'); laddaVanner(); }
        else d.fel = r.fel === 'egen' ? T(['That is your own code.', 'Det är din egen kod.']) : r.fel === 'nat' ? T(['No connection right now.', 'Ingen uppkoppling just nu.']) : T(['No player has that code.', 'Ingen spelare har den koden.']);
      });
    } else if ((d.kod || '').length < 6) d.kod = (d.kod || '') + s;
  },
  besok(f) {
    const d = { kod: f.kod, namn: f.namn, laddar: true };
    ark.visa('besok', d); mat('besok_oppna');
    kompisar.besok(f.kod).then((r) => { d.laddar = false; if (r.ok) Object.assign(d, { mack: r.mack, gav: r.gav, namn: r.namn || f.namn }); else d.fel = r.fel; });
  },
  dricksMynt: () => dricksMynt(),
  dricks() {
    const d = ark.arkData(); if (!d || d.gav || d.skickar) return;
    d.skickar = true;
    kompisar.dricks(d.kod).then((r) => {
      d.skickar = false;
      if (r.ok) {
        d.gav = true; const n = dricksMynt();
        tjana(n); st.spara(true); ljud('kassa'); mat('dricks_gav');
        meddela(T(['Tip sent! You got {0} coins too.', 'Dricksen är skickad! Du fick också {0} mynt.'], tal(n)), F.gul0);
      } else if (r.fel === 'idag') d.gav = true;
      else meddela(T(['No connection right now.', 'Ingen uppkoppling just nu.']));
    });
  },
  flerSpel: () => spel.flerSpel,
  oppnaSpel(a) { mat('flerspel_klick'); s8('flerSpel', String(a.namn || a.id || '').toLowerCase().replace(/[^a-z0-9]+/g, '_').slice(0, 30)); oppnaLank(a.url); },
  bortaTa(dubbla, gems) {
    const d = ark.arkData(); if (!d) return;
    let n = d.mynt;
    if (dubbla) { if (S.gems < gems) { api.gemBrist(gems); return; } S.gems -= gems; n *= 2; mat('borta_dubbel'); }
    tjana(n); st.spara(true); ljud('kassa'); ark.stang();
    meddela(`+${tal(n)}`, F.gul0);
  },
};
ark.koppla(api);

// ---------- erbjudanden (G1: startpaketet en gång i 72 timmar) ----------
// rapporten p3: tiden börjar vid första muren (något kostar mer än spelaren har), inte vid starten. Erbjudandet
// kommer direkt efter rutan «Mynten räcker inte», och sedan en gång per session så länge tiden går.
function muren() {
  if (S.erbj.roadtrip || S.kop.own.roadtrip || !S.guide.klar || guide.aktiv() || allaStjarnor() < 1) return;
  S.erbj.roadtrip = Date.now(); st.spara(true); mat('roadtrip_muren');
  ark.visa('erbjudande', { k: 'roadtrip', slut: S.erbj.roadtrip + 72 * 3600e3, fri: true, mur: true });   // köas efter bristrutan
  api.sett('roadtrip');
}
function passErbjudande() {
  if (ark.oppen() || guide.aktiv() || P) return;
  const p = api.passInfo();
  if (!p || p.sek < 600 || S.erbj.pass?.[p.i]) return;   // under tio minuter kvar: inget erbjudande
  S.erbj.pass = { ...S.erbj.pass, [p.i]: Date.now() }; st.spara(true);
  ark.visa('pass', { fri: true }); mat(`pass_visat_${p.i}`); api.sett('dubbel'); api.sett('allt');
}
// rapporten p5: startpaketet de första 48 timmarna, en gång som kort och sedan överst i butiken
const START_H = 48;
const startAktiv = () => !S.kop.own.start && S.guide.klar && Date.now() < S.forst + START_H * 3600e3 && butik.finnsIButiken('start');
function visaErbjudande() {
  if (ark.oppen() || guide.aktiv() || P) return;
  if (startAktiv() && !S.erbj.startVisad && !roadtripAktiv()) {
    S.erbj.startVisad = Date.now(); st.spara(true);
    ark.visa('erbjudande', { k: 'start', slut: S.forst + START_H * 3600e3, fri: true }); api.sett('start');
    return;
  }
  if (S.kop.own.roadtrip || !S.erbj.roadtrip || spel.sett.has('roadtrip')) return;
  const slut = S.erbj.roadtrip + 72 * 3600e3;
  if (Date.now() > slut) return;
  ark.visa('erbjudande', { k: 'roadtrip', slut, fri: true });
  api.sett('roadtrip');
}
const roadtripAktiv = () => !S.kop.own.roadtrip && S.erbj.roadtrip && Date.now() < S.erbj.roadtrip + 72 * 3600e3;

// ---------- kompisar och fler spel ----------
function laddaVanner() {
  spel.vannerLaddar = true;
  const c = kompisar.cachad(); if (c) spel.vanner = c.vanner;
  kompisar.lista().then((l) => { if (l) spel.vanner = l.vanner; }).finally(() => { spel.vannerLaddar = false; });
}
// besök en väns mack (rapporten s5): min mack skickas till servern, tips från kompisar hämtas och ger mynt
const dricksMynt = () => Math.round(Math.max(40 * mult(), takt() * 90));
const minMack = () => ({ st: S.mack, stj: M().stjarnor || 0, niva: { ...M().niva }, obj: M().objekt.map((o) => [o.k, o.c, o.r, o.d || '']) });
function skickaMack() { if (kompisar.kod()) kompisar.mack(minMack()).catch(() => {}); }
function hamtaDricks() {
  if (!kompisar.kod()) return;
  kompisar.dricksTa().then((lista) => {
    if (!lista.length) return;
    const n = dricksMynt() * lista.length;
    tjana(n); st.spara(true); ljud('kassa'); mat('dricks_fick');
    const namn = String(lista[0].namn || '?').slice(0, 16);
    meddela(lista.length > 1 ? T(['{0} friends left you tips! +{1} coins', '{0} kompisar har gett dig dricks! +{1} mynt'], lista.length, tal(n)) : T(['{0} left you a tip! +{1} coins', '{0} har gett dig dricks! +{1} mynt'], namn, tal(n)), F.gul0, 4200);
  }).catch(() => {});
}
function rapportera() {
  skickaMack();
  try { kompisar.rapportera({ dag: st.datum(), stjarnor: allaStjarnor(), tips: S.dag.rakn.tank || 0, ledtradar: S.mack, streak: st.svitNu(), rang: S.mack + 1 }); } catch { /* inget nät */ }
}
const INBYGGDA = {
  6818844405: 'Pixelcity: Life Sim', 6844266864: 'Add & Conquer', 6845627013: 'Kurvkungen', 6845551031: 'Survive the Sea',
  6843474604: 'Moon Dust Inc', 6843512242: 'Last Fire', 6839119728: 'Smartphone Empire', 6840295031: 'Imperium',
  6843678986: 'Jupiter Incident', 6821125548: '8bitcat', 6840662887: '8bitcat', 6841989640: '8bitcat', 6842198520: '8bitcat',
};
const butiksLank = (id) => `https://apps.apple.com/app/id${id}?pt=129555837&ct=roaddiner-flerspel&mt=8`;
async function laddaFlerSpel() {
  if (spel.flerSpel.length) return;
  const reserv = Object.entries(INBYGGDA).filter(([, n]) => n !== '8bitcat').map(([id, namn]) => ({ id, namn, ikon: `img/more/${id}.jpg`, url: butiksLank(id) }));
  let appar = reserv;
  try { const h = window.flerspel8 && await window.flerspel8.hamta({ app: APPNAMN, bundle: BUNDLE, reserv }); if (h && h.length) appar = h; } catch { /* reserven duger */ }
  spel.flerSpel = appar.filter((a) => `${a.id}` !== `${APP_STORE_ID}`).map((a) => {
    const bild = new Image(); bild.src = a.ikon || `img/more/${a.id}.jpg`;
    return { ...a, url: butiksLank(a.id), bild };
  });
}

// ---------- guiden ----------
const SMA_KORT = ['beloning', 'borta', 'erbjudande', 'notis', 'brist', 'kod'];
guide.koppla({
  redo(id) {
    if (id === 'tanka') return [...mack.varld.stationer.values()].some((s) => s.o.k === 'bensin' && s.ko[0]?.lage === 'vantar');
    if (id === 'kassa') return mack.varld.kassaKo().length > 0;
    if (id === 'pump') return ark.oppen() === 'bygg';
    if (id === 'placera') return !!P;
    if (SMA_KORT.includes(ark.oppen())) return false;
    if (id === 'hamta') return st.aktivaMal().some((a) => a.klar) && (!ark.oppen() || ark.oppen() === 'mal');
    if (id === 'pumpis') return S.mynt >= Math.round(PERSONAL.pumpis.pris * mult()) && (!ark.oppen() || ark.oppen() === 'personal');
    return !ark.oppen() || id === 'bygg';
  },
  oppen: () => ark.oppen(),
  // engångspekaren vid dinern behövs inte med servitris, eller för den som redan har serverat
  engangHoppa: (id) => id === 'servera' && (anstalld('servitris') || S.mackar.some((m) => (m.rakn?.mat || 0) >= 3)),
  hoppaOm(id) {
    if (id === 'hamta') return allaStjarnor() >= 1;
    if (id === 'pumpis') return anstalld('pumpis') || !har('bensin');
    return false;
  },
  ventaArg: (id) => (id === 'pumpis' ? [tal(Math.round(PERSONAL.pumpis.pris * mult()))] : []),
  vidSteg(id, hoppad) {
    if (id) mat(`guide_${id}`);
    if (id === 'tanka') { mack.kundNu('bil'); return; }
    if (id === 'bygg') { const behov = byggPris('bensin', antal('bensin'), mult()) + 10; if (S.mynt < behov) { S.mynt = behov; st.spara(true); ljud('mynt'); } return; }
    if (id === null) { mat(hoppad ? 'intro_hoppad' : 'intro_klar'); if (!hoppad) meddela(T(['Good luck out on the road!', 'Lycka till ute på vägen!']), F.gul0); }
  },
});

// ---------- skärmen ----------
const HUD_H = 32, BAR_H = 44;
const BAR = [
  { id: 'bygg', ikon: 'plus', namn: ['Build', 'Bygg'], gor: () => ark.visa('bygg'), lampa: () => kanBygga() },
  { id: 'personal', ikon: 'personal', namn: ['Staff', 'Folk'], gor: () => ark.visa('personal'), lampa: () => kanAnstalla() },
  { id: 'mal', ikon: 'stjarna', namn: ['Goals', 'Mål'], gor: () => ark.visa('mal'), lampa: () => malKlart() },
  { id: 'karta', ikon: 'karta', namn: ['Map', 'Karta'], gor: () => ark.visa('karta'), lampa: () => S.mack + 1 < MACKAR.length && !S.mackar[S.mack + 1].open && st.nastaMackOk() && S.mynt >= MACKAR[S.mack + 1].pris },
  { id: 'gava', ikon: 'gava', namn: ['Gift', 'Gåva'], gor: () => ark.visa('gava'), lampa: () => st.gavaKlar() },
];
function kanBygga() {
  for (const k of D.BYGGORDNING) { const n = antal(k); if (n < BYGG[k].max && n === 0 && S.mynt >= byggPris(k, 0, mult())) return true; }
  return false;
}
const kanAnstalla = () => D.PERSONALORDNING.some((p) => !anstalld(p) && (!PERSONAL[p].bygg || har(PERSONAL[p].bygg)) && S.mynt >= PERSONAL[p].pris * mult());
const malKlart = () => st.aktivaMal().some((a) => a.klar) || st.dagsmal().some((x) => !x.tagen && x.har >= x.n) || (st.handelseNu() && !S.handelse.tagen && S.handelse.har >= st.handelseNu().mal);

// himlen och marken utanför macken (provas ur mackens egen bild)
const kantFarg = new Map();
function kanter() {
  const k = `${S.mack}/${L.W}`;
  if (kantFarg.has(k)) return kantFarg.get(k);
  const c = G.mark(S.mack, L), x = c.getContext('2d');
  const f = (yy) => { const d = x.getImageData(2, yy, 1, 1).data; return `rgb(${d[0]},${d[1]},${d[2]})`; };
  const h = G.himmel(S.mack, L.W).getContext('2d').getImageData(2, 1, 1, 1).data;
  const v = [`rgb(${h[0]},${h[1]},${h[2]})`, f(c.height - 1)]; kantFarg.set(k, v); return v;
}

// en emaljknapp med ikon och text under (instrumentbrädan, minst 44 punkter)
function hudKnapp(id, x, y, w, h, ikn, s, farg, gor) {
  const nere = finger.ner && finger.yta?.id === id, ty = ui.emalj(x, y, w, h, farg, nere);
  const tf = farg === 'tur' ? F.vit : F.blak;
  rita(G.ikon(ikn, 12), x + (w >> 1) - 6, ty + 3);
  const sw = textW(s);
  skriv(sw > w - 3 ? s.slice(0, Math.max(3, Math.floor(s.length * (w - 5) / sw))) : s, x + w / 2, ty + 15, { align: 'c', color: tf });
  yta(id, x, y, w, h, gor, { marg: 2 });
}
// mynt som flyger från macken till räknaren i en båge; räknaren studsar när de kommer fram
function ritaFlyg(dt) {
  const mal = ui.ytaMed('hud:mynt');
  if (!mal) { spel.flyg.length = 0; return; }
  const tx = mal.x + 9, ty = mal.y + 10;
  spel.flyg = spel.flyg.filter((f) => {
    f.t += dt;
    if (f.t < 0) return true;
    const k = Math.min(1, f.t / 0.6), e = k * k * (3 - 2 * k);
    const sx = kam.x + f.x, sy = kam.y + f.y;
    const x = sx + (tx - sx) * e, y = sy + (ty - sy) * e - Math.sin(k * Math.PI) * 24;
    rita(G.ikon('mynt', 12), Math.round(x - 6), Math.round(y - 6));
    if (k >= 1) { spel.myntPuls = 0.25; return false; }
    return true;
  });
  spel.myntPuls = Math.max(0, spel.myntPuls - dt);
}
function ritaStjFlyg(dt) {
  spel.stjPuls = Math.max(0, spel.stjPuls - dt);
  if (!spel.stjFlyg.length) return;
  const tx = U.bx + 3 + 112 + 6, ty = U.uppe + 8 + 5;
  spel.stjFlyg = spel.stjFlyg.filter((f) => {
    f.t += dt;
    const k = Math.min(1, f.t / 0.7), e = k * k * (3 - 2 * k);
    const x = f.x + (tx - f.x) * e + Math.sin(k * Math.PI) * 30, y = f.y + (ty - f.y) * e;
    for (let i = 1; i <= 3; i++) { const kk = Math.max(0, k - i * 0.06), ee = kk * kk * (3 - 2 * kk); fyll(Math.round(f.x + (tx - f.x) * ee + Math.sin(kk * Math.PI) * 30), Math.round(f.y + (ty - f.y) * ee), 2, 2, i === 1 ? F.gul0 : F.gul1); }
    rita(G.ikon('stjarna', 12), Math.round(x - 6), Math.round(y - 6));
    if (k >= 1) { spel.stjPuls = 0.35; return false; }
    return true;
  });
}
function ritaHud() {
  const y = U.uppe, x0 = U.bx + 3, py = y + 8;
  fyll(0, 0, U.W, y + HUD_H, F.natt3);
  fyll(0, y + HUD_H - 2, U.W, 1, F.natt1); fyll(0, y + HUD_H - 1, U.W, 1, F.kontur);
  // mynten räknar upp mjukt
  spel.visMynt += (S.mynt - spel.visMynt) * 0.2; if (Math.abs(S.mynt - spel.visMynt) < 1) spel.visMynt = S.mynt;
  const piller = (px, w, ikn, s, id, gor) => {
    kakel(px, py, w, 16, 3, F.kontur); kakel(px + 1, py + 1, w - 2, 14, 2, F.natt4);
    const puls = ikn === 'mynt' && spel.myntPuls > 0 ? 1 : 0;
    rita(G.ikon(ikn, 12), px + 3, py + 2 - puls);
    skriv(s, px + 17, py + 4, { color: F.kram0 });
    if (id) yta(id, px, py - 4, w, 24, gor, { marg: 2 });
  };
  piller(x0, 66, 'mynt', tal(spel.visMynt), 'hud:mynt', () => ark.visa('butik', { plats: 'hud_mynt' }));
  piller(x0 + 69, 40, 'gem', tal(S.gems), 'hud:gems', () => ark.visa('butik', { fokus: 'gems', plats: 'hud_gems' }));
  // stjärnmätaren: det riktiga antalet (fler än tio när macken är klar)
  const sx = x0 + 112, m = M(), K = D.STJARNOR_KRAV, visa = m.stjarnor - spel.stjFlyg.length, puls = spel.stjPuls > 0 ? Math.round(Math.sin((0.35 - spel.stjPuls) / 0.35 * Math.PI) * 2) : 0;
  rita(G.ikon('stjarna', 12), sx, py - 1 - puls);
  skriv(visa < K ? `${visa}/${K}` : `${visa}`, sx + 14, py - puls, { color: puls ? F.vit : F.gul0 });
  matare(sx, py + 12, 34, 4, visa / K, puls ? F.gul0 : F.gul1, F.natt4);
  yta('hud:stjarnor', sx, py - 4, 36, 24, () => ark.visa('mal'), { marg: 2 });
  const bw = 28, bx = U.bx + U.bw - 2 * bw - 5;
  hudKnapp('hud:butik', bx, y + 2, bw, HUD_H - 5, 'butik', T(['Shop', 'Butik']), 'tur', () => ark.visa('butik'));
  if (roadtripAktiv()) lampa(bx + bw - 3, y + 3);
  hudKnapp('hud:meny', bx + bw + 2, y + 2, bw, HUD_H - 5, 'kugge', T(['Menu', 'Meny']), 'krom', () => ark.visa('meny'));
}
// «Nästa mål» i sanden under vägen: stjärnorna och mynten mot nästa mack, ett tryck öppnar kartan
const NASTA_H = 30;
function nastaMack() { for (let i = S.mack + 1; i < MACKAR.length; i++) if (!S.mackar[i].open) return i; return -1; }
function visaNasta() {
  if (P || flyttlage || guide.blockerar() || (guide.aktiv() && (S.guide.steg | 0) < 6) || nastaMack() < 0) return false;
  const y0 = U.uppe + HUD_H, y1 = U.H - U.nere - BAR_H;
  return y1 - y0 - NASTA_H - 2 >= L.H - 12;
}
function ritaNasta() {
  if (!visaNasta()) return;
  const i = nastaMack(), mk = MACKAR[i], forra = S.mackar[i - 1];
  const w = U.bw - 8, x = U.bx + 4, y = U.H - U.nere - BAR_H - NASTA_H - 1;
  kort(x, y, w, NASTA_H - 2, 'remsa');
  skriv(T(['Next: {0}', 'Nästa: {0}'], T(mk.namn)), x + 5, y + 3, { color: F.kram0 });
  skriv(`${T(['Map', 'Karta'])} >`, x + w - 5, y + 3, { color: F.tur0, align: 'r' });
  const halv = (w - 14) >> 1, sOk = forra.stjarnor >= mk.stjarnor, mOk = S.mynt >= mk.pris;
  rita(G.ikon('stjarna', 12), x + 4, y + 13);
  matare(x + 18, y + 18, halv - 54, 4, forra.stjarnor / mk.stjarnor, sOk ? F.gron1 : F.gul1, F.natt4);
  skriv(`${Math.min(forra.stjarnor, mk.stjarnor)}/${mk.stjarnor}`, x + halv, y + 15, { color: sOk ? F.gron0 : F.gul0, align: 'r' });
  rita(G.ikon('mynt', 12), x + halv + 8, y + 13);
  const mt = `${kortTal(S.mynt)}/${kortTal(mk.pris)}`;
  const mw = Math.max(8, w - halv - 30 - textW(mt) - 4);
  matare(x + halv + 22, y + 18, mw, 4, S.mynt / mk.pris, mOk ? F.gron1 : F.gul1, F.natt4);
  // delbelöningarna som små streck på mätaren när stjärnorna är klara (turkos = kvar, mörk = hämtad)
  if (sOk) D.DELMAL.forEach(([andel], j) => { const tx = x + halv + 22 + Math.round(andel * mw); fyll(tx, y + 16, 1, 8, S.mackar[i].delmal?.[j] ? F.natt1 : F.tur0); });
  skriv(mt, x + w - 5, y + 15, { color: mOk ? F.gron0 : F.gul0, align: 'r' });
  yta('nasta:karta', x, y, w, NASTA_H - 2, () => ark.visa('karta'));
}
function ritaBar() {
  const y = U.H - U.nere - BAR_H;
  fyll(0, y, U.W, U.H - y, F.natt3); fyll(0, y, U.W, 1, F.kontur); fyll(0, y + 1, U.W, 1, F.natt1);
  if (P) {
    const w = (U.bw - 12) / 2;
    knapp('placera:nej', U.bx + 4, y + 8, w, 26, T(['Cancel', 'Avbryt']), () => { P = null; ljud('close'); }, { farg: 'krom', ljud: null });
    knapp('placera:ok', U.bx + 8 + w, y + 8, w, 26, P.ny ? T(['Place', 'Placera']) : T(['Move here', 'Flytta hit']), placera, { farg: P.ok ? 'gron' : 'gra', tryckAv: true, ljud: null });
    return;
  }
  if (flyttlage) {
    knapp('flytt:klar', U.bx + 4, y + 8, U.bw - 8, 26, T(['Done moving', 'Klar med flytten']), () => { flyttlage = false; }, { farg: 'gron' });
    return;
  }
  const n = BAR.length, gap = 3, w = Math.floor((U.bw - 8 - gap * (n - 1)) / n);
  BAR.forEach((b, i) => {
    const bx = U.bx + 4 + i * (w + gap), id = `bar:${b.id}`, nere = finger.ner && finger.yta?.id === id;
    const ty = ui.emalj(bx, y + 4, w, 36, b.id === 'gava' && st.gavaKlar() ? 'rod' : 'kram', nere);
    rita(G.ikon(b.ikon, 12), bx + (w >> 1) - 6, ty + 4);
    const s = T(b.namn), sw = textW(s);
    skriv(sw > w - 2 ? s.slice(0, Math.max(3, Math.floor(s.length * (w - 4) / sw))) : s, bx + w / 2, ty + 19, { align: 'c', color: b.id === 'gava' && st.gavaKlar() ? F.vit : F.blak });
    yta(id, bx, y + 4, w, 36, b.gor, { ljud: null });
    if (b.lampa()) lampa(bx + w - 4, y + 5);
  });
}
// pratremsor: kort besked ovanför knapparna
function ritaMeddelanden() {
  const nu = performance.now();
  spel.meddelanden = spel.meddelanden.filter((m) => nu - m.t < m.liv);
  if (spel.tipsKo.length && nu - spel.tipsT > 5500) { const [s, f] = spel.tipsKo.shift(); spel.tipsT = nu; meddela(s, f, 5200); }
  let y = U.H - U.nere - BAR_H - 6 - (visaNasta() ? NASTA_H : 0) - (P || flyttlage ? 18 : 0);
  for (let i = spel.meddelanden.length - 1; i >= 0; i--) {
    const m = spel.meddelanden[i], rader = ui.wrap(m.s, U.bw - 30).slice(0, 2);
    const w = Math.min(U.bw - 12, Math.max(...rader.map((r) => textW(r))) + 16), h = 6 + rader.length * 11;
    y -= h + 3;
    const x = (U.W - w) >> 1;
    kort(x, y, w, h, 'remsa');
    rader.forEach((r, k) => skriv(r, U.W / 2, y + 4 + k * 11, { align: 'c', color: m.farg }));
  }
}
// små brickor i himlen: boost och helgens händelse
function ritaBrickor() {
  let x = U.bx + 4;
  const y = U.uppe + HUD_H + 3;
  const bricka = (ikn, s, id, gor, c = F.kram0) => {
    const w = textW(s) + 20;
    kort(x, y, w, 15, 'remsa'); rita(G.ikon(ikn, 12), x + 3, y + 1); skriv(s, x + 16, y + 3, { color: c });
    if (id) yta(id, x, y, w, 15, gor);
    x += w + 3;
  };
  const b = boostKvar();
  if (b > 0) bricka('boost', `x2 ${tid(b / 1000)}`, null, null, F.gul0);
  if (S.kop.own.dubbel) bricka('mynt', 'x2', null, null, F.gul0);
  const h = st.handelseNu();
  if (h && !S.handelse.tagen) bricka(h.typ, `${Math.min(S.handelse.har, h.mal)}/${h.mal}`, 'hud:handelse', () => ark.visa('mal'), F.tur0);
}
function ritaPlaceringsText() {
  if (!P && !flyttlage) return;
  const s = P ? (P.ok ? T(['Drag to choose a spot', 'Dra för att välja plats']) : T(['The cars can\'t get there', 'Bilarna kommer inte dit'])) : T(['Tap something to move it', 'Tryck på något för att flytta det']);
  const w = textW(s) + 16, x = (U.W - w) >> 1, y = U.H - U.nere - BAR_H - 20;
  kort(x, y, w, 16, 'remsa');
  skriv(s, U.W / 2, y + 4, { align: 'c', color: P && !P.ok ? F.rod0 : F.kram0 });
}

function kamera() {
  const { y0, y1 } = varldsYta(), hojd = y1 - y0;
  const maxX = Math.max(0, L.W - U.W), maxY = Math.max(0, L.H - hojd);
  kam.dx = Math.max(-maxX, Math.min(0, kam.dx)); kam.dy = Math.max(-maxY, Math.min(0, kam.dy));
  kam.x = (L.W <= U.W ? (U.W - L.W) >> 1 : 0) + Math.round(kam.dx);
  kam.y = y0 + (L.H <= hojd ? (hojd - L.H) >> 1 : 0) + Math.round(kam.dy);
}

// ---------- bildrutan ----------
let sista = performance.now(), andraKvar = 0, sparT = 0, minutT = 0, vanT = 290, vanN = 1;
function ruta(nu) {
  const dt = Math.min(0.1, (nu - sista) / 1000), t = nu / 1000;
  sista = nu;
  mack.steg(dt);
  andraKvar += st.andraMackar(dt);
  if (andraKvar >= 1) { const n = Math.floor(andraKvar); andraKvar -= n; S.mynt += n; S.totalt += n; }
  st.mataTakt();
  if ((sparT += dt) > 5) { sparT = 0; st.spara(); }
  if ((vanT += dt) > 300) { vanT = 0; hamtaDricks(); if ((vanN = (vanN + 1) % 2) === 0) skickaMack(); }
  if ((minutT += dt) > 30) { minutT = 0; if (st.nyDag()) meddela(T(['A new day on the road! New daily goals.', 'En ny dag på vägen! Nya dagsmål.']), F.tur0); }
  // nya klara mål: en remsa en gång
  // första gången en uppgradering går att köpa: säg en gång att stationen ska tryckas på
  if (S.guide.klar && !S.tips?.uppgr && !P && D.BYGGORDNING.some((k) => har(k) && niva(k) < D.MAXNIVA && S.mynt >= nivaPris(k, niva(k), mult()))) {
    S.tips = { ...S.tips, uppgr: true }; st.spara(true);
    tipsa(T(['A green tag means you can upgrade. Tap the station to make it faster!', 'En grön lapp betyder att du kan uppgradera. Tryck på stationen för att göra den snabbare!']), F.gron0);
  }
  // första gången en ny rätt går att köpa till menyn: säg det en gång (rapporten s6)
  if (S.guide.klar && !S.tips?.meny && !P && har('diner') && D.MENYORDNING.some((r) => D.MENY[r].kost && !M().meny?.[r] && niva('diner') >= D.MENY[r].niva && S.mynt >= D.MENY[r].kost * mult())) {
    S.tips = { ...S.tips, meny: true }; st.spara(true);
    tipsa(T(['A new dish can go on the diner menu! Tap the diner to add it.', 'En ny rätt kan komma på dinerns meny! Tryck på dinern för att lägga till den.']), F.gul0);
  }
  // uppgraderingar som väntar på att rutan stängs: studs, damm och stjärnor, och «Nivå N» över stationen
  if (spel.fira.size && !ark.oppen()) {
    for (const k of spel.fira) M().objekt.filter((o) => o.k === k).forEach((o, i) => {
      mack.fira(o);
      if (!i) mack.lagg({ typ: 'text', x: mack.cx(o.c), y: mack.cy(o.r) - 16, text: T(['Level {0}', 'Nivå {0}'], niva(k)), farg: F.gul0, liv: 1.2 });
    });
    spel.fira.clear(); ljud('stjarna');
    if (spel.milstolpe) {
      const k = spel.milstolpe; spel.milstolpe = null;
      for (const o of M().objekt) if (o.k === k) setTimeout(() => mack.fira(o), 350);
      setTimeout(() => ljud('gava'), 350);
      meddela(T(['Milestone! {0} now pays double!', 'Milstolpe! {0} betalar nu dubbelt!'], T(BYGG[k].namn)), F.gul0, 4200);
    }
  }
  // första kvällen: säg vad natten ger (rapporten s4)
  if (!S.tips?.natt && S.guide.klar && mack.natt()) {
    S.tips = { ...S.tips, natt: true }; st.spara(true);
    tipsa(T(['Evening on the road! The neon is on, and night drivers pay 25% more.', 'Kväll på vägen! Neonskyltarna lyser och nattbilisterna betalar 25 % mer.']), F.tur0);
  }
  // delbelöningar på vägen mot nästa mack (rapporten m9)
  { const i = nastaMack();
    if (i > 0 && S.mackar[i - 1].stjarnor >= MACKAR[i].stjarnor) {
      const nm = S.mackar[i]; nm.delmal = nm.delmal || [];
      D.DELMAL.forEach(([andel, gems], j) => {
        if (nm.delmal[j] || S.mynt < Math.round(andel * MACKAR[i].pris)) return;
        nm.delmal[j] = true; S.gems += gems; st.spara(true); ljud('gava'); mat(`delmal_${MACKAR[i].id}_${j + 1}`);
        meddela(T(['On the way to {0}: +{1} gems!', 'På väg mot {0}: +{1} ädelstenar!'], T(MACKAR[i].namn), gems), F.tur0);
      });
    } }
  // första gången det står en kö vid en station: förklara siffran en gång (rapporten m5)
  if (!S.tips?.ko && (S.guide.klar || S.guide.steg >= 2) && [...mack.varld.stationer.values()].some((x) => x.ko.length > 1)) {
    S.tips = { ...S.tips, ko: true }; st.spara(true);
    tipsa(T(['The number by a pump is how many cars are waiting in line for it.', 'Siffran vid en pump är hur många bilar som står i kö till den.']), F.tur0);
  }
  for (const a of st.aktivaMal()) if (a.klar && !spel.notadeMal.has(a.mal.id)) { spel.notadeMal.add(a.mal.id); if (S.guide.klar) { meddela(T(['Goal done! Collect your star in Goals.', 'Målet klart! Hämta stjärnan under Mål.']), F.gul0); ljud('stjarna'); } }

  // ritar
  kamera();
  const [himmel, mark] = kanter();
  fyll(0, 0, U.W, U.H, mark);
  fyll(0, 0, U.W, kam.y + 2, himmel); if (mack.nattNiva() > 0) { g.globalAlpha = mack.nattNiva(); fyll(0, 0, U.W, kam.y + 2, '#181338'); g.globalAlpha = 1; }
  const bygg = !!P || flyttlage;
  mack.ritaVarld(kam, t, {
    rutnat: bygg ? { ghost: P ? { obj: P.obj, c: P.c, r: P.r, ok: P.ok } : null } : null,
    flyttar: P && !P.ny ? P.obj : null, bygglage: bygg, lappar: !guide.aktiv() || (S.guide.steg | 0) >= 6,
    ljud: (n) => ljud(n),
    oppna: (k, obj) => { if (BYGG[k]) ark.visa('station', { k, obj }); },
  });
  if (P) {
    const o = { ...P.obj, c: P.c, r: P.r };
    if (o.k === 'infart' || o.k === 'utfart') rita(G.infart(o.k === 'utfart'), kam.x + L.lx + o.c * RUTA, kam.y + L.ly + o.r * RUTA + 2);
    else mack.ritaObjekt(o, kam.x, kam.y, t, (y, f) => f(), true);
    // en blinkande kant runt rutorna, grön där det går att ställa och röd där det inte går (rapporten a3)
    const [fw, fh] = mack.fot(o), gx = kam.x + L.lx + o.c * RUTA, gy = kam.y + L.ly + o.r * RUTA, gw = fw * RUTA, gh = fh * RUTA;
    const kant = P.ok ? (Math.floor(t * 3) % 2 ? F.gron0 : F.gron1) : (Math.floor(t * 4) % 2 ? F.rod0 : F.rod1);
    for (const [x, y, w, h] of [[gx - 1, gy - 1, gw + 2, 2], [gx - 1, gy + gh - 1, gw + 2, 2], [gx - 1, gy - 1, 2, gh + 2], [gx + gw - 1, gy - 1, 2, gh + 2]]) fyll(x, y, w, h, kant);
    for (const [x, y] of [[gx - 2, gy - 2], [gx + gw - 1, gy - 2], [gx - 2, gy + gh - 1], [gx + gw - 1, gy + gh - 1]]) fyll(x, y, 3, 3, F.kontur);
  }
  if (!bygg) ritaBrickor();
  ritaNasta();
  ritaHud();
  ritaFlyg(dt);
  ritaBar();
  ritaPlaceringsText();
  ritaMeddelanden();
  ark.ritaArk(t);
  ritaStjFlyg(dt);
  guide.rita(t);
  ui.ytorKlara();
  requestAnimationFrame(ruta);
}

// ---------- appen: storlek, bakgrund, köp, notiser, version ----------
addEventListener('resize', () => { ui.storlek(); mack.planera(U.W); mack.ordna(); kantFarg.clear(); });
let doldT = 0;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { doldT = Date.now(); st.spara(true); rapportera(); tystaMusik(); return; }
  if (S.ljud.musik > 0) spelaMusik(kvall() ? 'kvall' : 'dag');
  if (Date.now() - doldT > 30 * 60e3) { S.sessioner++; st.spara(true); }
  visaBorta(300);
});
function visaBorta(minSek) {
  const res = st.bortaIntakt();
  if (guide.aktiv() || res.sek < minSek) return;
  if (res.mynt > 0) { ark.visa('borta', { ...res }); mat('borta_intakt'); }
  else if (res.fullSek > 3600 && !anstalld('forestandare') && allaStjarnor() >= 2) meddela(T(['Hire a manager to earn while you are away!', 'Anställ en föreståndare så tjänar du även när du är borta!']), F.gul0);
  S.sedd = Date.now();
}
butik.startShop((k) => k && kopKlart(k));
notiser.startNotify((djup) => {
  if (djup === 'gava' && st.gavaKlar()) ark.visa('gava');
  else if (djup === 'vanner') ark.visa('vanner');
});
function lasVersion() {
  uppd.appinfo().then((info) => {
    spel.versionsrad = ['Road Diner ' + info.spel, info.app && 'app ' + info.app, info.vantar && T(['update ready', 'uppdatering klar'])].filter(Boolean).join(' · ');
  }).catch(() => {});
}
uppd.vidAppinfo(lasVersion); lasVersion();
spelaMusik(kvall() ? 'kvall' : 'dag');

// första bilden: guiden för nya spelare, annars borta-intäkten, välkommen tillbaka och dagens gåva
(function forstaBilden() {
  if (nySpelare || !S.guide.klar) {
    if (nySpelare) S.guide = { klar: false, steg: 0 };
    guide.starta();
    return;
  }
  if (st.gavaKlar()) ark.visa('gava');
  visaBorta(300);
  if (dagarBorta >= 3) {
    const n = Math.round(Math.max(200 * mult(), takt() * 60 * 30));
    tjana(n); st.spara(true); mat('valkommen_tillbaka');
    ark.visa('beloning', { titel: T(['Welcome back!', 'Välkommen tillbaka!']), ikon: 'gava', text: T(['The truckers missed you! A welcome-back gift: {0} coins.', 'Chaufförerna har saknat dig! En välkommen tillbaka-gåva: {0} mynt.'], tal(n)) });
  }
  setTimeout(visaErbjudande, 2500); setTimeout(passErbjudande, 2700);
})();
Object.assign(window, { __yta: ui.ytaMed, __sim(sek) { for (let i = 0; i < sek * 30; i++) mack.steg(1 / 30); }, __api: api, __visa: ark.visa });
void intaktF; void kam; void D;
requestAnimationFrame(ruta);
