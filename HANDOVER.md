# HANDOVER – Idle Gas Station: Road Diner (uppdaterad 2026-12-22 kväll)

## Läget nu
- **App Store:** 1.0 (bygge 1) väntar på App Review (WAITING_FOR_REVIEW), inskick ad50495d, AFTER_APPROVAL, med alla sju köp i samma inskick.
  - Apple ID 6850287089, bundle io.eightbitcat.idlegasstationroaddiner.
- **TestFlight:** 1.0 (2) med den nya grafiken är VALID och IN_BETA_TESTING. Carl står som INSTALLED. Byggjobbet job-000443 är klart och kvitterat, inget mer ska göras för det.
- **Självuppdatering:** 1.0.1 är ute på GitHub Pages (commit 34d29f7, tagg v1.0.1). Den rättar borta-intäkten vid kallstart. Nästa blir 1.0.3, efter godkännandet.
- **Server:** roaddiner.8bitcat.io kör den gamla versionen. Den nya (s5) är committad men inte deployad.
- **Repo:** 8bitcat/idle-gas-station-road-diner. Allt är committat lokalt på master men inte pushat. Pusha först efter godkännandet (`bash tools/push.sh`), eftersom en push publicerar webbversionen.
- **Inget pågår:** ingen vakt, ingen loop, inga jobb i byggkön eller på grafikkortet. Den lokala wrangler-servern är stoppad.

