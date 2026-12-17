// @richiede stat
/* Sala VI. Buste sigillate: la sperimentazione della streptomicina come test di permutazione.
   Dati storici: Medical Research Council (1948) BMJ 2, 769–782, tabella II: morti a sei mesi
   4 su 55 con streptomicina e riposo a letto, 14 su 52 con il solo riposo a letto.
   Simulazione: sotto l'ipotesi nulla i 18 morti restano gli stessi e il sorteggio decide soltanto
   in quale gruppo finiscono; ogni rimescolamento estrae a caso 55 dei 107 pazienti per il gruppo S.
   Il confronto esatto è la distribuzione ipergeometrica (test di Fisher). */
(function () {
  'use strict';
  const M = window.Moire;
  const { h, s, num } = M;
  const NS = 55, NC = 52, N = NS + NC, MORTI = 18, OSS = 4;
  const diff = (x) => 100 * (x / NS - (MORTI - x) / NC); // punti percentuali, S − C
  const D_OSS = diff(OSS);

  M.stile('06-buste', `
.bu-tab{width:100%;border-collapse:collapse;font:500 14px/1.3 var(--mono);color:var(--w-fg);margin:4px 0 10px}
.bu-tab th,.bu-tab td{padding:6px 8px;border-bottom:1px solid var(--w-riga);text-align:right;font-variant-numeric:tabular-nums}
.bu-tab th:first-child,.bu-tab td:first-child{text-align:left}
.bu-tab th{color:var(--w-fg2);font-weight:500}
.bu-tab caption{caption-side:top;text-align:left;color:var(--w-fg2);font-size:12px;padding-bottom:4px}
.bu-wrap{padding:12px 14px 6px}
.bu-buste{display:grid;grid-template-columns:55fr 52fr;gap:14px;margin:4px 0 8px}
.bu-gr{display:grid;grid-template-columns:repeat(11,1fr);gap:3px}
.bu-gr span{aspect-ratio:1.4;border:1px solid var(--w-riga);border-radius:2px}
.bu-gr span.m{background:var(--w-fg);border-color:var(--w-fg)}
.bu-lab{font:500 12px/1.2 var(--mono);color:var(--w-fg2);margin:0 0 4px}
.bu-esito{font-size:16px;line-height:1.45;margin:0}
@media (max-width:520px){.bu-tab{font-size:12.5px}.bu-tab th,.bu-tab td{padding:5px 4px}}
.bu-esito b{color:var(--w-acc)}
`);

  M.widget('06-buste', (el) => {
    const stato = { seme: 1948, r: null, conteggi: new Array(MORTI + 1).fill(0), n: 0, ultimo: null };
    const pf = M.stat.fisher(OSS, NS - OSS, MORTI - OSS, NC - (MORTI - OSS));
    // attese esatte: ipergeometrica (k morti nel gruppo S estraendo 55 dei 107, 18 morti in tutto)
    const pk = Array.from({ length: MORTI + 1 }, (_, k) => M.stat.dIper(k, N, MORTI, NS));

    // la tabella due per due
    const cella = {};
    const riga = (nome, chiave) => h('tr', {}, h('td', { text: nome }), ...['m', 'v', 'r'].map((c) => (cella[chiave + c] = h('td', {}))));
    const tab = h('table', { class: 'bu-tab' },
      h('caption', { text: 'Dopo sei mesi' }),
      h('thead', {}, h('tr', {}, ...['', 'morti', 'vivi', 'mortalità'].map((t) => h('th', { scope: 'col', text: t })))),
      h('tbody', {}, riga('S  streptomicina', 'S'), riga('C  solo riposo', 'C')));
    const titTab = h('p', { class: 'w-titolo' });

    // le 107 buste: ogni casella è un paziente; piena se è morto entro sei mesi
    const grS = h('div', { class: 'bu-gr' }), grC = h('div', { class: 'bu-gr' });
    const buste = h('div', { class: 'bu-buste', role: 'img' },
      h('div', {}, h('p', { class: 'bu-lab', text: 'Gruppo S: 55 pazienti' }), grS),
      h('div', {}, h('p', { class: 'bu-lab', text: 'Gruppo C: 52 pazienti' }), grC));
    const caselleS = Array.from({ length: NS }, () => grS.appendChild(h('span')));
    const caselleC = Array.from({ length: NC }, () => grC.appendChild(h('span')));

    // istogramma delle differenze
    const g = M.grafico({ w: 640, h: 300, x: { dom: [-40, 40], etichetta: 'differenza di mortalità S − C, punti percentuali', tacche: [-40, -30, -20, -10, 0, 10, 20, 30, 40] }, y: { dom: [0, 0.25], etichetta: 'frequenza', fmt: (v) => `${num(v * 100)}%` }, titolo: 'Distribuzione delle differenze di mortalità tra i gruppi nei rimescolamenti' });
    const barre = s('g'), attese = s('g'), segno = s('g');
    g.g.append(barre, attese, segno);
    const xo = g.X(D_OSS);
    segno.append(
      s('line', { x1: xo, x2: xo, y1: g.m.t, y2: g.h - g.m.b, stroke: 'var(--w-acc)', 'stroke-width': 2 }),
      s('text', { class: 'w-txt', x: xo + 6, y: g.m.t + 12, text: 'osservata: −19,7' }));

    const let_ = M.letture([
      { id: 'diff', etichetta: 'differenza S − C' },
      { id: 'rr', etichetta: 'rapporto dei rischi' },
      { id: 'pf', etichetta: 'P esatto di Fisher, a una coda' },
      { id: 'perm', etichetta: 'rimescolamenti con differenza ≤ −19,7' },
    ]);
    const esito = h('p', { class: 'bu-esito', 'aria-live': 'polite' });

    function mostraBuste(xS, mortiS, mortiC) {
      caselleS.forEach((c, i) => c.classList.toggle('m', mortiS.has(i)));
      caselleC.forEach((c, i) => c.classList.toggle('m', mortiC.has(i)));
      const xC = MORTI - xS;
      cella.Sm.textContent = xS; cella.Sv.textContent = NS - xS; cella.Sr.textContent = `${num((100 * xS) / NS, 1)}%`;
      cella.Cm.textContent = xC; cella.Cv.textContent = NC - xC; cella.Cr.textContent = `${num((100 * xC) / NC, 1)}%`;
      buste.setAttribute('aria-label', `Gruppo S: ${xS} morti su 55. Gruppo C: ${xC} morti su 52.`);
      let_.imposta('diff', `${num(diff(xS), 1).replace('-', '−')} punti`);
      let_.imposta('rr', xC ? num(xS / NS / (xC / NC), 2) : '–');
    }
    // posizioni dei morti dentro ciascun gruppo, solo per l'aspetto (sempre le stesse a parità di seme)
    function posizioni(r, quanti, tot) { return new Set(M.stat.mescola(r, Array.from({ length: tot }, (_, i) => i)).slice(0, quanti)); }
    function vere() {
      const r = M.rng(7);
      titTab.textContent = 'Le buste vere, 1948';
      mostraBuste(OSS, posizioni(r, OSS, NS), posizioni(r, MORTI - OSS, NC));
    }
    function rimescola() {
      // estrae 55 pazienti su 107 per il gruppo S; i morti sono i pazienti 0–17
      const ord = M.stat.mescola(stato.r, Array.from({ length: N }, (_, i) => i));
      let x = 0;
      for (let i = 0; i < NS; i++) if (ord[i] < MORTI) x++;
      stato.conteggi[x]++; stato.n++;
      stato.ultimo = ord;
      return x;
    }
    function disegnaIsto() {
      barre.replaceChildren(); attese.replaceChildren();
      const larg = g.X(diff(1)) - g.X(diff(0));
      for (let k = 0; k <= MORTI; k++) {
        const x = g.X(diff(k));
        if (stato.n) {
          const f = stato.conteggi[k] / stato.n;
          const y = g.Y(Math.min(f, 0.25));
          barre.append(s('rect', { x: x - larg * 0.42, y, width: larg * 0.84, height: g.h - g.m.b - y, fill: k <= OSS ? 'var(--w-acc)' : 'var(--w-fg2)', opacity: k <= OSS ? 1 : 0.55 }));
        }
        attese.append(s('line', { x1: x - larg * 0.42, x2: x + larg * 0.42, y1: g.Y(pk[k]), y2: g.Y(pk[k]), stroke: 'var(--w-fg)', 'stroke-width': 2 }));
      }
      const quanti = stato.conteggi.slice(0, OSS + 1).reduce((a, b) => a + b, 0);
      let_.imposta('perm', stato.n ? `${num(quanti)} su ${num(stato.n)}` : '–');
      g.svg.setAttribute('aria-label', stato.n ? `Dopo ${stato.n} rimescolamenti, ${quanti} danno una differenza di mortalità pari o inferiore a quella osservata, −19,7 punti.` : 'Nessun rimescolamento ancora. I trattini mostrano le frequenze attese dal calcolo esatto.');
      if (!stato.n) {
        esito.innerHTML = 'Nella sperimentazione vera i morti sono <b>4 su 55</b> con la streptomicina e <b>14 su 52</b> con il solo riposo. Premi «Rimescola» per vedere che cosa farebbe il caso da solo.';
      } else {
        const fr = quanti / stato.n;
        esito.innerHTML = `Su ${num(stato.n)} rimescolamenti, <b>${num(quanti)}</b> danno una differenza grande almeno quanto quella vera: ${num(100 * fr, fr < 0.1 ? 2 : 1)}%. Il calcolo esatto dice ${num(100 * pf.minore, 2)}%. ${stato.n < 200 ? 'Con pochi rimescolamenti la stima oscilla: continua.' : 'Il caso, da solo, ci riesce di rado.'}`;
      }
    }
    function uno() {
      const x = rimescola();
      const ord = stato.ultimo, mS = new Set(), mC = new Set();
      for (let i = 0; i < N; i++) if (ord[i] < MORTI) (i < NS ? mS : mC).add(i < NS ? i : i - NS);
      titTab.textContent = `Rimescolamento n. ${num(stato.n)}`;
      mostraBuste(x, mS, mC);
      disegnaIsto();
    }
    function mille() {
      for (let i = 0; i < 1000; i++) rimescola();
      vere();
      disegnaIsto();
    }
    function ricomincia() {
      stato.r = M.rng(stato.seme);
      stato.conteggi.fill(0); stato.n = 0;
      vere(); disegnaIsto();
    }
    let_.imposta('pf', num(pf.minore, 4));

    el.append(
      M.due(
        h('div', {},
          M.palco(h('div', { class: 'bu-wrap' }, titTab, tab, buste), g.svg),
          h('p', { class: 'w-dida', html: 'Caselle piene: i pazienti morti entro sei mesi. Barre: quante volte ogni differenza esce rimescolando le buste; in colore quelle grandi almeno quanto la vera. Trattini: la frequenza prevista dal calcolo esatto.' })),
        M.pannello(
          M.bottone('Rimescola una volta', uno, { pieno: true }),
          M.bottone('Rimescola 1.000 volte', mille),
          M.bottone('Nuova estrazione', () => { stato.seme++; ricomincia(); }),
          M.bottone('Torna alle buste vere', vere),
          let_.el, esito)),
      M.nota('Dati storici: Medical Research Council, 1948, tabella II. Simulazione: ogni rimescolamento assegna a caso 55 dei 107 pazienti al gruppo S, lasciando invariati i 18 morti; è ciò che sarebbe successo se il farmaco non avesse alcun effetto. Il generatore parte da un seme fisso: «Nuova estrazione» lo cambia.')
    );
    ricomincia();
  });
})();
