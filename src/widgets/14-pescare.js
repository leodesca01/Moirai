// @richiede stat
/* Sala XIV. Pescare molecole. Simulazione: una cellula «tipo» con un numero vero di molecole per 30 geni
   (da 1 a circa 600, in scala logaritmica; numeri scelti per l'esempio, non misurati). Ogni molecola è catturata
   indipendentemente con probabilità p (efficienza di cattura; Klein et al. 2015 misurano 7,1% per inDrop,
   e indicano circa 20% per Smart-seq). Le molecole catturate sono copiate con una PCR di 12 cicli in cui ogni
   copia si duplica con probabilità 0,8 a ogni ciclo (processo di ramificazione: i primi 6 cicli sono simulati
   esattamente, i successivi moltiplicano tutte le copie per lo stesso fattore, che non cambia le proporzioni); il sequenziamento dà a ogni
   molecola un numero di letture di Poisson proporzionale alle sue copie, ed è abbastanza profondo da leggere
   ogni molecola almeno una volta. Con gli identificatori molecolari si contano le molecole; senza, le letture
   divise per la media delle letture per molecola.
   Cellule «identiche»: il numero vero di molecole varia tra cellule come una Poisson attorno al valore tipo.
   «Due tipi mescolati»: metà delle cellule ha i geni pari 4 volte più espressi e i dispari 4 volte meno; l'altra metà il contrario.
   Atteso: frazione di zeri di una Poisson con la media osservata del gene, e^(−media). */
