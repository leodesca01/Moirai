/* Sala XVII. Il modello batte la media? Simulazione didattica, non dati reali. Ispirata al confronto di
   Ahlmann-Eltze, Huber e Anders (Nature Methods 2025) tra modelli profondi e basi lineari nel prevedere
   l'effetto di doppie perturbazioni geniche.
   Si simulano 30 perturbazioni singole su 40 geni: ciascuna sposta con probabilità 0,3 l'espressione di un gene
   (effetto normale, deviazione standard 1,2) e lascia gli altri quasi fermi (deviazione standard 0,1).
   L'effetto vero di una coppia (i, j) è a_i + a_j + γ·B(a_i ⊙ a_j): la somma degli effetti singoli più
   un'interazione che nasce solo dove entrambe le perturbazioni toccano lo stesso gene, mescolata da una matrice
   fissa B (normale, deviazione standard 2/√40). Ogni misura (singola o doppia) ha rumore normale con deviazione 0,3.
   Delle 435 coppie, 135 sono tenute da parte per la prova; il modello vede le prime n delle altre.
   Tre previsioni per una coppia mai vista: la media delle coppie viste; la somma degli effetti singoli misurati;
   un modello flessibile = somma + regressione ridge (40 × 40 coefficienti) dei residui sui prodotti a_i ⊙ a_j
   misurati, con penalità λ = 0,3 (debole) o 3 (forte). Errore = scarto quadratico medio sulle coppie di prova. */
