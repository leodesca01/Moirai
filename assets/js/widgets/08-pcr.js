/* Sala VIII. Trenta cicli: la crescita delle copie nella PCR.
   Calcolo: N(n+1) = N(n)·[1 + E·(1 − N(n)/K)], con efficienza E scelta e K = 10^12 molecole
   (K = 10^11: il plateau dovuto all'esaurimento dei reagenti, valore indicativo).
   Simulazione: repliche che partono dallo stesso numero di molecole; finché sono meno di 10^4,
   a ogni ciclo il numero di molecole copiate è binomiale(N, E·(1 − N/K)); oltre, il calcolo prosegue
   deterministico. La curva tratteggiata parte da una sola molecola estranea, con la stessa efficienza. */
(function () {
  'use strict';
  const M = window.Moire;
  const { h, s, num } = M;
  const K = 1e11, SOGLIA = 1e9, CICLI = 40, REPLICHE = 8;
  const APICE = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
  const pot = (v) => { const e = Math.round(Math.log10(v)); return e === 0 ? '1' : e === 1 ? '10' : '10' + String(e).split('').map((c) => APICE[c]).join(''); };
  const passo = (N, E) => N * (1 + E * (1 - N / K));
  function curva(N0, E) {
    const out = [N0];
    for (let n = 1; n <= CICLI; n++) out.push(passo(out[n - 1], E));
    return out;
  }
  function replica(r, N0, E) {
    const out = [N0];
    let N = N0;
    for (let n = 1; n <= CICLI; n++) {
      N = N < 1e4 ? N + M.binomiale(r, Math.round(N), Math.max(0, E * (1 - N / K))) : passo(N, E);
      out.push(N);
    }
    return out;
  }
  // ciclo (frazionario) in cui la serie supera la soglia, interpolando sul logaritmo
  function cicloSoglia(v) {
    for (let n = 1; n < v.length; n++) {
      if (v[n] >= SOGLIA) {
        const a = Math.log10(v[n - 1]), b = Math.log10(v[n]);
        return n - 1 + (Math.log10(SOGLIA) - a) / (b - a);
      }
    }
    return null;
  }

  M.stile('08-pcr', `
.pc-esito{font-size:16px;line-height:1.45;margin:0}
.pc-esito b{color:var(--w-acc)}
`);

  M.widget('08-pcr', (el) => {
    const stato = { N0: 100, E: 0.9, seme: 1985 };
    const g = M.grafico({
      m: { t: 28, r: 18, b: 44, l: 54 },
      x: { dom: [0, CICLI], etichetta: 'cicli', tacche: [0, 10, 20, 30, 40] },
      y: { dom: [1, 1e13], log: true, etichetta: 'molecole', tacche: [1, 1e2, 1e4, 1e6, 1e8, 1e10, 1e12], fmt: pot },
      titolo: 'Numero di molecole in funzione dei cicli di PCR',
    });
    const strato = s('g');
    g.g.append(strato);
    const esito = h('p', { class: 'pc-esito', 'aria-live': 'polite' });
    const let_ = M.letture([
      { id: 'c30', etichetta: 'copie dopo 30 cicli' },
      { id: 'cs', etichetta: 'ciclo soglia, calcolo' },
      { id: 'rep', etichetta: 'ciclo soglia, repliche' },
      { id: 'cont', etichetta: 'una molecola estranea, ciclo soglia' },
    ]);

    function aggiorna() {
      strato.replaceChildren();
      const { X, Y } = g;
      strato.append(s('line', { x1: X(0), x2: X(CICLI), y1: Y(SOGLIA), y2: Y(SOGLIA), stroke: 'var(--w-fg2)', 'stroke-dasharray': '6 4' }));
      strato.append(s('text', { x: X(0.6), y: Y(SOGLIA) - 6, class: 'w-txt', fill: 'var(--w-fg2)', text: 'soglia di rilevazione' }));
      const pts = (v) => v.map((y, n) => [n, Math.max(1, y)]);
      const path = (v, attr) => {
        const d = pts(v).map(([x, y], i) => `${i ? 'L' : 'M'}${X(x).toFixed(1)} ${Y(y).toFixed(1)}`).join('');
        const p = s('path', { d, fill: 'none', 'stroke-linejoin': 'round', ...attr });
        strato.append(p);
        return p;
      };
      const r = M.rng(stato.seme * 7919 + 3);
      const reps = Array.from({ length: REPLICHE }, () => replica(r, stato.N0, stato.E));
      reps.forEach((v) => path(v, { stroke: 'var(--w-fg2)', 'stroke-width': 1.3, opacity: 0.85 }));
      const det = curva(stato.N0, stato.E);
      const cont = curva(1, stato.E);
      if (stato.N0 > 1) path(cont, { stroke: 'var(--calc-l)', 'stroke-width': 2, 'stroke-dasharray': '7 5' });
      path(det, { stroke: 'var(--w-acc)', 'stroke-width': 2.6 });
      const cs = cicloSoglia(det), cc = cicloSoglia(cont);
      const cr = reps.map(cicloSoglia).filter((x) => x !== null);
      const media = cr.reduce((a, b) => a + b, 0) / cr.length;
      const ds = Math.sqrt(cr.reduce((a, b) => a + (b - media) ** 2, 0) / Math.max(1, cr.length - 1));
      let_.imposta('c30', det[30] >= 1e9 ? `${num(det[30] / 1e9, 1)} miliardi` : det[30] >= 1e6 ? `${num(det[30] / 1e6, 1)} milioni` : num(det[30]));
      let_.imposta('cs', cs === null ? 'non raggiunta' : num(cs, 1));
      let_.imposta('rep', cr.length ? `${num(Math.min(...cr), 1)}–${num(Math.max(...cr), 1)}` : '–');
      let_.imposta('cont', cc === null ? 'non raggiunta' : num(cc, 1));
      g.svg.setAttribute('aria-label', `Curve di crescita della PCR su scala logaritmica. Da ${num(stato.N0)} molecole con efficienza ${num(stato.E, 2)} la soglia di un miliardo di molecole si supera al ciclo ${cs === null ? 'oltre 40' : num(cs, 1)}; una sola molecola estranea la supera al ciclo ${cc === null ? 'oltre 40' : num(cc, 1)}.`);
      const fatt = Math.log10(1 + stato.E);
      let t = `Con efficienza ${num(stato.E, 2)} ogni ciclo moltiplica per ${num(1 + stato.E, 2)}: servono ${num(1 / fatt, 1)} cicli per guadagnare un fattore 10. `;
      if (stato.N0 === 1) t += `Partendo da una molecola le repliche superano la soglia tra il ciclo ${num(Math.min(...cr), 1)} e il ${num(Math.max(...cr), 1)}: <b>il caso dei primi cicli sposta tutta la curva</b> (deviazione standard ${num(ds, 2)} cicli).`;
      else if (cs !== null && cc !== null) t += `Il campione supera la soglia al ciclo ${num(cs, 1)}, una sola molecola estranea al ciclo ${num(cc, 1)}: <b>appena ${num(cc - cs, 1)} cicli dopo</b>. ${cc <= CICLI ? 'A fine corsa anche la contaminazione dà un segnale pieno: senza una provetta di controllo senza DNA non la si riconosce.' : ''}`;
      else t += 'Con questa efficienza la soglia non si raggiunge in 40 cicli.';
      esito.innerHTML = t;
    }

    const sN = M.scelta({
      etichetta: 'Molecole all’inizio',
      valore: stato.N0,
      opzioni: [1, 10, 100, 1e4, 1e6].map((v) => ({ v, t: num(v) })),
      su: (v) => { stato.N0 = v; aggiorna(); },
    });
    const cE = M.cursore({ etichetta: 'Efficienza E', min: 0.5, max: 1, passo: 0.01, valore: stato.E, formato: (v) => num(v, 2), su: (v) => { stato.E = v; aggiorna(); } });
    const bN = M.bottone('Nuova estrazione', () => { stato.seme++; aggiorna(); }, { pieno: true });
    el.append(
      M.due(
        h('div', {}, M.palco(g.svg), h('p', { class: 'w-dida', html: 'Linea arancione: il calcolo. Linee sottili: otto repliche simulate dallo stesso punto di partenza. Tratteggio: una sola molecola estranea. Scala logaritmica: una retta vuol dire crescita esponenziale.' })),
        M.pannello(sN.el, cE.el, bN, let_.el, esito)
      ),
      M.nota('Calcolo e simulazione: a ogni ciclo ogni molecola è copiata con probabilità E, ridotta man mano che ci si avvicina a 10¹¹ molecole, dove i reagenti finiscono. Sotto le 10.000 molecole il numero di copie è estratto a caso; sopra, il caso conta poco e il calcolo è deterministico.')
    );
    aggiorna();
  });
})();