(function () {
  'use strict';
  const M = window.Moire;
  const { h, s, num } = M;
  const NGENI = 30, NCELL = 200, QPCR = 0.8, ESATTI = 6, LETT = 4;
  const VERI = Array.from({ length: NGENI }, (_, i) => Math.max(1, Math.round(10 ** ((2.78 * i) / (NGENI - 1)))));

  M.stile('14-pescare', `
.pq-palchi{display:grid;gap:14px}
.pq-esito{font-size:16px;line-height:1.45;margin:0}
.pq-esito b{color:var(--w-acc)}
`);

  M.widget('14-pescare', (el) => {
    const stato = { p: 0.1, umi: true, tipi: 'uguali', seme: 1 };

    // grafico A: la cellula numero 1, conteggio per gene in scala logaritmica, con una riga per lo zero
    const gA = M.grafico({ w: 640, h: 290, m: { t: 16, r: 18, b: 44, l: 54 }, x: { dom: [0.5, NGENI + 0.5], tacche: [1, 10, 20, 30], etichetta: 'geni, dal più raro al più abbondante' }, y: { dom: [0.25, 1000], log: true, tacche: [1, 10, 100], etichetta: 'molecole contate' }, titolo: 'Una cellula: conteggio osservato e atteso per 30 geni' });
    // grafico B: frazione di zeri su 200 cellule, osservata e attesa da Poisson
    const gB = M.grafico({ w: 640, h: 250, x: { dom: [0.5, NGENI + 0.5], tacche: [1, 10, 20, 30], etichetta: 'geni' }, y: { dom: [0, 1], tacche: [0, 0.25, 0.5, 0.75, 1], fmt: (v) => `${num(100 * v)}%`, etichetta: 'cellule con zero molecole' }, titolo: 'Su 200 cellule: frazione di zeri osservata per gene e attesa da Poisson' });
    const yZero = gA.Y(0.25);
    gA.assi.append(s('text', { x: gA.m.l - 8, y: yZero + 4, 'text-anchor': 'end', text: '0' }));
    const strA = s('g'), strB = s('g');
    gA.g.append(strA); gB.g.append(strB);

    const esito = h('p', { class: 'pq-esito', 'aria-live': 'polite' });
    const let_ = M.letture([
      { id: 'z1', etichetta: 'geni a zero in questa cellula (osservati / attesi)' },
      { id: 'zm', etichetta: 'zeri nelle 200 cellule, in % (osservati / Poisson)' },
      { id: 'cv', etichetta: 'CV del gene 20 (osservato / solo campionamento)' },
    ]);

    function simula() {
      const r = M.rng(stato.seme * 7919 + Math.round(stato.p * 1000) + (stato.tipi === 'misti' ? 17 : 0));
      const X = [];
      for (let c = 0; c < NCELL; c++) {
        const tipoB = stato.tipi === 'misti' && c % 2 === 1;
        const riga = new Float64Array(NGENI);
        for (let g = 0; g < NGENI; g++) {
          let lam = VERI[g];
          if (stato.tipi === 'misti') lam = g % 2 === (tipoB ? 0 : 1) ? lam * 4 : lam / 4;
          const n = M.poisson(r, lam);
          const k = n > 0 ? M.binomiale(r, n, stato.p) : 0;
          // le letture servono solo alla cellula disegnata e al gene 20: gli zeri non cambiano senza identificatori
          if (stato.umi || k === 0 || (c > 0 && g !== 19)) { riga[g] = k; continue; }
          // senza identificatori: letture di ogni molecola catturata dopo la PCR
          let letture = 0;
          for (let i = 0; i < k; i++) {
            // i primi cicli decidono quasi tutta la variabilità: si simulano esattamente, poi la crescita è media
            let copie = 1;
            for (let t = 0; t < ESATTI; t++) copie += M.binomiale(r, copie, QPCR);
            letture += Math.max(1, M.poisson(r, (LETT * copie) / (1 + QPCR) ** ESATTI));
          }
          riga[g] = letture / LETT;
        }
        X.push(riga);
      }
      return X;
    }

    function aggiorna() {
      const X = simula();
      const p = stato.p;
      strA.replaceChildren(); strB.replaceChildren();
      // A: la prima cellula
      const cel = X[0];
      let z1 = 0, z1att = 0;
      for (let g = 0; g < NGENI; g++) {
        const x = gA.X(g + 1);
        const lamVero = stato.tipi === 'misti' ? (g % 2 === 1 ? VERI[g] * 4 : VERI[g] / 4) : VERI[g];
        const att = lamVero * p;
        z1att += Math.exp(-att);
        strA.append(s('line', { x1: x - 7, x2: x + 7, y1: gA.Y(Math.max(0.3, att)), y2: gA.Y(Math.max(0.3, att)), stroke: 'var(--w-fg2)', 'stroke-width': 2 }));
        if (cel[g] > 0) strA.append(s('circle', { cx: x, cy: gA.Y(Math.max(0.3, cel[g])), r: 4.5, fill: 'var(--calc-l)' }));
        else { z1++; strA.append(s('circle', { cx: x, cy: yZero, r: 4.5, fill: 'none', stroke: 'var(--w-acc)', 'stroke-width': 2 })); }
      }
      gA.svg.setAttribute('aria-label', `Una cellula: ${z1} geni su 30 senza nessuna molecola contata, con cattura del ${num(100 * p)}%.`);
      // B: frazione di zeri per gene
      let zTot = 0, zAtt = 0;
      const bw = ((gB.X(2) - gB.X(1)) * 0.62);
      for (let g = 0; g < NGENI; g++) {
        let zeri = 0, somma = 0;
        for (let c = 0; c < NCELL; c++) { if (X[c][g] === 0) zeri++; somma += X[c][g]; }
        const fz = zeri / NCELL, media = somma / NCELL, att = Math.exp(-media);
        zTot += zeri; zAtt += att * NCELL;
        const x = gB.X(g + 1);
        strB.append(s('rect', { x: x - bw / 2, y: gB.Y(fz), width: bw, height: Math.max(0, gB.Y(0) - gB.Y(fz)), fill: 'color-mix(in srgb,var(--calc-l) 70%,transparent)' }));
        strB.append(s('line', { x1: x - bw / 2 - 2, x2: x + bw / 2 + 2, y1: gB.Y(att), y2: gB.Y(att), stroke: 'var(--w-acc)', 'stroke-width': 2.5 }));
      }
      gB.svg.setAttribute('aria-label', `Su 200 cellule, zeri osservati ${num(100 * zTot / (NCELL * NGENI), 1)}%, attesi da Poisson ${num(100 * zAtt / (NCELL * NGENI), 1)}%.`);
      // variabilità del gene 20
      const gi = 19, v = X.map((r) => r[gi]);
      const m = v.reduce((a, b) => a + b, 0) / NCELL;
      const sd = Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / (NCELL - 1));
      const cvAtt = 1 / Math.sqrt(VERI[gi] * p); // Poisson composta con il diradamento: CV = 1/√(λp)
      let_.imposta('z1', `${z1} / ${num(z1att, 1)}`);
      let_.imposta('zm', `${num(100 * zTot / (NCELL * NGENI), 1)} / ${num(100 * zAtt / (NCELL * NGENI), 1)}`);
      let_.imposta('cv', stato.tipi === 'misti' ? `${num(sd / m, 2)} / –` : `${num(sd / m, 2)} / ${num(cvAtt, 2)}`);
      esito.innerHTML = stato.tipi === 'misti'
        ? `Con due tipi mescolati gli zeri sono <b>${num(zTot / zAtt, 1)} volte</b> quelli attesi da una Poisson sola: non è un guasto della misura, è il segno che le cellule sono diverse.`
        : stato.umi
          ? `Con una cattura del ${num(100 * p)}% gli zeri osservati e quelli attesi da Poisson coincidono quasi: <b>nessuno zero in eccesso</b>, solo campionamento.`
          : `Senza identificatori gli zeri sono gli stessi, ma i conteggi si allargano: la variabilità del gene 20 è <b>${num(sd / m / cvAtt, 1)} volte</b> quella del solo campionamento, per colpa della PCR.`;
    }

    // il cursore chiede una nuova simulazione al massimo una volta per fotogramma
    let attesa = false;
    const programma = () => { if (attesa) return; attesa = true; requestAnimationFrame(() => { attesa = false; aggiorna(); }); };
    const cp = M.cursore({ etichetta: 'Efficienza di cattura', min: 0.05, max: 0.4, passo: 0.01, valore: stato.p, formato: (v) => `${num(100 * v)}%`, su: (v) => { stato.p = v; programma(); } });
    const cu = M.scelta({ etichetta: 'Conteggio', valore: 'umi', opzioni: [{ v: 'umi', t: 'con identificatori (UMI)' }, { v: 'pcr', t: 'senza: letture dopo la PCR' }], su: (v) => { stato.umi = v === 'umi'; aggiorna(); } });
    const ct = M.scelta({ etichetta: 'Cellule', valore: 'uguali', opzioni: [{ v: 'uguali', t: 'tutte dello stesso tipo' }, { v: 'misti', t: 'due tipi mescolati' }], su: (v) => { stato.tipi = v; aggiorna(); } });
    const nuovo = M.bottone('Nuova estrazione', () => { stato.seme++; aggiorna(); }, { pieno: true });

    el.append(
      M.due(
        h('div', { class: 'pq-palchi' },
          M.palco(gA.svg),
          h('p', { class: 'w-dida', html: 'Sopra, una cellula: il trattino è il numero atteso di molecole catturate, il punto quello contato; i cerchi vuoti in basso sono gli zeri. Sotto, 200 cellule: la barra è la frazione di cellule in cui il gene è a zero, il trattino la frazione attesa da una Poisson con la stessa media.' }),
          M.palco(gB.svg)),
        M.pannello(cp.el, cu.el, ct.el, nuovo, let_.el, esito)
      ),
      M.nota('Simulazione: numeri di molecole scelti per l’esempio, cattura binomiale, PCR di 12 cicli con duplicazione all’80% per ciclo, sequenziamento che legge ogni molecola catturata almeno una volta. Le efficienze reali vanno da pochi punti percentuali a qualche decina (Klein et al. 2015).')
    );
    aggiorna();
  });
})();
