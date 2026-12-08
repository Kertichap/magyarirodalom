# Irodalmi idővonal – specifikáció

Interaktív, böngészőben futó oktatási oldal középiskolásoknak az irodalmi tananyaghoz. Alapja egy **kétoldalú
idővonal**: fölötte a **magyar irodalom**, alatta a **világirodalom** (minden, ami nem magyar).
Élő oldal: magyarirodalom.hu (Vercel, a `main` ágról).

- **Diák:** csak böngészi az anyagot (nagyít, mozgat, kattint, olvas), szerkeszteni nem tud.
- **Admin (Gellért):** JSON fájlokkal ad hozzá bejegyzéseket. Admin felület nincs.

A felület teljesen magyar nyelvű.

## Megjelenés

- Saját, letisztult dizájn, felesleges információ nélkül. Betűtípus mindenhol **Abhaya Libre** (serif), nagyon
  finom **törtfehér háttér**.
- A betűtípus **saját tárhelyről** töltődik (`fonts/`, woff2, 400/600/700/800, latin + latin-ext, licenc:
  `fonts/OFL.txt`), `@font-face` a `css/stilus.css` elején; Google Fonts vagy más külső szolgáltatás nincs.
- Középen vékony, teljes szélességű vízszintes tengely fő-, közép- és kis beosztásokkal; bal oldalt fölötte
  „Magyar irodalom”, alatta „Világirodalom” felirat. Nincs oldalsáv, az idővonal kitölti a teljes szélességet.
- A szerzők és események vonala a **korstílusuk színét** kapja. Az ikon a bejegyzés mellett a fajtáját jelzi.
- **Nincs fejléc.** Az „Irodalmi idővonal” cím nagy, halvány vízjel a fő rész bal felső üres részén, egy évhez
  (kb. 1060) rögzítve, az idővonallal együtt mozog.
- Jobb alsó sarokban kicsi felirat: **Garamhegyi Gellért · Adatvédelem** (az utóbbi link az `adatvedelem.html`-re).
- Jobb felül lebegő **keresőikon**, kattintásra kinyílik (billentyű: `/`).
- Középen alul lebegő menü: kicsinyítés (−), Teljes nézet, nagyítás (+).
- **Sötét mód:** a kereső melletti kerek gomb vált világos és sötét téma között (világosban hold, sötétben nap
  ikon). Alapból a rendszer beállítását követi (`prefers-color-scheme`); gombos váltás után a választás a
  böngészőben marad (`localStorage`, kulcs: `tema`). A témát egy apró szkript a `<head>`-ben a CSS előtt beállítja,
  így nem villan fel a rossz téma. Sötét háttér: meleg `#1b1915`, törtfehér betű. A színek CSS-változókban
  (`css/stilus.css`, `:root[data-tema="sotet"]`), a működés a `js/tema.js`-ben.

## Idővonal

### Szakaszok

- **Fő rész: 1000–2000**, részletes. Az induló nézet és a „Teljes nézet” ezt mutatja, a két végén csak rövid
  margóval, hogy az 1000-es és 2000-es évszám látsszon.
- **Sűrített rész: Kr. e. 1000 – 1000**, sűrűbb rovátkákkal. A bal szélen keskenyen, de látványosan belóg
  (kicsit sötétebb háttér, amely a bal margón is kifut az oldal széléig, árnyékolt határ 1000-nél); húzással vagy
  kicsinyítéssel érhető el.
- **2000 után levágva:** ami tovább tart, annak vonala 2000-nél véget ér; a kilógó felirat a jel bal oldalára kerül.
- A határok és a sűrítés a `js/konfig.js` fájlban (`szakaszok`) állíthatók.

### Elhelyezés (zsúfoltság kezelése)

1. Minden bejegyzés a tengelyhez legközelebbi szabad sorba kerül (magyar felfelé, világ lefelé), egy sorban
   két bejegyzés között kis réssel.
2. **Nincs függőleges görgetés**, az idővonal mindig elfér. Ami nem fér el feliratos sorban, felirat nélküli
   jelölőként (vékony vonal vagy pötty) kerül egy keskeny sávba a tengely mellé; rámutatva vagy koppintva látszik
   a felirata, nagyítva magától visszakerül.
3. Feliratsorrend: kijelölt és keresésnek megfelelő bejegyzés, majd `fontossag` szerint, végül időrendben.
4. Időtartam = vékony vonal a pontos időtartamon a címmel; időpont = pötty.
5. Nagyításkor a sorok újrarendeződése finoman animált.

### Gesztusok

Simák és magától értetődőek:

- Egérgörgő: nagyítás a kurzor helyén. Egérrel húzás / pöccintés: vízszintes mozgatás lendülettel.
- Trackpad: kétujjas vízszintes húzás mozgat, csíptetés nagyít.
- Érintőképernyő: húzás és kétujjas csíptetés.
- Billentyűzet: ← → mozgat, + / − nagyít, 0 teljes nézet.

