var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// src/index.js
import { DurableObject } from "cloudflare:workers";
var APPSTORE = "https://apps.apple.com/app/id6850287089";
var TILLATNA = /* @__PURE__ */ new Set(["capacitor://localhost", "https://roaddiner.8bitcat.io"]);
var LOKALT = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;
function cors(req) {
  const o = req.headers.get("origin") || "";
  const h = { "access-control-allow-methods": "GET, POST, OPTIONS", "access-control-allow-headers": "content-type", "access-control-max-age": "86400", vary: "origin" };
  if (TILLATNA.has(o) || LOKALT.test(o)) h["access-control-allow-origin"] = o;
  return h;
}
__name(cors, "cors");
var ID_RE = /^[0-9A-Za-z-]{16,64}$/;
var KOD_RE = /^[0-9]{6}$/;
var TOKEN_RE = /^[0-9a-f]{64,200}$/i;
var DAG_RE = /^\d{4}-\d{2}-\d{2}$/;
var MIN = 6e4;
var H = 36e5;
var DAG = 24 * H;
var MAX_VANNER = 30;
var INNE = 5 * MIN;
var TB1 = 3 * DAG;
var TB2 = 7 * DAG;
var TB3 = 14 * DAG;
var GLOM = 180 * DAG;
var PER_VARV = 40;
var TITEL = "Road Diner";
var SPRAK = /* @__PURE__ */ new Set(["en", "sv", "de", "fr", "es", "it", "pt", "nl", "da", "nb", "fi", "pl", "tr", "id", "ms"]);
var TEXT = {
  van: {
    en: /* @__PURE__ */ __name((n, t) => `${n} filled up ${t} vehicles at their road stop. Can you beat that?`, "en"),
    sv: /* @__PURE__ */ __name((n, t) => `${n} har tankat ${t} fordon p\xE5 sin mack. Kan du sl\xE5 det?`, "sv"),
    de: /* @__PURE__ */ __name((n, t) => `${n} hat an der Tankstelle ${t} Fahrzeuge betankt. Schaffst du mehr?`, "de"),
    fr: /* @__PURE__ */ __name((n, t) => `${n} a fait le plein de ${t} v\xE9hicules \xE0 sa station. Tu fais mieux ?`, "fr"),
    es: /* @__PURE__ */ __name((n, t) => `${n} ha llenado ${t} veh\xEDculos en su gasolinera. \xBFPuedes superarlo?`, "es"),
    it: /* @__PURE__ */ __name((n, t) => `${n} ha fatto il pieno a ${t} veicoli alla sua stazione. Riesci a fare meglio?`, "it"),
    pt: /* @__PURE__ */ __name((n, t) => `${n} abasteceu ${t} ve\xEDculos no seu posto. Voc\xEA consegue superar?`, "pt"),
    nl: /* @__PURE__ */ __name((n, t) => `${n} heeft ${t} voertuigen getankt bij het tankstation. Kun jij dat verslaan?`, "nl"),
    da: /* @__PURE__ */ __name((n, t) => `${n} har tanket ${t} k\xF8ret\xF8jer p\xE5 sin tank. Kan du sl\xE5 det?`, "da"),
    nb: /* @__PURE__ */ __name((n, t) => `${n} har fylt ${t} kj\xF8ret\xF8y p\xE5 stasjonen sin. Klarer du \xE5 sl\xE5 det?`, "nb"),
    fi: /* @__PURE__ */ __name((n, t) => `${n} on tankannut ${t} ajoneuvoa asemallaan. Pystytk\xF6 parempaan?`, "fi"),
    pl: /* @__PURE__ */ __name((n, t) => `${n}: ${t} zatankowanych pojazd\xF3w na stacji. Pobijesz to?`, "pl"),
    tr: /* @__PURE__ */ __name((n, t) => `${n} istasyonunda ${t} araca yak\u0131t verdi. Ge\xE7ebilir misin?`, "tr"),
    id: /* @__PURE__ */ __name((n, t) => `${n} sudah mengisi ${t} kendaraan di pomnya. Bisa kalahkan?`, "id"),
    ms: /* @__PURE__ */ __name((n, t) => `${n} telah mengisi ${t} kenderaan di stesennya. Boleh kamu atasi?`, "ms")
  },
  // «vi saknar dig» (grundregel 15): steg 1 efter 3 dagar, 2 efter 7, 3 efter 14. Spelet ger en välkommen-tillbaka-gåva.
  tillbaka: {
    en: /* @__PURE__ */ __name(() => "Cars are queuing at your pumps, and a welcome-back gift is waiting at the diner!", "en"),
    sv: /* @__PURE__ */ __name(() => "Bilarna k\xF6ar vid dina pumpar, och en v\xE4lkommen tillbaka-g\xE5va v\xE4ntar i dinern!", "sv"),
    de: /* @__PURE__ */ __name(() => "An deinen Zapfs\xE4ulen stehen Autos Schlange, und im Diner wartet ein Willkommensgeschenk!", "de"),
    fr: /* @__PURE__ */ __name(() => "Les voitures font la queue \xE0 tes pompes, et un cadeau de retour t'attend au diner !", "fr"),
    es: /* @__PURE__ */ __name(() => "Los coches hacen cola en tus surtidores, \xA1y te espera un regalo de bienvenida en el diner!", "es"),
    it: /* @__PURE__ */ __name(() => "Le auto sono in fila alle tue pompe e un regalo di bentornato ti aspetta al diner!", "it"),
    pt: /* @__PURE__ */ __name(() => "Os carros est\xE3o na fila das suas bombas, e um presente de volta espera no diner!", "pt"),
    nl: /* @__PURE__ */ __name(() => "Er staan auto's in de rij bij je pompen, en er wacht een welkom-terug-cadeau in de diner!", "nl"),
    da: /* @__PURE__ */ __name(() => "Bilerne st\xE5r i k\xF8 ved dine standere, og en velkommen-tilbage-gave venter i dineren!", "da"),
    nb: /* @__PURE__ */ __name(() => "Bilene st\xE5r i k\xF8 ved pumpene dine, og en velkommen-tilbake-gave venter i dineren!", "nb"),
    fi: /* @__PURE__ */ __name(() => "Autot jonottavat pumpuillasi, ja tervetuliaislahja odottaa dineriss\xE4!", "fi"),
    pl: /* @__PURE__ */ __name(() => "Auta czekaj\u0105 w kolejce do twoich dystrybutor\xF3w, a w barze czeka prezent na powr\xF3t!", "pl"),
    tr: /* @__PURE__ */ __name(() => "Pompalar\u0131nda arabalar s\u0131rada, lokantada bir d\xF6n\xFC\u015F hediyesi bekliyor!", "tr"),
    id: /* @__PURE__ */ __name(() => "Mobil-mobil antre di pompamu, dan hadiah selamat datang kembali menunggu di diner!", "id"),
    ms: /* @__PURE__ */ __name(() => "Kereta sedang beratur di pam kamu, dan hadiah selamat kembali menanti di diner!", "ms")
  }
};
var text = /* @__PURE__ */ __name((typ, sprak, ...a) => (TEXT[typ][sprak] || TEXT[typ].en)(...a), "text");
function veckaAv(dag) {
  const d = /* @__PURE__ */ new Date(dag + "T12:00:00Z");
  d.setUTCDate(d.getUTCDate() - (d.getUTCDay() + 6) % 7);
  return d.toISOString().slice(0, 10);
}
__name(veckaAv, "veckaAv");
var b64url = /* @__PURE__ */ __name((s) => {
  s = String(s).replace(/-/g, "+").replace(/_/g, "/");
  while (s.length % 4) s += "=";
  return new TextDecoder().decode(Uint8Array.from(atob(s), (c) => c.charCodeAt(0)));
}, "b64url");
var jwsBody = /* @__PURE__ */ __name((jws) => {
  const p = String(jws || "").split(".");
  if (p.length !== 3) return null;
  try {
    return JSON.parse(b64url(p[1]));
  } catch {
    return null;
  }
}, "jwsBody");
function asnLas(t) {
  let d;
  try {
    d = JSON.parse(t);
  } catch {
    return null;
  }
  const p = jwsBody(d && d.signedPayload);
  if (!p || typeof p.notificationType !== "string") return null;
  const tr = jwsBody(p.data && p.data.signedTransactionInfo) || {};
  const s = /* @__PURE__ */ __name((v, n = 80) => v == null ? null : String(v).slice(0, n), "s");
  return {
    uuid: s(p.notificationUUID),
    typ: s(p.notificationType, 40),
    sub: s(p.subtype, 40),
    miljo: s(p.data && p.data.environment, 20),
    produkt: s(tr.productId),
    trans: s(tr.transactionId),
    orig: s(tr.originalTransactionId),
    pris: Number.isFinite(+tr.price) ? +tr.price : null,
    valuta: s(tr.currency, 3),
    land: s(tr.storefront, 3)
  };
}
__name(asnLas, "asnLas");
var heltal = /* @__PURE__ */ __name((v, min, max) => Math.max(min, Math.min(max, Math.round(+v || 0))), "heltal");
var namnRen = /* @__PURE__ */ __name((v) => String(v ?? "").replace(/[^\p{L}\p{N} '.\-]/gu, "").replace(/\s+/g, " ").trim().slice(0, 24), "namnRen");
function rangRen(v) {
  if (typeof v === "number" && Number.isFinite(v)) return heltal(v, 0, 9999);
  if (typeof v === "string") return namnRen(v) || null;
  return null;
}
__name(rangRen, "rangRen");
function tzRen(v) {
  if (typeof v === "number" && Number.isFinite(v)) return String(heltal(v, -840, 720));
  const s = String(v ?? "");
  if (s.length <= 40 && /^[A-Za-z_]+(\/[A-Za-z0-9_+\-]+){0,2}$/.test(s)) {
    try {
      new Intl.DateTimeFormat("en-CA", { timeZone: s });
      return s;
    } catch {
    }
  }
  return "0";
}
__name(tzRen, "tzRen");
function lokal(nu, tz) {
  if (!/^-?\d+$/.test(tz || "")) {
    try {
      const p = new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hourCycle: "h23" }).formatToParts(new Date(nu));
      const g = /* @__PURE__ */ __name((t) => p.find((x) => x.type === t).value, "g");
      return { h: +g("hour") % 24, dag: `${g("year")}-${g("month")}-${g("day")}` };
    } catch {
      tz = "0";
    }
  }
  const d = new Date(nu - +tz * 6e4);
  return { h: d.getUTCHours(), dag: d.toISOString().slice(0, 10) };
}
__name(lokal, "lokal");
var dagOk = /* @__PURE__ */ __name((dag, nu) => DAG_RE.test(dag) && [-1, 0, 1].some((k) => new Date(nu + k * DAG).toISOString().slice(0, 10) === dag), "dagOk");
var jwt = null;
var jwtT = 0;
var b64u = /* @__PURE__ */ __name((buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""), "b64u");
async function apnsJwt(env) {
  const s = Math.floor(Date.now() / 1e3);
  if (jwt && s - jwtT < 50 * 60) return jwt;
  const pem = String(env.APNS_KEY || "").replace(/-----[^-]+-----/g, "").replace(/\s+/g, "");
  const der = Uint8Array.from(atob(pem), (c) => c.charCodeAt(0));
  const key = await crypto.subtle.importKey("pkcs8", der, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  const enc = /* @__PURE__ */ __name((o) => b64u(new TextEncoder().encode(JSON.stringify(o))), "enc");
  const h = enc({ alg: "ES256", kid: env.APNS_KEY_ID }), k = enc({ iss: env.TEAM_ID, iat: s });
  const sig = await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, key, new TextEncoder().encode(`${h}.${k}`));
  jwt = `${h}.${k}.${b64u(sig)}`;
  jwtT = s;
  return jwt;
}
__name(apnsJwt, "apnsJwt");
async function skickaPush(env, token, body, typ) {
  if (!env.APNS_KEY) return { status: 0, reason: "ingen APNS_KEY" };
  try {
    const r = await fetch(`https://api.push.apple.com/3/device/${token}`, {
      method: "POST",
      headers: {
        authorization: `bearer ${await apnsJwt(env)}`,
        "apns-topic": env.TOPIC,
        "apns-push-type": "alert",
        "apns-priority": "5",
        "apns-expiration": String(Math.floor(Date.now() / 1e3) + 6 * 3600),
        "apns-collapse-id": typ,
        "content-type": "application/json"
      },
      body: JSON.stringify({ aps: { alert: { title: TITEL, body }, sound: "default" }, djup: "dagens", typ })
    });
    if (r.status === 200) return { status: 200 };
    const f = await r.json().catch(() => ({}));
    return { status: r.status, reason: f.reason || "" };
  } catch (e) {
    return { status: 0, reason: String(e) };
  }
}
__name(skickaPush, "skickaPush");
var borta = /* @__PURE__ */ __name((r) => r.status === 410 || /BadDeviceToken|DeviceTokenNotForTopic|Unregistered/.test(r.reason || ""), "borta");
var hubOf = /* @__PURE__ */ __name((env) => env.HUB.get(env.HUB.idFromName("hub")), "hubOf");
async function kompisPush(env, namn, tips, lista) {
  const res = await Promise.all(lista.map((p) => skickaPush(env, p.token, text("van", p.sprak, namn, tips), "van")));
  const bort = lista.filter((p, i) => borta(res[i])).map((p) => p.token);
  if (bort.length) await hubOf(env).glomToken(bort);
  return res;
}
__name(kompisPush, "kompisPush");
async function tillbaka(env, nu) {
  const hub = hubOf(env);
  await hub.rensa(nu);
  const lista = await hub.plan(nu, null);
  const res = await Promise.all(lista.map((p) => skickaPush(env, p.token, text("tillbaka", p.sprak), "tillbaka")));
  await hub.tbKlart(lista.filter((p, i) => res[i].status === 200).map((p) => ({ kod: p.kod, steg: p.steg })), nu);
  const bort = lista.filter((p, i) => borta(res[i])).map((p) => p.token);
  if (bort.length) await hub.glomToken(bort);
}
__name(tillbaka, "tillbaka");
function landning(kod) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="apple-itunes-app" content="app-id=6850287089"><meta name="robots" content="noindex"><title>Road Diner</title>
<style>html,body{height:100%;margin:0}body{background:#2a1c1e;color:#fff8ec;font:17px/1.5 Georgia,'Times New Roman',serif;display:flex;align-items:center;justify-content:center;text-align:center}
main{padding:32px 24px;max-width:360px}h1{font-size:28px;margin:0 0 8px;letter-spacing:.5px}p{margin:0 0 20px;color:#d9c7a8}
.kod{font:700 34px/1 ui-monospace,Menlo,monospace;letter-spacing:6px;color:#4fb3d9;margin:0 0 28px}
a.knapp{display:block;background:#4fb3d9;color:#2a2233;text-decoration:none;font-weight:700;padding:15px 20px;border-radius:12px;margin:0 0 18px}
a.lank{color:#e8c48a;font-size:15px}</style></head><body><main>
<h1>Road Diner</h1><p>A friend wants you to dig with them under the meadow of Road Diner.</p>
<div class="kod">${kod}</div>
<a class="knapp" href="roaddiner://v/${kod}">Open Road Diner</a>
<a class="lank" href="${APPSTORE}">Don't have the game? Get it on the App Store</a>
</main></body></html>`;
}
__name(landning, "landning");
var src_default = {
  async fetch(req, env, ctx) {
    const url = new URL(req.url), C = cors(req), sok = url.pathname.replace(/\/+$/, "") || "/";
    const svar = /* @__PURE__ */ __name((data, status = 200) => new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...C } }), "svar");
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: C });
    const hub = hubOf(env), nu = Date.now();
    if (req.method === "GET" || req.method === "HEAD") {
      if (sok === "/") return new Response("Road Diner \u2013 the station is open.\n", { headers: { "content-type": "text/plain; charset=utf-8", ...C } });
      if (sok.startsWith("/v/")) {
        const kod = sok.slice(3);
        if (!KOD_RE.test(kod)) return new Response("Not found\n", { status: 404, headers: { "content-type": "text/plain; charset=utf-8" } });
        return new Response(landning(kod), { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "public, max-age=3600" } });
      }
      if (sok === "/vanner") {
        const id2 = url.searchParams.get("id") || "", dag = url.searchParams.get("dag") || "";
        if (!ID_RE.test(id2)) return svar({ ok: false, fel: "id", kod: null, vanner: [] }, 400);
        return svar(await hub.vanner(id2, dagOk(dag, nu) ? dag : null, nu));
      }
      if (sok === "/topp") {
        const id2 = url.searchParams.get("id") || "", dag = url.searchParams.get("dag") || "";
        if (!ID_RE.test(id2)) return svar({ ok: false, fel: "id", topp: [] }, 400);
        return svar(await hub.topp(id2, dagOk(dag, nu) ? veckaAv(dag) : veckaAv(new Date(nu).toISOString().slice(0, 10)), nu));
      }
      if (sok === "/pott") {
        const id2 = url.searchParams.get("id") || "", vecka = url.searchParams.get("vecka") || "";
        if (!ID_RE.test(id2) || !/^\d{4}-\d{2}-\d{2}$/.test(vecka)) return svar({ ok: false, fel: "id", topp: [] }, 400);
        return svar(await hub.pott(id2, veckaAv(vecka), nu));
      }
      if (sok === "/test/asn") return svar({ ok: true, rader: await hub.asnLista() });
      return svar({ ok: false, fel: "ok\xE4nd adress" }, 404);
    }
    if (req.method !== "POST") return svar({ ok: false, fel: "metod" }, 405);
    ctx.waitUntil(hub.vakt().catch(() => {
    }));
    if (sok === "/asn") {
      const t = await req.text();
      if (t.length > 6e4) return svar({ ok: false }, 413);
      const n = asnLas(t);
      if (!n) return svar({ ok: false }, 400);
      await hub.asn(n, nu);
      return svar({ ok: true });
    }
    let d;
    try {
      const t = await req.text();
      if (t.length > 4e3) return svar({ ok: false, fel: "f\xF6r stort" }, 413);
      d = JSON.parse(t);
    } catch {
      return svar({ ok: false, fel: "trasig JSON" }, 400);
    }
    if (!d || typeof d !== "object" || Array.isArray(d)) return svar({ ok: false, fel: "trasig JSON" }, 400);
    const test = !!env.TEST_NYCKEL && typeof d.nyckel === "string" && d.nyckel === env.TEST_NYCKEL;
    if (sok.startsWith("/test/")) {
      if (!test) return svar({ ok: false, fel: "fel nyckel" }, 403);
      if (sok === "/test/skicka") {
        const tok = String(d.token || "");
        if (!TOKEN_RE.test(tok)) return svar({ ok: false, fel: "token" }, 400);
        return svar({ ok: true, apple: await skickaPush(env, tok, text("tillbaka", d.sprak), "tillbaka") });
      }
      if (sok === "/test/tillbaka") {
        const koder = (Array.isArray(d.koder) ? d.koder : []).map(String).filter((k) => KOD_RE.test(k));
        const vid = +d.nu || nu, lista = koder.length ? await hub.plan(vid, koder) : [];
        await hub.tbKlart(lista.map((p) => ({ kod: p.kod, steg: p.steg })), vid);
        return svar({ ok: true, plan: lista.map((p) => ({ kod: p.kod, steg: p.steg, text: text("tillbaka", p.sprak) })) });
      }
      return svar({ ok: false, fel: "ok\xE4nd adress" }, 404);
    }
    const id = String(d.id || "");
    if (!ID_RE.test(id)) return svar({ ok: false, fel: "id" }, 400);
    if (sok === "/reg") {
      const p = {
        namn: d.namn == null ? null : namnRen(d.namn) || null,
        sprak: d.sprak == null ? null : SPRAK.has(String(d.sprak).toLowerCase().slice(0, 2).replace("no", "nb")) ? String(d.sprak).toLowerCase().slice(0, 2).replace("no", "nb") : "en",
        tz: d.tz == null ? null : tzRen(d.tz),
        rang: d.rang == null ? null : rangRen(d.rang),
        streak: d.streak == null ? null : heltal(d.streak, 0, 99999)
      };
      if ("token" in d) {
        const tok = String(d.token || "");
        if (tok && !TOKEN_RE.test(tok)) return svar({ ok: false, fel: "token" }, 400);
        p.token = tok ? tok.toLowerCase() : "";
      }
      return svar(await hub.reg(id, p, nu));
    }
    if (sok === "/van" || sok === "/van/bort") {
      const kod = String(d.kod ?? "").replace(/\D/g, "");
      if (!KOD_RE.test(kod)) return svar({ ok: false, fel: "kod" });
      return svar(sok === "/van" ? await hub.van(id, kod, nu) : await hub.vanBort(id, kod, nu));
    }
    if (sok === "/dag") {
      const dag = String(d.dag || "");
      if (!dagOk(dag, nu)) return svar({ ok: false, fel: "dag" });
      const p = {
        dag,
        stjarnor: heltal(d.stjarnor, 0, 99999),
        tips: heltal(d.tips, 0, 99999),
        ledtradar: heltal(d.ledtradar, 0, 99999),
        streak: d.streak == null ? null : heltal(d.streak, 0, 99999),
        rang: d.rang == null ? null : rangRen(d.rang)
      };
      const r = await hub.dag(id, p, nu);
      if (!r.ok) return svar(r);
      if (test && d.torr) return svar({ ok: true, push: r.push.map((x) => ({ kod: x.kod, text: text("van", x.sprak, r.namn, p.stjarnor) })) });
      if (r.push.length) ctx.waitUntil(kompisPush(env, r.namn, p.stjarnor, r.push));
      return svar({ ok: true });
    }
    if (sok === "/bort") return svar(await hub.bort(id));
    const kortId = /* @__PURE__ */ __name((v) => Number.isInteger(v) && v >= 0 && v < 1e3 ? v : null, "kortId");
    if (sok === "/dubb") {
      const kort = (Array.isArray(d.kort) ? d.kort : []).map(kortId).filter((v) => v != null).slice(0, 80);
      return svar(await hub.dubb(id, kort, nu));
    }
    if (sok === "/byte") {
      const kod = String(d.kod ?? "").replace(/\D/g, ""), ge = kortId(d.ge), vill = kortId(d.vill);
      if (!KOD_RE.test(kod)) return svar({ ok: false, fel: "kod" });
      if (ge == null || vill == null) return svar({ ok: false, fel: "kort" });
      return svar(await hub.byte(id, kod, ge, vill, nu));
    }
    if (sok === "/byten") return svar(await hub.byten(id, nu));
    if (sok === "/mack") {
      const m = d.mack && typeof d.mack === "object" ? d.mack : {}, ord = /* @__PURE__ */ __name((v) => String(v ?? "").replace(/[^a-z0-9]/g, "").slice(0, 12), "ord");
      const niva = {};
      for (const [k, v] of Object.entries(m.niva || {}).slice(0, 20)) niva[ord(k)] = heltal(v, 0, 999);
      const obj = (Array.isArray(m.obj) ? m.obj : []).slice(0, 60).filter(Array.isArray).map(([k, c, r, x]) => [ord(k), heltal(c, 0, 40), heltal(r, 0, 40), ord(x)]);
      return svar(await hub.mack(id, { st: heltal(m.st, 0, 20), stj: heltal(m.stj, 0, 999), niva, obj, t: nu }, nu));
    }
    if (sok === "/besok" || sok === "/dricks") {
      const kod = String(d.kod ?? "").replace(/\D/g, "");
      if (!KOD_RE.test(kod)) return svar({ ok: false, fel: "kod" });
      return svar(sok === "/besok" ? await hub.besok(id, kod, nu) : await hub.dricks(id, kod, nu));
    }
    if (sok === "/dricks/ta") return svar(await hub.dricksTa(id, nu));
    if (sok === "/byte/svar" || sok === "/byte/klar") {
      const bid = Number.isInteger(d.bid) ? d.bid : -1;
      return svar(sok === "/byte/svar" ? await hub.byteSvar(id, bid, !!d.ja, nu) : await hub.byteKlar(id, bid, nu));
    }
    return svar({ ok: false, fel: "ok\xE4nd adress" }, 404);
  },
  async scheduled(ev, env, ctx) {
    ctx.waitUntil(tillbaka(env, ev.scheduledTime || Date.now()));
  }
};
var Hub = class extends DurableObject {
  static {
    __name(this, "Hub");
  }
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec(`CREATE TABLE IF NOT EXISTS spelare (id TEXT PRIMARY KEY, kod TEXT NOT NULL UNIQUE, namn TEXT NOT NULL, sprak TEXT NOT NULL, tz TEXT NOT NULL,
        token TEXT, rang, streak INTEGER NOT NULL DEFAULT 0, sedd INTEGER NOT NULL, dag TEXT, stjarnor INTEGER, tips INTEGER, ledtradar INTEGER, dag_t INTEGER,
        vpush TEXT, tb INTEGER NOT NULL DEFAULT 0, tb_t INTEGER, vecka TEXT, vlager INTEGER, vpoang INTEGER);
      CREATE INDEX IF NOT EXISTS spelare_vecka ON spelare (vecka, vlager, vpoang);
      CREATE INDEX IF NOT EXISTS spelare_sedd ON spelare (sedd);
      CREATE INDEX IF NOT EXISTS spelare_token ON spelare (token);
      CREATE TABLE IF NOT EXISTS vanner (a TEXT NOT NULL, b TEXT NOT NULL, t INTEGER NOT NULL, PRIMARY KEY (a, b));
      CREATE TABLE IF NOT EXISTS veckopoang (vecka TEXT NOT NULL, id TEXT NOT NULL, kod TEXT NOT NULL, namn TEXT NOT NULL, lager INTEGER NOT NULL, poang INTEGER NOT NULL, PRIMARY KEY (vecka, id));
      CREATE INDEX IF NOT EXISTS veckopoang_lista ON veckopoang (vecka, lager, poang);
      CREATE TABLE IF NOT EXISTS kop (uuid TEXT PRIMARY KEY, t INTEGER NOT NULL, typ TEXT, sub TEXT, miljo TEXT, produkt TEXT,
        trans TEXT, orig TEXT, pris REAL, valuta TEXT, land TEXT);
      CREATE TABLE IF NOT EXISTS byten (bid INTEGER PRIMARY KEY AUTOINCREMENT, fran TEXT NOT NULL, till TEXT NOT NULL, ge INTEGER NOT NULL,
        vill INTEGER NOT NULL, status TEXT NOT NULL, t INTEGER NOT NULL, svar_t INTEGER);
      CREATE INDEX IF NOT EXISTS byten_till ON byten (till, status);
      CREATE INDEX IF NOT EXISTS byten_fran ON byten (fran);`);
    try {
      this.sql.exec("ALTER TABLE spelare ADD COLUMN dubb TEXT");
    } catch {
    }
    try {
      this.sql.exec("ALTER TABLE spelare ADD COLUMN mack TEXT");
    } catch {
    }
    this.sql.exec(`CREATE TABLE IF NOT EXISTS dricks (fran TEXT NOT NULL, till TEXT NOT NULL, dag TEXT NOT NULL, t INTEGER NOT NULL,
      tagen INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (fran, till, dag));
      CREATE INDEX IF NOT EXISTS dricks_till ON dricks (till, tagen);`);
  }
  async asn(n, nu) {
    this.sql.exec(
      "INSERT OR IGNORE INTO kop (uuid, t, typ, sub, miljo, produkt, trans, orig, pris, valuta, land) VALUES (?,?,?,?,?,?,?,?,?,?,?)",
      n.uuid || "x" + nu,
      nu,
      n.typ,
      n.sub,
      n.miljo,
      n.produkt,
      n.trans,
      n.orig,
      n.pris,
      n.valuta,
      n.land
    );
    this.sql.exec("DELETE FROM kop WHERE uuid IN (SELECT uuid FROM kop ORDER BY t DESC LIMIT -1 OFFSET 5000)");
    return true;
  }
  async asnLista() {
    return this.rader("SELECT * FROM kop ORDER BY t DESC LIMIT 50");
  }
  // kom tillbaka-push via larm (kontot har inga lediga cron-triggers): startas av första POST, sedan var 20:e minut
  async vakt() {
    if (await this.ctx.storage.getAlarm() == null) await this.ctx.storage.setAlarm(Date.now() + MIN);
    return true;
  }
  async alarm() {
    try {
      const d = new Date(Date.now() - 70 * DAG).toISOString().slice(0, 10);
      this.sql.exec("DELETE FROM veckopoang WHERE vecka < ?", veckaAv(d));
    } catch {
    }
    try {
      await tillbaka(this.env, Date.now());
    } finally {
      await this.ctx.storage.setAlarm(Date.now() + 20 * MIN);
    }
  }
  rader(q, ...a) {
    return this.sql.exec(q, ...a).toArray();
  }
  rad(q, ...a) {
    return this.rader(q, ...a)[0] || null;
  }
  // den som anropar: slår upp raden och noterar besöket (nollställer kom tillbaka-räknaren)
  jag(id, nu) {
    const r = this.rad("SELECT * FROM spelare WHERE id = ?", id);
    if (r && (nu - r.sedd > MIN || r.tb)) this.sql.exec("UPDATE spelare SET sedd = ?, tb = 0, tb_t = NULL WHERE id = ?", nu, id);
    return r;
  }
  nyKod() {
    const b = new Uint32Array(1);
    for (let i = 0; i < 200; i++) {
      crypto.getRandomValues(b);
      const k = String(1e5 + b[0] % 9e5);
      if (!this.rad("SELECT 1 AS x FROM spelare WHERE kod = ?", k)) return k;
    }
    throw new Error("inga lediga koder");
  }
  reg(id, p, nu) {
    let r = this.rad("SELECT kod FROM spelare WHERE id = ?", id);
    if (!r) {
      r = { kod: this.nyKod() };
      this.sql.exec(
        "INSERT INTO spelare (id, kod, namn, sprak, tz, rang, streak, sedd) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
        id,
        r.kod,
        p.namn || "Collector",
        p.sprak || "en",
        p.tz || "0",
        p.rang,
        p.streak || 0,
        nu
      );
    } else {
      this.sql.exec(`UPDATE spelare SET namn = COALESCE(?, namn), sprak = COALESCE(?, sprak), tz = COALESCE(?, tz), rang = COALESCE(?, rang),
        streak = COALESCE(?, streak), sedd = ?, tb = 0, tb_t = NULL WHERE id = ?`, p.namn, p.sprak, p.tz, p.rang, p.streak, nu, id);
    }
    if (p.token !== void 0) {
      if (p.token) this.sql.exec("UPDATE spelare SET token = NULL WHERE token = ? AND id <> ?", p.token, id);
      this.sql.exec("UPDATE spelare SET token = ? WHERE id = ?", p.token || null, id);
    }
    return { kod: r.kod };
  }
  antal(kod) {
    return this.rad("SELECT COUNT(*) AS n FROM vanner WHERE a = ?", kod).n;
  }
  lista(kod, dag, nu) {
    return this.rader(`SELECT s.kod, s.namn, s.rang, s.streak, s.dag, s.stjarnor, s.tips, s.ledtradar, s.dag_t, s.sedd, s.dubb
      FROM vanner v JOIN spelare s ON s.kod = v.b WHERE v.a = ? ORDER BY v.t`, kod).map((s) => ({
      kod: s.kod,
      namn: s.namn,
      rang: s.rang ?? null,
      streak: s.streak,
      dubb: (() => {
        try {
          return JSON.parse(s.dubb || "[]");
        } catch {
          return [];
        }
      })(),
      idag: s.dag && s.dag === dag ? { stjarnor: s.stjarnor, tips: s.tips, ledtradar: s.ledtradar, t: s.dag_t } : null,
      inne: nu - s.sedd < INNE
    }));
  }
  vanner(id, dag, nu) {
    const jag = this.jag(id, nu);
    if (!jag) return { ok: false, fel: "id", kod: null, vanner: [] };
    return { kod: jag.kod, vanner: this.lista(jag.kod, dag || lokal(nu, jag.tz).dag, nu) };
  }
  van(id, kod, nu) {
    const jag = this.jag(id, nu);
    if (!jag) return { ok: false, fel: "id" };
    if (kod === jag.kod) return { ok: false, fel: "egen" };
    if (!this.rad("SELECT 1 AS x FROM spelare WHERE kod = ?", kod)) return { ok: false, fel: "kod" };
    if (!this.rad("SELECT 1 AS x FROM vanner WHERE a = ? AND b = ?", jag.kod, kod)) {
      if (this.antal(jag.kod) >= MAX_VANNER || this.antal(kod) >= MAX_VANNER) return { ok: false, fel: "full" };
      this.sql.exec("INSERT OR IGNORE INTO vanner (a, b, t) VALUES (?, ?, ?), (?, ?, ?)", jag.kod, kod, nu, kod, jag.kod, nu);
    }
    return { ok: true, vanner: this.lista(jag.kod, lokal(nu, jag.tz).dag, nu) };
  }
  vanBort(id, kod, nu) {
    const jag = this.jag(id, nu);
    if (!jag) return { ok: false, fel: "id" };
    this.sql.exec("DELETE FROM vanner WHERE (a = ? AND b = ?) OR (a = ? AND b = ?)", jag.kod, kod, kod, jag.kod);
    return { ok: true };
  }
  // sparar dagens resultat (första gången per dag) och svarar med vilka kompisar som ska få push
  dag(id, p, nu) {
    const jag = this.jag(id, nu);
    if (!jag) return { ok: false, fel: "id" };
    this.sql.exec("UPDATE spelare SET streak = COALESCE(?, streak), rang = COALESCE(?, rang) WHERE id = ?", p.streak, p.rang, id);
    const v = veckaAv(p.dag);
    if (jag.vecka !== v || p.stjarnor > (jag.vlager || 0) || p.stjarnor === jag.vlager && p.tips > (jag.vpoang || 0))
      this.sql.exec("UPDATE spelare SET vecka = ?, vlager = ?, vpoang = ? WHERE id = ?", v, p.stjarnor, p.tips, id);
    this.sql.exec(`INSERT INTO veckopoang (vecka, id, kod, namn, lager, poang) VALUES (?, ?, ?, ?, ?, ?)
      ON CONFLICT (vecka, id) DO UPDATE SET lager = MAX(lager, excluded.lager), poang = MAX(poang, excluded.poang), namn = excluded.namn`, v, id, jag.kod, jag.namn, p.stjarnor, p.tips);
    if (jag.dag && p.dag <= jag.dag) return { ok: true, namn: jag.namn, push: [] };
    this.sql.exec("UPDATE spelare SET dag = ?, stjarnor = ?, tips = ?, ledtradar = ?, dag_t = ? WHERE id = ?", p.dag, p.stjarnor, p.tips, p.ledtradar, nu, id);
    const push = [];
    for (const f of this.rader(`SELECT s.id, s.kod, s.token, s.sprak, s.tz, s.dag, s.vpush FROM vanner v JOIN spelare s ON s.kod = v.b
      WHERE v.a = ? AND s.token IS NOT NULL`, jag.kod)) {
      if (f.dag && f.dag >= p.dag) continue;
      const l = lokal(nu, f.tz);
      if (l.h < 8 || l.h >= 22) continue;
      if (f.vpush === l.dag) continue;
      this.sql.exec("UPDATE spelare SET vpush = ? WHERE id = ?", l.dag, f.id);
      push.push({ kod: f.kod, token: f.token, sprak: f.sprak });
    }
    return { ok: true, namn: jag.namn, push };
  }
  // veckopotten: topp 3 för en vecka som är slut, och min egen plats (null om jag inte var med)
  pott(id, vecka, nu) {
    const jag = this.jag(id, nu);
    const topp = this.rader("SELECT id, namn, lager FROM veckopoang WHERE vecka = ? AND lager > 0 ORDER BY lager DESC, poang DESC LIMIT 3", vecka).map((r, i) => ({ plats: i + 1, namn: r.namn, lager: r.lager, jag: r.id === id }));
    let min = null;
    const mig = jag && this.rad("SELECT lager, poang FROM veckopoang WHERE vecka = ? AND id = ?", vecka, id);
    if (mig && mig.lager > 0) min = { plats: this.rad("SELECT COUNT(*) AS n FROM veckopoang WHERE vecka = ? AND (lager > ? OR (lager = ? AND poang > ?))", vecka, mig.lager, mig.lager, mig.poang).n + 1, lager: mig.lager };
    return { ok: true, vecka, slut: vecka < veckaAv(new Date(nu).toISOString().slice(0, 10)), topp, min };
  }
  // veckotopplistan: de 20 bästa den här veckan + min egen plats
  topp(id, vecka, nu) {
    const jag = this.jag(id, nu);
    const topp = this.rader("SELECT kod, namn, vlager, vpoang FROM spelare WHERE vecka = ? ORDER BY vlager DESC, vpoang DESC LIMIT 20", vecka).map((r, i) => ({ plats: i + 1, namn: r.namn, lager: r.vlager, poang: r.vpoang, jag: !!jag && r.kod === jag.kod }));
    let min = null;
    if (jag && jag.vecka === vecka) {
      const n = this.rad("SELECT COUNT(*) AS n FROM spelare WHERE vecka = ? AND (vlager > ? OR (vlager = ? AND vpoang > ?))", vecka, jag.vlager, jag.vlager, jag.vpoang).n;
      min = { plats: n + 1, lager: jag.vlager, poang: jag.vpoang };
    }
    const antal = this.rad("SELECT COUNT(*) AS n FROM spelare WHERE vecka = ?", vecka).n;
    return { ok: true, vecka, topp, min, antal };
  }
  // ---------- byten (s3): ett erbjudande «jag ger ge, du ger vill». Avsändaren har redan lagt undan sitt kort lokalt.
  dubb(id, kort, nu) {
    const jag = this.jag(id, nu);
    if (!jag) return { ok: false, fel: "id" };
    this.sql.exec("UPDATE spelare SET dubb = ? WHERE id = ?", JSON.stringify(kort), id);
    return { ok: true };
  }
  byte(id, kod, ge, vill, nu) {
    const jag = this.jag(id, nu);
    if (!jag) return { ok: false, fel: "id" };
    if (!this.rad("SELECT 1 AS x FROM vanner WHERE a = ? AND b = ?", jag.kod, kod)) return { ok: false, fel: "van" };
    if (this.rad("SELECT COUNT(*) AS n FROM byten WHERE fran = ? AND status = 'ny'", jag.kod).n >= 5) return { ok: false, fel: "manga" };
    this.sql.exec("INSERT INTO byten (fran, till, ge, vill, status, t) VALUES (?, ?, ?, ?, 'ny', ?)", jag.kod, kod, ge, vill, nu);
    return { ok: true, bid: this.rad("SELECT last_insert_rowid() AS b").b };
  }
  byten(id, nu) {
    const jag = this.jag(id, nu);
    if (!jag) return { ok: false, fel: "id", in: [], ut: [] };
    this.sql.exec("UPDATE byten SET status = 'ut', svar_t = ? WHERE status = 'ny' AND t < ?", nu, nu - 7 * DAG);
    const namn = /* @__PURE__ */ __name((k) => this.rad("SELECT namn FROM spelare WHERE kod = ?", k)?.namn || "?", "namn");
    return {
      ok: true,
      in: this.rader("SELECT bid, fran, ge, vill, t FROM byten WHERE till = ? AND status = 'ny' ORDER BY t", jag.kod).map((b) => ({ bid: b.bid, kod: b.fran, namn: namn(b.fran), ge: b.ge, vill: b.vill, t: b.t })),
      ut: this.rader("SELECT bid, till, ge, vill, status, t FROM byten WHERE fran = ? ORDER BY t", jag.kod).map((b) => ({ bid: b.bid, kod: b.till, namn: namn(b.till), ge: b.ge, vill: b.vill, status: b.status, t: b.t }))
    };
  }
  byteSvar(id, bid, ja, nu) {
    const jag = this.jag(id, nu);
    if (!jag) return { ok: false, fel: "id" };
    const b = this.rad("SELECT bid FROM byten WHERE bid = ? AND till = ? AND status = 'ny'", bid, jag.kod);
    if (!b) return { ok: false, fel: "byte" };
    this.sql.exec("UPDATE byten SET status = ?, svar_t = ? WHERE bid = ?", ja ? "ja" : "nej", nu, bid);
    return { ok: true };
  }
  byteKlar(id, bid, nu) {
    const jag = this.jag(id, nu);
    if (!jag) return { ok: false, fel: "id" };
    this.sql.exec("DELETE FROM byten WHERE bid = ? AND fran = ? AND status <> 'ny'", bid, jag.kod);
    return { ok: true };
  }
  // ---------- besök och dricks (s5) ----------
  mack(id, m, nu) {
    const jag = this.jag(id, nu);
    if (!jag) return { ok: false, fel: "id" };
    this.sql.exec("UPDATE spelare SET mack = ? WHERE id = ?", JSON.stringify(m), id);
    return { ok: true };
  }
  besok(id, kod, nu) {
    const jag = this.jag(id, nu);
    if (!jag) return { ok: false, fel: "id" };
    if (!this.rad("SELECT 1 AS x FROM vanner WHERE a = ? AND b = ?", jag.kod, kod)) return { ok: false, fel: "van" };
    const s = this.rad("SELECT namn, mack FROM spelare WHERE kod = ?", kod);
    if (!s) return { ok: false, fel: "kod" };
    let mack = null;
    try {
      mack = JSON.parse(s.mack || "null");
    } catch {
    }
    const idag = lokal(nu, jag.tz).dag, gav = !!this.rad("SELECT 1 AS x FROM dricks WHERE fran = ? AND till = ? AND dag = ?", jag.kod, kod, idag);
    return { ok: true, namn: s.namn, mack, gav };
  }
  dricks(id, kod, nu) {
    const jag = this.jag(id, nu);
    if (!jag) return { ok: false, fel: "id" };
    if (!this.rad("SELECT 1 AS x FROM vanner WHERE a = ? AND b = ?", jag.kod, kod)) return { ok: false, fel: "van" };
    const idag = lokal(nu, jag.tz).dag;
    if (this.rad("SELECT 1 AS x FROM dricks WHERE fran = ? AND till = ? AND dag = ?", jag.kod, kod, idag)) return { ok: false, fel: "idag" };
    this.sql.exec("INSERT INTO dricks (fran, till, dag, t) VALUES (?, ?, ?, ?)", jag.kod, kod, idag, nu);
    return { ok: true };
  }
  dricksTa(id, nu) {
    const jag = this.jag(id, nu);
    if (!jag) return { ok: false, fel: "id", dricks: [] };
    const l = this.rader(`SELECT d.fran, d.dag, s.namn FROM dricks d LEFT JOIN spelare s ON s.kod = d.fran WHERE d.till = ? AND d.tagen = 0 ORDER BY d.t LIMIT 30`, jag.kod);
    for (const x of l) this.sql.exec("UPDATE dricks SET tagen = 1 WHERE fran = ? AND till = ? AND dag = ?", x.fran, jag.kod, x.dag);
    return { ok: true, dricks: l.map((x) => ({ namn: x.namn || "Driver" })) };
  }
  bort(id) {
    const r = this.rad("SELECT kod FROM spelare WHERE id = ?", id);
    if (r) this.sql.exec("DELETE FROM dricks WHERE fran = ? OR till = ?", r.kod, r.kod);
    if (r) {
      this.sql.exec("DELETE FROM byten WHERE fran = ? OR till = ?", r.kod, r.kod);
      this.sql.exec("DELETE FROM vanner WHERE a = ? OR b = ?", r.kod, r.kod);
      this.sql.exec("DELETE FROM spelare WHERE id = ?", id);
    }
    return { ok: true };
  }
  glomToken(tokens) {
    for (const t of tokens) this.sql.exec("UPDATE spelare SET token = NULL WHERE token = ?", t);
  }
  // installationer som varit tysta i ett halvår glöms helt (vi sparar inte mer än funktionen kräver)
  rensa(nu) {
    this.sql.exec("DELETE FROM vanner WHERE a IN (SELECT kod FROM spelare WHERE sedd < ?) OR b IN (SELECT kod FROM spelare WHERE sedd < ?)", nu - GLOM, nu - GLOM);
    this.sql.exec("DELETE FROM spelare WHERE sedd < ?", nu - GLOM);
    this.sql.exec("DELETE FROM byten WHERE t < ?", nu - 30 * DAG);
    this.sql.exec("DELETE FROM dricks WHERE t < ?", nu - 14 * DAG);
  }
  // kom tillbaka: steg 1 efter 3 dagar utan besök, steg 2 efter 7, steg 3 efter 14, sedan tyst. Bara 17–20 i mottagarens egen tid.
  plan(nu, bara) {
    return this.rader(`SELECT kod, token, sprak, tz, sedd, tb FROM spelare WHERE token IS NOT NULL AND tb < 3 AND sedd < ?
      AND (tb_t IS NULL OR tb_t < ?) ORDER BY sedd LIMIT 2000`, nu - TB1, nu - TB1).filter((r) => !bara || bara.includes(r.kod)).map((r) => ({ kod: r.kod, token: r.token, sprak: r.sprak, tz: r.tz, steg: nu - r.sedd >= TB3 ? 3 : nu - r.sedd >= TB2 ? 2 : 1, tb: r.tb })).filter((r) => r.steg > r.tb).filter((r) => {
      const h = lokal(nu, r.tz).h;
      return h >= 17 && h < 20;
    }).slice(0, PER_VARV);
  }
  tbKlart(lista, nu) {
    for (const p of lista) this.sql.exec("UPDATE spelare SET tb = ?, tb_t = ? WHERE kod = ?", p.steg, nu, p.kod);
  }
};

// node_modules/wrangler/templates/middleware/middleware-ensure-req-body-drained.ts
var drainBody = /* @__PURE__ */ __name(async (request, env, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env);
  } finally {
    try {
      if (request.body !== null && !request.bodyUsed) {
        const reader = request.body.getReader();
        while (!(await reader.read()).done) {
        }
      }
    } catch (e) {
      console.error("Failed to drain the unused request body.", e);
    }
  }
}, "drainBody");
var middleware_ensure_req_body_drained_default = drainBody;

// node_modules/wrangler/templates/middleware/middleware-miniflare3-json-error.ts
function reduceError(e) {
  return {
    name: e?.name,
    message: e?.message ?? String(e),
    stack: e?.stack,
    cause: e?.cause === void 0 ? void 0 : reduceError(e.cause)
  };
}
__name(reduceError, "reduceError");
var jsonError = /* @__PURE__ */ __name(async (request, env, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env);
  } catch (e) {
    const error = reduceError(e);
    const body = JSON.stringify(error);
    const headers = {
      "Content-Type": "application/json",
      "MF-Experimental-Error-Stack": "true"
    };
    const encoded = encodeURIComponent(body);
    if (encoded.length <= 8192) {
      headers["MF-Experimental-Error-Stack-Payload"] = encoded;
    }
    return new Response(body, { status: 500, headers });
  }
}, "jsonError");
var middleware_miniflare3_json_error_default = jsonError;

// .wrangler/tmp/bundle-KlMagu/middleware-insertion-facade.js
var __INTERNAL_WRANGLER_MIDDLEWARE__ = [
  middleware_ensure_req_body_drained_default,
  middleware_miniflare3_json_error_default
];
var middleware_insertion_facade_default = src_default;

// node_modules/wrangler/templates/middleware/common.ts
var __facade_middleware__ = [];
function __facade_register__(...args) {
  __facade_middleware__.push(...args.flat());
}
__name(__facade_register__, "__facade_register__");
function __facade_invokeChain__(request, env, ctx, dispatch, middlewareChain) {
  const [head, ...tail] = middlewareChain;
  const middlewareCtx = {
    dispatch,
    next(newRequest, newEnv) {
      return __facade_invokeChain__(newRequest, newEnv, ctx, dispatch, tail);
    }
  };
  return head(request, env, ctx, middlewareCtx);
}
__name(__facade_invokeChain__, "__facade_invokeChain__");
function __facade_invoke__(request, env, ctx, dispatch, finalMiddleware) {
  return __facade_invokeChain__(request, env, ctx, dispatch, [
    ...__facade_middleware__,
    finalMiddleware
  ]);
}
__name(__facade_invoke__, "__facade_invoke__");

// .wrangler/tmp/bundle-KlMagu/middleware-loader.entry.ts
var __Facade_ScheduledController__ = class ___Facade_ScheduledController__ {
  constructor(scheduledTime, cron, noRetry) {
    this.scheduledTime = scheduledTime;
    this.cron = cron;
    this.#noRetry = noRetry;
  }
  scheduledTime;
  cron;
  static {
    __name(this, "__Facade_ScheduledController__");
  }
  #noRetry;
  noRetry() {
    if (!(this instanceof ___Facade_ScheduledController__)) {
      throw new TypeError("Illegal invocation");
    }
    this.#noRetry();
  }
};
function wrapExportedHandler(worker) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__ === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__.length === 0) {
    return worker;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__) {
    __facade_register__(middleware);
  }
  const fetchDispatcher = /* @__PURE__ */ __name(function(request, env, ctx) {
    if (worker.fetch === void 0) {
      throw new Error("Handler does not export a fetch() function.");
    }
    return worker.fetch(request, env, ctx);
  }, "fetchDispatcher");
  return {
    ...worker,
    fetch(request, env, ctx) {
      const dispatcher = /* @__PURE__ */ __name(function(type, init) {
        if (type === "scheduled" && worker.scheduled !== void 0) {
          const controller = new __Facade_ScheduledController__(
            Date.now(),
            init.cron ?? "",
            () => {
            }
          );
          return worker.scheduled(controller, env, ctx);
        }
      }, "dispatcher");
      return __facade_invoke__(request, env, ctx, dispatcher, fetchDispatcher);
    }
  };
}
__name(wrapExportedHandler, "wrapExportedHandler");
function wrapWorkerEntrypoint(klass) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__ === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__.length === 0) {
    return klass;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__) {
    __facade_register__(middleware);
  }
  return class extends klass {
    #fetchDispatcher = /* @__PURE__ */ __name((request, env, ctx) => {
      this.env = env;
      this.ctx = ctx;
      if (super.fetch === void 0) {
        throw new Error("Entrypoint class does not define a fetch() function.");
      }
      return super.fetch(request);
    }, "#fetchDispatcher");
    #dispatcher = /* @__PURE__ */ __name((type, init) => {
      if (type === "scheduled" && super.scheduled !== void 0) {
        const controller = new __Facade_ScheduledController__(
          Date.now(),
          init.cron ?? "",
          () => {
          }
        );
        return super.scheduled(controller);
      }
    }, "#dispatcher");
    fetch(request) {
      return __facade_invoke__(
        request,
        this.env,
        this.ctx,
        this.#dispatcher,
        this.#fetchDispatcher
      );
    }
  };
}
__name(wrapWorkerEntrypoint, "wrapWorkerEntrypoint");
var WRAPPED_ENTRY;
if (typeof middleware_insertion_facade_default === "object") {
  WRAPPED_ENTRY = wrapExportedHandler(middleware_insertion_facade_default);
} else if (typeof middleware_insertion_facade_default === "function") {
  WRAPPED_ENTRY = wrapWorkerEntrypoint(middleware_insertion_facade_default);
}
var middleware_loader_entry_default = WRAPPED_ENTRY;
export {
  Hub,
  __INTERNAL_WRANGLER_MIDDLEWARE__,
  middleware_loader_entry_default as default
};
//# sourceMappingURL=index.js.map
