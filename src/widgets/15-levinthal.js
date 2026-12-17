/* Sala XV. Il conto di Levinthal e un ripiegamento su reticolo.
   In alto: conformazioni k^n e tempo di una ricerca esaustiva a una data velocità, confrontato con l'età
   dell'universo (13,8 miliardi di anni). Conto esatto, fatto dal browser.
   In basso: il modello HP di Lau e Dill (Macromolecules 22, 3986, 1989) sul reticolo quadrato. Ogni coppia di
   residui idrofobici (H) a contatto senza essere consecutivi vale −1. Monte Carlo di Metropolis a temperatura
   fissa con mosse «a trazione» (pull moves: una mossa sposta un residuo in diagonale e trascina i vicini)
   e mosse delle estremità. Il calcolo procede a pezzi di circa 8 ms per fotogramma, così la pagina resta reattiva.
   I minimi (−9, −8, −14) e il numero esatto di conformazioni della catena di 20 residui (335.116.620 cammini
   autoevitanti di 19 passi) sono stati calcolati per questa mostra con un'enumerazione completa, con potatura per
   le catene più lunghe; per 25 e 36 residui il numero di conformazioni è stimato con la formula asintotica
   dei cammini autoevitanti, A·μⁿ·n^(γ−1) con μ = 2,638, γ = 43/32, A ≈ 1,18. */
