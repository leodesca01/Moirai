/* Allineamento di sequenze e alberi da distanze, per le vetrine della sala VII.
   - matrice(a, b, opz): programmazione dinamica con penalità di gap lineare.
     Globale: Needleman e Wunsch (1970) nella forma quadratica di Sankoff (1972) e Sellers (1974).
     Locale: Smith e Waterman (1981).
   - percorso(ris): il cammino a ritroso e le due righe allineate.
   - segmento(a, b, opz): miglior coppia di segmenti senza gap (il punteggio MSP di Altschul et al. 1990).
   - locale(a, b, opz): solo il punteggio di Smith e Waterman, in memoria lineare.
   - differenze(a, b, opz): allinea due sequenze per intero e conta le posizioni diverse.
   - upgma(D), nj(D): alberi da una matrice di distanze, con tutti i passi intermedi
     (Sokal e Michener 1958; Saitou e Nei 1987).
   Le sequenze sono stringhe o vettori di interi. Nessuna dipendenza. */
(function () {
  'use strict';
  const M = window.Moire || (window.Moire = {});

  const DIAG = 1, SU = 2, SIN = 4; // da dove si arriva a una casella: diagonale, dall'alto (gap nella seconda), da sinistra (gap nella prima)

  function matrice(a, b, { uguale = 1, diverso = -1, gap = -2, locale: loc = false, punti = null } = {}) {
    const n = a.length, m = b.length, L = m + 1;
    const H = new Int32Array((n + 1) * L);
    const dir = new Uint8Array((n + 1) * L);
    const p = punti || ((x, y) => (x === y ? uguale : diverso));
    if (!loc) {
      for (let i = 1; i <= n; i++) { H[i * L] = i * gap; dir[i * L] = SU; }
      for (let j = 1; j <= m; j++) { H[j] = j * gap; dir[j] = SIN; }
    }
    let best = { i: n, j: m, valore: 0 };
    let max = -Infinity;
    for (let i = 1; i <= n; i++) {
      for (let j = 1; j <= m; j++) {
        const d = H[(i - 1) * L + j - 1] + p(a[i - 1], b[j - 1]);
        const su = H[(i - 1) * L + j] + gap;
        const sin = H[i * L + j - 1] + gap;
        let v = Math.max(d, su, sin);
        let da = 0;
        if (loc && v <= 0) v = 0;
        else da = (d === v ? DIAG : 0) | (su === v ? SU : 0) | (sin === v ? SIN : 0);
        H[i * L + j] = v;
        dir[i * L + j] = da;
        if (loc && v > max) { max = v; best = { i, j, valore: v }; }
      }
    }
    if (!loc) best = { i: n, j: m, valore: H[n * L + m] };
    else if (max <= 0) best = { i: 0, j: 0, valore: 0 };
    return { H, dir, n, m, L, a, b, locale: loc, best, a_: (i, j) => H[i * L + j] };
  }

  // cammino a ritroso: a parità si preferisce la diagonale, poi il gap nella seconda sequenza
  function percorso(ris) {
    const { H, dir, L, a, b, locale: loc, best } = ris;
    let i = best.i, j = best.j;
    const celle = [[i, j]];
    let r1 = '', r2 = '', mezzo = '';
    while (i > 0 || j > 0) {
      const da = dir[i * L + j];
      if (!da) break; // in un allineamento locale: la casella da cui si riparte da zero
      if (da & DIAG) {
        r1 = a[i - 1] + r1; r2 = b[j - 1] + r2; mezzo = (a[i - 1] === b[j - 1] ? '|' : '.') + mezzo;
        i--; j--;
      } else if (da & SU) { r1 = a[i - 1] + r1; r2 = '-' + r2; mezzo = ' ' + mezzo; i--; }
      else { r1 = '-' + r1; r2 = b[j - 1] + r2; mezzo = ' ' + mezzo; j--; }
      celle.push([i, j]);
    }
    let uguali = 0, diversi = 0, gap = 0;
    for (const c of mezzo) { if (c === '|') uguali++; else if (c === '.') diversi++; else gap++; }
    return { celle, r1, r2, mezzo, punteggio: best.valore, inizio: [i, j], fine: [best.i, best.j], uguali, diversi, gap, H };
  }

  // miglior coppia di segmenti senza gap: su ogni diagonale, la sottosequenza di somma massima
  function segmento(a, b, { uguale = 1, diverso = -1 } = {}) {
    const n = a.length, m = b.length;
    let max = 0;
    for (let k = -(n - 1); k < m; k++) {
      let i = k < 0 ? -k : 0, j = k < 0 ? 0 : k, corr = 0;
      for (; i < n && j < m; i++, j++) {
        corr += a[i] === b[j] ? uguale : diverso;
        if (corr < 0) corr = 0;
        else if (corr > max) max = corr;
      }
    }
    return max;
  }

  // solo il punteggio dell'allineamento locale con gap, due righe di memoria
  function locale(a, b, { uguale = 1, diverso = -1, gap = -2 } = {}) {
    const n = a.length, m = b.length;
    let prec = new Int32Array(m + 1), corr = new Int32Array(m + 1), max = 0;
    for (let i = 1; i <= n; i++) {
      const ai = a[i - 1];
      corr[0] = 0;
      for (let j = 1; j <= m; j++) {
        let v = prec[j - 1] + (ai === b[j - 1] ? uguale : diverso);
        const su = prec[j] + gap, sin = corr[j - 1] + gap;
        if (su > v) v = su;
        if (sin > v) v = sin;
        if (v < 0) v = 0;
        corr[j] = v;
        if (v > max) max = v;
      }
      const t = prec; prec = corr; corr = t;
    }
    return max;
  }

  // allineamento globale e conteggio delle posizioni diverse (i gap non si contano)
  function differenze(a, b, opz = { uguale: 1, diverso: -1, gap: -2 }) {
    const p = percorso(matrice(a, b, opz));
    return { diversi: p.diversi, uguali: p.uguali, gap: p.gap, confrontati: p.uguali + p.diversi };
  }

  /* ---------- alberi ---------- */
  // Ogni passo: { a, b, nuovo, membri: [foglie di a, foglie di b], valore, ra, rb }
  // I nodi: 0..n-1 foglie, n.. nodi interni nell'ordine di creazione. albero.figli[nodo] = [[figlio, lunghezza], …]

  function upgma(D) {
    const n = D.length;
    const attivi = Array.from({ length: n }, (_, i) => i);
    const membri = Array.from({ length: n }, (_, i) => [i]);
    const alt = new Array(n).fill(0);
    const figli = {};
    const d = new Map();
    const k = (i, j) => (i < j ? i + ',' + j : j + ',' + i);
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) d.set(k(i, j), D[i][j]);
    const passi = [];
    let prossimo = n;
    while (attivi.length > 1) {
      let min = Infinity, pa = -1, pb = -1;
      for (let x = 0; x < attivi.length; x++) for (let y = x + 1; y < attivi.length; y++) {
        const v = d.get(k(attivi[x], attivi[y]));
        if (v < min - 1e-12) { min = v; pa = attivi[x]; pb = attivi[y]; }
      }
      const nuovo = prossimo++;
      const h = min / 2;
      figli[nuovo] = [[pa, h - alt[pa]], [pb, h - alt[pb]]];
      alt[nuovo] = h;
      membri[nuovo] = membri[pa].concat(membri[pb]);
      for (const c of attivi) {
        if (c === pa || c === pb) continue;
        // media su tutte le coppie di foglie: pesata per la grandezza dei due gruppi
        d.set(k(nuovo, c), (d.get(k(pa, c)) * membri[pa].length + d.get(k(pb, c)) * membri[pb].length) / membri[nuovo].length);
      }
      passi.push({ a: pa, b: pb, nuovo, membri: [membri[pa], membri[pb]], valore: min, ra: h - alt[pa], rb: h - alt[pb], altezza: h });
      attivi.splice(attivi.indexOf(pa), 1);
      attivi.splice(attivi.indexOf(pb), 1);
      attivi.push(nuovo);
    }
    return { n, passi, figli, radice: prossimo - 1, membri, altezze: alt, conRadice: true };
  }

  function nj(D) {
    const n = D.length;
    const attivi = Array.from({ length: n }, (_, i) => i);
    const membri = Array.from({ length: n }, (_, i) => [i]);
    const figli = {};
    const d = new Map();
    const k = (i, j) => (i < j ? i + ',' + j : j + ',' + i);
    const dist = (i, j) => (i === j ? 0 : d.get(k(i, j)));
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) d.set(k(i, j), D[i][j]);
    const passi = [];
    let prossimo = n;
    while (attivi.length > 2) {
      const r = attivi.length;
      const somma = new Map(attivi.map((i) => [i, attivi.reduce((t, j) => t + dist(i, j), 0)]));
      let min = Infinity, pa = -1, pb = -1;
      for (let x = 0; x < r; x++) for (let y = x + 1; y < r; y++) {
        const i = attivi[x], j = attivi[y];
        const q = (r - 2) * dist(i, j) - somma.get(i) - somma.get(j);
        if (q < min - 1e-9) { min = q; pa = i; pb = j; }
      }
      const nuovo = prossimo++;
      const dab = dist(pa, pb);
      let ra = dab / 2 + (somma.get(pa) - somma.get(pb)) / (2 * (r - 2));
      let rb = dab - ra;
      if (ra < 0) { ra = 0; rb = dab; } else if (rb < 0) { rb = 0; ra = dab; } // rami negativi portati a zero, come si fa di solito
      figli[nuovo] = [[pa, ra], [pb, rb]];
      membri[nuovo] = membri[pa].concat(membri[pb]);
      for (const c of attivi) {
        if (c === pa || c === pb) continue;
        d.set(k(nuovo, c), (dist(pa, c) + dist(pb, c) - dab) / 2);
      }
      passi.push({ a: pa, b: pb, nuovo, membri: [membri[pa], membri[pb]], valore: dab, q: min, ra, rb });
      attivi.splice(attivi.indexOf(pa), 1);
      attivi.splice(attivi.indexOf(pb), 1);
      attivi.push(nuovo);
    }
    // gli ultimi due nodi sono uniti da un solo ramo
    const [u, v] = attivi;
    const ultimo = { a: u, b: v, lunghezza: Math.max(0, dist(u, v)) };
    return { n, passi, figli, ultimo, membri, conRadice: false };
  }

  // Mette la radice a metà del cammino più lungo tra due foglie di un albero senza radice (per poterlo disegnare).
  // Restituisce { figli, radice } con la stessa convenzione di upgma; i nodi esistenti conservano il numero.
  function radiceAMeta(alb) {
    const vicini = new Map();
    const lega = (x, y, l) => {
      if (!vicini.has(x)) vicini.set(x, []);
      if (!vicini.has(y)) vicini.set(y, []);
      vicini.get(x).push([y, l]); vicini.get(y).push([x, l]);
    };
    for (const [p, ff] of Object.entries(alb.figli)) for (const [f, l] of ff) lega(+p, f, l);
    lega(alb.ultimo.a, alb.ultimo.b, alb.ultimo.lunghezza);
    const lontano = (da) => {
      const dist = new Map([[da, 0]]), prec = new Map();
      const pila = [da];
      while (pila.length) {
        const x = pila.pop();
        for (const [y, l] of vicini.get(x)) if (!dist.has(y)) { dist.set(y, dist.get(x) + l); prec.set(y, x); pila.push(y); }
      }
      let best = da;
      for (const [x, v] of dist) if (x < alb.n && v > dist.get(best)) best = x;
      return { best, dist, prec };
    };
    const p1 = lontano(0).best;
    const { best: p2, dist, prec } = lontano(p1);
    const meta = dist.get(p2) / 2;
    // risale da p2 finché supera la metà: il ramo (x, genitore) contiene il punto medio
    let x = p2;
    while (dist.get(prec.get(x)) > meta) x = prec.get(x);
    const y = prec.get(x);
    const lx = dist.get(x) - meta, ly = meta - dist.get(y);
    const radice = Math.max(...vicini.keys()) + 1;
    const figli = {};
    const scendi = (nodo, da) => {
      const ff = vicini.get(nodo).filter(([z]) => z !== da);
      if (ff.length) { figli[nodo] = ff; for (const [z] of ff) scendi(z, nodo); }
    };
    figli[radice] = [[x, lx], [y, ly]];
    scendi(x, y); scendi(y, x);
    return { figli, radice };
  }

  // ordine delle foglie dall'alto in basso e profondità (distanza dalla radice) di ogni nodo
  function disposizione(figli, radice) {
    const ordine = [], prof = new Map([[radice, 0]]), y = new Map();
    const visita = (nodo) => {
      const ff = figli[nodo];
      if (!ff) { y.set(nodo, ordine.length); ordine.push(nodo); return; }
      for (const [f, l] of ff) { prof.set(f, prof.get(nodo) + l); visita(f); }
      y.set(nodo, ff.reduce((t, [f]) => t + y.get(f), 0) / ff.length);
    };
    visita(radice);
    return { ordine, prof, y };
  }

  M.allinea = { matrice, percorso, segmento, locale, differenze, upgma, nj, radiceAMeta, disposizione, DIAG, SU, SIN };
})();
