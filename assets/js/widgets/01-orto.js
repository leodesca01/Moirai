// @richiede stat
/* Sala I. L'orto di Mendel: l'incrocio tra ibridi, a uno o a due caratteri, tirato a sorte.
   Dati SIMULATI: ogni seme riceve da ciascun genitore ibrido uno dei due alleli con probabilità 1/2.
   I rombi sono conteggi STORICI, presi da G. Mendel, «Versuche über Pflanzen-Hybriden»,
   Verh. naturf. Ver. Brünn 4 (1866), 3–47, nella traduzione inglese di W. Bateson:
   - le prime dieci piante dell'esperimento 1 (forma del seme) e dell'esperimento 2 (colore);
   - le piante estreme citate da Mendel (43:2 e 14:15 per la forma; 32:1 e 20:19 per il colore);
   - i totali della seconda generazione dei sette esperimenti a un carattere;
   - l'incrocio a due caratteri: 315, 101, 108, 32 su 556 semi. */
(function () {
  'use strict';
  const M = window.Moire;
  const { h, s, num } = M;

  // [dominanti, recessivi]
  const PIANTE = [
    [45, 12], [27, 8], [24, 7], [19, 10], [32, 11], [26, 6], [88, 24], [22, 10], [28, 6], [25, 7],
    [25, 11], [32, 7], [14, 5], [70, 27], [24, 13], [20, 6], [32, 13], [44, 9], [50, 14], [44, 18],
    [43, 2], [14, 15], [32, 1], [20, 19],
  ];
  const TOTALI = [[5474, 1850], [6022, 2001], [705, 224], [882, 299], [428, 152], [651, 207], [787, 277]];
  const DIIBRIDO = [315, 101, 108, 32];

  const MODI = {
    mono: { nome: '3 : 1', classi: ['lisci', 'rugosi'], att: [3 / 4, 1 / 4], p: 1 / 4, ymax: 60, rec: 'rugosi' },
    di: { nome: '9 : 3 : 3 : 1', classi: ['lisci gialli', 'rugosi gialli', 'lisci verdi', 'rugosi verdi'], att: [9 / 16, 3 / 16, 3 / 16, 1 / 16], p: 1 / 16, ymax: 25, rec: 'rugosi verdi' },
  };

  M.stile('01-orto', `
.or-svg text{font:500 13px var(--mono);fill:var(--w-fg2)}
.or-svg .w-asse text{font-size:13px}
.or-fascia{fill:var(--w-acc);opacity:.16}
.or-attesa{stroke:var(--w-acc);stroke-width:1.5;stroke-dasharray:5 4;fill:none}
.or-m{fill:none;stroke:var(--w-fg);stroke-width:1.4}
.or-mt{fill:var(--w-fg);stroke:var(--w-fg);stroke-width:1.4}
.or-c{fill:var(--mis-l);opacity:.5}
.or-ora{fill:var(--w-acc);stroke:var(--w-bg);stroke-width:2}
.or-classi{display:grid;gap:8px}
.or-riga{display:grid;grid-template-columns:minmax(92px,auto) 1fr auto;gap:10px;align-items:center;font:500 12.5px/1.2 var(--mono);color:var(--w-fg2)}
.or-riga b{font-weight:500;color:var(--w-fg);font-variant-numeric:tabular-nums;min-width:4.5ch;text-align:right}
.or-barra{position:relative;height:14px;border-radius:3px;background:color-mix(in srgb,var(--w-fg) 12%,transparent)}
.or-barra i{position:absolute;left:0;top:0;bottom:0;border-radius:3px;background:var(--w-acc)}
.or-barra u{position:absolute;top:-3px;bottom:-3px;width:2px;background:var(--w-fg)}
.or-esito{font-size:16px;line-height:1.45;margin:0}
.or-esito b{color:var(--w-acc)}
`);

  M.widget('01-orto', (el) => {
    const stato = { modo: 'mono', n: 100, seme: 1865, conti: null, cento: [] };
    const palco = h('div', { style: { padding: '12px 10px 4px' } });
    const classi = h('div', { class: 'or-classi' });
    // Il disegno prende la larghezza vera del riquadro: sul telefono i caratteri non rimpiccioliscono.
    let larga = 0;
    const larghezza = () => { const w = Math.floor(palco.clientWidth - 20); return w >= 260 ? Math.min(600, w) : 600; };
    const segui = (ridisegna) => { if (window.ResizeObserver) new ResizeObserver(() => { if (Math.abs(larghezza() - larga) >= 8) ridisegna(); }).observe(palco); };
    const esito = h('p', { class: 'or-esito', 'aria-live': 'polite' });
    const let_ = M.letture([
      { id: 'rap', etichetta: 'rapporto' },
      { id: 'x2', etichetta: 'chi quadrato' },
      { id: 'p', etichetta: 'valore p' },
    ]);

    // un raccolto: n semi, ciascuno con due estrazioni per carattere
    function raccolto(r, n, modo) {
      const c = modo === 'mono' ? [0, 0] : [0, 0, 0, 0];
      for (let i = 0; i < n; i++) {
        const rug = r() < 0.5 && r() < 0.5 ? 1 : 0; // due alleli recessivi per la forma
        if (modo === 'mono') c[rug]++;
        else c[rug + 2 * (r() < 0.5 && r() < 0.5 ? 1 : 0)]++; // e due per il colore
      }
      return c;
    }
    const rombo = (x, y, r) => `M${x} ${y - r}L${x + r} ${y}L${x} ${y + r}L${x - r} ${y}Z`;

    function disegna() {
      const m = MODI[stato.modo];
      larga = larghezza();
      const g = M.grafico({
        w: larga, h: larga < 480 ? 290 : 350, m: { t: 22, r: 26, b: 46, l: 44 },
        x: { dom: [10, 10000], log: true, etichetta: 'semi contati', fmt: (v) => num(v) },
        y: { dom: [0, m.ymax], etichetta: `% di semi ${m.rec}`, n: 5 },
      });
      g.svg.setAttribute('class', 'or-svg');
      // fascia: dove cade il 95% dei raccolti se l'ipotesi è vera
      const su = [], giu = [];
      for (let i = 0; i <= 60; i++) {
        const n = 10 ** (1 + (3 * i) / 60);
        const d = 196 * Math.sqrt((m.p * (1 - m.p)) / n);
        su.push([n, Math.min(m.ymax, 100 * m.p + d)]);
        giu.push([n, Math.max(0, 100 * m.p - d)]);
      }
      const bordo = [...su, ...giu.reverse()].map((p, i) => `${i ? 'L' : 'M'}${g.X(p[0]).toFixed(1)} ${g.Y(p[1]).toFixed(1)}`).join('') + 'Z';
      g.g.append(s('path', { d: bordo, class: 'or-fascia' }));
      g.linea([[10, 100 * m.p], [10000, 100 * m.p]], { class: 'or-attesa', stroke: null, 'stroke-width': null });
      g.g.append(s('text', { x: g.X(10000) - 4, y: g.Y(100 * m.p) - 16, 'text-anchor': 'end', text: stato.modo === 'mono' ? 'attesa: 25%' : 'attesa: 6,25%' }));
      // i raccolti simulati
      for (const [n, k] of stato.cento) g.g.append(s('circle', { cx: g.X(n).toFixed(1), cy: g.Y(Math.min(m.ymax, (100 * k) / n)).toFixed(1), r: 2.6, class: 'or-c' }));
      // i conteggi di Mendel
      if (stato.modo === 'mono') {
        for (const [a, b] of PIANTE) g.g.append(s('path', { d: rombo(g.X(a + b), g.Y(Math.min(m.ymax, (100 * b) / (a + b))), 4.5), class: 'or-m' }));
        for (const [a, b] of TOTALI) g.g.append(s('path', { d: rombo(g.X(a + b), g.Y((100 * b) / (a + b)), 5), class: 'or-mt' }));
      } else {
        g.g.append(s('path', { d: rombo(g.X(556), g.Y((100 * DIIBRIDO[3]) / 556), 5), class: 'or-mt' }));
      }
      if (stato.conti) {
        const k = stato.conti[stato.conti.length - 1];
        g.g.append(s('circle', { cx: g.X(stato.n).toFixed(1), cy: g.Y(Math.min(m.ymax, (100 * k) / stato.n)).toFixed(1), r: 6.5, class: 'or-ora' }));
      }
      g.svg.setAttribute('aria-label', `Percentuale di semi ${m.rec} in funzione del numero di semi contati. I raccolti simulati e i conteggi di Mendel si stringono intorno al valore atteso man mano che i semi aumentano.`);
      palco.replaceChildren(g.svg);
    }

    function aggiorna(testoCento) {
      const m = MODI[stato.modo], c = stato.conti, n = stato.n;
      classi.replaceChildren(...m.classi.map((nome, i) =>
        h('div', { class: 'or-riga' }, h('span', { text: nome }),
          h('div', { class: 'or-barra' }, h('i', { style: { width: `${(100 * c[i]) / n}%` } }), h('u', { style: { left: `${100 * m.att[i]}%` } })),
          h('b', { text: num(c[i]) }))));
      const ultimo = c[c.length - 1];
      let_.imposta('rap', ultimo ? c.map((v) => num(v / ultimo, v === ultimo ? 0 : stato.modo === 'mono' ? 2 : 1)).join(' : ') : '–');
      const t = M.stat.chi2Adatta(c, m.att.map((a) => a * n));
      let_.imposta('x2', num(t.x2, 2));
      let_.imposta('p', num(t.p, 2));
      esito.innerHTML = testoCento || (
        t.p < 0.05
          ? `Uno scarto così grande capita <b>meno di una volta su venti</b> anche se la legge è vera. Su cento raccolti onesti, circa cinque fanno questa figura.`
          : t.p > 0.95
          ? `Accordo quasi perfetto: così vicino all’atteso si arriva <b>meno di una volta su venti</b>. Capita. Se capitasse sempre, ci sarebbe da insospettirsi.`
          : `Compatibile con <b>${m.nome}</b>. Con ${num(n)} semi uno scarto di questa misura è ciò che il caso produce di norma.`);
      disegna();
    }

    function nuovo() {
      stato.seme++;
      stato.conti = raccolto(M.rng(stato.seme), stato.n, stato.modo);
      aggiorna();
    }
    function cento() {
      const m = MODI[stato.modo];
      let fuori = 0, min = 1, max = 0;
      stato.cento = [];
      for (let i = 0; i < 100; i++) {
        stato.seme++;
        const c = raccolto(M.rng(stato.seme), stato.n, stato.modo);
        const k = c[c.length - 1];
        stato.cento.push([stato.n, k]);
        min = Math.min(min, k / stato.n); max = Math.max(max, k / stato.n);
        if (M.stat.chi2Adatta(c, m.att.map((a) => a * stato.n)).p < 0.05) fuori++;
        stato.conti = c;
      }
      aggiorna(`Cento raccolti da ${num(stato.n)} semi: la quota dei ${m.rec} oscilla tra <b>${num(100 * min, 1)}%</b> e <b>${num(100 * max, 1)}%</b>. In ${fuori} casi su cento il chi quadrato darebbe l’allarme (p sotto 0,05), anche se qui la legge è vera per costruzione.`);
    }

    const semi = M.cursore({
      etichetta: 'Semi contati', min: 0, max: 300, passo: 1, valore: 100,
      formato: (v) => num(Math.round(10 ** (1 + v / 100))),
      su: (v) => { stato.n = Math.round(10 ** (1 + v / 100)); stato.cento = []; nuovo(); },
    });
    // i numeri di Mendel non cadono sui passi del cursore: si scrive il valore esatto
    const fissa = (n) => { stato.n = n; semi.valore = Math.round(100 * (Math.log10(n) - 1)); semi.el.querySelector('output').textContent = num(n); stato.cento = []; nuovo(); };
    const modo = M.scelta({
      etichetta: 'Incrocio tra ibridi',
      valore: 'mono',
      opzioni: [{ v: 'mono', t: 'Un carattere' }, { v: 'di', t: 'Due caratteri' }],
      su: (v) => { stato.modo = v; stato.cento = []; nuovo(); },
    });
    const esempi = h('div', { class: 'w-seg', role: 'group', 'aria-label': 'Quantità di semi usate da Mendel' },
      [[30, 'Una pianta: 30'], [556, '556'], [7324, '7.324']].map(([n, t]) => h('button', { type: 'button', text: t, on: { click: () => fissa(n) } })));
    const azioni = h('div', { class: 'w-seg' }, M.bottone('Nuovo raccolto', nuovo, { pieno: true }), M.bottone('Cento raccolti', cento));

    el.append(
      M.due(
        h('div', {}, M.palco(palco), h('p', { class: 'w-dida', html: 'Punto grande: il raccolto appena contato. Punti piccoli: i cento raccolti. Rombi: i conteggi di Mendel, vuoti per le singole piante e pieni per i totali. Fascia: dove cade il 95% dei raccolti quando la legge è vera.' })),
        M.pannello(modo.el, semi.el, h('div', { class: 'w-campo' }, h('span', { class: 'w-lab', text: 'I numeri di Mendel' }), esempi), azioni, classi, let_.el, esito)
      )
    );
    stato.conti = raccolto(M.rng(stato.seme), stato.n, stato.modo);
    aggiorna();
    segui(disegna);
  });
})();
