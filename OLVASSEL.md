# Irodalmi idővonal

Megnyitás: dupla kattintás az `index.html`-re (vagy feltöltés bármilyen statikus tárhelyre, pl. GitHub Pages, Netlify).

## Új szerző vagy esemény hozzáadása

1. Másold le az `adatok/SABLON.json` fájlt az `adatok/bejegyzesek/` mappába, új néven (pl. `vorosmarty.json`).
   A fájlnév lesz a bejegyzés azonosítója és linkje: `index.html#vorosmarty`.
2. Töltsd ki a mezőket (cím, ikon, oldal, korstílus, idő, szerkesztő, röviden, tartalom).
   - `roviden`: a rövid leírás és szerzőknél a Főbb művei lista; ez látszik a panelen.
   - `tartalom`: a teljes tananyag; a panel „Tovább a tananyaghoz” gombja nyitja meg. Ha még nincs kész, maradjon `""`.
   Mindkettő Markdown: `# Címsor`, `## Alcím`, `**félkövér**`, `*dőlt*`, `- lista`, `> idézet`. Új sor a JSON-ban: `\n`.
3. Futtasd: `python3 frissites.py` (Windowson: `py frissites.py`). Kiírja, ha valamelyik fájlban hiba van.

Részletes mezőleírás: `SPEC.md`.

## Mappák

| Hely | Mi van benne |
|---|---|
| `index.html` | az oldal váza |
| `adatvedelem.html` | adatkezelési tájékoztató |
| `css/stilus.css` | megjelenés |
| `fonts/` | az Abhaya Libre betűtípus (woff2) és licence |
| `js/konfig.js` | beállítások (induló nézet, színkódolás be/ki, méretek) |
| `js/ido.js` | dátumok értelmezése és magyar formázása |
| `js/markdown.js` | a tartalom Markdown → HTML átalakítása |
| `js/ikonok.js` | ikonok (új ikon itt adható hozzá) |
| `js/betoltes.js` | adatok betöltése és ellenőrzése |
| `js/idovonal.js` | az idővonal rajzolása és az elhelyezési szabályok |
| `js/gesztusok.js` | egér, érintés, trackpad, billentyűzet |
| `js/panel.js` | a részletes panel |
| `js/tananyag.js` | a teljes oldalas tananyag-nézet |
| `js/app.js` | mindezek összekötése, keresés, linkek |
| `adatok/korstilusok/` | egy JSON fájl = egy korstílus (név, színek, időszak, leírás) |
| `adatok/bejegyzesek/` | egy JSON fájl = egy szerző / esemény / mű |
| `frissites.py` | ellenőrzés + `manifest.json` és `adatok.js` újragenerálása |

## Színek

A korstílusok színe az `adatok/korstilusok/` mappa fájljaiban (`szin`) állítható. Kikapcsolás: `js/konfig.js` → `szinkodolas: false`.
