/* Sala XI. Montare un genoma con le parole.
   Calcolo esatto nel browser. Genoma giocattolo di 38 basi: quattro tratti unici di 5 basi separati da tre copie
   della ripetizione CATTGC. Letture senza errori che partono da ogni posizione; le parole di k lettere (k-meri)
   sono gli archi del grafo di de Bruijn, con molteplicità pari al numero di volte che compaiono nel genoma, e le
   parole di k − 1 lettere i nodi (Pevzner, Tang e Waterman 2001). Il disegno fonde i tratti senza incroci.
   Il numero di genomi compatibili è il numero di cammini euleriani distinti dal primo all'ultimo nodo, calcolato
   con il teorema BEST: si aggiunge un arco dall'ultimo al primo nodo, si contano gli alberi orientati con il
   teorema matrice-albero (determinante con l'algoritmo di Bareiss, in BigInt), si moltiplica per ∏(grado − 1)!
   e si divide per ∏ m(e)! per non contare due volte le copie dello stesso arco. Controllato per enumerazione. */
(function () {
  'use strict';
  const M = window.Moire;
  const { h, s, num } = M;
  const U = ['ATGGA', 'TCCAG', 'GAACT', 'AGGTC'], R = 'CATTGC';
  const GENOMA = U[0] + R + U[1] + R + U[2] + R + U[3];
  let istanza = 0;

  M.stile('11-debruijn', `
.db-svg .arco{fill:none;stroke:var(--w-fg2);stroke-linecap:round}
.db-svg .arco.rip{stroke:var(--w-acc)}
.db-svg .nodo{fill:var(--w-bg);stroke:var(--w-fg);stroke-width:1.6}
.db-svg .nodo.br{fill:var(--w-acc);stroke:var(--w-acc)}
.db-svg .nodo.est{fill:var(--w-fg)}
.db-svg .pt{fill:var(--w-fg2)}
.db-svg .ptr{fill:var(--w-acc)}
.db-gen{font:600 15px/1.4 var(--mono,monospace);letter-spacing:.06em;margin:0 0 6px;color:var(--w-fg);word-break:break-all}
.db-gen .r{color:var(--w-acc);text-decoration:underline;text-underline-offset:3px}
.db-esito{font-size:15.5px;line-height:1.45;margin:0}
.db-esito b{color:var(--w-acc)}
`);

  // determinante intero esatto (Bareiss) su BigInt
  function det(A) {
    const n = A.length;
    if (!n) return 1n;
    const m = A.map((r) => r.map(BigInt));
    let prec = 1n, segno = 1n;
    for (let k = 0; k < n - 1; k++) {
      if (m[k][k] === 0n) {
        const i = m.findIndex((r, j) => j > k && r[k] !== 0n);
        if (i < 0) return 0n;
        [m[k], m[i]] = [m[i], m[k]];
        segno = -segno;
      }
      for (let i = k + 1; i < n; i++) for (let j = k + 1; j < n; j++) m[i][j] = (m[i][j] * m[k][k] - m[i][k] * m[k][j]) / prec;
      prec = m[k][k];
    }
    return segno * m[n - 1][n - 1];
  }
  const fatt = (n) => { let f = 1n; for (let i = 2n; i <= BigInt(n); i++) f *= i; return f; };

  function analizza(k, lungL) {
    if (k > lungL) return null;
    // le parole di k lettere contenute nelle letture (che partono da ogni posizione), con la loro molteplicità nel genoma
    const mult = new Map();
    for (let i = 0; i + k <= GENOMA.length; i++) { const w = GENOMA.slice(i, i + k); mult.set(w, (mult.get(w) || 0) + 1); }
    const nodi = new Map(); // parola di k − 1 → { id, in: [], out: [], primo }
    const nodo = (w) => { if (!nodi.has(w)) nodi.set(w, { w, in: [], out: [], primo: GENOMA.indexOf(w) }); return nodi.get(w); };
    const archi = [...mult].map(([w, m]) => {
      const a = { w, m, da: nodo(w.slice(0, -1)), a: nodo(w.slice(1)), rip: false };
      a.da.out.push(a); a.a.in.push(a);
      // un arco «di ripetizione» se la parola cade dentro una copia di R in tutte le sue occorrenze
      return a;
    });
    const inizio = nodi.get(GENOMA.slice(0, k - 1)), fine = nodi.get(GENOMA.slice(-(k - 1)));
    // conteggio dei genomi compatibili con il teorema BEST
    const lista = [...nodi.values()];
    lista.forEach((v, i) => (v.id = i));
    const n = lista.length;
    const A = Array.from({ length: n }, () => new Array(n).fill(0));
    for (const a of archi) A[a.da.id][a.a.id] += a.m;
    A[fine.id][inizio.id] += 1;
    const out = A.map((r) => r.reduce((x, y) => x + y, 0));
    const Lr = [];
    for (let i = 1; i < n; i++) { const r = []; for (let j = 1; j < n; j++) r.push((i === j ? out[i] : 0) - A[i][j]); Lr.push(r); }
    let conto = det(Lr);
    for (const d of out) conto *= fatt(d - 1);
    let den = 1n;
    for (const a of archi) den *= fatt(a.m);
    conto /= den;
    // il grafo compatto: nodi con incroci (o estremi) e tratti senza incroci tra loro
    const incrocio = (v) => v.in.length !== 1 || v.out.length !== 1 || v === inizio || v === fine;
    const cnodi = lista.filter(incrocio).sort((x, y) => x.primo - y.primo);
    const tratti = [];
    for (const v of cnodi) for (const a0 of v.out) {
      let a = a0, lett = 1, m = a0.m;
      while (!incrocio(a.a)) { a = a.a.out[0]; lett++; m = Math.min(m, a.m); }
      tratti.push({ da: v, a: a.a, lett, m });
    }
    const brNodi = lista.filter((v) => v.in.length > 1 || v.out.length > 1).length;
    return { nodi: n, archi: archi.length, cnodi, tratti, conto, brNodi };
  }

  M.widget('11-debruijn', (el) => {
    const id = `db${++istanza}`;
    const stato = { k: 5, L: 12 };
    const W = 560, H = 400;
    const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', class: 'db-svg' });
    const defs = s('defs', {},
      s('marker', { id: `${id}-p`, viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 9, markerHeight: 9, markerUnits: 'userSpaceOnUse', orient: 'auto-start-reverse' }, s('path', { class: 'pt', d: 'M0 0L10 5L0 10z' })),
      s('marker', { id: `${id}-r`, viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 9, markerHeight: 9, markerUnits: 'userSpaceOnUse', orient: 'auto-start-reverse' }, s('path', { class: 'ptr', d: 'M0 0L10 5L0 10z' })));
    const strato = s('g');
    svg.append(defs, strato);
    M.zoom && M.zoom(svg, W);

    const gen = h('p', { class: 'db-gen', 'aria-label': `Genoma: ${GENOMA}` });
    for (const [i, u] of U.entries()) {
      gen.append(u);
      if (i < 3) gen.append(h('span', { class: 'r', text: R }));
    }
    const let_ = M.letture([
      { id: 'n', etichetta: 'nodi (parole di k − 1 lettere)' },
      { id: 'a', etichetta: 'archi (parole di k lettere)' },
      { id: 'b', etichetta: 'nodi con più ingressi o uscite' },
      { id: 'g', etichetta: 'genomi compatibili con le parole' },
      { id: 'c', etichetta: 'copertura in parole, con 30 letture per base' },
    ]);
    const esito = h('p', { class: 'db-esito', 'aria-live': 'polite' });
    const cK = M.cursore({ etichetta: 'Lunghezza delle parole, k', min: 3, max: 14, valore: stato.k, su: (v) => { stato.k = v; disegna(); } });
    const cL = M.cursore({ etichetta: 'Lunghezza delle letture', min: 6, max: 20, valore: stato.L, su: (v) => { stato.L = v; disegna(); } });

    const cx = W / 2, cy = H / 2 + 4;
    function posizioni(cn) {
      const n = cn.length, p = new Map();
      if (n === 1) p.set(cn[0], [cx, cy]);
      else if (n === 2) { p.set(cn[0], [110, cy]); p.set(cn[1], [W - 110, cy]); }
      else {
        const r = Math.min(150, 118 + n * 2);
        cn.forEach((v, i) => { const t = Math.PI + (2 * Math.PI * i) / n; p.set(v, [cx + 1.4 * r * Math.cos(t), cy + r * Math.sin(t)]); });
      }
      return p;
    }

    function disegna() {
      strato.replaceChildren();
      const r = analizza(stato.k, stato.L);
      if (!r) {
        strato.append(s('text', { class: 'w-txt', x: cx, y: cy, 'text-anchor': 'middle', text: 'Nessuna parola di k lettere: le letture sono più corte di k.' }));
        ['n', 'a', 'b', 'g', 'c'].forEach((x) => let_.imposta(x, '–'));
        esito.innerHTML = `Con letture di ${stato.L} basi non esistono parole di ${stato.k} lettere. Per usare parole lunghe <b>servono letture lunghe</b>.`;
        svg.setAttribute('aria-label', 'Grafo vuoto: le letture sono più corte delle parole.');
        return;
      }
      const P = posizioni(r.cnodi);
      const coppie = new Map();
      const etichette = r.tratti.length <= 12;
      for (const t of r.tratti) {
        const chiave = t.da === t.a ? `${t.da.w}` : [t.da.w, t.a.w].sort().join('|');
        const ordine = coppie.get(chiave) || 0;
        coppie.set(chiave, ordine + 1);
        const [x1, y1] = P.get(t.da), [x2, y2] = P.get(t.a);
        const rip = t.m > 1;
        const attr = { class: 'arco' + (rip ? ' rip' : ''), 'stroke-width': 1.6 + (t.m - 1) * 1.4, 'marker-end': `url(#${id}-${rip ? 'r' : 'p'})` };
        let d, lx, ly;
        if (t.da === t.a) {
          const base = Math.atan2(y1 - cy, x1 - cx) || -Math.PI / 2;
          const ang = base + (ordine - 0.5) * 0.9, l = 78;
          const c1 = [x1 + l * Math.cos(ang - 0.42), y1 + l * Math.sin(ang - 0.42)], c2 = [x1 + l * Math.cos(ang + 0.42), y1 + l * Math.sin(ang + 0.42)];
          const e = [x1 + 9 * Math.cos(ang + 0.5), y1 + 9 * Math.sin(ang + 0.5)];
          d = `M${x1.toFixed(1)} ${y1.toFixed(1)}C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${e[0].toFixed(1)} ${e[1].toFixed(1)}`;
          lx = x1 + 0.78 * l * Math.cos(ang); ly = y1 + 0.78 * l * Math.sin(ang);
        } else {
          const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1;
          const nx = -dy / len, ny = dx / len;
          const verso = t.da.w < t.a.w ? 1 : -1;
          const off = (r.cnodi.length === 2 && r.tratti.length === 1) ? 0 : verso * (22 + ordine * 26);
          const mx = (x1 + x2) / 2 + nx * off, my = (y1 + y2) / 2 + ny * off;
          const fx = x2 - (dx / len) * 10, fy = y2 - (dy / len) * 10;
          d = `M${x1.toFixed(1)} ${y1.toFixed(1)}Q${mx.toFixed(1)} ${my.toFixed(1)} ${fx.toFixed(1)} ${fy.toFixed(1)}`;
          lx = (x1 + 2 * mx + x2) / 4; ly = (y1 + 2 * my + y2) / 4 - 6;
        }
        strato.append(s('path', { d, ...attr }, s('title', { text: `${t.lett} ${t.lett === 1 ? 'parola' : 'parole'} di fila${t.m > 1 ? `, ripetute ${t.m} volte nel genoma` : ''}` })));
        if (etichette) strato.append(s('text', { class: 'w-txt', x: lx, y: ly, 'text-anchor': 'middle', text: `${t.lett}${t.m > 1 ? ` ×${t.m}` : ''}` }));
      }
      for (const v of r.cnodi) {
        const [x, y] = P.get(v);
        const est = v.primo === 0 || v.w === GENOMA.slice(-(stato.k - 1));
        const br = v.in.length > 1 || v.out.length > 1;
        strato.append(s('circle', { class: 'nodo' + (br ? ' br' : est ? ' est' : ''), cx: x, cy: y, r: 8 }, s('title', { text: v.w })));
        if (r.cnodi.length <= 10) {
          // l'etichetta va sotto il nodo, o sopra se gli anelli escono verso il basso
          const anelli = r.tratti.some((t) => t.da === v && t.a === v);
          const giu = anelli && y > cy + 5;
          const ux = 0, uy = giu ? -1 : 1;
          strato.append(s('text', { class: 'w-txt', x: x + ux * 24, y: y + uy * 24 + 4, 'text-anchor': 'middle', 'font-family': 'var(--mono,monospace)', text: v.w }));
        }
      }
      let_.imposta('n', num(r.nodi));
      let_.imposta('a', num(r.archi));
      let_.imposta('b', num(r.brNodi));
      const g = r.conto;
      let_.imposta('g', g < 1000000n ? num(Number(g)) : M.sci(Number(g)));
      let_.imposta('c', num((30 * (stato.L - stato.k + 1)) / stato.L, 1));
      if (g === 1n) esito.innerHTML = `<b>Un solo genoma</b> è compatibile con le parole di ${stato.k} lettere: il grafo è un filo e si legge da un capo all’altro.`;
      else if (stato.k - 1 <= R.length && stato.k > 4) esito.innerHTML = `Le parole di ${stato.k} lettere non bastano a distinguere le tre copie di ${R}: <b>${num(Number(g))} genomi</b> diversi spiegano le stesse letture. Serve k − 1 maggiore di ${R.length}.`;
      else esito.innerHTML = `Con parole così corte anche ripetizioni casuali di poche lettere creano incroci: <b>${g < 1000000n ? num(Number(g)) : M.sci(Number(g))}</b> genomi compatibili.`;
      svg.setAttribute('aria-label', `Grafo di de Bruijn compatto per k = ${stato.k}: ${r.cnodi.length} nodi e ${r.tratti.length} tratti; ${g === 1n ? 'un solo genoma compatibile' : `${g} genomi compatibili`}.`);
    }

    el.append(
      M.due(
        h('div', {}, gen, M.palco(svg), h('p', { class: 'w-dida', text: 'Pallini colorati: parole di k − 1 lettere con più ingressi o uscite; pallini chiari: inizio e fine. Ogni freccia è un tratto senza incroci: il numero dice quante parole contiene, «×3» che il tratto compare tre volte nel genoma.' })),
        M.pannello(cK.el, cL.el, let_.el, esito)
      ),
      M.nota('Calcolo esatto su letture senza errori, una per ogni posizione del genoma. Il numero di genomi compatibili conta i cammini euleriani distinti con il teorema BEST. La copertura in parole è 30 × (L − k + 1) / L.')
    );
    disegna();
  });
})();
