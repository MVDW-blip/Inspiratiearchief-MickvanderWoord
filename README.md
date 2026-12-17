# Inspiratiearchief

Een eenvoudige, zelf-gehoste galerij. Jij bezit alle bestanden; er draait geen
server en je hebt geen domein nodig.

## Online

De site staat live op **https://mvdw-blip.github.io/Inspiratiearchief-MickvanderWoord/**
(GitHub Pages, repository `MVDW-blip/Inspiratiearchief-MickvanderWoord`, branch `main`, map `/ (root)`).
Wijzigingen pushen met GitHub Desktop → **Push origin**; na 1–3 minuten staat het online.

## Structuur

- `index.html` — de index: een vierkant met willekeurig opploppende beelden uit de thema's,
  zwevende 3D-objecten (metaal: overige connecties; glas: 24 days challenge en alle beelden)
  en een zwevend, wazig rood stoplicht naar presearch (wordt groen als je erover gaat).
  Op een telefoon of tablet (geen muis) staan die pagina's als tekstlinks onder het vierkant, zonder 3D;
  op code tests wordt het object dan een knop "verras me", en de werkbalk heeft daar geen Glue en Heatmap.
- `alles.html` — alle beelden van de hele site op één pagina.
- `code.html` — code tests: honderddertien effecten in code, als proef voor een portfolio (ingang: de zwevende `</>` op de index).
- `themas.html` — het thema Grey matter V1: titel, tekst, alle beelden uit `images/greymatterv1/` en onderaan de websites.
- `karakters.html` — de karakters achter AI: per groep een raster zoals bij de thema's, onder elk beeld de naam met een
  blauwe link naar de bron en de uitleg, en onderaan een leeslijst (ingang: "deelvraag 1" in de tekst van Grey matter V1).
- `connectors.html` — overige connecties.
- `24days.html` — de 24 days challenge, per dag.
- `presearch.html` — presearch 2 en daaronder presearch 1, op datum genummerd. Pdf's en .ai-bestanden
  kun je pagina voor pagina doorbladeren.

Op elke pagina behalve de index staan rechtsonder zes knoppen. Slepen kan niet; een klik op een
beeld opent hem groot.
- **Glue** — alle beelden plakken aan de cursor (**Unglue** zet ze terug).
- **Replace** — de beelden wisselen van plek binnen het raster; elke klik een andere volgorde.
- **Fly** — alle beelden gaan zweven (**Land** zet ze terug).
- **Transparent** — alle beelden half doorzichtig (50%); nog een keer drukken zet het uit.
- **Invert** — alle beelden in negatief (kleuren omgedraaid); nog een keer drukken zet het uit.
- **Reset** — alles terug op de oorspronkelijke plek en volgorde, en Transparent en Invert uit.
Esc zet alles terug in het raster.

**Heatmap** (ook op de index): vanaf het moment dat je de site binnenkomt wordt op elke pagina
bijgehouden waar je muis is geweest — een spoor als je beweegt, warmer waar je stilstaat. Alleen in je
eigen browser; weg zodra je het tabblad sluit. De knop laat het zien als warmtebeeld en blijft aan op
de volgende pagina's; linksonder staat dan je route door de site.

Rechtsboven op elke pagina staat een klein menu naar de andere pagina's. Beelden kun je ook met het
toetsenbord openen (Tab, Enter); op een telefoon veeg je naar het volgende beeld.

## Code tests

Elke test is één los bestand in `images/code/` en staat als tegel in `data.js` (sectie `code`), dus je kunt
ze in de Archief Editor verslepen of weghalen. Er zitten geen bibliotheken in.

- **Meenemen naar je portfolio:** kopieer het `.html`-bestand, `kit.js` en de map `assets/`. Klaar.
- **Voor je portfolio gemaakt:** *kier* (opening), *laden* (laadscherm en menu), *vouwblad* (projectpagina), *vermist* (404-pagina),
  *rits* (overgang tussen projecten), *kortom* (over mij), *bel* (contact), *kookwekker* (rondleiding),
  *vacuüm* (opening met 3D-modellen), *lichtbak* (overzicht), *bon* (overzicht of slot), *stekker* (menu),
  *schaduw* (opening en overzicht), *vertrek* (menu en overzicht), *werktekening* (projectpagina voor 3D-werk), *rolgordijn* (overgang),
  *uitklap* (projectpagina), *vlek* (overzicht), *beslagen* (contact), *afdruk* (over mij), *verdwaald* (404), *lont* (laadscherm), *duimboek* (projectpagina), *lint* (opening), *domino* (overgang), *knikkers* (overzicht), *filament* (laadscherm), *kraslot* (contact), *spijkerbord* (menu), *koelkast* (over mij), *nabeeld* (projectpagina), *toestel* (overzicht als televisie), *koraal* (opening: je naam groeit; het adres onthoudt het patroon),
  *kaartenbak* (de 24 days als kaartenbak, live uit `data.js`), *maatvoering* (over mij: de pagina meet zichzelf), *chroom* (opening die het archief weerspiegelt),
  *uitsparing* (menu), *ontwikkelbak* (laadscherm in de doka), *factoren* (het hele archief, gesorteerd op wat de pixels zeggen),
  *drukproef* (projectpagina als risodruk), *zandloper* (laadscherm), *weefgetouw* (overgang), *draaiknop* (menu), *scherptediepte* (over mij),
  *rasterwissel* (overgang), *wildplak* (opening: scheur de affiches eraf) en *handtekening* (contact in neon). In *opstelling* zet je ze samen als één site.
  Ze lezen allemaal `werk.js`: je naam, per project een titel, beeld, zin en link, de tekst over jezelf en je contactgegevens (nu nog voorbeelden). Pas dat ene bestand aan (beelden in `assets/werk/`)
  en alle stukken veranderen mee. Nodig: het `.html`-bestand, `kit.js`, `werk.js` en `assets/werk/`.