## Részletes panel

- Kattintásra panel nyílik a bejegyzés fejlécével (fajta, cím, dátum, korstílus, felül korstílus színű csík) és a
  `roviden` szöveggel. Születési és halálozási hely nincs, a dátum az `ido` mezőből jön.
- Az alján egyetlen nagy gomb: **„Tovább a tananyaghoz”**, amely a tananyag-nézetet nyitja. Ha a `tartalom`
  üres, a gomb „Tananyag hamarosan” felirattal, letiltva látszik. Előző/következő és „mutasd az idővonalon” gomb
  nincs.
- **Oldal (asztali nézet):** a panel nem takarhatja el, amire kattintottunk. Ha a kattintott bejegyzés (vagy
  korstílus-időszak) a képernyő jobb felén van, balról nyílik, egyébként jobbról. Ha így is a panel alá esne
  (keskeny ablak), az idővonal nagyítás nélkül a szabad rész közepére úszik. Nyitott panel nem vált oldalt másik
  bejegyzésre kattintva, csak bezárás után dönt újra. Kereséssel vagy közvetlen linkkel nyitva jobbról nyílik, és a
  bejegyzés a mellette lévő szabad részre úszik.
- **Telefonon** a panel alulról felcsúszó lap.

## Tananyag-nézet

- Teljes oldalas olvasónézet az oldal dizájnjában: középre zárt, kb. 720 px széles hasáb, nagyobb betű.
  Fejléce ugyanaz, mint a panelé, alatta a `tartalom` Markdownból, a végén a szerkesztő neve.
- Felül ragadós sáv „← Vissza az idővonalra” gombbal; az Escape és a böngésző Vissza gombja is visszavisz a
  nyitott panelhez.
- Saját link: `index.html#petofi/tananyag`, korstílusnál `index.html#kor-romantika/tananyag`.
  A panel linkje `index.html#petofi` (a fájlnév az azonosító).
- Telefonon is teljes képernyős.

## Korstílusok

- Nincs saját vonaluk; **kattintható feliratként** állnak a tengely alatt, az időszakuk közepén. Ütközéskor a
  későbbi felirat jobbra tolódik vagy elrejtőzik, és nagyításkor előjön. Kattintásra saját panel nyílik.
- **Időszak kiemelése**, csak amíg a panelje nyitva van (finoman beúszik, bezáráskor eltűnik; állandó sáv
  nincs). Oldalanként (magyar fent, világ lent), az `idoszak` mezőből:
  - vékony vonal a korstílus színében közvetlenül a tengely mellett, a végein rövid végjellel;
  - mögötte a tengelytől kifelé elhalványuló, nagyon halvány háttér ugyanebben a színben;
  - kis lekerekített felirat: „Magyar irodalom: 1818–1865” / „Világirodalom: 1813–1858”. Ha az időszak eleje
    balra kilóg, a felirat a látható rész elején marad (az oldalcím mellett, vagy bal oldali panelnél a panel
    szélénél);
  - csak az az oldal látszik, amelyikhez van időszak;
  - ha nem látszik egészen, az idővonal odaúszik, hogy mindkét oldal elférjen a panel melletti szabad részen;
  - a végjelek és a felirat kerete a szín kissé sötétített változata, hogy a világos színek is látsszanak.
- **Átmenet:** a bejegyzés `korstilus` mezőjében két kulcs kötőjellel (pl. `klasszicizmus-romantika`); a vonal a
  két szín közti színátmenet.
- **A színek egyetlen helye a korstílusok adatfájljai.** A kódban és a CSS-ben nincs korstílus-szín; a
  `js/konfig.js` csak egy semleges tartalékszínt tartalmaz színe nincs korstílushoz.
- **Sötét módban** a túl sötét színekből (pl. antikvitás, középkor, romantika, modernség) a program azonos
  árnyalatú, világosabb változatot számol, hogy a sötét háttéren legalább 4:1 kontraszttal látsszanak; a világos
  színek változatlanok.

## Adatok

### Bejegyzések (`adatok/bejegyzesek/`)

Egy JSON fájl = egy bejegyzés (szerző, esemény, mű); mindegyik ugyanazt a sablont használja
(`adatok/SABLON.json`), csak az `ikon` különbözteti meg őket. A fájlnév az azonosító.

