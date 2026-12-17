// @richiede stat
/* Sala XII. I geni disegnano la carta. Tre popolazioni di 40 persone nate da un antenato comune e separate dalla
   deriva; a scelta una quarta popolazione di 40 persone nata dalla mescolanza delle prime due (quota individuale
   di ascendenza uniforme tra 0,1 e 0,9, scelta allele per allele). Frequenze secondo il modello di Balding e
   Nichols: frequenza ancestrale uniforme tra 0,05 e 0,95, frequenza di ogni popolazione da una Beta di media p e
   varianza F_ST·p(1−p); genotipi binomiali. Le componenti principali sono calcolate davvero nel browser:
   genotipi standardizzati per SNP, matrice C = XXᵀ/m (n × n), metodo delle potenze a blocchi su tre vettori.
   La soglia di visibilità della struttura, F_ST·√(n·m) ≈ 1, e il bordo di Marčenko–Pastur (1 + √(n/m))² sono
   quelli di Patterson, Price e Reich, PLoS Genetics 2006. */
(function () {
  'use strict';
  const M = window.Moire;
  const { h, s, num } = M;
  const PER = 40, MMAX = 5000;
  const W = 420, HH = 420;
  // numero di SNP arrotondato a due cifre significative
  const quanti = (lg) => { const v = 10 ** lg, p = 10 ** (Math.floor(Math.log10(v)) - 1); return Math.min(MMAX, Math.round(v / p) * p); };

  M.stile('12-carta', `
.ca-svg{width:100%;height:auto;display:block;max-width:520px;margin:0 auto}
.ca-svg .p0,.ca-leg .p0{fill:var(--mol-l)}
.ca-svg .p1,.ca-leg .p1{fill:var(--calc-l)}
.ca-svg .p2,.ca-leg .p2{fill:var(--mis-l)}
.ca-svg .p3,.ca-leg .p3{fill:none;stroke:var(--w-fg);stroke-width:1.4}
.ca-svg .pt{transition:transform .35s ease}
.ca-leg{display:flex;flex-wrap:wrap;gap:6px 16px;font-size:14px;margin:6px 0 0;padding:0;list-style:none}
.ca-leg li{white-space:nowrap}
.ca-leg svg{display:inline-block;width:14px;height:14px;vertical-align:-2px;margin-right:5px}
.ca-esito{font-size:16px;line-height:1.45;margin:0}
.ca-esito b{color:var(--w-acc)}
@media (prefers-reduced-motion:reduce){.ca-svg .pt{transition:none}}
`);

  const FORME = [
    (k) => s('circle', { r: 4.2, class: k }),
    (k) => s('rect', { x: -3.8, y: -3.8, width: 7.6, height: 7.6, class: k }),
    (k) => s('path', { d: 'M0 -5L4.6 3.4L-4.6 3.4Z', class: k }),
    (k) => s('path', { d: 'M0 -5L5 0L0 5L-5 0Z', class: k }),
  ];
  const NOMI = ['popolazione A', 'popolazione B', 'popolazione C', 'mescolanza di A e B'];

  M.widget('12-carta', (el) => {
    const stato = { fst: 0.01, logm: 3.3, mescola: false, seme: 2008 };
    let gen = null;            // genotipi e colonne standardizzate per (fst, seme, mescola)
    let C = null, mCur = 0;    // matrice somma delle colonne già incluse
    let V = null;              // autovettori correnti (3 × n), per partire dal passo precedente

    function genera() {
      const r = M.rng(stato.seme * 7919 + Math.round(stato.fst * 1e5) + (stato.mescola ? 1 : 0));
      const n = PER * (stato.mescola ? 4 : 3);
      const pop = new Uint8Array(n), quota = new Float64Array(n);
      for (let i = 0; i < n; i++) { pop[i] = Math.floor(i / PER); quota[i] = pop[i] === 3 ? 0.1 + 0.8 * r() : 1; }
      const X = new Float32Array(n * MMAX);  // colonna j: X[j*n .. j*n+n-1]
      const valida = new Uint8Array(MMAX);
      const F = stato.fst, g = new Uint8Array(n), pk = [0, 0, 0];
      for (let j = 0; j < MMAX; j++) {
        const p = 0.05 + 0.9 * r();
        const a = (p * (1 - F)) / F, b = ((1 - p) * (1 - F)) / F;
        for (let k = 0; k < 3; k++) pk[k] = M.stat.betaCasuale(r, a, b);
        let somma = 0;
        for (let i = 0; i < n; i++) {
          let x = 0;
          for (let c = 0; c < 2; c++) {
            const k = pop[i] === 3 ? (r() < quota[i] ? 0 : 1) : pop[i];
            if (r() < pk[k]) x++;
          }
          g[i] = x; somma += x;
        }
        const f = somma / (2 * n);
        if (f <= 0 || f >= 1) continue;
        valida[j] = 1;
        const den = Math.sqrt(2 * f * (1 - f));
        for (let i = 0; i < n; i++) X[j * n + i] = (g[i] - 2 * f) / den;
      }
      return { n, pop, X, valida };
    }

    // aggiunge (segno +1) o toglie (−1) le colonne [a, b) dalla matrice somma, solo il triangolo superiore
    function accumula(a, b, segno) {
      const { n, X, valida } = gen;
      for (let j = a; j < b; j++) {
        if (!valida[j]) continue;
        const o = j * n;
        for (let u = 0; u < n; u++) {
          const xu = segno * X[o + u];
          if (xu === 0) continue;
          const riga = u * n;
          for (let v = u; v < n; v++) C[riga + v] += xu * X[o + v];
        }
      }
    }

    function autovettori(n, m) {
      // matrice simmetrica piena divisa per m
      const A = new Float64Array(n * n);
      for (let u = 0; u < n; u++) for (let v = u; v < n; v++) { const x = C[u * n + v] / m; A[u * n + v] = x; A[v * n + u] = x; }
      const k = 3;
      if (!V || V[0].length !== n) { const r = M.rng(11); V = Array.from({ length: k }, () => Float64Array.from({ length: n }, () => r() - 0.5)); }
      const Z = Array.from({ length: k }, () => new Float64Array(n));
      let lam = [0, 0, 0];
      for (let it = 0; it < 80; it++) {
        for (let c = 0; c < k; c++) {
          const v = V[c], z = Z[c];
          for (let u = 0; u < n; u++) { let t = 0; const o = u * n; for (let w = 0; w < n; w++) t += A[o + w] * v[w]; z[u] = t; }
        }
        // Gram–Schmidt
        for (let c = 0; c < k; c++) {
          const z = Z[c];
          for (let d = 0; d < c; d++) { let t = 0; for (let u = 0; u < n; u++) t += z[u] * Z[d][u]; for (let u = 0; u < n; u++) z[u] -= t * Z[d][u]; }
          let nr = 0; for (let u = 0; u < n; u++) nr += z[u] * z[u];
          nr = Math.sqrt(nr) || 1;
          for (let u = 0; u < n; u++) z[u] /= nr;
        }
        for (let c = 0; c < k; c++) { const t = V[c]; V[c] = Z[c]; Z[c] = t; }
      }
      // autovalori: quozienti di Rayleigh
      for (let c = 0; c < k; c++) {
        const v = V[c]; let t = 0;
        for (let u = 0; u < n; u++) { let a = 0; const o = u * n; for (let w = 0; w < n; w++) a += A[o + w] * v[w]; t += v[u] * a; }
        lam[c] = t;
      }
      let tr = 0; for (let u = 0; u < n; u++) tr += A[u * n + u];
      return { lam, tr };
    }

    // il grafico
    const svg = s('svg', { viewBox: `0 0 ${W} ${HH}`, class: 'ca-svg', role: 'img' });
    M.zoom(svg, W);
    const PAD = 30;
    svg.append(
      s('line', { x1: PAD, x2: W - 10, y1: HH / 2, y2: HH / 2, stroke: 'var(--w-riga)' }),
      s('line', { x1: W / 2, x2: W / 2, y1: 10, y2: HH - PAD, stroke: 'var(--w-riga)' }),
      s('text', { x: W - 10, y: HH / 2 - 6, 'text-anchor': 'end', class: 'w-txt', text: 'PC1' }),
      s('text', { x: W / 2 + 6, y: 22, class: 'w-txt', text: 'PC2' })
    );
    const strato = s('g');
    svg.append(strato);
    let punti = [];
    function preparaPunti(n, pop) {
      strato.replaceChildren();
      punti = [];
      for (let i = 0; i < n; i++) {
        const g = s('g', { class: 'pt' });
        g.append(FORME[pop[i]](`p${pop[i]}`));
        strato.append(g);
        punti.push(g);
      }
    }
    const leg = h('ul', { class: 'ca-leg', 'aria-hidden': 'true' });
    function legenda(k) {
      leg.replaceChildren(...NOMI.slice(0, k).map((t, i) => {
        const ic = s('svg', { viewBox: '-6 -6 12 12' }); ic.append(FORME[i](`p${i}`));
        return h('li', {}, ic, t);
      }));
    }

    const esito = h('p', { class: 'ca-esito', 'aria-live': 'polite' });
    const let_ = M.letture([
      { id: 'soglia', etichetta: 'Fₛₜ·√(n·m): sopra 1 la struttura è visibile' },
      { id: 'lam', etichetta: 'primo autovalore / bordo del rumore' },
      { id: 'var', etichetta: 'varianza spiegata da PC1 e PC2' },
    ]);

    function aggiorna(rigenera) {
      if (rigenera || !gen) {
        gen = genera();
        C = new Float64Array(gen.n * gen.n);
        mCur = 0; V = null;
        preparaPunti(gen.n, gen.pop);
        legenda(stato.mescola ? 4 : 3);
      }
      const m = quanti(stato.logm);
      if (m > mCur) accumula(mCur, m, 1); else if (m < mCur) accumula(m, mCur, -1);
      mCur = m;
      let mv = 0; for (let j = 0; j < m; j++) mv += gen.valida[j];
      const n = gen.n;
      const { lam, tr } = autovettori(n, Math.max(1, mv));
      // segni stabili: la popolazione A sta a sinistra, la B in basso
      const media = (v, p) => { let t = 0, c = 0; for (let i = 0; i < n; i++) if (gen.pop[i] === p) { t += v[i]; c++; } return t / c; };
      if (media(V[0], 0) > 0) V[0] = V[0].map((x) => -x);
      if (media(V[1], 1) < 0) V[1] = V[1].map((x) => -x);
      let lim = 0;
      for (let i = 0; i < n; i++) lim = Math.max(lim, Math.abs(V[0][i]), Math.abs(V[1][i]));
      const sc = (W / 2 - PAD - 8) / (lim || 1);
      for (let i = 0; i < n; i++) punti[i].setAttribute('transform', `translate(${(W / 2 + V[0][i] * sc).toFixed(1)} ${(HH / 2 + V[1][i] * sc).toFixed(1)})`);
      const bordo = (1 + Math.sqrt(n / mv)) ** 2;
      const bbp = stato.fst * Math.sqrt(n * mv);
      let_.imposta('soglia', num(bbp, bbp < 10 ? 2 : 1));
      let_.imposta('lam', num(lam[0] / bordo, 2));
      let_.imposta('var', `${num((100 * lam[0]) / tr, 1)}% e ${num((100 * lam[1]) / tr, 1)}%`);
      svg.setAttribute('aria-label', `Prime due componenti principali di ${n} persone su ${num(mv)} SNP, F_ST ${num(stato.fst, 3)}. ${bbp < 1 ? 'I gruppi non si distinguono.' : 'I gruppi si separano.'}`);
      esito.innerHTML = bbp < 0.8
        ? `Sotto la soglia: con ${num(mv)} SNP e F<sub>ST</sub> = ${num(stato.fst, 3)} le prime componenti descrivono solo il rumore, e i gruppi <b>non si vedono</b>.`
        : bbp < 2
          ? `Vicino alla soglia: i gruppi <b>cominciano ad affiorare</b>, ma si sovrappongono ancora.`
          : `Sopra la soglia: i gruppi <b>si separano</b>${stato.mescola ? ', e la popolazione mescolata si dispone lungo la linea tra le due d’origine, secondo la quota di ciascuno' : ''}.`;
    }

    let attesa = 0;
    const programma = (rig) => { if (rig) { aggiorna(true); return; } if (attesa) return; attesa = requestAnimationFrame(() => { attesa = 0; aggiorna(false); }); };
    const sF = M.scelta({ etichetta: 'Distanza genetica Fₛₜ', valore: stato.fst, opzioni: [0.001, 0.005, 0.01, 0.05].map((v) => ({ v, t: num(v, 3) })), su: (v) => { stato.fst = v; programma(true); } });
    const nM = M.cursore({ etichetta: 'SNP usati', min: 1.7, max: 3.7, passo: 0.01, valore: stato.logm, formato: (v) => num(quanti(v)), su: (v) => { stato.logm = v; programma(false); } });
    const sMix = M.scelta({ etichetta: 'Quarta popolazione', valore: 'no', opzioni: [{ v: 'no', t: 'Nessuna' }, { v: 'si', t: 'Mescolata, da A e B' }], su: (v) => { stato.mescola = v === 'si'; programma(true); } });
    const nuovo = M.bottone('Nuova estrazione', () => { stato.seme++; programma(true); }, { pieno: true });

    el.append(
      M.due(
        h('div', {}, M.palco(svg, leg), h('p', { class: 'w-dida', html: 'Ogni segno è una persona, collocata dalle prime due componenti principali dei suoi genotipi. Il calcolo non sa a quale popolazione appartenga nessuno: i colori li aggiungiamo dopo.' })),
        M.pannello(sF.el, nM.el, sMix.el, nuovo, let_.el, esito)
      ),
      M.nota('Simulazione: frequenze alleliche dal modello di Balding e Nichols, genotipi binomiali, 40 persone per popolazione. Le componenti principali sono calcolate nel browser sui genotipi standardizzati. Soglia e bordo del rumore secondo Patterson, Price e Reich (2006).')
    );
    aggiorna(true);
  });
})();
