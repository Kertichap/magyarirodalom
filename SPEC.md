# Irodalmi idővonal – specifikáció

Összefoglaló a projekt követelményeiről (Gellért kérése és válaszai alapján, 2026-12-06).

## Cél

Interaktív, böngészőben futó oktatási adatbázis középiskolásoknak irodalmi tananyaghoz.
Az alapja egy **kétoldalú idővonal**:

- **Magyar irodalom** (az idővonal egyik oldala)
- **Világirodalom** – minden, ami nem magyar (a másik oldala)

## Szerepkörök

| Szerep | Mit tehet |
|---|---|
| Diák (felhasználó) | Csak megnézi és böngészi az anyagot: nagyít, mozgat, rákattint egy bejegyzésre, elolvassa. Szerkeszteni nem tud. |
| Admin (Gellért) | Szerzőket és eseményeket ad hozzá **JSON fájlokkal**. Admin felület nem kell. |

## Felület

- **Teljesen magyar** nyelvű felület.
- Saját, új dizájn (lásd: Megjelenés). A feltöltött régi `index.html` dizájnját **nem** használjuk.
- Gesztusok, legyen sima és magától értetődő:
  - **Görgetés (egérgörgő) = nagyítás** a kurzor helyén
  - **Egérrel húzás / „pöccintés” = vízszintes mozgatás** lendülettel (inerciával)
  - Trackpad: kétujjas vízszintes húzás mozgat, csíptetés nagyít
  - Érintőképernyő: húzás és két ujjas csíptetés
  - Billentyűzet: ← → mozgat, + / − nagyít, 0 teljes nézet
- Kattintás egy bejegyzésre: részletes panel nyílik a rövid leírással (`roviden` mező; címsorok, alcímek, listák).
  A panel alján egyetlen nagy gomb, **„Tovább a tananyaghoz”**, nyitja meg a bejegyzés teljes tananyagát
  (`tartalom` mező) a tananyag-nézetben (lásd lent). Ha a `tartalom` üres, a gomb „Tananyag hamarosan” felirattal,
  letiltva látszik. Előző/következő és „mutasd az idővonalon” gomb nincs.
- **Tananyag-nézet:** teljes oldalas, kényelmes olvasónézet az oldal saját dizájnjában (Abhaya Libre, törtfehér
  háttér, középre zárt, kb. 720 px széles szöveghasáb, nagyobb betű). Fejléce ugyanaz, mint a panelé (fajta, cím,
  dátum, korstílus, felül a korstílus színű csík), alatta a `tartalom` Markdownból, a végén a szerkesztő neve.
  Felül ragadós sáv „← Vissza az idővonalra” gombbal; az Escape és a böngésző Vissza gombja is visszavisz a nyitott
  panelhez. Saját linkje van: `index.html#petofi/tananyag`, korstílusnál `index.html#kor-romantika/tananyag`.
  Telefonon is teljes képernyős.
- **A panel oldala (asztali nézet):** a panel nem takarhatja el azt, amire kattintottunk. Ha a kattintott bejegyzés
  (vagy korstílus időszaka) a képernyő jobb felén van, a panel balról csúszik be, egyébként jobbról. Ha a kattintott
  pont így is a panel alá esne (keskeny ablak), az idővonal nagyítás nélkül a szabad rész közepére úszik. Nyitott
  panel nem ugrik át a másik oldalra, amikor másik bejegyzésre kattintunk; csak bezárás után dönt újra.
  Kereséssel vagy közvetlen linkkel nyitva jobbról nyílik, és a bejegyzés a panel melletti szabad részre úszik.
  Telefonon a panel továbbra is alulról felcsúszó lap.
- Az ikon a bejegyzés mellett jelzi a fajtáját (szerző, esemény, mű …).

## Adatok

### Egy fájl = egy bejegyzés

Minden szerző és esemény **külön JSON fájl**. A szerzők és események **ugyanazt a sablont** használják,
csak az `ikon` mező különbözteti meg őket.

### Mezők

