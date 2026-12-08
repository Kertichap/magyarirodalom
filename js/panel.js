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

    // Közös panel-váz: fejléc (fajta, cím, idő, korstílus), rövid leírás ("roviden"), szerkesztő, tananyag-gomb.
    function kirajzol(o) {
      panel.innerHTML =
        '<div class="panel-fogo" aria-hidden="true"></div>' +
        '<div class="panel-fej"' + (o.szin ? ' style="' + I.tema.valtozok(o.szin) + '"' : '') + '>' +
          '<button type="button" class="panel-bezar" aria-label="Bezárás">×</button>' +
          '<p class="panel-fajta"><span class="ikon">' + I.ikonok.html(o.ikon) + '</span>' + esc(o.fajta) + '</p>' +
          '<h2>' + esc(o.cim) + '</h2>' +
          '<p class="panel-ido">' + o.idoHtml + '</p>' +
          (o.korHtml ? '<p class="panel-kor">' + o.korHtml + '</p>' : '') +
        '</div>' +
        '<div class="panel-tartalom">' + I.markdown.render(o.roviden) + '</div>' +
        (o.szerkeszto ? '<p class="panel-szerk">Szerkesztette: ' + esc(o.szerkeszto) + '</p>' : '') +
        // Nagy gomb a teljes tananyaghoz (a "tartalom" mező, külön olvasónézetben: #azonosito/tananyag).
        // Ha még nincs tananyag, letiltva látszik.
        '<div class="panel-lab">' + (I.tananyag.van(o)
          ? '<a class="anyaggomb" href="#' + esc(o.hash) + '/tananyag">Tovább a tananyaghoz <span aria-hidden="true">→</span></a>'
          : '<span class="anyaggomb tiltott" aria-disabled="true">Tananyag hamarosan</span>') +
        '</div>';
      panel.scrollTop = 0;
      panel.classList.add('nyitva');
      panel.setAttribute('aria-hidden', 'false');
    }

    // A megjelenítéshez szükséges adatok egy bejegyzésből (szerző, esemény, mű) vagy egy korstílusból.
    // A tananyag-nézet is ezt használja, hogy a fejléce ugyanígy nézzen ki.
    function leiro(x) {
      if (x.kulcs) {   // korstílus
        const oldalak = [['magyar', 'Magyar irodalom'], ['vilag', 'Világirodalom']].filter(([o]) => x.idoAdat[o])
          .map(([o, nev]) => '<span class="idosor"><span>' + nev + ':</span> ' + esc(I.ido.rovid(x.idoAdat[o])) + '</span>').join('');
        return {
          ikon: 'korszak', fajta: 'Korstílus', cim: x.nev, idoHtml: oldalak, szin: x.szin,
          roviden: x.roviden, tartalom: x.tartalom, szerkeszto: x.szerkeszto, hash: 'kor-' + x.kulcs
        };
      }
      const ks = x.korstilusok.map((k, i) => {
        const ko = adat.korstilusok[k];
        return '<button type="button" class="korcimke" data-kor="' + esc(k) + '">' + (I.konfig.szinkodolas ? '<i class="szines" style="' + I.tema.valtozok(x.szinek[i]) + '"></i>' : '') + esc(ko ? ko.nev : k) + '</button>';
      }).join('<span class="nyil">→</span>');
      const nev = I.ikonok.nev(x.ikon);
      return {
        ikon: x.ikon, fajta: (nev ? nev + ' · ' : '') + (x.oldal === 'magyar' ? 'Magyar irodalom' : 'Világirodalom'),
        cim: x.cim, idoHtml: esc(x.hosszuIdo), korHtml: ks, szin: I.konfig.szinkodolas && x.szinek.length > 1 ? 'linear-gradient(90deg,' + x.szinek.join(',') + ')' : (I.konfig.szinkodolas ? x.szinek[0] : null),
        roviden: x.roviden, tartalom: x.tartalom, szerkeszto: x.szerkeszto, hash: x.id
      };
    }

    // Egy bejegyzés vagy egy korstílus megnyitása
    function nyit(x) { aktualis = x; kirajzol(leiro(x)); }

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

    return { nyit, nyitKor: nyit, leiro, zar, aktualis: () => aktualis, oldal: () => oldal, oldalBeallit, szelesseg: () => panel.offsetWidth };
  }

  I.panel = { letrehoz };
})(window.Idovonal);
