// @richiede allinea
/* Sala VII. La matrice della programmazione dinamica.
   Allineamento globale (Needleman e Wunsch 1970, con penalità di lacuna lineare) o locale (Smith e Waterman 1981)
   di due sequenze scritte da chi guarda. Tutto è calcolato dal browser con src/js/lib/allinea.js;
   la vetrina mostra la tabella che si riempie, le tre caselle da cui nasce ogni numero e il cammino a ritroso. */
(function () {
  'use strict';
  const M = window.Moire;
  const { h, num } = M;
  const MAX = 12;

  M.stile('07-matrice', `
.mx-griglia{display:grid;gap:2px;padding:10px 12px 6px;font:500 clamp(9.5px,2.6vw,12.5px)/1 var(--mono);font-variant-numeric:tabular-nums}
.mx-c{display:flex;align-items:center;justify-content:center;aspect-ratio:1;min-width:0;border-radius:4px;color:var(--w-fg);background:color-mix(in srgb,var(--w-fg) 5%,transparent);transition:background .15s}
.mx-c.vuota{background:transparent;color:transparent}
.mx-c.testa{background:transparent;color:var(--w-fg2);font-weight:650}
.mx-c.zero{color:var(--w-fg2)}
.mx-c.fonte{box-shadow:inset 0 0 0 2px var(--w-fg2)}
.mx-c.scelta{box-shadow:inset 0 0 0 2px var(--w-acc)}
.mx-c.ora{box-shadow:inset 0 0 0 2px var(--w-fg);font-weight:700}
.mx-c.via{background:var(--w-acc);color:var(--w-bg);font-weight:700}
.mx-c.migliore{outline:2px solid var(--w-acc);outline-offset:1px}
.mx-all{margin:4px 12px 14px;padding:10px 12px;border-radius:6px;background:color-mix(in srgb,var(--w-fg) 6%,transparent);font:500 15px/1.35 var(--mono);white-space:pre;overflow-x:auto;color:var(--w-fg)}
.mx-all .m{color:var(--w-fg2)}
.mx-conto{font:500 13px/1.45 var(--mono);color:var(--w-fg2);margin:0;min-height:3.2em}
.mx-conto b{color:var(--w-fg)}
.mx-esito{font-size:15.5px;line-height:1.45;margin:0}
.mx-esito b{color:var(--w-acc)}
.mx-bott{display:flex;flex-wrap:wrap;gap:8px}
`);

  M.widget('07-matrice', (el) => {
    const A = M.allinea;
    const stato = { a: 'CALCOLATORE', b: 'LATORRE', uguale: 1, diverso: -1, gap: -2, locale: false, fatte: 0, passo: false };
    let ris = null, celle = [], ordine = [], via = null;

    const pulisci = (v) => v.toUpperCase().replace(/[^A-Z]/g, '').slice(0, MAX);
    const campoA = M.campo({ etichetta: `Sequenza in alto (fino a ${MAX} lettere)`, valore: stato.a, su: (v) => { stato.a = pulisci(v) || 'A'; nuovo(); } });
    const campoB = M.campo({ etichetta: 'Sequenza a sinistra', valore: stato.b, su: (v) => { stato.b = pulisci(v) || 'A'; nuovo(); } });
    for (const c of [campoA, campoB]) { c.input.maxLength = MAX; c.input.style.textTransform = 'uppercase'; c.input.style.fontFamily = 'var(--mono)'; }
    const modo = M.scelta({ etichetta: 'Allineamento', valore: 'globale', opzioni: [{ v: 'globale', t: 'Globale' }, { v: 'locale', t: 'Locale' }], su: (v) => { stato.locale = v === 'locale'; nuovo(); } });
    const cU = M.cursore({ etichetta: 'Lettere uguali', min: 0, max: 5, valore: stato.uguale, formato: (v) => (v > 0 ? '+' : '') + v, su: (v) => { stato.uguale = v; nuovo(); } });
    const cD = M.cursore({ etichetta: 'Lettere diverse', min: -5, max: 0, valore: stato.diverso, formato: (v) => (v > 0 ? '+' : '') + v, su: (v) => { stato.diverso = v; nuovo(); } });
    const cG = M.cursore({ etichetta: 'Ogni posizione di lacuna', min: -5, max: 0, valore: stato.gap, formato: (v) => String(v).replace('-', '−'), su: (v) => { stato.gap = v; nuovo(); } });
    const bPasso = M.bottone('Un passo', () => { ferma(); stato.passo = true; if (stato.fatte < ordine.length) stato.fatte++; disegna(); });
    const bTutto = M.bottone('Riempi tutto', () => { stato.passo = false; if (M.ridotto) { stato.fatte = ordine.length; disegna(); } else anim.via(); }, { pieno: true });
    const bCapo = M.bottone('Da capo', () => { ferma(); stato.fatte = 0; stato.passo = false; disegna(); });
    const griglia = h('div', { class: 'mx-griglia', role: 'img' });
    const allin = h('div', { class: 'mx-all', 'aria-live': 'polite' });
    const conto = h('p', { class: 'mx-conto' });
    const esito = h('p', { class: 'mx-esito', 'aria-live': 'polite' });
    const let_ = M.letture([{ id: 'p', etichetta: 'punteggio' }, { id: 'u', etichetta: 'lettere uguali' }, { id: 'g', etichetta: 'posizioni di lacuna' }]);

    let accum = 0;
    const anim = M.anima(griglia, (dt) => {
      accum += dt * Math.max(25, ordine.length / 2.5);
      const n = Math.floor(accum);
      if (n) { accum -= n; stato.fatte = Math.min(ordine.length, stato.fatte + n); disegna(); }
      if (stato.fatte >= ordine.length) ferma();
    });
    function ferma() { anim.ferma(); accum = 0; }

    const fmt = (v) => String(v).replace('-', '−');
    function nuovo() {
      ferma();
      ris = A.matrice(stato.a, stato.b, { uguale: stato.uguale, diverso: stato.diverso, gap: stato.gap, locale: stato.locale });
      via = A.percorso(ris);
      ordine = [];
      for (let j = 1; j <= ris.m; j++) for (let i = 1; i <= ris.n; i++) ordine.push([i, j]); // riga per riga, come si legge
      // la tabella: riga = lettera di b (a sinistra), colonna = lettera di a (in alto); allinea.matrice usa a sulle righe
      const n = stato.a.length, m = stato.b.length;
      griglia.style.gridTemplateColumns = `repeat(${n + 2}, minmax(0, 1fr))`;
      griglia.style.maxWidth = `${(n + 2) * 40}px`;
      griglia.replaceChildren();
      celle = [];
      const c = (testo, cls) => { const e = h('span', { class: 'mx-c ' + cls, text: testo }); griglia.append(e); return e; };
      c('', 'vuota'); c('', 'vuota');
      for (const x of stato.a) c(x, 'testa');
      for (let r = 0; r <= m; r++) {
        c(r ? stato.b[r - 1] : '', r ? 'testa' : 'vuota');
        celle[r] = [];
        for (let q = 0; q <= n; q++) celle[r][q] = c('', '');
      }
      stato.fatte = ordine.length;
      disegna();
    }
    // valore della casella: riga r di b, colonna q di a -> H[q][r] nella libreria (a sulle righe)
    const val = (q, r) => ris.H[q * ris.L + r];

    function disegna() {
      const n = stato.a.length, m = stato.b.length;
      const piena = stato.fatte >= ordine.length;
      const fatta = (q, r) => q === 0 || r === 0 || (r - 1) * n + q <= stato.fatte;
      const sulPercorso = new Set(piena ? via.celle.map(([i, j]) => i + ',' + j) : []);
      const ora = !piena && stato.passo && stato.fatte > 0 ? ordine[stato.fatte - 1] : null;
      const fonti = new Set(), scelte = new Set();
      if (ora) {
        const [i, j] = ora, d = ris.dir[i * ris.L + j];
        fonti.add(`${i - 1},${j - 1}`); fonti.add(`${i - 1},${j}`); fonti.add(`${i},${j - 1}`);
        if (d & A.DIAG) scelte.add(`${i - 1},${j - 1}`);
        if (d & A.SU) scelte.add(`${i - 1},${j}`);
        if (d & A.SIN) scelte.add(`${i},${j - 1}`);
      }
      for (let r = 0; r <= m; r++) for (let q = 0; q <= n; q++) {
        const e = celle[r][q], k = q + ',' + r, ok = fatta(q, r);
        const v = val(q, r);
        e.textContent = ok ? fmt(v) : '';
        let cls = 'mx-c';
        if (ok && v === 0 && stato.locale) cls += ' zero';
        if (sulPercorso.has(k)) cls += ' via';
        if (piena && ris.locale && q === ris.best.i && r === ris.best.j) cls += ' migliore';
        if (ora && ora[0] === q && ora[1] === r) cls += ' ora';
        else if (scelte.has(k)) cls += ' scelta';
        else if (fonti.has(k)) cls += ' fonte';
        e.className = cls;
      }
      // il conto della casella corrente
      if (ora) {
        const [i, j] = ora, s = stato.a[i - 1] === stato.b[j - 1] ? stato.uguale : stato.diverso;
        const dD = val(i - 1, j - 1) + s, dS = val(i - 1, j) + stato.gap, dL = val(i, j - 1) + stato.gap;
        const zero = stato.locale ? '; minimo <b>0</b>' : '';
        conto.innerHTML = `Casella ${stato.b[j - 1]}/${stato.a[i - 1]}: diagonale ${fmt(val(i - 1, j - 1))} ${s >= 0 ? '+' : '−'} ${Math.abs(s)} = <b>${fmt(dD)}</b>; dall’alto ${fmt(val(i, j - 1))} − ${-stato.gap} = <b>${fmt(dL)}</b>; da sinistra ${fmt(val(i - 1, j))} − ${-stato.gap} = <b>${fmt(dS)}</b>${zero}. Si tiene il massimo: <b>${fmt(val(i, j))}</b>.`;
      } else conto.textContent = piena ? '' : 'Premi «Un passo» per vedere da dove viene ogni numero, o «Riempi tutto».';
      if (piena) {
        allin.innerHTML = `${esc(via.r1)}\n<span class="m">${esc(via.mezzo)}</span>\n${esc(via.r2)}`;
        let_.imposta('p', fmt(via.punteggio));
        let_.imposta('u', `${via.uguali} su ${via.r1.length}`);
        let_.imposta('g', String(via.gap));
        if (ris.locale && via.punteggio === 0) esito.innerHTML = 'Nessun tratto ha punteggio positivo: con questi punteggi le due sequenze non hanno niente in comune.';
        else if (ris.locale) esito.innerHTML = `Il miglior tratto comune ha punteggio <b>${fmt(via.punteggio)}</b> e finisce nella casella bordata; il resto delle due sequenze non entra nell’allineamento.`;
        else esito.innerHTML = `Il punteggio dell’allineamento globale è nell’ultima casella in basso a destra: <b>${fmt(via.punteggio)}</b>. Il cammino colorato è la sequenza di scelte che lo produce.`;
      } else {
        allin.innerHTML = '\n<span class="m">la tabella non è ancora piena</span>\n';
        for (const id of ['p', 'u', 'g']) let_.imposta(id, '–');
        esito.textContent = `Riempite ${stato.fatte} caselle su ${ordine.length}.`;
      }
      griglia.setAttribute('aria-label', `Tabella di programmazione dinamica, ${m + 1} righe per ${n + 1} colonne, ${stato.locale ? 'allineamento locale' : 'allineamento globale'}. ${piena ? `Punteggio ${fmt(via.punteggio)}. Allineamento: ${via.r1} sopra ${via.r2}.` : ''}`);
    }
    const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');

    el.append(
      M.due(
        h('div', {}, M.palco(h('p', { class: 'w-titolo', style: { padding: '14px 12px 0' }, text: 'La tabella dei punteggi' }), griglia, allin),
          h('p', { class: 'w-dida', html: 'Ogni casella contiene il punteggio del miglior allineamento dei due tratti iniziali che finiscono lì. Bordo grigio: le tre caselle da cui si calcola; bordo colorato: quella scelta.' })),
        M.pannello(campoA.el, campoB.el, modo.el, cU.el, cD.el, cG.el, h('div', { class: 'mx-bott' }, bPasso, bTutto, bCapo), conto, let_.el, esito)
      ),
      M.nota('Calcolo esatto fatto dal browser. Globale: Needleman e Wunsch (1970); locale: Smith e Waterman (1981), con il minimo a zero. Una lacuna lunga k costa k volte la penalità scelta. A parità si segue la diagonale.')
    );
    nuovo();
  });
})();
