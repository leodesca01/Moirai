/* Sala XVII. Che cosa mancava fino al 2022. I cromosomi umani in scala, nella referenza GRCh38 e in T2T-CHM13.
   Dati reali:
   - lunghezze e basi note (escluse le N) dei cromosomi di GRCh38.p14 e di T2T-CHM13v2.0: NCBI, file
     GCF_000001405.40_GRCh38.p14_assembly_stats.txt e GCF_009914755.1_T2T-CHM13v2.0_assembly_stats.txt,
     righe «Primary Assembly … assembled-molecule», total-length e ungapped-length (consultati il 17 dicembre 2026);
   - posizione e tipo dei buchi di GRCh38: tabella «gap» del browser UCSC per hg38 (short_arm, heterochromatin,
     telomere, contig, scaffold); qui si disegnano quelli di almeno 200 kb, gli altri sono contati;
   - centromeri modellati di GRCh38: tabella «centromeres» di UCSC per hg38 (estremi dei tratti).
   Il cromosoma Y di CHM13v2.0 viene da un’altra persona, HG002 (Rhie et al. 2023): la linea cellulare CHM13 è XX. */
(function () {
  'use strict';
  const M = window.Moire;
  const { h, s, num } = M;
  // [nome, GRCh38 totale, GRCh38 basi note, CHM13, buchi ≥ 200 kb [inizio, fine (Mb), tipo], centromero modellato [inizio, fine], numero di buchi]
  const C = [
  ['1', 248956422, 230481121, 248387328, [[125.18,143.18,'e']], [122.03,124.93], 25],
  ['2', 242193529, 240548241, 242696752, [[89.33,89.53,'g'],[90.40,91.40,'e'],[94.29,94.50,'g']], [92.19,94.09], 11],
  ['3', 198295559, 198100144, 201105948, [], [90.77,93.66], 19],
  ['4', 190214555, 189752667, 193574945, [], [49.71,51.74], 15],
  ['5', 181538259, 181265378, 182045439, [], [46.49,50.06], 32],
  ['6', 170805979, 170078524, 172126628, [[59.83,60.23,'g']], [58.55,59.83], 14],
  ['7', 159345973, 158970135, 160567428, [], [58.17,61.53], 12],
  ['8', 145138636, 144768136, 146259331, [], [44.03,45.88], 9],
  ['9', 138394717, 121790553, 150617247, [[45.52,60.52,'e'],[66.39,66.59,'g'],[67.92,68.22,'g']], [43.39,45.52], 43],
  ['10', 133797422, 133263006, 134758134, [], [39.69,41.59], 33],
  ['11', 135086622, 134533742, 135127769, [[50.87,51.08,'e']], [51.08,54.43], 11],
  ['12', 133275309, 133137821, 133324548, [], [34.77,37.19], 17],
  ['13', 114364328, 97983128, 113566686, [[0.01,16.00,'b']], [16.00,18.05], 22],
  ['14', 107043718, 90568149, 101161492, [[0.01,16.00,'b']], [16.00,18.17], 27],
  ['15', 101991189, 84641328, 99753195, [[0.01,17.00,'b']], [17.08,19.73], 15],
  ['16', 90338345, 81805944, 96330374, [[38.28,46.28,'e']], [36.31,38.27], 18],
  ['17', 83257441, 82920216, 84276897, [], [22.81,26.62], 32],
  ['18', 80373285, 80089650, 80542538, [], [15.46,20.86], 20],
  ['19', 58617616, 58440758, 61707364, [], [24.50,27.19], 10],
  ['20', 64444167, 63944268, 66210255, [], [26.44,30.04], 56],
  ['21', 46709983, 40088623, 45090682, [[0.01,5.01,'b']], [10.86,12.92], 44],
  ['22', 50818468, 39159782, 51324926, [[0.01,10.51,'b']], [12.95,15.05], 45],
  ['X', 156040895, 154893034, 154259566, [], [58.61,62.41], 17],
  ['Y', 57227415, 26415048, 62460029, [[26.67,56.67,'e']], [10.32,10.54], 56],
  ];
  const TIPI = { b: 'braccio corto', e: 'eterocromatina', g: 'giunture tra contig', t: 'telomero' };
  const COL = { b: 'var(--mol-l)', e: 'var(--mis-l)', g: 'var(--nG)', t: 'var(--nG)' };

  M.stile('17-mancava', `
.mc-riga{cursor:pointer;outline:none}
.mc-riga:focus-visible .mc-fondo,.mc-riga.att .mc-fondo{fill:var(--w-riga);opacity:.55}
.mc-esito{font-size:16px;line-height:1.45;margin:8px 0 0}
.mc-leg{display:flex;flex-wrap:wrap;gap:6px 16px;font-size:13px;margin:8px 0 0;color:var(--w-fg2)}
.mc-leg i{display:inline-block;width:18px;height:9px;margin-right:6px;vertical-align:middle;border-radius:2px}
`);

  M.widget('17-mancava', (el) => {
    const W = 640, L = 46, R = 16, RIGA = 24, T = 14;
    const H = T + C.length * RIGA + 30;
    const MAXMB = 250;
    const X = (mb) => L + (mb / MAXMB) * (W - L - R);
    const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'I 24 cromosomi umani in scala: per ciascuno una barra per GRCh38, con i buchi colorati, e sotto una barra per T2T-CHM13, completa' });
    M.zoom(svg, W);
    const asse = s('g', { class: 'w-asse' });
    for (const v of [0, 50, 100, 150, 200, 250]) {
      asse.append(s('line', { x1: X(v), x2: X(v), y1: T - 4, y2: H - 26, 'stroke-dasharray': '2 4' }));
      asse.append(s('text', { x: X(v), y: H - 10, 'text-anchor': v === 250 ? 'end' : 'middle', text: v ? `${v} Mb` : '0' }));
    }
    svg.append(asse);
    const righe = [];
    const esito = h('p', { class: 'mc-esito', 'aria-live': 'polite' });
    const let_ = M.letture([
      { id: 'nome', etichetta: 'cromosoma' },
      { id: 'g38', etichetta: 'GRCh38: basi lette (milioni)' },
      { id: 'cen', etichetta: 'di cui centromero modellato' },
      { id: 't2t', etichetta: 'T2T-CHM13 (milioni di basi)' },
      { id: 'diff', etichetta: 'differenza, senza i modelli' },
    ]);

    C.forEach((c, i) => {
      const [nome, tot, note, t2t, buchi, cen] = c;
      const y = T + i * RIGA;
      const gr = s('g', { class: 'mc-riga', tabindex: 0, role: 'button', 'aria-label': `Cromosoma ${nome}` });
      gr.append(s('rect', { class: 'mc-fondo', x: 0, y: y - 2, width: W, height: RIGA, fill: 'transparent' }));
      gr.append(s('text', { class: 'w-txt', x: L - 10, y: y + 13, 'text-anchor': 'end', fill: 'var(--w-fg)', text: nome }));
      // GRCh38: barra delle basi, poi i buchi e il centromero modellato sopra
      gr.append(s('rect', { x: X(0), y, width: X(tot / 1e6) - X(0), height: 8, fill: 'var(--w-fg2)', opacity: 0.55, rx: 2 }));
      gr.append(s('rect', { x: X(cen[0]), y, width: Math.max(1.5, X(cen[1]) - X(cen[0])), height: 8, fill: 'var(--w-bg)', stroke: 'var(--w-fg)', 'stroke-width': 1, 'stroke-dasharray': '2 1.5' }));
      for (const [a, b, t] of buchi) gr.append(s('rect', { x: X(a), y, width: Math.max(1.5, X(b) - X(a)), height: 8, fill: COL[t] }));
      // T2T-CHM13: una barra continua
      gr.append(s('rect', { x: X(0), y: y + 10, width: X(t2t / 1e6) - X(0), height: 8, fill: 'var(--w-acc)', opacity: 0.9, rx: 2 }));
      const scegli = () => mostra(i);
      gr.addEventListener('mouseenter', scegli);
      gr.addEventListener('focus', scegli);
      gr.addEventListener('click', scegli);
      svg.append(gr);
      righe.push(gr);
    });

    const leg = h('div', { class: 'mc-leg' },
      h('span', {}, h('i', { style: { background: 'var(--w-fg2)', opacity: 0.55 } }), 'GRCh38, sequenza'),
      h('span', {}, h('i', { style: { background: 'var(--w-bg)', border: '1px dashed var(--w-fg)' } }), 'centromero modellato'),
      h('span', {}, h('i', { style: { background: COL.b } }), 'buco: braccio corto'),
      h('span', {}, h('i', { style: { background: COL.e } }), 'buco: eterocromatina'),
      h('span', {}, h('i', { style: { background: COL.g } }), 'altri buchi'),
      h('span', {}, h('i', { style: { background: 'var(--w-acc)', opacity: 0.9 } }), 'T2T-CHM13'),
    );
    const tutti = M.bottone('Tutto il genoma', () => mostra(-1));
    el.append(M.due(
      M.palco(svg, leg, esito),
      M.pannello(let_.el, tutti, M.nota('Passa sopra un cromosoma, o raggiungilo con il tasto Tab, per leggerne i numeri. Le basi lette non contano le N, i segnaposto dei buchi.'))
    ));

    function mostra(i) {
      righe.forEach((r, j) => r.classList.toggle('att', j === i));
      const sel = i < 0 ? C : [C[i]];
      const somma = (f) => sel.reduce((a, c) => a + f(c), 0);
      const note = somma((c) => c[2]), cen = somma((c) => (c[5][1] - c[5][0]) * 1e6), t2t = somma((c) => c[3]), nb = somma((c) => c[6]);
      const buchi = somma((c) => c[1] - c[2]);
      const diff = t2t - (note - cen);
      let_.imposta('nome', i < 0 ? 'tutti e 24' : C[i][0]);
      let_.imposta('g38', num(note / 1e6, 1));
      let_.imposta('cen', num(cen / 1e6, 1));
      let_.imposta('t2t', num(t2t / 1e6, 1));
      let_.imposta('diff', `${diff >= 0 ? '+' : '−'}${num(Math.abs(diff) / 1e6, 1)}`);
      if (i < 0) esito.innerHTML = `In GRCh38 restano ${num(nb)} buchi per ${num(buchi / 1e6)} milioni di basi segnate con N, e ${num(cen / 1e6)} milioni di basi di centromeri ricostruiti da un modello. T2T-CHM13 non ha buchi.`;
      else {
        const tipi = [...new Set(C[i][4].map((b) => TIPI[b[2]]))];
        const qui = tipi.length ? `i buchi maggiori: ${tipi.join(', ')}` : 'nessun buco supera i 200.000 basi';
        const extra = C[i][0] === 'Y' ? ' Il cromosoma Y di T2T viene da un’altra persona, HG002, perché le cellule CHM13 non hanno Y.' : (C[i][0] === 'X' ? ' Qui T2T è un po’ più corto della lunghezza totale di GRCh38: le due referenze vengono da persone diverse, e la lunghezza dei tratti ripetuti cambia da persona a persona.' : '');
        esito.innerHTML = `Cromosoma <b>${C[i][0]}</b>: in GRCh38 ${num(C[i][6])} buchi; ${qui}.${extra}`;
      }
    }
    mostra(-1);
  });
})();
