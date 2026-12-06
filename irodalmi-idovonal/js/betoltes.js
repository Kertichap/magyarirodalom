/* Adatok betöltése.
   1. Ha az oldal szerverről fut: az adatok/manifest.json alapján betölti a JSON fájlokat.
   2. Ha ez nem megy (pl. dupla kattintással megnyitva, file://): az adatok/adatok.js csomagot használja,
      amit a frissites.py készít. */
(function (I) {
  async function jsonLetolt(url) {
    const v = await fetch(url, { cache: 'no-cache' });
    if (!v.ok) throw new Error(url + ': ' + v.status);
    return v.json();
  }

  async function betolt() {
    let nyers, figyelmeztetesek = [];
    try {
      const manifest = await jsonLetolt('adatok/manifest.json');
      const tolt = lista => Promise.allSettled(lista.map(f => jsonLetolt('adatok/' + f).then(d => (d._fajl = f, d))));
      const [korE, bejE] = await Promise.all([tolt(manifest.korstilusok || []), tolt(manifest.bejegyzesek)]);
      const kiszed = (eredmenyek, lista) => eredmenyek.filter((e, i) => e.status === 'fulfilled' || (figyelmeztetesek.push(lista[i] + ' nem tölthető be'), false)).map(e => e.value);
      const korstilusok = kiszed(korE, manifest.korstilusok || []);
      korstilusok.forEach(k => k.kulcs = k._fajl.replace(/^.*\//, '').replace(/\.json$/, ''));
      nyers = { korstilusok, bejegyzesek: kiszed(bejE, manifest.bejegyzesek) };
    } catch (hiba) {
      if (!window.IDOVONAL_ADATOK) throw new Error('Az adatok nem tölthetők be. Futtasd a frissites.py szkriptet, vagy nyisd meg az oldalt webszerverről.');
      nyers = window.IDOVONAL_ADATOK;
    }
    return feldolgoz(nyers, figyelmeztetesek);
  }

  // Ellenőrzi és kiegészíti a bejegyzéseket a megjelenítéshez szükséges adatokkal.
  function feldolgoz(nyers, figyelmeztetesek) {
    // Korstílusok: időrendben (a legkorábbi időszakuk szerint), feldolgozott időszakokkal.
    const korstilusok = {};
    const korLista = nyers.korstilusok.map(k => {
      const ido = {};
      for (const oldal of ['magyar', 'vilag']) { const i = k.idoszak && k.idoszak[oldal] && I.ido.ertelmez(k.idoszak[oldal]); if (i) ido[oldal] = i; }
      return Object.assign({}, k, { idoAdat: ido, kezdet: Math.min(...Object.values(ido).map(i => i.tol), Infinity) });
    }).sort((a, b) => a.kezdet - b.kezdet);
    korLista.forEach(k => korstilusok[k.kulcs] = k);
    const bejegyzesek = [];
    const lattId = {};
    for (const b of nyers.bejegyzesek) {
      const nev = b._fajl || b.cim;
      const ido = I.ido.ertelmez(b.ido);
      if (!b.cim || !ido) { figyelmeztetesek.push(nev + ': hiányzó cím vagy hibás idő'); continue; }
      let id = (b._fajl || b.cim).replace(/^.*\//, '').replace(/\.json$/, '');
      while (lattId[id]) id += '_';
      lattId[id] = true;
      // "romantika" vagy átmenetnél "klasszicizmus-romantika"
      const ks = (Array.isArray(b.korstilus) ? b.korstilus : String(b.korstilus || '').split('-')).map(k => k.trim()).filter(Boolean);
      bejegyzesek.push(Object.assign({}, b, {
        id,
        oldal: b.oldal === 'vilag' ? 'vilag' : 'magyar',
        korstilusok: ks,
        szinek: ks.map(k => (korstilusok[k] && korstilusok[k].szin) || I.konfig.semlegesSzin),
        idoAdat: ido,
        rovidIdo: ido.rovid = I.ido.rovid(ido),
        hosszuIdo: b.idoSzoveg || I.ido.hosszu(ido),
        keresoSzoveg: normal(b.cim + ' ' + (b.tartalom || '') + ' ' + ks.map(k => korstilusok[k] ? korstilusok[k].nev : k).join(' '))
      }));
    }
    bejegyzesek.sort((a, b) => a.idoAdat.tol - b.idoAdat.tol);
    figyelmeztetesek.forEach(f => console.warn('[Idővonal] ' + f));
    return { korstilusok, korstilusLista: korLista, bejegyzesek, figyelmeztetesek };
  }

  // Kereséshez: kisbetű, ékezetek nélkül ("Petőfi" → "petofi")
  const normal = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

  I.betoltes = { betolt, normal };
})(window.Idovonal);