- **Als blok in een andere pagina:** `<iframe src="04-glasblazer.html"></iframe>`. Met `#tegel` achter het adres
  verdwijnen de tekst en de knoppen.
- **Beelden:** de beeldtests (*glasblazer*, *natte verf*, *scheur*, *glas in lood*, *slijmzwam*, *leesbril*, *smelt*, *pareidolie*, *snaren*, *anamorfose*,
  *databreuk*, *droste*, *kaarsen*, *tegels* …) kiezen bij elk bezoek uit alle beelden van het hele archief (`Kit.archief()` leest `data.js`), dus wat je
  toevoegt komt vanzelf mee. Los meegenomen zonder `data.js` gebruiken ze het lijstje uit `images/code/assets/` dat bovenin de test staat.
- `assets/atlas.jpg` is een momentopname van het hele archief (389 beelden, 9 december 2026), voor *oneindig archief*,
  *vrije val*, *vastgelopen*, *lawine*, *duizendpoot*, *kaart*, *rondweg* en *akkoord*. Is het archief gegroeid? Draai
  `python3 images/code/assets/bouw-atlas.py .` in de map van de repository (eenmalig `pip install pillow numpy`). *Wenteltrap*, *leesbril* en *kaart* lezen `data.js` en zijn dus altijd actueel.
- `assets/modellen/` zijn de 3D-modellen uit dit archief in een klein formaat, voor *röntgen*, *pudding*, *stof*, *printfout*, *rgb*, *maquette*,
  *scan* (mri-plakken), *lidar*, *echtheid* (hologram), *penning*, *oscilloscoop* (met geluid: de vorm is het geluid), *stereogram*, *brandpunt* (glas en caustics),
  *fotogrammetrie*, *gietvorm*, *plotter* (met een echte SVG om te downloaden), *sneeuwbol*, *zoetroop*, *spleet* (slit-scan) en *spiegelkabinet*. *Smeltpunt* is een opening: je naam van was.
  Ambachten: *stempel* (contact), *sjabloon* (spuitbus), *kopieerapparaat* (elke kopie van de vorige), *luchtfoto* (het archief als landschap) en *letterpers*
  (`…-print.bin` is het pad dat een 3D-printer zou afleggen).
- *Lithofaan* maakt van beelden uit het archief een geprinte plaat: pas als de lamp erachter staat zie je de foto.
- De webcam in *tijdlaag* en *onbewaarbaar* en de microfoon in *kaarsen* gaan pas aan als je op de knop drukt; beeld en geluid blijven in de browser.

## Archief Editor (bewerken op je Mac)

`editor/` is de bewerkbare versie van het archief: een Mac-app waarin je alles kunt slepen,
rangschikken en aanpassen, en met één knop online zet. Hij gebruikt dezelfde `style.css` als de site,
dus hij ziet er precies zo uit. Links staat een matglazen kolom die zo hoog is als de regels erin:
de knoppen, de pagina's, en onder de open pagina de secties (⌘\\ of "Verberg" klapt hem in).
Ga met de muis over een sectie voor "+ beelden · + link · + vraag · + tekst · + html · verwijder";
klik op een titel, vraag of tekst om hem direct aan te passen.

- **Bouwen (eenmalig):** `zsh editor/build.sh` → `editor/Archief Editor.app`. Sleep hem naar je Dock.
- **Beelden toevoegen:** sleep foto's, video's, pdf's, html of hele mappen uit de Finder in een sectie
  (of op een sectie in de kolom). Foto's worden max. 1600 px (kleine blijven zo), screenshots worden jpg,
  video's worden kleiner en **zonder geluid**, pdf's krijgen hun pagina's. Originelen gaan naar de prullenbak
  (`archief-editor/originelen-…`).
