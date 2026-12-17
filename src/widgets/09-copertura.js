/* Sala IX. Quante letture servono? Letture di lunghezza L cadono a caso (posizioni uniformi e indipendenti)
   su un genoma circolare di lunghezza G; il browser conta la parte scoperta e le isole di letture che si
   sovrappongono per almeno T basi, e le confronta con le formule di Lander e Waterman (Genomics 2, 231–239,
   1988, proposizione 1): frazione scoperta e^(−c), isole N·e^(−cσ), con c = NL/G e σ = 1 − T/L.
   Numeri dei casi storici: Haemophilus influenzae Rd, 1.830.137 basi, 24.304 letture per 11.631.485 basi
   in tutto (lunghezza media 479) e 140 contig (Fleischmann et al. 1995, Science 269, 496–512, tabella 2);
   Celera 2001, 27.271.853 letture, copertura 5,11 su 2,91 miliardi di basi (Venter et al. 2001, Science 291,
   1304–1351), sovrapposizione minima accettata 40 basi. Per il genoma umano si simula un tratto di
   2 milioni di basi; i numeri per l'intero genoma sono calcolati con le formule. */
(function () {
  'use strict';
  const M = window.Moire;
  const { h, s, num } = M;
  const CASI = {
    hi: { G: 1830137, L: 11631485 / 24304, T: 40, c: 11631485 / 1830137, finestra: 1830137, nome: 'Haemophilus influenzae, 1995' },
    uomo: { G: 2.91e9, L: (2.91e9 * 5.11) / 27271853, T: 40, c: 5.11, finestra: 2e6, nome: 'Genoma umano, Celera 2001' },
    libero: { G: 100000, L: 500, T: 40, c: 2, finestra: 100000, nome: 'Libero' },
  };
  const W = 640, HT = 252, ML = 46, MR = 14, NB = 290;
  const yIsole = 178, hIsole = 18, yProf = 150, hProf = 108;

  // il testo dell'SVG cresce quando la vetrina si restringe, come negli assi di M.grafico
  const zoom = (svg, w) => {
    if (!('ResizeObserver' in window)) return;
    new ResizeObserver(([e]) => { const l = e.contentRect.width; if (l > 0) svg.style.setProperty('--zoom', Math.max(1, Math.min(1.6, w / l)).toFixed(2)); }).observe(svg);
  };

  M.stile('09-copertura', `
.cp-svg{width:100%;height:auto;display:block}
.cp-svg .isA{fill:var(--calc-l)}
.cp-svg .isB{fill:var(--mol-l)}
.cp-svg .prof{fill:color-mix(in srgb,var(--w-fg) 22%,transparent)}
.cp-svg .lac{fill:var(--w-acc)}
.cp-svg .att{stroke:var(--w-fg);stroke-width:1.5;stroke-dasharray:5 4;fill:none}
.cp-svg .ass{stroke:var(--w-riga);stroke-width:1}
.cp-esito{font-size:16px;line-height:1.45;margin:0}
.cp-esito b{color:var(--w-acc)}
`);

  M.widget('09-copertura', (el) => {
    const stato = { caso: 'hi', c: CASI.hi.c, T: 40, L: 500, seme: 1998 };
    const svg = s('svg', { viewBox: `0 0 ${W} ${HT}`, class: 'cp-svg', role: 'img' });
    zoom(svg, W);
    const esito = h('p', { class: 'cp-esito', 'aria-live': 'polite' });
    const let_ = M.letture([
      { id: 'n', etichetta: 'letture nel genoma intero' },
      { id: 'scop', etichetta: 'parte scoperta: simulata / attesa' },
      { id: 'isole', etichetta: 'isole nel tratto disegnato: simulate / attese' },
      { id: 'gen', etichetta: 'isole attese nel genoma intero' },
      { id: 'basi', etichetta: 'basi scoperte attese nel genoma intero' },
    ]);

    function simula(G, L, N, T, r) {
      const p = new Float64Array(N);
      for (let i = 0; i < N; i++) p[i] = r() * G;
      p.sort();
      // parte scoperta: tra due inizi consecutivi (sul cerchio) resta scoperto ciò che supera L
      let scop = 0;
      const lacune = [];
      // isole: una nuova isola comincia quando la lettura successiva si sovrappone per meno di T basi
      let isole = 0, fine = -Infinity;
      for (let i = 0; i < N; i++) {
        const a = p[i], b = i + 1 < N ? p[i + 1] : p[0] + G;
        if (b - a > L) { scop += b - a - L; lacune.push([a + L, b]); }
        if (a > fine - T) { isole++; fine = a + L; } else fine = Math.max(fine, a + L);
      }
      // l'ultima isola si chiude sulla prima se si sovrappongono abbastanza
      if (N > 1 && fine - G > p[0] + T) isole--;
      return { p, scop: N ? scop / G : 1, lacune, isole: Math.max(N ? 1 : 0, isole) };
    }

    function disegna(sim, F, L, T, c) {
      svg.replaceChildren();
      const X = (x) => ML + (x / F) * (W - ML - MR);
      // profondità per colonna
      const prof = new Float64Array(NB);
      const passo = F / NB;
      for (const a of sim.p) {
        // la lettura [a, a + L) in unità di colonna: ogni colonna riceve la frazione che le cade sopra
        const c0 = a / passo, c1 = (a + L) / passo;
        for (let k = Math.floor(c0); k <= Math.floor(c1); k++) {
          const quota = Math.min(c1, k + 1) - Math.max(c0, k);
          if (quota > 0) prof[((k % NB) + NB) % NB] += quota;
        }
      }
      const tetto = Math.max(4, Math.ceil(c * 2.2));
      const Y = (d) => yProf - (Math.min(d, tetto) / tetto) * hProf;
      let d = `M${X(0)} ${yProf}`;
      for (let k = 0; k < NB; k++) d += `L${X(k * passo).toFixed(1)} ${Y(prof[k]).toFixed(1)}L${X((k + 1) * passo).toFixed(1)} ${Y(prof[k]).toFixed(1)}`;
      d += `L${X(F)} ${yProf}Z`;
      svg.append(s('path', { d, class: 'prof' }));
      // la profondità attesa
      svg.append(s('line', { x1: X(0), x2: X(F), y1: Y(c), y2: Y(c), class: 'att' }));
      svg.append(s('text', { x: X(F), y: Y(c) - 5, 'text-anchor': 'end', class: 'w-txt', text: `media ${num(c, 1)}` }));
      // asse delle profondità
      for (const v of [0, Math.round(tetto / 2), tetto]) {
        svg.append(s('line', { x1: ML - 4, x2: ML, y1: Y(v), y2: Y(v), class: 'ass' }));
        svg.append(s('text', { x: ML - 7, y: Y(v) + 4, 'text-anchor': 'end', class: 'w-txt', text: String(v) }));
      }
      svg.append(s('text', { x: 4, y: 24, class: 'w-txt', text: 'profondità' }));
      // le isole, a colori alterni, e le lacune
      const ordine = [...sim.p].sort((a, b) => a - b);
      let k = 0, ini = ordine[0], fine = ordine[0] + L;
      const chiudi = (a, b) => {
        svg.append(s('rect', { x: X(Math.min(a, F)), y: yIsole, width: Math.max(0.6, X(Math.min(b, F)) - X(Math.min(a, F))), height: hIsole, class: k % 2 ? 'isB' : 'isA' }));
        if (b > F) svg.append(s('rect', { x: X(0), y: yIsole, width: Math.max(0.6, X(b - F) - X(0)), height: hIsole, class: k % 2 ? 'isB' : 'isA' }));
        k++;
      };
      for (let i = 1; i < ordine.length; i++) {
        const a = ordine[i];
        if (a > fine - T) { chiudi(ini, fine); ini = a; fine = a + L; } else fine = Math.max(fine, a + L);
      }
      if (ordine.length) chiudi(ini, fine);
      // segni sopra le lacune vere (anche quelle più strette di un pixel)
      const usati = new Set();
      for (const [a, b] of sim.lacune) {
        const x = Math.round(X(((a + b) / 2) % F));
        if (usati.has(x)) continue;
        usati.add(x);
        svg.append(s('path', { d: `M${x - 3.5} ${yIsole - 9}L${x + 3.5} ${yIsole - 9}L${x} ${yIsole - 2}Z`, class: 'lac' }));
      }
      // asse delle posizioni
      const mega = F >= 1e6;
      const unita = mega ? 1e6 : 1e3;
      for (const v of M.tacche(0, F / unita, 5)) {
        svg.append(s('line', { x1: X(v * unita), x2: X(v * unita), y1: yIsole + hIsole + 2, y2: yIsole + hIsole + 6, class: 'ass' }));
        svg.append(s('text', { x: X(v * unita), y: yIsole + hIsole + 19, 'text-anchor': 'middle', class: 'w-txt', text: num(v, v % 1 ? 1 : 0) }));
      }
      svg.append(s('text', { x: W - MR, y: HT - 2, 'text-anchor': 'end', class: 'w-txt', text: mega ? 'milioni di basi' : 'migliaia di basi' }));
      svg.append(s('text', { x: ML, y: yIsole - 13, class: 'w-txt', text: 'isole di letture; triangoli: lacune' }));
    }

    function aggiorna() {
      const C = CASI[stato.caso];
      const G = C.G, F = C.finestra;
      const L = stato.caso === 'libero' ? stato.L : C.L;
      const T = Math.min(stato.T, L - 1);
      const c = stato.c, sigma = 1 - T / L;
      const N = Math.round((c * G) / L), Nf = Math.round((c * F) / L);
      nL.el.style.display = stato.caso === 'libero' ? '' : 'none';
      const r = M.rng(stato.seme * 104729 + Math.round(c * 1000) + Math.round(L) * 7 + T);
      const sim = simula(F, L, Nf, T, r);
      disegna(sim, F, L, T, c);
      const attScop = Math.exp(-c), attIsole = Nf * Math.exp(-c * sigma), attIsoleG = N * Math.exp(-c * sigma);
      // due cifre significative
      const pc = (x) => (x > 0 ? `${num(100 * x, Math.max(0, 1 - Math.floor(Math.log10(100 * x))))}%` : '0%');
      let_.imposta('n', num(N));
      let_.imposta('scop', `${pc(sim.scop)} / ${pc(attScop)}`);
      let_.imposta('isole', `${num(sim.isole)} / ${num(attIsole, attIsole < 10 ? 1 : 0)}`);
      const basi = G * attScop;
      const nIs = Math.max(1, Math.round(attIsoleG));
      let_.imposta('gen', num(nIs));
      let_.imposta('basi', basi >= 1e6 ? `${num(basi / 1e6, 1)} milioni` : num(Math.round(basi)));
      svg.setAttribute('aria-label', `${num(Nf)} letture di ${Math.round(L)} basi su un tratto di ${num(F)} basi, copertura ${num(c, 1)}. Parte scoperta ${pc(sim.scop)}, ${num(sim.isole)} isole.`);
      const storia = stato.caso === 'hi' && Math.abs(c - C.c) < 0.05
        ? ' Nel 1995 l’assemblaggio vero si fermò a <b>140 contig</b>: più di quanti ne preveda il modello, perché alcune regioni non si clonano e le ripetizioni confondono l’assemblatore.'
        : stato.caso === 'uomo' && Math.abs(c - C.c) < 0.05
          ? ' Per questo Celera aggiunse i dati pubblici, arrivando a una copertura effettiva di 8, e legò le isole con le letture appaiate.'
          : '';
      esito.innerHTML = c < 1 / sigma
        ? `Con copertura ${num(c, 1)} le letture non bastano nemmeno a unirsi: aggiungerne crea <b>più isole</b> invece di meno.${storia}`
        : `Con copertura ${num(c, 1)} resta scoperta in media <b>una base ogni ${num(Math.round(Math.exp(c)))}</b>. Raddoppiare le letture divide la parte scoperta per ${num(Math.exp(c), 0)}.${storia}`;
    }

    const caso = M.scelta({
      etichetta: 'Caso',
      valore: stato.caso,
      opzioni: [{ v: 'hi', t: 'Haemophilus 1995' }, { v: 'uomo', t: 'Uomo, Celera 2001' }, { v: 'libero', t: 'Libero' }],
      su: (v) => { stato.caso = v; stato.c = CASI[v].c; nC.valore = stato.c; aggiorna(); },
    });
    const nC = M.cursore({ etichetta: 'Copertura c = NL/G', min: 0.2, max: 12, passo: 0.01, valore: stato.c, formato: (v) => num(v, 2), su: (v) => { stato.c = v; aggiorna(); } });
    const nL = M.cursore({ etichetta: 'Lunghezza delle letture (basi)', min: 100, max: 1000, passo: 50, valore: stato.L, su: (v) => { stato.L = v; aggiorna(); } });
    const nT = M.cursore({ etichetta: 'Sovrapposizione minima riconoscibile (basi)', min: 0, max: 200, passo: 10, valore: stato.T, su: (v) => { stato.T = v; aggiorna(); } });
    const nuovo = M.bottone('Nuova estrazione', () => { stato.seme++; aggiorna(); }, { pieno: true });

    el.append(
      M.due(
        h('div', {}, M.palco(svg), h('p', { class: 'w-dida', html: 'In alto la profondità: quante letture coprono ogni punto (tratteggio: la media c). In basso le isole di letture sovrapposte, a colori alterni, e i triangoli sulle lacune.' })),
        M.pannello(caso.el, nC.el, nL.el, nT.el, nuovo, let_.el, esito)
      ),
      M.nota('Simulazione: posizioni delle letture uniformi e indipendenti su un genoma circolare, senza errori né regioni impossibili da clonare. Il valore atteso è quello delle formule di Lander e Waterman. Per il genoma umano il disegno mostra un tratto di 2 milioni di basi; i numeri del genoma intero sono calcolati. Fonti dei casi: Fleischmann et al. 1995, tabella 2; Venter et al. 2001.')
    );
    aggiorna();
  });
})();
