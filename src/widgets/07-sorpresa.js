// @richiede allinea
/* Sala VII. Quanto è sorprendente una somiglianza?
   Simulazione: coppie di sequenze di DNA casuali, basi equiprobabili e indipendenti, lunghe m e n. Per ogni coppia
   il punteggio del miglior segmento comune senza lacune (+1 uguale, −1 diverso), calcolato esattamente su tutte
   le diagonali (M.allinea.segmento). Teoria: Karlin e Altschul (1990), E = K m n e^(−λS) con λ = ln 3 e K = 1/3
   per questi punteggi (ricavati nel riquadro per esperti della sala). GenBank nel dicembre 1990: 51.306.092 basi
   (note di distribuzione di GenBank, tabella «Growth of GenBank»). */
(function () {
  'use strict';
  const M = window.Moire;
  const { h, s, num } = M;
  const LAMBDA = Math.log(3), K = 1 / 3, REP = 400, GENBANK1990 = 51306092;

  M.stile('07-sorpresa', `
.sp-esito{font-size:15.5px;line-height:1.45;margin:0}
.sp-esito b{color:var(--w-acc)}
.sp-svg .barra{fill:color-mix(in srgb,var(--w-acc) 55%,transparent)}
.sp-svg .barra.su{fill:var(--w-acc)}
.sp-svg .teo{fill:none;stroke:var(--w-fg);stroke-width:2;stroke-linejoin:round}
.sp-svg .teo-p{fill:var(--w-fg)}
.sp-svg .soglia{stroke:var(--w-fg);stroke-width:1.5;stroke-dasharray:4 3}
`);

  M.widget('07-sorpresa', (el) => {
    const A = M.allinea;
    const stato = { m: 100, n: 300, S: 11, seme: 1990 };
    let conti = null, campioni = 0;

    const g = M.grafico({ w: 640, h: 360, m: { t: 34, r: 18, b: 44, l: 54 }, x: { dom: [3.5, 18.5], etichetta: 'punteggio massimo', tacche: [4, 6, 8, 10, 12, 14, 16, 18] }, y: { dom: [0, 0.5], etichetta: 'frazione delle coppie', fmt: (v) => num(v, 1).replace(/,0$/, '') }, titolo: 'Distribuzione dei punteggi massimi tra sequenze casuali' });
    g.svg.classList.add('sp-svg');
    const barre = s('g'), teo = s('g'), sog = s('g');
    g.g.append(barre, teo, sog);

    const let_ = M.letture([
      { id: 'E', etichetta: 'valore E alla soglia' },
      { id: 'oss', etichetta: 'coppie oltre la soglia, osservate' },
      { id: 'teo', etichetta: 'previste dalla teoria, 1 − e⁻ᴱ' },
      { id: 'gb', etichetta: 'soglia per E = 0,01 in GenBank 1990' },
    ]);
    const esito = h('p', { class: 'sp-esito', 'aria-live': 'polite' });

    function simula() {
      const r = M.rng(stato.seme * 104729 + stato.m * 7 + stato.n);
      conti = new Map();
      const a = new Uint8Array(stato.m), b = new Uint8Array(stato.n);
      for (let k = 0; k < REP; k++) {
        for (let i = 0; i < a.length; i++) a[i] = (r() * 4) | 0;
        for (let i = 0; i < b.length; i++) b[i] = (r() * 4) | 0;
        const v = A.segmento(a, b);
        conti.set(v, (conti.get(v) || 0) + 1);
      }
      campioni = REP;
    }
    const E = (S, n = stato.n) => K * stato.m * n * Math.exp(-LAMBDA * S);
    const pMax = (S) => 1 - Math.exp(-E(S)); // probabilità che il massimo sia almeno S

    function disegna() {
      const { X, Y } = g;
      barre.replaceChildren(); teo.replaceChildren(); sog.replaceChildren();
      for (let v = 4; v <= 18; v++) {
        const f = (conti.get(v) || 0) / campioni;
        if (!f) continue;
        const y = Y(Math.min(0.5, f));
        barre.append(s('rect', { class: 'barra' + (v >= stato.S ? ' su' : ''), x: X(v - 0.42), width: X(v + 0.42) - X(v - 0.42), y, height: Y(0) - y }, s('title', { text: `punteggio ${v}: ${num(100 * f, 1)}% delle coppie` })));
      }
      // la previsione di Gumbel per ogni punteggio intero
      const punti = [];
      for (let v = 4; v <= 18; v++) punti.push([v, Math.min(0.5, pMax(v) - pMax(v + 1))]);
      teo.append(s('path', { class: 'teo', d: punti.map((p, i) => `${i ? 'L' : 'M'}${X(p[0]).toFixed(1)} ${Y(p[1]).toFixed(1)}`).join('') }));
      for (const p of punti) teo.append(s('circle', { class: 'teo-p', cx: X(p[0]), cy: Y(p[1]), r: 3.2 }));
      const xs = X(stato.S - 0.5);
      sog.append(s('line', { class: 'soglia', x1: xs, x2: xs, y1: Y(0), y2: Y(0.5) }));
      sog.append(s('text', { class: 'w-txt', x: xs + 6, y: Y(0.47), text: `soglia ${stato.S}` }));
      // letture
      let oltre = 0;
      for (const [v, c] of conti) if (v >= stato.S) oltre += c;
      const e = E(stato.S);
      let_.imposta('E', e < 0.01 ? M.sci(e) : num(e, e < 10 ? 2 : 0));
      let_.imposta('oss', `${num((100 * oltre) / campioni, 1)}%`);
      let_.imposta('teo', `${num(100 * pMax(stato.S), 1)}%`);
      const sGB = Math.ceil(Math.log((K * stato.m * GENBANK1990) / 0.01) / LAMBDA);
      let_.imposta('gb', `${sGB}`);
      const sUna = Math.ceil(Math.log((K * stato.m * stato.n) / 0.01) / LAMBDA);
      esito.innerHTML = e >= 1
        ? `Con un punteggio di ${stato.S} ci si aspettano <b>${num(e, e < 10 ? 1 : 0)}</b> segmenti per puro caso: una somiglianza così non dice niente. Per un valore E di 0,01 servirebbe almeno ${sUna}.`
        : `Un punteggio di almeno ${stato.S} capita per caso in una coppia su ${num(1 / Math.max(pMax(stato.S), 1e-12), 0)} circa. Contro tutto GenBank del 1990 la stessa sequenza dovrebbe arrivare a <b>${sGB}</b> per essere altrettanto sorprendente.`;
      g.svg.setAttribute('aria-label', `Istogramma dei punteggi massimi di ${campioni} coppie casuali lunghe ${stato.m} e ${stato.n}; ${num((100 * oltre) / campioni, 1)} per cento raggiunge la soglia ${stato.S}, contro ${num(100 * pMax(stato.S), 1)} previsto dalla teoria.`);
    }

    const cM = M.cursore({ etichetta: 'Lunghezza della prima sequenza', min: 50, max: 300, passo: 50, valore: stato.m, su: (v) => { stato.m = v; simula(); disegna(); } });
    const cN = M.cursore({ etichetta: 'Lunghezza della seconda («la banca dati»)', min: 100, max: 1000, passo: 100, valore: stato.n, su: (v) => { stato.n = v; simula(); disegna(); } });
    const cS = M.cursore({ etichetta: 'Soglia di punteggio', min: 6, max: 18, valore: stato.S, su: (v) => { stato.S = v; disegna(); } });
    const nuovo = M.bottone('Nuova estrazione', () => { stato.seme++; simula(); disegna(); }, { pieno: true });

    el.append(
      M.due(
        h('div', {}, M.palco(g.svg), h('p', { class: 'w-dida', html: `Barre: ${REP} coppie simulate; quelle colorate pieno raggiungono la soglia. Punti: la previsione di Karlin e Altschul, con λ = ln 3 e K = 1/3.` })),
        M.pannello(cM.el, cN.el, cS.el, nuovo, let_.el, esito)
      ),
      M.nota('Simulazione: basi estratte a sorte con probabilità 1/4 ciascuna. Per ogni coppia si prova ogni diagonale e si tiene il segmento di somma massima. Lo stesso seme dà sempre le stesse sequenze.')
    );
    simula();
    disegna();
  });
})();
