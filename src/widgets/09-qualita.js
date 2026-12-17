/* Sala IX. Quanto fidarsi di una base. Dati simulati: un tracciato a quattro colori di 32 basi, con picchi
   gaussiani che si allargano, si spostano e si sporcano di segnale estraneo man mano che si va avanti nella
   lettura. Ogni base riceve una probabilità d'errore da una regola semplice ispirata a phred (Ewing e Green
   1998): dipende dal rapporto tra il secondo picco e il primo nel punto della base e dall'irregolarità della
   spaziatura. Non è la tabella di calibrazione vera di phred. La relazione Q = −10·log10(p) è quella di phred;
   il conto su tre miliardi di basi è un calcolo esatto. */
(function () {
  'use strict';
  const M = window.Moire;
  const { h, s, num } = M;
  const BASI = 'ACGT';
  const NB = 32, W = 640, HT = 318, ML = 30, MR = 10;
  const TRATTI = {
    inizio: { w: 0.24, rum: 0.035, salto: 0.04, cala: 0.0, nome: 'basi 40–71' },
    meta: { w: 0.31, rum: 0.085, salto: 0.08, cala: 0.15, nome: 'basi 300–331' },
    fine: { w: 0.42, rum: 0.2, salto: 0.14, cala: 0.45, nome: 'basi 650–681' },
  };
  const yTr = 150, hTr = 128, yLet = 172, yQ = 300, hQ = 104, QMAX = 45;

  // il testo dell'SVG cresce quando la vetrina si restringe, come negli assi di M.grafico
  const zoom = (svg, w) => {
    if (!('ResizeObserver' in window)) return;
    new ResizeObserver(([e]) => { const l = e.contentRect.width; if (l > 0) svg.style.setProperty('--zoom', Math.max(1, Math.min(1.6, w / l)).toFixed(2)); }).observe(svg);
  };

  M.stile('09-qualita', `
.qu-svg{width:100%;height:auto;display:block}
.qu-svg .cA{stroke:var(--nA)}.qu-svg .cC{stroke:var(--nC)}.qu-svg .cG{stroke:var(--nG)}.qu-svg .cT{stroke:var(--nT)}
.qu-svg .tr{fill:none;stroke-width:1.6}
.qu-svg .fA{fill:var(--nA)}.qu-svg .fC{fill:var(--nC)}.qu-svg .fG{fill:var(--nG)}.qu-svg .fT{fill:var(--nT)}
.qu-svg .bq{opacity:.9}
.qu-svg .sotto{opacity:.28}
.qu-svg .soglia{stroke:var(--w-fg);stroke-width:1.5;stroke-dasharray:5 4}
.qu-svg .err{fill:none;stroke:var(--w-acc);stroke-width:2}
.qu-svg .sel{fill:none;stroke:var(--w-fg);stroke-width:1.2}
.qu-svg .base{cursor:pointer}
.qu-svg .base:focus{outline:none}
.qu-svg .base:focus .sel{stroke-width:2.4}
.qu-svg .lt{font:600 calc(13px*var(--zoom,1))/1 var(--mono);text-anchor:middle}
.qu-riga{margin:8px 0 0;font-family:var(--mono);font-size:13px}
.qu-esito{font-size:16px;line-height:1.45;margin:0}
.qu-esito b{color:var(--w-acc)}
`);

  M.widget('09-qualita', (el) => {
    const stato = { tratto: 'meta', soglia: 20, seme: 1998, sel: 0, vera: false };
    const svg = s('svg', { viewBox: `0 0 ${W} ${HT}`, class: 'qu-svg', role: 'group' });
    zoom(svg, W);
    const riga = h('p', { class: 'w-dida qu-riga', 'aria-live': 'polite' });
    const esito = h('p', { class: 'qu-esito', 'aria-live': 'polite' });
    const let_ = M.letture([
      { id: 'p', etichetta: 'probabilità d’errore alla soglia' },
      { id: 'tenute', etichetta: 'basi tenute in questa lettura' },
      { id: 'att', etichetta: 'errori tra le basi tenute: attesi / veri' },
      { id: 'tre', etichetta: 'errori attesi su 3 miliardi di basi' },
    ]);
    let dati = null;

    function genera() {
      const P = TRATTI[stato.tratto];
      const r = M.rng(stato.seme * 31 + stato.tratto.length);
      const vera = Array.from({ length: NB }, () => BASI[(r() * 4) | 0]);
      const pos = [], amp = [], spurio = [];
      let x = 0;
      for (let i = 0; i < NB; i++) {
        x += 1 + P.salto * M.normale(r);
        pos.push(x);
        amp.push((0.55 + 0.45 * r()) * (1 - P.cala * r()));
        // segnale estraneo: un picco in un altro canale, di solito piccolo, a volte grande
        const ch = (BASI.indexOf(vera[i]) + 1 + ((r() * 3) | 0)) % 4;
        spurio.push({ ch, a: amp[i] * Math.min(1.4, P.rum * -Math.log(1 - r()) * 1.6) });
      }
      const x0 = pos[0] - 0.8, x1 = pos[NB - 1] + 0.8;
      const segnale = (c, t) => {
        let v = 0;
        for (let i = 0; i < NB; i++) {
          const d = t - pos[i];
          if (Math.abs(d) > 4 * P.w) continue;
          const g = Math.exp(-(d * d) / (2 * P.w * P.w));
          if (BASI[c] === vera[i]) v += amp[i] * g;
          if (spurio[i].ch === c) v += spurio[i].a * g;
        }
        return v;
      };
      // chiamata della base e probabilità d'errore secondo la regola della vetrina
      const basi = pos.map((t, i) => {
        const alt = [0, 1, 2, 3].map((c) => segnale(c, t));
        const ord = [0, 1, 2, 3].sort((a, b) => alt[b] - alt[a]);
        const rapp = alt[ord[1]] / Math.max(1e-9, alt[ord[0]]);
        const passo = i ? pos[i] - pos[i - 1] : 1;
        const irr = Math.min(1, Math.abs(passo - 1) / 0.3);
        const p = Math.min(0.75, 0.00005 + 0.25 * rapp ** 2.5 + 0.02 * irr * irr);
        const Q = Math.min(QMAX, -10 * Math.log10(p));
        return { chiamata: BASI[ord[0]], vera: vera[i], p, Q, t };
      });
      dati = { basi, segnale, x0, x1, P };
    }

    function disegna() {
      const { basi, segnale, x0, x1 } = dati;
      svg.replaceChildren();
      const X = (t) => ML + ((t - x0) / (x1 - x0)) * (W - ML - MR);
      // le quattro curve
      let tetto = 0;
      const pts = [[], [], [], []];
      for (let k = 0; k <= 560; k++) {
        const t = x0 + ((x1 - x0) * k) / 560;
        for (let c = 0; c < 4; c++) { const v = segnale(c, t); pts[c].push([t, v]); tetto = Math.max(tetto, v); }
      }
      for (let c = 0; c < 4; c++) {
        const d = pts[c].map(([t, v], i) => `${i ? 'L' : 'M'}${X(t).toFixed(1)} ${(yTr - (v / tetto) * hTr).toFixed(1)}`).join('');
        svg.append(s('path', { d, class: `tr c${BASI[c]}` }));
      }
      // scala delle qualità
      const YQ = (q) => yQ - (q / QMAX) * hQ;
      for (const q of [0, 10, 20, 30, 40]) {
        svg.append(s('text', { x: ML - 6, y: YQ(q) + 4, 'text-anchor': 'end', class: 'w-txt', text: String(q) }));
      }
      svg.append(s('text', { x: 2, y: yQ - hQ - 8, class: 'w-txt', text: 'Q' }));
      const larg = (X(x1) - X(x0)) / NB;
      basi.forEach((b, i) => {
        const xc = X(b.t);
        const sotto = b.Q < stato.soglia;
        const g = s('g', { class: 'base', tabindex: 0, role: 'button', 'aria-label': `Base ${i + 1}: ${b.chiamata}, Q ${num(b.Q, 0)}${b.chiamata !== b.vera ? ', sbagliata' : ''}` });
        const lettera = s('text', { x: xc, y: yLet + 12, class: `lt f${b.chiamata}${sotto ? ' sotto' : ''}`, text: b.chiamata });
        const barra = s('rect', { x: xc - larg * 0.36, y: YQ(b.Q), width: larg * 0.72, height: yQ - YQ(b.Q), class: `bq f${b.chiamata}${sotto ? ' sotto' : ''}` });
        g.append(s('rect', { x: xc - larg / 2, y: yLet - 4, width: larg, height: yQ - yLet + 6, fill: 'transparent' }), lettera, barra);
        if (stato.vera && b.chiamata !== b.vera) g.append(s('rect', { x: xc - larg * 0.46, y: yLet - 2, width: larg * 0.92, height: 19, rx: 3, class: 'err' }));
        if (i === stato.sel) g.append(s('rect', { x: xc - larg / 2 + 0.5, y: yLet - 4, width: larg - 1, height: yQ - yLet + 6, rx: 3, class: 'sel' }));
        const scegli = () => { stato.sel = i; riassumi(); disegna(); svg.querySelectorAll('.base')[i].focus(); };
        g.addEventListener('click', scegli);
        g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); scegli(); } });
        svg.append(g);
      });
      svg.append(s('line', { x1: ML, x2: W - MR, y1: YQ(stato.soglia), y2: YQ(stato.soglia), class: 'soglia' }));
      svg.setAttribute('aria-label', `Tracciato simulato di ${NB} basi, ${dati.P === TRATTI.inizio ? 'inizio' : dati.P === TRATTI.meta ? 'metà' : 'fine'} della lettura, con la qualità di ogni base.`);
    }

    function riassumi() {
      const { basi } = dati;
      const pS = 10 ** (-stato.soglia / 10);
      const tenute = basi.filter((b) => b.Q >= stato.soglia);
      const att = tenute.reduce((a, b) => a + b.p, 0);
      const veri = tenute.filter((b) => b.chiamata !== b.vera).length;
      const tutti = basi.filter((b) => b.chiamata !== b.vera).length;
      const unoSu = (p) => (p >= 0.5 ? 'metà' : `1 su ${num(Math.round(1 / p))}`);
      let_.imposta('p', stato.soglia ? unoSu(pS) : 'nessuna soglia');
      let_.imposta('tenute', `${tenute.length} su ${NB}`);
      let_.imposta('att', `${num(att, att < 0.1 ? 3 : 2)} / ${stato.vera ? veri : '?'}`);
      const e3 = 3e9 * pS;
      let_.imposta('tre', e3 >= 1e6 ? `${num(e3 / 1e6, e3 < 1e7 ? 1 : 0)} milioni` : num(Math.round(e3)));
      const b = basi[stato.sel];
      riga.textContent = `Base ${stato.sel + 1}: ${b.chiamata}, Q ${num(b.Q, 0)}, probabilità d’errore ${num(b.p, b.p < 0.01 ? 4 : 2)}${stato.vera ? (b.chiamata === b.vera ? ', giusta' : `, sbagliata: era ${b.vera}`) : ''}.`;
      esito.innerHTML = `Con la soglia a Q ${stato.soglia} si tengono <b>${tenute.length} ${tenute.length === 1 ? 'base' : 'basi'} su ${NB}</b>, e tra queste ci si aspettano ${num(att, 2)} errori. `
        + (stato.vera
          ? (tutti === 0 ? 'In questa lettura nessuna base è sbagliata.' : `In tutta la lettura ${tutti === 1 ? 'c’è una base sbagliata' : `ci sono ${tutti} basi sbagliate`}; sotto la soglia ${tutti - veri === 1 ? 'ne cade una' : `ne cadono ${tutti - veri}`}.`)
          : 'Mostra la sequenza vera per vedere dove stanno gli errori.');
    }

    function aggiorna() { genera(); riassumi(); disegna(); }

    const tratto = M.scelta({
      etichetta: 'Tratto della lettura',
      valore: stato.tratto,
      opzioni: [{ v: 'inizio', t: 'Inizio' }, { v: 'meta', t: 'Metà' }, { v: 'fine', t: 'Fine' }],
      su: (v) => { stato.tratto = v; aggiorna(); },
    });
    const soglia = M.cursore({ etichetta: 'Soglia di qualità Q', min: 0, max: 40, passo: 1, valore: stato.soglia, su: (v) => { stato.soglia = v; riassumi(); disegna(); } });
    const vera = M.scelta({
      etichetta: 'Sequenza vera',
      valore: 'no',
      opzioni: [{ v: 'no', t: 'Nascosta' }, { v: 'si', t: 'Mostra gli errori' }],
      su: (v) => { stato.vera = v === 'si'; riassumi(); disegna(); },
    });
    const nuovo = M.bottone('Nuova estrazione', () => { stato.seme++; aggiorna(); }, { pieno: true });

    el.append(
      M.due(
        h('div', {}, M.palco(svg), riga, h('p', { class: 'w-dida', html: 'In alto il tracciato, una curva per base: <span style="color:var(--nA)">A</span>, <span style="color:var(--nC)">C</span>, <span style="color:var(--nG)">G</span>, <span style="color:var(--nT)">T</span>. In basso la base chiamata e il suo punteggio; quelle sotto la soglia sono sbiadite. Tocca una base per leggerne i numeri.' })),
        M.pannello(tratto.el, soglia.el, vera.el, nuovo, let_.el, esito)
      ),
      M.nota('Dati simulati: il tracciato è sintetico e la probabilità d’errore viene da una regola semplice (rapporto tra il secondo e il primo picco, regolarità della spaziatura), non dalla tabella calibrata di phred. Esatti sono la relazione Q = −10 log₁₀ p e il conto su tre miliardi di basi.')
    );
    aggiorna();
  });
})();
