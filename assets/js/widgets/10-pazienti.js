/* Sala X. Troppi geni, pochi pazienti: la distorsione della selezione fatta fuori dalla validazione incrociata
   (Ambroise e McLachlan 2002; Simon et al. 2003). Dati simulati di puro rumore: p geni normali standard
   indipendenti per n pazienti, divisi in due gruppi uguali senza alcuna differenza vera.
   Selezione: i k geni con il |t| di Welch più grande. Classificatore: centroide più vicino sui geni scelti,
   con ogni gene diviso per la sua deviazione standard combinata (una «LDA diagonale»).
   Tre stime dell'accuratezza: sugli stessi dati usati per tutto; validazione incrociata in 10 parti con
   la selezione fatta una volta sola su tutti i pazienti; validazione con la selezione rifatta a ogni turno. */
(function () {
  'use strict';
  const M = window.Moire;
  const { h, s, num } = M;

  M.stile('10-pazienti', `
.pz-esito{font-size:16px;line-height:1.45;margin:0}
.pz-esito b{color:var(--w-acc)}
`);

  // statistica t per ogni gene sugli indici di addestramento; X è in ordine gene-per-gene (X[g*n+i])
  function punteggi(X, n, p, y, idx) {
    const t = new Float64Array(p);
    let n0 = 0, n1 = 0;
    for (const i of idx) (y[i] ? n1++ : n0++);
    for (let g = 0; g < p; g++) {
      const o = g * n;
      let s0 = 0, s1 = 0, q0 = 0, q1 = 0;
      for (const i of idx) { const v = X[o + i]; if (y[i]) { s1 += v; q1 += v * v; } else { s0 += v; q0 += v * v; } }
      const m0 = s0 / n0, m1 = s1 / n1;
      const v0 = (q0 - n0 * m0 * m0) / (n0 - 1), v1 = (q1 - n1 * m1 * m1) / (n1 - 1);
      t[g] = (m1 - m0) / Math.sqrt(v0 / n0 + v1 / n1 || 1e-12);
    }
    return t;
  }
  function migliori(t, k) {
    const idx = Array.from(t.keys());
    idx.sort((a, b) => Math.abs(t[b]) - Math.abs(t[a]));
    return idx.slice(0, k);
  }
  // addestra sul sottoinsieme tr con i geni gs e restituisce gli errori su te
  function giusti(X, n, y, gs, tr, te) {
    const c0 = [], c1 = [], sd = [];
    for (const g of gs) {
      const o = g * n;
      let s0 = 0, s1 = 0, n0 = 0, n1 = 0;
      for (const i of tr) { if (y[i]) { s1 += X[o + i]; n1++; } else { s0 += X[o + i]; n0++; } }
      const m0 = s0 / n0, m1 = s1 / n1;
      let q = 0;
      for (const i of tr) { const d = X[o + i] - (y[i] ? m1 : m0); q += d * d; }
      c0.push(m0); c1.push(m1); sd.push(Math.sqrt(q / (tr.length - 2)) || 1);
    }
    let ok = 0;
    for (const i of te) {
      let d0 = 0, d1 = 0;
      gs.forEach((g, j) => { const v = X[g * n + i]; d0 += ((v - c0[j]) / sd[j]) ** 2; d1 += ((v - c1[j]) / sd[j]) ** 2; });
      if ((d1 < d0 ? 1 : 0) === y[i]) ok++;
    }
    return ok;
  }

  function prova(seme, n, p, k) {
    const r = M.rng(seme);
    const X = new Float32Array(n * p);
    for (let q = 0; q < X.length; q++) X[q] = M.normale(r);
    const y = Array.from({ length: n }, (_, i) => (i < n / 2 ? 0 : 1));
    const tutti = Array.from({ length: n }, (_, i) => i);
    // parti stratificate
    const mesc = (v) => { const o = v.slice(); for (let a = o.length - 1; a > 0; a--) { const b = Math.floor(r() * (a + 1)); [o[a], o[b]] = [o[b], o[a]]; } return o; };
    const parte = new Array(n);
    [mesc(tutti.filter((i) => !y[i])), mesc(tutti.filter((i) => y[i]))].forEach((gr) => gr.forEach((i, c) => { parte[i] = c % 10; }));
    const gsTutti = migliori(punteggi(X, n, p, y, tutti), k);
    const stessi = giusti(X, n, y, gsTutti, tutti, tutti) / n;
    let fuori = 0, dentro = 0;
    for (let f = 0; f < 10; f++) {
      const tr = tutti.filter((i) => parte[i] !== f), te = tutti.filter((i) => parte[i] === f);
      if (!te.length) continue;
      fuori += giusti(X, n, y, gsTutti, tr, te);
      dentro += giusti(X, n, y, migliori(punteggi(X, n, p, y, tr), k), tr, te);
    }
    return { stessi, fuori: fuori / n, dentro: dentro / n };
  }

  M.widget('10-pazienti', (el) => {
    const st = { seme: 2002, ris: [], lavoro: 0 };
    const cn = M.cursore({ etichetta: 'Pazienti (n)', min: 20, max: 100, passo: 2, valore: 40, su: () => ricomincia() });
    const cp = M.cursore({ etichetta: 'Geni candidati (p)', min: 100, max: 10000, passo: 100, valore: 5000, su: () => ricomincia() });
    const ck = M.cursore({ etichetta: 'Geni scelti (k)', min: 1, max: 50, passo: 1, valore: 10, su: () => ricomincia() });
    const letture = M.letture([
      { id: 'stessi', etichetta: 'sugli stessi dati' },
      { id: 'fuori', etichetta: 'validazione con selezione fuori' },
      { id: 'dentro', etichetta: 'validazione con selezione dentro' },
    ]);
    const esito = h('p', { class: 'pz-esito', 'aria-live': 'polite' });
    const COL = [['stessi', 'stessi dati'], ['fuori', 'selezione fuori'], ['dentro', 'selezione dentro']];
    const g = M.grafico({ w: 640, h: 340, m: { t: 18, r: 16, b: 44, l: 58 }, x: { dom: [0, 3], tacche: [0.5, 1.5, 2.5], fmt: (v) => COL[Math.floor(v)][1] }, y: { dom: [0, 1], etichetta: 'accuratezza', tacche: [0, 0.25, 0.5, 0.75, 1], fmt: (v) => `${num(v * 100)}%` }, titolo: 'Accuratezza stimata in tre modi su dati di puro rumore' });
    const caso = s('g'), punti = s('g'), medie = s('g');
    g.g.append(caso, punti, medie);
    caso.append(
      s('line', { x1: g.X(0), x2: g.X(3), y1: g.Y(0.5), y2: g.Y(0.5), stroke: 'var(--w-fg)', 'stroke-dasharray': '6 4', 'stroke-width': 1.5 }),
      s('text', { class: 'w-txt', x: g.X(3) - 4, y: g.Y(0.5) + 16, 'text-anchor': 'end', text: 'a caso: 50%' }));
    const bProva = M.bottone('Nuova estrazione', () => aggiungi(1), { pieno: true });
    const bVenti = M.bottone('Ripeti 20 volte', () => aggiungi(20));

    el.append(
      M.due(
        h('div', {},
          M.palco(g.svg),
          h('p', { class: 'w-dida', html: 'Ogni punto è un insieme di dati simulato; la barra orizzontale è la media. «Stessi dati»: il classificatore è provato sui pazienti con cui è stato costruito. «Selezione fuori»: validazione incrociata in 10 parti, ma i geni sono stati scelti prima, su tutti. «Selezione dentro»: anche la scelta dei geni è rifatta a ogni turno.' })),
        M.pannello(cn.el, cp.el, ck.el, bProva, bVenti, letture.el, esito)),
      M.nota('Dati simulati con un generatore a seme fisso: geni normali indipendenti, nessuna differenza tra i gruppi. Ogni clic su «Nuova estrazione» aggiunge un insieme di dati con un seme nuovo; spostare un cursore ricomincia da capo.'));

    function disegna() {
      punti.replaceChildren(); medie.replaceChildren();
      const N = st.ris.length;
      COL.forEach(([k], c) => {
        st.ris.forEach((r, j) => {
          const jit = ((j * 0.618) % 1 - 0.5) * 0.5;
          punti.append(s('circle', { cx: g.X(c + 0.5 + jit), cy: g.Y(r[k]), r: 5, fill: c === 2 ? 'var(--w-fg2)' : 'var(--w-acc)', opacity: 0.75 }));
        });
        if (N) {
          const m = st.ris.reduce((a, r) => a + r[k], 0) / N;
          medie.append(s('line', { x1: g.X(c + 0.18), x2: g.X(c + 0.82), y1: g.Y(m), y2: g.Y(m), stroke: 'var(--w-fg)', 'stroke-width': 3 }));
          letture.imposta(k, `${num(100 * m, 0)}%`);
        } else letture.imposta(k, '–');
      });
      if (!N) { esito.textContent = 'Calcolo in corso…'; return; }
      const mf = st.ris.reduce((a, r) => a + r.fuori, 0) / N, md = st.ris.reduce((a, r) => a + r.dentro, 0) / N;
      esito.innerHTML = `Su ${N === 1 ? 'un insieme di dati' : `${N} insiemi di dati`} senza alcuna differenza vera, la validazione con la selezione fatta prima promette in media il <b>${num(100 * mf, 0)}%</b> di diagnosi giuste; rifatta come si deve, il <b>${num(100 * md, 0)}%</b>.`;
      g.svg.setAttribute('aria-label', `Accuratezza media: sugli stessi dati ${num(100 * st.ris.reduce((a, r) => a + r.stessi, 0) / N, 0)}%, validata con selezione fuori ${num(100 * mf, 0)}%, validata con selezione dentro ${num(100 * md, 0)}%. Il caso darebbe il 50%.`);
    }
    // i calcoli si fanno uno per volta, lasciando respirare la pagina tra un insieme di dati e l'altro
    function aggiungi(quanti) {
      const lavoro = st.lavoro;
      let fatti = 0;
      const passo = () => {
        if (lavoro !== st.lavoro) return;
        st.seme++;
        st.ris.push(prova(st.seme, cn.valore, cp.valore, ck.valore));
        disegna();
        if (++fatti < quanti) setTimeout(passo, 0);
      };
      setTimeout(passo, 0);
    }
    let attesa = 0;
    function ricomincia() {
      st.lavoro++; st.ris = []; disegna();
      clearTimeout(attesa);
      attesa = setTimeout(() => aggiungi(5), 250);
    }
    disegna();
    aggiungi(5);
  });
})();
