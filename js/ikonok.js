/* Ikonok. Az "ikon" mező értéke lehet egy itt felsorolt kulcs, vagy bármilyen emoji/szöveg.
   Új ikon: adj hozzá egy új kulcsot SVG útvonallal (24×24-es rács). */
(function (I) {
  const UTAK = {
    szerzo: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/>',
    esemeny: '<path d="M5 21V4"/><path d="M5 4h11l-2 4 2 4H5"/>',
    mu: '<path d="M3 5.5C5.5 4 9 4 12 6c3-2 6.5-2 9-.5V19c-2.5-1.5-6-1.5-9 .5-3-2-6.5-2-9-.5z"/><path d="M12 6v13.5"/>',
    korszak: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3 2"/>'
  };
  const NEVEK = { szerzo: 'Szerző', esemeny: 'Esemény', mu: 'Mű', korszak: 'Korszak' };

  function html(ikon) {
    if (UTAK[ikon]) return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + UTAK[ikon] + '</svg>';
    return '<span class="emoji" aria-hidden="true">' + I.markdown.esc(String(ikon || '•')) + '</span>';
  }
  const nev = ikon => NEVEK[ikon] || '';

  I.ikonok = { html, nev };
})(window.Idovonal);
