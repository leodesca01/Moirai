/* Sala I. Hardy–Weinberg: dalle frequenze dei genotipi a quelle degli alleli e ritorno.
   Dati CALCOLATI. Popolazione infinita, generazioni separate, accoppiamento casuale.
   Con «gli aa non hanno figli» i genitori sono solo AA e Aa: q' = q / (1 + q). */
(function () {
  'use strict';
  const M = window.Moire;
  const { h, s, num } = M;

  M.stile('01-equilibrio', `
.eq-svg text{font:500 13px var(--mono);fill:var(--w-fg2)}
.eq-svg .w-asse text{font-size:13px}
.eq-c{fill:none;stroke-width:2.2}
.eq-AA{stroke:var(--mol-l)}.eq-Aa{stroke:var(--mis-l)}.eq-aa{stroke:var(--calc-l)}
.eq-svg text.eq-tAA{fill:var(--mol-l)}.eq-svg text.eq-tAa{fill:var(--mis-l)}.eq-svg text.eq-taa{fill:var(--calc-l)}
.eq-p{stroke:var(--w-bg);stroke-width:1.5}
.eq-p.eq-AA{fill:var(--mol-l)}.eq-p.eq-Aa{fill:var(--mis-l)}.eq-p.eq-aa{fill:var(--calc-l)}
.eq-v{fill:none;stroke-width:1.6;opacity:.75}
.eq-guida{stroke:var(--w-fg2);stroke-width:1;stroke-dasharray:3 4}
.eq-esito{font-size:16px;line-height:1.45;margin:0}
.eq-esito b{color:var(--w-acc)}
.eq-let .w-lettura span{text-transform:none;letter-spacing:.02em}
`);

  const forma = (tipo, x, y, r) =>
    tipo === 'AA' ? s('circle', { cx: x, cy: y, r })
    : tipo === 'Aa' ? s('rect', { x: x - r, y: y - r, width: 2 * r, height: 2 * r })
    : s('path', { d: `M${x} ${y - r * 1.25}L${x + r * 1.15} ${y + r * 0.85}L${x - r * 1.15} ${y + r * 0.85}Z` });

  M.widget('01-equilibrio', (el) => {
    const stato = { P0: 0.6, H0: 0, P: 0.6, H: 0, gen: 0, sel: 'no' };
    const palco = h('div', { style: { padding: '12px 10px 4px' } });
    const esito = h('p', { class: 'eq-esito', 'aria-live': 'polite' });
    // Il disegno prende la larghezza vera del riquadro: sul telefono i caratteri non rimpiccioliscono.
    let larga = 0;
    const larghezza = () => { const w = Math.floor(palco.clientWidth - 20); return w >= 260 ? Math.min(600, w) : 600; };
    const segui = (ridisegna) => { if (window.ResizeObserver) new ResizeObserver(() => { if (Math.abs(larghezza() - larga) >= 8) ridisegna(); }).observe(palco); };
    const let_ = M.letture([
      { id: 'q', etichetta: 'frequenza di a' },
      { id: 'H', etichetta: 'portatori Aa' },
      { id: 'Q', etichetta: 'omozigoti aa' },
      { id: 'nasc', etichetta: 'copie di a nei portatori' },
    ]);
    let_.el.classList.add('eq-let'); // le etichette restano in minuscolo: «a» e «A» sono due alleli diversi
    const perc = (x) => `${num(100 * x, 100 * x < 10 && x > 0 ? 1 : 0)}%`;

    function disegna() {
      const { P, H } = stato, Q = Math.max(0, 1 - P - H), q = Q + H / 2;
      larga = larghezza();
      const g = M.grafico({
        w: larga, h: larga < 480 ? 290 : 340, m: { t: 22, r: 18, b: 46, l: 44 },
        x: { dom: [0, 1], etichetta: 'frequenza dell’allele a', fmt: (v) => num(v, 1), n: 5 },
        y: { dom: [0, 1], etichetta: 'frequenza dei genotipi', fmt: (v) => num(v, 1), n: 5 },
      });
      g.svg.setAttribute('class', 'eq-svg');
      const pt = (f) => Array.from({ length: 81 }, (_, i) => [i / 80, f(i / 80)]);
      g.linea(pt((x) => (1 - x) ** 2), { class: 'eq-c eq-AA', stroke: null, 'stroke-width': null });
      g.linea(pt((x) => 2 * x * (1 - x)), { class: 'eq-c eq-Aa', stroke: null, 'stroke-width': null });
      g.linea(pt((x) => x * x), { class: 'eq-c eq-aa', stroke: null, 'stroke-width': null });
      g.g.append(s('text', { x: g.X(0.13), y: g.Y(0.9), class: 'eq-tAA', text: 'AA' }));
      g.g.append(s('text', { x: g.X(0.5), y: g.Y(0.56), 'text-anchor': 'middle', class: 'eq-tAa', text: 'Aa' }));
      g.g.append(s('text', { x: g.X(0.87), y: g.Y(0.9), 'text-anchor': 'end', class: 'eq-taa', text: 'aa' }));
      // composizione di partenza (vuota) e attuale (piena)
      const Q0 = Math.max(0, 1 - stato.P0 - stato.H0), q0 = Q0 + stato.H0 / 2;
      if (stato.gen > 0) for (const [t, v] of [['AA', stato.P0], ['Aa', stato.H0], ['aa', Q0]]) {
        const f = forma(t, g.X(q0), g.Y(v), 5.5);
        f.setAttribute('class', `eq-v eq-${t}`);
        g.g.append(f);
      }
      g.g.append(s('line', { x1: g.X(q), x2: g.X(q), y1: g.Y(0), y2: g.Y(1), class: 'eq-guida' }));
      for (const [t, v] of [['AA', P], ['Aa', H], ['aa', Q]]) {
        const f = forma(t, g.X(q), g.Y(v), 6.5);
        f.setAttribute('class', `eq-p eq-${t}`);
        g.g.append(f);
      }
      g.svg.setAttribute('aria-label', `Frequenze dei tre genotipi in funzione della frequenza dell’allele a. Popolazione alla generazione ${stato.gen}: AA ${perc(P)}, Aa ${perc(H)}, aa ${perc(Q)}.`);
      palco.replaceChildren(g.svg);
    }

    function aggiorna() {
      const { P, H } = stato, Q = Math.max(0, 1 - P - H), q = Q + H / 2, p = 1 - q;
      let_.imposta('q', num(q, 3));
      let_.imposta('H', perc(H));
      let_.imposta('Q', perc(Q));
      let_.imposta('nasc', H + 2 * Q > 0 ? perc(H / (H + 2 * Q)) : '–');
      const Q0 = Math.max(0, 1 - stato.P0 - stato.H0), q0 = Q0 + stato.H0 / 2;
      if (stato.gen === 0) {
        esito.innerHTML = Math.abs(H * H - 4 * P * Q) < 1e-9
          ? 'Questa popolazione è già all’equilibrio: i tre punti stanno sulle curve. Una generazione di incroci non la sposta.'
          : `Generazione 0. La popolazione <b>non è all’equilibrio</b>: i portatori Aa sono il ${perc(H)}, mentre con queste frequenze degli alleli dovrebbero essere il ${perc(2 * p * q)}. Falla incrociare.`;
      } else if (stato.sel === 'no') {
        esito.innerHTML = `Generazione ${stato.gen}. AA ${perc(P)}, Aa ${perc(H)}, aa ${perc(Q)}: i punti sono sulle curve e <b>non si muovono più</b>. La frequenza dell’allele a è rimasta ${num(q, 3)}.`;
      } else {
        esito.innerHTML = q <= 0
          ? `Generazione ${stato.gen}. L’allele a non c’è più.`
          : `Generazione ${stato.gen} senza figli per gli aa. La frequenza di a è scesa da ${num(q0, 3)} a <b>${num(q, 3)}</b>. Per dimezzarla ancora servono circa ${num(1 / q, 0)} generazioni: più l’allele è raro, più è al riparo nei portatori.`;
      }
      disegna();
    }

    function generazione() {
      let { P, H } = stato;
      if (stato.sel === 'si') {
        const tot = P + H;
        if (tot <= 0) return; // sono tutti aa: nessuno si riproduce
        P /= tot; H /= tot;
      }
      const p = P + H / 2, q = 1 - p;
      stato.P = p * p; stato.H = 2 * p * q; stato.gen++;
    }
    function daCapo() { stato.P = stato.P0; stato.H = stato.H0; stato.gen = 0; aggiorna(); }
    function componi(P, H) {
      stato.P0 = P; stato.H0 = H;
      cAA.valore = Math.round(100 * P); cAa.valore = Math.round(100 * H);
      daCapo();
    }

    const cAA = M.cursore({ etichetta: 'AA all’inizio', min: 0, max: 100, passo: 1, valore: 60, formato: (v) => `${num(v)}%`,
      su: (v) => { const H = Math.min(stato.H0, 1 - v / 100); componi(v / 100, H); } });
    const cAa = M.cursore({ etichetta: 'Aa all’inizio', min: 0, max: 100, passo: 1, valore: 0, formato: (v) => `${num(v)}%`,
      su: (v) => { const P = Math.min(stato.P0, 1 - v / 100); componi(P, v / 100); } });
    const esempi = h('div', { class: 'w-seg', role: 'group', 'aria-label': 'Popolazioni di esempio' },
      [['Due linee pure', 0.6, 0], ['Dominante raro', 0, 0.02], ['Recessivo raro', 0.81, 0.18]].map(([t, P, H]) => h('button', { type: 'button', text: t, on: { click: () => componi(P, H) } })));
    const sel = M.scelta({
      etichetta: 'Selezione',
      valore: 'no',
      opzioni: [{ v: 'no', t: 'Nessuna' }, { v: 'si', t: 'Gli aa non hanno figli' }],
      su: (v) => { stato.sel = v; daCapo(); },
    });
    const azioni = h('div', { class: 'w-seg' },
      M.bottone('Una generazione', () => { generazione(); aggiorna(); }, { pieno: true }),
      M.bottone('Dieci generazioni', () => { for (let i = 0; i < 10; i++) generazione(); aggiorna(); }),
      M.bottone('Da capo', daCapo));

    el.append(
      M.due(
        h('div', {}, M.palco(palco), h('p', { class: 'w-dida', html: 'Le tre curve sono le proporzioni di equilibrio: p² per AA (cerchio), 2pq per Aa (quadrato), q² per aa (triangolo). I simboli pieni sono la popolazione di adesso, quelli vuoti la composizione di partenza.' })),
        M.pannello(cAA.el, cAa.el, h('div', { class: 'w-campo' }, h('span', { class: 'w-lab', text: 'Esempi' }), esempi), sel.el, azioni, let_.el, esito)
      )
    );
    aggiorna();
    segui(disegna);
  });
})();
