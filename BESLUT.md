# BESLUT – Idle Gas Station: Road Diner

Rekommenderade val som togs utan att fråga (uppdraget 2026-12-21: «fråga inte Carl, ta de rekommenderade valen»). En rad per beslut.

- 2026-12-21 Namnet «Idle Gas Station: Road Diner» var ledigt och är reserverat i App Store Connect (Apple ID 6850287089, bundle io.eightbitcat.idlegasstationroaddiner, App ID LW48PH2G67). DSA satt till false.
- 2026-12-21 Grund: infrastrukturen (Capacitor, canvas, typsnitt, kit.js, stats8, Fler spel, kompisserver, självuppdatering, StoreKit, 15 språk, bygget i WSL) kopieras från Car Wash Tycoon, som gick hela vägen till inskick 19 dec. Själva spelet (macken, vägen, dinern, kunderna, personalen, gränssnittet) skrivs nytt, så att likhetskollen håller sig under 30 % mot Car Wash och Pixel Pizza (4.3-risken från Burger Tycoon).
- 2026-12-21 Grafikstil: pixel enligt konceptet och Carls kommentar, alltså Drömgården-stilen (kit.js, 2×2-pixlar, sel-out, markskugga).
- 2026-12-21 Carl mitt i bygget: «gör allt i drömgården stilen, se till att man kan placera ut allting själv.. så bilarna får köra fram till det». Macken blir ett rutnät (16 bildpunkter per ruta, 13 × 13 rutor ovanför vägen). Spelaren placerar och flyttar pumpar, kiosken med kassan, dinern, verkstaden, däckbytet, laddstolparna, lastbilsparkeringen, infarten, utfarten och dekor själv. Bilarna och förarna hittar vägen med vägsökning (bredden först över fria rutor). En placering godkänns bara om alla pumpar, dörrar och platser går att nå från infarten och utfarten går att nå.
- 2026-12-21 Kön står på vägen till vänster om infarten (högst 3 bilar). Kunder som inte får plats kör förbi i den andra filen.
- 2026-12-21 Bilar med rykande motor eller punktering kör själva till verkstaden eller däckbytet efter tankningen, och elbilar kör till en ledig laddstolpe.
- 2026-12-21 Carl: «som i rollercoaster spelet att man kan placera ut så ställer sig bilarna där», «bensin, diesel … tanka el», «en station för att fylla på luft i däcken» och «en station för att kunna tvätta bilen». Stationerna är egna saker att placera: bensinpump, dieselpump, laddstolpe, luftstation och biltvätt (plus verkstad, kiosk med kassa, diner och lastbilsparkering). Varje bil har behov (bränsletyp efter fordon, ibland luft, tvätt eller lagning) och kör till en ledig station av rätt slag. Är den upptagen ställer bilen sig i kö på rutorna framför (högst två per station). Biltvätten fanns inte i konceptet (för likt Car Wash Tycoon), men Carl vill ha den: den blir en liten station bland de andra, med egen kod och grafik.
- 2026-12-21 Guidefiguren heter Rosie (inte Majken, som Car Wash redan använder), så att spelen inte delar figur.
- 2026-12-21 Likhetskollen (likhetskoll.py mot 81 spelmappar): högst 13 % mot Car Wash Tycoon (Roller Coaster 11 %, TCG 10 %, Ski 10 %). Gränsen är 30 %.
- 2026-12-21 Ljudet i 1.0 är det syntade ljudet (samma val som Car Wash 19 dec). AI-musik och AI-ljud via grafikkortskön kommer som självuppdatering när Carl har lyssnat.
- 2026-12-21 Köpen i 1.0 (priser enligt spelets egen butik, stegen ≤ $0.99 och ≥ $19.99): Road Trip Pack $1.99 (startpaket, en gång, från tredje sessionen efter första stjärnan, 72 h), Double Till $4.99, Night Shift $2.99, 80 gems $0.99, 250 gems $2.99, 1 300 gems $9.99, The Whole Road $19.99. Inga annonser.
- 2026-12-21 Appen byggs för iPhone och iPad, så butiksbilderna görs i iPhone 6,9" (1320×2868) och iPad 13" (2064×2752) på alla 15 språk. Granskningsbilden för köpen är 1206×2622.
- 2026-12-21 Servern (Cloudflare Worker «roaddiner», roaddiner.8bitcat.io) har push-texter på 15 språk och djuplänken roaddiner://.
- 2026-12-21 Ikonen: röd bensinpump och neonskylt «DINER» i solnedgång, ritad i kod i Drömgården-stilen (64×64 bildpunkter, RGB utan alfa).
- 2026-12-21 Spelbalans: kassan går fortare för varje nivå (1,6 s × 0,92 per nivå, minst 0,4 s), så att kön vid kiosken inte stoppar macken.
- 2026-12-21 Granskningsnoterna (Notes) skrevs nya för Road Diner (Car Wash-texten fanns kvar i mallen). Köpens namn och korta texter finns nu på alla 15 språk i App Store Connect, med namnen från spelets egna översättningar.
- 2026-12-21 App Privacy: spel-innehåll och användar-id för appens funktion, köphistorik för analys (ASN) och statistiken (stats8), allt utan koppling till person och utan spårning.
- 2026-12-21 Bygget 1.0 (1) gjordes hemma i WSL via byggkön. inskickskoll.py gav 0 fel och en varning om iPad (iPad 13"-bilderna finns). Uppladdningens väntan tog slut efter 25 min, men bygget blev VALID. TestFlight: IN_BETA_TESTING, och Carls inbjudan är skickad igen (han stod som INVITED).
- 2026-12-21 Inskickad till App Review utan att fråga (appstore.md): version 1.0, bygge 1, inskick ad50495d, släpps efter godkännande (AFTER_APPROVAL), med alla sju köp i samma inskick. Kina är avstängt.
- 2026-12-21 Apprapporten för 1.0 i TestFlight är beställd i tornet (rules/appstore.md).
- 2026-12-21 Apprapporten för 1.0 är klar i tornet (https://kingensdator.taildec823.ts.net/rapport/idle-gas-station-road-diner/): fem flikar, 37 förslag, varav 35 kan gå som självuppdatering.
- 2026-12-21 Rapporten hittade att borta-intäkten blev 0 vid kallstart (sparningen vid starten skrev över förra besöket), så föreståndaren och köpet Nattskiftet ($2.99) gav inget efter en omstart. Felet gäller ett köp som säljs, så det rättades direkt utan att vänta på Carls val (commit 34d29f7, provat med och utan rättning i Playwright) och släpptes som självuppdatering 1.0.1. Övriga förslag väntar på Carls kryss i rapporten.

## Rapportens förslag, byggs i dev (2026-12-21, Carl «allt ska göras»). Släpps som självuppdatering först när 1.0 är READY_FOR_SALE.
- u1 Huvudskärmen: Butik och Meny är egna knappar med text (47×45 pt), en remsa «Nästa: <mack>» med stjärnor och mynt ovanför listen, och nivålappar på stationerna (grön pil när en uppgradering går att köpa).
- u2 Tryckytor: hela stationen öppnar sin ruta, bilen går att trycka på, och stängknappar och nej-knappar är minst 26 bp (≈43 pt).
- u3 Guiden: väntar på första bilen («titta på vägen»), pekar på bilen och fortsätter med två nya steg: hämta första stjärnan och anställ pumpskötaren.
- u4 Målrutan: visar mynten som krävs för nästa mack redan innan stjärnorna är klara.
- u5 Butiken: erbjudandet står först med nedräkning, sedan köpen, Återställ och ädelstenar.
- u6 Menyn: musik och ljud har − och + i stället för bara ett tryck.
- m1 Dagsmål som kräver något spelaren inte har byggt väljs inte, och två nya dagsmål finns (kassan, bygg något).
- m3 Tips en gång: «En grön lapp betyder att du kan uppgradera».
- m2 Andra pumpen föreslås bredvid den första på samma rad (bilarna ställer sig på var sin sida), i stället för ovanför.
- m4 En bil som väntar tankar själv efter 6 s, tre gånger så långsamt. Ett tryck ger full fart igen. Gäller inte guidens två första steg.
- m5 Första gången det står kö förklaras siffran vid pumpen. De tre första kunderna som kör vidare får «Körde vidare» vid bilen och ett tips (pumpskötaren eller en pump till). Tips visas nu ett i taget i 5 s.
- m6 Första gången en gäst beställer i dinern pekar Rosie på bubblan («Tryck på bubblan för att servera»). Visas inte med servitris eller för den som redan har serverat tre gånger. Guiden har nu engångspekare för sådant som kommer senare i spelet.
- m9 När de tio stjärnorna är klara ger mynten mot nästa mack delbelöningar: +5 ädelstenar vid 25 000 och +10 vid 45 000 (andelar av priset, så samma gäller längre fram). Strecken syns på myntmätaren i Nästa-remsan. Tipset om missade kunder visas bara för nya spelare (färre än 5 stjärnor).
- a1 Bilarna i kö stannar två rutor isär (en bil är längre än en ruta) och aldrig på rutan rakt ovanför ett hus. En station tar bara så många i kö som får plats på vägen från infarten.
- a2 Svängarna skärs av (6 bp före och efter hörnet) och bilen visar en sned bild mitt i svängen. Den sneda karossen är gemensam för alla bilar i deras egna färger (lastbil och mc svänger som förut), eftersom en egen snedbild per fordon vore många dagars ritande. Vid utfarten väntar bilen på en lucka i filen, högst 4 s.
- a3 Spökrutan vid placering är tätare (50 %) och har en blinkande kant med mörka hörn, grön där det går att ställa och röd där det inte går.
- a4 Två–tre mynt flyger i en båge till myntmätaren vid varje betalning och ikonen studsar när de kommer fram. Myntlappar på samma ställe sprids isär och staplas uppåt.
- a5 Servitrisen går till bordet med tallriken (0,35 s), står kvar en stund och går tillbaka. Rätten syns på bordet först när hon kommit fram.
- a6 Mekanikern och tvättaren står vid sin station när de är anställda och jobbar i tre bilder när en bil är inne (skiftnyckel som blänker, svamp upp och ner).
- a7 Medan en bil tankar hänger en slang från pumpen till bilen, och vid laddaren en kabel med grön kontakt.
- a8 Luftstationen får en röd slang till bilen och ett litet däck vid hjulet som växer i takt med mätaren.
- a9 Bygge och uppgradering firas: stationen studsar, damm vid foten och stjärnor som stiger. Vid uppgradering studsar nivån i rutan direkt, och firningen i macken (med en «Nivå N»-lapp per sort) kommer när rutan stängs, så att den inte flyter bakom rutan.
- a10 När ett mål hämtas flyger stjärnan i en båge med ett litet spår från knappen till stjärnmätaren. Mätaren räknar den först när den kommer fram och studsar då.
- s1 Milstolpar vid nivå 10, 25 och 40: stationens betalning dubblas (inbyggt i prisF, så allt som stationen tjänar följer med). Stationsrutan visar strecken på nivåmätaren och nästa milstolpe; när den nås kommer en egen firning och «Milstolpe! … betalar nu dubbelt!». Spelare som redan är över nivå 10 får dubbleringen direkt.
- s2 Ungefär var 2,5 minut (inte under guiden, inte mc) kommer en VIP-kund med guldlapp, gnistor och en mätare: trycker du på bilen inom 8 s betalar den tio gånger, annars dubbelt. Pumpskötaren och självbetjäningen väntar de 8 sekunderna. Tips de två första gångerna.
- s3 Bilalbumet: tre sidor (vägens vanliga, långväga, sällsynta med långtradare, veteranbil och VIP). Varje fordonstyp som tankar hamnar där med antal; osedda visas som siluett. En full sida ger 25 ädelstenar. Albumet öppnas med en knapp i Mål-rutan, som lyser när en sida går att hämta.
- s4 Dag och natt efter telefonens klocka: skymning 18–19, natt 19–06, gryning 06–07. På natten tonas macken mörkblå, skyltarna på kiosken och dinern lyser med neonsken i sin egen form, gatlyktorna lyser och bilarna har strålkastare. Nattkunder betalar 25 % mer (kassan och dinern). Tips första kvällen. Albumet fylls dessutom från tidigare tankningar vid start, så att den som spelat innan inte får en rad «Nytt i albumet».
- 2026-12-21 s5 (besök en väns mack): «Hälsa på» på varje kompisrad öppnar vännens tomt ovanifrån (hus i Drömgårdens färger, ikon och nivå, pynt, in- och utfart) med stjärnorna. «Lämna dricks» en gång per vän och dag ger båda max(40×mult, 90 s av takten) mynt; mottagaren hämtar dricksen var 5:e minut. Macken rapporteras var 10:e minut och när appen läggs undan. Servern: kolumnen spelare.mack, tabellen dricks, /mack /besok /dricks /dricks/ta (bara kompisar, rensas efter 14 dagar). Servern deployas med självuppdateringen efter att 1.0 är READY_FOR_SALE.
