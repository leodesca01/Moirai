// @richiede stat
/* Sala XVI. Il valore p è flessibile: 2.000 studi simulati senza alcun effetto vero.
   Ogni studio: due gruppi di 20 soggetti (30 se si aggiungono 10 soggetti per gruppo), due misure dell'esito
   normali con correlazione 0,5, e il sesso (metà e metà in media) che sposta entrambe le misure di 0,5 deviazioni
   standard senza dipendere dal gruppo. Le libertà, ispirate agli esempi di Simmons, Nelson e Simonsohn (2011):
   due misure e la loro media; dieci soggetti in più per gruppo se il primo test non è significativo; il sesso come
   covariata, o la sua interazione con il gruppo; i soli uomini o le sole donne; lo scarto dei valori oltre 2,5 o 2
   deviazioni standard. Le analisi si provano in un ordine fisso e ci si ferma alla prima con p ≤ 0,05, che è il
   valore riferito; se nessuna lo è, si riferisce il test principale. Test t di Student a due code.
   Il generatore parte da un seme fisso; i risultati di ogni combinazione restano in memoria. */
(function () {
  'use strict';
  const M = window.Moire;
  const { h, s, num } = M;
  const S = M.stat;

  M.stile('16-flessibile', `
.fl-lib{display:grid;gap:8px;margin:0;padding:0;border:0}
.fl-lib legend{font:500 13px/1.3 var(--mono);color:var(--w-fg2);margin-bottom:4px;padding:0}
.fl-lib label{display:flex;gap:10px;align-items:flex-start;font-size:15px;line-height:1.35;color:var(--w-fg);cursor:pointer}
.fl-lib input{accent-color:var(--w-acc);width:18px;height:18px;margin:2px 0 0;flex:none}
.fl-esito{font-size:16px;line-height:1.45;margin:0}
.fl-esito b{color:var(--w-acc)}
.fl-pal{display:grid;gap:6px}
`);

  const N0 = 20, N1 = 30, NS = 2000;
  let LOTTO = 200; // studi per fotogramma: si adatta perché ogni fotogramma resti sotto i 40 ms circa
  const LIB = [
    { k: 'due', t: 'Due misure dell’esito, e la loro media' },
    { k: 'aggiungi', t: 'Dieci soggetti in più per gruppo se p > 0,05' },
    { k: 'covariata', t: 'Il sesso nel modello, o la sua interazione con il gruppo' },
    { k: 'sottogruppo', t: 'Solo gli uomini, o solo le donne' },
    { k: 'anomali', t: 'Scartare i valori oltre 2,5 o 2 deviazioni standard' },
  ];

  // generatore ripetibile e normale (Box–Muller), come in Moire
  const normale = M.normale;

  // test t a due campioni (varianza comune), con covariata binaria (cov = 1) o sulla sua interazione (cov = 2)
  function pTest(y, g, sx, usa, n, cov) {
    if (cov === 2) {
      const c = [0, 0, 0, 0], m = [0, 0, 0, 0], q = [0, 0, 0, 0];
      for (let i = 0; i < n; i++) if (usa[i]) { const k = 2 * sx[i] + g[i]; c[k]++; m[k] += y[i]; q[k] += y[i] * y[i]; }
      if (c[0] < 2 || c[1] < 2 || c[2] < 2 || c[3] < 2) return 1;
      let sse = 0;
      for (let k = 0; k < 4; k++) { sse += q[k] - (m[k] * m[k]) / c[k]; m[k] /= c[k]; }
      const gl = c[0] + c[1] + c[2] + c[3] - 4;
      const d = m[3] - m[2] - (m[1] - m[0]);
      return S.p2T(Math.abs(d / Math.sqrt((sse / gl) * (1 / c[0] + 1 / c[1] + 1 / c[2] + 1 / c[3]))), gl);
    }
    let k = 0, sy = 0, sg = 0, ss = 0, sgs = 0, syg = 0, sys = 0, syy = 0;
    for (let i = 0; i < n; i++) {
      if (!usa[i]) continue;
      const yi = y[i], gi = g[i], si = sx[i];
      k++; sy += yi; sg += gi; ss += si; sgs += gi * si; syg += yi * gi; sys += yi * si; syy += yi * yi;
    }
    if (!cov) {
      const n1 = sg, n0 = k - sg;
      if (n1 < 2 || n0 < 2) return 1;
      const m1 = syg / n1, m0 = (sy - syg) / n0, gl = k - 2;
      const sse = syy - n1 * m1 * m1 - n0 * m0 * m0;
      return S.p2T(Math.abs((m1 - m0) / Math.sqrt((sse / gl) * (1 / n1 + 1 / n0))), gl);
    }
    // regressione y ~ 1 + g + s (g e s sono 0/1, quindi sgg = sg e sss = ss)
    const a = k, b = sg, c = ss, e = sg, f = sgs, ii = ss;
    const A = e * ii - f * f, B = -(b * ii - f * c), C = b * f - e * c;
    const det = a * A + b * B + c * C;
    if (Math.abs(det) < 1e-9 || k < 6) return 1;
    const i10 = B / det, i11 = (a * ii - c * c) / det, i12 = -(a * f - b * c) / det;
    const i00 = A / det, i01 = i10, i02 = C / det, i20 = C / det, i21 = i12, i22 = (a * e - b * b) / det;
    const b0 = i00 * sy + i01 * syg + i02 * sys, b1 = i10 * sy + i11 * syg + i12 * sys, b2 = i20 * sy + i21 * syg + i22 * sys;
    const gl = k - 3, sse = syy - (b0 * sy + b1 * syg + b2 * sys);
    return S.p2T(Math.abs(b1 / Math.sqrt(Math.max(1e-12, (sse / gl) * i11))), gl);
  }

  M.widget('16-flessibile', (el) => {
    const st = { seme: 2015, cache: new Map(), lavoro: 0 };
    const caselle = LIB.map((l) => {
      const inp = h('input', { type: 'checkbox', on: { change: () => avvia() } });
      return { k: l.k, inp, el: h('label', {}, inp, h('span', { text: l.t })) };
    });
    const insieme = h('fieldset', { class: 'fl-lib' }, h('legend', { text: 'Libertà di chi analizza' }), ...caselle.map((c) => c.el));

    // istogramma di tutti i valori p riferiti
    const g1 = M.grafico({ w: 640, h: 270, m: { t: 18, r: 16, b: 50, l: 62 }, x: { dom: [0, 1], etichetta: 'valore p riferito', tacche: [0, 0.2, 0.4, 0.6, 0.8, 1], fmt: (v) => (v === 0 || v === 1 ? String(v) : num(v, 1)) }, y: { dom: [0, 60], etichetta: '% degli studi', tacche: [0, 10, 20, 30, 40, 50, 60] }, titolo: 'Istogramma dei valori p riferiti' });
    const barre1 = s('g'), rif1 = s('g');
    g1.g.append(barre1, rif1);
    // tra i significativi: classi di 0,01
    const g2 = M.grafico({ w: 640, h: 230, m: { t: 18, r: 30, b: 50, l: 62 }, x: { dom: [0, 0.05], etichetta: 'valore p, solo i significativi', tacche: [0, 0.01, 0.02, 0.03, 0.04, 0.05], fmt: (v) => (v ? num(v, 2) : '0') }, y: { dom: [0, 80], etichetta: '% dei significativi', tacche: [0, 20, 40, 60, 80] }, titolo: 'Distribuzione dei valori p significativi' });
    const barre2 = s('g'), rif2 = s('g');
    g2.g.append(barre2, rif2);

    const letture = M.letture([
      { id: 'sig', etichetta: 'studi «significativi» su 2.000' },
      { id: 'an', etichetta: 'analisi provate per studio, in media' },
      { id: 'ult', etichetta: 'significativi con p tra 0,04 e 0,05' },
    ]);
    const esito = h('p', { class: 'fl-esito', 'aria-live': 'polite' });
    el.append(
      M.due(
        h('div', { class: 'fl-pal' },
          M.palco(g1.svg, g2.svg),
          h('p', { class: 'w-dida', html: 'In alto: ogni barra è una classe di valori p larga 0,05; la prima, in colore, contiene gli studi «significativi». Il tratteggio è il 5% atteso per classe se non si fa nessuna scelta. In basso: i soli studi significativi, in classi di 0,01; i trattini mostrano come si distribuirebbero con un effetto vero e una potenza del 50%.' })),
        M.pannello(insieme, M.bottone('Nuova estrazione', () => { st.seme++; avvia(); }), letture.el, esito)),
      M.nota('Dati simulati: 2.000 studi senza alcun effetto vero, generatore a seme fisso. Le analisi si provano in ordine e ci si ferma alla prima con p ≤ 0,05.'));

    // riferimento: test a due code con potenza 0,5 a α = 0,05 (δ = 1,96); quota dei significativi in ogni classe di 0,01
    const delta = 1.96;
    const potenzaA = (a) => { const z = S.qNorm(1 - a / 2); return 1 - S.pNorm(z - delta) + S.pNorm(-z - delta); };
    const vero = [0.01, 0.02, 0.03, 0.04, 0.05].map((b, i, v) => (potenzaA(b) - (i ? potenzaA(v[i - 1]) : 0)) / potenzaA(0.05));

    function chiave() { return st.seme + '|' + caselle.map((c) => (c.inp.checked ? 1 : 0)).join(''); }

    // uno studio: restituisce [p riferito, analisi provate]
    function studio(r, lib, buf) {
      const { y1, y2, ym, g, sx, usa } = buf, M2 = 2 * N1;
      for (let i = 0; i < M2; i++) {
        const z1 = normale(r), z2 = normale(r);
        sx[i] = r() < 0.5 ? 1 : 0; g[i] = i & 1;
        y1[i] = z1 + 0.5 * sx[i]; y2[i] = 0.5 * z1 + 0.8660254 * z2 + 0.5 * sx[i]; ym[i] = (y1[i] + y2[i]) / 2;
      }
      let prove = 0, principale = 1;
      const misure = lib.due ? [y1, y2, ym] : [y1];
      const tagli = lib.anomali ? [0, 2.5, 2] : [0];
      const gruppi = lib.sottogruppo ? [-1, 0, 1] : [-1];
      const modelli = lib.covariata ? [0, 1, 2] : [0];
      const stadio = (n) => {
        for (const taglio of tagli) for (const y of misure) {
          let mu = 0, sd = 0;
          if (taglio) { let a = 0, b = 0; for (let i = 0; i < n; i++) { a += y[i]; b += y[i] * y[i]; } mu = a / n; sd = Math.sqrt((b - (a * a) / n) / (n - 1)); }
          for (const sg of gruppi) {
            for (let i = 0; i < n; i++) usa[i] = (sg < 0 || sx[i] === sg) && (!taglio || Math.abs(y[i] - mu) <= taglio * sd) ? 1 : 0;
            for (const cov of sg < 0 ? modelli : [0]) {
              prove++;
              const p = pTest(y, g, sx, usa, n, cov);
              if (!taglio && y === y1 && sg < 0 && !cov) principale = p;
              if (p <= 0.05) return p;
            }
          }
        }
        return -1;
      };
      let p = stadio(2 * N0);
      if (p < 0 && lib.aggiungi) p = stadio(2 * N1);
      return [p < 0 ? principale : p, prove];
    }

    function avvia() {
      const k = chiave();
      const pronto = st.cache.get(k);
      if (pronto && pronto.fatti === NS) { disegna(pronto); return; }
      const lib = {};
      for (const c of caselle) lib[c.k] = c.inp.checked;
      const ris = pronto || { p: new Float64Array(NS), prove: 0, fatti: 0, r: M.rng(st.seme * 31 + 7) };
      st.cache.set(k, ris);
      const buf = { y1: new Float64Array(2 * N1), y2: new Float64Array(2 * N1), ym: new Float64Array(2 * N1), g: new Uint8Array(2 * N1), sx: new Uint8Array(2 * N1), usa: new Uint8Array(2 * N1) };
      const mio = ++st.lavoro;
      const lotto = () => {
        if (mio !== st.lavoro) return; // superato da un altro comando
        const fine = Math.min(NS, ris.fatti + LOTTO), t0 = performance.now();
        for (let i = ris.fatti; i < fine; i++) { const [p, n] = studio(ris.r, lib, buf); ris.p[i] = p; ris.prove += n; }
        const dt = performance.now() - t0;
        if (dt > 1) LOTTO = Math.max(40, Math.min(1000, Math.round((LOTTO * 40) / dt)));
        ris.fatti = fine;
        disegna(ris);
        if (fine < NS) requestAnimationFrame(lotto);
      };
      lotto();
    }

    function disegna(ris) {
      const n = ris.fatti;
      const c1 = new Array(20).fill(0), c2 = new Array(5).fill(0);
      let sig = 0;
      for (let i = 0; i < n; i++) {
        const p = ris.p[i];
        c1[Math.min(19, Math.floor(p * 20))]++;
        if (p <= 0.05) { sig++; c2[Math.min(4, Math.floor(p * 100))]++; }
      }
      const Y1 = (v) => g1.Y(Math.min(60, v)), b1 = g1.X(0.05) - g1.X(0);
      barre1.replaceChildren(...c1.map((c, k) => {
        const v = (100 * c) / Math.max(1, n);
        return s('rect', { x: g1.X(k / 20) + 1, y: Y1(v), width: b1 - 2, height: Y1(0) - Y1(v), fill: k ? 'var(--w-fg2)' : 'var(--w-acc)', opacity: k ? 0.6 : 1 });
      }));
      rif1.replaceChildren(s('line', { x1: g1.X(0), x2: g1.X(1), y1: g1.Y(5), y2: g1.Y(5), stroke: 'var(--w-fg)', 'stroke-dasharray': '5 4', 'stroke-width': 1.5 }));
      const b2 = g2.X(0.01) - g2.X(0);
      barre2.replaceChildren(...c2.map((c, k) => {
        const v = sig ? (100 * c) / sig : 0;
        return s('rect', { x: g2.X(k / 100) + 2, y: g2.Y(v), width: b2 - 4, height: g2.Y(0) - g2.Y(v), fill: 'var(--w-acc)', opacity: 0.85 });
      }));
      rif2.replaceChildren(...vero.map((q, k) => s('line', { x1: g2.X(k / 100) + 6, x2: g2.X((k + 1) / 100) - 6, y1: g2.Y(100 * q), y2: g2.Y(100 * q), stroke: 'var(--w-fg)', 'stroke-width': 3, 'stroke-dasharray': '6 3' })));

      const quota = n ? (100 * sig) / n : 0;
      letture.imposta('sig', `${num(quota, 1)}%`);
      letture.imposta('an', num(n ? ris.prove / n : 0, 1));
      letture.imposta('ult', sig ? `${num((100 * c2[4]) / sig, 0)}%` : '–');
      g1.svg.setAttribute('aria-label', `Istogramma dei valori p riferiti da ${num(n)} studi simulati senza effetto: il ${num(quota, 1)}% cade sotto 0,05.`);
      g2.svg.setAttribute('aria-label', `Tra gli studi significativi, quota per classi di 0,01: ${c2.map((c) => num(sig ? (100 * c) / sig : 0, 0) + '%').join(', ')}. Con un effetto vero sarebbero ${vero.map((q) => num(100 * q, 0) + '%').join(', ')}.`);
      const accese = caselle.filter((c) => c.inp.checked).length;
      if (n < NS) esito.innerHTML = `Simulazione in corso: ${num(n)} studi su ${num(NS)}…`;
      else if (!accese) esito.innerHTML = `Nessuna libertà: il <b>${num(quota, 1)}%</b> degli studi è «significativo», come promette la soglia del 5%. Gli effetti veri qui non esistono.`;
      else {
        const verso = sig && c2[4] / sig > 0.24 ? 'si addensano verso 0,05' : 'sono sparsi quasi in parti uguali fino a 0,05';
        esito.innerHTML = `Con ${accese === 1 ? 'una libertà' : `${accese} libertà`} il <b>${num(quota, 1)}%</b> degli studi trova un effetto che non esiste. Tra i significativi i valori p ${verso}; un effetto vero li concentrerebbe vicino a zero.`;
      }
    }

    avvia();
  });
})();
