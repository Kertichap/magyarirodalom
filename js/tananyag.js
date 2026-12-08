/* Tananyag-nézet: egy bejegyzés vagy korstílus teljes tananyaga (a "tartalom" mező) teljes oldalas,
   kényelmes olvasónézetben. A panel „Tovább a tananyaghoz” gombja nyitja (link: index.html#petofi/tananyag).
   A fejléc ugyanazokat az adatokat mutatja, mint a panel (a panel.leiro() adja). */
(function (I) {
  const esc = I.markdown.esc;

  // Van-e tananyag (nem üres a "tartalom" mező)?
  const van = x => !!(x && typeof x.tartalom === 'string' && x.tartalom.trim());

  function letrehoz(gyoker, opciok) {
    let nyitva = false, elozoFokusz = null;

    // o: a panel.leiro() eredménye
    function nyit(o) {
      gyoker.innerHTML =
        '<div class="tananyag-sav">' +
          '<button type="button" class="tananyag-vissza"><span aria-hidden="true">←</span> Vissza az idővonalra</button>' +
        '</div>' +
        '<article class="tananyag-lap">' +
          '<header class="tananyag-fej"' + (o.szin ? ' style="' + I.tema.valtozok(o.szin) + '"' : '') + '>' +
            '<p class="panel-fajta"><span class="ikon">' + I.ikonok.html(o.ikon) + '</span>' + esc(o.fajta) + '</p>' +
            '<h1>' + esc(o.cim) + '</h1>' +
            '<p class="panel-ido">' + o.idoHtml + '</p>' +
            (o.korHtml ? '<p class="panel-kor">' + o.korHtml + '</p>' : '') +
          '</header>' +
          '<div class="tananyag-szoveg">' + I.markdown.render(o.tartalom) + '</div>' +
          (o.szerkeszto ? '<p class="tananyag-szerk">Szerkesztette: ' + esc(o.szerkeszto) + '</p>' : '') +
        '</article>';
      if (!nyitva) elozoFokusz = document.activeElement;
      nyitva = true;
      gyoker.scrollTop = 0;
      gyoker.classList.add('nyitva');
      gyoker.setAttribute('aria-hidden', 'false');
      document.title = o.cim + ' – Irodalmi idővonal';
      gyoker.querySelector('.tananyag-vissza').focus({ preventScroll: true });
    }

    function zar() {
      if (!nyitva) return;
      nyitva = false;
      gyoker.classList.remove('nyitva');
      gyoker.setAttribute('aria-hidden', 'true');
      document.title = 'Irodalmi idővonal';
      if (elozoFokusz && elozoFokusz.focus) elozoFokusz.focus({ preventScroll: true });
    }

    gyoker.addEventListener('click', e => {
      if (e.target.closest('.tananyag-vissza')) return opciok.vissza();
      const kor = e.target.closest('[data-kor]');   // korstílus-címke a fejlécben
      if (kor) return opciok.valasztKor(kor.dataset.kor);
    });

    // Amíg nyitva van, a billentyűk az olvasónézethez tartoznak (az idővonal és a kereső ne kapja meg őket);
    // Escape: vissza az idővonalra.
    window.addEventListener('keydown', e => {
      if (!nyitva) return;
      e.stopPropagation();
      if (e.key === 'Escape') opciok.vissza();
    }, true);

    return { nyit, zar, nyitva: () => nyitva };
  }

  I.tananyag = { letrehoz, van };
})(window.Idovonal);
