# HANDOVER – Idle Gas Station: Road Diner (2026-12-21 kväll)

## Läget
- **App Store:** 1.0 (bygge 1) är inskickad till App Review 2026-12-21, inskick ad50495d, AFTER_APPROVAL, med alla sju köp i samma inskick.
  - Apple ID 6850287089, bundle io.eightbitcat.idlegasstationroaddiner.
- **TestFlight:** bygget är IN_BETA_TESTING. Carls inbjudan skickades igen, eftersom han stod som INVITED.
- **Självuppdatering:** 1.0.1 är ute på GitHub Pages (commit 34d29f7, tagg v1.0.1). Den rättar borta-intäkten vid kallstart, som gjorde köpet Nattskiftet verkningslöst.
- **Server:** roaddiner.8bitcat.io. Repo: 8bitcat/idle-gas-station-road-diner (pusha med `bash tools/push.sh`).
- **Ljud:** 1.0 har syntat ljud. AI-ljud och AI-musik via grafikkortskön kommer senare som självuppdatering.
- **Rapporten:** https://kingensdator.taildec823.ts.net/rapport/idle-gas-station-road-diner/ (fem flikar, 37 förslag).

## STOPP: inga självuppdateringar under granskning
**Publicera ingen ny självuppdatering (`node tools/slapp.mjs`) förrän 1.0 står som READY_FOR_SALE.**
- Regeln kommer från App Store-läget 2026-12-21.
- Kolla läget med `node app/tools/asc-app.mjs koll`.
- 1.0.1 får ligga kvar, eftersom den rättar köpet som granskaren testar.
- Bygg gärna i dev under tiden, och committa. Själva `slapp.mjs` väntar.
- Avvisar Apple 1.0: rätta, gör ett nytt bygge via byggkön och skicka in igen med `asc-app.mjs skicka`.

## Rapportens 37 förslag (Carl: «allt ska göras»)
**35 av 37 är byggda och committade i dev (2026-12-21), men inget av det är släppt.** Ett BESLUT.md-rad per del; framsteg i tornet: 35/37.
- Klara: u1–u6, m1–m6, m8, m9, a1–a10, s1–s7, p1–p4. Senaste commit: `git log --oneline | head`.
- **p5 startpaketet:** koden är klar men dold tills App Store har produkten. Kvar: skapa
  `io.eightbitcat.idlegasstationroaddiner.start` ($0.99, alla språk) med `app/tools/asc-iap.mjs` och skicka det i samma
  reviewSubmission som nästa appversion.
- **p6 produktsidans bilder (PPO):** görs i App Store Connect när appen är ute.

## Släppet när 1.0 är READY_FOR_SALE (i den här ordningen)
1. `node app/tools/asc-app.mjs koll` ska visa READY_FOR_SALE.
2. **Servern först** (s5 besök och dricks behöver den): `bash tools/server-deploy.sh`. Kolla `POST /besok` och
   `/dricks/ta` (provskriptet `besok-test.mjs` i scratchpad kan pekas om till servern).
3. Självuppdateringen: `node tools/slapp.mjs 1.0.2 "<rubrik>"`, sedan `bash tools/push.sh` och `bash tools/push.sh origin v1.0.2`.
4. klart.mjs per del som är ute, och en release-rad i minnet (project_release_1.0.2.md).
5. p5: köpet i ASC och en ny version via byggkön (BYGGKO), inte Codemagic.

## Testverktyg (scratchpad, kan ha rensats)
- `globalThis.__natt = true` tvingar natt, `globalThis.__handelse = 'skolbuss'|'festival'|'mcklubb'|…` tvingar en helghändelse.
- `globalThis.__roaddinerServer = 'http://127.0.0.1:8788'` pekar kompisklienten mot en lokal server
  (`npx wrangler dev --port 8788 --ip 127.0.0.1 --local < /dev/null` i server/, och Playwright med `bypassCSP: true`).
- `?testkop=1` låtsas köpa (alla köp, även startpaketet, syns då).

## Fallgropar från det första bygget
- **Byggkön från Git Bash:** sätt `MSYS_NO_PATHCONV=1` före `jobb.mjs kor`. Annars blir `/mnt/d/...` en Git-sökväg och jobbet avslutas med exit 127.
- **Uppladdningen:** bygg.sh ger upp efter 25 min PROCESSING, men bygget kan ändå bli VALID.
  - Kolla med `node ios-linux/asc-xtool.mjs bygge <version> <nr> --variant roaddiner` innan du bygger om.
  - Kör sedan `jobb.mjs klar <jobb>`.
- **Köpens texter:** de ligger under `iap` i `tools/i18n/butik-<språk>.json`. Annars får köpen bara en och sv.
- **slapp.mjs:** pushen inuti skriptet saknar 8bitcat-token. Kör efteråt `bash tools/push.sh` och `bash tools/push.sh origin v<version>`.
- **Webbläsaren:** öppna länkar via PowerShell `Start-Process`. `cmd /c start` från Git Bash förstör adressen.
