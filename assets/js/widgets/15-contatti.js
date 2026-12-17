/* Sala XV. I contatti scritti nell'evoluzione: informazione mutua, APC e accoppiamenti diretti su una famiglia simulata.
   La mappa dei contatti «vera» è quella dell'ubiquitina (voce PDB 1UBQ, Vijay-Kumar, Bugg e Cook 1987), calcolata per
   questa mostra: 139 coppie di residui con i carboni β (α per la glicina) a meno di 8 Å e almeno 6 posizioni di distanza.
   Simulazione: modello di Potts con 5 lettere; campi casuali h_i(a) ~ N(0, 1); su ogni contatto un accoppiamento
   β = 1,2 tra coppie di lettere «compatibili» (una permutazione casuale per contatto). Una sequenza radice si porta
   all'equilibrio con il campionamento di Gibbs; poi un albero binario di 10 livelli: a ogni ramo si ricampionano
   0,15·L siti a caso. Le 1.024 foglie sono la famiglia; se ne estraggono N a caso.
   Stime: informazione mutua con pseudoconteggio piccolo; correzione del prodotto medio (APC, Dunn et al. 2008);
   accoppiamenti diretti in campo medio (Morcos et al. 2011) con pseudoconteggio di peso 0,5, norma di Frobenius
   nella misura a somma nulla e APC. Nessun peso alle sequenze. Generatore a seme fisso. */
