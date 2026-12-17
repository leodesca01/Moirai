/* Sala IX. Perché le ripetizioni rovinano tutto. Tutto calcolato dal browser su un genoma giocattolo:
   quattro tratti unici di 120 basi (A, B, C, D) separati da tre copie identiche di una ripetizione R.
   Letture senza errori di 60 basi, una ogni 10 basi, tutte dallo stesso filamento; letture identiche
   diventano un solo nodo, come accade a un assemblatore che non può distinguerle. Per ogni lettura si
   tengono gli archi di sovrapposizione esatta più lunga (almeno 20 basi), si comprimono i cammini senza
   bivi in contig (gli «unitig» di Myers et al. 2000) e si contano gli ordini dei contig che usano ogni arco
   una volta sola. Le letture appaiate prendono i due capi di frammenti lunghi 100 o 300 basi; due contig
   unici legati da almeno due coppie si mettono in fila in un'impalcatura, come faceva lo Scaffolder di
   Celera (Venter et al. 2001). */
(function () {
  'use strict';
  const M = window.Moire;
  const { h, s, num } = M;
  const U = 120, L = 60, PASSO = 10, T = 20;
  const NOMI = ['A', 'B', 'C', 'D'];
  const CLS = ['sA', 'sB', 'sC', 'sD'];
  const W = 640, HT = 330, ML = 12, MR = 12;

  // il testo dell'SVG cresce quando la vetrina si restringe, come negli assi di M.grafico
  const zoom = (svg, w) => {
    if (!('ResizeObserver' in window)) return;
    new ResizeObserver(([e]) => { const l = e.contentRect.width; if (l > 0) svg.style.setProperty('--zoom', Math.max(1, Math.min(1.6, w / l)).toFixed(2)); }).observe(svg);
  };

  M.stile('09-ripetizioni', `
.rp-svg{width:100%;height:auto;display:block}
.rp-svg .sA{fill:var(--mol-l)}.rp-svg .sB{fill:var(--mis-l)}.rp-svg .sC{fill:var(--nA)}.rp-svg .sD{fill:var(--w-fg2)}
.rp-svg .sR{fill:var(--w-acc)}
.rp-svg .bordo{fill:none;stroke:var(--w-fg);stroke-width:1.2}
.rp-svg .arco{fill:none;stroke:var(--w-fg);stroke-width:1.4;opacity:.85}
.rp-svg .punta{fill:var(--w-fg);opacity:.85}
.rp-svg .coppia{fill:none;stroke:var(--w-acc);stroke-width:1.6;stroke-dasharray:4 3}
.rp-svg .lac{stroke:var(--w-fg2);stroke-width:1.5;stroke-dasharray:3 3}
.rp-svg .et{font:600 calc(12.5px*var(--zoom,1))/1 var(--mono);text-anchor:middle;dominant-baseline:central;fill:var(--w-bg)}
.rp-esito{font-size:16px;line-height:1.45;margin:0}
.rp-esito b{color:var(--w-acc)}
`);

  // ---------- il calcolo, senza DOM ----------
  function costruisci(seme, rip, inserto) {
    const r = M.rng(seme);
    const caso = (n) => { let x = ''; for (let i = 0; i < n; i++) x += 'ACGT'[(r() * 4) | 0]; return x; };
    const R = caso(rip);
    let seq = '';
    const segm = []; // per ogni base: 0..3 tratti unici, 4 ripetizione
    for (let k = 0; k < 4; k++) {
      seq += caso(U); for (let i = 0; i < U; i++) segm.push(k);
      if (k < 3) { seq += R; for (let i = 0; i < rip; i++) segm.push(4); }
    }
    const G = seq.length;
    // letture: un nodo per ogni testo distinto
    const nodi = [], perTesto = new Map(), lettura = [];
    for (let p = 0; p + L <= G; p += PASSO) {
      const t = seq.slice(p, p + L);
      if (!perTesto.has(t)) { perTesto.set(t, nodi.length); nodi.push({ t, pos: [] }); }
      const id = perTesto.get(t);
      nodi[id].pos.push(p);
      lettura.push({ p, id });
    }
    const n = nodi.length;
    // sovrapposizioni esatte suffisso-prefisso
    const ov = Array.from({ length: n }, () => new Int16Array(n));
    for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) {
      if (a === b) continue;
      for (let o = L - 1; o >= T; o--) if (nodi[a].t.endsWith(nodi[b].t.slice(0, o))) { ov[a][b] = o; break; }
    }
    const fuori = nodi.map((_, a) => Math.max(0, ...ov[a]));
    const dentro = nodi.map((_, b) => Math.max(0, ...nodi.map((__, a) => ov[a][b])));
    const succ = nodi.map(() => []), pred = nodi.map(() => []);
    for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) {
      const o = ov[a][b];
      if (o && o === fuori[a] && o === dentro[b]) { succ[a].push(b); pred[b].push(a); }
    }
    // unitig: cammini massimali senza bivi
    const segue = (u, v) => succ[u].length === 1 && pred[v].length === 1 && succ[u][0] === v;
    const unitigDi = new Int16Array(n).fill(-1), unitig = [];
    for (let v = 0; v < n; v++) {
      if (pred[v].length === 1 && segue(pred[v][0], v)) continue;
      const cam = [v];
      let x = v;
      while (succ[x].length === 1 && segue(x, succ[x][0])) { x = succ[x][0]; cam.push(x); }
      cam.forEach((y) => (unitigDi[y] = unitig.length));
      unitig.push({ nodi: cam });
    }
    for (const u of unitig) {
      const molt = Math.min(...u.nodi.map((y) => nodi[y].pos.length));
      const da = Math.min(...nodi[u.nodi[0]].pos);
      // il tratto del genoma (prima copia) rappresentato dal contig
      const a = da, b = Math.min(...nodi[u.nodi[u.nodi.length - 1]].pos) + L;
      const comp = [];
      for (let i = a; i < b; i++) { const k = segm[i]; if (!comp.length || comp[comp.length - 1].k !== k) comp.push({ k, n: 0 }); comp[comp.length - 1].n++; }
      Object.assign(u, { molt, da: a, lun: b - a, comp, unico: molt === 1 });
      u.nome = u.unico ? comp.filter((c) => c.k < 4 && c.n >= 20).map((c) => NOMI[c.k]).join(rip ? ' R ' : ' ') || 'R' : `R ×${molt}`;
    }
    const usucc = unitig.map((u) => [...new Set(succ[u.nodi[u.nodi.length - 1]].map((y) => unitigDi[y]))]);
    const archi = usucc.reduce((a, v) => a + v.length, 0);
    // ordini possibili: cammini che partono dal contig iniziale e usano ogni arco una volta
    const ini = unitigDi[lettura[0].id];
    const ordini = [];
    const usati = new Set();
    (function visita(u, cam) {
      if (ordini.length > 6) return;
      if (usati.size === archi) { ordini.push(cam.map((i) => unitig[i].nome.replace(/ ×\d/, '')).join(' ')); return; }
      for (const v of usucc[u]) {
        const k = `${u}>${v}`;
        if (usati.has(k)) continue;
        usati.add(k); visita(v, cam.concat(v)); usati.delete(k);
      }
    })(ini, [ini]);
    // letture appaiate e impalcature
    const legami = new Map();
    if (inserto) {
      for (const l1 of lettura) {
        const p2 = l1.p + inserto - L;
        const l2 = lettura.find((l) => l.p === p2);
        if (!l2) continue;
        const u1 = unitigDi[l1.id], u2 = unitigDi[l2.id];
        if (u1 === u2 || !unitig[u1].unico || !unitig[u2].unico) continue;
        const k = `${u1}>${u2}`;
        legami.set(k, (legami.get(k) || 0) + 1);
      }
    }
    const forti = [...legami].filter(([, c]) => c >= 2).map(([k, c]) => { const [a, b] = k.split('>').map(Number); return { a, b, c }; });
    // catene di contig unici legati: ogni contig ha al più un successore e un predecessore
    const dopo = new Map(), prima = new Map();
    for (const f of forti) { if (!dopo.has(f.a) && !prima.has(f.b)) { dopo.set(f.a, f.b); prima.set(f.b, f.a); } }
    const impalcature = [];
    unitig.forEach((u, i) => {
      if (!u.unico || prima.has(i)) return;
      const cat = [i];
      while (dopo.has(cat[cat.length - 1])) cat.push(dopo.get(cat[cat.length - 1]));
      impalcature.push(cat);
    });
    return { G, rip, nodi, lettura, unitig, usucc, ordini, forti, impalcature, ini };
  }

  // ---------- il disegno ----------
  M.widget('09-ripetizioni', (el) => {
    const stato = { rip: 120, inserto: 0, seme: 2000 };
    const svg = s('svg', { viewBox: `0 0 ${W} ${HT}`, class: 'rp-svg', role: 'img' });
    zoom(svg, W);
    const esito = h('p', { class: 'rp-esito', 'aria-live': 'polite' });
    const let_ = M.letture([
      { id: 'lett', etichetta: 'letture (testi distinti)' },
      { id: 'cont', etichetta: 'contig' },
      { id: 'ord', etichetta: 'ordini compatibili con le letture' },
      { id: 'imp', etichetta: 'impalcature' },
    ]);

    function striscia(x, y, larg, alt, comp, tot) {
      const g = s('g');
      let xx = x;
      for (const c of comp) {
        const w = (c.n / tot) * larg;
        g.append(s('rect', { x: xx, y, width: w, height: alt, class: c.k === 4 ? 'sR' : CLS[c.k] }));
        xx += w;
      }
      g.append(s('rect', { x, y, width: larg, height: alt, rx: 3, class: 'bordo' }));
      return g;
    }
    function freccia(x1, y1, x2, y2, curva) {
      const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 + curva;
      svg.append(s('path', { d: `M${x1} ${y1}Q${mx} ${my} ${x2} ${y2}`, class: 'arco' }));
      const a = Math.atan2(y2 - my, x2 - mx), p = 7;
      svg.append(s('path', { d: `M${x2} ${y2}L${x2 - p * Math.cos(a - 0.45)} ${y2 - p * Math.sin(a - 0.45)}L${x2 - p * Math.cos(a + 0.45)} ${y2 - p * Math.sin(a + 0.45)}Z`, class: 'punta' }));
    }

    function aggiorna() {
      const d = costruisci(stato.seme, stato.rip, stato.inserto);
      svg.replaceChildren();
      const largo = W - ML - MR;
      // 1. il genoma
      svg.append(s('text', { x: ML, y: 14, class: 'w-txt', text: 'Il genoma' }));
      const compG = [];
      for (let k = 0; k < 4; k++) { compG.push({ k, n: U }); if (k < 3 && d.rip) compG.push({ k: 4, n: d.rip }); }
      svg.append(striscia(ML, 22, largo, 22, compG, d.G));
      let xx = ML;
      for (const c of compG) { const w = (c.n / d.G) * largo; svg.append(s('text', { x: xx + w / 2, y: 33.5, class: 'et', text: c.k === 4 ? 'R' : NOMI[c.k] })); xx += w; }
      // 2. il grafo dei contig: i contig unici in fila, quelli ripetuti sotto
      svg.append(s('text', { x: ML, y: 68, class: 'w-txt', text: 'Il grafo dei contig' }));
      const unici = d.unitig.map((u, i) => ({ u, i })).filter((o) => o.u.unico).sort((a, b) => a.u.da - b.u.da);
      const rip = d.unitig.map((u, i) => ({ u, i })).filter((o) => !o.u.unico);
      const spazio = 26, totU = unici.reduce((a, o) => a + o.u.lun, 0);
      const scala = Math.min(largo / d.G, (largo - spazio * (unici.length - 1)) / totU);
      const box = new Map();
      const yU = 118, yR = 208, hB = 24;
      let x = ML + (largo - (totU * scala + spazio * (unici.length - 1))) / 2;
      for (const o of unici) {
        const w = o.u.lun * scala;
        svg.append(striscia(x, yU, w, hB, o.u.comp, o.u.lun));
        svg.append(s('text', { x: x + w / 2, y: yU + hB / 2 + 0.5, class: 'et', text: o.u.nome.length > 14 ? '' : o.u.nome.split(' R ').join(' · ') }));
        box.set(o.i, { x, y: yU, w });
        x += w + spazio;
      }
      rip.forEach((o, j) => {
        const w = o.u.lun * scala * 1.6;
        const bx = ML + largo / 2 - w / 2 + j * (w + 20);
        svg.append(striscia(bx, yR, w, hB, o.u.comp, o.u.lun));
        svg.append(s('text', { x: bx + w / 2, y: yR + hB / 2 + 0.5, class: 'et', text: o.u.nome }));
        box.set(o.i, { x: bx, y: yR, w });
      });
      // archi tra contig
      d.usucc.forEach((vv, a) => vv.forEach((b) => {
        const A = box.get(a), B = box.get(b);
        if (!A || !B) return;
        const giu = B.y > A.y, su = B.y < A.y;
        const x1 = A.x + A.w, y1 = A.y + (giu ? hB : su ? 0 : hB / 2);
        const x2 = B.x, y2 = B.y + (su ? hB : giu ? 0 : hB / 2);
        freccia(x1, y1, x2, y2, giu ? 18 : su ? -18 : 0);
      }));
      // coppie che legano contig unici
      for (const f of d.forti) {
        const A = box.get(f.a), B = box.get(f.b);
        const x1 = A.x + A.w * 0.75, x2 = B.x + B.w * 0.25, y0 = yU - 4;
        svg.append(s('path', { d: `M${x1} ${y0}Q${(x1 + x2) / 2} ${y0 - 34} ${x2} ${y0}`, class: 'coppia' }));
        svg.append(s('text', { x: (x1 + x2) / 2, y: y0 - 21, 'text-anchor': 'middle', class: 'w-txt', text: `${f.c} coppie` }));
      }
      // 3. le impalcature
      svg.append(s('text', { x: ML, y: 268, class: 'w-txt', text: d.forti.length ? 'Le impalcature, con le coppie' : 'Senza coppie: nessuna impalcatura' }));
      if (d.forti.length) {
        let xi = ML;
        const gap = 22;
        d.impalcature.forEach((cat) => {
          cat.forEach((i, j) => {
            const u = d.unitig[i], w = u.lun * scala * 0.9;
            svg.append(striscia(xi, 282, w, hB, u.comp, u.lun));
            xi += w;
            if (j < cat.length - 1) { svg.append(s('line', { x1: xi + 2, x2: xi + gap - 2, y1: 294, y2: 294, class: 'lac' })); xi += gap; }
          });
          xi += 30;
        });
      }
      // letture e verdetto
      const nRip = d.unitig.filter((u) => !u.unico).length;
      let_.imposta('lett', `${num(d.lettura.length)} (${num(d.nodi.length)})`);
      let_.imposta('cont', String(d.unitig.length));
      let_.imposta('ord', d.ordini.length > 6 ? 'più di 6' : String(d.ordini.length));
      let_.imposta('imp', d.forti.length ? `${d.impalcature.length}, con ${d.forti.length} legami` : '–');
      svg.setAttribute('aria-label', `Genoma di ${d.G} basi con ripetizione di ${d.rip} basi. ${d.unitig.length} contig: ${d.unitig.map((u) => u.nome).join(', ')}. ${d.ordini.length} ordini compatibili con le letture.`);
      if (d.unitig.length === 1) {
        esito.innerHTML = d.rip
          ? `La ripetizione è più corta delle letture: ogni copia è attraversata da letture che ne contengono i due fianchi, e il genoma esce in <b>un solo contig</b>.`
          : 'Senza ripetizioni le letture si sovrappongono in un solo modo: <b>un contig</b>, il genoma intero.';
      } else {
        const altri = d.ordini.length > 1 ? `Le letture sono spiegate ugualmente bene da <b>${d.ordini.length} ordini</b>: ${d.ordini.slice(0, 2).join(' e ')}.` : '';
        const cop = d.forti.length
          ? (d.impalcature.length === 1 ? ' Le coppie lunghe scavalcano la ripetizione e mettono i contig unici in fila: <b>una sola impalcatura</b>, nell’ordine giusto.' : ' Le coppie legano solo alcuni contig.')
          : stato.inserto ? ' Le coppie da 100 basi non scavalcano la ripetizione: nessun legame tra i contig unici.' : '';
        esito.innerHTML = `La ripetizione è più lunga delle letture: le sue tre copie collassano in un solo contig ${nRip > 1 ? '' : ''}con tre archi in entrata e tre in uscita, e il genoma si spezza in ${d.unitig.length} contig. ${altri}${cop}`;
      }
    }

    const rip = M.scelta({
      etichetta: 'Ripetizione R',
      valore: String(stato.rip),
      opzioni: [{ v: '0', t: 'Nessuna' }, { v: '30', t: '30 basi' }, { v: '120', t: '120 basi' }],
      su: (v) => { stato.rip = +v; aggiorna(); },
    });
    const ins = M.scelta({
      etichetta: 'Letture appaiate',
      valore: '0',
      opzioni: [{ v: '0', t: 'Nessuna' }, { v: '100', t: 'Frammenti di 100' }, { v: '300', t: 'Frammenti di 300' }],
      su: (v) => { stato.inserto = +v; aggiorna(); },
    });
    const nuovo = M.bottone('Nuova sequenza', () => { stato.seme++; aggiorna(); });

    el.append(
      M.due(
        h('div', {}, M.palco(svg), h('p', { class: 'w-dida', html: 'Colori: i quattro tratti unici A, B, C, D e la ripetizione R, come nella prima barra. Ogni rettangolo del grafo è un contig, lungo in proporzione alle basi che contiene; le frecce dicono quale contig può seguire quale. Tratteggio: coppie di letture che legano due contig.' })),
        M.pannello(rip.el, ins.el, nuovo, let_.el, esito)
      ),
      M.nota('Calcolato dal browser: letture esatte di 60 basi, una ogni 10 basi, sovrapposizione minima 20 basi; i contig sono i cammini del grafo senza bivi. Un genoma vero ha errori di lettura, due filamenti e milioni di ripetizioni di lunghezze diverse: i princìpi restano questi.')
    );
    aggiorna();
  });

})();
