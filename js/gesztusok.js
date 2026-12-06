/* Gesztusok: egér, érintés, trackpad, billentyűzet.
   - húzás / pöccintés: vízszintes mozgatás lendülettel
   - egérgörgő: sima nagyítás a kurzor körül
   - trackpad: vízszintes kétujjas húzás mozgat, csíptetés nagyít
   - érintés: két ujjas csíptetés nagyít
   - dupla kattintás az üres részre: nagyítás
   - billentyűk: ← → mozgat, + − nagyít, 0 alapnézet */
(function (I) {
  function bekot(gyoker, iv) {
    const ujjak = new Map();          // aktív pointerek: id → {x, y}
    let huzas = null, csipes = null, kattintasTiltva = 0;
    let lendulet = null, lenduletKeret = 0;
    let gorgoCel = 1, gorgoPx = 0, gorgoKeret = 0;

    const helyi = e => { const r = gyoker.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    const allj = () => { lendulet = null; iv.megallit(); };

    // ----- Húzás és csíptetés -----
    gyoker.addEventListener('pointerdown', e => {
      if (e.button > 0) return;
      allj();
      ujjak.set(e.pointerId, helyi(e));
      if (ujjak.size === 1) {
        const p = helyi(e);
        huzas = { x: p.x, y: p.y, indult: false, minta: [{ x: p.x, y: p.y, t: e.timeStamp }], id: e.pointerId, kuszob: e.pointerType === 'touch' ? 8 : 5 };
      } else if (ujjak.size === 2) {
        const [a, b] = [...ujjak.values()];
        csipes = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 };
        if (huzas) huzas.indult = true;
        kattintasTiltva = performance.now() + 400;
      }
    });

    gyoker.addEventListener('pointermove', e => {
      if (!ujjak.has(e.pointerId)) return;
      const p = helyi(e);
      ujjak.set(e.pointerId, p);
      if (csipes && ujjak.size >= 2) {
        const [a, b] = [...ujjak.values()];
        const d = Math.hypot(a.x - b.x, a.y - b.y) || 1, mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
        iv.mozgat(mx - csipes.mx, my - csipes.my);
        iv.nagyit(d / csipes.d, mx);
        csipes = { d, mx, my };
        return;
      }
      if (!huzas || e.pointerId !== huzas.id) return;
      if (!huzas.indult) {
        if (Math.hypot(p.x - huzas.x, p.y - huzas.y) < huzas.kuszob) return;
        huzas.indult = true;
        gyoker.classList.add('huzas');
        try { gyoker.setPointerCapture(e.pointerId); } catch (_) { }
      }
      iv.mozgat(p.x - huzas.x, p.y - huzas.y);
      huzas.x = p.x; huzas.y = p.y;
      huzas.minta.push({ x: p.x, y: p.y, t: e.timeStamp });
      if (huzas.minta.length > 8) huzas.minta.shift();
    });

    function vege(e) {
      if (!ujjak.has(e.pointerId)) return;
      ujjak.delete(e.pointerId);
      if (ujjak.size < 2) csipes = null;
      if (ujjak.size === 1) {   // csíptetésből egy ujj maradt: onnan folytatódik a húzás
        const [id, p] = [...ujjak.entries()][0];
        huzas = { x: p.x, y: p.y, indult: true, minta: [], id, kuszob: 0 };
        return;
      }
      if (ujjak.size) return;
      if (huzas && huzas.indult) {
        kattintasTiltva = performance.now() + 250;
        lenduletIndit(huzas.minta, e.timeStamp);
      }
      huzas = null;
      gyoker.classList.remove('huzas');
    }
    gyoker.addEventListener('pointerup', vege);
    gyoker.addEventListener('pointercancel', vege);

    // ----- Lendület (pöccintés után tovább csúszik, lassulva) -----
    function lenduletIndit(minta, most) {
      const friss = minta.filter(m => most - m.t < 90);
      if (friss.length < 2) return;
      const a = friss[0], b = friss[friss.length - 1], dt = Math.max(16, b.t - a.t);
      const max = 4;
      let vx = Math.max(-max, Math.min(max, (b.x - a.x) / dt)), vy = Math.max(-max, Math.min(max, (b.y - a.y) / dt));
      if (Math.hypot(vx, vy) < 0.15) return;
      lendulet = { vx, vy, t: performance.now() };
      if (!lenduletKeret) lenduletKeret = requestAnimationFrame(lenduletLepes);
    }
    function lenduletLepes(most) {
      lenduletKeret = 0;
      if (!lendulet) return;
      const dt = Math.min(50, most - lendulet.t);
      lendulet.t = most;
      iv.mozgat(lendulet.vx * dt, lendulet.vy * dt);
      const surlodas = Math.pow(0.95, dt / 16.7);
      lendulet.vx *= surlodas; lendulet.vy *= surlodas;
      if (Math.hypot(lendulet.vx, lendulet.vy) < 0.02) { lendulet = null; return; }
      lenduletKeret = requestAnimationFrame(lenduletLepes);
    }

    // Húzás után ne nyíljon meg véletlenül egy bejegyzés.
    gyoker.addEventListener('click', e => {
      if (performance.now() < kattintasTiltva) { e.stopImmediatePropagation(); e.preventDefault(); }
    }, true);

    // ----- Görgő és trackpad -----
    gyoker.addEventListener('wheel', e => {
      e.preventDefault();
      allj();
      const szorzo = e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? 300 : 1;
      const dx = e.deltaX * szorzo, dy = e.deltaY * szorzo;
      if (e.ctrlKey) {                       // trackpad csíptetés (a böngésző ctrl+görgőként küldi)
        iv.nagyit(Math.exp(-dy * 0.01), helyi(e).x);
      } else if (e.shiftKey || Math.abs(dx) > Math.abs(dy)) {   // vízszintes görgetés: mozgatás
        iv.mozgat(-(Math.abs(dx) > Math.abs(dy) ? dx : dy), 0);
      } else {                               // függőleges görgetés: sima nagyítás
        gorgoCel *= Math.exp(-Math.max(-150, Math.min(150, dy)) * 0.0022);
        gorgoPx = helyi(e).x;
        if (!gorgoKeret) gorgoKeret = requestAnimationFrame(gorgoLepes);
      }
    }, { passive: false });
    function gorgoLepes() {
      gorgoKeret = 0;
      const f = Math.pow(gorgoCel, 0.3);
      gorgoCel /= f;
      iv.nagyit(f, gorgoPx);
      if (Math.abs(Math.log(gorgoCel)) > 0.0005) gorgoKeret = requestAnimationFrame(gorgoLepes);
      else gorgoCel = 1;
    }

    // ----- Dupla kattintás -----
    gyoker.addEventListener('dblclick', e => {
      if (e.target.closest('.elem')) return;
      const x = helyi(e).x;
      gorgoCel *= 2; gorgoPx = x;
      if (!gorgoKeret) gorgoKeret = requestAnimationFrame(gorgoLepes);
    });

    // ----- Billentyűzet -----
    gyoker.addEventListener('keydown', e => {
      const w = iv.szelesseg();
      const muveletek = {
        ArrowLeft: () => iv.mozgat(w * 0.15, 0), ArrowRight: () => iv.mozgat(-w * 0.15, 0),
        '+': () => iv.nagyit(1.4, w / 2), '=': () => iv.nagyit(1.4, w / 2), '-': () => iv.nagyit(1 / 1.4, w / 2),
        '0': () => iv.alapnezet()
      };
      if (muveletek[e.key] && !e.ctrlKey && !e.metaKey) { e.preventDefault(); allj(); muveletek[e.key](); }
    });
  }

  I.gesztusok = { bekot };
})(window.Idovonal);