(function () {
  'use strict';
  const M = window.Moire;
  const { h, s, num } = M;

  M.stile('15-contatti', `
.ct-pal{display:grid;gap:8px}
.ct-tab{width:100%;border-collapse:collapse;font:500 13px/1.3 var(--mono);color:var(--w-fg);margin:2px 0 4px}
.ct-tab th,.ct-tab td{padding:5px 6px;border-bottom:1px solid var(--w-riga);text-align:right;font-variant-numeric:tabular-nums}
.ct-tab th:first-child,.ct-tab td:first-child{text-align:left}
.ct-tab th{color:var(--w-fg2);font-weight:500}
.ct-tab tr.sel td{color:var(--w-acc)}
.ct-esito{font-size:16px;line-height:1.45;margin:0}
.ct-esito b{color:var(--w-acc)}
`);

  const L = 76, q = 5, Q = q - 1, SEP = 6, K = 76;
  // contatti dell'ubiquitina (indici da 0): carboni β a meno di 8 Å, |i − j| ≥ 6
  const CT = [[0,15],[0,16],[0,17],[0,18],[0,61],[0,62],[0,63],[1,13],[1,14],[1,15],[1,16],[1,62],[1,63],[2,13],[2,14],[2,16],[2,55],[2,60],[2,62],[2,63],[2,64],[2,65],[2,66],[3,11],[3,12],[3,13],[3,14],[3,63],[3,64],[3,65],[3,66],[4,11],[4,12],[4,13],[4,14],[4,29],[4,42],[4,65],[4,66],[4,67],[4,68],[5,11],[5,65],[5,66],[5,67],[5,68],[6,12],[6,68],[6,70],[7,68],[7,69],[7,70],[11,65],[12,29],[12,32],[12,33],[14,25],[14,28],[14,29],[14,32],[16,24],[16,25],[16,28],[16,55],[17,55],[18,54],[18,55],[18,56],[18,60],[18,61],[19,54],[19,55],[19,56],[20,54],[20,55],[21,51],[21,52],[21,53],[21,54],[22,42],[22,49],[22,50],[22,51],[22,52],[22,53],[22,54],[22,55],[23,37],[23,51],[23,52],[25,42],[25,49],[25,55],[26,37],[26,40],[26,42],[26,51],[27,37],[29,35],[29,37],[29,40],[29,68],[30,36],[30,37],[35,68],[35,70],[38,73],[39,70],[39,71],[39,72],[39,73],[40,68],[40,70],[40,71],[41,48],[41,68],[41,69],[41,70],[41,71],[42,48],[42,49],[42,66],[42,67],[42,68],[43,49],[43,66],[43,67],[43,68],[43,69],[44,58],[44,60],[44,64],[44,66],[44,67],[45,58],[47,58],[49,58],[49,66],[60,66]];
  const VERO = new Set(CT.map(([i, j]) => i * L + j));
  const NS = [25, 50, 100, 200, 400, 1000];
  const METODI = [{ v: 'mi', t: 'Informazione mutua' }, { v: 'apc', t: 'MI con APC' }, { v: 'dca', t: 'Accoppiamenti diretti' }];

  function genera(seme) {
    const r = M.rng(seme), beta = 1.2;
    const hh = Array.from({ length: L }, () => Array.from({ length: q }, () => M.normale(r)));
    const vic = Array.from({ length: L }, () => []);
    for (const [i, j] of CT) {
      const p = [0, 1, 2, 3, 4];
      for (let k = q - 1; k > 0; k--) { const m = Math.floor(r() * (k + 1)); [p[k], p[m]] = [p[m], p[k]]; }
      const pinv = []; p.forEach((b, a) => (pinv[b] = a));
      vic[i].push([j, p]); vic[j].push([i, pinv]);
    }
    const w = new Float64Array(q);
    const gibbs = (sq, i) => {
      let tot = 0;
      for (let a = 0; a < q; a++) { let e = hh[i][a]; for (const [j, p] of vic[i]) if (p[a] === sq[j]) e += beta; w[a] = Math.exp(e); tot += w[a]; }
      let u = r() * tot, a = 0; while (u > w[a] && a < q - 1) { u -= w[a]; a++; }
      sq[i] = a;
    };
    const radice = Uint8Array.from({ length: L }, () => Math.floor(r() * q));
    for (let k = 0; k < 300 * L; k++) gibbs(radice, Math.floor(r() * L));
    let livello = [radice];
    const g = Math.round(0.15 * L);
    for (let d = 0; d < 10; d++) {
      const nuovo = [];
      for (const p of livello) for (let c = 0; c < 2; c++) { const f = p.slice(); for (let k = 0; k < g; k++) gibbs(f, Math.floor(r() * L)); nuovo.push(f); }
      livello = nuovo;
    }
    // ordine casuale delle foglie: le prime N sono il campione
    for (let k = livello.length - 1; k > 0; k--) { const m = Math.floor(r() * (k + 1)); [livello[k], livello[m]] = [livello[m], livello[k]]; }
    return livello;
  }

  const apc = (S) => {
    const mr = S.map((row, i) => row.reduce((t, v, j) => t + (i === j ? 0 : v), 0) / (L - 1));
    const mm = mr.reduce((a, b) => a + b, 0) / L;
    return S.map((row, i) => row.map((v, j) => v - (mr[i] * mr[j]) / mm));
  };
  function stima(seqs) {
    const N = seqs.length, lam = N, lmi = 0.5;
    const c1 = Array.from({ length: L }, () => new Float64Array(q));
    for (const sq of seqs) for (let i = 0; i < L; i++) c1[i][sq[i]]++;
    const fi = c1.map((v) => v.map((c) => (lam / q + c) / (lam + N)));
    const gi = c1.map((v) => v.map((c) => (lmi / q + c) / (lmi + N)));
    const MI = Array.from({ length: L }, () => new Float64Array(L));
    const D = L * Q, A = Array.from({ length: D }, () => new Float64Array(2 * D));
    const cij = new Float64Array(q * q);
    for (let i = 0; i < L; i++) for (let j = i + 1; j < L; j++) {
      cij.fill(0);
      for (const sq of seqs) cij[sq[i] * q + sq[j]]++;
      let mi = 0;
      for (let a = 0; a < q; a++) for (let b = 0; b < q; b++) {
        const pm = (lmi / (q * q) + cij[a * q + b]) / (lmi + N);
        mi += pm * Math.log(pm / (gi[i][a] * gi[j][b]));
        if (a < Q && b < Q) { const c = (lam / (q * q) + cij[a * q + b]) / (lam + N) - fi[i][a] * fi[j][b]; A[i * Q + a][j * Q + b] = c; A[j * Q + b][i * Q + a] = c; }
      }
      MI[i][j] = MI[j][i] = mi;
    }
    for (let i = 0; i < L; i++) for (let a = 0; a < Q; a++) for (let b = 0; b < Q; b++) A[i * Q + a][i * Q + b] = (a === b ? fi[i][a] : 0) - fi[i][a] * fi[i][b];
    // inversione di Gauss–Jordan sulla matrice affiancata [C | I]
    for (let k = 0; k < D; k++) A[k][D + k] = 1;
    for (let c = 0; c < D; c++) {
      let p = c; for (let rr = c + 1; rr < D; rr++) if (Math.abs(A[rr][c]) > Math.abs(A[p][c])) p = rr;
      if (p !== c) { const t = A[c]; A[c] = A[p]; A[p] = t; }
      const rc = A[c], v = rc[c];
      for (let k = c; k < 2 * D; k++) rc[k] /= v;
      for (let rr = 0; rr < D; rr++) {
        if (rr === c) continue;
        const row = A[rr], m = row[c];
        if (m !== 0) for (let k = c; k < 2 * D; k++) row[k] -= m * rc[k];
      }
    }
    const FN = Array.from({ length: L }, () => new Float64Array(L));
    const J = new Float64Array(q * q), ra = new Float64Array(q), cb = new Float64Array(q);
    for (let i = 0; i < L; i++) for (let j = i + 1; j < L; j++) {
      J.fill(0); ra.fill(0); cb.fill(0);
      for (let a = 0; a < Q; a++) for (let b = 0; b < Q; b++) J[a * q + b] = -A[i * Q + a][D + j * Q + b];
      let m = 0;
      for (let a = 0; a < q; a++) for (let b = 0; b < q; b++) { const v = J[a * q + b]; ra[a] += v / q; cb[b] += v / q; m += v / (q * q); }
      let fn = 0;
      for (let a = 0; a < q; a++) for (let b = 0; b < q; b++) { const v = J[a * q + b] - ra[a] - cb[b] + m; fn += v * v; }
      FN[i][j] = FN[j][i] = Math.sqrt(fn);
    }
    return { mi: MI, apc: apc(MI), dca: apc(FN) };
  }
  function prime(S) {
    const c = [];
    for (let i = 0; i < L; i++) for (let j = i + SEP; j < L; j++) c.push([S[i][j], i, j]);
    c.sort((a, b) => b[0] - a[0]);
    return c.slice(0, K).map(([, i, j]) => [i, j, VERO.has(i * L + j)]);
  }

  M.widget('15-contatti', (el) => {
    const st = { seme: 15, famiglia: null, ris: null, metodo: 'apc' };
    const cn = M.cursore({ etichetta: 'Sequenze nella famiglia (N)', min: 0, max: NS.length - 1, passo: 1, valore: 4, formato: (v) => num(NS[v]), su: () => pianifica() });
    const sm = M.scelta({ etichetta: 'Metodo in evidenza', valore: st.metodo, opzioni: METODI, su: (v) => { st.metodo = v; disegna(); } });
    const C = 5, m0 = 30, WS = m0 + L * C + 12;
    const svg = s('svg', { viewBox: `0 0 ${WS} ${WS}`, role: 'img' });
    M.zoom(svg, WS);
    const gAssi = s('g', { class: 'w-asse' }), gVeri = s('g'), gPred = s('g');
    svg.append(gAssi, gVeri, gPred);
    const P = (i) => m0 + i * C;
    gAssi.append(s('rect', { x: m0, y: m0, width: L * C, height: L * C, fill: 'none', stroke: 'var(--w-riga)' }));
    gAssi.append(s('line', { x1: m0, y1: m0, x2: m0 + L * C, y2: m0 + L * C, stroke: 'var(--w-riga)' }));
    for (const t of [1, 20, 40, 60, 76]) {
      gAssi.append(s('text', { x: P(t - 0.5), y: m0 - 8, 'text-anchor': 'middle', text: t }));
      gAssi.append(s('text', { x: m0 - 6, y: P(t - 0.5) + 4, 'text-anchor': 'end', text: t }));
    }
    // contatti veri: pieni sotto la diagonale, solo il contorno sopra
    let dv = '', du = '';
    for (const [i, j] of CT) { dv += `M${P(i)} ${P(j)}h${C}v${C}h${-C}z`; du += `M${P(j) + 0.5} ${P(i) + 0.5}h${C - 1}v${C - 1}h${-(C - 1)}z`; }
    gVeri.append(s('path', { d: dv, fill: 'var(--w-fg2)' }), s('path', { d: du, fill: 'none', stroke: 'var(--w-fg2)', 'stroke-width': 0.8, opacity: 0.6 }));
    const tab = h('table', { class: 'ct-tab' });
    const letture = M.letture([{ id: 'p', etichetta: 'contatti veri tra le prime 76 coppie' }, { id: 'n', etichetta: 'sequenze usate' }]);
    const esito = h('p', { class: 'ct-esito', 'aria-live': 'polite' });

    el.append(M.due(
      h('div', { class: 'ct-pal' }, M.palco(svg),
        h('p', { class: 'w-dida', html: 'Sotto la diagonale, in grigio, i 139 contatti veri dell’ubiquitina; sopra, il loro contorno. I quadrati pieni sopra la diagonale sono le 76 coppie di colonne più legate secondo il metodo scelto: chiari se sono contatti veri, rossi se non lo sono.' })),
      M.pannello(cn.el, sm.el, M.bottone('Nuova estrazione', () => { st.seme++; st.famiglia = null; pianifica(); }), letture.el, tab, esito)),
      M.nota('Famiglia simulata con un modello di Potts su un albero genealogico; la vetrina conosce i contatti veri, i metodi no. «Nuova estrazione» cambia il seme.'));

    function calcola() {
      if (!st.famiglia) st.famiglia = genera(st.seme * 31 + 7);
      const N = NS[cn.valore], S = stima(st.famiglia.slice(0, N));
      st.ris = { N, liste: { mi: prime(S.mi), apc: prime(S.apc), dca: prime(S.dca) } };
    }
    function disegna() {
      const { N, liste } = st.ris, lista = liste[st.metodo];
      let dg = '', db = '';
      for (const [i, j, v] of lista) { const d = `M${P(j)} ${P(i)}h${C}v${C}h${-C}z`; if (v) dg += d; else db += d; }
      gPred.replaceChildren(s('path', { d: dg, fill: 'var(--w-acc)' }), s('path', { d: db, fill: 'var(--nT)' }));
      const giusti = (k) => liste[k].filter((x) => x[2]).length;
      tab.replaceChildren(
        h('caption', { text: `Con ${num(N)} sequenze: contatti veri tra le prime ${K} coppie` }),
        h('thead', {}, h('tr', {}, h('th', { scope: 'col', text: 'metodo' }), h('th', { scope: 'col', text: 'veri' }), h('th', { scope: 'col', text: 'quota' }))),
        h('tbody', {}, ...METODI.map((m) => h('tr', { class: m.v === st.metodo ? 'sel' : '' }, h('td', { text: m.t }), h('td', { text: num(giusti(m.v)) }), h('td', { text: `${num((100 * giusti(m.v)) / K, 0)}%` })))));
      const g = giusti(st.metodo), nome = METODI.find((m) => m.v === st.metodo).t;
      letture.imposta('p', `${num(g)} su ${K}`);
      letture.imposta('n', num(N));
      const caso = Math.round((K * CT.length) / (((L - SEP) * (L - SEP + 1)) / 2));
      esito.innerHTML = g <= caso * 2 + 2
        ? `Con ${num(N)} sequenze la stima è quasi tutta rumore: ${nome.toLowerCase()} trova ${num(g)} contatti veri su ${K}, contro circa ${caso} attesi scegliendo coppie a caso.`
        : `Con ${num(N)} sequenze ${nome === 'Informazione mutua' ? 'l’informazione mutua grezza' : nome === 'MI con APC' ? 'l’informazione mutua corretta' : 'il modello degli accoppiamenti diretti'} indovina <b>${num(g)}</b> contatti su ${K}; a caso se ne troverebbero circa ${caso}.`;
      svg.setAttribute('aria-label', `Mappa dei contatti dell’ubiquitina: ${CT.length} contatti veri e le ${K} coppie predette con ${nome}, di cui ${g} corrette, usando ${N} sequenze.`);
    }
    let attesa = 0;
    function pianifica() {
      clearTimeout(attesa);
      esito.textContent = 'Calcolo in corso…';
      attesa = setTimeout(() => { calcola(); disegna(); }, 60);
    }
    calcola(); disegna();
  });
})();
