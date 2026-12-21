# BESLUT – Idle Gas Station: Road Diner

Rekommenderade val som togs utan att fråga (uppdraget 2026-12-21: «fråga inte Carl, ta de rekommenderade valen»). En rad per beslut.

- 2026-12-21 Namnet «Idle Gas Station: Road Diner» var ledigt och är reserverat i App Store Connect (Apple ID 6850287089, bundle io.eightbitcat.idlegasstationroaddiner, App ID LW48PH2G67). DSA satt till false.
- 2026-12-21 Grund: infrastrukturen (Capacitor, canvas, typsnitt, kit.js, stats8, Fler spel, kompisserver, självuppdatering, StoreKit, 15 språk, bygget i WSL) kopieras från Car Wash Tycoon, som gick hela vägen till inskick 19 dec. Själva spelet (macken, vägen, dinern, kunderna, personalen, gränssnittet) skrivs nytt, så att likhetskollen håller sig under 30 % mot Car Wash och Pixel Pizza (4.3-risken från Burger Tycoon).
- 2026-12-21 Grafikstil: pixel enligt konceptet och Carls kommentar, alltså Drömgården-stilen (kit.js, 2×2-pixlar, sel-out, markskugga).
- 2026-12-21 Carl mitt i bygget: «gör allt i drömgården stilen, se till att man kan placera ut allting själv.. så bilarna får köra fram till det». Macken blir ett rutnät (16 bildpunkter per ruta, 13 × 13 rutor ovanför vägen). Spelaren placerar och flyttar pumpar, kiosken med kassan, dinern, verkstaden, däckbytet, laddstolparna, lastbilsparkeringen, infarten, utfarten och dekor själv. Bilarna och förarna hittar vägen med vägsökning (bredden först över fria rutor). En placering godkänns bara om alla pumpar, dörrar och platser går att nå från infarten och utfarten går att nå.
- 2026-12-21 Kön står på vägen till vänster om infarten (högst 3 bilar). Kunder som inte får plats kör förbi i den andra filen.
- 2026-12-21 Bilar med rykande motor eller punktering kör själva till verkstaden eller däckbytet efter tankningen, och elbilar kör till en ledig laddstolpe.
