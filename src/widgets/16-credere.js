/* Sala XVI. Quanto credere a un risultato significativo: la formula di Ioannidis (2005, PLoS Medicine 2: e124),
   PPV = ([1 − β]R + uβR) / (R + α − βR + u − uα + uβR), su una griglia di 1.000 ipotesi.
   R è il rapporto tra ipotesi vere e false, 1 − β la potenza, α la soglia, u la distorsione. Calcolo esatto;
   i punti della griglia sono i conteggi attesi arrotondati in modo che sommino a 1.000.
   Preimpostazioni: le prime tre dalla tabella 4 di Ioannidis (2005): sperimentazione grande (potenza 0,80,
   R = 1:1, u = 0,10), studio epidemiologico esplorativo ben dimensionato (0,80, 1:10, 0,30), ricerca esplorativa
   con migliaia di misure (0,20, 1:1.000, 0,20). La quarta riprende la lettura bayesiana della soglia degli studi
   di associazione della sala XII: una variante vera ogni centomila, potenza 0,5, α = 5 × 10⁻⁸, nessuna distorsione. */
(function () {
  'use strict';
  const M = window.Moire;
  const { h, s, num } = M;

  M.stile('16-credere', `
.cr-pal{display:grid;gap:8px}
.cr-leg{display:flex;flex-wrap:wrap;gap:6px 16px;font:500 13px/1.3 var(--mono);color:var(--w-fg2);margin:0 0 10px;padding:0;list-style:none}
.cr-leg li{display:flex;align-items:center;gap:6px}
.cr-leg i{display:inline-block;width:12px;height:12px;border-radius:50%}
.cr-esito{font-size:16px;line-height:1.45;margin:0}
.cr-esito b{color:var(--w-acc)}
`);

  const COL = { vp: 'var(--w-acc)', fp: 'var(--mis-l)', fn: 'var(--w-fg)', vn: 'var(--w-riga)' };
  const PRE = [
    { v: 'fase3', t: 'Sperimentazione grande', R: 1, pot: 0.8, a: 0.05, u: 0.1 },
    { v: 'epi', t: 'Epidemiologia esplorativa', R: 0.1, pot: 0.8, a: 0.05, u: 0.3 },
    { v: 'omica', t: 'Migliaia di biomarcatori', R: 0.001, pot: 0.2, a: 0.05, u: 0.2 },
    { v: 'gwas', t: 'Associazione genome-wide', R: 1e-5, pot: 0.5, a: 5e-8, u: 0 },
  ];
  const ALFA = [{ v: 0.05, t: '0,05' }, { v: 0.005, t: '0,005' }, { v: 5e-8, t: '5 × 10⁻⁸' }];
  // R su scala logaritmica: cursore da −5 a log10(4)
  const fmtR = (lr) => {
    const R = 10 ** lr;
    if (R >= 1) return `${num(R, R < 10 ? 1 : 0)} : 1`;
    const inv = 1 / R;
    return `1 : ${num(inv, inv < 10 ? 1 : 0)}`;
  };

  M.widget('16-credere', (el) => {
    const pre = M.scelta({ etichetta: 'Situazioni tipiche', opzioni: PRE.map((p) => ({ v: p.v, t: p.t })), valore: 'fase3', su: (v) => imposta(PRE.find((p) => p.v === v)) });
    const cR = M.cursore({ etichetta: 'Ipotesi vere : false (R)', min: -5, max: 0.6, passo: 0.05, valore: 0, formato: fmtR, su: () => { pre.valore = null; aggiorna(); } });
    const cP = M.cursore({ etichetta: 'Potenza (1 − β)', min: 0.05, max: 0.99, passo: 0.01, valore: 0.8, formato: (v) => num(v, 2), su: () => { pre.valore = null; aggiorna(); } });
    const cA = M.scelta({ etichetta: 'Soglia α', opzioni: ALFA, valore: 0.05, su: () => { pre.valore = null; aggiorna(); } });
    const cU = M.cursore({ etichetta: 'Distorsione u', min: 0, max: 0.8, passo: 0.01, valore: 0.1, formato: (v) => num(v, 2), su: () => { pre.valore = null; aggiorna(); } });

    // griglia 40 × 25
    const C = 40, Rg = 25, P = 15, W = C * P + 8, H = Rg * P + 8;
    const griglia = s('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'Griglia di mille ipotesi' });
    const punti = [];
    for (let i = 0; i < C * Rg; i++) {
      const c = s('circle', { cx: 4 + P / 2 + (i % C) * P, cy: 4 + P / 2 + Math.floor(i / C) * P, r: 5.4 });
      punti.push(c); griglia.append(c);
    }
    const legenda = h('ul', { class: 'cr-leg' },
      ...[['vp', 'vere e trovate'], ['fp', 'false ma «significative»'], ['fn', 'vere ma mancate'], ['vn', 'false e respinte']].map(([k, t]) => h('li', {}, h('i', { style: { background: COL[k] } }), t)));

    // PPV in funzione di R, scala logaritmica
    const g = M.grafico({ w: 640, h: 250, m: { t: 18, r: 18, b: 50, l: 62 }, x: { dom: [1e-5, 4], log: true, etichetta: 'R, ipotesi vere per ogni falsa', fmt: (v) => (v >= 1 ? num(v) : `10${String(Math.round(Math.log10(v))).replace('-', '⁻').replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d])}`) }, y: { dom: [0, 1], etichetta: 'valore predittivo positivo', tacche: [0, 0.25, 0.5, 0.75, 1], fmt: (v) => num(v, v % 1 ? 2 : 0) }, titolo: 'Valore predittivo positivo in funzione di R' });
    const curva = g.linea([], { stroke: 'var(--w-acc)', 'stroke-width': 3 });
    const curva0 = g.linea([], { stroke: 'var(--w-fg2)', 'stroke-width': 1.5, 'stroke-dasharray': '6 4' });
    const pallino = s('circle', { r: 7, fill: 'var(--w-acc)', stroke: 'var(--w-bg)', 'stroke-width': 2 });
    g.g.append(pallino);

    const letture = M.letture([
      { id: 'ppv', etichetta: 'probabilità che un risultato significativo sia vero' },
      { id: 'vp', etichetta: 'veri positivi su 1.000 ipotesi' },
      { id: 'fp', etichetta: 'falsi positivi su 1.000 ipotesi' },
    ]);
    const esito = h('p', { class: 'cr-esito', 'aria-live': 'polite' });

    el.append(
      M.due(
        h('div', { class: 'cr-pal' }, M.palco(griglia, legenda, g.svg),
          h('p', { class: 'w-dida', html: 'In alto: mille ipotesi, una per punto, colorate secondo l’esito atteso. In basso: il valore predittivo positivo al variare di R, con la potenza, la soglia e la distorsione scelte; il tratteggio è la stessa curva senza distorsione.' })),
        M.pannello(pre.el, cR.el, cP.el, cA.el, cU.el, letture.el, esito)),
      M.nota('Calcolo esatto con la formula di Ioannidis (2005). Le preimpostazioni riprendono la sua tabella 4 e la soglia degli studi di associazione; i conteggi della griglia sono attesi, non estratti.'));

    function ppv(R, pot, a, u) {
      const b = 1 - pot;
      return (pot * R + u * b * R) / (R + a - b * R + u - u * a + u * b * R);
    }
    // conteggi attesi su 1.000, arrotondati con il metodo dei resti più grandi
    function conteggi(R, pot, a, u) {
      const vere = (1000 * R) / (1 + R), false_ = 1000 - vere;
      const pv = pot + u * (1 - pot), pf = a + u * (1 - a);
      const x = { vp: vere * pv, fn: vere * (1 - pv), fp: false_ * pf, vn: false_ * (1 - pf) };
      const k = Object.keys(x), int = {};
      let somma = 0;
      for (const c of k) { int[c] = Math.floor(x[c]); somma += int[c]; }
      k.sort((p, q) => (x[q] - int[q]) - (x[p] - int[p]));
      for (let i = 0; somma < 1000; i++, somma++) int[k[i % 4]]++;
      return { esatti: x, int };
    }
    function imposta(p) {
      if (!p) return;
      cR.valore = Math.log10(p.R); cP.valore = p.pot; cA.valore = p.a; cU.valore = p.u;
      aggiorna();
    }
    const sciF = (x) => (x >= 0.01 || x === 0 ? num(x, x < 10 ? (x < 1 ? 2 : 1) : 0) : M.sci(x));
    function aggiorna() {
      const R = 10 ** cR.valore, pot = cP.valore, a = cA.valore, u = cU.valore;
      const v = ppv(R, pot, a, u);
      const { esatti, int } = conteggi(R, pot, a, u);
      const ordine = [].concat(Array(int.vp).fill('vp'), Array(int.fn).fill('fn'), Array(int.fp).fill('fp'), Array(int.vn).fill('vn'));
      ordine.forEach((k, i) => { punti[i].setAttribute('fill', COL[k]); punti[i].setAttribute('opacity', k === 'vn' ? 0.55 : 1); });
      griglia.setAttribute('aria-label', `Mille ipotesi: ${int.vp} vere e trovate, ${int.fp} false ma significative, ${int.fn} vere ma mancate, ${int.vn} false e respinte.`);
      const pts = [], pts0 = [];
      for (let e = -5; e <= 0.6021; e += 0.05) { const r = 10 ** e; pts.push([r, ppv(r, pot, a, u)]); pts0.push([r, ppv(r, pot, a, 0)]); }
      const d = (p) => p.map((q, i) => `${i ? 'L' : 'M'}${g.X(q[0]).toFixed(1)} ${g.Y(q[1]).toFixed(1)}`).join('');
      curva.setAttribute('d', d(pts)); curva0.setAttribute('d', u > 0 ? d(pts0) : '');
      pallino.setAttribute('cx', g.X(R)); pallino.setAttribute('cy', g.Y(v));
      g.svg.setAttribute('aria-label', `Valore predittivo positivo in funzione di R: con R = ${fmtR(cR.valore)} vale ${num(v, 3)}.`);
      letture.imposta('ppv', `${num(100 * v, v > 0.995 || v < 0.005 ? 2 : 1)}%`);
      letture.imposta('vp', sciF(esatti.vp));
      letture.imposta('fp', sciF(esatti.fp));
      const quanti = v >= 0.5 ? `più di metà dei risultati significativi è vera` : `il ${num(100 * (1 - v), v < 0.01 ? 1 : 0)}% dei risultati significativi è falso`;
      let extra = '';
      if (a < 1e-6 && u > 0) extra = ' La soglia severa non protegge dalla distorsione: con u > 0 i falsi positivi crescono come u·(1 − α).';
      else if (a < 1e-6) extra = ' Con una soglia così severa e nessuna distorsione i falsi positivi quasi scompaiono; prova ad alzare u di un centesimo.';
      else if (R < 0.01) extra = ' Quando le ipotesi vere sono rare, quasi tutti i positivi vengono dal caso o dalla distorsione.';
      esito.innerHTML = `Il valore predittivo positivo è <b>${num(100 * v, v < 0.01 ? 2 : 1)}%</b>: ${quanti}.${extra}`;
    }
    aggiorna();
  });
})();
