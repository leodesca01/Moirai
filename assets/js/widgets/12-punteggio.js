// @richiede stat
/* Sala XII. Un punteggio, due popolazioni. Modello a soglia di suscettibilità (Falconer): L = r·S + √(1−r²)·E,
   S ed E normali standard; ci si ammala se L > t = Φ⁻¹(1−K). Rischio per punteggio s: Φ((r·s − t)/√(1−r²)).
   Distribuzioni del punteggio nei malati e nei sani, rischio per percentile, AUC e quote per decile calcolati
   esattamente (integrazione numerica su una griglia di 1.601 punti tra −8 e 8). Per una popolazione di altra
   ascendenza r² è diviso per 4,9, il calo medio di accuratezza misurato per le persone di ascendenza africana da
   Martin et al., Nature Genetics 51, 584–591 (2019). */
(function () {
  'use strict';
  const M = window.Moire;
  const { h, s, num } = M;
  const ST = M.stat;
  const CALO = 4.9;

  M.stile('12-punteggio', `
.pp-esito{font-size:16px;line-height:1.45;margin:0}
.pp-esito b{color:var(--w-acc)}
.pp-due{display:grid;gap:12px}
.pp-leg{font-size:14px;margin:4px 0 10px}
.pp-leg i{display:inline-block;width:18px;height:3px;vertical-align:4px;margin:0 6px 0 0}
.pp-leg span{margin-right:16px;white-space:nowrap}
`);

  const N = 1601, A = -8, B = 8, DS = (B - A) / (N - 1);
  const griglia = Float64Array.from({ length: N }, (_, i) => A + i * DS);
  const phi = Float64Array.from(griglia, (x) => Math.exp(-0.5 * x * x) / Math.sqrt(2 * Math.PI));

  function modello(r2, K) {
    const r = Math.sqrt(r2), t = ST.qNorm(1 - K), sd = Math.sqrt(1 - r2);
    const risk = Float64Array.from(griglia, (x) => ST.pNorm((r * x - t) / sd));
    const fCasi = new Float64Array(N), fSani = new Float64Array(N);
    let kNum = 0;
    for (let i = 0; i < N; i++) kNum += phi[i] * risk[i] * DS;
    for (let i = 0; i < N; i++) { fCasi[i] = (phi[i] * risk[i]) / kNum; fSani[i] = (phi[i] * (1 - risk[i])) / (1 - kNum); }
    // AUC = P(S_caso > S_sano) = ∫ f_casi(s) F_sani(s) ds
    let Fs = 0, auc = 0;
    for (let i = 0; i < N; i++) { const prima = Fs; Fs += fSani[i] * DS; auc += fCasi[i] * ((prima + Fs) / 2) * DS; }
    // decili estremi
    const z90 = ST.qNorm(0.9), z10 = ST.qNorm(0.1);
    let alto = 0, basso = 0;
    for (let i = 0; i < N; i++) {
      if (griglia[i] >= z90) alto += phi[i] * risk[i] * DS;
      if (griglia[i] <= z10) basso += phi[i] * risk[i] * DS;
    }
    return { r, t, sd, risk, fCasi, fSani, auc, rAlto: alto / 0.1, rBasso: basso / 0.1, quotaAlto: alto / kNum, K: kNum, z90 };
  }

  M.widget('12-punteggio', (el) => {
    const stato = { r2: 0.1, K: 0.05, pop: 'stessa' };
    const legDens = h('p', { class: 'pp-leg', html: '<span><i style="background:var(--calc-l)"></i>persone sane</span><span><i style="background:var(--mol-l)"></i>persone malate</span><span><i style="background:var(--w-acc)"></i>10% più alto</span>' });
    const box1 = h('div'), box2 = h('div');
    const esito = h('p', { class: 'pp-esito', 'aria-live': 'polite' });
    const let_ = M.letture([
      { id: 'auc', etichetta: 'AUC: probabilità che un malato abbia un punteggio più alto di un sano' },
      { id: 'alto', etichetta: 'quante volte la media è il rischio nel 10% più alto' },
      { id: 'quota', etichetta: 'malati che cadono nel 10% più alto' },
      { id: 'basso', etichetta: 'rischio nel 10% con il punteggio più basso' },
    ]);
    const pc = (x) => `${num(100 * x, x < 0.01 ? 2 : 1)}%`;

    function aggiorna() {
      const r2 = stato.pop === 'altra' ? stato.r2 / CALO : stato.r2;
      const R = modello(r2, stato.K);
      // densità
      let ymax = 0;
      for (let i = 0; i < N; i++) ymax = Math.max(ymax, R.fCasi[i], R.fSani[i]);
      const g1 = M.grafico({ w: 640, h: 262, m: { t: 16, r: 18, b: 56, l: 54 }, x: { dom: [-4, 4], etichetta: 'punteggio poligenico (deviazioni standard)' }, y: { dom: [0, Math.ceil(ymax * 10) / 10], etichetta: 'densità' }, titolo: 'Distribuzione del punteggio nei malati e nei sani' });
      const passo = (arr) => { const pt = []; for (let i = 0; i < N; i += 8) if (griglia[i] >= -4 && griglia[i] <= 4) pt.push([griglia[i], arr[i]]); return pt; };
      g1.g.append(s('rect', { x: g1.X(R.z90), y: g1.m.t, width: g1.X(4) - g1.X(R.z90), height: g1.Y(0) - g1.m.t, fill: 'var(--w-acc)', opacity: 0.16 }));
      g1.g.append(s('line', { x1: g1.X(R.z90), x2: g1.X(R.z90), y1: g1.m.t, y2: g1.Y(0), stroke: 'var(--w-acc)', 'stroke-width': 1.4, 'stroke-dasharray': '4 3' }));
      g1.linea(passo(R.fSani), { stroke: 'var(--calc-l)', 'stroke-width': 2.4 });
      g1.linea(passo(R.fCasi), { stroke: 'var(--mol-l)', 'stroke-width': 2.4 });
      g1.svg.setAttribute('aria-label', `Due curve quasi sovrapposte: la distribuzione del punteggio nei malati è spostata a destra di ${num(mediaCasi(R), 2)} deviazioni standard rispetto ai sani.`);
      box1.replaceChildren(g1.svg);
      // rischio per percentile
      const pts = [];
      let rmax = 0;
      for (let u = 0.5; u <= 99.5; u += 0.5) {
        const x = ST.qNorm(u / 100);
        const rk = ST.pNorm((R.r * x - R.t) / R.sd);
        rmax = Math.max(rmax, rk);
        pts.push([u, 100 * rk]);
      }
      const top = Math.max(2 * 100 * stato.K, Math.ceil((100 * rmax) / 5) * 5);
      const g2 = M.grafico({ w: 640, h: 242, m: { t: 16, r: 18, b: 56, l: 54 }, x: { dom: [0, 100], etichetta: 'percentile del punteggio' }, y: { dom: [0, top], etichetta: 'rischio assoluto (%)' }, titolo: 'Rischio assoluto di malattia per percentile del punteggio' });
      g2.g.append(s('line', { x1: g2.X(0), x2: g2.X(100), y1: g2.Y(100 * R.K), y2: g2.Y(100 * R.K), stroke: 'var(--w-fg2)', 'stroke-dasharray': '5 4', 'stroke-width': 1.3 }));
      g2.g.append(s('text', { x: g2.X(2), y: g2.Y(100 * R.K) - 6, class: 'w-txt', text: `media della popolazione, ${pc(R.K)}` }));
      g2.linea(pts, { stroke: 'var(--w-acc)', 'stroke-width': 2.4 });
      g2.svg.setAttribute('aria-label', `Il rischio sale da ${pc(pts[0][1] / 100)} al primo percentile a ${pc(pts[pts.length - 1][1] / 100)} al novantanovesimo.`);
      box2.replaceChildren(g2.svg);

      let_.imposta('auc', num(R.auc, 2));
      let_.imposta('alto', `${num(R.rAlto / R.K, 1)} ×`);
      let_.imposta('basso', pc(R.rBasso));
      let_.imposta('quota', pc(R.quotaAlto));
      const fuori = Math.round(10 * (1 - R.quotaAlto));
      esito.innerHTML = `Il 10% con il punteggio più alto ha un rischio del ${pc(R.rAlto)}, <b>${num(R.rAlto / R.K, 1)} volte</b> la media, ma contiene solo il ${pc(R.quotaAlto)} dei malati: <b>${fuori} malati su 10</b> hanno un punteggio sotto quella soglia.${stato.pop === 'altra' ? ` Nell’altra popolazione il punteggio spiega solo il ${num(100 * r2, 1)}% della varianza.` : ''}`;
    }
    // media del punteggio nei malati: ∫ s f_casi(s) ds
    function mediaCasi(R) { let t = 0; for (let i = 0; i < N; i++) t += griglia[i] * R.fCasi[i] * DS; return t; }

    const nR = M.cursore({ etichetta: 'Varianza della suscettibilità spiegata dal punteggio', min: 0.01, max: 0.3, passo: 0.01, valore: stato.r2, formato: (v) => `${num(100 * v)}%`, su: (v) => { stato.r2 = v; sPronti.valore = Math.round(v * 100) / 100; aggiorna(); } });
    const sK = M.scelta({ etichetta: 'Quanto è comune la malattia', valore: stato.K, opzioni: [0.01, 0.05, 0.1, 0.2].map((v) => ({ v, t: `${num(100 * v)}%` })), su: (v) => { stato.K = v; aggiorna(); } });
    const sP = M.scelta({ etichetta: 'Dove si usa il punteggio', valore: stato.pop, opzioni: [{ v: 'stessa', t: 'Popolazione di origine' }, { v: 'altra', t: 'Altra ascendenza' }], su: (v) => { stato.pop = v; aggiorna(); } });
    const pronti = [{ v: 0.05, t: '5%' }, { v: 0.1, t: '10%' }, { v: 0.2, t: '20%' }];
    const sPronti = M.scelta({ etichetta: 'Varianza spiegata: tre casi tipici', valore: stato.r2, opzioni: pronti, su: (v) => { stato.r2 = v; nR.valore = v; aggiorna(); } });

    el.append(
      M.due(
        h('div', { class: 'pp-due' }, M.palco(box1, legDens, box2), h('p', { class: 'w-dida', html: 'In alto le distribuzioni del punteggio nei sani e nei malati, ciascuna con area 1; la fascia colorata è il 10% della popolazione con il punteggio più alto. In basso il rischio assoluto di ammalarsi per ogni percentile del punteggio.' })),
        M.pannello(sPronti.el, nR.el, sK.el, sP.el, let_.el, esito)
      ),
      M.nota('Calcolo esatto nel modello a soglia di suscettibilità: nessuna estrazione casuale. Per l’altra popolazione la varianza spiegata è divisa per 4,9, il calo medio di accuratezza misurato da Martin e colleghi (2019) nelle persone di ascendenza africana.')
    );
    aggiorna();
  });
})();
