/* Részletes panel: egy bejegyzés teljes tartalma.
   Asztali gépen jobbról vagy balról csúszik be (az app.js dönti el, hogy ne takarja a kattintott bejegyzést),
   telefonon alulról felcsúszó lap. */
(function (I) {
  function letrehoz(panel, adat, opciok) {
    let aktualis = null, oldal = 'jobb';

    // Melyik oldalon nyíljon ('jobb' vagy 'bal'). Csak csukott panelnél vált, átmenet nélkül,
    // hogy ne csússzon át a képernyőn.
    function oldalBeallit(o) {
      if (aktualis || o === oldal) return;
      oldal = o;
      panel.style.transition = 'none';
      panel.classList.toggle('bal', o === 'bal');
      void panel.offsetWidth;
      panel.style.transition = '';
    }
    const esc = I.markdown.esc;

    // Közös panel-váz: fejléc (fajta, cím, idő, korstílus), Markdown tartalom, szerkesztő, tananyag-gomb.
    function kirajzol(o) {
      panel.innerHTML =
        '<div class="panel-fogo" aria-hidden="true"></div>' +
        '<div class="panel-fej"' + (o.szin ? ' style="--szin:' + o.szin + '"' : '') + '>' +
          '<button type="button" class="panel-bezar" aria-label="Bezárás">×</button>' +
          '<p class="panel-fajta"><span class="ikon">' + I.ikonok.html(o.ikon) + '</span>' + esc(o.fajta) + '</p>' +
          '<h2>' + esc(o.cim) + '</h2>' +
          '<p class="panel-ido">' + o.idoHtml + '</p>' +
          (o.korHtml ? '<p class="panel-kor">' + o.korHtml + '</p>' : '') +
        '</div>' +
        '<div class="panel-tartalom">' + I.markdown.render(o.tartalom) + '</div>' +
        (o.szerkeszto ? '<p class="panel-szerk">Szerkesztette: ' + esc(o.szerkeszto) + '</p>' : '') +
        // Nagy gomb a teljes tananyaghoz (az "anyag" mező). Ha még nincs anyag, letiltva látszik.
        '<div class="panel-lab">' + (o.anyag
          ? '<a class="anyaggomb" href="' + esc(/^\s*javascript:/i.test(o.anyag) ? '#' : o.anyag) + '">Tovább a tananyaghoz <span aria-hidden="true">→</span></a>'
          : '<span class="anyaggomb tiltott" aria-disabled="true">Tananyag hamarosan</span>') +
        '</div>';
      panel.scrollTop = 0;
      panel.classList.add('nyitva');
      panel.setAttribute('aria-hidden', 'false');
    }

    // Egy bejegyzés (szerző, esemény, mű)
    function nyit(e) {
      aktualis = e;
      const ks = e.korstilusok.map((k, i) => {
        const ko = adat.korstilusok[k];
        return '<button type="button" class="korcimke" data-kor="' + esc(k) + '">' + (I.konfig.szinkodolas ? '<i style="background:' + e.szinek[i] + '"></i>' : '') + esc(ko ? ko.nev : k) + '</button>';
      }).join('<span class="nyil">→</span>');
      const nev = I.ikonok.nev(e.ikon);
      kirajzol({
        ikon: e.ikon, fajta: (nev ? nev + ' · ' : '') + (e.oldal === 'magyar' ? 'Magyar irodalom' : 'Világirodalom'),
        cim: e.cim, idoHtml: esc(e.hosszuIdo), korHtml: ks, szin: I.konfig.szinkodolas && e.szinek.length > 1 ? 'linear-gradient(90deg,' + e.szinek.join(',') + ')' : (I.konfig.szinkodolas ? e.szinek[0] : null),
        tartalom: e.tartalom, szerkeszto: e.szerkeszto, anyag: e.anyag
      });
    }

    // Egy korstílus
    function nyitKor(k) {
      aktualis = k;
      const oldalak = [['magyar', 'Magyar irodalom'], ['vilag', 'Világirodalom']].filter(([o]) => k.idoAdat[o])
        .map(([o, nev]) => '<span class="idosor"><span>' + nev + ':</span> ' + esc(I.ido.rovid(k.idoAdat[o])) + '</span>').join('');
      kirajzol({
        ikon: 'korszak', fajta: 'Korstílus', cim: k.nev, idoHtml: oldalak, szin: k.szin,
        tartalom: k.tartalom, szerkeszto: k.szerkeszto, anyag: k.anyag
      });
    }

    function zar() {
      if (!aktualis) return;
      aktualis = null;
      panel.classList.remove('nyitva');
      panel.setAttribute('aria-hidden', 'true');
      opciok.bezarva();
    }

    panel.addEventListener('click', e => {
      if (e.target.closest('.panel-bezar, .panel-fogo')) return zar();
      const kor = e.target.closest('[data-kor]');
      if (kor && adat.korstilusok[kor.dataset.kor]) return opciok.valasztKor(adat.korstilusok[kor.dataset.kor]);
    });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') zar(); });

    // Telefonon: a lap lehúzható a fogójánál fogva.
    let huzY = null;
    panel.addEventListener('touchstart', e => { if (e.target.closest('.panel-fogo, .panel-fej') && panel.scrollTop <= 0) huzY = e.touches[0].clientY; }, { passive: true });
    panel.addEventListener('touchmove', e => {
      if (huzY === null) return;
      const d = Math.max(0, e.touches[0].clientY - huzY);
      panel.style.transform = 'translateY(' + d + 'px)';
    }, { passive: true });
    panel.addEventListener('touchend', e => {
      if (huzY === null) return;
      const d = e.changedTouches[0].clientY - huzY;
      huzY = null; panel.style.transform = '';
      if (d > 90) zar();
    });

    return { nyit, nyitKor, zar, aktualis: () => aktualis, oldal: () => oldal, oldalBeallit, szelesseg: () => panel.offsetWidth };
  }

  I.panel = { letrehoz };
})(window.Idovonal);
