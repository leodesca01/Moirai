/* Sala IV. Meselson e Stahl (1958): tre ipotesi sulla replicazione, una centrifuga per scegliere.
   Le frazioni previste valgono per una coltura in crescita esponenziale non sincronizzata,
   passata dall'azoto pesante (15N) a quello leggero (14N) al tempo zero. */
(function () {
  'use strict';
  const M = window.Moire;
  const { h, s, num } = M;

  const LEGGERO = 1.710, IBRIDO = 1.717, PESANTE = 1.724; // densità di galleggiamento in CsCl, g/cm³
  const D0 = 1.700, D1 = 1.734, SIGMA = 0.0011;
  const CAMPIONI = [0, 0.3, 0.7, 1.0, 1.1, 1.5, 1.9, 2.5, 3.0, 4.1]; // generazioni fotografate nell'articolo

  // bande previste: elenco di [densità, frazione del DNA]
  function bande(ipotesi, t) {
    const due = 2 ** t;
    if (ipotesi === 'semi') {
      if (t <= 1) return [[PESANTE, (2 - due) / due], [IBRIDO, (2 * (due - 1)) / due]];
      return [[IBRIDO, 2 / due], [LEGGERO, 1 - 2 / due]];
    }
    if (ipotesi === 'cons') return [[PESANTE, 1 / due], [LEGGERO, 1 - 1 / due]];
    return [[LEGGERO + (PESANTE - LEGGERO) / due, 1]]; // dispersiva: una sola banda che scivola
  }
  const profilo = (bb, d) => bb.reduce((a, [m, f]) => a + f * Math.exp(-((d - m) ** 2) / (2 * SIGMA * SIGMA)), 0);

  M.stile('04-meselson-stahl', `
.ms-svg text{font:500 12px var(--mono);fill:var(--w-fg2)}
.ms-svg .ms-tit{fill:var(--w-fg);font-weight:600;letter-spacing:.04em}
.ms-striscia{fill:#D9D5CB}
.ms-traccia{fill:none;stroke-width:2}
.ms-prev{stroke:var(--w-acc)}
.ms-oss{stroke:var(--w-fg)}
.ms-tacca{stroke:var(--w-fg2);stroke-width:1}
.ms-mol line{stroke-width:5;stroke-linecap:round}
.ms-p{stroke:var(--w-acc)}
.ms-l{stroke:var(--w-fg2)}
.ms-esito{font-size:16px;line-height:1.45;margin:0}
.ms-esito b{color:var(--w-acc)}
`);

  M.widget('04-meselson-stahl', (el) => {
    const stato = { ipotesi: 'semi', t: 0 };
    const W = 640, H = 396, X0 = 150, X1 = 620;
    const X = (d) => X0 + ((d - D0) / (D1 - D0)) * (X1 - X0);
    const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, class: 'ms-svg', role: 'img' });
    const N = 150;
    const mkStriscia = (y, titolo) => {
      const g = s('g');
      g.append(s('text', { x: 0, y: y + 22, class: 'ms-tit', text: titolo }));
      g.append(s('rect', { x: X0, y, width: X1 - X0, height: 36, rx: 3, class: 'ms-striscia' }));
      const col = [];
      for (let i = 0; i < N; i++) {
        const r = s('rect', { x: X0 + (i * (X1 - X0)) / N, y, width: (X1 - X0) / N + 0.6, height: 36, fill: '#0c0c0d', opacity: 0 });
        col.push(r);
        g.append(r);
      }
      svg.append(g);
      return col;
    };
    const colPrev = mkStriscia(26, 'PREVISTO');
    const colOss = mkStriscia(74, 'OSSERVATO');
    // assi e riferimenti di densità
    for (const [d, nome] of [[LEGGERO, '¹⁴N leggero'], [IBRIDO, 'ibrido'], [PESANTE, '¹⁵N pesante']]) {
      svg.append(s('line', { x1: X(d), x2: X(d), y1: 114, y2: 250, class: 'ms-tacca', 'stroke-dasharray': '2 4' }));
      svg.append(s('text', { x: X(d), y: 16, 'text-anchor': 'middle', text: nome }));
      svg.append(s('text', { x: X(d), y: 266, 'text-anchor': 'middle', text: num(d, 3) }));
    }
    svg.append(s('text', { x: X1, y: 284, 'text-anchor': 'end', text: 'densità in cloruro di cesio, g/cm³ →' }));
    svg.append(s('text', { x: 0, y: 150, class: 'ms-tit', text: 'DENSITOMETRO' }));
    const trPrev = s('path', { class: 'ms-traccia ms-prev' });
    const trOss = s('path', { class: 'ms-traccia ms-oss', 'stroke-dasharray': '5 4' });
    svg.append(trOss, trPrev);
    svg.append(s('text', { x: 0, y: 322, class: 'ms-tit', text: 'MOLECOLE' }));
    const mol = s('g', { class: 'ms-mol' });
    svg.append(mol);

    const esito = h('p', { class: 'ms-esito', 'aria-live': 'polite' });
    const let_ = M.letture([
      { id: 'p', etichetta: 'pesante' },
      { id: 'i', etichetta: 'ibrido' },
      { id: 'l', etichetta: 'leggero' },
    ]);

    function traccia(bb) {
      let d = '';
      for (let i = 0; i <= 235; i++) {
        const dens = D0 + ((D1 - D0) * i) / 235;
        d += `${i ? 'L' : 'M'}${X(dens).toFixed(1)} ${(246 - 118 * Math.min(1, profilo(bb, dens))).toFixed(1)}`;
      }
      return d;
    }
    function molecole() {
      mol.replaceChildren();
      const g = Math.min(3, Math.round(stato.t));
      const n = 2 ** g;
      // ogni molecola: due filamenti; 'P' pesante, 'L' leggero, 'M' misto
      let fil = [['P', 'P']];
      for (let k = 0; k < g; k++) {
        const nuovo = [];
        for (const [a, b] of fil) {
          if (stato.ipotesi === 'semi') nuovo.push([a, 'L'], [b, 'L']);
          else if (stato.ipotesi === 'cons') nuovo.push([a, b], ['L', 'L']);
          else nuovo.push(['M', 'M'], ['M', 'M']);
        }
        fil = nuovo;
      }
      const passo = Math.min(58, (X1 - X0) / n);
      fil.forEach(([a, b], i) => {
        const x = X0 + i * passo;
        [a, b].forEach((f, j) => {
          const y = 310 + j * 11;
          if (f === 'M') {
            const quota = 1 / 2 ** g; // parte pesante rimasta
            const lung = passo - 14;
            for (let q = 0; q < 6; q++) {
              const pes = q / 6 < quota || (g === 0);
              mol.append(s('line', { x1: x + (lung * q) / 6, x2: x + (lung * (q + 0.62)) / 6, y1: y, y2: y, class: (q + j) % Math.max(2, Math.round(1 / quota)) === 0 ? 'ms-p' : 'ms-l' }));
            }
          } else mol.append(s('line', { x1: x, x2: x + passo - 14, y1: y, y2: y, class: f === 'P' ? 'ms-p' : 'ms-l' }));
        });
      });
      mol.append(s('text', { x: X0, y: 352, text: `generazione ${g}: ${n} ${n === 1 ? 'molecola' : 'molecole'} per ognuna di partenza · in colore il ¹⁵N` }));
    }
    function aggiorna() {
      const prev = bande(stato.ipotesi, stato.t), oss = bande('semi', stato.t);
      for (let i = 0; i < N; i++) {
        const dens = D0 + ((D1 - D0) * (i + 0.5)) / N;
        colPrev[i].setAttribute('opacity', Math.min(0.94, profilo(prev, dens) * 1.25).toFixed(3));
        colOss[i].setAttribute('opacity', Math.min(0.94, profilo(oss, dens) * 1.25).toFixed(3));
      }
      trPrev.setAttribute('d', traccia(prev));
      trOss.setAttribute('d', traccia(oss));
      molecole();
      const fr = { p: 0, i: 0, l: 0 };
      if (stato.ipotesi === 'disp') {
        let_.imposta('p', '–'); let_.imposta('l', '–');
        let_.imposta('i', `1 banda a ${num(prev[0][0], 3)}`);
      } else {
        for (const [d, f] of prev) fr[d === PESANTE ? 'p' : d === IBRIDO ? 'i' : 'l'] = f;
        for (const k of ['p', 'i', 'l']) let_.imposta(k, `${num(fr[k] * 100, 0)}%`);
      }
      const t = stato.t;
      esito.innerHTML =
        stato.ipotesi === 'semi'
          ? 'Previsione e lastra coincidono a ogni generazione. <b>La replicazione è semiconservativa</b>: ogni molecola figlia tiene un filamento vecchio e ne riceve uno nuovo.'
          : t < 0.25
          ? 'All’inizio tutte le ipotesi prevedono la stessa cosa: una sola banda pesante. Fai passare il tempo.'
          : stato.ipotesi === 'cons'
          ? 'L’ipotesi conservativa prevede due bande, pesante e leggera, e <b>mai una banda ibrida</b>. La lastra dopo una generazione mostra solo l’ibrido: ipotesi scartata.'
          : t <= 1.15
          ? 'Fino alla prima generazione l’ipotesi dispersiva regge quasi: una banda intermedia c’è davvero. Vai avanti.'
          : 'L’ipotesi dispersiva prevede <b>una sola banda che scivola</b> verso il leggero. La lastra ne mostra due, ferme: ibrido e leggero. Ipotesi scartata.';
      svg.setAttribute('aria-label', `Bande di densità previste dall'ipotesi scelta e osservate nel 1958, dopo ${num(t, 1)} generazioni.`);
    }

    const ip = M.scelta({
      etichetta: 'Ipotesi',
      valore: 'semi',
      opzioni: [
        { v: 'semi', t: 'Semiconservativa' },
        { v: 'cons', t: 'Conservativa' },
        { v: 'disp', t: 'Dispersiva' },
      ],
      su: (v) => { stato.ipotesi = v; aggiorna(); },
    });
    const gen = M.cursore({ etichetta: 'Generazioni dopo il passaggio a ¹⁴N', min: 0, max: 4.1, passo: 0.1, valore: 0, formato: (v) => num(v, 1), su: (v) => { stato.t = v; aggiorna(); } });
    const salti = h('div', { class: 'w-seg', role: 'group', 'aria-label': 'Campioni fotografati nel 1958' }, CAMPIONI.map((c) => h('button', { type: 'button', text: num(c, 1), on: { click: () => { stato.t = c; gen.valore = c; aggiorna(); } } })));

    el.append(
      M.due(
        h('div', {}, M.palco(h('div', { style: { padding: '14px 14px 6px' } }, svg)), h('p', { class: 'w-dida', html: 'Linea piena: ciò che l’ipotesi scelta prevede. Linea tratteggiata: ciò che Meselson e Stahl fotografarono. Le forme delle bande sono schematiche; le posizioni e le proporzioni seguono l’articolo.' })),
        M.pannello(ip.el, gen.el, h('div', { class: 'w-campo' }, h('span', { class: 'w-lab', text: 'I campioni dell’articolo' }), salti), let_.el, esito)
      )
    );
    aggiorna();
  });
})();
