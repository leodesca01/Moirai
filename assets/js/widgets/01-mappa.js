/* Sala I. La mappa di Sturtevant: cinque punti del cromosoma X da mettere in ordine.
   Dati STORICI, da A. H. Sturtevant, «The linear arrangement of six sex-linked factors in
   Drosophila, as shown by their mode of association», J. Exp. Zool. 14 (1913), 43–59, tabella 2:
   ricombinanti / gameti contati, e percentuale stampata nell'articolo.
     B–(C,O)  214/21736  1,0     B–P  1464/4551  32,2    B–R  115/324  35,5    B–M  260/693  37,6
     (C,O)–P  471/1584  29,7     (C,O)–R  2062/6116  33,7    (C,O)–M  406/898  45,2
     P–R  17/573  3,0            P–M  109/405  26,9          R–M  non misurata
   B = corpo giallo (yellow); C e O = occhi bianchi ed eosina, mai separati, oggi lo stesso gene white;
   P = occhi vermiglio; R = ali miniatura; M = ali rudimentali.
   Per P–M i conteggi di dettaglio dello stesso articolo sommano a 458 maschi (23,8%): l'errore fu
   segnalato da Sturtevant nella ristampa del 1961. Qui resta il valore stampato, quello della mappa.
   Con l'ordine giusto e le coppie di vicini il calcolo restituisce il diagramma 1: 0 · 1,0 · 30,7 · 33,7 · 57,6. */
