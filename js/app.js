/* Az alkalmazás összekötése: adatbetöltés → idővonal + gesztusok + panel + keresés + szűrés.
   Új funkció hozzáadásakor jellemzően ide kell bekötni. */
(function (I) {
  const $ = s => document.querySelector(s);

  async function indit() {
    let adat;
    try {
      adat = await I.betoltes.betolt();
    } catch (hiba) {
      $('#idovonal').innerHTML = '<p class="hiba">' + I.markdown.esc(hiba.message) + '</p>';
      return;
    }
    const byId = {};
    adat.bejegyzesek.forEach(e => byId[e.id] = e);

    // --- Idővonal és gesztusok ---
    const iv = I.idovonal.letrehoz($('#idovonal'), adat, { nezetValtozott: tippElrejt });
    I.gesztusok.bekot($('#idovonal'), iv);

    // --- Részletes panel ---
    const panel = I.panel.letrehoz($('#panel'), adat, {
      valaszt: (e, mutasd) => valaszt(e, mutasd),
      valasztKor: k => valasztKor(k),
      mutat: e => iv.mutat(e),
      bezarva: () => { iv.panel(null); iv.kijelol(null); iv.kijelolKor(null); if (location.hash) history.replaceState(null, '', location.pathname + location.search); }
    });

    // Asztali nézetben a panel oldala: ha a kattintott bejegyzés (x, px) a képernyő jobb felén van,
    // a panel balról nyílik, egyébként jobbról. Nyitott panel nem ugrik át a másik oldalra.
    // Telefonon mindig alulról felcsúszó lap.
    const telefon = () => matchMedia('(max-width: 720px)').matches;
    function panelHelye(x) {
      if (!telefon()) panel.oldalBeallit(x != null && x > iv.szelesseg() / 2 ? 'bal' : 'jobb');
      iv.panel(telefon() ? null : { oldal: panel.oldal(), szel: panel.szelesseg() });
    }

    function valasztKor(k) {
      iv.kijelol(null);
      iv.kijelolKor(k.kulcs);
      panelHelye(iv.korKepernyoX(k.kulcs));
      panel.nyitKor(k);
      iv.mutatKor(k.kulcs);
      history.replaceState(null, '', '#kor-' + k.kulcs);
    }

    function valaszt(e, mutasd, kattX) {
      iv.kijelolKor(null);
      iv.kijelol(e);
      const x = mutasd ? null : (kattX != null ? kattX : iv.kepernyoX(e));   // a kattintás helye, ha van
      panelHelye(x);
      panel.nyit(e);
      if (mutasd) iv.mutat(e); else iv.lathatova(x);
      history.replaceState(null, '', '#' + e.id);
    }

    // Kattintás egy bejegyzésre vagy egy korsávra
    $('#idovonal').addEventListener('click', ev => {
      const el = ev.target.closest('.elem');
      if (el) return valaszt(byId[el.dataset.id], false, ev.clientX - $('#idovonal').getBoundingClientRect().left);
      const kor = ev.target.closest('[data-kor]');   // korstílus-sáv
      if (kor && adat.korstilusok[kor.dataset.kor]) return valasztKor(adat.korstilusok[kor.dataset.kor]);
      const sav = ev.target.closest('[data-tol]');   // korsáv (ha be van kapcsolva): nagyítás az időszakra
      if (sav) { const tol = +sav.dataset.tol, ig = +sav.dataset.ig, m = (ig - tol) * 0.05; return iv.ugrik(tol - m, ig + m); }
      if (panel.aktualis()) panel.zar();
    });

    // --- Lebegő menü ---
    $('#teljes').onclick = () => iv.teljesNezet();
    $('#nagyit').onclick = () => iv.nagyit(1.6, iv.szelesseg() / 2);
    $('#kicsinyit').onclick = () => iv.nagyit(1 / 1.6, iv.szelesseg() / 2);

    // --- Kibontható kereső ---
    const keresoDoboz = $('#kereses'), keresoGomb = $('#keresoGomb');
    const keresoNyit = nyit => {
      keresoDoboz.classList.toggle('nyitva', nyit);
      keresoGomb.setAttribute('aria-expanded', nyit);
      $('#kereso').tabIndex = nyit ? 0 : -1;
      if (nyit) setTimeout(() => $('#kereso').focus(), 50);
    };
    keresoGomb.onclick = () => keresoNyit(!keresoDoboz.classList.contains('nyitva'));
    $('#kereso').addEventListener('blur', () => { if (!$('#kereso').value) keresoNyit(false); });
    document.addEventListener('keydown', ev => {   // "/" vagy Ctrl+F: kereső megnyitása
      if ((ev.key === '/' || (ev.key === 'f' && (ev.ctrlKey || ev.metaKey))) && document.activeElement !== $('#kereso')) { ev.preventDefault(); keresoNyit(true); }
    });

    // --- Keresés ---
    const kereso = $('#kereso'), talalat = $('#talalat');
    let kifejezes = '';
    kereso.addEventListener('input', () => { kifejezes = I.betoltes.normal(kereso.value.trim()); szurestFrissit(); });
    kereso.addEventListener('keydown', ev => {
      if (ev.key === 'Enter') { const elso = adat.bejegyzesek.find(megfelel); if (elso) valaszt(elso, true); }
      if (ev.key === 'Escape') { kereso.value = ''; kifejezes = ''; szurestFrissit(); kereso.blur(); }
    });

    const megfelel = e => !kifejezes || e.keresoSzoveg.includes(kifejezes);
    function szurestFrissit() {
      const aktiv = !!kifejezes;
      iv.halvanyit(aktiv ? megfelel : null);
      const db = aktiv ? adat.bejegyzesek.filter(megfelel).length : 0;
      talalat.textContent = aktiv ? (db ? db + ' találat' : 'Nincs találat') : '';
    }

    // --- Tananyag-nézet (teljes oldalas olvasónézet a "tartalom" mezőből) ---
    let tananyagVisszaLehet = false;   // a panelről jöttünk-e (akkor a böngésző "Vissza" is oda visz)
    const tananyag = I.tananyag.letrehoz($('#tananyag'), {
      vissza: () => {
        if (tananyagVisszaLehet) return history.back();
        history.replaceState(null, '', location.hash.replace(/\/tananyag$/, ''));
        tananyag.zar();
      },
      valasztKor: kulcs => { if (adat.korstilusok[kulcs]) location.hash = 'kor-' + kulcs; }
    });

    // --- Közvetlen link: index.html#petofi, #kor-romantika, és a tananyagra: #petofi/tananyag ---
    const hashbol = ev => {
      const h = decodeURIComponent(location.hash.slice(1));
      const [alap, resz] = h.split('/');
      const kor = alap.startsWith('kor-') && adat.korstilusok[alap.slice(4)];
      const cel = kor || byId[alap];
      if (!cel) return tananyag.zar();
      // A panel ezt mutassa (ha már ezt mutatja, ne mozduljon az idővonal)
      if (panel.aktualis() !== cel) { if (kor) valasztKor(kor); else valaszt(cel, true); }
      if (resz === 'tananyag' && I.tananyag.van(cel)) {
        history.replaceState(null, '', '#' + h);   // a valaszt() a címet '#azonosito'-ra írta vissza
        tananyagVisszaLehet = !!(ev && ev.oldURL && decodeURIComponent(new URL(ev.oldURL).hash.slice(1)) === alap);
        tananyag.nyit(panel.leiro(cel));
      } else {
        if (resz) history.replaceState(null, '', '#' + alap);
        tananyag.zar();
      }
    };
    window.addEventListener('hashchange', hashbol);
    hashbol();

    if (adat.figyelmeztetesek.length) console.info('[Idővonal] ' + adat.figyelmeztetesek.length + ' bejegyzés kimaradt, részletek fent.');
  }

  // Az első mozdulat után eltűnik a használati tipp.
  let tippIdo = performance.now();
  function tippElrejt() {
    if (performance.now() - tippIdo < 800) return;
    const t = document.getElementById('tipp');
    if (t && !t.classList.contains('rejtett')) t.classList.add('rejtett');
  }

  // Az oldal soha ne görgessen (pl. fókuszáláskor): minden fix helyen marad.
  const nullaz = el => el.addEventListener('scroll', () => { el.scrollTop = 0; el.scrollLeft = 0; });
  document.addEventListener('DOMContentLoaded', () => { nullaz(document.querySelector('.szinpad')); window.addEventListener('scroll', () => window.scrollTo(0, 0)); });
  document.addEventListener('DOMContentLoaded', indit);
})(window.Idovonal);
