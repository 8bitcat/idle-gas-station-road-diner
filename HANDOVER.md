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

## Byggordningen ur rapporten
Carls kryss i rapporten («Börja med detta» → Starta) går före den här listan. Utan kryss gäller ordningen nedan, med störst effekt per arbetsdag först.

**Redan klart:** m8/p1, borta-intäkten vid kallstart (1.0.1).

**Första självuppdateringen efter READY_FOR_SALE:**

| Ordning | Id | Vad | Arbete |
|---|---|---|---|
| 1 | p2 | Mät köpen ordentligt: stats8 v2, var butiken öppnas, köp startat/avbrutet/misslyckat, uppgraderingar, guidesteg | ½–1 dag |
| 2 | u2 | Tryck på en station öppnar uppgraderingen även med bil där, plus en synlig knapp «Uppgradera» när det finns råd | 1 dag |
| 3 | u1 | Huvudskärmen: «Nästa mål»-rad mot Bergspasset i den tomma sanden, butik och meny med text | 1 dag |
| 4 | m1 + u3 + m3 | Guiden: första bilen syns (Rosies bubbla flyttas), och guiden slutar med «Hämta» i Mål | 1 dag |
| 5 | p3 | Road Trip vid rätt tillfälle (efter en framgång, inte direkt vid tredje starten) | ½ dag |
| 6 | m4 + m5 | Lite händer utan tryck, och kön/missade kunder syns | 1 dag |
| 7 | a1 + a6 | Kön ritas inte över taken. Mekaniker och tvättare syns | 2 dagar |

**Sedan:**
- u6: tryckytor på minst 44 pt, och ett riktigt reglage för musik och ljud.
- u4, u5, m2, m6, m9.
- a4, a9, a10 (mynt och stjärnor som flyger, och firande).
- s1: milstolpar på stationerna (största utbyggnaden).
- p4: erbjudande vid Bergspasset.
- Övriga animationer: a2, a3, a5, a7, a8.
- Utbyggnaderna s2–s7.

**Kräver App Store Connect och väntar till efter 1.0:**
- p5: startpaket för nya spelare. Det är ett nytt köp och kräver ett nytt bygge.
- p6: produktsidans bilder (PPO-test).
- Priset på köp som redan är ute ändras aldrig. Inga Apple Ads.

## Fallgropar från det första bygget
- **Byggkön från Git Bash:** sätt `MSYS_NO_PATHCONV=1` före `jobb.mjs kor`. Annars blir `/mnt/d/...` en Git-sökväg och jobbet avslutas med exit 127.
- **Uppladdningen:** bygg.sh ger upp efter 25 min PROCESSING, men bygget kan ändå bli VALID.
  - Kolla med `node ios-linux/asc-xtool.mjs bygge <version> <nr> --variant roaddiner` innan du bygger om.
  - Kör sedan `jobb.mjs klar <jobb>`.
- **Köpens texter:** de ligger under `iap` i `tools/i18n/butik-<språk>.json`. Annars får köpen bara en och sv.
- **slapp.mjs:** pushen inuti skriptet saknar 8bitcat-token. Kör efteråt `bash tools/push.sh` och `bash tools/push.sh origin v<version>`.
- **Webbläsaren:** öppna länkar via PowerShell `Start-Process`. `cmd /c start` från Git Bash förstör adressen.