| Mező | Kötelező | Leírás |
|---|---|---|
| `cim` | igen | A bejegyzés címe (pl. „Petőfi Sándor”). |
| `ikon` | igen | Mi ez: `szerzo`, `esemeny`, `mu` beépített ikon, vagy bármilyen emoji (pl. `"🎭"`). |
| `oldal` | igen | `magyar` vagy `vilag` – az idővonal melyik oldalára kerül. |
| `korstilus` | igen | Korstílus kulcsa (pl. `romantika`), átmenetnél kötőjellel: `klasszicizmus-romantika`. Ez adja a színkódolást. |
| `ido` | igen | Időpont vagy időtartam, lásd lent. Ez jelenik meg az idővonalon. |
| `idoSzoveg` | nem | Ha a dátumot szövegesen akarod kiírni (pl. „kb. Kr. e. 8. század”). |
| `roviden` | igen | Rövid összefoglaló **Markdown** formában; ez jelenik meg a panelen. Szerzőknél ide kerül a **Főbb művei** lista is. |
| `tartalom` | nem | A **teljes tananyag** Markdown formában; a „Tovább a tananyaghoz” gomb ezt nyitja meg a tananyag-nézetben. Bármilyen hosszú lehet. Ha üres (`""`), a gomb „Tananyag hamarosan” felirattal, letiltva látszik. |
| `szerkeszto` | igen | A bejegyzést szerkesztő neve. |
| `fontossag` | nem | 1 (alap), 2 (fontos) vagy 3 (kiemelt). Zsúfolt nézetben a fontosabb kap előbb feliratot. |

### A szöveges mezők felépítése

Mindkét szöveges mező Markdown: `# Címsor`, `## Alcím`, `### Kisebb alcím`, `**félkövér**`, `*dőlt*`, `- lista`,
`1. számozott lista`, `> idézet`, `---` elválasztó, `[link](url)`, `![kép](url)`. Új sor a JSON-ban: `\n`.
A listák egymásba ágyazhatók: az alpont elé szintenként 2 szóköz kerül (`- Pont\n  - Alpont\n    - Al-alpont`);
szintenként más a felsorolásjel, és a tananyag-nézetben halvány függőleges vonal köti össze az alpontokat.

- **`roviden`** (panel): egy-két mondatos leírás címsor nélkül (a panel nem ír ki „Röviden” címet), szerzőknél
  utána `## Főbb művei` és a lista. Korstílusoknál itt van a `## Jellemzők` és a `## Főbb képviselők` is.
- **`tartalom`** (tananyag-nézet): a teljes tananyag, szabadon tagolva. A bejegyzés címét nem kell beleírni, mert a
  fejléc mutatja; érdemes `# Címsor`-ral kezdeni a fejezeteket.
- **Klasszicizmus tananyaga:** Gellért „Felvilágosodás” jegyzete, szóról szóra változatlanul (az elírásokkal együtt).
  Csak a formázás új: a jegyzet címe `#`, a félkövér főpontok `##` alcímek, a Word-behúzások egymásba ágyazott
  listák, a kettősponttal végződő címkék félkövérek, a dőlt mottók a végén idézetben.

Születési és halálozási helyek nem szerepelnek; a dátumok a panel fejlécében, az `ido` mezőből jelennek meg.

### Idő megadása

- Egy időpont: `"ido": "1772"` vagy `"ido": "1956-10-23"`
- Időtartam: `"ido": { "tol": "1823-01-01", "ig": "1849-07-31" }`
- Formátumok: `ÉÉÉÉ`, `ÉÉÉÉ-HH`, `ÉÉÉÉ-HH-NN`. Időszámításunk előtt: mínusz jel (`"-750"`).

### Példa

```json
{
  "cim": "Petőfi Sándor",
  "ikon": "szerzo",
  "oldal": "magyar",
  "korstilus": "romantika",
  "ido": { "tol": "1823-01-01", "ig": "1849-07-31" },
  "szerkeszto": "Gellért",
  "roviden": "Az 1848-as forradalom költője...\n\n## Főbb művei\n- János vitéz (1845)\n- Nemzeti dal (1848)",
  "tartalom": "# Élete\nPetőfi Sándor 1823-ban született...\n\n# Költészete\n..."
}
```

