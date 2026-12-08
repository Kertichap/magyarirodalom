/* Az idővonal rajzolása.

   Felépítés: egy "réteg" tartalmaz mindent (bejegyzések, tengely, beosztások). A réteg
   koordinátarendszerében x = év × k (k = pixel/év), y = 0 a tengely. Mozgatáskor csak a réteg
   CSS transformja változik (olcsó, régi gépen is gyors). Nagyításkor (k változik) újraszámoljuk a
   bejegyzések helyét ("elrendezés", lásd elrendezOldal).

   Fent a magyar oldal (sorok felfelé), lent a világirodalom (sorok lefelé). A tengely mindig a
   képernyő közepén van, és minden elfér függőlegesen: ami nem fér el felirattal, jelölő lesz. */
(function (I) {
  const K = I.konfig;
  const LEPESEK = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000];

  function letrehoz(gyoker, adat, opciok) {
    const SH = K.savMagassag, JM = K.jeloloMagassag, CHF = K.oldalcimkeHelyFent, CHL = K.oldalcimkeHelyLent;
    const elemek = adat.bejegyzesek;

    // ---------- DOM ----------
    gyoker.innerHTML = '';
    const div = (cls, szulo) => { const d = document.createElement('div'); d.className = cls; (szulo || reteg).appendChild(d); return d; };
    const reteg = document.createElement('div'); reteg.className = 'reteg'; gyoker.appendChild(reteg);
    const surR = div('suritesek'), korKiemR = div('kor-kiemeles'), korsavR = div('korsavok'), tengelyR = div('tengely'), vezeto = div('vezeto'), elemR = div('elemek');
    const tengelyVonal = div('tengely-vonal', gyoker);   // a képernyő teljes szélességén (nem a rétegben)
    // Vízjel-cím: az idővonalon egy évhez rögzítve, vele együtt mozog (nem követi a képernyőt).
    const vizjel = div('vizjel', reteg);
    vizjel.textContent = 'Irodalmi idővonal';
    vizjel.setAttribute('aria-hidden', 'true');
    const oldalCimke = { magyar: div('oldalcimke magyar', gyoker), vilag: div('oldalcimke vilag', gyoker) };
    oldalCimke.magyar.textContent = 'Magyar irodalom';
    oldalCimke.vilag.textContent = 'Világirodalom';

    const vaszon = document.createElement('canvas').getContext('2d');
    const mer = (t, betu) => { vaszon.font = betu; return vaszon.measureText(t).width; };
    const szinek = e => K.szinkodolas ? e.szinek : [K.semlegesSzin];
    const savHatter = sz => sz.length > 1
      ? 'linear-gradient(90deg,' + sz.map((c, i) => c + ' ' + Math.round(i / (sz.length - 1) * 100) + '%').join(',') + ')'
      : sz[0];

    for (const e of elemek) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'elem ' + e.oldal + (e.idoAdat.pont ? ' pont' : '');
      b.dataset.id = e.id;
      b.setAttribute('aria-label', e.cim + ', ' + e.rovidIdo);
      b.innerHTML = '<span class="sav" style="' + I.tema.valtozok(savHatter(szinek(e))) + '"></span>' +
        '<span class="cimke"><span class="ikon">' + I.ikonok.html(e.ikon) + '</span>' +
        '<span class="nev">' + I.markdown.esc(e.cim) + '</span><span class="ev">' + e.rovidIdo + '</span></span>';
      elemR.appendChild(b);
      e.dom = b;
      e.savDom = b.firstChild;
      e.cimkeDom = b.lastChild;
      e.tolas = 0;
    }
    // Feliratszélesség: csak betöltéskor és a betűtípus megérkezésekor kell mérni.
    const korsavok = [];   // korstílus-feliratok (lent töltjük fel)
    function merFeliratok() {
      for (const s of korsavok) s.feliratSzel = mer(s.nev, '700 14px ' + K.betu) + 22;
      for (const e of elemek)
        e.cimkeSzel = 16 + 5 + mer(e.cim, '600 16px ' + K.betu) + 6 + mer(e.rovidIdo, '400 14px ' + K.betu) + 10 + (e.idoAdat.pont ? 10 : 0);
    }
    merFeliratok();


    // Minden bejegyzés helye "egységben" (lásd ido.egyseg): ez nem függ a nagyítástól.
    const U = I.ido.egyseg;
    const vege = U(K.vege);
    for (const e of elemek) { e.u0 = Math.min(U(e.idoAdat.tol), vege); e.u1 = Math.min(U(e.idoAdat.ig), vege); }
    // A teljes skála: az első szakasz elejétől a levágásig.
    let adatMin = U(K.szakaszok[0].tol);
    elemek.forEach(e => { adatMin = Math.min(adatMin, e.u0); });
    const adatMax = vege;

    // Korstílusok: kattintható feliratok a tengely alatt (saját vonaluk nincs, a színük a szerzőknél látszik).
    // A felirat a korstílus időszakának (világirodalmi, ha nincs: magyar) látható részén középen áll.
    if (K.korsavok) for (const k of adat.korstilusLista) {
      const i = k.idoAdat.vilag || k.idoAdat.magyar;
      if (!i) continue;
      const s = { u0: Math.min(U(i.tol), vege), u1: Math.min(U(i.ig), vege), felirat: div('korsav-felirat', korsavR) };
      s.felirat.dataset.kor = k.kulcs;
      s.felirat.title = k.nev + ' – kattints a leírásért';
      s.felirat.innerHTML = '<i class="szines" style="' + I.tema.valtozok(k.szin || K.semlegesSzin) + '"></i>' + I.markdown.esc(k.nev);
      s.nev = k.nev;
      s.feliratSzel = mer(k.nev, '700 14px ' + K.betu) + 22;
      korsavok.push(s);
    }

    // A sűrített szakaszok háttere, hogy látszódjon: ez egy másik, kevésbé részletes rész.
    const surSzakaszok = K.szakaszok.filter(sz => sz.arany < 1).map(sz => {
      const d = div('surites', surR);
      d.dataset.tol = sz.tol; d.dataset.ig = sz.ig;
      const f = div('surites-felirat', surR);
      // hosszú és rövid felirat: amelyik elfér a látható részen
      const hosszu = (sz.nev ? sz.nev + ' · ' : '') + 'sűrített rész', rovid = 'sűrítve';
      const m = t => mer(t, 'italic 400 14px ' + K.betu) + 16;
      return { u0: U(sz.tol), u1: U(sz.ig), d, f, hosszu, rovid, hSzel: m(hosszu), rSzel: m(rovid), szoveg: '' };
    });

    // ---------- Állapot ----------
    const n = { t0: 0, k: 1, y: 0 };  // t0: a bal szél (egységben), k: px/egység, y: a tengely helye
    let W = 0, H = 0;
    let kellElrendezes = true, keret = 0, elsoElrendezes = true;
    let kijelolt = null, kiemeltFeltetel = null;
    let korKiem = [];   // a kiválasztott korstílus időszakai (oldalanként egy), lásd kijelolKor
    let tickTol = 0, tickIg = 0, tickK = 0, animacio = null, yCel = 0;
    let oldalCimkeSzel = 0;   // a bal oldali oldalcímek jobb széle (px), ehhez igazodnak a ragadós feliratok
    let panelHely = null;     // a nyitott részletes panel: { oldal: 'bal' | 'jobb', szel: px }; null, ha nincs (vagy telefonon)
    // A képernyő panel által nem takart része (px): ide igazodik a „mutasd” és a korstílus-kiemelés.
    const szabadTer = () => !panelHely ? [0, W] : panelHely.oldal === 'bal' ? [panelHely.szel, W] : [0, W - panelHely.szel];
    // A [a, b] egységtartományt animálva a képernyő [L, R] px-sávjára illeszti.
    function illeszt(a, b, L, R) {
      const k1 = Math.min(W / K.minTartomany, (R - L) / Math.max(b - a, 1e-9));
      animacio = { kezd: performance.now(), ido: 450, k0: n.k, k1, c0: n.t0 + tartomany() / 2, c1: a - L / k1 + W / k1 / 2 };
      if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) animacio.ido = 1;
      kerKeret();
    }
    const tartomany = () => W / n.k;
    // Induló nézet: 1000–2000 kitölti a képernyőt, balról belóg a sűrített rész.
    function alapEgyseg() {
      const a = U(K.alapNezet[0]), b = U(K.alapNezet[1]);
      const m = (b - a) * K.vegMargo / W;   // jobb oldali margó, hogy a 2000-es évszám is látsszon
      return [a - (b - a) * K.belogas / (1 - K.belogas), b + m];
    }

    function korlatoz() {
      const maxT = (adatMax - adatMin) * 1.06;   // legjobban kicsinyítve a teljes skála fér ki (margókkal)
      n.k = Math.min(W / K.minTartomany, Math.max(W / maxT, n.k));
      const t = tartomany(), m = K.vegMargo / n.k, lo = adatMin - m, hi = adatMax + m;   // csak egy rövid margó a két végén
      n.t0 = hi - lo < t ? (lo + hi) / 2 - t / 2 : Math.min(hi - t, Math.max(lo, n.t0));
    }

    // ---------- Elhelyezési szabályok ----------
    // Az elem prioritása a feliratért: kijelölt > keresési találat > fontosság; azonosnál időrend.
    const prioritas = e => (e === kijelolt ? 1000 : 0) + (kiemeltFeltetel && kiemeltFeltetel(e) ? 100 : 0) + (+e.fontossag || 1);

    // Elfér-e [a, b] a sorban (a sor: intervallumok listája)?
    const elfer = (sor, a, b) => sor.every(([x, y]) => b + K.vizszintesRes <= x || a >= y + K.vizszintesRes);

    function elrendezOldal(oldal, hely) {
      const k = n.k;
      const lista = elemek.filter(e => e.oldal === oldal), vegeX = vege * k;
      for (const e of lista) {
        e.x0 = e.u0 * k;
        e.savSzel = e.idoAdat.pont ? 0 : Math.max(3, (e.u1 - e.u0) * k);
        e.balF = e.idoAdat.pont ? e.x0 - 5 : e.x0;                       // feliratos kiterjedés
        e.jobbF = Math.max(e.x0 + e.savSzel, e.balF + e.cimkeSzel);
        // 2000 után nincs hely: ha a felirat kilógna, a jel bal oldalára kerül
        e.fordit = e.jobbF > vegeX && e.balF + e.cimkeSzel > vegeX;
        if (e.fordit) {
          e.balF = e.idoAdat.pont ? e.x0 + 6 - e.cimkeSzel : Math.min(e.x0, vegeX - e.cimkeSzel);
          e.jobbF = Math.max(e.x0 + (e.idoAdat.pont ? 6 : e.savSzel), e.balF + e.cimkeSzel);
        }
      }
      lista.sort((a, b) => prioritas(b) - prioritas(a) || a.idoAdat.tol - b.idoAdat.tol);

      // 1. próba: mindenki felirattal, korlát nélkül
      const tesz = (maxSor) => {
        const sorok = [];
        const kimarad = [];
        for (const e of lista) {
          let s = sorok.findIndex(sor => elfer(sor, e.balF, e.jobbF));
          if (s < 0 && sorok.length < maxSor) { s = sorok.length; sorok.push([]); }
          if (s < 0) { kimarad.push(e); continue; }
          sorok[s].push([e.balF, e.jobbF]);
          e.sor = s; e.jelolo = false;
        }
        return { db: sorok.length, kimarad };
      };
      const maxFeliratos = Math.max(1, Math.floor(hely / SH));
      let r = tesz(Infinity), jeloloSorok = 0;
      if (r.db > maxFeliratos) {
        // 2. próba: kevesebb feliratos sor, a maradék felirat nélküli jelölő a tengely mellett
        r = tesz(Math.max(1, Math.floor((hely - K.jeloloSorok * JM - 4) / SH)));
        const sorok = [];
        for (const e of r.kimarad) {
          const a = e.x0 - 3, b = e.x0 + Math.max(e.savSzel, 6) + 3;
          let s = sorok.findIndex(sor => sor.every(([x, y]) => b + 2 <= x || a >= y + 2));
          if (s < 0) { s = sorok.length < K.jeloloSorok ? sorok.length : K.jeloloSorok - 1; if (!sorok[s]) sorok[s] = []; }
          sorok[s].push([a, b]);
          e.sor = s; e.jelolo = true; e.fordit = false; e.balF = e.idoAdat.pont ? e.x0 - 5 : e.x0;
        }
        jeloloSorok = sorok.length;
      }
      // y helyek
      const CH = oldal === 'magyar' ? CHF : CHL, alap = CH + jeloloSorok * JM + (jeloloSorok ? 4 : 0);
      for (const e of lista) {
        if (oldal === 'magyar') e.y = e.jelolo ? -CH - (e.sor + 1) * JM : -alap - (e.sor + 1) * SH;
        else e.y = e.jelolo ? CH + e.sor * JM : alap + e.sor * SH;
      }
    }

    // Hány feliratos sor kellene egy oldalnak, ha nem lenne helyhiány?
    function igeny(oldal) {
      const sorok = [];
      for (const e of elemek) {
        if (e.oldal !== oldal) continue;
        const x0 = e.u0 * n.k, sz = e.idoAdat.pont ? 0 : Math.max(3, (e.u1 - e.u0) * n.k);
        const a = e.idoAdat.pont ? x0 - 5 : x0, b = Math.max(x0 + sz, a + e.cimkeSzel);
        let s = sorok.findIndex(sor => elfer(sor, a, b));
        if (s < 0) { s = sorok.length; sorok.push([]); }
        sorok[s].push([a, b]);
      }
      return Math.max(1, sorok.length) * SH;
    }

    // A tengely helye: a két oldal igénye szerint osztjuk el a függőleges helyet (a szabad hely
    // egyenlően kerül fölé és alá). Így a képernyő mindkét oldala ki van használva.
    function tengelyCel() {
      const A = H - K.szelFent - K.szelLent - CHF - CHL, m = igeny('magyar'), v = igeny('vilag');
      let felso;
      if (m + v <= A) felso = m + (A - m - v) / 2;
      else felso = A * Math.min(0.75, Math.max(0.25, m / (m + v)));
      return Math.round(K.szelFent + CHF + felso);
    }

    function elrendez() {
      yCel = tengelyCel();
      if (elsoElrendezes) n.y = yCel;
      elrendezOldal('magyar', yCel - K.szelFent - CHF);
      elrendezOldal('vilag', H - yCel - K.szelLent - CHL);
      for (const e of elemek) {
        const st = e.dom.style;
        st.transform = 'translate3d(' + e.balF.toFixed(1) + 'px,0,0)';
        st.top = e.y + 'px';
        st.width = (e.jelolo ? Math.max(e.savSzel, 6) + 10 : e.jobbF - e.balF).toFixed(1) + 'px';
        e.dom.classList.toggle('jelolo', e.jelolo);
        e.dom.classList.toggle('fordit', !!e.fordit && !e.jelolo);
        const savBal = e.jelolo ? (e.idoAdat.pont ? 0.5 : 0) : e.fordit ? (e.idoAdat.pont ? e.cimkeSzel - 11 : e.x0 - e.balF) : (e.idoAdat.pont ? 0.5 : 0);
        e.savDom.style.left = savBal.toFixed(1) + 'px';
        if (!e.idoAdat.pont) e.savDom.style.width = e.savSzel.toFixed(1) + 'px';
      }
      for (const s of surSzakaszok) {
        // ha a skála elején van, a háttér az oldal széléig (a margón túl is) kifut
        const eleje = s.u0 <= adatMin ? -5000 : 0;
        s.d.style.transform = 'translate3d(' + (s.u0 * n.k + eleje).toFixed(1) + 'px,0,0)';
        s.d.style.width = ((s.u1 - s.u0) * n.k - eleje).toFixed(1) + 'px';
      }
      vezetoFrissit();
      for (const s of korKiem) {
        s.d.style.transform = 'translate3d(' + (s.u0 * n.k).toFixed(1) + 'px,0,0)';
        s.d.style.width = Math.max(2, (s.u1 - s.u0) * n.k).toFixed(1) + 'px';
        // a halvány színes háttér a tengelytől a képernyő széléig ér (és kifelé elhalványul)
        s.mosas.style.height = Math.max(0, s.oldal === 'magyar' ? yCel : H - yCel).toFixed(0) + 'px';
      }
      if (elsoElrendezes) { elsoElrendezes = false; requestAnimationFrame(() => requestAnimationFrame(() => gyoker.classList.add('animalt'))); }
    }

    // ---------- Beosztások: fő, közép, kis ----------
    // Szakaszonként külön lépésköz: a sűrített részen ugyanannyi pixelre több év jut.
    function beosztasok() {
      const t = tartomany();
      tickTol = n.t0 - t; tickIg = n.t0 + 2 * t; tickK = n.k;
      const evTol = I.ido.evbol(tickTol), evIg = Math.min(I.ido.evbol(tickIg), K.vege);
      let h = '';
      const jel = (y, cls, felirat) => {
        const x = (U(y) * n.k).toFixed(1);
        h += '<i class="' + cls + '" style="left:' + x + 'px"></i>';
        if (felirat && y !== 0) h += '<span' + (cls === 'fo' ? ' class="fo"' : '') + ' style="left:' + x + 'px">' + I.ido.evSzoveg(y) + '</span>';
      };
      K.szakaszok.forEach((sz, i) => {
        const pxEv = n.k * sz.arany;
        const fo = LEPESEK.find(l => l * pxEv >= 150) || 1000;
        const kozep = fo % 2 === 0 ? fo / 2 : null;
        const kis = [10, 5, 4, 2].map(d => fo / d).find(l => Number.isInteger(l) && l * pxEv >= 9 && (!kozep || kozep % l === 0));
        const kozepFelirat = kozep && kozep * pxEv >= 75;
        const finom = kis || kozep || fo;
        const a = Math.max(sz.tol, evTol), b = Math.min(sz.ig, evIg);
        for (let y = Math.ceil(a / finom) * finom; y <= b; y += finom) {
          if (y === sz.ig && i < K.szakaszok.length - 1) continue;   // a határt a következő szakasz rajzolja
          if (y % fo === 0 || y === sz.tol) jel(y, 'fo', true);
          else if (kozep && y % kozep === 0) jel(y, 'kozep', kozepFelirat);
          else jel(y, 'kis', false);
        }
      });
      tengelyR.innerHTML = h;
    }

    // ---------- Képkockánkénti frissítés ----------
    function rajzol() {
      keret = 0;
      if (animacio) animacioLepes();
      korlatoz();
      if (kellElrendezes) elrendez();
      if (kellElrendezes || n.k !== tickK || n.t0 < tickTol || n.t0 + tartomany() > tickIg) beosztasok();
      kellElrendezes = false;
      // a tengely finoman csúszik az új helyére
      const dy = yCel - n.y;
      n.y = Math.abs(dy) < 0.5 ? yCel : n.y + dy * 0.25;
      reteg.style.transform = 'translate3d(' + (-n.t0 * n.k).toFixed(1) + 'px,' + n.y.toFixed(1) + 'px,0)';
      ragadosFeliratok();
      // a kiválasztott korstílus évszám-feliratai: az időszak elején, de ha az balra kilóg, a látható rész elején
      // maradnak (a bal oldali „Magyar irodalom” / „Világirodalom” cím mellett), amíg az időszakon belül férnek
      for (const s of korKiem) {
        const bal = n.t0 * n.k + Math.max(oldalCimkeSzel, szabadTer()[0]) + 16;   // bal oldali panel mellett annak szélén
        const x = Math.max(s.u0 * n.k + 2, Math.min(bal, s.u1 * n.k - s.feliratSzel - 2));
        s.f.style.transform = 'translate3d(' + x.toFixed(1) + 'px,0,0)';
      }
      // korstílus-feliratok: az időszak látható részének közepén; ütközésnél a későbbi jobbra tolódik vagy elrejtőzik
      let elozoJobb = -Infinity;
      for (const s of korsavok) {
        const bal = Math.max(s.u0 * n.k, n.t0 * n.k), jobb = Math.min(s.u1 * n.k, n.t0 * n.k + W);
        // középre, de ha az előző felirat útban van, jobbra tolódik (amíg a saját időszakánál marad)
        const x = Math.max((bal + jobb - s.feliratSzel) / 2, n.t0 * n.k + 4, elozoJobb + 8);
        const latszik = jobb > bal && x < jobb - 24 && x + s.feliratSzel < jobb + s.feliratSzel * 0.6;
        if (latszik) elozoJobb = x + s.feliratSzel;
        if (latszik !== s.latszik) { s.latszik = latszik; s.felirat.style.display = latszik ? '' : 'none'; }
        if (latszik) s.felirat.style.transform = 'translate3d(' + x.toFixed(1) + 'px,0,0)';
      }
      for (const s of surSzakaszok) {   // a sűrített rész felirata a látható részének jobb szélén
        const jobb = Math.min(s.u1 * n.k, n.t0 * n.k + W) - 10, bal = Math.max(s.u0 * n.k, n.t0 * n.k);
        const hely = jobb - bal, hosszu = hely > s.hSzel, szel = hosszu ? s.hSzel : s.rSzel;
        const szoveg = hosszu ? s.hosszu : s.rovid;
        if (szoveg !== s.szoveg) { s.szoveg = szoveg; s.f.textContent = szoveg; }
        s.f.style.display = hely > szel ? '' : 'none';
        if (hely > szel) s.f.style.transform = 'translate3d(' + (jobb - szel + 8).toFixed(1) + 'px,' + (14 - n.y).toFixed(1) + 'px,0)';   // a képernyő tetején
      }
      vizjel.style.transform = 'translate3d(' + (U(K.vizjelEv) * n.k).toFixed(1) + 'px,' + (Math.round(H * 0.13) - n.y).toFixed(1) + 'px,0)';
      tengelyVonal.style.transform = 'translate3d(0,' + n.y.toFixed(1) + 'px,0)';
      oldalCimke.magyar.style.transform = 'translate3d(0,' + (n.y - 56).toFixed(1) + 'px,0)';
      oldalCimke.vilag.style.transform = 'translate3d(0,' + (n.y + CHL - 32).toFixed(1) + 'px,0)';
      if (opciok.nezetValtozott) opciok.nezetValtozott();
      if (animacio || n.y !== yCel) kerKeret();
    }
    // Ha egy hosszú vonal balra kilóg a képből, a felirata a bal szélen marad (a vonalon belül).
    function ragadosFeliratok() {
      const bal = n.t0 * n.k + 8;
      for (const e of elemek) {
        let t = 0;
        if (!e.jelolo && !e.fordit && !e.idoAdat.pont && e.balF < bal) t = Math.max(0, Math.min(bal - e.balF, e.savSzel - e.cimkeSzel));
        if (t !== e.tolas) { e.tolas = t; e.cimkeDom.style.transform = t ? 'translate3d(' + t.toFixed(1) + 'px,0,0)' : ''; }
      }
    }
    const kerKeret = () => { if (!keret) keret = requestAnimationFrame(rajzol); };

    // Kijelölt bejegyzés: halvány vezetősáv a pontos időtől a tengelyig.
    function vezetoFrissit() {
      const e = kijelolt;
      if (!e) { vezeto.style.display = 'none'; return; }
      const w = e.idoAdat.pont ? 1.5 : Math.max(1.5, e.savSzel);
      const savY = e.oldal === 'magyar' ? e.y + (e.jelolo ? JM / 2 : SH - 4) : e.y + (e.jelolo ? JM / 2 : 4);
      const teto = Math.min(savY, 0), alj = Math.max(savY, 0);
      Object.assign(vezeto.style, {
        display: '', transform: 'translate3d(' + (e.idoAdat.pont ? e.x0 - 0.75 : e.x0).toFixed(1) + 'px,0,0)',
        top: teto + 'px', height: (alj - teto) + 'px', width: w + 'px'
      });
    }

    function animacioLepes() {
      const a = animacio, p = Math.min(1, (performance.now() - a.kezd) / a.ido), e = 1 - Math.pow(1 - p, 3);
      n.k = Math.exp(Math.log(a.k0) + (Math.log(a.k1) - Math.log(a.k0)) * e);
      n.t0 = a.c0 + (a.c1 - a.c0) * e - W / n.k / 2;
      kellElrendezes = true;
      if (p >= 1) animacio = null;
    }

    // ---------- Nyilvános műveletek ----------
    const api = {
      mozgat(dx) { n.t0 -= dx / n.k; kerKeret(); },
      nagyit(f, px) {
        const ev = n.t0 + px / n.k;
        n.k *= f; korlatoz();
        n.t0 = ev - px / n.k;
        kellElrendezes = true; kerKeret();
      },
      // animálva a [tol, ig] évtartományra ugrik
      ugrik(tol, ig) { api.ugrikEgyseg(U(tol), U(ig)); },
      ugrikEgyseg(a, b) {
        animacio = { kezd: performance.now(), ido: 450, k0: n.k, k1: W / Math.max(K.minTartomany, b - a), c0: n.t0 + tartomany() / 2, c1: (a + b) / 2 };
        if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) animacio.ido = 1;
        kerKeret();
      },
      megallit() { animacio = null; },
      alapnezet() { const [a, b] = alapEgyseg(); api.ugrikEgyseg(a, b); },
      teljesNezet() { api.alapnezet(); },   // a fő rész (1000–2000) a képernyő teljes szélességén
      kozepre: px => n.t0 + px / n.k,
      szelesseg: () => W,
      // A bejegyzés odaúszik, a nyitott panel mellé (a szabad részbe).
      mutat(e) {
        const [L, R] = szabadTer(), lo = n.t0 + L / n.k, hi = n.t0 + R / n.k, a = e.u0, b = e.u1;
        if (a >= lo && b <= hi && hi - lo < Math.max(b - a, 8) * 40) return;
        const hossz = Math.max(b - a, 8), kozep = (a + b) / 2;
        illeszt(kozep - hossz * 1.2, kozep + hossz * 1.2, L, R);
      },
      // Hol látszik most egy bejegyzés a képernyőn (px, a látható részének közepe)? null, ha nem látszik.
      kepernyoX(e) {
        const a = Math.max(e.u0 * n.k, n.t0 * n.k), b = Math.min(e.u1 * n.k, n.t0 * n.k + W);
        return b >= a ? (a + b) / 2 - n.t0 * n.k : null;
      },
      // Ugyanez egy korstílus időszakára (mindkét oldal együtt).
      korKepernyoX(kulcs) {
        const k = adat.korstilusok[kulcs], ik = k && Object.values(k.idoAdat);
        if (!ik || !ik.length) return null;
        const a = Math.max(Math.min(...ik.map(i => U(i.tol))) * n.k, n.t0 * n.k), b = Math.min(Math.min(vege, Math.max(...ik.map(i => U(i.ig)))) * n.k, n.t0 * n.k + W);
        return b >= a ? (a + b) / 2 - n.t0 * n.k : null;
      },
      // A nyitott panel helye; ehhez igazodik a mutat, a mutatKor és a korstílus-felirat.
      panel(hely) { panelHely = hely || null; kerKeret(); },
      // Ha a képernyő x pontja (px) a panel alá esne, az idővonal (nagyítás nélkül) a szabad rész közepére úszik.
      lathatova(x) {
        const [L, R] = szabadTer();
        if (x == null || (x >= L + 40 && x <= R - 40)) return;
        const u = n.t0 + x / n.k, d = (R - L) / 2 / n.k;
        illeszt(u - d, u + d, L, R);
      },
      kijelol(e) {
        if (kijelolt) kijelolt.dom.classList.remove('kijelolt');
        kijelolt = e || null;
        if (kijelolt) kijelolt.dom.classList.add('kijelolt');
        kellElrendezes = true; kerKeret();
      },
      // Egy korstílus kiemelése (amíg a panelje nyitva van): a felirata kijelölt, az idővonalon pedig
      // oldalanként (magyar fent, világ lent) a tengely mentén egy színes vonal mutatja, mettől meddig tart.
      kijelolKor(kulcs) {
        for (const s of korsavok) s.felirat.classList.toggle('kijelolt', s.felirat.dataset.kor === kulcs);
        const k = kulcs && adat.korstilusok[kulcs];
        korKiemR.innerHTML = '';
        korKiem = [];
        if (k) for (const oldal of ['magyar', 'vilag']) {
          const i = k.idoAdat[oldal];
          if (!i) continue;
          const d = div('kor-idoszak ' + oldal, korKiemR), f = div('kor-idoszak-felirat ' + oldal, korKiemR);
          korKiemR.setAttribute('style', I.tema.valtozok(k.szin || K.semlegesSzin));   // --szin-v / --szin-s, a CSS választ témától függően
          d.innerHTML = '<span class="kor-mosas"></span><span class="kor-vonal"></span>';
          f.innerHTML = '<i></i>' + (oldal === 'magyar' ? 'Magyar irodalom' : 'Világirodalom') + ': <b>' + I.markdown.esc(I.ido.rovid(i)) + '</b>';
          korKiem.push({ oldal, d, f, mosas: d.firstChild, u0: Math.min(U(i.tol), vege), u1: Math.min(U(i.ig), vege), feliratSzel: f.offsetWidth });
        }
        korKiemR.classList.remove('lathato');
        if (k) requestAnimationFrame(() => requestAnimationFrame(() => korKiemR.classList.add('lathato')));   // finom beúszás
        kellElrendezes = true; kerKeret();
      },
      // Ha a korstílus (mindkét oldali) időszaka nem látszik egészen, odaúszik, hogy elférjen
      // (a nyitott részletes panel mellett, a képernyő szabad részén).
      mutatKor(kulcs) {
        const k = adat.korstilusok[kulcs], ik = k && Object.values(k.idoAdat);
        if (!ik || !ik.length) return;
        const a = Math.min(...ik.map(i => U(i.tol))), b = Math.min(vege, Math.max(...ik.map(i => U(i.ig))));
        const [L, R] = szabadTer();
        if (a >= n.t0 + L / n.k && b <= n.t0 + R / n.k) return;
        const m = (b - a) * 0.06 + K.vegMargo / n.k;
        illeszt(a - m, b + m, L, R);
      },
      // keresés: aki nem felel meg, halványabb; aki igen, előbb kap feliratot
      halvanyit(feltetel) {
        kiemeltFeltetel = feltetel || null;
        gyoker.classList.toggle('szurt', !!feltetel);
        for (const e of elemek) e.dom.classList.toggle('halvany', !!feltetel && !feltetel(e));
        kellElrendezes = true; kerKeret();
      },
      ujramer() { merFeliratok(); kellElrendezes = true; kerKeret(); },
      meretez() {
        const r = gyoker.getBoundingClientRect(), regiW = W;
        oldalCimkeSzel = Math.max(oldalCimke.magyar.getBoundingClientRect().right, oldalCimke.vilag.getBoundingClientRect().right) - r.left;
        W = r.width; H = r.height;
        if (!regiW) { const [a, b] = alapEgyseg(); n.k = W / (b - a); n.t0 = a; }
        else if (W) n.k *= W / regiW;
        kellElrendezes = true; kerKeret();
      }
    };

    // A böngésző fókuszáláskor görgetné a tárolót: ezt mindig visszaállítjuk.
    gyoker.addEventListener('scroll', () => { gyoker.scrollLeft = 0; gyoker.scrollTop = 0; });
    new ResizeObserver(() => api.meretez()).observe(gyoker);
    api.meretez();
    // A betűtípus később érkezhet meg: ha betöltődött, újramérjük a feliratokat.
    if (document.fonts && document.fonts.load) {
      const csalad = K.betu.split(',')[0];
      Promise.all(['600 16px ' + csalad, '400 14px ' + csalad].map(f => document.fonts.load(f))).then(api.ujramer, () => { });
    }
    return api;
  }

  I.idovonal = { letrehoz };
})(window.Idovonal);