(function () {
  'use strict';
  const M = window.Moire;
  const { h, s, num } = M;

  M.stile('15-levinthal', `
.lv-pal{display:grid;gap:8px}
.lv-esito{font-size:16px;line-height:1.45;margin:0}
.lv-esito b{color:var(--w-acc)}
.lv-sep{border:0;border-top:1px solid var(--w-riga);margin:4px 0}
`);

  const SEQ = {
    s20: { s: 'HPHPPHHPHPPHPHHPPHPH', min: -9, conf: '335.116.620' },
    s25: { s: 'PPHPPHHPPPPHHPPPPHHPPPPHH', min: -8, conf: 'circa 5 × 10¹⁰' },
    s36: { s: 'PPPHHPPHHPPPPPHHHHHHHPPHHPPPPHHPPHPP', min: -14, conf: 'circa 2 × 10¹⁵' },
  };
  const ETA = 13.8e9; // anni
  const ANNO = 3.156e7; // secondi
  const apice = (e) => String(e).replace('-', '⁻').replace(/\d/g, (c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]);
  const dieci = (l) => { const e = Math.floor(l), m = 10 ** (l - e); return m >= 9.95 ? `10${apice(e + 1)}` : `${num(m, 1)} × 10${apice(e)}`; };

  M.widget('15-levinthal', (el) => {
    // ---------- il conto ----------
    const cn = M.cursore({ etichetta: 'Residui (n)', min: 10, max: 300, passo: 10, valore: 100, su: conto });
    const ck = M.cursore({ etichetta: 'Conformazioni per residuo (k)', min: 2, max: 10, passo: 1, valore: 3, su: conto });
    const cv = M.cursore({ etichetta: 'Prove al secondo', min: 6, max: 15, passo: 1, valore: 13, formato: (v) => `10${apice(v)}`, su: conto });
    const W = 640, HB = 150, x0 = 24, x1 = W - 24, LMIN = -3, LMAX = 300;
    const XL = (l) => x0 + ((Math.max(LMIN, Math.min(LMAX, l)) - LMIN) / (LMAX - LMIN)) * (x1 - x0);
    const barra = s('svg', { viewBox: `0 0 ${W} ${HB}`, role: 'img' });
    M.zoom(barra, W);
    const sfondo = s('g', { class: 'w-asse' }), segno = s('g');
    barra.append(sfondo, segno);
    const tacche = [[0, '1 secondo'], [Math.log10(ANNO * ETA), 'età dell’universo'], [100, '10¹⁰⁰ s'], [200, '10²⁰⁰ s'], [300, '10³⁰⁰ s']];
    sfondo.append(s('line', { x1: x0, x2: x1, y1: 92, y2: 92 }));
    tacche.forEach(([l, t], i) => {
      sfondo.append(s('line', { x1: XL(l), x2: XL(l), y1: 86, y2: 98 }));
      sfondo.append(s('text', { x: i === 1 ? XL(l) - 6 : XL(l), y: i === 1 ? 136 : 116, 'text-anchor': i === 0 || i === 1 ? 'start' : i === 4 ? 'end' : 'middle', text: t }));
    });
    sfondo.append(s('text', { x: x0, y: 20, text: 'tempo della ricerca esaustiva, in scala logaritmica' }));
    const letConto = M.letture([{ id: 'c', etichetta: 'conformazioni' }, { id: 't', etichetta: 'tempo per provarle tutte' }, { id: 'u', etichetta: 'età dell’universo' }]);

    function conto() {
      const n = cn.valore, k = ck.valore, v = cv.valore;
      const lc = n * Math.log10(k), lt = lc - v, la = lt - Math.log10(ANNO), lu = la - Math.log10(ETA);
      letConto.imposta('c', dieci(lc));
      letConto.imposta('t', la >= 0 ? `${dieci(la)} anni` : lt >= 0 ? `${dieci(lt)} secondi` : 'meno di un secondo');
      letConto.imposta('u', lu > 0 ? `${dieci(lu)} volte` : 'non serve tutta');
      segno.replaceChildren(
        s('rect', { x: x0, y: 74, width: Math.max(2, XL(lt) - x0), height: 18, fill: 'var(--w-acc)', rx: 2 }),
        s('text', { class: 'w-txt', x: Math.min(XL(lt), x1), y: 64, 'text-anchor': XL(lt) > W * 0.7 ? 'end' : 'start', style: { fill: 'var(--w-fg)' }, text: lt >= 0 ? `10${apice(Math.round(lt))} secondi` : 'meno di un secondo' }));
      barra.setAttribute('aria-label', `Con ${n} residui e ${k} conformazioni ciascuno le conformazioni sono ${dieci(lc)}; a 10 alla ${v} prove al secondo servirebbero 10 alla ${Math.round(lt)} secondi.`);
    }

    // ---------- il reticolo ----------
    const st = { seq: 's20', seme: 1, T: 0.4, mosse: 0, migliore: 0, trovatoA: 0, traccia: [] };
    const csq = M.scelta({ etichetta: 'Catena', valore: 's20', opzioni: [{ v: 's20', t: '20 residui' }, { v: 's25', t: '25' }, { v: 's36', t: '36' }], su: (v) => { st.seq = v; nuova(); } });
    const ct = M.cursore({ etichetta: 'Temperatura T', min: 0.1, max: 2, passo: 0.05, valore: st.T, formato: (v) => num(v, 2), su: (v) => { st.T = v; } });
    const WR = 640, HR = 340;
    const ret = s('svg', { viewBox: `0 0 ${WR} ${HR}`, role: 'img' });
    M.zoom(ret, WR);
    const gCat = s('g'), gTr = s('g');
    ret.append(gCat, gTr);
    const letRet = M.letture([{ id: 'e', etichetta: 'energia attuale' }, { id: 'b', etichetta: 'la più bassa trovata' }, { id: 'm', etichetta: 'mosse provate' }]);
    const esito = h('p', { class: 'lv-esito', 'aria-live': 'polite' });
    const bVia = M.bottone('Avvia', () => (giro.acceso ? ferma() : avvia()), { pieno: true });

    el.append(M.due(
      h('div', { class: 'lv-pal' }, M.palco(barra, ret),
        h('p', { class: 'w-dida', html: 'In alto la barra arriva al tempo di una ricerca che prova le conformazioni una alla volta. In basso la catena sul reticolo: residui idrofobici pieni, polari vuoti; le linee tratteggiate sono i contatti tra idrofobici, ciascuno vale −1. La curva a destra segue l’energia; la linea tratteggiata è il minimo.' })),
      M.pannello(cn.el, ck.el, cv.el, letConto.el, h('hr', { class: 'lv-sep' }), csq.el, ct.el,
        h('div', { class: 'w-riga' }, bVia, M.bottone('Nuova estrazione', () => { st.seme++; nuova(); })),
        letRet.el, esito)),
      M.nota('Il conto in alto è esatto. Il Monte Carlo in basso usa un generatore a seme fisso; i minimi delle tre catene sono stati calcolati a parte per enumerazione completa.'));

    // stato della catena
    let n, Hh, x, y, occ, E, r, giro = null;
    const K = 4096, chiave = (a, b) => (a + 2048) * K + (b + 2048);
    const D = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    const libero = (a, b) => !occ.has(chiave(a, b));
    function energia() {
      let e = 0;
      for (let i = 0; i < n; i++) {
        if (!Hh[i]) continue;
        const a = occ.get(chiave(x[i] + 1, y[i])), b = occ.get(chiave(x[i], y[i] + 1));
        if (a !== undefined && Hh[a] && Math.abs(a - i) > 1) e--;
        if (b !== undefined && Hh[b] && Math.abs(b - i) > 1) e--;
      }
      return e;
    }
    function nuova() {
      const q = SEQ[st.seq];
      n = q.s.length; Hh = [...q.s].map((c) => c === 'H');
      x = new Int32Array(n); y = new Int32Array(n); occ = new Map();
      for (let i = 0; i < n; i++) { x[i] = i; y[i] = 0; occ.set(chiave(i, 0), i); }
      r = M.rng(st.seme * 101 + n);
      E = energia(); st.mosse = 0; st.migliore = E; st.trovatoA = 0; st.traccia = [[0, E]];
      disegna(); racconta();
      if (giro && !M.ridotto) avvia();
    }
    // mossa a trazione: i va in L, diagonale rispetto a sé e adiacente a j = i + dir; i - dir va in C, e il resto segue
    function trazione(i, dir) {
      const j = i + dir;
      if (j < 0 || j >= n) return null;
      const cand = [];
      for (const [dx, dy] of D) {
        const Lx = x[j] + dx, Ly = y[j] + dy;
        if (Math.abs(Lx - x[i]) !== 1 || Math.abs(Ly - y[i]) !== 1 || !libero(Lx, Ly)) continue;
        const Cx = Lx + (x[i] - x[j]), Cy = Ly + (y[i] - y[j]), k = i - dir;
        if (!(libero(Cx, Cy) || (k >= 0 && k < n && x[k] === Cx && y[k] === Cy))) continue;
        cand.push([Lx, Ly, Cx, Cy]);
      }
      if (!cand.length) return null;
      const [Lx, Ly, Cx, Cy] = cand[Math.floor(r() * cand.length)];
      const mv = [[i, Lx, Ly]], k = i - dir;
      if (k < 0 || k >= n || (x[k] === Cx && y[k] === Cy)) return mv;
      mv.push([k, Cx, Cy]);
      for (let m = k - dir; m >= 0 && m < n; m -= dir) {
        const p = mv[mv.length - 1];
        if (Math.abs(x[m] - p[1]) + Math.abs(y[m] - p[2]) === 1) break;
        mv.push([m, x[m + 2 * dir], y[m + 2 * dir]]);
      }
      return mv;
    }
    function estremo(i) {
      const j = i === 0 ? 1 : n - 2, [dx, dy] = D[Math.floor(r() * 4)];
      return libero(x[j] + dx, y[j] + dy) ? [[i, x[j] + dx, y[j] + dy]] : null;
    }
    function sposta(mv, vecchi) {
      for (const [q] of mv) occ.delete(chiave(x[q], y[q]));
      for (const [q, a, b] of mv) { x[q] = a; y[q] = b; }
      for (const [q] of mv) { const kk = chiave(x[q], y[q]); if (occ.has(kk)) { annulla(mv, vecchi); return false; } occ.set(kk, q); }
      return true;
    }
    function annulla(mv, vecchi) {
      for (const [q] of mv) if (occ.get(chiave(x[q], y[q])) === q) occ.delete(chiave(x[q], y[q]));
      for (const [q, a, b] of vecchi) { x[q] = a; y[q] = b; occ.set(chiave(a, b), q); }
    }
    function passo() {
      st.mosse++;
      const i = Math.floor(r() * n);
      const mv = (i === 0 || i === n - 1) ? (r() < 0.5 ? estremo(i) : trazione(i, i === 0 ? 1 : -1)) : trazione(i, r() < 0.5 ? 1 : -1);
      if (!mv) return;
      const vecchi = mv.map(([q]) => [q, x[q], y[q]]);
      if (!sposta(mv, vecchi)) return;
      const E2 = energia(), dE = E2 - E;
      if (dE <= 0 || r() < Math.exp(-dE / st.T)) {
        E = E2;
        if (E < st.migliore) { st.migliore = E; if (E <= SEQ[st.seq].min && !st.trovatoA) st.trovatoA = st.mosse; }
      } else annulla(mv, vecchi);
    }
    // disegno della catena centrata nel riquadro
    function disegna() {
      let ax = Infinity, bx = -Infinity, ay = Infinity, by = -Infinity;
      for (let i = 0; i < n; i++) { ax = Math.min(ax, x[i]); bx = Math.max(bx, x[i]); ay = Math.min(ay, y[i]); by = Math.max(by, y[i]); }
      const AW = WR - 220; // a destra resta lo spazio per la traccia dell'energia
      const lato = Math.min(44, (AW - 30) / (bx - ax + 1), (HR - 40) / (by - ay + 1));
      const ox = AW / 2 + 10 - ((ax + bx) / 2) * lato, oy = HR / 2 + ((ay + by) / 2) * lato;
      const X = (i) => ox + x[i] * lato, Y = (i) => oy - y[i] * lato;
      const pezzi = [];
      let d = '';
      for (let i = 0; i < n; i++) d += `${i ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(i).toFixed(1)}`;
      for (let i = 0; i < n; i++) if (Hh[i]) for (let j = i + 2; j < n; j++) if (Hh[j] && Math.abs(x[i] - x[j]) + Math.abs(y[i] - y[j]) === 1) pezzi.push(s('line', { x1: X(i), y1: Y(i), x2: X(j), y2: Y(j), stroke: 'var(--w-acc)', 'stroke-width': 2.5, 'stroke-dasharray': '4 4' }));
      pezzi.unshift(s('path', { d, fill: 'none', stroke: 'var(--w-fg2)', 'stroke-width': Math.max(2, lato * 0.16), 'stroke-linejoin': 'round' }));
      const rr = Math.max(4, lato * 0.3);
      for (let i = 0; i < n; i++) pezzi.push(s('circle', { cx: X(i), cy: Y(i), r: rr, fill: Hh[i] ? 'var(--w-fg)' : 'var(--w-bg)', stroke: Hh[i] ? 'var(--w-fg)' : 'var(--w-fg2)', 'stroke-width': 2 }));
      gCat.replaceChildren(...pezzi);
      // traccia dell'energia
      const tx0 = WR - 196, tw = 180, ty0 = HR / 2 + 60, th = 120, emin = SEQ[st.seq].min;
      const T = st.traccia, tmax = Math.max(1, T[T.length - 1][0]);
      const TX = (m) => tx0 + (m / tmax) * tw, TY = (e) => ty0 - (e / emin) * th;
      let dt = '';
      T.forEach(([m, e], i) => { dt += `${i ? 'L' : 'M'}${TX(m).toFixed(1)} ${TY(e).toFixed(1)}`; });
      gTr.replaceChildren(
        s('line', { x1: tx0, x2: tx0 + tw, y1: TY(emin), y2: TY(emin), stroke: 'var(--w-fg2)', 'stroke-dasharray': '3 3' }),
        s('line', { x1: tx0, x2: tx0 + tw, y1: ty0, y2: ty0, stroke: 'var(--w-riga)' }),
        s('path', { d: dt, fill: 'none', stroke: 'var(--w-acc)', 'stroke-width': 2 }),
        s('text', { class: 'w-txt', x: tx0 + tw, y: TY(emin) - 6, 'text-anchor': 'end', text: `minimo ${String(emin).replace('-', '−')}` }),
        s('text', { class: 'w-txt', x: tx0, y: ty0 + 18, text: 'energia nel tempo' }));
      ret.setAttribute('aria-label', `Catena di ${n} residui sul reticolo, energia ${E}, minimo possibile ${emin}.`);
    }
    function racconta() {
      const q = SEQ[st.seq];
      letRet.imposta('e', String(E).replace('-', '−'));
      letRet.imposta('b', `${String(st.migliore).replace('-', '−')} su ${String(q.min).replace('-', '−')}`);
      letRet.imposta('m', num(st.mosse));
      if (st.trovatoA) esito.innerHTML = `Minimo trovato dopo <b>${num(st.trovatoA)}</b> mosse. Le conformazioni della catena sono ${q.conf}: il Monte Carlo ne ha toccata una frazione minima, perché ogni mossa che abbassa l’energia viene tenuta.`;
      else if (!st.mosse) esito.innerHTML = `La catena parte distesa. Le sue conformazioni sul reticolo sono ${q.conf}; il minimo è ${String(q.min).replace('-', '−')}.`;
      else esito.innerHTML = st.T > 1.2 ? 'A questa temperatura i contatti si formano e si rompono di continuo: la catena non resta piegata.' : st.T < 0.2 ? 'A temperatura così bassa la catena accetta quasi solo mosse in discesa, e può restare ferma in una buca.' : 'La catena cerca: scende, a volte risale di un gradino, poi riprende a scendere.';
    }
    giro = M.anima(el, () => {
      const t0 = performance.now();
      do { for (let k = 0; k < 200; k++) passo(); } while (performance.now() - t0 < 8);
      st.traccia.push([st.mosse, E]);
      if (st.traccia.length > 400) st.traccia = st.traccia.filter((_, i) => i % 2 === 0);
      disegna(); racconta();
      if (st.trovatoA && st.mosse > st.trovatoA * 3 + 20000) ferma();
    });
    function avvia() { giro.via(); bVia.textContent = 'Ferma'; }
    function ferma() { giro.ferma(); bVia.textContent = 'Avvia'; }
    conto(); nuova();
  });
})();
