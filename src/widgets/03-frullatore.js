/* Sala III. Il frullatore di Hershey e Chase.
   Dati storici: Hershey A.D., Chase M. (1952) J. Gen. Physiol. 36, 39–56, figura 1.
   I punti sono letti sul grafico pubblicato, con una griglia calibrata sugli assi: incertezza di circa
   un punto percentuale in ordinata e di qualche secondo in ascissa. Zolfo 35 e sopravvivenza dei batteri
   infettati vengono dallo stesso esperimento; il fosforo 32 da un esperimento parallelo, misurato a
   0, 2, 4 e 8 minuti. Negli altri istanti il fosforo è una stima lineare tra due misure e viene segnalato. */
(function () {
  'use strict';
  const M = window.Moire;
  const { h, s, num } = M;
  const T = [0, 0.33, 0.6, 1.45, 2, 4, 8]; // minuti di agitazione
  const ORA = ['0', 'circa 0,3', 'circa 0,6', 'circa 1,5', '2', '4', '8'];
  const S35 = [4, 42, 57, 72, 76, 78, 80]; // % di zolfo nel liquido
  const VIVI = [100, 107, 99, 111, 86, 94, 94]; // % di batteri infettati che danno ancora fagi
  const P32 = [[0, 15], [2, 29], [4, 33], [8, 35]]; // % di fosforo nel liquido
  function fosforo(t) {
    for (let i = 0; i < P32.length; i++) if (P32[i][0] === t) return { v: P32[i][1], misurato: true };
    const i = P32.findIndex((p) => p[0] > t);
    const [t0, v0] = P32[i - 1], [t1, v1] = P32[i];
    return { v: v0 + ((v1 - v0) * (t - t0)) / (t1 - t0), misurato: false };
  }

  M.stile('03-frullatore', `
.fr-s{color:var(--w-acc)}
.fr-p{color:var(--mol-l)}
.fr-v{color:var(--w-fg2)}
.fr-ora{stroke:var(--w-fg);stroke-width:1;stroke-dasharray:3 4}
.fr-et{font:500 calc(11.5px*var(--zoom,1)) var(--mono)}
.fr-tubo{fill:none;stroke:var(--w-fg2);stroke-width:1.5}
.fr-prov text{font:500 12px var(--mono);fill:var(--w-fg2)}
.fr-prov .fr-tit{fill:var(--w-fg);font-weight:600}
.fr-prov .fr-num{fill:var(--w-fg);font-size:13px}
.fr-esito{font-size:16px;line-height:1.45;margin:0}
.fr-esito b{color:var(--w-acc)}
`);

  M.widget('03-frullatore', (el) => {
    let k = 0;
    const g = M.grafico({ w: 560, h: 340, m: { t: 40, r: 16, b: 44, l: 44 }, x: { dom: [0, 8], tacche: [0, 1, 2, 3, 4, 5, 6, 7, 8], etichetta: 'minuti nel frullatore' }, y: { dom: [0, 120], tacche: [0, 20, 40, 60, 80, 100, 120] }, titolo: 'Zolfo e fosforo radioattivi nel liquido e batteri ancora capaci di produrre fagi, in funzione del tempo di agitazione' });
    const serie = (punti, cls, vuoto, tratteggio) => {
      const grp = s('g', { class: cls });
      grp.append(s('path', { d: punti.map((p, i) => `${i ? 'L' : 'M'}${g.X(p[0]).toFixed(1)} ${g.Y(p[1]).toFixed(1)}`).join(''), fill: 'none', stroke: 'currentColor', 'stroke-width': 2, 'stroke-dasharray': tratteggio || null }));
      for (const p of punti) grp.append(s('circle', { cx: g.X(p[0]), cy: g.Y(p[1]), r: 4.5, fill: vuoto ? 'var(--w-bg)' : 'currentColor', stroke: 'currentColor', 'stroke-width': 1.8 }));
      g.g.append(grp);
    };
    serie(T.map((t, i) => [t, VIVI[i]]), 'fr-v', true, '2 5');
    serie(P32, 'fr-p', true);
    serie(T.map((t, i) => [t, S35[i]]), 'fr-s', false);
    g.g.append(
      // l'etichetta dell'asse sta più in basso di quella di M.grafico: quando il testo si ingrandisce non esce dal disegno
      s('text', { class: 'w-txt', x: 4, y: 20, text: '% del totale' }),
      s('text', { class: 'fr-et fr-v', x: g.X(8) - 12, y: g.Y(104), 'text-anchor': 'end', fill: 'currentColor', text: 'batteri che danno ancora fagi' }),
      s('text', { class: 'fr-et fr-s', x: g.X(8) - 12, y: g.Y(66), 'text-anchor': 'end', fill: 'currentColor', text: '³⁵S nel liquido (proteina)' }),
      s('text', { class: 'fr-et fr-p', x: g.X(8) - 12, y: g.Y(21), 'text-anchor': 'end', fill: 'currentColor', text: '³²P nel liquido (DNA)' })
    );
    const ora = s('line', { class: 'fr-ora', y1: g.Y(0), y2: g.Y(120) });
    g.g.append(ora);

    // le due provette dopo la centrifuga
    const W = 300, H = 190;
    const prov = s('svg', { viewBox: `0 0 ${W} ${H}`, class: 'fr-prov', role: 'img' });
    const provetta = (x, titolo, colore) => {
      const y0 = 30, y1 = 130, y2 = 176; // orlo, confine tra liquido e fondo, punta
      const liquido = s('path', { d: `M${x - 20} ${y0 + 8}H${x + 20}V${y1}H${x - 20}Z`, fill: colore });
      const fondo = s('path', { d: `M${x - 20} ${y1}H${x + 20}V${y2 - 20}a20 20 0 0 1 -40 0Z`, fill: colore });
      const tL = s('text', { class: 'fr-num', x: x + 30, y: 84 }), tF = s('text', { class: 'fr-num', x: x + 30, y: 158 });
      prov.append(liquido, fondo,
        s('path', { class: 'fr-tubo', d: `M${x - 24} ${y0}H${x + 24}M${x - 20} ${y0}V${y2 - 20}a20 20 0 0 0 40 0V${y0}M${x - 20} ${y1}H${x + 20}` }),
        s('text', { class: 'fr-tit', x, y: 16, 'text-anchor': 'middle', text: titolo }),
        s('text', { x: x + 30, y: 68, text: 'liquido' }), tL, s('text', { x: x + 30, y: 142, text: 'fondo' }), tF);
      return (fuori) => {
        liquido.setAttribute('opacity', (0.06 + 0.9 * fuori).toFixed(2));
        fondo.setAttribute('opacity', (0.06 + 0.9 * (1 - fuori)).toFixed(2));
        tL.textContent = `${num(fuori * 100, 0)}%`; tF.textContent = `${num((1 - fuori) * 100, 0)}%`;
      };
    };
    const pS = provetta(48, '³⁵S · proteina', 'var(--w-acc)'), pP = provetta(198, '³²P · DNA', 'var(--mol-l)');

    const let_ = M.letture([
      { id: 's', etichetta: 'zolfo nel liquido' },
      { id: 'p', etichetta: 'fosforo nel liquido' },
      { id: 'v', etichetta: 'batteri produttivi' },
    ]);
    const esito = h('p', { class: 'fr-esito', 'aria-live': 'polite' });
    function aggiorna() {
      const t = T[k], f = fosforo(t);
      ora.setAttribute('x1', g.X(t)); ora.setAttribute('x2', g.X(t));
      pS(S35[k] / 100); pP(f.v / 100);
      let_.imposta('s', `${S35[k]}%`);
      let_.imposta('p', `${num(f.v, 0)}%${f.misurato ? '' : ' *'}`);
      let_.imposta('v', `${VIVI[k]}%`);
      prov.setAttribute('aria-label', `Dopo ${ORA[k]} minuti: zolfo, ${S35[k]}% nel liquido e ${100 - S35[k]}% sul fondo con i batteri; fosforo, ${num(f.v, 0)}% nel liquido e ${num(100 - f.v, 0)}% sul fondo.`);
      esito.innerHTML = k === 0
        ? 'Frullatore spento. I fagi sono attaccati ai batteri: quasi tutto lo zolfo e l’85% del fosforo vanno sul fondo insieme a loro.'
        : `Dopo ${ORA[k]} minuti il frullatore ha staccato <b>il ${S35[k]}% dello zolfo</b>, mentre <b>il ${num(100 - f.v, 0)}% del fosforo</b> è ancora sul fondo con i batteri${f.misurato ? '' : ' (* stima tra due misure)'}. E i batteri continuano a produrre virus.`;
    }
    const tempo = M.cursore({ etichetta: 'Tempo di agitazione', min: 0, max: T.length - 1, passo: 1, valore: 0, formato: (v) => `${ORA[v]} min`, su: (v) => { k = v; aggiorna(); } });

    el.append(
      M.due(
        h('div', {},
          M.palco(h('div', { style: { padding: '12px 10px 4px' } }, g.svg)),
          h('p', { class: 'w-dida', html: 'Punti pieni: zolfo. Punti vuoti a linea continua: fosforo. Linea punteggiata: batteri infettati che danno ancora fagi, rispetto all’inizio.' })
        ),
        M.pannello(tempo.el, prov, let_.el, esito)
      ),
      M.nota('Dati: Hershey e Chase 1952, figura 1, letti sul grafico pubblicato. Zolfo e sopravvivenza vengono dallo stesso esperimento, il fosforo da uno parallelo misurato a 0, 2, 4 e 8 minuti: negli altri istanti il valore con l’asterisco è una stima lineare tra due misure. I valori oltre 100 per i batteri riflettono la dispersione dei conteggi.')
    );
    aggiorna();
  });
})();
