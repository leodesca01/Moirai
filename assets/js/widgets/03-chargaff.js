/* Sala III. Le regole di Chargaff: composizione in basi di venti preparati di DNA.
   Dati storici, in moli per 100 moli di fosforo, trascritti dalle tabelle originali:
   - Chargaff E., Vischer E., Doniger R., Green C., Misani F. (1949) J. Biol. Chem. 177, 405–416, tabella IV
     (timo di vitello, preparati 1–3; milza di bue, preparati 4–5);
   - Vischer E., Zamenhof S., Chargaff E. (1949) J. Biol. Chem. 177, 429–438 (bacillo tubercolare aviario, lievito);
   - Daly M.M., Allfrey V.G., Mirsky A.E. (1950) J. Gen. Physiol. 33, 497–510, tabella I (tredici preparati).
   Le percentuali mostrate sono riportate a 100 sul totale delle basi recuperate. */
(function () {
  'use strict';
  const M = window.Moire;
  const { h, s, num } = M;
  const C49 = 'Chargaff 1949', M50 = 'Mirsky 1950';
  const PREP = [
    { n: 'Timo di vitello, preparato 1', f: C49, A: 28.7, G: 19.0, C: 16.4, T: 25.8 },
    { n: 'Timo di vitello, preparato 2', f: C49, A: 26.4, G: 20.7, C: 16.4, T: 24.9 },
    { n: 'Timo di vitello, preparato 3', f: C49, A: 28.4, G: 23.7, C: 18.0, T: 23.6 },
    { n: 'Milza di bue, preparato 4', f: C49, A: 24.5, G: 19.8, C: 15.2, T: 23.5 },
    { n: 'Milza di bue, preparato 5', f: C49, A: 25.9, G: 20.5, C: 17.2, T: 24.3 },
    { n: 'Bacillo tubercolare aviario', f: C49, A: 12.1, G: 28.0, C: 25.6, T: 10.6 },
    { n: 'Lievito', f: C49, A: 23.5, G: 13.6, C: 13.1, T: 24.6 },
    { n: 'Timo di vitello I', f: M50, A: 27.6, G: 23.5, T: 28.0, C: 19.7 },
    { n: 'Timo di vitello II', f: M50, A: 26.6, G: 21.7, T: 28.6, C: 20.1 },
    { n: 'Timo di vitello (desossicolato)', f: M50, A: 28.1, G: 23.5, T: 28.2, C: 20.4 },
    { n: 'Rene di vitello', f: M50, A: 27.4, G: 21.9, T: 27.3, C: 20.3 },
    { n: 'Milza di cavallo', f: M50, A: 28.3, G: 21.9, T: 26.3, C: 19.2 },
    { n: 'Milza di pecora', f: M50, A: 26.0, G: 20.7, T: 26.6, C: 19.6 },
    { n: 'Globuli rossi di pollo', f: M50, A: 27.0, G: 19.2, T: 27.4, C: 20.1 },
    { n: 'Globuli rossi di tartaruga', f: M50, A: 29.9, G: 22.9, T: 29.1, C: 22.2 },
    { n: 'Sperma di trota', f: M50, A: 29.4, G: 22.2, T: 27.1, C: 19.9 },
    { n: 'Testicoli di alosa', f: M50, A: 26.4, G: 20.3, T: 27.2, C: 19.0 },
    { n: 'Sperma di riccio di mare', f: M50, A: 26.7, G: 18.3, T: 30.8, C: 18.1 },
    { n: 'Germe di grano', f: M50, A: 27.4, G: 23.6, T: 27.0, C: 16.4 },
    { n: 'Pneumococco di tipo III', f: M50, A: 27.6, G: 19.0, T: 29.2, C: 16.7 },
  ];
  for (const p of PREP) { p.tot = p.A + p.G + p.C + p.T; for (const b of 'AGCT') p['p' + b] = (100 * p[b]) / p.tot; }
  const NOME = { A: 'adenina', T: 'timina', G: 'guanina', C: 'citosina' };

  M.stile('03-chargaff', `
.ch-graf{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:4px;padding:10px 8px 4px}
.ch-graf text.ch-v{fill:var(--w-fg);font-weight:600}
.ch-tetra{stroke:var(--w-fg);stroke-width:1.2;stroke-dasharray:5 4}
.ch-diag{stroke:var(--w-fg2);stroke-width:1.2}
.ch-p{opacity:.5;cursor:pointer}
.ch-p.sel{opacity:1;stroke:var(--w-fg);stroke-width:2}
.ch-esito{font-size:16px;line-height:1.45;margin:0}
.ch-esito b{color:var(--w-acc)}
`);

  M.widget('03-chargaff', (el) => {
    let scelto = 0;
    // 1. le quattro basi del preparato scelto
    const g1 = M.grafico({ w: 330, h: 270, m: { t: 22, r: 10, b: 40, l: 34 }, x: { dom: [0, 4], tacche: [] }, y: { dom: [0, 40], tacche: [0, 10, 20, 30, 40], etichetta: '% delle basi' }, titolo: 'Composizione in basi' });
    const ORD = ['A', 'T', 'G', 'C'];
    const barre = ORD.map((b, i) => {
      const r = s('rect', { x: g1.X(i + 0.16), width: g1.X(0.68) - g1.X(0), fill: `var(--n${b})`, rx: 2 });
      const v = s('text', { class: 'w-txt ch-v', x: g1.X(i + 0.5), 'text-anchor': 'middle' });
      g1.g.append(r, v, s('text', { class: 'w-txt', x: g1.X(i + 0.5), y: g1.h - g1.m.b + 18, 'text-anchor': 'middle', text: NOME[b] }));
      return { r, v, b };
    });
    g1.g.append(s('line', { class: 'ch-tetra', x1: g1.X(0), x2: g1.X(4), y1: g1.Y(25), y2: g1.Y(25) }), s('text', { class: 'w-txt ch-v', x: g1.m.l - 8, y: g1.Y(25) + 4, 'text-anchor': 'end', text: '25' }));
    // 2. tutti i preparati: A contro T, G contro C
    const g2 = M.grafico({ w: 330, h: 270, m: { t: 22, r: 12, b: 40, l: 34 }, x: { dom: [8, 34], tacche: [10, 20, 30], etichetta: '% di A (cerchi) o di G (rombi)' }, y: { dom: [8, 34], tacche: [10, 20, 30], etichetta: '% di T o di C' }, titolo: 'Adenina contro timina, guanina contro citosina, in venti preparati' });
    g2.g.append(s('line', { class: 'ch-diag', x1: g2.X(8), y1: g2.Y(8), x2: g2.X(34), y2: g2.Y(34) }));
    g2.g.append(s('path', { class: 'ch-tetra', d: `M${g2.X(25) - 6} ${g2.Y(25)}h12M${g2.X(25)} ${g2.Y(25) - 6}v12` }));
    const punti = PREP.map((p, i) => {
      const su = { click: () => { scelto = i; sel.valore = String(i); aggiorna(); } };
      const a = s('circle', { class: 'ch-p', cx: g2.X(p.pA), cy: g2.Y(p.pT), r: 5, fill: 'var(--nA)', on: su });
      const x = g2.X(p.pG), y = g2.Y(p.pC);
      const g = s('path', { class: 'ch-p', d: `M${x} ${y - 6}l6 6l-6 6l-6 -6z`, fill: 'var(--nG)', on: su });
      g2.g.append(a, g);
      return [a, g];
    });
    const let_ = M.letture([
      { id: 'at', etichetta: 'A / T' },
      { id: 'gc', etichetta: 'G / C' },
      { id: 'pp', etichetta: 'purine / pirimidine' },
      { id: 'atgc', etichetta: '(A+T) / (G+C)' },
      { id: 'rec', etichetta: 'basi recuperate' },
    ]);
    const esito = h('p', { class: 'ch-esito', 'aria-live': 'polite' });

    function aggiorna() {
      const p = PREP[scelto];
      for (const { r, v, b } of barre) {
        const val = p['p' + b];
        r.setAttribute('y', g1.Y(val)); r.setAttribute('height', g1.Y(0) - g1.Y(val));
        v.setAttribute('y', g1.Y(val) - 6); v.textContent = num(val, 1);
      }
      punti.forEach((pp, i) => pp.forEach((e) => { e.classList.toggle('sel', i === scelto); if (i === scelto) e.parentNode.append(e); }));
      const at = p.A / p.T, gc = p.G / p.C, atgc = (p.A + p.T) / (p.G + p.C);
      let_.imposta('at', num(at, 2));
      let_.imposta('gc', num(gc, 2));
      let_.imposta('pp', num((p.A + p.G) / (p.C + p.T), 2));
      let_.imposta('atgc', num(atgc, 2));
      let_.imposta('rec', `${num(p.tot, 0)}%`);
      g1.svg.setAttribute('aria-label', `${p.n}: adenina ${num(p.pA, 1)}%, timina ${num(p.pT, 1)}%, guanina ${num(p.pG, 1)}%, citosina ${num(p.pC, 1)}% delle basi recuperate. Il tetranucleotide ne prevede 25 ciascuna.`);
      const lontano = Math.max(...ORD.map((b) => Math.abs(p['p' + b] - 25)));
      esito.innerHTML = `${p.n} (${p.f === C49 ? 'laboratorio di Chargaff, 1949' : 'laboratorio di Mirsky, 1950'}). Una base si scosta dal 25% di <b>${num(lontano, 1)} punti</b>: il tetranucleotide non regge. Ma A/T = ${num(at, 2)} e G/C = ${num(gc, 2)} restano vicini a 1, mentre (A+T)/(G+C) = ${num(atgc, 2)} è libero di cambiare da una specie all’altra.`;
    }
    const sel = M.menu({ etichetta: 'Preparato', valore: '0', opzioni: PREP.map((p, i) => ({ v: String(i), t: `${p.n} · ${p.f}` })), su: (v) => { scelto = +v; aggiorna(); } });

    el.append(
      M.due(
        h('div', {},
          M.palco(h('div', { class: 'ch-graf' }, g1.svg, g2.svg)),
          h('p', { class: 'w-dida', html: 'A sinistra la linea tratteggiata segna il 25% del tetranucleotide. A destra ogni preparato compare due volte: un cerchio per la coppia adenina–timina, un rombo per guanina–citosina. La croce tratteggiata è il punto in cui il tetranucleotide li vorrebbe tutti.' })
        ),
        M.pannello(sel.el, let_.el, esito)
      ),
      M.nota('Valori pubblicati in moli per 100 moli di fosforo e qui riportati a 100 sul totale recuperato. Fonti: Chargaff e colleghi 1949, tabella IV; Vischer, Zamenhof e Chargaff 1949; Daly, Allfrey e Mirsky 1950, tabella I.')
    );
    aggiorna();
  });
})();