### Korstílusok

Minden korstílusnak **saját adatfájlja** van az `adatok/korstilusok/` mappában (pl. `romantika.json`; a fájlnév a
kulcs, erre hivatkoznak a bejegyzések). A korstílusoknak **nincs saját vonaluk** az idővonalon (a színük a
szerzőknél látszik); csak **kattintható szövegként** szerepelnek a tengely alatt, az időszakuk közepén. Kattintásra
megnyílik a saját panelük, ugyanúgy, mint az eseményeknél. Ha két felirat ütközne, a későbbi jobbra tolódik vagy
elrejtőzik, nagyításkor előjön.

**Az időszak kiemelése kattintásra:** amíg egy korstílus panelje nyitva van, az idővonalon látszik, mettől meddig
tart a magyar és a világirodalomban (az `idoszak` mezőből). Állandó színes sáv nincs, a kiemelés csak kattintásra
jelenik meg, finoman beúszva, és a panel bezárásakor eltűnik:

- oldalanként (magyar fent, világ lent) egy vékony vonal a korstílus színében közvetlenül a tengely mellett, a két
  végén rövid végjellel;
- mögötte a tengelytől kifelé elhalványuló, nagyon halvány háttér ugyanebben a színben;
- egy kis lekerekített felirat: „Magyar irodalom: 1818–1865” / „Világirodalom: 1813–1858”. Ha az időszak eleje balra
  kilóg a képből, a felirat a látható rész elején marad (az oldalcím mellett, vagy ha a panel bal oldalon nyílt, a panel
  szélénél).
- Ha a korstílusnak csak az egyik oldalra van időszaka (pl. antikvitás), csak az az oldal jelenik meg.
- Ha az időszak nem látszik egészen, az idővonal odaúszik, hogy mindkét oldal elférjen a nyitott panel mellett
  (a panel oldalától függően a képernyő bal vagy jobb szabad részén).
- A végjelek és a felirat kerete a korstílus színének kissé sötétített változata, hogy a világos színek
  (pl. reneszánsz) is jól látsszanak.

| Mező | Leírás |
|---|---|
| `nev` | Megjelenő név (pl. „Romantika”). |
| `szin` | Fő szín: ez színezi a sávot és a hozzá tartozó szerzők vonalát. |
| `masodlagosSzin` | Másodlagos szín a palettáról. Most nem jelenik meg; tartalék ott, ahol kontrasztot kell teremteni. (Sötét módban sem ezt használjuk, hanem a fő szín automatikusan világosított változatát, lásd Kezelőfelület.) |
| `idoszak` | Oldalanként az időszak: `{"magyar": {"tol": "1818", "ig": "1865"}, "vilag": {...}}` |
| `roviden`, `tartalom`, `szerkeszto` | Mint a bejegyzéseknél (`roviden` kötelező, `tartalom` lehet üres). |

**A színek egyetlen helye a korstílusok adatfájljai.** A kódban és a CSS-ben nincs korstílus-szín; a program
mindent innen olvas (sötét módban ezekből számolja a világosított változatot; a `js/konfig.js` csak egy semleges tartalékszínt tartalmaz arra az esetre, ha egy
korstílusnak nincs színe).

**Színpaletta** (Gellért képe alapján, fő szín / másodlagos szín; mindkettő szerepel az adatfájlokban):

| Korstílus | Fő | Másodlagos |
|---|---|---|
| Antikvitás | `#240cdf` | `#f1f2eb` |
| Középkor | `#522414` | `#dcc044` |
| Reneszánsz | `#b7d7ed` | `#faf1c1` |
| Barokk | `#eeabb7` | `#f7ce46` |
| Klasszicizmus | `#ed6c2d` | `#ecf3f2` |
| Romantika | `#ac2920` | `#e7c5b4` |
| Modernség | `#464c61` | `#686b79` |

