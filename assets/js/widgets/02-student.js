// @richiede stat
/* Sala II. Il campione piccolo di Student (Biometrika 6: 1–25, 1908).
   Si estraggono campioni di n valori da una normale di media 0 e deviazione standard 1 (il risultato non dipende
   da questi due numeri); per ciascuno si calcola t = media / (s/√n), con s calcolata dividendo per n − 1,
   e si confronta l'istogramma con la curva normale e con la t con n − 1 gradi di libertà.
   750 campioni di 4 è la prova con i cartoncini descritta nell'articolo. Tutto il resto è simulazione. */
(function () {
  'use strict';
  const M = window.Moire;
  const { h, s, num } = M;
  const S = M.stat;

  const Z = 1.96, CAMPO = 6, PASSO = 0.5, MOSTRATI = 50;

  M.stile('02-student', `
.st-svg .st-bar{fill:var(--w-fg2);opacity:.5}
.st-svg .st-bar.coda{fill:var(--mis-l);opacity:.85}
.st-svg .st-norm{stroke:var(--w-fg);stroke-width:1.5;stroke-dasharray:6 5;fill:none}
.st-svg .st-t{stroke:var(--w-acc);stroke-width:2.5;fill:none}
.st-svg .st-soglia{stroke:var(--w-fg2);stroke-width:1;stroke-dasharray:2 4}
.st-svg .st-leg{font:500 11.5px var(--mono);fill:var(--w-fg2)}
.st-svg .st-int{stroke:var(--w-fg2);stroke-width:2.5;stroke-linecap:round}
.st-svg .st-int.manca{stroke:var(--mis-l)}
.st-svg .st-vera{stroke:var(--w-fg);stroke-width:1}
.st-esito{font-size:16px;line-height:1.45;margin:0}
.st-esito b{color:var(--mis-l)}
`);

  // soglia a due code della t: non c'è nella libreria, si trova per bisezione
  function sogliaT(gl, alfa = 0.05) {
    let a = 0, b = 200;
    for (let i = 0; i < 70; i++) { const m = (a + b) / 2; if (S.p2T(m, gl) > alfa) a = m; else b = m; }
    return (a + b) / 2;
  }

  M.widget('02-student', (el) => {
    let n = 4, quanti = 750, seme = 1908;
    const stretto = (el.clientWidth || window.innerWidth) < 520;   // schermi stretti: meno unità in larghezza, scritte più grandi
    const LW = stretto ? 420 : 640;
    const scena = M.palco();
    const letture = M.letture([
      { id: 'oss', etichetta: 'oltre ±1,96: osservati' },
      { id: 'norm', etichetta: 'attesi con la normale' },
      { id: 't', etichetta: 'attesi con la t' },
      { id: 'soglia', etichetta: 'soglia giusta per il 5%' },
    ]);
    const esito = h('p', { class: 'st-esito', 'aria-live': 'polite' });

    function aggiorna() {
      const r = M.rng(seme);
      const classi = new Array(Math.round((2 * CAMPO) / PASSO)).fill(0);
      let oltre = 0, fuori = 0;
      const primi = [];
      for (let i = 0; i < quanti; i++) {
        let a = 0, q = 0;
        const x = new Array(n);
        for (let j = 0; j < n; j++) { x[j] = M.normale(r); a += x[j]; }
        const m = a / n;
        for (let j = 0; j < n; j++) q += (x[j] - m) ** 2;
        const es = Math.sqrt(q / (n - 1) / n);
        const t = m / es;
        if (Math.abs(t) > Z) oltre++;
        if (Math.abs(t) >= CAMPO) fuori++; else classi[Math.floor((t + CAMPO) / PASSO)]++;
        if (i < MOSTRATI) primi.push([m - Z * es, m + Z * es]);
      }
      const gl = n - 1;

      const g = M.grafico({
        w: LW, h: stretto ? 300 : 330, m: { t: 16, r: 16, b: 44, l: stretto ? 36 : 44 },
        x: { dom: [-CAMPO, CAMPO], etichetta: 't = media / errore stimato', tacche: [-6, -4, -2, 0, 2, 4, 6], fmt: (v) => (v < 0 ? '−' : '') + Math.abs(v) },
        y: { dom: [0, 0.45], tacche: [0, 0.1, 0.2, 0.3, 0.4], fmt: (v) => num(v, 1) },
        titolo: 'Istogramma della statistica t',
      });
      g.svg.classList.add('st-svg');
      classi.forEach((c, i) => {
        if (!c) return;
        const x0 = -CAMPO + i * PASSO, d = c / (quanti * PASSO);
        const coda = x0 >= 2 || x0 + PASSO <= -2;
        g.g.append(s('rect', { class: 'st-bar' + (coda ? ' coda' : ''), x: g.X(x0) + 1, width: g.X(x0 + PASSO) - g.X(x0) - 2, y: g.Y(Math.min(0.45, d)), height: g.Y(0) - g.Y(Math.min(0.45, d)) }));
      });
      for (const v of [-Z, Z]) g.g.append(s('line', { class: 'st-soglia', x1: g.X(v), x2: g.X(v), y1: g.Y(0), y2: g.Y(0.45) }));
      const cn = [], ct = [];
      for (let x = -CAMPO; x <= CAMPO + 1e-9; x += 0.05) { cn.push([x, S.dNorm(x)]); ct.push([x, S.dT(x, gl)]); }
      g.linea(cn, { class: 'st-norm' });
      g.linea(ct, { class: 'st-t' });
      const lx = g.w - g.m.r - 122;   // legenda in alto a destra, in unità del disegno dal bordo
      g.g.append(
        s('line', { class: 'st-norm', x1: lx, x2: lx + 26, y1: 28, y2: 28 }), s('text', { class: 'st-leg', x: lx + 34, y: 32, text: 'normale' }),
        s('line', { class: 'st-t', x1: lx, x2: lx + 26, y1: 46, y2: 46 }), s('text', { class: 'st-leg', x: lx + 34, y: 50, text: `t, ${gl} g.d.l.` }),
        s('text', { class: 'st-leg', x: g.X(-CAMPO) + 6, y: 32, text: `${num(quanti)} campioni di ${n}` }),
      );
      if (fuori) g.g.append(s('text', { class: 'st-leg', x: g.X(-CAMPO) + 6, y: 50, text: `fuori dal grafico: ${num(fuori)}` }));

      // i primi cinquanta intervalli «normali»: media ± 1,96 errori stimati
      const W = LW, H = 150, L0 = stretto ? 36 : 44, R0 = 16, alto = 2.6;
      const sv = s('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', class: 'st-svg' });
      const Yi = (v) => 18 + (1 - (Math.max(-alto, Math.min(alto, v)) + alto) / (2 * alto)) * (H - 46);
      const Xi = (i) => L0 + ((i + 0.5) / MOSTRATI) * (W - L0 - R0);
      sv.append(s('line', { class: 'st-vera', x1: L0, x2: W - R0, y1: Yi(0), y2: Yi(0) }), s('text', { class: 'st-leg', x: L0 - 6, y: Yi(0) + 4, 'text-anchor': 'end', text: 'vera' }));
      let mancati = 0;
      primi.forEach(([a, b], i) => {
        const manca = a > 0 || b < 0;
        if (manca) mancati++;
        sv.append(s('line', { class: 'st-int' + (manca ? ' manca' : ''), x1: Xi(i), x2: Xi(i), y1: Yi(a), y2: Yi(b) }));
      });
      sv.append(s('text', { class: 'st-leg', x: L0, y: H - 8, text: stretto ? `primi ${MOSTRATI} intervalli: ${mancati} mancano la media vera` : `i primi ${MOSTRATI} intervalli «media ± 1,96 errori»: ${mancati} mancano la media vera` }));
      sv.setAttribute('aria-label', `I primi ${MOSTRATI} intervalli costruiti con la soglia 1,96: ${mancati} non contengono la media vera.`);
      scena.replaceChildren(g.svg, sv);

      const pOss = oltre / quanti, pT = S.p2T(Z, gl), soglia = sogliaT(gl);
      const pc = (v) => `${num(v * 100, 1)}%`;
      letture.imposta('oss', pc(pOss));
      letture.imposta('norm', '5,0%');
      letture.imposta('t', pc(pT));
      letture.imposta('soglia', `±${num(soglia, 2)}`);
      const ogni = 1 / pT;
      esito.innerHTML = pT > 0.065
        ? `Con ${n} misure, chi usa la soglia della normale sbaglia <b>una volta su ${num(ogni, ogni < 10 ? 1 : 0)}</b>, non una su 20. Per sbagliare una volta su 20 la soglia va portata a ${num(soglia, 2)}.`
        : `Con ${n} misure la differenza è ormai piccola: una volta su ${num(ogni, 0)} invece di una su 20. Per questo con i grandi campioni di Pearson nessuno se n’era accorto.`;
      g.svg.setAttribute('aria-label', `Istogramma di ${quanti} valori di t calcolati su campioni di ${n} misure, con la curva normale e la t di Student con ${gl} gradi di libertà. Oltre più o meno 1,96 cade il ${num(pOss * 100, 1)} per cento dei valori; la normale ne prevede il 5, la t il ${num(pT * 100, 1)}.`);
    }

    const cN = M.cursore({ etichetta: 'Misure per campione (n)', min: 3, max: 30, passo: 1, valore: n, su: (v) => { n = v; aggiorna(); } });
    const cQ = M.scelta({ etichetta: 'Campioni', opzioni: [{ v: 750, t: '750, come Student' }, { v: 20000, t: '20.000' }], valore: quanti, su: (v) => { quanti = v; aggiorna(); } });
    const nuova = M.bottone('Nuova estrazione', () => { seme += 1; aggiorna(); }, { pieno: true });

    el.append(M.due(scena, M.pannello(cN.el, cQ.el, nuova, letture.el, esito,
      M.nota('Barre colorate: i valori di t oltre ±2. Tratti colorati: gli intervalli che non contengono la media vera. Campioni estratti da una popolazione normale.'))));
    aggiorna();
  });
})();
