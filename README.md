# Absurdistan – CRM edícia

Originálna slovenská párty kartová hra pre 3 až 8 hráčov, so 267 otázkami a 624 originálnymi odpoveďami z fiktívneho prostredia analytického CRM, reportingu, poisťovníctva a kancelárskej satiry. Obsahuje aj drsnejší humor a 50 krátkych, suchých a absurdných kariet z bežného života, nezávislých od CRM.

## Spustenie

Otvorte `index.html` v prehliadači alebo použite GitHub Pages. V nastaveniach repozitára **Settings → Pages** vyberte **Deploy from a branch → main → / (root)**.

- **Proti botom:** jeden človek a 2–7 botov, bez potreby internetu.
- **Online:** hostiteľ vytvorí miestnosť, pozve hráčov cez šesťmiestny kód alebo odkaz a doplní botov. Hostiteľ musí počas hry zostať online.
- Prvý moderátor sa losuje, potom sa moderátor strieda; hráči anonymne odosielajú jednu alebo dve karty. Moderátor vyberá víťaza kola. Cieľ je 3, 5, 7 alebo 10 bodov. Čas na odpoveď je nastaviteľný (predvolene 90 sekúnd, možnosť vypnutia); po vypršaní času hra doplní náhodnú platnú odpoveď. Po každých desiatich dokončených kolách sa otvorí prestávka so žolíkom: každý hráč môže raz vymeniť dve karty za náhodné a následne potvrdiť pripravenosť. Boti sa pripravia automaticky. Víťaz má samostatnú výsledkovú obrazovku a nová hra vyžaduje potvrdenie hostiteľa.

## Technické poznámky

Statická aplikácia bez prihlasovania, bez databázy a bez inštalácie. Online režim používa WebRTC a PeerJS 1.5.5 z verejného CDN a verejný signalizačný server PeerJS. Dostupnosť alebo sieťové obmedzenia môžu ovplyvniť online režim; hostiteľ udržiava autoritatívny stav v pamäti. Pri odpojení hosťa počas hry ho nahradí bot. Boti volia odpovede z vlastnej ruky a rozhodujú náhodne. Nejde o AI jazykové modely. Na pokojné skúšanie stačí režim proti botom.

Hra je samostatný originálny projekt s vlastnou identitou, dizajnom a textami kariet. Nie je oficiálnym vydaním žiadnej inej kartovej hry.

## Mobilná verzia

Rozhranie je optimalizované pre telefóny. Na Androide môžeš hru pridať na domovskú obrazovku cez menu prehliadača alebo tlačidlo App. Webová aplikácia sa potom otvára v samostatnom okne, a po prvom načítaní podporuje režim proti botom offline. Online režim vyžaduje internet.

Priečinok `android/` obsahuje zdrojový kód jednoduchej Android aplikácie s natívnym kontajnerom WebView, ktorá otvára aktuálnu verziu webovej hry a pri nedostupnom internete ponúkne pribalenú verziu. GitHub Actions zostavuje testovacie APK. Nie je to publikácia v Google Play ani natívne prepísaný herný engine.

## Rozmanitosť kariet a kontrola otázok

Hra si ukladá odtlačky už rozdaných odpovedí a zobrazených otázok lokálne v prehliadači podľa prezývky (vrátane botov). Pri dobieraní uprednostňuje karty, ktoré daný hráč ešte nedostal z aktuálneho balíčka; po prejdení všetkých kariet začne nový cyklus. Pri výbere otázky uprednostňuje otázky, ktoré ešte nevidelo čo najviac ľudských hráčov. Online hostiteľ prijme malú históriu kariet od hosťa a posiela mu späť len jeho vlastnú históriu. Staré zápasy vytvorené pred touto aktualizáciou nie sú spätne zaznamenané. Pri vymazaní lokálnych údajov alebo zmene prezývky sa história začne odznova.

Všetkých 267 otázok bolo skontrolovaných, 57 preformulovaných. Súbor `tests/card-coverage.json` obsahuje dve ručne vybrané kombinácie z existujúceho balíčka pre každú otázku; automatický test kontroluje počet kariet a platnosť odkazov. Výber kariet zostáva náhodný, nie je zaručené, že každá jednotlivá ruka obsahuje ideálnu tematickú odpoveď.
