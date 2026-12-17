/* Sala XV. Due angoli: la mappa di Ramachandran.
   La mappa è calcolata nel browser con un modello a sfere rigide, sullo stile di Ramachandran, Ramakrishnan e
   Sasisekharan (J. Mol. Biol. 7, 95, 1963). Lo scheletro di un residuo di alanina (o di glicina) tra due legami
   peptidici trans si costruisce con lunghezze e angoli di legame standard; per ogni coppia di atomi la cui distanza
   dipende da φ o da ψ si confronta la distanza con due soglie di contatto, «normale» ed «estrema» (valori tipici
   da sfere rigide: C–C 3,2 e 3,0 Å, C–O 2,8 e 2,7, C–N 2,9 e 2,8, N–O 2,7 e 2,6, O–O 2,8 e 2,7, N–N 2,7 e 2,6,
   X–H 2,4 e 2,2, H–H 2,0 e 1,9). Per le coppie separate da tre legami le soglie si riducono di 0,2 Å; l'idrogeno
   sul carbonio α è omesso. L'angolo τ tra N, Cα e C si può cambiare (111° di partenza). È un modello semplificato,
   non una ricostruzione esatta dei calcoli del 1963.
   I punti sono i 74 residui dell'ubiquitina con φ e ψ definiti (residui 2–75), calcolati per questa mostra dalle
   coordinate della voce PDB 1UBQ (Vijay-Kumar, Bugg e Cook, J. Mol. Biol. 194, 531, 1987), catena A; la struttura
   secondaria viene dai record HELIX e SHEET della voce (H elica α, G elica 3₁₀, E filamento, C il resto). */
