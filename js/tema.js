/* Világos / sötét téma.

   - A téma a <html data-tema="vilagos|sotet"> attribútumban van. Az index.html <head>-jében egy apró szkript
     már a CSS előtt beállítja, így betöltéskor nem villan fel a rossz téma.
   - Alapból a rendszer beállítását követi (prefers-color-scheme). Ha a felhasználó a gombbal vált, a választása
     a böngészőben marad (localStorage, kulcs: "tema"), és onnantól az számít.
   - A korstílus-színek továbbra is csak az adatfájlokban vannak. Sötét módban a túl sötét színekből a program
     kiszámol egy világosabb, de ugyanolyan árnyalatú változatot (OKLCH-ban csak a világosságot emeli), hogy a
     sötét háttéren is jól látsszanak. A kirajzolás mindkét változatot CSS-változóként adja át
     (--szin-v: világos, --szin-s: sötét), a CSS pedig a témától függően választ, így váltáskor nem kell újrarajzolni. */
(function (I) {
  const KULCS = 'tema';
  const SOTET_HATTER = '#1b1915';   // a sötét téma háttere (css/stilus.css: --hatter)
  const MIN_KONTRASZT = 4;          // legalább ekkora kontraszt a sötét háttérhez képest

  // ---------- Színszámítás (sRGB ↔ OKLab) ----------
  const s2l = c => c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  const l2s = c => c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055;
  const hexLin = h => {
    h = h.replace('#', '');
    if (h.length === 3) h = h.replace(/./g, '$&$&');
    return [0, 2, 4].map(i => s2l(parseInt(h.substr(i, 2), 16) / 255));
  };
  const linOklab = ([r, g, b]) => {
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
    const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
    const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    return [0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s, 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s];
  };
  const oklabLin = (L, a, b) => {
    const l = Math.pow(L + 0.3963377774 * a + 0.2158037573 * b, 3);
    const m = Math.pow(L - 0.1055613458 * a - 0.0638541728 * b, 3);
    const s = Math.pow(L - 0.0894841775 * a - 1.2914855480 * b, 3);
    return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s];
  };
  const fenyesseg = ([r, g, b]) => 0.2126 * r + 0.7152 * g + 0.0722 * b;
  const hatterF = fenyesseg(hexLin(SOTET_HATTER));

  // Egy szín sötét módú változata: ha elég világos, marad; ha nem, az árnyalat és a telítettség megtartásával világosodik.
  const tar = {};
  function sotetSzin(hex) {
    if (!/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(hex)) return hex;
    if (tar[hex]) return tar[hex];
    let [L, a, b] = linOklab(hexLin(hex));
    const C = Math.hypot(a, b), H = Math.atan2(b, a);
    let rgb = hexLin(hex);
    for (let i = 0; i < 100 && (fenyesseg(rgb) + 0.05) / (hatterF + 0.05) < MIN_KONTRASZT; i++) {
      L += 0.01;
      let c = C;
      do { rgb = oklabLin(L, c * Math.cos(H), c * Math.sin(H)); c *= 0.95; }   // ha kilóg a megjeleníthető színekből, kevésbé telített
      while (c > 0.001 && rgb.some(x => x < -1e-4 || x > 1 + 1e-4));
      rgb = rgb.map(x => Math.min(1, Math.max(0, x)));
    }
    return (tar[hex] = '#' + rgb.map(x => Math.round(l2s(x) * 255).toString(16).padStart(2, '0')).join(''));
  }

  // Inline style-hoz: "--szin-v:<eredeti>;--szin-s:<sötét változat>". Színátmenetet (linear-gradient) is elfogad.
  function valtozok(ertek) {
    if (!ertek) return '';
    return '--szin-v:' + ertek + ';--szin-s:' + ertek.replace(/#[0-9a-f]{6}\b|#[0-9a-f]{3}\b/gi, sotetSzin);
  }

  // ---------- Váltás és megjegyzés ----------
  const html = document.documentElement;
  const rendszerSotet = window.matchMedia ? matchMedia('(prefers-color-scheme: dark)') : null;
  const mentett = () => { try { return localStorage.getItem(KULCS); } catch (e) { return null; } };
  const aktualis = () => html.dataset.tema === 'sotet' ? 'sotet' : 'vilagos';

  function beallit(tema) {
    html.dataset.tema = tema;
    const gomb = document.getElementById('temaGomb');
    if (gomb) {
      const sotet = tema === 'sotet';
      gomb.setAttribute('aria-pressed', sotet);
      gomb.setAttribute('aria-label', sotet ? 'Világos mód bekapcsolása' : 'Sötét mód bekapcsolása');
      gomb.title = sotet ? 'Világos mód' : 'Sötét mód';
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = getComputedStyle(html).getPropertyValue('--hatter').trim() || meta.content;
  }

  function valt() {
    const uj = aktualis() === 'sotet' ? 'vilagos' : 'sotet';
    try { localStorage.setItem(KULCS, uj); } catch (e) { /* privát mód: csak erre a látogatásra */ }
    beallit(uj);
  }

  // Amíg a felhasználó nem választott, a rendszer beállításának változását is követjük.
  if (rendszerSotet) {
    const kovet = () => { if (!mentett()) beallit(rendszerSotet.matches ? 'sotet' : 'vilagos'); };
    if (rendszerSotet.addEventListener) rendszerSotet.addEventListener('change', kovet); else rendszerSotet.addListener(kovet);
  }

  document.addEventListener('DOMContentLoaded', () => {
    const gomb = document.getElementById('temaGomb');
    if (gomb) gomb.addEventListener('click', valt);
    beallit(aktualis());
  });

  I.tema = { sotetSzin, valtozok, valt, aktualis };
})(window.Idovonal);
