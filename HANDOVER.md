# HANDOVER – Idle Gas Station: Road Diner (uppdaterad 2026-12-23)

## Läget nu
- **24 dec: 1.1 är godkänd och ute. Självuppdatering 1.1.1 är släppt** med innehållet i 1.1, balansen och köpskyddet. `version-1.1` är ihopslagen med `master`. Punkterna om 1.1 i granskning nedan är historik.
- **App Store:** 1.0 är ute (READY_FOR_SALE). **1.1 (bygge 3) väntar på App Review**, inskick d81f27f1-eb09-4fb8-b560-4fa86c2018fd, AFTER_APPROVAL, med köpet `start` ($0.99) i samma inskick. Rör inte inskicket.
  - Apple ID 6850287089, bundle io.eightbitcat.idlegasstationroaddiner.
- **Självuppdatering:** 1.0.2 är ute (tagg v1.0.2): ny grafik, animationer och rättningar. Nytt innehåll är avstängt där.
- **TestFlight:** 1.1 (3) är IN_BETA_TESTING, Carl är INSTALLED.
- **Servern:** roaddiner.8bitcat.io har besök och dricks sedan 23 dec. `node server/test.mjs` är godkänt.
- **Grenar:** `master` = 1.0.2 (publiceras på webben vid push). `version-1.1` = koden i 1.1 (spelversion 1.1.0).
- **Butiksbilderna byttes 2026-12-23**, så siffror före och efter godkännandet går inte att jämföra rakt av.

## Brytaren NYTT (js/config.js)
Nytt innehåll går via granskningen och inte som självuppdatering. `NYTT` är `false` på master och `true` på version-1.1.
Den styr menyrätterna, tre helghändelser, bilalbumet, besöken, VIP-kunderna, milstolparna och nattbonusen.
Prova båda lägena: `node tools/prov.mjs gammalt` och `node tools/prov.mjs nytt`.

## Medan 1.1 granskas
Ingen `slapp.mjs`. Ändringar görs på `version-1.1` och byggs till TestFlight som 1.1 (4).

## När 1.1 är godkänd
1. Merga `version-1.1` till `master`.
2. Kör `node tools/slapp.mjs 1.1.0 "Car album, VIPs and a bigger menu"`, så att den som har kvar 1.0 också får innehållet. Skriptet pushar själv. Har något ändrats sedan bygget: använd 1.1.1.
3. Kontrollera att version.json och paketet på nätet är de nya.
4. p6: produktsidans bilder som PPO-test (full mack mot diner med neon).
5. m7 är den enda andra delen av rapporten som inte är byggd.

**Avvisar Apple 1.1:** rätta, bygg 1.1 (4) via byggkön och skicka in igen med `asc-app.mjs skicka`.

## Bygga och ladda upp
- Repots eget bygge: `ios-linux/kor-bygg.sh <version> --bygge <nr>` via `jobb.mjs kor`, med `MSYS_NO_PATHCONV=1`.
- **Misslyckas bygget ligger den förra ipa-filen kvar på samma plats.** Kontrollera version och byggnummer i filen före uppladdning.
- Apples timkvot (3 600 anrop) delas av alla spel. Signeringen, uppladdningen och inskicket stannar när den är slut. Läs `x-rate-limit` först.
- Butiksbilder: `node tools/storebilder.mjs alla`, sedan `asc-app.mjs bilder --om` (cirka 1 000 anrop, `--sprak` för några språk).

## Grafiken
- Ritas i `js/konst.js`, `fordonbild.js`, `figurbild.js`, `husbild.js`, `naturbild.js`, `markbild.js` och `ikonbild.js`.
- Bilder av alla vyer: `node tools/omrit.mjs efter [scen]`. Ikon och startbild: `node tools/ikon.mjs`.
- Före och efter: https://kingensdator.taildec823.ts.net/rapport/idle-gas-station-road-diner-omritning/

## Att följa
- Menyrätternas priser (1 500 / 9 000 / 40 000 × mult), Matbilsfestivalens mål (50 måltider) och dricksen (max(40 × mult, 90 s av takten)).
- Kanalen i stats8 (Stats8.swift) är inte inlagd, så TestFlight räknas som App Store.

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
- **Python-redigeringar:** skriv med `newline=''`, annars blir filerna CRLF.
- **Översättningsextraktorn:** den läser varje tvåsträngsarray som en text att översätta. Skriv `['a', 'b',]` med kommat för listor som inte är text.
- **Webbläsaren:** öppna länkar via PowerShell `Start-Process`.
