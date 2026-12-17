// @richiede stat
/* Sala XII. Il profilo di Manhattan. Simulazione delle statistiche di uno studio di associazione su un carattere
   quantitativo, senza simulare i genomi: per uno SNP che spiega una quota q della varianza la statistica z è
   N(√(n·q), 1) (noncentralità del χ² con 1 grado di libertà = n·q). 30.000 SNP su 22 cromosomi, lunghezze
   proporzionali a quelle di GRCh38; 400 regioni causali con q esponenziale di media 5 × 10⁻⁴ (ereditabilità SNP
   del 20%) e segno a caso. Gli SNP vicini a una regione causale ne portano il segnale con correlazione
   exp(−d/1,5), d in SNP, fino a 6 SNP di distanza: da qui le «torri».
   Stratificazione: due popolazioni in parti uguali con F_ST = 0,002 e una differenza non genetica di 0,1
   deviazioni standard nella media del carattere; ogni SNP riceve un termine √n·δ, δ ~ N(0, F_ST·Δ²/2) = N(0, 10⁻⁵),
   così che E[χ²] ≈ 1 + n·10⁻⁵ (Devlin e Roeder 1999; Price et al. 2006). Il controllo genomico divide i χ² per
   λ = mediana(χ²)/0,455; la correzione con le componenti principali toglie il termine dovuto all’ascendenza.
   Soglia: 5 × 10⁻⁸ (Risch e Merikangas 1996). */