(function () {
  'use strict';
  const M = window.Moire;
  const { h, s, num } = M;
  const P = 30, G = 40, SIG = 0.3, NPROVA = 135;
  const GRIGLIA = [10, 20, 30, 40, 50, 60, 80, 100, 120, 150, 200, 250, 300];

  M.stile('17-media', `.md-esito{font-size:16px;line-height:1.45;margin:0}.md-palchi{display:grid;gap:12px}`);

  function risolvi(A, B) {
    // A simmetrica definita positiva (n × n), B (n × m): restituisce A⁻¹B con Cholesky
    const n = A.length, L = A.map((r) => r.slice());
    for (let j = 0; j < n; j++) {
      let d = L[j][j];
      for (let k = 0; k < j; k++) d -= L[j][k] * L[j][k];
      d = Math.sqrt(Math.max(d, 1e-12)); L[j][j] = d;
      for (let i = j + 1; i < n; i++) { let t = L[i][j]; for (let k = 0; k < j; k++) t -= L[i][k] * L[j][k]; L[i][j] = t / d; }
    }
    const m = B[0].length, X = B.map((r) => r.slice());
    for (let c = 0; c < m; c++) {
      for (let i = 0; i < n; i++) { let t = X[i][c]; for (let k = 0; k < i; k++) t -= L[i][k] * X[k][c]; X[i][c] = t / L[i][i]; }
      for (let i = n - 1; i >= 0; i--) { let t = X[i][c]; for (let k = i + 1; k < n; k++) t -= L[k][i] * X[k][c]; X[i][c] = t / L[i][i]; }
    }
    return X;
  }

  function simula(seme, gam) {
    const r = M.rng(seme);
    const a = Array.from({ length: P }, () => Array.from({ length: G }, () => (r() < 0.3 ? 1.2 * M.normale(r) : 0.1 * M.normale(r))));
    const B = Array.from({ length: G }, () => Array.from({ length: G }, () => (2 * M.normale(r)) / Math.sqrt(G)));
    const aOss = a.map((v) => v.map((x) => x + SIG * M.normale(r)));
    const coppie = [];
    for (let i = 0; i < P; i++) for (let j = i + 1; j < P; j++) coppie.push([i, j]);
    for (let i = coppie.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [coppie[i], coppie[j]] = [coppie[j], coppie[i]]; }
    const dati = coppie.map(([i, j]) => {
      const prod = a[i].map((x, g) => x * a[j][g]);
      const y = a[i].map((x, g) => x + a[j][g] + gam * B[g].reduce((t, b, k) => t + b * prod[k], 0) + SIG * M.normale(r));
      const somma = aOss[i].map((x, g) => x + aOss[j][g]);
      const tratti = aOss[i].map((x, g) => x * aOss[j][g]);
      return { y, somma, tratti };
    });
    return { prova: dati.slice(dati.length - NPROVA), addestra: dati.slice(0, dati.length - NPROVA) };
  }

  function errori(sim, n, lam) {
    const tr = sim.addestra.slice(0, n);
    const mu = new Array(G).fill(0);
    for (const d of tr) d.y.forEach((v, g) => { mu[g] += v / n; });
    const A = Array.from({ length: G }, (_, p) => Array.from({ length: G }, (_, q) => tr.reduce((t, d) => t + d.tratti[p] * d.tratti[q], 0) + (p === q ? lam : 0)));
    const Bm = Array.from({ length: G }, (_, p) => Array.from({ length: G }, (_, g) => tr.reduce((t, d) => t + d.tratti[p] * (d.y[g] - d.somma[g]), 0)));
    const W = risolvi(A, Bm);
    let em = 0, es = 0, ef = 0;
    for (const d of sim.prova) {
      for (let g = 0; g < G; g++) {
        let pf = d.somma[g];
        for (let p = 0; p < G; p++) pf += d.tratti[p] * W[p][g];
        em += (d.y[g] - mu[g]) ** 2; es += (d.y[g] - d.somma[g]) ** 2; ef += (d.y[g] - pf) ** 2;
      }
    }
    const N = sim.prova.length * G;
    return [em / N, es / N, ef / N];
  }

  M.widget('17-media', (el) => {
    const stato = { n: 40, gam: 0.5, lam: 0.3, seme: 1 };
    const g = M.grafico({ w: 640, h: 300, x: { dom: [0, 300], tacche: [0, 50, 100, 150, 200, 250, 300], etichetta: 'coppie viste in addestramento' }, y: { dom: [0, 2], tacche: [0, 0.5, 1, 1.5, 2], etichetta: 'errore sulle coppie mai viste' }, titolo: 'Errore di previsione sulle coppie di prova per la media, la somma degli effetti singoli e il modello flessibile, al crescere delle coppie viste' });
    const strato = s('g');
    g.g.append(strato);
    const esito = h('p', { class: 'md-esito', 'aria-live': 'polite' });
    const let_ = M.letture([
      { id: 'm', etichetta: 'errore della media' },
      { id: 's', etichetta: 'errore della somma' },
      { id: 'f', etichetta: 'errore del modello flessibile' },
    ]);
    const nC = M.cursore({ etichetta: 'Coppie viste', min: 10, max: 300, passo: 10, valore: stato.n, su: (v) => { stato.n = v; aggiorna(); } });
    const gC = M.cursore({ etichetta: 'Forza delle interazioni vere', min: 0, max: 1, passo: 0.1, valore: stato.gam, formato: (v) => num(v, 1), su: (v) => { stato.gam = v; aggiorna(); } });
    const lS = M.scelta({ etichetta: 'Freno del modello flessibile', opzioni: [{ v: 0.3, t: 'debole' }, { v: 3, t: 'forte' }], valore: stato.lam, su: (v) => { stato.lam = v; aggiorna(); } });
    const nuova = M.bottone('Nuova estrazione', () => { stato.seme++; aggiorna(); });
    el.append(M.due(
      M.palco(h('div', { class: 'md-palchi' }, g.svg, esito)),
      M.pannello(nC.el, gC.el, lS.el, nuova, let_.el, M.nota('Simulazione: 30 perturbazioni, 40 geni, 435 coppie di cui 135 tenute da parte. Nessun dato reale.'))
    ));

    function aggiorna() {
      const sim = simula(stato.seme * 9973 + Math.round(stato.gam * 10), stato.gam);
      const curve = GRIGLIA.map((n) => [n, ...errori(sim, n, stato.lam)]);
      const [em, es, ef] = errori(sim, stato.n, stato.lam);
      const ymax = 2;
      const cl = (v) => Math.min(v, ymax);
      strato.replaceChildren();
      const stile = [['var(--w-fg2)', '5 4', 'media'], ['var(--mis-l)', '', 'somma'], ['var(--w-acc)', '', 'modello']];
      [1, 2, 3].forEach((c, i) => {
        const d = curve.map((p, j) => `${j ? 'L' : 'M'}${g.X(p[0]).toFixed(1)} ${g.Y(cl(p[c])).toFixed(1)}`).join('');
        strato.append(s('path', { d, fill: 'none', stroke: stile[i][0], 'stroke-width': 2.5, 'stroke-dasharray': stile[i][1] }));
        const ult = curve[curve.length - 1];
        strato.append(s('text', { class: 'w-txt', x: g.X(300) - 4, y: g.Y(cl(ult[c])) + (i === 2 ? 18 : -8), 'text-anchor': 'end', fill: stile[i][0], text: stile[i][2] }));
      });
      strato.append(s('line', { x1: g.X(stato.n), x2: g.X(stato.n), y1: g.Y(0), y2: g.Y(ymax), stroke: 'var(--w-riga)', 'stroke-width': 2 }));
      [[em, 0], [es, 1], [ef, 2]].forEach(([v, i]) => strato.append(s('circle', { cx: g.X(stato.n), cy: g.Y(cl(v)), r: 5, fill: stile[i][0] })));
      let_.imposta('m', num(em, 2));
      let_.imposta('s', num(es, 2));
      let_.imposta('f', num(ef, 2));
      const sorpasso = curve.find((p) => p[3] < p[2]);
      if (stato.gam === 0) esito.innerHTML = `Senza interazioni vere non c’è niente da imparare oltre la somma: il modello flessibile impara solo il rumore, e con ${stato.n} coppie sbaglia ${num(ef / es, 1)} volte quanto la somma.`;
      else if (ef < es) esito.innerHTML = `Con <b>${stato.n}</b> coppie il modello flessibile batte la somma (${num(ef, 2)} contro ${num(es, 2)}). Gli servono dati che di solito un esperimento non ha.`;
      else esito.innerHTML = `Con <b>${stato.n}</b> coppie la somma degli effetti singoli vince (${num(es, 2)} contro ${num(ef, 2)}).${sorpasso ? ` Il modello flessibile la supera solo da circa ${sorpasso[0]} coppie.` : ' In questa estrazione il modello flessibile non la supera mai.'}`;
    }
    aggiorna();
  });
})();
