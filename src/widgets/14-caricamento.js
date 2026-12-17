/* Sala XIV. Quante cellule in una goccia? Caricamento di Poisson: con λ cellule per goccia in media,
   P(k) = e^(−λ) λ^k / k!. Calcolo esatto (niente estrazioni): la griglia mostra 400 gocce ripartite secondo
   le frequenze attese (arrotondamento ai resti più grandi), il grafico le curve in funzione di λ.
   Confronto empirico: nota tecnica 10x Genomics CG000422 rev. A (2021), figura 3: circa 0,8% di multipletti
   ogni 1.000 cellule recuperate con Single Cell 3' v3.1 standard, circa 0,4% con la versione HT.
   Il numero di «gocce utili» (con perlina e recuperate) è un parametro del modello, non un dato del produttore:
   con circa 62.500 gocce utili la regola λ/2 riproduce lo 0,8% per mille. */
(function () {
  'use strict';
  const M = window.Moire;
  const { h, s, num } = M;
  const COL = 20, RIG = 20, NG = COL * RIG, LATO = 22, W = COL * LATO + 20, HG = RIG * LATO + 20;

  M.stile('14-caricamento', `
.cr-svg{width:100%;height:auto;display:block}
.cr-svg .vuota{fill:none;stroke:var(--w-riga);stroke-width:1}
.cr-svg .piena{fill:color-mix(in srgb,var(--w-fg) 8%,transparent);stroke:var(--w-fg2);stroke-width:1}
.cr-svg .multi{fill:color-mix(in srgb,var(--w-acc) 22%,transparent);stroke:var(--w-acc);stroke-width:1.6}
.cr-svg .cel{fill:var(--calc-l)}
.cr-svg .cel2{fill:var(--w-acc)}
.cr-palchi{display:grid;gap:14px}
.cr-leg{display:flex;flex-wrap:wrap;gap:6px 16px;font-size:14px;color:var(--w-fg2);margin:0}
.cr-leg i{display:inline-block;width:12px;height:12px;border-radius:50%;margin-right:6px;vertical-align:-1px}
.cr-esito{font-size:16px;line-height:1.45;margin:0}
.cr-esito b{color:var(--w-acc)}
`);

  // probabilità di Poisson
  const pois = (k, l) => { let p = Math.exp(-l); for (let i = 1; i <= k; i++) p *= l / i; return p; };
  // quota di multipletti tra le gocce che contengono almeno una cellula
  const multi = (l) => (l < 1e-9 ? 0 : (1 - Math.exp(-l) - l * Math.exp(-l)) / (1 - Math.exp(-l)));
  const pc = (x, c = 1) => `${num(100 * x, c)}%`;

  M.widget('14-caricamento', (el) => {
    const stato = { l: 0.1, D: 62500 };
    // griglia di gocce
    const griglia = s('svg', { viewBox: `0 0 ${W} ${HG}`, class: 'cr-svg', role: 'img' });
    // grafico delle curve
    const g = M.grafico({ w: 640, h: 300, x: { dom: [0, 1], etichetta: 'cellule per goccia in media (λ)', fmt: (v) => num(v, 1) }, y: { dom: [0, 50], etichetta: 'percentuale', fmt: (v) => `${num(v)}%` }, titolo: 'Gocce con una sola cellula e quota di multipletti tra le gocce piene, in funzione di λ' });
    const pti = (f) => Array.from({ length: 201 }, (_, i) => { const l = i / 200; return [l, 100 * f(l)]; });
    g.linea(pti((l) => pois(1, l)), { stroke: 'var(--calc-l)', 'stroke-width': 2.5 });
    g.linea(pti(multi), { stroke: 'var(--w-acc)', 'stroke-width': 2.5 });
    const etiA = s('text', { class: 'w-txt', x: g.X(0.4), y: g.Y(100 * pois(1, 0.4)) - 12, 'text-anchor': 'middle', fill: 'var(--calc-l)', text: 'gocce con una cellula' });
    const etiB = s('text', { class: 'w-txt', x: g.X(0.72), y: g.Y(100 * multi(0.72)) + 26, 'text-anchor': 'middle', fill: 'var(--w-acc)', text: 'multipletti tra le gocce piene' });
    const guida = s('line', { y1: g.Y(0), y2: g.Y(50), stroke: 'var(--w-fg)', 'stroke-width': 1, 'stroke-dasharray': '4 4' });
    const pA = s('circle', { r: 5, fill: 'var(--calc-l)' });
    const pB = s('circle', { r: 5, fill: 'var(--w-acc)' });
    g.g.append(etiA, etiB, guida, pA, pB);

    const esito = h('p', { class: 'cr-esito', 'aria-live': 'polite' });
    const let_ = M.letture([
      { id: 'vuote', etichetta: 'gocce vuote' },
      { id: 'una', etichetta: 'gocce con una cellula' },
      { id: 'multi', etichetta: 'multipletti tra le gocce piene' },
      { id: 'rec', etichetta: 'cellule recuperate (codici a barre)' },
      { id: 'mille', etichetta: 'multipletti ogni mille cellule recuperate' },
    ]);

    function disegnaGriglia(l) {
      // quante gocce con 0, 1, 2, ≥3 cellule su 400, arrotondando ai resti più grandi
      const p = [pois(0, l), pois(1, l), pois(2, l)];
      p.push(Math.max(0, 1 - p[0] - p[1] - p[2]));
      const esatti = p.map((x) => x * NG);
      const n = esatti.map(Math.floor);
      let resto = NG - n.reduce((a, b) => a + b, 0);
      esatti.map((x, i) => [x - Math.floor(x), i]).sort((a, b) => b[0] - a[0]).forEach(([, i]) => { if (resto > 0) { n[i]++; resto--; } });
      // le gocce piene sparse nella griglia in un ordine fisso (permutazione ripetibile)
      const ordine = Array.from({ length: NG }, (_, i) => i);
      const r = M.rng(2015);
      for (let i = NG - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [ordine[i], ordine[j]] = [ordine[j], ordine[i]]; }
      const tipo = new Uint8Array(NG);
      let k = 0;
      for (let c = 3; c >= 1; c--) for (let i = 0; i < n[c]; i++) tipo[ordine[k++]] = c;
      griglia.replaceChildren();
      for (let i = 0; i < NG; i++) {
        const cx = 10 + (i % COL) * LATO + LATO / 2, cy = 10 + Math.floor(i / COL) * LATO + LATO / 2;
        const t = tipo[i];
        griglia.append(s('circle', { cx, cy, r: 9.5, class: t === 0 ? 'vuota' : t === 1 ? 'piena' : 'multi' }));
        if (t === 1) griglia.append(s('circle', { cx, cy, r: 3.6, class: 'cel' }));
        if (t >= 2) {
          const off = t === 2 ? [[-3.6, 0], [3.6, 0]] : [[-3.6, 2.4], [3.6, 2.4], [0, -3.6]];
          for (const [dx, dy] of off) griglia.append(s('circle', { cx: cx + dx, cy: cy + dy, r: 3, class: 'cel2' }));
        }
      }
      griglia.setAttribute('aria-label', `Su 400 gocce: ${n[0]} vuote, ${n[1]} con una cellula, ${n[2]} con due, ${n[3]} con tre o più.`);
      return n;
    }

    function aggiorna() {
      const l = stato.l;
      const n = disegnaGriglia(l);
      const x = g.X(Math.min(l, 1));
      guida.setAttribute('x1', x); guida.setAttribute('x2', x);
      pA.setAttribute('cx', x); pA.setAttribute('cy', g.Y(100 * pois(1, l)));
      pB.setAttribute('cx', x); pB.setAttribute('cy', g.Y(100 * multi(l)));
      const m = multi(l);
      const rec = stato.D * (1 - Math.exp(-l));
      const perMille = m / (rec / 1000);
      let_.imposta('vuote', pc(pois(0, l)));
      let_.imposta('una', pc(pois(1, l)));
      let_.imposta('multi', pc(m));
      let_.imposta('rec', num(Math.round(rec / 10) * 10));
      let_.imposta('mille', pc(perMille, 2));
      const nVuote = n[0];
      esito.innerHTML = `Con λ = ${num(l, 2)} restano vuote <b>${nVuote} gocce su 400</b>, e tra quelle piene una su ${num(Math.max(1, Math.round(1 / Math.max(m, 1e-9))))} contiene più di una cellula. `
        + (l <= 0.3 ? 'Diluire riduce i doppietti, ma quasi tutto il chip lavora a vuoto.' : 'Più cellule si caricano, più ne escono, ma i doppietti crescono quasi in proporzione.');
    }

    const cl = M.cursore({ etichetta: 'Cellule per goccia in media (λ)', min: 0.01, max: 1, passo: 0.01, valore: stato.l, formato: (v) => num(v, 2), su: (v) => { stato.l = v; aggiorna(); } });
    const cD = M.cursore({ etichetta: 'Gocce utili nel canale (con perlina, recuperate)', min: 20000, max: 150000, passo: 2500, valore: stato.D, su: (v) => { stato.D = v; aggiorna(); } });

    const legenda = h('p', { class: 'cr-leg' },
      h('span', {}, h('i', { style: { border: '1px solid var(--w-riga)' } }), 'vuota'),
      h('span', {}, h('i', { style: { background: 'var(--calc-l)' } }), 'una cellula'),
      h('span', {}, h('i', { style: { background: 'var(--w-acc)' } }), 'due o più'));
    el.append(
      M.due(
        h('div', { class: 'cr-palchi' }, M.palco(griglia), legenda, M.palco(g.svg)),
        M.pannello(cl.el, cD.el, let_.el, esito)
      ),
      M.nota('Calcolo esatto con la distribuzione di Poisson: la griglia mostra come si ripartiscono in media 400 gocce. Le «gocce utili» sono un parametro del modello; con circa 62.500 il calcolo dà lo 0,8% di multipletti ogni mille cellule che una nota tecnica di 10x Genomics (2021) riporta per il suo saggio standard, misurato su miscele di cellule umane e di topo.')
    );
    aggiorna();
  });
})();