## Omritningen (2026-12-22, Opus 5.6) – läs den här delen först
- All grafik är omritad och mergad till master lokalt. Master är **inte pushad**, eftersom en push publicerar webbversionen.
- Bygget 1.0 (2) till TestFlight har den nya grafiken och rapportens 35 förslag. Spelversionen i bygget är 1.0.2. Inskicket med bygge 1 är orört.
- Före och efter: https://kingensdator.taildec823.ts.net/rapport/idle-gas-station-road-diner-omritning/
- **När 1.0 står som READY_FOR_SALE:**
  1. Servern först: `bash tools/server-deploy.sh`.
  2. Självuppdateringen: `node tools/slapp.mjs 1.0.3 "Ny grafik"`. Använd 1.0.3 och inte 1.0.2, eftersom TestFlight-bygget redan är 1.0.2. Sedan `bash tools/push.sh` och `bash tools/push.sh origin v1.0.3`.
  3. **Skicka in nästa appversion (1.1) direkt.** App Store visar då den gamla ikonen och de gamla bilderna. Den nya ikonen ligger i `assets/ui/`, och de nya butiksbilderna görs om med `node tools/storebilder.mjs alla` (en minut, 15 språk, iPhone 6,9" och iPad) och `node tools/storebilder.mjs iap`. Ta med köpet `start` (p5) i samma inskick.
- Verktyg: `node tools/prov.mjs` (hela spelet på 15 s), `node tools/omrit.mjs efter [scen]` (bilder av alla vyer), `node tools/ikon.mjs` (ikon och startbild).
- Grafiken ritas i `js/konst.js`, `fordonbild.js`, `figurbild.js`, `husbild.js`, `naturbild.js`, `markbild.js` och `ikonbild.js`. `js/sprites.js` skickar bara vidare.

## Klart
Rapportens 37 förslag (Carl: «allt ska göras»): **35 av 37 är byggda och committade i dev, men inget av det är släppt.**
- Klara: u1–u6, m1–m6, m8, m9, a1–a10, s1–s7, p1–p4. Framsteg i tornet: 35/37.
- Varje del har en rad i BESLUT.md och en egen commit (`git log --oneline | head -40`).
- Sista delarna denna kväll:
  - s5: besök en väns mack och dricks (klient + server).
  - s6: dinerns meny (hamburgare, äppelpaj, milkshake).
  - s7: tre nya helghändelser (motorcykelklubben, skolutflykten, matbilsfestivalen) med skolbuss och matbil.
  - p2: köpflödet i stats8 v2.
  - p3: Roadtrip-paketet vid första muren.
  - p4: kortet «Kom fram fortare» vid nästa mack.
  - p5: startpaketet, koden klar men dold.

## Väntar – och på vad
| Vad | Väntar på |
|---|---|
| Släppa allt ovan (självuppdatering 1.0.3) | **Apple:** 1.0 ska stå som READY_FOR_SALE. App Store-lägets regel: ingen `slapp.mjs` medan en version granskas. |
| Servern för s5 (besök/dricks) | Samma släpp, deployas före självuppdateringen. |
| p5 startpaketet | **Apple:** köpet `io.eightbitcat.idlegasstationroaddiner.start` ($0.99, butikens lägsta pris) skapas i ASC efter 1.0 och skickas med nästa appversion. Koden visar inget förrän App Store har produkten. |
| p6 produktsidans bilder (PPO-test) | **Apple:** appen måste vara ute. Görs i App Store Connect. |

## Nästa steg när tornet väcker (1.0 är READY_FOR_SALE)
1. `node app/tools/asc-app.mjs koll` ska visa READY_FOR_SALE.
2. **Servern först** (s5 behöver den): `bash tools/server-deploy.sh`. Prova `POST /besok`, `/dricks` och `/dricks/ta` mot roaddiner.8bitcat.io.
3. Självuppdateringen: `node tools/slapp.mjs 1.0.3 "<rubrik>"`, sedan `bash tools/push.sh` och `bash tools/push.sh origin v1.0.3`.
4. `klart.mjs` för varje del som kom ut, `framsteg.mjs --klar` stämmer redan. Spara release-minnet (project_release_1.0.3.md).
5. p5: skapa köpet med `app/tools/asc-iap.mjs` (alla språk), bygg nästa version via byggkön (BYGGKO, inte Codemagic) och skicka köpet i samma reviewSubmission.
6. p6: två bildserier som PPO-test i ASC (full mack mot diner med neon).
7. **Avvisar Apple 1.0:** rätta, bygg nytt via byggkön och skicka in igen med `asc-app.mjs skicka`. Rör inte inskicket annars.

## Öppna frågor
- Inga frågor till Carl. Valen är gjorda enligt de rekommenderade valen och står i BESLUT.md.
- Balans att följa efter släppet:
  - Menyrätternas priser: 1 500 / 9 000 / 40 000 × mult.
  - Matbilsfestivalens mål: 50 måltider.
  - Dricksen: max(40 × mult, 90 s av takten).
- Kanalen i stats8 (Stats8.swift) är inte inlagd i appen, så TestFlight räknas som App Store. Det är litet, men går att lägga till i nästa bygge.

## Var bevisen finns
- **Beslut:** BESLUT.md, en rad per del.
- **Commits:** `git log` (s5 3755251, s6 44ea492, s7 073c45a, p2 02e0268, p3 7979955, p4 fe79f94, p5 ca9802e).
- **Skärmbilder och provskript:** scratchpad `C:\Users\palss\AppData\Local\Temp\claude\s\486047418752\scratchpad\` (shots/, prov3.mjs, prov4.mjs, prov-s5.mjs, besok-test.mjs, p2.mjs, p5.mjs). Mappen kan ha rensats.
- **Översättningar:** `node tools/i18n.mjs koll` ger exit 0 (15 språk).
- **Rapporten:** https://kingensdator.taildec823.ts.net/rapport/idle-gas-station-road-diner/

## Testverktyg
- `globalThis.__natt = true` tvingar natt.
- `globalThis.__handelse = 'skolbuss'|'festival'|'mcklubb'|…` tvingar en helghändelse.
- `globalThis.__roaddinerServer = 'http://127.0.0.1:8788'` pekar kompisklienten mot en lokal server.
  - Starta den med `npx wrangler dev --port 8788 --ip 127.0.0.1 --local < /dev/null` i server/.
  - Kör Playwright med `bypassCSP: true`.
- `?testkop=1` låtsas köpa. Alla köp syns då, även startpaketet.

## Fallgropar
- **Byggkön från Git Bash:** sätt `MSYS_NO_PATHCONV=1` före `jobb.mjs kor`. Annars får jobbet exit 127.
- **Uppladdningen:** bygg.sh ger upp efter 25 min PROCESSING, men bygget kan ändå bli VALID.
  - Kolla med `node ios-linux/asc-xtool.mjs bygge <version> <nr> --variant roaddiner`.
  - Kör sedan `jobb.mjs klar <jobb>`.
- **Köpens texter:** de ligger under `iap` i `tools/i18n/butik-<språk>.json`.
- **slapp.mjs:** pushen saknar 8bitcat-token. Kör efteråt `bash tools/push.sh` och `bash tools/push.sh origin v<version>`.
- **Python-redigeringar:** skriv med `newline=''`, annars blir filerna CRLF.
- **Översättningsextraktorn:** den läser varje tvåsträngsarray som en text att översätta. Skriv `['a', 'b',]` med kommat för listor som inte är text.
- **Webbläsaren:** öppna länkar via PowerShell `Start-Process`.
