/* Sala XIV. La mappa non è il territorio. Dati simulati in 50 dimensioni (nessun dato reale): tre gruppi
   gaussiani isotropi A, B, C (deviazione standard 0,6 per dimensione per B e C, regolabile per A; centri
   A–B a distanza 10, A–C regolabile) e una traiettoria continua che parte da B, nello stesso piano dei
   centri; oppure rumore puro N(0, I).
   Il browser calcola davvero: PCA (matrice di covarianza 50 × 50, metodo delle potenze con deflazione) e
   t-SNE esatto (van der Maaten e Hinton, JMLR 9, 2579–2605, 2008): affinità gaussiane con σ_i trovato per
   bisezione sulla perplessità, t di Student a un grado di libertà sul piano, discesa del gradiente con
   momento (0,5 poi 0,8) e guadagni adattivi, esagerazione 12 per le prime 100 iterazioni, 600 iterazioni,
   partenza dalla PCA riscalata (Kobak e Berens, Nat. Commun. 10, 5416, 2019). Il calcolo procede a blocchi
   di pochi millisecondi per fotogramma, solo mentre la vetrina è in vista. */
(function () {
  'use strict';
  const M = window.Moire;
  const { h, num } = M;
  const DIM = 50, ITER = 600, ESAG = 100, ETA = 100, LATO = 300;
  const GRUPPI = [
    { k: 'A', n: 70 }, { k: 'B', n: 70 }, { k: 'C', n: 50 }, { k: 'T', n: 50 },
  ];
  const N = GRUPPI.reduce((a, g) => a + g.n, 0);
  const SD = 0.6, DAB = 10;

  M.stile('14-mappa', `
.mp-mappe{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:2px}
.mp-mappa{position:relative;background:var(--w-bg);box-shadow:0 0 0 1px var(--w-riga)}
.mp-tit{position:absolute;left:10px;top:8px;margin:0;font:500 13px/1.2 var(--mono);color:var(--w-fg2);pointer-events:none}
.mp-prog{width:100%;height:6px;display:block;accent-color:var(--w-acc)}
.mp-esito{font-size:16px;line-height:1.45;margin:0}
.mp-esito b{color:var(--w-acc)}
.mp-leg{display:flex;flex-wrap:wrap;gap:6px 16px;font-size:14px;color:var(--w-fg2);margin:10px 0 0}
.mp-leg i{display:inline-block;width:11px;height:11px;border-radius:50%;margin-right:6px;vertical-align:-1px}
`);

  M.widget('14-mappa', (el) => {
    const stato = { dati: 'gruppi', amp: 1, dist: 2.5, perp: 30, seme: 1 };
    let X, etich, tpos;            // dati, gruppo di ogni punto, posizione lungo la traiettoria
    let D2, P, Pc, riga = 0, fase = 'fermo', it = 0;
    let Y, uY, gains, num2, pca;

    const tA = M.tela(LATO, LATO), tB = M.tela(LATO, LATO);
    for (const t of [tA, tB]) { t.canvas.setAttribute('role', 'img'); }
    const titA = h('p', { class: 'mp-tit', text: 'PCA' });
    const titB = h('p', { class: 'mp-tit', text: 't-SNE' });
    const prog = h('progress', { class: 'mp-prog', max: ITER, value: 0, 'aria-label': 'Avanzamento del t-SNE' });
    const legenda = h('p', { class: 'mp-leg' });
    const esito = h('p', { class: 'mp-esito', 'aria-live': 'polite' });
    const let_ = M.letture([
      { id: 'it', etichetta: 'iterazioni del t-SNE' },
      { id: 'amp', etichetta: 'larghezza di A rispetto a B sulla mappa (PCA / t-SNE)' },
      { id: 'dist', etichetta: 'distanza A–C rispetto ad A–B sulla mappa (PCA / t-SNE)' },
    ]);

    /* ---------- dati ---------- */
    function genera() {
      const r = M.rng(stato.seme * 104729 + 50);
      X = new Float64Array(N * DIM); etich = new Uint8Array(N); tpos = new Float64Array(N);
      // tre direzioni ortogonali fisse per i centri e la traiettoria
      const cA = new Float64Array(DIM), cB = new Float64Array(DIM), cC = new Float64Array(DIM);
      cB[0] = DAB;
      cC[1] = DAB * stato.dist;
      let i = 0;
      GRUPPI.forEach((g, gi) => {
        for (let k = 0; k < g.n; k++, i++) {
          etich[i] = gi;
          const o = i * DIM;
          if (stato.dati === 'rumore') { for (let d = 0; d < DIM; d++) X[o + d] = M.normale(r); continue; }
          if (g.k === 'T') {
            const t = (k + 0.5) / g.n; tpos[i] = t;
            for (let d = 0; d < DIM; d++) X[o + d] = cB[d] + 0.35 * M.normale(r);
            X[o + 0] += 1 + 3 * t; X[o + 1] -= 2 + 15 * t;
            continue;
          }
          const c = g.k === 'A' ? cA : g.k === 'B' ? cB : cC;
          const sd = g.k === 'A' ? SD * stato.amp : SD;
          for (let d = 0; d < DIM; d++) X[o + d] = c[d] + sd * M.normale(r);
        }
      });
      // distanze al quadrato
      D2 = new Float64Array(N * N);
      for (let a = 0; a < N; a++) for (let b = a + 1; b < N; b++) {
        let s2 = 0;
        for (let d = 0; d < DIM; d++) { const z = X[a * DIM + d] - X[b * DIM + d]; s2 += z * z; }
        D2[a * N + b] = D2[b * N + a] = s2;
      }
      pca = calcolaPCA();
    }

    function calcolaPCA() {
      const m = new Float64Array(DIM);
      for (let i = 0; i < N; i++) for (let d = 0; d < DIM; d++) m[d] += X[i * DIM + d] / N;
      const C = new Float64Array(DIM * DIM);
      for (let i = 0; i < N; i++) for (let a = 0; a < DIM; a++) {
        const za = X[i * DIM + a] - m[a];
        for (let b = a; b < DIM; b++) C[a * DIM + b] += (za * (X[i * DIM + b] - m[b])) / (N - 1);
      }
      for (let a = 0; a < DIM; a++) for (let b = 0; b < a; b++) C[a * DIM + b] = C[b * DIM + a];
      const vett = [];
      for (let c = 0; c < 2; c++) {
        let v = new Float64Array(DIM).map((_, d) => 1 + 0.01 * d), lam = 0;
        for (let k = 0; k < 200; k++) {
          const w = new Float64Array(DIM);
          for (let a = 0; a < DIM; a++) { let s2 = 0; for (let b = 0; b < DIM; b++) s2 += C[a * DIM + b] * v[b]; w[a] = s2; }
          const nuovo = Math.hypot(...w), fermo = Math.abs(nuovo - lam) < 1e-9 * nuovo;
          lam = nuovo; v = w.map((x) => x / lam);
          if (fermo) break;
        }
        // segno fisso: la componente più grande è positiva
        let im = 0; for (let d = 1; d < DIM; d++) if (Math.abs(v[d]) > Math.abs(v[im])) im = d;
        if (v[im] < 0) v = v.map((x) => -x);
        vett.push(v);
        for (let a = 0; a < DIM; a++) for (let b = 0; b < DIM; b++) C[a * DIM + b] -= lam * v[a] * v[b];
      }
      const Z = new Float64Array(2 * N);
      for (let i = 0; i < N; i++) for (let c = 0; c < 2; c++) {
        let s2 = 0; for (let d = 0; d < DIM; d++) s2 += (X[i * DIM + d] - m[d]) * vett[c][d];
        Z[2 * i + c] = s2;
      }
      return Z;
    }

    /* ---------- t-SNE ---------- */
    function rigaP(i) {
      const Ht = Math.log(stato.perp);
      let media = 0; for (let j = 0; j < N; j++) if (j !== i) media += D2[i * N + j] / (N - 1);
      let beta = 1 / Math.max(media, 1e-12), lo = 0, hi = Infinity;
      const p = new Float64Array(N);
      for (let k = 0; k < 64; k++) {
        let sp = 0, sdp = 0;
        for (let j = 0; j < N; j++) { if (j === i) { p[j] = 0; continue; } const e = Math.exp(-beta * D2[i * N + j]); p[j] = e; sp += e; sdp += e * D2[i * N + j]; }
        const H = sp > 0 ? Math.log(sp) + (beta * sdp) / sp : 0;
        if (sp > 0 && Math.abs(H - Ht) < 1e-5) break;
        if (sp > 0 && H > Ht) { lo = beta; beta = hi === Infinity ? beta * 2 : (beta + hi) / 2; }
        else { hi = beta; beta = (beta + lo) / 2; }
      }
      let sp = 0; for (let j = 0; j < N; j++) sp += p[j];
      for (let j = 0; j < N; j++) Pc[i * N + j] = sp > 0 ? p[j] / sp : 0;
    }
    function chiudiP() {
      P = new Float64Array(N * N);
      for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) P[i * N + j] = Math.max((Pc[i * N + j] + Pc[j * N + i]) / (2 * N), 1e-12);
      // partenza: la PCA, riscalata a deviazione standard 1e-4 sulla prima coordinata
      let m0 = 0, m1 = 0; for (let i = 0; i < N; i++) { m0 += pca[2 * i] / N; m1 += pca[2 * i + 1] / N; }
      let sd = 0; for (let i = 0; i < N; i++) sd += (pca[2 * i] - m0) ** 2 / N;
      sd = Math.sqrt(sd) || 1;
      Y = new Float64Array(2 * N);
      for (let i = 0; i < N; i++) { Y[2 * i] = ((pca[2 * i] - m0) / sd) * 1e-4; Y[2 * i + 1] = ((pca[2 * i + 1] - m1) / sd) * 1e-4; }
      uY = new Float64Array(2 * N); gains = new Float64Array(2 * N).fill(1); num2 = new Float64Array(N * N);
      it = 0;
    }
    function passoTsne() {
      let Z = 0;
      for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) {
        const dx = Y[2 * i] - Y[2 * j], dy = Y[2 * i + 1] - Y[2 * j + 1];
        const q = 1 / (1 + dx * dx + dy * dy);
        num2[i * N + j] = num2[j * N + i] = q; Z += 2 * q;
      }
      const es = it < ESAG ? 12 : 1, mom = it < 250 ? 0.5 : 0.8;
      for (let i = 0; i < N; i++) {
        let gx = 0, gy = 0;
        const yi = Y[2 * i], yj = Y[2 * i + 1];
        for (let j = 0; j < N; j++) {
          if (j === i) continue;
          const q = num2[i * N + j], m = (es * P[i * N + j] - q / Z) * q;
          gx += m * (yi - Y[2 * j]); gy += m * (yj - Y[2 * j + 1]);
        }
        const g2 = [4 * gx, 4 * gy];
        for (let c = 0; c < 2; c++) {
          const k = 2 * i + c, g = g2[c];
          gains[k] = Math.sign(g) !== Math.sign(uY[k]) ? gains[k] + 0.2 : Math.max(0.01, gains[k] * 0.8);
          uY[k] = mom * uY[k] - ETA * gains[k] * g;
        }
      }
      let m0 = 0, m1 = 0;
      for (let i = 0; i < N; i++) { Y[2 * i] += uY[2 * i]; Y[2 * i + 1] += uY[2 * i + 1]; m0 += Y[2 * i] / N; m1 += Y[2 * i + 1] / N; }
      for (let i = 0; i < N; i++) { Y[2 * i] -= m0; Y[2 * i + 1] -= m1; }
      it++;
    }

    /* ---------- misure sulla mappa ---------- */
    function misure(Z) {
      const c = [0, 1, 2].map(() => [0, 0, 0]);
      for (let i = 0; i < N; i++) { const g = etich[i]; if (g > 2) continue; c[g][0] += Z[2 * i]; c[g][1] += Z[2 * i + 1]; c[g][2]++; }
      for (const v of c) { v[0] /= v[2]; v[1] /= v[2]; }
      const sp = [0, 0, 0];
      for (let i = 0; i < N; i++) { const g = etich[i]; if (g > 2) continue; sp[g] += ((Z[2 * i] - c[g][0]) ** 2 + (Z[2 * i + 1] - c[g][1]) ** 2) / c[g][2]; }
      const d = (a, b) => Math.hypot(c[a][0] - c[b][0], c[a][1] - c[b][1]);
      return { amp: Math.sqrt(sp[0] / sp[1]), dist: d(0, 2) / d(0, 1) };
    }

    /* ---------- disegno ---------- */
    function colori() {
      return { A: M.css(el, '--mol-l') || '#F0708F', B: M.css(el, '--calc-l') || '#7FA6F5', C: M.css(el, '--mis-l') || '#E8B23A', T: M.css(el, '--w-acc') || '#FDE725', fg: M.css(el, '--w-fg2') || '#aaa' };
    }
    function disegna(t, Z) {
      const { ctx } = t;
      ctx.clearRect(0, 0, LATO, LATO);
      if (!Z) return;
      let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
      for (let i = 0; i < N; i++) { x0 = Math.min(x0, Z[2 * i]); x1 = Math.max(x1, Z[2 * i]); y0 = Math.min(y0, Z[2 * i + 1]); y1 = Math.max(y1, Z[2 * i + 1]); }
      const sc = (LATO - 44) / Math.max(x1 - x0, y1 - y0, 1e-12);
      const ox = (LATO - sc * (x1 + x0)) / 2, oy = (LATO + 10 - sc * (y1 + y0)) / 2;
      const col = colori();
      for (let i = 0; i < N; i++) {
        const g = GRUPPI[etich[i]].k;
        ctx.globalAlpha = stato.dati === 'rumore' ? 0.85 : g === 'T' ? 0.25 + 0.75 * tpos[i] : 0.9;
        ctx.fillStyle = stato.dati === 'rumore' ? col.fg : col[g];
        ctx.beginPath(); ctx.arc(ox + sc * Z[2 * i], oy + sc * Z[2 * i + 1], 2.8, 0, 2 * Math.PI); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    function aggiornaLegenda() {
      legenda.replaceChildren();
      if (stato.dati === 'rumore') { legenda.append(h('span', {}, h('i', { style: { background: 'var(--w-fg2)' } }), `${N} punti di rumore gaussiano, senza nessun gruppo`)); return; }
      const voci = [['var(--mol-l)', 'gruppo A'], ['var(--calc-l)', 'gruppo B'], ['var(--mis-l)', 'gruppo C'], ['var(--w-acc)', 'traiettoria da B (più tenue all’inizio)']];
      for (const [c, t] of voci) legenda.append(h('span', {}, h('i', { style: { background: c } }), t));
    }

    function leggi(finito) {
      let_.imposta('it', fase === 'P' ? 'affinità…' : `${it} / ${ITER}`);
      prog.value = fase === 'P' ? 0 : it;
      if (stato.dati === 'rumore') {
        let_.imposta('amp', '–'); let_.imposta('dist', '–');
        esito.innerHTML = finito ? `Nei dati non c’è nessun gruppo. Con perplessità ${stato.perp} la mappa ${stato.perp < 15 ? 'mostra comunque <b>addensamenti che sembrano isole</b>' : 'è una nuvola quasi uniforme; abbassa la perplessità e guarda che cosa compare'}.` : 'Calcolo in corso…';
        return;
      }
      const mp = misure(pca), mt = fase === 'P' || !Y ? null : misure(Y);
      let_.imposta('amp', `${num(mp.amp, 1)} / ${mt ? num(mt.amp, 1) : '…'}`);
      let_.imposta('dist', `${num(mp.dist, 1)} / ${mt ? num(mt.dist, 1) : '…'}`);
      if (!finito) { esito.textContent = 'Calcolo in corso…'; return; }
      const err = (a, b) => Math.abs(Math.log(a / b));
      const peggio = err(mt.amp, stato.amp) + err(mt.dist, stato.dist) > err(mp.amp, stato.amp) + err(mp.dist, stato.dist) + 0.15;
      esito.innerHTML = `Nei dati A è largo ${num(stato.amp, 1)} volte B e la distanza A–C vale ${num(stato.dist, 1)} volte A–B. Sulla mappa del t-SNE: <b>${num(mt.amp, 1)} volte</b> e <b>${num(mt.dist, 1)} volte</b>. `
        + (peggio ? 'La PCA, lineare, conserva meglio larghezze e distanze; il t-SNE separa bene i gruppi, ma le loro misure sulla mappa non sono quelle vere.' : 'Qui le due mappe si somigliano: allarga A o allontana C e guarda di nuovo.');
      tA.canvas.setAttribute('aria-label', `PCA di ${N} punti in 50 dimensioni: tre gruppi e una traiettoria.`);
    }

    /* ---------- ciclo di calcolo a blocchi ---------- */
    const motore = M.anima(el, () => {
      const t0 = performance.now();
      if (fase === 'P') {
        while (riga < N && performance.now() - t0 < 10) rigaP(riga++);
        if (riga >= N) { chiudiP(); fase = 'tsne'; }
        leggi(false);
        return;
      }
      if (fase === 'tsne') {
        while (it < ITER && performance.now() - t0 < 10) passoTsne();
        const finito = it >= ITER;
        if (!M.ridotto || finito) disegna(tB, Y);
        leggi(finito);
        tB.canvas.setAttribute('aria-label', `t-SNE con perplessità ${stato.perp}, iterazione ${it} di ${ITER}.`);
        if (finito) { fase = 'fatto'; motore.ferma(); }
      }
    });

    // i cursori chiedono un nuovo calcolo al massimo una volta per fotogramma
    let attesa = 0;
    const programma = (nuoviDati) => { attesa = Math.max(attesa, nuoviDati ? 2 : 1); requestAnimationFrame(() => { if (!attesa) return; const n = attesa === 2; attesa = 0; riparti(n); }); };
    function riparti(nuoviDati) {
      if (nuoviDati) { genera(); disegna(tA, pca); aggiornaLegenda(); }
      Pc = new Float64Array(N * N); riga = 0; fase = 'P'; it = 0; Y = null;
      titB.textContent = `t-SNE, perplessità ${stato.perp}`;
      disegna(tB, null);
      leggi(false);
      motore.ferma(); motore.via();
    }

    const cDati = M.scelta({ etichetta: 'Dati', valore: 'gruppi', opzioni: [{ v: 'gruppi', t: 'tre gruppi e una traiettoria' }, { v: 'rumore', t: 'rumore puro' }], su: (v) => { stato.dati = v; cAmp.el.hidden = cDist.el.hidden = v === 'rumore'; riparti(true); } });
    const cAmp = M.cursore({ etichetta: 'Larghezza del gruppo A, rispetto a B', min: 0.4, max: 4, passo: 0.1, valore: stato.amp, formato: (v) => `${num(v, 1)} volte`, su: (v) => { stato.amp = v; programma(true); } });
    const cDist = M.cursore({ etichetta: 'Distanza A–C, rispetto ad A–B', min: 0.6, max: 4, passo: 0.1, valore: stato.dist, formato: (v) => `${num(v, 1)} volte`, su: (v) => { stato.dist = v; programma(true); } });
    const cPerp = M.cursore({ etichetta: 'Perplessità', min: 2, max: 80, passo: 1, valore: stato.perp, su: (v) => { stato.perp = v; programma(false); } });
    const nuovo = M.bottone('Nuovo seme', () => { stato.seme++; riparti(true); }, { pieno: true });

    el.append(
      M.due(
        h('div', {},
          M.palco(h('div', { class: 'mp-mappe' }, h('div', { class: 'mp-mappa' }, tA.canvas, titA), h('div', { class: 'mp-mappa' }, tB.canvas, titB)), prog),
          legenda,
          h('p', { class: 'w-dida', html: 'Le stesse 240 cellule simulate, viste con due metodi. Gli assi non hanno unità: conta solo chi sta vicino a chi.' })),
        M.pannello(cDati.el, cAmp.el, cDist.el, cPerp.el, nuovo, let_.el, esito)
      ),
      M.nota('Calcolo esatto su dati simulati: 240 punti in 50 dimensioni, PCA e t-SNE calcolati dal browser a blocchi brevi, solo mentre la vetrina è in vista. Lo stesso seme dà sempre gli stessi punti.')
    );
    riparti(true);
  });
})();