(function () {
  'use strict';
  const M = window.Moire;
  const { h, s, num } = M;

  const GENI = {
    y: { nome: 'giallo', lettera: 'B', dove: 'corpo' },
    w: { nome: 'bianco', lettera: 'C, O', dove: 'occhi' },
    v: { nome: 'vermiglio', lettera: 'P', dove: 'occhi' },
    m: { nome: 'miniatura', lettera: 'R', dove: 'ali' },
    r: { nome: 'rudimentale', lettera: 'M', dove: 'ali' },
  };
  const COPPIE = [
    ['y', 'w', 214, 21736, 1.0], ['v', 'm', 17, 573, 3.0], ['v', 'r', 109, 405, 26.9], ['w', 'v', 471, 1584, 29.7],
    ['y', 'v', 1464, 4551, 32.2], ['w', 'm', 2062, 6116, 33.7], ['y', 'm', 115, 324, 35.5], ['y', 'r', 260, 693, 37.6], ['w', 'r', 406, 898, 45.2],
  ];
  const oss = (a, b) => { const c = COPPIE.find((c) => (c[0] === a && c[1] === b) || (c[0] === b && c[1] === a)); return c ? c[4] : null; };
  const GIUSTO = ['y', 'w', 'v', 'm', 'r'];

  // distanza tra due vicini: quella misurata; se manca, la si ricava dal gene più vicino che ha entrambe le misure
  function passo(ordine, i) {
    const a = ordine[i], b = ordine[i + 1], d = oss(a, b);
    if (d != null) return d;
    for (let k = 1; k < ordine.length; k++) {
      const stime = [];
      for (const j of [i - k, i + 1 + k]) {
        const x = ordine[j];
        if (x && oss(x, a) != null && oss(x, b) != null) stime.push(Math.abs(oss(x, a) - oss(x, b)));
      }
      if (stime.length) return stime.reduce((u, v) => u + v, 0) / stime.length;
    }
    return 0;
  }
  function posizioni(ordine) {
    const pos = { [ordine[0]]: 0 };
    for (let i = 0; i < ordine.length - 1; i++) pos[ordine[i + 1]] = pos[ordine[i]] + passo(ordine, i);
    return pos;
  }

  M.stile('01-mappa', `
.ma-svg text{font:500 13px var(--mono);fill:var(--w-fg2)}
.ma-svg text.ma-n{fill:var(--w-fg);font-weight:600}
.ma-crom{fill:none;stroke:var(--w-fg2);stroke-width:9;stroke-linecap:round;opacity:.45}
.ma-tacca{stroke:var(--w-fg);stroke-width:2}
.ma-tacca.ma-sel{stroke:var(--w-acc);stroke-width:4}
.ma-span{stroke:var(--w-fg2);stroke-width:1.5}
.ma-oss{fill:var(--w-acc)}
.ma-oss.ma-no{fill:var(--mis-l)}
.ma-griglia{stroke:var(--w-riga);stroke-width:1;stroke-dasharray:2 4}
.ma-chips{display:flex;flex-wrap:wrap;gap:6px}
.ma-esito{font-size:16px;line-height:1.45;margin:0}
.ma-esito b{color:var(--w-acc)}
`);

  M.widget('01-mappa', (el) => {
    const stato = { ordine: ['v', 'y', 'r', 'w', 'm'], scelto: 'v', seme: 1913 };
    const palco = h('div', { style: { padding: '12px 10px 6px' } });
    const chips = h('div', { class: 'w-seg', role: 'group', 'aria-label': 'Geni nell’ordine attuale: scegline uno da spostare' });
    const esito = h('p', { class: 'ma-esito', 'aria-live': 'polite' });
    // Il disegno prende la larghezza vera del riquadro: sul telefono i caratteri non rimpiccioliscono.
    let larga = 0;
    const larghezza = () => { const w = Math.floor(palco.clientWidth - 20); return w >= 260 ? Math.min(600, w) : 600; };
    const segui = (ridisegna) => { if (window.ResizeObserver) new ResizeObserver(() => { if (Math.abs(larghezza() - larga) >= 8) ridisegna(); }).observe(palco); };
    const let_ = M.letture([
      { id: 'scarto', etichetta: 'scarto medio' },
      { id: 'fuori', etichetta: 'coppie fuori misura' },
      { id: 'lung', etichetta: 'lunghezza della mappa' },
    ]);

    function disegna(pos) {
      larga = larghezza();
      const W = larga, stretto = W < 480; // sul telefono i geni si chiamano con la sola lettera
      const X0 = stretto ? 80 : 92, X1 = W - 16, RIGA = 19, YM = 62, Y0 = 122;
      const H = Y0 + COPPIE.length * RIGA + 34;
      const fine = Math.max(60, ...COPPIE.map(([a, b, , , o]) => Math.min(pos[a], pos[b]) + o), ...Object.values(pos));
      const X = (d) => X0 + (d / (fine * 1.03)) * (X1 - X0);
      const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, class: 'ma-svg', role: 'img' });
      // il cromosoma con i geni
      svg.append(s('text', { x: 0, y: YM + 4, class: 'ma-n', text: 'MAPPA' }));
      svg.append(s('line', { x1: X(0), x2: X(Math.max(...Object.values(pos))), y1: YM, y2: YM, class: 'ma-crom' }));
      stato.ordine.forEach((g, i) => {
        const x = X(pos[g]), alto = i % 2 === 0;
        svg.append(s('line', { x1: x, x2: x, y1: YM - (alto ? 22 : 12), y2: YM + (alto ? 12 : 22), class: 'ma-tacca' + (g === stato.scelto ? ' ma-sel' : '') }));
        const ancora = x > X1 - (stretto ? 22 : 40) ? 'end' : !stretto && x < X0 + 40 && i > 0 ? 'start' : 'middle';
        svg.append(s('text', { x, y: alto ? YM - 28 : YM + 38, 'text-anchor': ancora, class: 'ma-n', text: stretto ? g : GENI[g].nome }));
        svg.append(s('text', { x, y: alto ? YM - 44 : YM + 54, 'text-anchor': ancora, text: num(pos[g], 1) }));
      });
      // le nove coppie misurate: barra = ricombinanti osservati, linea = distanza sulla mappa
      svg.append(s('text', { x: 0, y: Y0 - 8, class: 'ma-n', text: 'INCROCI' }));
      COPPIE.forEach(([a, b, , , o], k) => {
        const y = Y0 + k * RIGA + 10;
        const sin = Math.min(pos[a], pos[b]), des = Math.max(pos[a], pos[b]);
        const fuori = Math.abs(des - sin - o) > 5;
        svg.append(s('text', { x: 0, y: y + 4, text: `${a}–${b}  ${num(o, 1)}` }));
        svg.append(s('rect', { x: X(sin), y: y - 4, width: Math.max(2, X(sin + o) - X(sin)), height: 8, rx: 2, class: 'ma-oss' + (fuori ? ' ma-no' : '') }));
        svg.append(s('line', { x1: X(sin), x2: X(des), y1: y + 7, y2: y + 7, class: 'ma-span' }));
        svg.append(s('line', { x1: X(des), x2: X(des), y1: y - 6, y2: y + 9, class: 'ma-span' }));
      });
      for (const g of stato.ordine) svg.append(s('line', { x1: X(pos[g]), x2: X(pos[g]), y1: Y0 - 2, y2: Y0 + COPPIE.length * RIGA + 4, class: 'ma-griglia' }));
      svg.append(s('text', { x: X1, y: H - 8, 'text-anchor': 'end', text: stretto ? 'ricombinanti su cento →' : 'unità di mappa: ricombinanti su cento →' }));
      svg.setAttribute('aria-label', `Mappa con i geni nell’ordine ${stato.ordine.map((g) => GENI[g].nome).join(', ')}. Sotto, per ogni coppia misurata, la percentuale di ricombinanti osservata a confronto con la distanza sulla mappa.`);
      palco.replaceChildren(svg);
    }

    function aggiorna() {
      const pos = posizioni(stato.ordine);
      let somma = 0, fuori = 0;
      for (const [a, b, , , o] of COPPIE) { const d = Math.abs(Math.abs(pos[a] - pos[b]) - o); somma += d; if (d > 5) fuori++; }
      let_.imposta('scarto', num(somma / COPPIE.length, 1));
      let_.imposta('fuori', `${fuori} su 9`);
      let_.imposta('lung', num(Math.max(...Object.values(pos)), 1));
      const avevaFuoco = chips.contains(document.activeElement);
      chips.replaceChildren(...stato.ordine.map((g) => h('button', { type: 'button', 'aria-pressed': String(g === stato.scelto), text: `${g} · ${GENI[g].nome}`, title: `${GENI[g].dove}; nell’articolo: ${GENI[g].lettera}`, on: { click: () => { stato.scelto = g; aggiorna(); } } })));
      if (avevaFuoco) chips.querySelector('[aria-pressed=true]')?.focus();
      const ok = stato.ordine.join('') === GIUSTO.join('') || stato.ordine.join('') === [...GIUSTO].reverse().join('');
      esito.innerHTML = ok
        ? 'È l’ordine di Sturtevant: <b>giallo, bianco, vermiglio, miniatura, rudimentale</b>, a 0, 1,0, 30,7, 33,7 e 57,6 unità. Restano fuori misura solo le due distanze più lunghe, e tutte e due per difetto: sono i doppi scambi.'
        : `Con quest’ordine ${fuori} coppie su 9 non tornano: la barra, cioè i ricombinanti contati, finisce lontano dal punto in cui la mappa mette il secondo gene. Nessun altro ordine fa meglio di quello giusto, che ha uno scarto medio di 4,0.`;
      disegna(pos);
    }

    function sposta(verso) {
      const i = stato.ordine.indexOf(stato.scelto), j = i + verso;
      if (j < 0 || j >= stato.ordine.length) return;
      [stato.ordine[i], stato.ordine[j]] = [stato.ordine[j], stato.ordine[i]];
      aggiorna();
    }
    function mescola() {
      const r = M.rng(++stato.seme);
      do {
        for (let i = stato.ordine.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [stato.ordine[i], stato.ordine[j]] = [stato.ordine[j], stato.ordine[i]]; }
      } while (stato.ordine.join('') === GIUSTO.join('') || stato.ordine.join('') === [...GIUSTO].reverse().join(''));
      aggiorna();
    }
    chips.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault();
      sposta(e.key === 'ArrowLeft' ? -1 : 1);
    });
    const mosse = h('div', { class: 'w-seg' },
      M.bottone('← Sposta a sinistra', () => sposta(-1), { pieno: true }),
      M.bottone('Sposta a destra →', () => sposta(1), { pieno: true }));
    const altro = h('div', { class: 'w-seg' },
      M.bottone('Mescola', mescola),
      M.bottone('Ordine del 1913', () => { stato.ordine = [...GIUSTO]; aggiorna(); }));

    el.append(
      M.due(
        h('div', {}, M.palco(palco), h('p', { class: 'w-dida', html: 'Ogni riga è una coppia di geni incrociata da Sturtevant. La barra parte dal primo gene ed è lunga quanto i ricombinanti contati, su cento moscerini. La linea sottile arriva dove la mappa mette il secondo gene. Se l’ordine è giusto, barra e linea finiscono insieme; in giallo le coppie in cui lo scarto supera cinque unità. La coppia miniatura–rudimentale non fu misurata.' })),
        M.pannello(h('div', { class: 'w-campo' }, h('span', { class: 'w-lab', text: 'Scegli un gene, poi spostalo' }), chips), mosse, altro, let_.el, esito,
          M.nota('Per vermiglio–rudimentale l’articolo stampa 109 ricombinanti su 405 (26,9%), ma i suoi stessi conteggi di dettaglio sommano a 458 (23,8%). Sturtevant corresse l’errore nel 1961. Qui resta il valore su cui costruì la mappa.'))
      )
    );
    aggiorna();
    segui(() => disegna(posizioni(stato.ordine)));
  });
})();