(function () {
  'use strict';
  const M = window.Moire;
  const { h, s, num } = M;

  M.stile('15-angoli', `
.ra-pal{display:grid;gap:8px}
.ra-mol{border-top:1px solid var(--w-riga)}
.ra-esito{font-size:16px;line-height:1.45;margin:0}
.ra-esito b{color:var(--w-acc)}
.ra-leg{display:flex;flex-wrap:wrap;gap:6px 14px;font:500 12.5px/1.3 var(--mono);color:var(--w-fg2);margin:0;padding:0 4px 8px;list-style:none}
.ra-leg li{display:flex;align-items:center;gap:6px}
.ra-leg i{display:inline-block;width:11px;height:11px;border-radius:50%}
.ra-leg i.q{border-radius:2px}
.ra-map{cursor:crosshair;touch-action:none}
`);

  // φ, ψ e struttura secondaria dei residui 2–75 dell'ubiquitina (1UBQ), calcolati dalle coordinate depositate
  const UBQ = [[2,'Q',-91,138,'E'],[3,'I',-131,163,'E'],[4,'F',-116,140,'E'],[5,'V',-118,114,'E'],[6,'K',-95,128,'E'],[7,'T',-100,171,'E'],[8,'L',-73,-7,'C'],[9,'T',-101,15,'C'],[10,'G',77,17,'E'],[11,'K',-96,138,'E'],[12,'T',-120,132,'E'],[13,'I',-109,142,'E'],[14,'T',-101,140,'E'],[15,'L',-126,154,'E'],[16,'E',-112,121,'E'],[17,'V',-139,171,'E'],[18,'E',-120,145,'C'],[19,'P',-55,-25,'C'],[20,'S',-80,-8,'C'],[21,'D',-71,148,'C'],[22,'T',-84,160,'C'],[23,'I',-61,-37,'H'],[24,'E',-58,-40,'H'],[25,'N',-65,-44,'H'],[26,'V',-58,-46,'H'],[27,'K',-61,-38,'H'],[28,'A',-66,-38,'H'],[29,'K',-64,-37,'H'],[30,'I',-70,-40,'H'],[31,'Q',-62,-49,'H'],[32,'D',-53,-42,'H'],[33,'K',-94,-24,'H'],[34,'E',-124,-6,'H'],[35,'G',81,5,'C'],[36,'I',-80,125,'C'],[37,'P',-57,137,'C'],[38,'P',-57,-32,'C'],[39,'D',-68,-16,'C'],[40,'Q',-96,-10,'E'],[41,'Q',-85,130,'E'],[42,'R',-121,116,'E'],[43,'L',-104,130,'E'],[44,'I',-122,132,'E'],[45,'F',-144,130,'E'],[46,'A',48,46,'C'],[47,'G',62,22,'C'],[48,'K',-115,143,'E'],[49,'Q',-86,130,'E'],[50,'L',-80,138,'E'],[51,'E',-102,140,'C'],[52,'D',-48,-42,'C'],[53,'G',-83,-9,'C'],[54,'R',-85,165,'C'],[55,'T',-105,165,'C'],[56,'L',-61,-36,'G'],[57,'S',-64,-30,'G'],[58,'D',-56,-39,'G'],[59,'Y',-91,5,'G'],[60,'N',58,45,'C'],[61,'I',-89,116,'C'],[62,'Q',-103,170,'C'],[63,'K',-55,143,'C'],[64,'E',67,19,'E'],[65,'S',-71,160,'E'],[66,'T',-119,127,'E'],[67,'L',-103,155,'E'],[68,'H',-106,136,'E'],[69,'L',-107,116,'E'],[70,'V',-108,140,'E'],[71,'L',-96,139,'E'],[72,'R',-118,99,'E'],[73,'L',-84,150,'C'],[74,'R',-98,94,'C'],[75,'G',120,126,'C']];
  const TRE = { A: 'Ala', R: 'Arg', N: 'Asn', D: 'Asp', C: 'Cys', Q: 'Gln', E: 'Glu', G: 'Gly', H: 'His', I: 'Ile', L: 'Leu', K: 'Lys', M: 'Met', F: 'Phe', P: 'Pro', S: 'Ser', T: 'Thr', W: 'Trp', Y: 'Tyr', V: 'Val' };
  const gradi = (v) => `${String(v).replace('-', '−')}°`;
  const SS = { H: ['elica α', 'var(--mol-l)'], G: ['elica 3₁₀', 'var(--mis-l)'], E: ['filamento β', 'var(--calc-l)'], C: ['altro', 'var(--w-fg)'] };

  // ---------- geometria ----------
  const rad = Math.PI / 180;
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const unit = (a) => { const l = Math.hypot(a[0], a[1], a[2]); return [a[0] / l, a[1] / l, a[2] / l]; };
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  // colloca D dati A, B, C, la lunghezza CD, l'angolo BCD e il diedro ABCD (metodo NeRF)
  function nerf(a, b, c, l, ang, tor) {
    const bc = unit(sub(c, b)), n = unit(cross(sub(b, a), bc)), m = cross(n, bc);
    const t = ang * rad, d = tor * rad, x = -l * Math.cos(t), y = l * Math.sin(t) * Math.cos(d), z = l * Math.sin(t) * Math.sin(d);
    return [c[0] + x * bc[0] + y * m[0] + z * n[0], c[1] + x * bc[1] + y * m[1] + z * n[1], c[2] + x * bc[2] + y * m[2] + z * n[2]];
  }
  const NOMI = ['CA0', 'C0', 'O0', 'N1', 'H1', 'CA1', 'CB1', 'C1', 'O1', 'N2', 'H2', 'CA2'];
  const ETI = { CA0: 'Cα', C0: 'C', O0: 'O', N1: 'N', H1: 'H', CA1: 'Cα', CB1: 'Cβ', C1: 'C', O1: 'O', N2: 'N', H2: 'H', CA2: 'Cα' };
  const LEGAMI = [['CA0', 'C0'], ['C0', 'O0'], ['C0', 'N1'], ['N1', 'H1'], ['N1', 'CA1'], ['CA1', 'CB1'], ['CA1', 'C1'], ['C1', 'O1'], ['C1', 'N2'], ['N2', 'H2'], ['N2', 'CA2']];
  function costruisci(phi, psi, tau = 111) {
    const A = {};
    A.CA0 = [0, 0, 0]; A.C0 = [1.525, 0, 0];
    A.N1 = nerf([0, 1, 0], A.CA0, A.C0, 1.329, 116.2, 180);
    A.O0 = nerf(A.N1, A.CA0, A.C0, 1.231, 120.5, 180);
    A.CA1 = nerf(A.CA0, A.C0, A.N1, 1.458, 121.7, 180);
    A.H1 = nerf(A.CA0, A.C0, A.N1, 1.01, 119.5, 0);
    A.C1 = nerf(A.C0, A.N1, A.CA1, 1.525, tau, phi);
    A.CB1 = nerf(A.C0, A.N1, A.CA1, 1.53, 110.4, phi - 120); // carbonio β di un L-amminoacido
    A.N2 = nerf(A.N1, A.CA1, A.C1, 1.329, 116.2, psi);
    A.O1 = nerf(A.N1, A.CA1, A.C1, 1.231, 120.5, psi + 180);
    A.CA2 = nerf(A.CA1, A.C1, A.N2, 1.458, 121.7, 180);
    A.H2 = nerf(A.CA1, A.C1, A.N2, 1.01, 119.5, 0);
    return A;
  }
  const LIM = { CC: [3.2, 3.0], CO: [2.8, 2.7], CN: [2.9, 2.8], CH: [2.4, 2.2], OO: [2.8, 2.7], NO: [2.7, 2.6], HO: [2.4, 2.2], NN: [2.7, 2.6], HN: [2.4, 2.2], HH: [2.0, 1.9] };
  const ORD = 'CNOH';
  const limite = (a, b) => { const k = [a[0], b[0]].sort((x, y) => ORD.indexOf(x) - ORD.indexOf(y)).join(''); return LIM[k] || LIM[k[1] + k[0]]; };
  // distanza in legami tra due atomi
  const vicini = {}; for (const n of NOMI) vicini[n] = [];
  for (const [a, b] of LEGAMI) { vicini[a].push(b); vicini[b].push(a); }
  function separa(a, b) {
    const coda = [[a, 0]], visti = new Set([a]);
    while (coda.length) { const [x, k] = coda.shift(); if (x === b) return k; for (const y of vicini[x]) if (!visti.has(y)) { visti.add(y); coda.push([y, k + 1]); } }
    return 99;
  }
  // coppie la cui distanza cambia con φ o ψ
  const COPPIE = (() => {
    const prove = [[-60, -40], [60, 150], [180, 180], [-120, 0]].map(([f, p]) => costruisci(f, p));
    const out = [];
    for (let i = 0; i < NOMI.length; i++) for (let j = i + 1; j < NOMI.length; j++) {
      const a = NOMI[i], b = NOMI[j], v = prove.map((A) => dist(A[a], A[b]));
      if (Math.max(...v) - Math.min(...v) < 0.01) continue;
      const [n, o] = limite(a, b), r = separa(a, b) === 3 ? 0.2 : 0;
      out.push({ a, b, n: n - r, o: o - r });
    }
    return out;
  })();
  // 2 = permesso, 1 = al limite, 0 = urto; con l'elenco delle coppie sotto la soglia normale
  function valuta(A, gly) {
    let c = 2; const sotto = [];
    for (const p of COPPIE) {
      if (gly && (p.a === 'CB1' || p.b === 'CB1')) continue;
      const d = dist(A[p.a], A[p.b]);
      if (d < p.n) { sotto.push({ ...p, d }); c = Math.min(c, d < p.o ? 0 : 1); }
    }
    sotto.sort((x, y) => (x.d - x.o) - (y.d - y.o));
    return { c, sotto };
  }
  const PASSO = 5, NC = 360 / PASSO;
  const griglie = {};
  function griglia(gly, tau) {
    const k = (gly ? 'g' : 'a') + tau;
    if (griglie[k]) return griglie[k];
    const g = new Uint8Array(NC * NC);
    for (let i = 0; i < NC; i++) for (let j = 0; j < NC; j++) g[i * NC + j] = valuta(costruisci(-180 + (j + 0.5) * PASSO, -180 + (i + 0.5) * PASSO, tau), gly).c;
    return (griglie[k] = g);
  }

  M.widget('15-angoli', (el) => {
    const st = { phi: -63, psi: -42, gly: false, sel: -1, tau: 111 };
    const W = 420, H0 = 420;
    const g = M.grafico({ w: W, h: H0, m: { t: 14, r: 14, b: 46, l: 54 }, x: { dom: [-180, 180], etichetta: 'φ (gradi)', tacche: [-180, -90, 0, 90, 180] }, y: { dom: [-180, 180], etichetta: 'ψ (gradi)', tacche: [-180, -90, 0, 90, 180] }, titolo: 'Mappa di Ramachandran' });
    g.svg.classList.add('ra-map');
    const zone = s('g'), punti = s('g'), mira = s('g', { 'pointer-events': 'none' });
    g.g.append(zone, punti, mira);
    const cx = (f) => g.X(f), cy = (p) => g.Y(p);
    function disegnaZone() {
      const gr = griglia(st.gly, st.tau), path = ['', '', ''];
      const lw = cx(-180 + PASSO) - cx(-180), lh = cy(-180) - cy(-180 + PASSO);
      for (let i = 0; i < NC; i++) {
        let j = 0;
        while (j < NC) {
          const c = gr[i * NC + j]; let k = j;
          while (k < NC && gr[i * NC + k] === c) k++;
          path[c] += `M${cx(-180 + j * PASSO).toFixed(1)} ${(cy(-180 + (i + 1) * PASSO)).toFixed(1)}h${((k - j) * lw).toFixed(1)}v${lh.toFixed(1)}h${(-(k - j) * lw).toFixed(1)}z`;
          j = k;
        }
      }
      zone.replaceChildren(
        s('path', { d: path[0], fill: 'var(--w-bg)' }),
        s('path', { d: path[1], fill: 'var(--w-fg2)', opacity: 0.35 }),
        s('path', { d: path[2], fill: 'var(--w-fg2)', opacity: 0.75 }));
    }
    // i punti veri
    const nodi = UBQ.map((r, i) => {
      const [n, aa, f, p, ss] = r, col = SS[ss][1];
      const forma = aa === 'G'
        ? s('rect', { x: cx(f) - 4.2, y: cy(p) - 4.2, width: 8.4, height: 8.4, fill: col, stroke: 'var(--w-bg)', 'stroke-width': 1.2 })
        : s('circle', { cx: cx(f), cy: cy(p), r: 4.6, fill: col, stroke: 'var(--w-bg)', 'stroke-width': 1.2 });
      forma.append(s('title', { text: `${TRE[aa]} ${n}: φ ${gradi(f)}, ψ ${gradi(p)} (${SS[ss][0]})` }));
      forma.addEventListener('click', (e) => { e.stopPropagation(); scegli(i); });
      forma.style.cursor = 'pointer';
      punti.append(forma);
      return forma;
    });
    // il tocco sulla mappa imposta φ e ψ
    function daEvento(e) {
      const pt = g.svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
      const q = pt.matrixTransform(g.svg.getScreenCTM().inverse());
      const f = Math.round((-180 + ((q.x - g.m.l) / (W - g.m.l - g.m.r)) * 360) / 5) * 5;
      const p = Math.round((180 - ((q.y - g.m.t) / (H0 - g.m.t - g.m.b)) * 360) / 5) * 5;
      if (f < -180 || f > 180 || p < -180 || p > 180) return;
      st.sel = -1; imposta(f, p);
    }
    let premuto = false;
    g.svg.addEventListener('pointerdown', (e) => { premuto = true; daEvento(e); });
    g.svg.addEventListener('pointermove', (e) => { if (premuto) daEvento(e); });
    window.addEventListener('pointerup', () => { premuto = false; });

    // la molecola
    const WM = 420, HM = 250;
    const mol = s('svg', { viewBox: `0 0 ${WM} ${HM}`, role: 'img', class: 'ra-mol' });
    M.zoom(mol, WM);
    const COL = { C: 'var(--w-fg2)', N: 'var(--calc-l)', O: 'var(--nT)', H: 'var(--w-fg)' };
    const R = { C: 13, N: 12, O: 12, H: 8 };
    // vista fissa: ruota in modo che il legame N–Cα–C del residuo centrale stia nel piano dello schermo
    function disegnaMol(A, esito) {
      const o = A.CA1, t = sub(A.CB1, o);
      let ex = unit(sub(A.C1, A.N1));
      let ez = unit(cross(ex, sub(A.N1, o)));
      if (ez[0] * t[0] + ez[1] * t[1] + ez[2] * t[2] < 0) ez = ez.map((v) => -v);
      let ey = cross(ez, ex);
      // una piccola rotazione attorno all'asse orizzontale separa gli atomi sovrapposti
      const ra = 0.55, cr = Math.cos(ra), sr = Math.sin(ra);
      const ey2 = ey.map((v, k) => v * cr + ez[k] * sr), ez2 = ez.map((v, k) => -ey[k] * sr + v * cr);
      ey = ey2; ez = ez2;
      // e una attorno all'asse verticale
      const rb = 0.45, cb2 = Math.cos(rb), sb = Math.sin(rb);
      const ex2 = ex.map((v, k) => v * cb2 + ez[k] * sb), ez3 = ez.map((v, k) => -ex[k] * sb + v * cb2);
      ex = ex2; ez = ez3;
      const P = {};
      for (const n of NOMI) { const v = sub(A[n], o); P[n] = [v[0] * ex[0] + v[1] * ex[1] + v[2] * ex[2], v[0] * ey[0] + v[1] * ey[1] + v[2] * ey[2], v[0] * ez[0] + v[1] * ez[1] + v[2] * ez[2]]; }
      const sc = 31, X = (p) => WM / 2 + p[0] * sc, Y = (p) => HM / 2 - p[1] * sc;
      const vis = NOMI.filter((n) => !(st.gly && n === 'CB1'));
      const out = [];
      for (const [a, b] of LEGAMI) if (vis.includes(a) && vis.includes(b)) out.push({ z: -99 + (P[a][2] + P[b][2]) / 2, el: s('line', { x1: X(P[a]), y1: Y(P[a]), x2: X(P[b]), y2: Y(P[b]), stroke: 'var(--w-fg2)', 'stroke-width': 3, 'stroke-linecap': 'round' }) });
      for (const n of vis) {
        const e = n[0], k = 1 + P[n][2] * 0.06;
        const gr = s('g');
        gr.append(s('circle', { cx: X(P[n]), cy: Y(P[n]), r: R[e] * k, fill: COL[e], stroke: 'var(--w-bg)', 'stroke-width': 1.5 }));
        gr.append(s('text', { class: 'w-txt', x: X(P[n]), y: Y(P[n]) + 4, 'text-anchor': 'middle', style: { fill: 'var(--w-bg)', fontWeight: 700 }, text: ETI[n] }));
        out.push({ z: P[n][2], el: gr });
      }
      // gli urti
      for (const p of esito.sotto.slice(0, 4)) {
        const forte = p.d < p.o;
        out.push({ z: 99, el: s('line', { x1: X(P[p.a]), y1: Y(P[p.a]), x2: X(P[p.b]), y2: Y(P[p.b]), stroke: forte ? 'var(--w-acc)' : 'var(--w-fg)', 'stroke-width': forte ? 3 : 2, 'stroke-dasharray': '5 4' }) });
      }
      out.sort((a, b) => a.z - b.z);
      mol.replaceChildren(...out.map((x) => x.el));
      mol.setAttribute('aria-label', `Il residuo con φ ${st.phi}° e ψ ${st.psi}°: ${esito.sotto.length ? `${esito.sotto.length} coppie di atomi troppo vicine` : 'nessun atomo troppo vicino'}.`);
    }

    const cf = M.cursore({ etichetta: 'φ, rotazione attorno a N–Cα', min: -180, max: 180, passo: 5, valore: st.phi, formato: gradi, su: (v) => { st.sel = -1; imposta(v, st.psi); } });
    const cp = M.cursore({ etichetta: 'ψ, rotazione attorno a Cα–C', min: -180, max: 180, passo: 5, valore: st.psi, formato: gradi, su: (v) => { st.sel = -1; imposta(st.phi, v); } });
    const sc = M.scelta({ etichetta: 'Residuo del modello', valore: 'ala', opzioni: [{ v: 'ala', t: 'Alanina' }, { v: 'gly', t: 'Glicina, senza Cβ' }], su: (v) => { st.gly = v === 'gly'; disegnaZone(); aggiorna(); } });
    const ctau = M.cursore({ etichetta: 'τ, angolo N–Cα–C', min: 106, max: 118, passo: 1, valore: st.tau, formato: (v) => `${v}°`, su: (v) => { st.tau = v; disegnaZone(); aggiorna(); } });
    const letture = M.letture([{ id: 'zona', etichetta: 'zona della mappa' }, { id: 'stretto', etichetta: 'contatto più stretto' }, { id: 'res', etichetta: 'residuo vero scelto' }]);
    const esito = h('p', { class: 'ra-esito', 'aria-live': 'polite' });
    const leg = h('ul', { class: 'ra-leg' }, ...['H', 'G', 'E', 'C'].map((k) => h('li', {}, h('i', { style: { background: SS[k][1] } }), h('span', { text: SS[k][0] }))), h('li', {}, h('i', { class: 'q', style: { background: 'var(--w-fg)' } }), h('span', { text: 'glicina' })));

    el.append(M.due(
      h('div', { class: 'ra-pal' }, M.palco(g.svg, leg, mol),
        h('p', { class: 'w-dida', html: 'In alto la mappa: fondo scuro, urti; grigio, combinazioni al limite; chiaro, permesse. I punti sono i residui dell’ubiquitina, i quadrati le glicine; la croce è la combinazione scelta. In basso il residuo visto di fianco: tratteggio chiaro per gli atomi più vicini della soglia normale, in colore per quelli che si compenetrano.' })),
      M.pannello(cf.el, cp.el, sc.el, ctau.el,
        h('div', { class: 'w-riga' }, M.bottone('Elica α', () => { st.sel = -1; imposta(-60, -45); }), M.bottone('Filamento β', () => { st.sel = -1; imposta(-120, 130); }), M.bottone('Residuo vero successivo', () => scegli((st.sel + 1) % UBQ.length))),
        letture.el, esito)),
      M.nota('Mappa calcolata nel browser con un modello a sfere rigide semplificato. Punti: angoli calcolati dalle coordinate della voce PDB 1UBQ, ubiquitina umana a 1,8 Å di risoluzione (Vijay-Kumar, Bugg e Cook, 1987).'));

    function scegli(i) {
      st.sel = i;
      const r = UBQ[i];
      if ((r[1] === 'G') !== st.gly) { st.gly = r[1] === 'G'; sc.valore = st.gly ? 'gly' : 'ala'; disegnaZone(); }
      imposta(r[2], r[3], true);
    }
    function imposta(f, p, esatto) {
      st.phi = esatto ? f : Math.max(-180, Math.min(180, f)); st.psi = p;
      cf.valore = Math.round(st.phi / 5) * 5; cp.valore = Math.round(st.psi / 5) * 5;
      aggiorna();
    }
    const NOMIZ = ['urto', 'al limite', 'permessa'];
    function aggiorna() {
      const A = costruisci(st.phi, st.psi, st.tau), e = valuta(A, st.gly);
      disegnaMol(A, e);
      nodi.forEach((n, i) => n.setAttribute('opacity', st.sel < 0 || st.sel === i ? 1 : 0.55));
      const x = cx(st.phi), y = cy(st.psi);
      mira.replaceChildren(
        s('line', { x1: x - 11, x2: x + 11, y1: y, y2: y, stroke: 'var(--w-acc)', 'stroke-width': 2.5 }),
        s('line', { x1: x, x2: x, y1: y - 11, y2: y + 11, stroke: 'var(--w-acc)', 'stroke-width': 2.5 }),
        s('circle', { cx: x, cy: y, r: 7, fill: 'none', stroke: 'var(--w-acc)', 'stroke-width': 2 }));
      letture.imposta('zona', NOMIZ[e.c]);
      const p = e.sotto[0];
      letture.imposta('stretto', p ? `${ETI[p.a]}·${ETI[p.b]} ${num(p.d, 2)} Å` : 'nessuno');
      const r = st.sel >= 0 ? UBQ[st.sel] : null;
      letture.imposta('res', r ? `${TRE[r[1]]} ${r[0]}` : '–');
      const dove = st.gly ? 'Per la glicina' : 'Per l’alanina';
      let t = `${dove}, φ = ${gradi(st.phi)} e ψ = ${gradi(st.psi)} ${e.c === 2 ? 'è una combinazione <b>permessa</b>: nessun atomo tocca un altro.' : e.c === 1 ? `è <b>al limite</b>: ${ETI[p.a]} e ${ETI[p.b]} stanno a ${num(p.d, 2)} Å, sotto la distanza normale di ${num(p.n, 2)} ma sopra quella estrema.` : `porta a un <b>urto</b>: ${ETI[p.a]} e ${ETI[p.b]} starebbero a ${num(p.d, 2)} Å, meno del minimo di ${num(p.o, 2)}.`}`;
      if (r) t += ` Nell’ubiquitina il residuo ${TRE[r[1]]} ${r[0]} sta in un tratto classificato come ${SS[r[4]][0]}.`;
      esito.innerHTML = t;
      g.svg.setAttribute('aria-label', `Mappa di Ramachandran con le zone permesse ${st.gly ? 'per la glicina' : 'per l’alanina'} e i 74 residui dell’ubiquitina. Combinazione scelta: φ ${st.phi}°, ψ ${st.psi}°, ${NOMIZ[e.c]}.`);
    }
    disegnaZone(); aggiorna();
  });
})();
