# Idle Gas Station: Road Diner

*Tycoon (bensinmack och vägkrog)* · koncept k-202612211554-1 från Studions konceptfabrik, släppt i produktion av Carl 2026-12-21 16:27:50

**Carls kommentar vid släppet:** Gör det i drömgården stilen.

> Ta över en rostig enpumpsmack vid ökenvägen och bygg den till vägens bästa rastplats med pumpar, verkstad, diner och laddstolpar.

Faster Majkens gamla mack Kaktushörnet ligger vid en solig ökenväg och har en enda rostig pump. Spelaren tar över och bygger upp den, medan bilar, husbilar, motorcyklar och långtradare rullar in hela dagen. När den första macken går bra öppnas nästa längs samma väg: bergspasset, kusten och storstaden.

## Namn och sökord
Undertitel: **Idle Fuel & Diner Simulator**. Hette tidigare Gas Station Tycoon: Pixel Stop. «Idle Gas Station: Road Diner» innehåller sökordet «idle»: de tio första träffarna i App Store har 2,6 mn betyg tillsammans, och 5 av dem har över 100 000. Det ger 42 poäng, mot 34 för «Gas Station Tycoon: Pixel Stop».

Sökord: gas station, tycoon, idle tycoon, gas station simulator, car games, simulator, truck stop, idle

## Grafikstilen (jämförelse, 1–5)
- pixel: genre 4, målgrupp 4, sticker ut 4, bygga 5 = **17** – En mack och diner sedd snett uppifrån med många små bilar, kunder och personal är precis det kit.js och Drömgården-stilen klarar snabbast, och bland topp 10 är bara Idle Slayer i pixel och ingen av tycoon-spelen.
- low poly: genre 5, målgrupp 5, sticker ut 2, bygga 2 = **14** – Tycoon-spelarna är vana vid 3D-dioramor som Idle Miner, Egg Inc, Supermarket och Oil Empire, men då ser macken ut som alla andra och varje bil, byggnad och figur blir en egen Blender-modell.
- vektor/platt: genre 4, målgrupp 3, sticker ut 2, bygga 4 = **13** – Platta former går snabbt och syns tydligt, men de ser ut som AdVenture Capitalist och Epic Stickman och ger inte samma värme åt ökenmacken och neondinern.

## Så spelas det
- Bilar svänger in från vägen och ställer sig i kö vid pumparna
- Tryck på en pump för att tanka, kunden betalar i kassan
- Hungriga förare går till dinern, tryck för att servera pannkakor och kaffe
- Mynten går till fler pumpar, snabbare personal och nya byggnader
- Anställ en föreståndare per station så att macken tjänar medan du är borta
- Klara dagens mål, t.ex. tanka 20 husbilar, och få stjärnor
- Fyll stjärnmätaren och öppna nästa mack längs vägen

## Kärnloop
- Kunder kör in och väntar i kö
- Tryck för att tanka, servera och ta betalt
- Uppgradera pumpar, personal och byggnader
- Nästa byggnad eller mack syns med pris och lockar

## Huvudskärmen (skiss)
```
$12.4K   Nv 7    [BUTIK]
+--------------------------+
| DINER  [==]  KIOSK  [==] |
|   o o          o         |
|==========================|
| [P1] [P2] [P3] [+ pump]  |
|  bil  van  ---           |
|==== VAGEN ======> =======|
|  lastbil>     bil>       |
+--------------------------+
Stjarnor ****- Nasta: Berg
[UPPGR] [PERSONAL] [KARTA]
```

## Progression
Fyra mackar längs samma väg (öken, bergspass, kust, storstad) med 8–10 byggnader var: pump, kassa, verkstad, diner, kiosk, däckbyte, laddstolpar och lastbilsparkering. Nästa låsta byggnad står alltid utritad med pris, och stjärnmätaren högst upp visar hur långt det är kvar till nästa mack.

## Skäl att komma tillbaka
- Macken tjänar pengar medan spelaren är borta (upp till 8 timmar, längre med Nattskiftet)
- Dagliga mål och en dagbelöning som växer med dagar i rad, med en räddningsdag om man missar en dag
- Veckohändelser på vägen med egna kunder och priser: husbilskaravan, veteranbilsrally och lastbilskonvoj

## Notiser
- Lokal: «Kassan är full – 8 timmars intäkter väntar vid Kaktushörnet»
- Lokal: «En husbilskaravan närmar sig! Dubbel dricks i en timme»
- Server: «Din kompis Lisa har just öppnat sin andra mack – kolla hennes väg»

## Pengar och drivkrafter
**Kroken** (de första 30 sekunderna: vad får spelaren att börja och fastna): Första skärmen visar en rostig pump, en bil som tutar och en blinkande hand: ett tryck och tanken fylls med ett klunkande ljud och mynten klingar. Efter 20 sekunder räcker mynten till pump nummer två, och kön blir genast kortare.

**Loopen** (kärnloopen och varför man spelar en runda till): Kunder kör in, spelaren tankar och serverar, och mynten går till nästa uppgradering, som alltid står utritad med pris. Stjärnmätaren mot nästa mack är nästan full, och en ny byggnad är bara några mynt bort.

