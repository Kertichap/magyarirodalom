/* Idő kezelése: a JSON-ban lévő dátumok átalakítása tört évvé, és magyar formázás. */
(function (I) {
  const HONAPOK = ['január', 'február', 'március', 'április', 'május', 'június', 'július',
    'augusztus', 'szeptember', 'október', 'november', 'december'];

  // "1823-01-15" → { ev: 1823, ho: 1, nap: 15 }
  function bont(s) {
    const m = String(s).trim().match(/^(-?\d{1,4})(?:-(\d{2}))?(?:-(\d{2}))?$/);
    if (!m) return null;
    return { ev: +m[1], ho: m[2] ? +m[2] : null, nap: m[3] ? +m[3] : null };
  }

  // Tört év: 1823.04 stb. Ha vegere=true, a hiányzó részt a periódus végére kerekíti.
  function tortEv(d, vegere) {
    if (d.nap) return d.ev + (d.ho - 1) / 12 + (d.nap - 1) / 365;
    if (d.ho) return d.ev + (d.ho - (vegere ? 0 : 1)) / 12;
    return d.ev + (vegere ? 1 : 0);
  }

  const evSzoveg = ev => ev < 0 ? 'Kr. e. ' + (-ev) : String(ev);

  function datumSzoveg(d) {
    if (d.nap) return evSzoveg(d.ev) + '. ' + HONAPOK[d.ho - 1] + ' ' + d.nap + '.';
    if (d.ho) return evSzoveg(d.ev) + '. ' + HONAPOK[d.ho - 1];
    return evSzoveg(d.ev);
  }

  // A bejegyzés "ido" mezőjét feldolgozza. Hibás formátumnál null.
  function ertelmez(ido) {
    const tolS = typeof ido === 'object' && ido ? ido.tol : ido;
    const igS = typeof ido === 'object' && ido ? ido.ig : null;
    const tol = bont(tolS);
    if (!tol) return null;
    const ig = igS ? bont(igS) : null;
    if (igS && !ig) return null;
    const res = { tolD: tol, igD: ig, pont: !ig, tol: tortEv(tol, false) };
    res.ig = ig ? Math.max(tortEv(ig, true), res.tol) : res.tol;
    return res;
  }

  // Rövid felirat az idővonalra: "1823–1849", "Kr. e. 800 – Kr. e. 701", "1772"
  function rovid(i) {
    if (i.pont) return evSzoveg(i.tolD.ev);
    if (i.tolD.ev === i.igD.ev) return evSzoveg(i.tolD.ev);
    if (i.tolD.ev < 0 && i.igD.ev < 0) return 'Kr. e. ' + (-i.tolD.ev) + '–' + (-i.igD.ev);
    return evSzoveg(i.tolD.ev) + '–' + evSzoveg(i.igD.ev);
  }

  // Hosszú felirat a részletes panelre.
  function hosszu(i) {
    if (i.pont) return datumSzoveg(i.tolD);
    return datumSzoveg(i.tolD) + ' – ' + datumSzoveg(i.igD);
  }

  // ---------- Időskála ----------
  // Évből "egység": a szakaszok arányával sűrítve. A fő részben 1 év = 1 egység.
  // A képernyőn x = egység × k (k = pixel/egység).
  function egyseg(ev) {
    const sz = I.konfig.szakaszok;
    let u = 0;
    for (let i = 0; i < sz.length; i++) {
      const s = sz[i];
      if (ev < s.tol && i === 0) return (ev - s.tol) * s.arany;
      if (ev <= s.ig || i === sz.length - 1) return u + (ev - s.tol) * s.arany;
      u += (s.ig - s.tol) * s.arany;
    }
  }
  // Egységből vissza évbe.
  function evbol(u) {
    const sz = I.konfig.szakaszok;
    let alap = 0;
    for (let i = 0; i < sz.length; i++) {
      const s = sz[i], hossz = (s.ig - s.tol) * s.arany;
      if (u < 0 && i === 0) return s.tol + u / s.arany;
      if (u <= alap + hossz || i === sz.length - 1) return s.tol + (u - alap) / s.arany;
      alap += hossz;
    }
  }

  I.ido = { ertelmez, rovid, hosszu, evSzoveg, egyseg, evbol };
})(window.Idovonal);
