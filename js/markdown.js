/* Egyszerű, biztonságos Markdown → HTML átalakító a bejegyzések tartalmához.
   Tudja: # címsorok, bekezdés, **félkövér**, *dőlt*, `kód`, [link](url), ![kép](url),
   - / 1. listák (behúzással, soronként 2 szóközzel egymásba ágyazva), > idézet, --- vonal, sor végi két szóköz = sortörés. */
(function (I) {
  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const biztonsagosUrl = u => /^(https?:|mailto:|\.{0,2}\/|[\w-]+\.|#)/i.test(u) && !/^javascript:/i.test(u) ? u : '#';

  function sorKozi(s) {
    s = esc(s);
    s = s.replace(/`([^`]+)`/g, '<code>$1</code>');
    s = s.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (m, alt, u) => '<img src="' + biztonsagosUrl(u) + '" alt="' + alt + '" loading="lazy">');
    s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, t, u) => '<a href="' + biztonsagosUrl(u) + '" target="_blank" rel="noopener">' + t + '</a>');
    s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    s = s.replace(/(^|[^*\w])\*([^*\n]+)\*/g, '$1<em>$2</em>');
    s = s.replace(/(^|\W)_([^_\n]+)_(?=\W|$)/g, '$1<em>$2</em>');
    s = s.replace(/ {2,}\n/g, '<br>\n');
    return s;
  }

  /* Listaelemek ({t, szint, szoveg}) → egymásba ágyazott <ul>/<ol>. A mélyebb szintű elem az előző elem
     alá kerül; azonos szinten a lista fajtájának (ul/ol) váltása új listát kezd. */
  function listaHtml(elemek) {
    let h = '';
    const verem = [];                       // a nyitott listák: { t, szint }
    for (const e of elemek) {
      while (verem.length && verem[verem.length - 1].szint > e.szint) h += '</li></' + verem.pop().t + '>';
      const felso = verem[verem.length - 1];
      if (felso && felso.szint === e.szint) {
        h += '</li>';
        if (felso.t !== e.t) { h += '</' + felso.t + '><' + e.t + '>'; felso.t = e.t; }
      } else {
        h += '<' + e.t + '>'; verem.push({ t: e.t, szint: e.szint });
      }
      h += '<li>' + sorKozi(e.szoveg);
    }
    while (verem.length) h += '</li></' + verem.pop().t + '>';
    return h;
  }

  function render(md) {
    const sorok = String(md || '').replace(/\r\n?/g, '\n').split('\n');
    let html = '', bek = [], lista = null, idezet = [];
    const zarBek = () => { if (bek.length) { html += '<p>' + sorKozi(bek.join('\n')) + '</p>'; bek = []; } };
    const zarLista = () => { if (lista) { html += listaHtml(lista); lista = null; } };
    const zarIdezet = () => { if (idezet.length) { html += '<blockquote>' + render(idezet.join('\n')) + '</blockquote>'; idezet = []; } };
    const zarMind = () => { zarBek(); zarLista(); zarIdezet(); };

    for (const sor of sorok) {
      let m;
      if (/^\s*>/.test(sor)) { zarBek(); zarLista(); idezet.push(sor.replace(/^\s*> ?/, '')); continue; }
      zarIdezet();
      if (!sor.trim()) { zarBek(); zarLista(); continue; }
      if ((m = sor.match(/^(#{1,4})\s+(.*)$/))) { zarMind(); const n = Math.min(m[1].length + 1, 5); html += '<h' + n + '>' + sorKozi(m[2]) + '</h' + n + '>'; continue; }
      if (/^\s*(-{3,}|\*{3,})\s*$/.test(sor)) { zarMind(); html += '<hr>'; continue; }
      if ((m = sor.match(/^(\s*)([-*•]|\d+[.)])\s+(.*)$/))) {
        zarBek();
        const t = /\d/.test(m[2]) ? 'ol' : 'ul';
        const szint = Math.floor(m[1].replace(/\t/g, '    ').length / 2);
        if (!lista) lista = [];
        lista.push({ t, szint, szoveg: m[3] }); continue;
      }
      if (lista && /^\s{2,}/.test(sor)) { lista[lista.length - 1].szoveg += ' ' + sor.trim(); continue; }
      zarLista();
      bek.push(sor);
    }
    zarMind();
    return html;
  }

  I.markdown = { render, esc };
})(window.Idovonal);