**Återkomsten** (varför man kommer tillbaka i morgon): Föreståndarna fortsätter tjäna medan spelaren är borta, och en full kassa väntar i morgon. Dagliga mål, en växande dagbelöning och veckohändelser som husbilskaravanen ger nya kunder och priser.

**Så tjänar vi pengar** (köpen, priserna och modellen): Köp i appen utan annonser: Roadtrip-paketet 25 kr, ädelstenar för 12, 29 och 119 kr, Nattskiftet 39 kr, Dubbel kassa 59 kr och Allt-i-ett: Hela vägen för 249 kr.

**Varför man köper** (vad som får spelaren att vilja köpa, och i vilket ögonblick köpet erbjuds): Köpet erbjuds när spelaren redan känner behovet: Nattskiftet direkt efter att kassan slagit i taket under natten, Dubbel kassa när nästa mack syns men är låst, och ädelstenar när en uppgradering nästan räcker.

**Längre fram med köp** (hur köpen tar spelaren längre fram utan att det blir orättvist): Köpen ger fart (dubbel intäkt, längre borta-tid) och kosmetika (skyltar, veteranbilar), aldrig innehåll som inte går att nå annars. Alla mackar och byggnader öppnas med mynt och stjärnor, så den som inte betalar når lika långt, bara lite senare.

## Så får vi folk att betala
Spelet är gratis och har köp som snabbar på och utökar. Spelaren betalar för att slippa vänta (dubbel intäkt, längre nattskift) och för att nå nästa mack tidigare. Allt går att nå med mynt och stjärnor.

- Roadtrip-paketet (25 kr): 50 ädelstenar, en guldpump som tankar dubbelt så snabbt och 2 timmar dubbel intäkt – erbjuds: En gång efter första stjärnan, tidigast i session 3, och gäller i 72 timmar
- Dubbel kassa (59 kr): All intäkt dubblas, för alltid – erbjuds: I butiken och när första macken har nått 3 stjärnor och nästa mack är låst
- Nattskiftet (39 kr): Borta-intäkten räcker i 24 timmar i stället för 8 – erbjuds: När spelaren kommer tillbaka efter mer än 8 timmar och kassan har slagit i taket
- Näve ädelstenar (12 kr): 80 ädelstenar – erbjuds: I butiken
- Påse ädelstenar (Populärast) (29 kr): 250 ädelstenar – erbjuds: I butiken och när ädelstenarna inte räcker till en uppgradering
- Kista ädelstenar (Bäst värde) (119 kr): 1 300 ädelstenar – erbjuds: I butiken
- Allt-i-ett: Hela vägen (249 kr): Dubbel kassa, Nattskiftet, 3 000 ädelstenar, unika neonskyltar och veteranbilar som kunder – erbjuds: Står alltid överst i butiken som jämförelse

Första erbjudandet: Roadtrip-paketet visas en gång efter första stjärnan, tidigast i session 3, och gäller i 72 timmar.. Inga annonser och ingen spårning. Allt innehåll går att nå med mynt och stjärnor, och köpen sparar bara tid eller ger kosmetika.

## Stil
Grafikstil: **pixel** – Pixel fick högst summa eftersom stilen är snabbast att bygga för ett spel med många små fordon och figurer, och ingen av de stora tycoon-titlarna i topp 10 ser ut så. Den varma paletten med ökensol, neonskylt och solnedgång passar dessutom fantasin om en rostig vägmack, så stilen känns rätt för genren utan att se ut som 3D-konkurrenterna. (pixelstilen: C:\Users\palss\.claude\rules\pixelstil.md)

Drömgården-stilen: 2×2-pixlar, ljus uppifrån vänster, sel-out-kontur och markskugga under allt. Sett snett uppifrån: röda pumpar med runda mätare, en diner med neonskylt, kaktusar, rostiga vägskyltar, gula bilar, turkosa husbilar, långtradare, mekaniker i blåställ och servitris med kaffekanna. Varm ökensol, och solnedgång på kvällsmålen.

Palett: #3a2420, #c27a48, #f6e2b8, #e0503a, #4fa3a0

## Ljud
Lugn countryrock med slidegitarr från ACE-Step. Pumpklick, kassaklang, motorbrum, tutor och dinerklocka från Stable Audio, och korta repliker från förare med Orpheus.

## Motor
Tycoonmotorn i Pixel Pizza (pizzeria) för kunder, köer, personal och borta-intäkt, med fordonsfigurer och körbanor från Car Wash Tycoon: Pixel Garage

## Konkurrensen i App Store (–)


## Risker
- Ligger nära Car Wash Tycoon i tema och målgrupp, så biltvätt lämnas medvetet utanför och korslänkas via Fler spel
- Sökordet gas station har stora konkurrenter i idle-genren, så namnet och ikonen måste sticka ut
- Många fordonsfigurer och byggnader i fyra miljöer kan dra ut grafikarbetet

## Varför
Det följer exakt mönstret i de koncept Carl godkänt (tycoon, Drömgården-stilen, återanvänd motor), har ett sökt sökord som saknas bland våra appar och en tydlig progression med fyra mackar längs samma väg.

Konceptsidan med bilder: tornet → Studio → Öppna sidan