(function () {
  'use strict';
  const M = window.Moire;
  const { h, s, num } = M;
  const ST = M.stat;
  // lunghezze dei cromosomi 1–22 in milioni di basi (GRCh38, arrotondate)
  const LUNG = [248, 242, 198, 190, 181, 171, 159, 145, 138, 134, 135, 133, 114, 107, 102, 90, 83, 80, 59, 64, 47, 51];
  const NSNP = 30000, NCAUS = 400, RAGGIO = 6, QMEDIA = 5e-4, TAU2 = 0.002 * 0.1 * 0.1 / 2;
  const SOGLIA = -Math.log10(5e-8);
  const W = 640, HM = 270;
  const ML = 46, MR = 10, MB = 34;

  // numero di persone arrotondato a due cifre significative
  const tondo = (lg) => { const v = 10 ** lg, p = 10 ** (Math.floor(Math.log10(v)) - 1); return Math.min(500000, Math.round(v / p) * p); };

  M.stile('12-manhattan', `
.mh-tela{width:100%;height:auto;display:block}
.mh-qq{margin-top:10px}
.mh-esito{font-size:16px;line-height:1.45;margin:0}
.mh-esito b{color:var(--w-acc)}
`);

  // −log10 del valore p a due code per |z|, anche per z molto grandi
  function mlp(z) {
    const x = Math.abs(z);
    if (x < 7) return -Math.log10(2 * ST.codaNorm(x));
    // coda asintotica: φ(x)/x · (1 − 1/x² + 3/x⁴)
    const ln = -0.5 * x * x - Math.log(x) - 0.5 * Math.log(2 * Math.PI) + Math.log(1 - 1 / (x * x) + 3 / x ** 4);
    return -(Math.LN2 + ln) / Math.LN10;
  }

  M.widget('12-manhattan', (el) => {
    const stato = { logn: 4.3, strat: 'no', corr: 'nessuna', seme: 2007 };
    let dati = null;

    function prepara(seme) {
      const r = M.rng(seme);
      const eps = new Float32Array(NSNP), del = new Float32Array(NSNP);
      for (let j = 0; j < NSNP; j++) { eps[j] = M.normale(r); del[j] = M.normale(r); }
      const caus = [];
      const usati = new Set();
      while (caus.length < NCAUS) {
        const c = Math.floor(r() * NSNP);
        let vicino = false;
        for (let d = -RAGGIO; d <= RAGGIO; d++) if (usati.has(c + d)) vicino = true;
        if (vicino) continue;
        usati.add(c);
        caus.push({ c, q: -Math.log(1 - r()) * QMEDIA, segno: r() < 0.5 ? -1 : 1 });
      }
      caus.sort((a, b) => a.c - b.c);
      // a quale regione causale appartiene ogni SNP (−1 se lontano da tutte)
      const regione = new Int16Array(NSNP).fill(-1);
      caus.forEach((k, i) => { for (let d = -RAGGIO; d <= RAGGIO; d++) if (k.c + d >= 0 && k.c + d < NSNP) regione[k.c + d] = i; });
      return { eps, del, caus, regione };
    }
    // posizione di ogni SNP sull'asse: cromosomi in fila, con un piccolo spazio tra l'uno e l'altro
    const tot = LUNG.reduce((a, b) => a + b, 0);
    const inizio = [];
    { let a = 0; for (const l of LUNG) { inizio.push(a); a += l; } }
    const cromo = new Uint8Array(NSNP);
    { let k = 0; for (let j = 0; j < NSNP; j++) { while (k < 21 && j / NSNP >= (inizio[k + 1]) / tot) k++; cromo[j] = k; } }
    const SPAZIO = 0.004;
    const xRel = new Float32Array(NSNP);
    for (let j = 0; j < NSNP; j++) xRel[j] = (j / NSNP) * (1 - 21 * SPAZIO) + cromo[j] * SPAZIO;

    const { canvas, ctx } = M.tela(W, HM);
    canvas.classList.add('mh-tela');
    canvas.setAttribute('role', 'img');
    const qqBox = h('div', { class: 'mh-qq' });
    const esito = h('p', { class: 'mh-esito', 'aria-live': 'polite' });
    const let_ = M.letture([
      { id: 'lam', etichetta: 'λ, inflazione mediana dei χ²' },
      { id: 'veri', etichetta: 'regioni causali sopra la soglia, su 400' },
      { id: 'falsi', etichetta: 'SNP sopra la soglia lontani da ogni regione causale' },
    ]);

    function calcola() {
      const n = tondo(stato.logn);
      const { eps, del, caus, regione } = dati;
      const z = new Float64Array(NSNP);
      for (let j = 0; j < NSNP; j++) z[j] = eps[j];
      for (const k of caus) {
        const mu = k.segno * Math.sqrt(n * k.q);
        for (let d = -RAGGIO; d <= RAGGIO; d++) {
          const j = k.c + d;
          if (j >= 0 && j < NSNP) z[j] += mu * Math.exp(-Math.abs(d) / 1.5);
        }
      }
      if (stato.strat === 'si' && stato.corr !== 'pc') {
        const a = Math.sqrt(n * TAU2);
        for (let j = 0; j < NSNP; j++) z[j] += a * del[j];
      }
      const chi = Float64Array.from(z, (v) => v * v);
      const lam = ST.mediana(chi) / 0.4549;
      const scala = stato.corr === 'gc' ? Math.sqrt(Math.max(1, lam)) : 1;
      const y = new Float64Array(NSNP);
      for (let j = 0; j < NSNP; j++) y[j] = mlp(z[j] / scala);
      let trovati = 0;
      const visto = new Uint8Array(NCAUS);
      let falsi = 0;
      for (let j = 0; j < NSNP; j++) if (y[j] > SOGLIA) { if (regione[j] >= 0) visto[regione[j]] = 1; else falsi++; }
      for (let i = 0; i < NCAUS; i++) trovati += visto[i];
      return { n, y, lam, trovati, falsi, visto };
    }

    function disegnaManhattan(R) {
      const c = (v) => M.css(el, v);
      const colA = c('--w-fg2'), colB = c('--calc-l'), acc = c('--w-acc'), fg = c('--w-fg'), riga = c('--w-riga'), mis = c('--mis-l');
      const zoom = Math.max(1, Math.min(1.6, W / (canvas.getBoundingClientRect().width || W)));
      ctx.clearRect(0, 0, W, HM);
      let ymax = 10;
      for (const v of R.y) if (v > ymax) ymax = v;
      ymax = Math.min(40, Math.ceil(ymax / 5) * 5);
      const X = (t) => ML + t * (W - ML - MR);
      const MT = 10 + 13 * zoom; // spazio per l'etichetta dell'asse, che cresce con lo zoom
      const Y = (v) => HM - MB - (Math.min(v, ymax) / ymax) * (HM - MB - MT);
      // asse y
      ctx.font = `${11.5 * zoom}px system-ui, sans-serif`;
      ctx.fillStyle = fg; ctx.strokeStyle = riga; ctx.lineWidth = 1;
      ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
      for (const v of M.tacche(0, ymax, 4)) {
        ctx.beginPath(); ctx.setLineDash([2, 4]); ctx.moveTo(ML, Y(v)); ctx.lineTo(W - MR, Y(v)); ctx.stroke();
        ctx.fillText(num(v), ML - 6, Y(v));
      }
      ctx.setLineDash([]);
      ctx.textAlign = 'left'; ctx.textBaseline = 'top';
      ctx.fillText('−log₁₀ p', 4, 0);
      // punti
      for (let j = 0; j < NSNP; j++) {
        const v = R.y[j];
        ctx.fillStyle = v > SOGLIA ? acc : cromo[j] % 2 ? colB : colA;
        const r = v > SOGLIA ? 2.4 : 1.6;
        ctx.fillRect(X(xRel[j]) - r / 2, Y(v) - r / 2, r, r);
      }
      // soglia
      ctx.strokeStyle = acc; ctx.lineWidth = 1.3; ctx.setLineDash([6, 4]);
      ctx.beginPath(); ctx.moveTo(ML, Y(SOGLIA)); ctx.lineTo(W - MR, Y(SOGLIA)); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = acc; ctx.textAlign = 'right'; ctx.textBaseline = 'bottom';
      ctx.fillText('5 × 10⁻⁸', W - MR, Y(SOGLIA) - 3);
      // le regioni causali, sotto l'asse: piene se trovate
      for (let i = 0; i < NCAUS; i++) {
        const x = X(xRel[dati.caus[i].c]);
        ctx.fillStyle = R.visto[i] ? acc : mis;
        ctx.globalAlpha = R.visto[i] ? 1 : 0.55;
        ctx.fillRect(x - 0.6, HM - MB + 3, 1.2, R.visto[i] ? 7 : 4);
      }
      ctx.globalAlpha = 1;
      // numeri dei cromosomi
      ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      for (let k = 0; k < 22; k++) {
        const a = inizio[k] / tot, b = (inizio[k] + LUNG[k]) / tot;
        // le etichette dei cromosomi corti si saltano a fila alterna, se non c'è posto
        const largo = (b - a) * (1 - 21 * SPAZIO) * (W - ML - MR) / zoom;
        if (largo < 13 && k % 2 === 1) continue;
        const t = ((a + b) / 2) * (1 - 21 * SPAZIO) + k * SPAZIO;
        ctx.fillText(String(k + 1), X(t), HM - MB + 12);
      }
      if (R.y.some((v) => v > ymax)) { ctx.fillStyle = fg; ctx.textAlign = 'right'; ctx.textBaseline = 'top'; ctx.fillText(`valori oltre ${ymax} disegnati a ${ymax}`, W - MR, 0); }
      canvas.setAttribute('aria-label', `Grafico Manhattan di 30.000 SNP con ${num(R.n)} persone: ${R.trovati} regioni causali su 400 sopra la soglia, ${R.falsi} SNP sopra la soglia lontani da ogni regione causale.`);
    }

    function disegnaQQ(R) {
      const o = Float64Array.from(R.y).sort().reverse();
      const att = (i) => -Math.log10((i + 0.5) / NSNP);
      const ymax = Math.min(40, Math.max(8, Math.ceil(o[0])));
      const g = M.grafico({ w: W, h: 250, m: { t: 16, r: 18, b: 56, l: 54 }, x: { dom: [0, 5], etichetta: '−log₁₀ p atteso' }, y: { dom: [0, ymax], etichetta: '−log₁₀ p osservato' }, titolo: 'Grafico quantile-quantile dei valori p' });
      g.linea([[0, 0], [5, 5]], { stroke: 'var(--w-fg2)', 'stroke-dasharray': '5 4', 'stroke-width': 1.4 });
      // la curva: tutti i punti in coda, uno ogni tanto nella parte bassa
      const pt = [];
      for (let i = NSNP - 1; i >= 0; i -= i > 300 ? 25 : 1) pt.push([att(i), Math.min(o[i], ymax)]);
      g.linea(pt, { stroke: 'var(--w-acc)', 'stroke-width': 2.2 });
      g.g.append(s('line', { x1: g.X(0), x2: g.X(5), y1: g.Y(SOGLIA), y2: g.Y(SOGLIA), stroke: 'var(--w-acc)', 'stroke-dasharray': '2 4', 'stroke-width': 1 }));
      g.svg.setAttribute('aria-label', `Grafico quantile-quantile: λ = ${num(R.lam, 2)}.`);
      qqBox.replaceChildren(g.svg);
    }

    function aggiorna() {
      if (!dati) dati = prepara(stato.seme);
      const R = calcola();
      disegnaManhattan(R);
      disegnaQQ(R);
      let_.imposta('lam', num(R.lam, 2));
      let_.imposta('veri', num(R.trovati));
      let_.imposta('falsi', num(R.falsi));
      let v;
      if (R.falsi > 0 && stato.strat === 'si' && stato.corr === 'nessuna') v = `Con ${num(R.n)} persone la stratificazione gonfia tutte le statistiche (λ = ${num(R.lam, 2)}): <b>${num(R.falsi)} SNP</b> superano la soglia senza avere niente a che fare con il carattere.`;
      else if (stato.corr === 'gc' && R.lam > 1.05) v = `Il controllo genomico divide tutto per λ = ${num(R.lam, 2)}. Toglie i falsi positivi, ma anche una parte del segnale vero: le regioni trovate sono <b>${num(R.trovati)}</b>.`;
      else if (R.trovati === 0) v = `Con ${num(R.n)} persone nessuna delle 400 regioni causali supera la soglia: gli effetti sono troppo piccoli per un campione così.`;
      else v = `Con ${num(R.n)} persone superano la soglia <b>${num(R.trovati)} regioni causali su 400</b>. Le altre ci sono, ma sono sotto il rumore.`;
      esito.innerHTML = v;
    }

    const nN = M.cursore({ etichetta: 'Persone studiate', min: 3, max: 5.7, passo: 0.01, valore: stato.logn, formato: (v) => num(tondo(v)), su: (v) => { stato.logn = v; programma(); } });
    const sStr = M.scelta({ etichetta: 'Campione', valore: stato.strat, opzioni: [{ v: 'no', t: 'Una popolazione' }, { v: 'si', t: 'Due popolazioni' }], su: (v) => { stato.strat = v; aggiorna(); } });
    const sCor = M.scelta({ etichetta: 'Correzione', valore: stato.corr, opzioni: [{ v: 'nessuna', t: 'Nessuna' }, { v: 'gc', t: 'Controllo genomico' }, { v: 'pc', t: 'Componenti principali' }], su: (v) => { stato.corr = v; aggiorna(); } });
    const nuovo = M.bottone('Nuova estrazione', () => { stato.seme++; dati = null; aggiorna(); }, { pieno: true });
    let attesa = 0;
    function programma() { if (attesa) return; attesa = requestAnimationFrame(() => { attesa = 0; aggiorna(); }); }

    el.append(
      M.due(
        h('div', {}, M.palco(canvas, qqBox), h('p', { class: 'w-dida', html: 'In alto il grafico Manhattan: 30.000 SNP in ordine lungo i 22 cromosomi; più grandi e nel colore dell’accento quelli sopra la soglia. Sotto l’asse, le 400 regioni causali: più alte quelle trovate. In basso il grafico quantile-quantile: senza effetti né distorsioni la curva starebbe sul tratteggio.' })),
        M.pannello(nN.el, sStr.el, sCor.el, nuovo, let_.el, esito)
      ),
      M.nota('Simulazione: le statistiche di test sono estratte direttamente dal modello, senza simulare i genomi. 400 regioni causali spiegano in tutto il 20% della varianza del carattere. Con due popolazioni, F<sub>ST</sub> = 0,002 e una differenza non genetica di 0,1 deviazioni standard nella media. Le correzioni sono applicate alle statistiche simulate.')
    );
    if ('ResizeObserver' in window) new ResizeObserver(() => programma()).observe(canvas);
    aggiorna();
  });
})();