| Mező | Kötelező | Leírás |
|---|---|---|
| `cim` | igen | A bejegyzés címe. |
| `ikon` | igen | `szerzo`, `esemeny`, `mu` beépített ikon, vagy bármilyen emoji. |
| `oldal` | igen | `magyar` vagy `vilag`. |
| `korstilus` | igen | Korstílus kulcsa (pl. `romantika`), átmenetnél `klasszicizmus-romantika`. |
| `ido` | igen | Időpont vagy időtartam (lásd lent). |
| `idoSzoveg` | nem | Szöveges dátum (pl. „kb. Kr. e. 8. század”). |
| `roviden` | igen | Rövid leírás a panelre, Markdown. |
| `tartalom` | nem | Teljes tananyag a tananyag-nézetbe, Markdown, bármilyen hosszú; lehet `""`. |
| `szerkeszto` | igen | A szerkesztő neve. |
| `fontossag` | nem | 1 (alap), 2 (fontos), 3 (kiemelt). |

**Idő:** `"1772"`, `"1956-10-23"` vagy `{ "tol": "1823-01-01", "ig": "1849-07-31" }`. Formátum: `ÉÉÉÉ`,
`ÉÉÉÉ-HH`, `ÉÉÉÉ-HH-NN`; Kr. e. évek mínusszal (`"-750"`).

**Szövegek:** Markdown (`#`, `##`, `###`, `**félkövér**`, `*dőlt*`, listák, `> idézet`, `---`, `[link](url)`,
`![kép](url)`), új sor a JSON-ban `\n`. A listák egymásba ágyazhatók szintenként 2 szóköz behúzással
(`- Pont\n  - Alpont`); szintenként más a felsorolásjel, a tananyag-nézetben halvány függőleges vonal köti össze
az alpontokat.

- `roviden`: egy-két mondat címsor nélkül (a panel nem ír ki „Röviden” címet); szerzőknél utána
  `## Főbb művei` és a lista.
- `tartalom`: szabadon tagolt tananyag, a cím nélkül (a fejléc mutatja); a fejezetek `# Címsor`-ral kezdődnek.
- Gellért jegyzeteiből készült tananyag (pl. a klasszicizmus „Felvilágosodás” jegyzete) szövege szóról szóra
  változatlan, az elírásokkal együtt; csak formázás kerül rá (címsorok, behúzott listák, félkövér címkék, idézet).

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

### Korstílusok (`adatok/korstilusok/`)

Egy JSON fájl = egy korstílus; a fájlnév a kulcs, erre hivatkoznak a bejegyzések.

| Mező | Leírás |
|---|---|
| `nev` | Megjelenő név. |
| `szin` | Fő szín: a hozzá tartozó vonalak és a kiemelés színe. |
| `masodlagosSzin` | Másodlagos szín a palettáról; most nem jelenik meg (sötét módban sem), tartalék ott, ahol kontraszt kell. |
| `idoszak` | Oldalanként: `{"magyar": {"tol": "1818", "ig": "1865"}, "vilag": {...}}` |
| `roviden`, `tartalom`, `szerkeszto` | Mint a bejegyzéseknél; a `roviden`-ben `## Jellemzők` és `## Főbb képviselők`. |

### Betöltés és frissítés

- Statikus oldal (HTML + CSS + JS), szerver és build lépés nélkül; dupla kattintással megnyitva is működik.
- Új bejegyzés: JSON fájl az `adatok/bejegyzesek/` mappába, majd `python3 frissites.py`. A szkript ellenőrzi a
  fájlokat (hiányzó, ismeretlen vagy megszűnt mezőre, pl. a régi `anyag`-ra figyelmeztet), újraírja az
  `adatok/manifest.json`-t és az `adatok/adatok.js` csomagot.

## Technikai követelmények

- **Reszponzív**, telefonon is kényelmes.
- **Régebbi gépeken is gördülékeny:** nincs keretrendszer és nehéz könyvtár; mozgatás csak CSS `transform`-mal,
  rajzolás képkockánként legfeljebb egyszer (`requestAnimationFrame`), elrendezés újraszámolása csak nagyításkor.
- **Érthető, bővíthető szerkezet:** sima JavaScript fájlok, mindegyik egy feladatért felel (lásd `OLVASSEL.md`),
  magyar megjegyzésekkel.

## Adatvédelem

- Nincs süti és követés, és harmadik fél felé nem megy kérés (minden fájl a saját tárhelyről jön).
  Látogatottságmérés: Vercel Web Analytics (süti nélküli, a `/_vercel/insights/script.js` a saját domainről jön),
  mindkét HTML oldal `<head>`-jében.
  A `localStorage`-ban csak a téma (`tema`) van, az eszközön marad.
- `adatvedelem.html`: rövid magyar adatkezelési tájékoztató az oldal stílusában (sötét módban is): üzemeltető és
  elérhetőség, sütik hiánya, `localStorage`, Vercel szervernaplói (IP-cím) linkkel a Vercel adatvédelmi
  tájékoztatójára, jogok, NAIH.
- Ha később külső elem kerül az oldalra (pl. analitika, külső kép a Markdownban, beágyazott videó), a
  tájékoztatót frissíteni kell.

## Nem része a jelenlegi kérésnek

- „Időrend játék” (a régi oldalon volt).
