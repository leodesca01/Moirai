// @richiede stat
/* Sala X. Ventimila test: confronti multipli su dati simulati.
   Simulazione: m geni, due gruppi di n campioni, misure normali con varianza 1. I primi π₁·m geni hanno
   una differenza di medie pari a d deviazioni standard, gli altri nessuna. Per ogni gene si estraggono
   la differenza delle medie, N(δ, 2/n), e la varianza combinata, σ²·χ²(2n−2)/(2n−2), e si calcola
   il test t di Student a due code. Tre soglie sugli stessi valori p: α senza correzione, Bonferroni α/m,
   Benjamini e Hochberg (1995) con livello q = α. Il generatore parte da un seme fisso. */
(function () {
  'use strict';
  const M = window.Moire;
  const { h, s, num } = M;

  M.stile('10-ventimila', `
.vt-tab{width:100%;border-collapse:collapse;font:500 13px/1.3 var(--mono);color:var(--w-fg);margin:2px 0 4px}
.vt-tab th,.vt-tab td{padding:5px 6px;border-bottom:1px solid var(--w-riga);text-align:right;font-variant-numeric:tabular-nums}
.vt-tab th:first-child,.vt-tab td:first-child{text-align:left}
.vt-tab th{color:var(--w-fg2);font-weight:500}
.vt-tab tr.sel td{color:var(--w-acc)}
.vt-tab caption{caption-side:top;text-align:left;color:var(--w-fg2);font-size:12px;padding-bottom:4px}
.vt-esito{font-size:16px;line-height:1.45;margin:0}
.vt-esito b{color:var(--w-acc)}
.vt-pal{display:grid;gap:6px}
`);

  M.widget('10-ventimila', (el) => {
    const st = { seme: 20000, p: null, vero: null, m: 0 };
    const cm = M.cursore({ etichetta: 'Geni (m)', min: 1000, max: 20000, passo: 1000, valore: 10000, su: () => pianifica(true) });
    const cf = M.cursore({ etichetta: 'Geni con effetto vero', min: 0, max: 50, passo: 1, valore: 10, formato: (v) => `${v}%`, su: () => pianifica(true) });
    const cd = M.cursore({ etichetta: 'Effetto d, in deviazioni standard', min: 0.2, max: 3, passo: 0.1, valore: 1.5, formato: (v) => num(v, 1), su: () => pianifica(true) });
    const cn = M.cursore({ etichetta: 'Campioni per gruppo (n)', min: 2, max: 20, passo: 1, valore: 8, su: () => pianifica(true) });
    const ca = M.cursore({ etichetta: 'Livello: α oppure q', min: 0.01, max: 0.2, passo: 0.01, valore: 0.05, formato: (v) => num(v, 2), su: () => pianifica(false) });
    const sc = M.scelta({ etichetta: 'Soglia in evidenza', valore: 'bh', opzioni: [{ v: 'nulla', t: 'Nessuna correzione' }, { v: 'bonf', t: 'Bonferroni' }, { v: 'bh', t: 'Benjamini–Hochberg' }], su: () => pianifica(false) });

    // istogramma dei valori p
    const CL = 20;
    const g1 = M.grafico({ w: 640, h: 260, m: { t: 18, r: 16, b: 52, l: 68 }, x: { dom: [0, 1], etichetta: 'valore p', tacche: [0, 0.2, 0.4, 0.6, 0.8, 1], fmt: (v) => num(v, v % 1 ? 1 : 0) }, y: { dom: [0, 1], etichetta: 'geni' }, titolo: 'Istogramma dei valori p' });
    const barre = s('g'), fondo = s('g');
    g1.g.append(barre, fondo);
    // valori p ordinati, in scala logaritmica su entrambi gli assi
    const g2 = M.grafico({ w: 640, h: 310, m: { t: 18, r: 16, b: 52, l: 68 }, x: { dom: [1, 20000], log: true, etichetta: 'posizione i nella classifica dei valori p', fmt: (v) => num(v) }, y: { dom: [1e-10, 1], log: true, etichetta: 'valore p', tacche: [1e-10, 1e-8, 1e-6, 1e-4, 1e-2, 1], fmt: (v) => (v === 1 ? '1' : `10${String(Math.round(Math.log10(v))).replace('-', '⁻').replace(/\d/g, (c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c])}`) }, titolo: 'Valori p ordinati con le tre soglie' });
    const linee = s('g'), punti = s('g');
    g2.g.append(punti, linee);

    const tab = h('table', { class: 'vt-tab' });
    const letture = M.letture([
      { id: 'r', etichetta: 'scoperte' },
      { id: 'fdp', etichetta: 'quota di false tra le scoperte' },
      { id: 'pot', etichetta: 'effetti veri trovati' },
    ]);
    const esito = h('p', { class: 'vt-esito', 'aria-live': 'polite' });

    el.append(
      M.due(
        h('div', { class: 'vt-pal' },
          M.palco(g1.svg, g2.svg),
          h('p', { class: 'w-dida', html: 'In alto: grigio i geni senza effetto, in colore quelli con un effetto vero; il tratteggio è il livello atteso del fondo piatto. In basso: ogni punto è un gene, nella sua posizione in classifica. Linea orizzontale chiara: α senza correzione; tratteggiata: Bonferroni, α/m; obliqua in colore: la retta i·q/m di Benjamini e Hochberg.' })),
        M.pannello(cm.el, cf.el, cd.el, cn.el, ca.el, sc.el,
          M.bottone('Nuova estrazione', () => { st.seme++; pianifica(true); }),
          letture.el, tab, esito)),
      M.nota('Dati simulati con un generatore a seme fisso: misure normali di varianza 1, test t di Student a due code su ogni gene. «Nuova estrazione» cambia il seme.'));

    function simula() {
      const m = cm.valore, n = cn.valore, d = cd.valore, m1 = Math.round((cf.valore / 100) * m), gl = 2 * n - 2;
      const r = M.rng(st.seme * 7 + 1);
      const p = new Float64Array(m), vero = new Uint8Array(m), sd = Math.sqrt(2 / n);
      for (let i = 0; i < m; i++) {
        const delta = i < m1 ? d : 0;
        const diff = delta + sd * M.normale(r);
        const s2 = (M.stat.gammaCasuale(r, gl / 2, 2)) / gl;
        const t = diff / Math.sqrt((s2 * 2) / n);
        p[i] = Math.min(1, Math.max(1e-300, M.stat.p2T(Math.abs(t), gl)));
        vero[i] = i < m1 ? 1 : 0;
      }
      st.p = p; st.vero = vero; st.m = m; st.m1 = m1;
      st.ord = Array.from(p.keys()).sort((a, b) => p[a] - p[b]);
    }

    function soglie(a) {
      const { p, ord, m } = st;
      let k = 0;
      for (let i = 0; i < m; i++) if (p[ord[i]] <= (a * (i + 1)) / m) k = i + 1;
      return { nulla: a, bonf: a / m, bh: k ? (a * k) / m : -1 };
    }
    function conta(t) {
      let R = 0, V = 0;
      const { p, vero, m } = st;
      for (let i = 0; i < m; i++) if (p[i] <= t) { R++; if (!vero[i]) V++; }
      return { R, V, T: R - V };
    }

    function disegna() {
      const a = ca.valore, m = st.m, m1 = st.m1, m0 = m - m1;
      // istogramma
      const c0 = new Array(CL).fill(0), c1 = new Array(CL).fill(0);
      for (let i = 0; i < m; i++) { const k = Math.min(CL - 1, Math.floor(st.p[i] * CL)); (st.vero[i] ? c1 : c0)[k]++; }
      const ymax = Math.max(...c0.map((v, i) => v + c1[i])) * 1.08 || 1;
      const Yc = (v) => g1.h - g1.m.b - ((g1.h - g1.m.t - g1.m.b) * v) / ymax;
      barre.replaceChildren();
      const lb = (g1.X(1) - g1.X(0)) / CL;
      for (let k = 0; k < CL; k++) {
        const x = g1.X(k / CL) + 1;
        barre.append(s('rect', { x, y: Yc(c0[k]), width: lb - 2, height: Yc(0) - Yc(c0[k]), fill: 'var(--w-fg2)', opacity: 0.6 }));
        if (c1[k]) barre.append(s('rect', { x, y: Yc(c0[k] + c1[k]), width: lb - 2, height: Yc(c0[k]) - Yc(c0[k] + c1[k]), fill: 'var(--w-acc)' }));
      }
      fondo.replaceChildren(s('line', { x1: g1.X(0), x2: g1.X(1), y1: Yc(m0 / CL), y2: Yc(m0 / CL), stroke: 'var(--w-fg)', 'stroke-dasharray': '5 4', 'stroke-width': 1.5 }));
      // l'asse y dell'istogramma: tacche ricalcolate
      g1.assi.querySelectorAll('text').forEach((t) => { if (t.getAttribute('text-anchor') === 'end' && +t.getAttribute('x') < g1.m.l) t.remove(); });
      g1.assi.querySelectorAll('line[stroke-dasharray]').forEach((l) => l.remove());
      for (const v of M.tacche(0, ymax, 4)) {
        if (v > ymax) continue;
        g1.assi.append(s('line', { x1: g1.m.l, x2: g1.w - g1.m.r, y1: Yc(v), y2: Yc(v), 'stroke-dasharray': '2 4' }));
        g1.assi.append(s('text', { x: g1.m.l - 8, y: Yc(v) + 4, 'text-anchor': 'end', text: num(v) }));
      }
      g1.svg.setAttribute('aria-label', `Istogramma dei valori p di ${num(m)} geni: ${num(m1)} con effetto vero, concentrati vicino a zero, e ${num(m0)} senza effetto, distribuiti in modo uniforme.`);

      // valori p ordinati: tutti i primi 400, poi un campione regolare in scala logaritmica
      const X2 = (i) => g2.X(Math.max(1, i)), Y2 = (v) => g2.Y(Math.max(1e-10, v));
      let d0 = '', d1 = '';
      let ultimo = -1;
      for (let i = 0; i < m; i++) {
        const x = X2(i + 1);
        if (i >= 400 && x - ultimo < 0.6) continue;
        ultimo = x;
        const j = st.ord[i], seg = `M${x.toFixed(1)} ${Y2(st.p[j]).toFixed(1)}h0`;
        if (st.vero[j]) d1 += seg; else d0 += seg;
      }
      punti.replaceChildren(
        s('path', { d: d0, stroke: 'var(--w-fg2)', 'stroke-width': 4, 'stroke-linecap': 'round', fill: 'none', opacity: 0.7 }),
        s('path', { d: d1, stroke: 'var(--w-acc)', 'stroke-width': 4, 'stroke-linecap': 'round', fill: 'none' }));
      const xa = g2.X(1), xb = g2.X(20000), xm = g2.X(m);
      linee.replaceChildren(
        s('line', { x1: xa, x2: xb, y1: Y2(a), y2: Y2(a), stroke: 'var(--w-fg)', 'stroke-width': 1.5, opacity: 0.8 }),
        s('line', { x1: xa, x2: xb, y1: Y2(a / m), y2: Y2(a / m), stroke: 'var(--w-fg)', 'stroke-width': 1.5, 'stroke-dasharray': '6 4' }),
        s('line', { x1: xa, x2: xm, y1: Y2(a / m), y2: Y2(a), stroke: 'var(--mis-l)', 'stroke-width': 2.5 }),
        s('line', { x1: xm, x2: xm, y1: g2.m.t, y2: g2.h - g2.m.b, stroke: 'var(--w-riga)' }),
        s('text', { class: 'w-txt', x: xm - 6, y: g2.h - g2.m.b - 8, 'text-anchor': 'end', text: `m = ${num(m)}` }));
      g2.svg.setAttribute('aria-label', `Valori p ordinati in scala logaritmica. Soglia senza correzione ${num(a, 2)}, soglia di Bonferroni ${M.sci(a / m)}, retta di Benjamini e Hochberg da ${M.sci(a / m)} a ${num(a, 2)}.`);

      // tabella delle tre soglie
      const so = soglie(a), sel = sc.valore;
      const righe = [['nulla', 'Nessuna'], ['bonf', 'Bonferroni'], ['bh', 'B–H']].map(([k, nome]) => {
        const c = so[k] < 0 ? { R: 0, V: 0, T: 0 } : conta(so[k]);
        return { k, nome, ...c };
      });
      tab.replaceChildren(
        h('caption', { text: `Con α = q = ${num(a, 2)}` }),
        h('thead', {}, h('tr', {}, ...['soglia', 'scoperte', 'false', 'veri trovati'].map((t) => h('th', { scope: 'col', text: t })))),
        h('tbody', {}, ...righe.map((r) => h('tr', { class: r.k === sel ? 'sel' : '' }, h('td', { text: r.nome }), h('td', { text: num(r.R) }), h('td', { text: num(r.V) }), h('td', { text: m1 ? `${num((100 * r.T) / m1, 0)}%` : '–' })))));
      const x = righe.find((r) => r.k === sel);
      letture.imposta('r', num(x.R));
      letture.imposta('fdp', x.R ? `${num((100 * x.V) / x.R, 1)}%` : '–');
      letture.imposta('pot', m1 ? `${num((100 * x.T) / m1, 1)}%` : '–');
      const nomi = { nulla: 'Senza correzione', bonf: 'Con Bonferroni', bh: 'Con Benjamini–Hochberg' };
      if (!x.R) esito.innerHTML = `${nomi[sel]} non si dichiara nessuna scoperta${m1 ? `, e si perdono tutti i ${num(m1)} effetti veri` : ': qui non ce n’erano'}.`;
      else if (!m1) esito.innerHTML = `${nomi[sel]} si dichiarano <b>${num(x.R)}</b> scoperte, tutte false: nessun gene ha un effetto vero.`;
      else esito.innerHTML = `${nomi[sel]} si dichiarano <b>${num(x.R)}</b> scoperte; <b>${num(x.V)}</b> sono false (${num((100 * x.V) / x.R, 1)}%), e si trovano ${num(x.T)} dei ${num(m1)} effetti veri.${sel === 'bh' ? ` Il valore atteso della quota di false è q·m₀/m = ${num((100 * a * m0) / m, 1)}%.` : ''}`;
    }

    let attesa = 0, daSimulare = true;
    function pianifica(nuovo) {
      daSimulare = daSimulare || nuovo;
      if (attesa) return;
      attesa = requestAnimationFrame(() => { attesa = 0; if (daSimulare) { simula(); daSimulare = false; } disegna(); });
    }
    simula(); daSimulare = false; disegna();
  });
})();
