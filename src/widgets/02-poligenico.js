// @richiede stat
/* Sala II. Molti geni, una campana: il modello di Fisher 1918 (Trans. R. Soc. Edinb. 52: 399–433) in piccolo.
   L loci indipendenti, due alleli per locus, frequenza p dell'allele che aumenta il carattere, accoppiamento casuale.
   Effetti uguali a tutti i loci: additivi (valori −a, 0, +a) oppure con dominanza completa (−a, +a, +a).
   A ciò che fanno i geni si somma un termine ambientale normale e indipendente.
   Niente estrazioni: la distribuzione è calcolata per convoluzione esatta.
   Componenti per locus: V_A = 2pq·α² con α = a + d(q − p); V_D = (2pq·d)².
   Correlazioni attese: genitore–figlio ½·V_A/V_P; fratelli (½·V_A + ¼·V_D)/V_P. */
(function () {
  'use strict';
  const M = window.Moire;
  const { h, s, num } = M;
  const S = M.stat;

  M.stile('02-poligenico', `
.pg-svg .pg-cl{stroke:var(--w-fg2);stroke-width:2;opacity:.55}
.pg-svg .pg-cl.sole{stroke:var(--w-acc);opacity:1;stroke-width:3}
.pg-svg .pg-dens{stroke:var(--w-acc);stroke-width:2.5;fill:none}
.pg-svg .pg-area{fill:var(--w-acc);opacity:.14;stroke:none}
.pg-svg .pg-norm{stroke:var(--w-fg);stroke-width:1.5;stroke-dasharray:6 5;fill:none}
.pg-svg .pg-leg{font:500 11.5px var(--mono);fill:var(--w-fg2)}
.pg-esito{font-size:16px;line-height:1.45;margin:0}
.pg-esito b{color:var(--w-acc)}
`);

  // distribuzione del valore genotipico: [valori], [probabilità]
  function genotipi(L, p, dominanza) {
    const q = 1 - p;
    if (dominanza) {
      // per locus: −1 con probabilità q², +1 altrimenti; la somma è −L + 2k con k binomiale
      const vv = [], pp = [];
      for (let k = 0; k <= L; k++) { vv.push(-L + 2 * k); pp.push(S.dBinom(k, L, 1 - q * q)); }
      return { vv, pp };
    }
    let pp = [1];
    const loc = [q * q, 2 * p * q, p * p];
    for (let i = 0; i < L; i++) {
      const nuovo = new Array(pp.length + 2).fill(0);
      for (let j = 0; j < pp.length; j++) for (let k = 0; k < 3; k++) nuovo[j + k] += pp[j] * loc[k];
      pp = nuovo;
    }
    return { vv: pp.map((_, i) => i - L), pp };
  }

  M.widget('02-poligenico', (el) => {
    let L = 1, p = 0.5, amb = 0, dominanza = false;
    const stretto = (el.clientWidth || window.innerWidth) < 520;   // schermi stretti: meno unità in larghezza, scritte più grandi
    const scena = M.palco();
    const letture = M.letture([
      { id: 'classi', etichetta: 'classi possibili' },
      { id: 'h2', etichetta: 'quota additiva della varianza' },
      { id: 'gf', etichetta: 'correlazione genitore–figlio' },
      { id: 'fr', etichetta: 'correlazione tra fratelli' },
    ]);
    const esito = h('p', { class: 'pg-esito', 'aria-live': 'polite' });

    function aggiorna() {
      const q = 1 - p, d = dominanza ? 1 : 0;
      const alfa = 1 + d * (q - p);
      const VA = L * 2 * p * q * alfa * alfa, VD = L * (2 * p * q * d) ** 2;
      const VG = VA + VD, VP = VG / (1 - amb), sdP = Math.sqrt(VP), sE = Math.sqrt(amb); // sE: ambiente in unità di sdP
      const { vv, pp } = genotipi(L, p, dominanza);
      const mediaG = vv.reduce((a, v, i) => a + v * pp[i], 0);
      const z = vv.map((v) => (v - mediaG) / sdP);
      const passo = (dominanza ? 2 : 1) / sdP;                 // distanza tra due classi, in deviazioni standard
      const dens = (x) => { let a = 0; for (let i = 0; i < z.length; i++) { const u = (x - z[i]) / sE; if (u > -8 && u < 8) a += pp[i] * S.dNorm(u) / sE; } return a; };
      const rip = (x) => { let a = 0; for (let i = 0; i < z.length; i++) a += pp[i] * (sE > 0 ? S.pNorm((x - z[i]) / sE) : (x >= z[i] ? 1 : 0)); return a; };

      // curva del carattere e altezza massima
      const punti = [];
      let yMax = 0.42;
      if (amb > 0) for (let x = -4; x <= 4.0001; x += 0.02) { const y = dens(x); punti.push([x, y]); if (y > yMax) yMax = y; }
      const alte = pp.map((pr) => pr / passo);                 // classi come densità equivalente
      if (amb === 0) for (const a of alte) if (a > yMax) yMax = a;
      yMax = Math.ceil(yMax * 1.08 * 10) / 10;

      const g = M.grafico({
        w: stretto ? 420 : 640, h: stretto ? 340 : 400, m: { t: 18, r: 16, b: 46, l: stretto ? 36 : 44 },
        x: { dom: [-4, 4], etichetta: stretto ? 'deviazioni standard dalla media' : 'valore del carattere, in deviazioni standard dalla media', tacche: [-4, -3, -2, -1, 0, 1, 2, 3, 4], fmt: (v) => (v < 0 ? '−' : '') + Math.abs(v) },
        y: { dom: [0, yMax], n: 4, fmt: (v) => num(v, 1) },
        titolo: 'Distribuzione del carattere',
      });
      g.svg.classList.add('pg-svg');
      // classi genotipiche
      z.forEach((zz, i) => {
        if (zz < -4 || zz > 4 || pp[i] < 1e-6) return;
        g.g.append(s('line', { class: 'pg-cl' + (amb === 0 ? ' sole' : ''), x1: g.X(zz), x2: g.X(zz), y1: g.Y(0), y2: g.Y(Math.min(yMax, alte[i])) }));
      });
      if (amb > 0) {
        const dd = punti.map((pt, i) => `${i ? 'L' : 'M'}${g.X(pt[0]).toFixed(1)} ${g.Y(pt[1]).toFixed(1)}`).join('');
        g.g.append(s('path', { class: 'pg-area', d: `${dd}L${g.X(4)} ${g.Y(0)}L${g.X(-4)} ${g.Y(0)}Z` }), s('path', { class: 'pg-dens', d: dd }));
      }
      const norm = [];
      for (let x = -4; x <= 4.0001; x += 0.05) norm.push([x, S.dNorm(x)]);
      g.linea(norm, { class: 'pg-norm' });
      // legenda in alto a destra, misurata in unità del disegno dal bordo
      const lx = g.w - g.m.r - 176;
      g.g.append(
        s('line', { class: 'pg-norm', x1: lx, x2: lx + 26, y1: 30, y2: 30 }), s('text', { class: 'pg-leg', x: lx + 34, y: 34, text: 'curva normale' }),
        s('line', { class: 'pg-cl' + (amb === 0 ? ' sole' : ''), x1: lx, x2: lx + 26, y1: 48, y2: 48 }), s('text', { class: 'pg-leg', x: lx + 34, y: 52, text: 'classi genotipiche' }),
      );
      if (amb > 0) g.g.append(s('line', { class: 'pg-dens', x1: lx, x2: lx + 26, y1: 66, y2: 66 }), s('text', { class: 'pg-leg', x: lx + 34, y: 70, text: 'carattere osservato' }));
      scena.replaceChildren(g.svg);

      // distanza dalla normale: massimo scarto tra le due funzioni di ripartizione
      let D = 0;
      if (amb > 0) { for (let x = -5; x <= 5; x += 0.01) D = Math.max(D, Math.abs(rip(x) - S.pNorm(x))); } else {
        let cum = 0;
        for (let i = 0; i < z.length; i++) { const F = S.pNorm(z[i]); D = Math.max(D, Math.abs(cum - F)); cum += pp[i]; D = Math.max(D, Math.abs(cum - F)); }
      }
      const nClassi = pp.filter((x) => x > 0).length;
      const h2 = VA / VP, rGF = 0.5 * h2, rFR = (0.5 * VA + 0.25 * VD) / VP;
      letture.imposta('classi', num(nClassi));
      letture.imposta('h2', num(h2, 2));
      letture.imposta('gf', num(rGF, 2));
      letture.imposta('fr', num(rFR, 2));
      const pc = num(D * 100, D < 0.01 ? 2 : 1);
      esito.innerHTML = D > 0.08
        ? `Le classi si contano a occhio. La distribuzione cumulata dista dalla normale fino a <b>${pc} punti percentuali</b>.`
        : D > 0.02
          ? `Comincia a sembrare una campana, ma i gradini ci sono: lo scarto massimo dalla normale è di <b>${pc} punti percentuali</b>.`
          : `Una campana. Lo scarto massimo dalla normale è di <b>${pc} punti percentuali</b>: con qualche centinaio di misure nessuno distinguerebbe le classi.`;
      g.svg.setAttribute('aria-label', `Distribuzione di un carattere che dipende da ${L} ${L === 1 ? 'locus' : 'loci'}${dominanza ? ' con dominanza completa' : ' con effetti additivi'}, ambiente ${num(amb * 100)}% della varianza: ${nClassi} classi genotipiche, scarto massimo dalla curva normale ${pc} punti percentuali.`);
    }

    const cL = M.cursore({ etichetta: 'Loci', min: 1, max: 100, passo: 1, valore: L, su: (v) => { L = v; aggiorna(); } });
    const cP = M.cursore({ etichetta: 'Frequenza dell’allele «più»', min: 0.1, max: 0.9, passo: 0.05, valore: p, formato: (v) => num(v, 2), su: (v) => { p = v; aggiorna(); } });
    const cE = M.cursore({ etichetta: 'Quota dell’ambiente nella varianza', min: 0, max: 80, passo: 5, valore: 0, formato: (v) => `${v}%`, su: (v) => { amb = v / 100; aggiorna(); } });
    const cD = M.scelta({ etichetta: 'Effetti dei due alleli', opzioni: [{ v: 'add', t: 'si sommano' }, { v: 'dom', t: 'uno domina' }], valore: 'add', su: (v) => { dominanza = v === 'dom'; aggiorna(); } });

    el.append(M.due(scena, M.pannello(cL.el, cE.el, cD.el, cP.el, letture.el, esito,
      M.nota('Ogni tratto verticale è una classe genotipica; l’altezza è la sua frequenza, messa in scala per confrontarla con la curva. Popolazione che si accoppia a caso, loci indipendenti e di effetto uguale.'))));
    aggiorna();
  });
})();