**Átmenetek:** a bejegyzés `korstilus` mezője átmenetnél kötőjellel két kulcsot tartalmaz, pl.
`"klasszicizmus-romantika"`. Az ilyen szerző vonala a két szín közti színátmenettel jelenik meg.

### Betöltés (statikus oldal, nincs szerver)

- Az oldal statikus: HTML + CSS + JS, bárhol hosztolható (pl. GitHub Pages, Netlify), backend nélkül.
- A böngésző nem tud mappát listázni, ezért az `adatok/manifest.json` sorolja fel a bejegyzésfájlokat.
- Új bejegyzés: tedd a JSON fájlt az `adatok/bejegyzesek/` mappába, és futtasd a `frissites.py`
  szkriptet. Ez ellenőrzi a fájlokat, újraírja a manifestet, és elkészíti az `adatok/adatok.js`
  csomagot is, hogy az oldal szerver nélkül, dupla kattintással megnyitva is működjön.

## Megjelenés

Irány: Gellért vázlata (`terv-vazlat.png`). Ez csak durva ötlet, de ezt az irányt követjük.

- **Nincs felesleges információ.** Középen egy vékony, a teljes szélességen átfutó vízszintes tengely
  fő-, közép- és kis beosztásokkal; fölötte „Magyar irodalom”, alatta „Világirodalom” felirat bal oldalt.
- **Elegáns talpas (serif) betű: Abhaya Libre** a fő betűtípus mindenhol.
- **Nagyon finom törtfehér háttér.**
- **A képernyő vízszintes szélességét a lehető legjobban kihasználjuk**: az idővonal kitölti a teljes
  szélességet, nincs oldalsáv; a részletes panel csak megnyitáskor csúszik be, arról az oldalról, ahol nem takarja
  a kattintott bejegyzést (lásd: A panel oldala).
- **Színkódolás bekapcsolva:** a szerzők és események vonala a korstílusuk színét kapja; a korstílusok neve
  kattintható szövegként a tengely alatt áll (lásd: Korstílusok).

### Kezelőfelület

- **Nincs fejléc.** Az „Irodalmi idővonal” cím nagy, halvány **vízjelként** a fő idővonal bal felső üres részén,
  az idővonalon egy évhez (kb. 1060) rögzítve: az idővonallal együtt mozog, nem követi a felhasználót.
- Jobb alsó sarokban kicsi felirat: **Garamhegyi Gellért**.
- Az idővonal két végén rövid margó, hogy az 1000-es és a 2000-es évszám is látsszon.
- **Kereső:** jobb felül lebegő keresőikon, kattintásra kinyílik (billentyűzeten: `/`).
- **Lebegő menü középen alul:** kicsinyítés (−), Teljes nézet, nagyítás (+).
- **Sötét mód:** jobb felül, a kereső mellett egy kerek gomb vált világos és sötét téma között (világosban hold,
  sötétben nap ikon). Alapból a rendszer beállítását követi (`prefers-color-scheme`); ha a felhasználó a gombbal
  vált, a választás a böngészőben marad (`localStorage`, kulcs: `tema`), és onnantól az számít. A témát egy apró
  szkript a `<head>`-ben már a CSS előtt beállítja, így betöltéskor nem villan fel a rossz téma. A sötét téma meleg,
  nem koromfekete háttér (`#1b1915`) törtfehér betűvel; a színek CSS-változókban vannak (`css/stilus.css`,
  `:root[data-tema="sotet"]`), a működés a `js/tema.js` fájlban.
- **Korstílus-színek sötét módban:** a színek továbbra is csak az adatfájlokban vannak. A túl sötét színekből
  (pl. antikvitás, középkor, romantika, modernség) a program sötét módban kiszámol egy világosabb, de azonos
  árnyalatú változatot, hogy a sötét háttéren is legalább 4:1 kontraszttal látsszanak; a világos színek változatlanok.

### Két részre osztott idővonal

- **Fő rész: 1000–2000**, részletes. Az induló nézet és a „Teljes nézet” gomb is ezt állítja be: a képernyő
  teljes szélességét kitölti, a két szélén nincs üres hely. A sűrített rész csak kicsinyítéssel vagy görgetéssel érhető el.