- **Rangschikken:** sleep beelden binnen het raster of naar een andere sectie (ook via de kolom);
  sleep links; sleep secties in de kolom, of op een andere pagina (thema's, 24 days…) om ze te verhuizen.
  Een knipperende, gestippelde rode streep laat zien waar het terechtkomt.
- **Index en nieuwe pagina's:** "index" in de kolom toont de echte index als kijkdoos. Sleep een `.stl` of `.obj`
  op de index (of op "+ nieuwe pagina") → er komt een nieuwe pagina bij, met dat model als zwevend object op de
  index. Klik op een object in de kolom om de naam te veranderen, glas/metaal te kiezen of het weg te halen.
  De objecten staan in `objects.js`.
- **Meer tegelijk:** klik een beeld aan, ⇧-klik of ⌘-klik voor meer (⌘A = de hele sectie). Sleep er één en ze gaan
  allemaal mee, of kies rechtsonder "verplaats naar…" — ook naar een sectie op een andere pagina. ⌫ haalt ze weg.
- **Bekijken:** dubbelklik of spatie opent een beeld groot; ← → bladert.
- **Plakken:** ⌘V zet een gekopieerd beeld of webadres in de sectie onder je muis.
- **Zoeken:** ⌘F zoekt in alle titels, teksten, bestandsnamen en links. Met het schuifje in de kolom maak je de
  beelden kleiner, handig bij het rangschikken. `?` laat alle toetsen zien.
- **Links:** "+ link" of sleep een link uit je browser → titel en voorbeeldbeeld worden opgehaald. Klik op het
  voorbeeld om zelf een beeld te kiezen, op het adres om het te veranderen, op "Link ↗" om er een download van te maken.
- **Bewaren:** alles wordt meteen in `data.js` opgeslagen. ⌘Z / ⇧⌘Z = ongedaan maken / opnieuw.
- **Publiceer online:** commit + push naar `presentatie` en `main`; na ±1 minuut live. Beelden die je uit het
  archief hebt gehaald gaan dan naar de prullenbak. Staat er op GitHub een nieuwere versie, dan wordt die eerst
  samengevoegd; lukt dat niet vanzelf, dan verandert er niets en zegt de editor wat er aan de hand is.
- **Ophalen:** is er op GitHub iets nieuws, dan staat onderin de kolom "nieuwe versie op GitHub: ophalen".
- **Karakters (het onderzoek):** op de pagina "karakters" in de kolom bewerk je alles zoals het op de site staat.
  Klik op een tekst om hem aan te passen: de notities bij "Wat opvalt", de naam en uitleg van een groep, en per
  karakter de naam, wie het maakte, de uitleg, de namen van de bronnen en onder elk beeld van wie het is.
  Ga met de muis over een karakter voor "+ beeld · + bron · ← → · verwijder karakter"; ← → schuift het een plek op
  (aan het begin of eind van een groep naar de groep ervoor of erna). Bij een bron: klik op het adres om het te
  veranderen, ↑ maakt hem de eerste (de blauwe link onder het beeld), × haalt hem weg. Sleep een beeld uit de Finder
  of je browser op een karakter (of op het grijze vak) om het toe te voegen, sleep een beeld naar een ander
  karakter om het te verhuizen, of sleep een webpagina erop om er een bron van te maken; ⌘V doet hetzelfde bij het
  karakter onder je muis. "+ karakter" staat aan het eind van elke groep, "+ groep" en "+ notities" boven de sectie.
- Zonder app: `python3 editor/server.py --open` (opent de editor in je browser).

## Teksten aanpassen

Pas titel, vraag en tekst van het thema aan in `data.js` en push de wijziging.

## Een afbeelding of link toevoegen

1. Zet de afbeelding in de juiste map, bijv. `images/greymatterv1/`, en voeg
   de bestandsnaam toe aan `images` in `data.js`.
2. Een link: voeg `{ "title": "...", "url": "...", "image": "images/links/....jpg" }`
   toe aan `links`. Het voorbeeldplaatje mag je weglaten.
3. Video: gebruik `.mp4` (H.264). Pdf: zet elke pagina als beeld in `pages/` (zie data.js).
4. Een karakter: het makkelijkst in de Archief Editor (zie hierboven). Met de hand: kopieer in `data.js` bij
   `"slug": "karakters"` een karakter (`name`, `by`, `text`, `images`, `sources`). Het beeld zet je in
   `images/karakters/` en ook in de lijst `images`; de nummers maakt de site zelf.
5. Push de wijziging met GitHub Desktop — binnen een paar minuten staat hij live.

## Zonder GitHub, lokaal testen

Je kunt de site ook meteen bekijken op je eigen computer: open een terminal
in deze map en run `python3 -m http.server`, open dan
`http://localhost:8000` in je browser.