- **Sűrített rész: Kr. e. 1000 – 1000** (antikvitás, kora középkor). Kevés esemény van itt, ezért
  kisebb helyen, sűrűbb rovátkákkal (több év egy beosztásra) jelenik meg.
- A sűrített rész a képernyő bal szélén **keskenyen, de látványosan belóg** (kicsit sötétebb háttér, árnyékolt
  határ 1000-nél), jobbra húzással előhozható. A színezett háttér a bal margón is kifut az oldal széléig.
- **2000 után levágjuk** az idővonalat; ami tovább tart, a vonala 2000-nél véget ér. Ha egy felirat 2000 után
  kilógna, a jel bal oldalára kerül.
- A szakaszok határai és a sűrítés mértéke a `js/konfig.js` fájlban (`szakaszok`) állítható.

### Elhelyezési szabályok (zsúfoltság kezelése)

A szerzők és események gyorsan zsúfolttá válnak, ezért helytakarékos és jól látható szabályok kellenek:

1. **Sorok a tengelytől kifelé**: minden bejegyzés a tengelyhez legközelebbi szabad sorba kerül
   (magyar felfelé, világ lefelé). Egy sorban két bejegyzés között legalább egy kis rés marad.
2. **Az idővonal mindig elfér a képernyőn függőlegesen** – nincs függőleges görgetés. Ha a feliratos
   sorok nem férnek el, a maradék bejegyzések **felirat nélküli jelölőként** (vékony vonal vagy pötty) egy
   keskeny sávba kerülnek a tengely mellé; így semmi nem tűnik el, csak a felirata. Rámutatva vagy
   koppintva a felirat megjelenik, nagyítva pedig magától visszakerül.
3. **Fontossági sorrend** a feliratokra: előbb a kijelölt és a keresésnek megfelelő bejegyzés, aztán a
   `fontossag` mező szerint (opcionális, 1 = alap, 2 = fontos, 3 = kiemelt), azonos fontosságnál időrendben.
4. Időtartam = vékony vonal a pontos időtartamon, felette/alatta a cím; időpont = pötty a pontos helyen.
5. Nagyításkor a sorok újrarendeződése finoman animált, hogy ne ugráljon.

## Technikai követelmények

- **Reszponzív**, telefonon is kényelmes: húzás (pöccintés lendülettel) és két ujjas csíptetéses nagyítás az idővonalon; a részletes panel telefonon alulról felcsúszó lapként jelenik meg.
- **Régebbi gépeken is gördülékeny**: nincs keretrendszer és nincs nehéz könyvtár; a mozgatás csak CSS `transform`-mal mozgatja az elemeket, a rajzolás képkockánként legfeljebb egyszer fut (`requestAnimationFrame`), a bejegyzések elrendezését csak nagyításkor számolja újra.
- **Érthető, bővíthető szerkezet**: sima JavaScript fájlok, mindegyik egy feladatért felel (adatbetöltés, idő-kezelés, Markdown, idővonal-rajzolás, gesztusok, részletes panel, tananyag-nézet). Nincs build lépés, a kód magyar megjegyzésekkel.
- **Új esemény hozzáadása nagyon egyszerű**: egy JSON fájl bemásolása a `bejegyzesek` mappába, majd a `frissites.py` futtatása (ez ellenőrzi is a fájlt és megmondja, ha valami hiányzik; ismeretlen vagy megszűnt mezőre, pl. a régi `anyag`-ra, figyelmeztet). Kész sablon: `adatok/SABLON.json`.

## Alapadatok

A feltöltött régi `index.html` **csak adatforrás**: a benne lévő szerzőket, eseményeket és
világirodalmi műveket alakítjuk át alap JSON fájlokká. Az idővonal és a kattintható működés
referenciaként szolgálhat, a dizájn nem.

## Nyitott kérdések / későbbre

- Hosztolás helye (eddig nincs döntés; statikus oldalként bármikor feltehető).
- Végleges korstílus-színek.
- A régi fájlban volt egy „Időrend játék” is; ez nem része a jelenlegi kérésnek.
