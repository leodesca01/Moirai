/* Sala X. Ordinare una mappa di calore: clustering gerarchico di geni e campioni su dati simulati.
   Simulazione: 24 campioni in tre gruppi biologici di 8; ogni gruppo ha un blocco di 12 geni più attivi
   (+1,5 sul logaritmo del rapporto), gli altri 24 geni sono solo rumore; rumore normale con deviazione 0,9.
   Effetto di lotto: i campioni di posto dispari (4 per gruppo) sono lavorati un altro giorno, e 40 geni su 60
   ricevono uno spostamento proprio, estratto da una normale con deviazione 1,5.
   Clustering agglomerativo con aggiornamento di Lance e Williams; distanza 1 − r oppure euclidea; legame
   medio, completo o singolo. L'accordo tra i tre rami principali dei campioni e i gruppi (o i lotti) è
   misurato con l'indice di Rand corretto di Hubert e Arabie. Rosso: più attivo del riferimento; verde: meno. */
(function () {
  'use strict';
  const M = window.Moire;
  const { h, num } = M;
  const NG = 60, NS = 24, GRUPPI = 3;

  M.stile('10-mappa', `
.hm-tela canvas{display:block;width:100%;height:auto}
.hm-esito{font-size:16px;line-height:1.45;margin:0}
.hm-esito b{color:var(--w-acc)}
`);

  // dati: righe = geni, colonne = campioni; gruppo e lotto di ogni campione
  function genera(seme) {
    const r = M.rng(seme);
    const gruppo = Array.from({ length: NS }, (_, j) => Math.floor(j / 8));
    const lotto = Array.from({ length: NS }, (_, j) => j % 2);
    const spost = Array.from({ length: NG }, (_, i) => (i % 3 !== 2 ? 1.5 * M.normale(r) : 0)); // 40 geni su 60
    const base = [], conLotto = [];
    for (let i = 0; i < NG; i++) {
      const riga = [], rigaL = [];
      const modulo = i < 36 ? Math.floor(i / 12) : -1;
      for (let j = 0; j < NS; j++) {
        const v = (modulo === gruppo[j] ? 1.5 : 0) + 0.9 * M.normale(r);
        riga.push(v); rigaL.push(v + (lotto[j] ? spost[i] : 0));
      }
      base.push(centra(riga)); conLotto.push(centra(rigaL));
    }
    // ordine «di arrivo»: geni e campioni mescolati
    const perm = (n) => { const o = Array.from({ length: n }, (_, k) => k); for (let k = n - 1; k > 0; k--) { const q = Math.floor(r() * (k + 1)); [o[k], o[q]] = [o[q], o[k]]; } return o; };
    return { gruppo, lotto, base, conLotto, arrivoG: perm(NG), arrivoS: perm(NS) };
  }
  function centra(v) { const m = v.reduce((a, b) => a + b, 0) / v.length; return v.map((x) => x - m); }

  function distanza(a, b, tipo) {
    const n = a.length;
    if (tipo === 'euc') { let s = 0; for (let k = 0; k < n; k++) s += (a[k] - b[k]) ** 2; return Math.sqrt(s); }
    let ma = 0, mb = 0;
    for (let k = 0; k < n; k++) { ma += a[k]; mb += b[k]; }
    ma /= n; mb /= n;
    let sab = 0, saa = 0, sbb = 0;
    for (let k = 0; k < n; k++) { const x = a[k] - ma, y = b[k] - mb; sab += x * y; saa += x * x; sbb += y * y; }
    return 1 - sab / Math.sqrt(saa * sbb || 1);
  }

  // clustering agglomerativo: restituisce l'albero {foglia | sx, dx, alt, n}
  function cluster(vettori, tipo, legame) {
    const n = vettori.length;
    const D = Array.from({ length: n }, () => new Float64Array(n));
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) D[i][j] = D[j][i] = distanza(vettori[i], vettori[j], tipo);
    const nodi = Array.from({ length: n }, (_, i) => ({ foglia: i, alt: 0, n: 1 }));
    const vivi = new Set(nodi.keys());
    while (vivi.size > 1) {
      let a = -1, b = -1, min = Infinity;
      for (const i of vivi) for (const j of vivi) if (j > i && D[i][j] < min) { min = D[i][j]; a = i; b = j; }
      const na = nodi[a].n, nb = nodi[b].n;
      for (const k of vivi) {
        if (k === a || k === b) continue;
        const da = D[k][a], db = D[k][b];
        const nuova = legame === 'singolo' ? Math.min(da, db) : legame === 'completo' ? Math.max(da, db) : (na * da + nb * db) / (na + nb);
        D[k][a] = D[a][k] = nuova;
      }
      nodi[a] = { sx: nodi[a], dx: nodi[b], alt: Math.max(min, nodi[a].alt, nodi[b].alt), n: na + nb };
      vivi.delete(b);
    }
    return nodi[[...vivi][0]];
  }
  const foglie = (t, out = []) => { if (t.foglia !== undefined) out.push(t.foglia); else { foglie(t.sx, out); foglie(t.dx, out); } return out; };
  // taglia l'albero in k rami: separa ogni volta il nodo più alto
  function taglia(t, k) {
    let rami = [t];
    while (rami.length < k) {
      rami.sort((x, y) => y.alt - x.alt);
      const top = rami.shift();
      if (top.foglia !== undefined) { rami.push(top); break; }
      rami.push(top.sx, top.dx);
    }
    const etich = [];
    rami.forEach((r, c) => foglie(r).forEach((f) => { etich[f] = c; }));
    return etich;
  }
  // indice di Rand corretto (Hubert e Arabie 1985)
  function arc(u, v) {
    const n = u.length, tab = {}, ru = {}, rv = {};
    for (let i = 0; i < n; i++) { const k = u[i] + ',' + v[i]; tab[k] = (tab[k] || 0) + 1; ru[u[i]] = (ru[u[i]] || 0) + 1; rv[v[i]] = (rv[v[i]] || 0) + 1; }
    const c2 = (x) => (x * (x - 1)) / 2;
    const sij = Object.values(tab).reduce((s, x) => s + c2(x), 0);
    const a = Object.values(ru).reduce((s, x) => s + c2(x), 0), b = Object.values(rv).reduce((s, x) => s + c2(x), 0);
    const att = (a * b) / c2(n), mx = (a + b) / 2;
    return mx === att ? 0 : (sij - att) / (mx - att);
  }

  M.widget('10-mappa', (el) => {
    const st = { seme: 1999, dati: null };
    const sLotto = M.scelta({ etichetta: 'Effetto di lotto', valore: 'no', opzioni: [{ v: 'no', t: 'Spento' }, { v: 'si', t: 'Acceso' }], su: aggiorna });
    const sDist = M.scelta({ etichetta: 'Distanza', valore: 'cor', opzioni: [{ v: 'cor', t: '1 − correlazione' }, { v: 'euc', t: 'Euclidea' }], su: aggiorna });
    const sLeg = M.scelta({ etichetta: 'Legame', valore: 'medio', opzioni: [{ v: 'medio', t: 'Medio' }, { v: 'completo', t: 'Completo' }, { v: 'singolo', t: 'Singolo' }], su: aggiorna });
    const sOrd = M.scelta({ etichetta: 'Ordine di righe e colonne', valore: 'cl', opzioni: [{ v: 'arr', t: 'Come arrivano' }, { v: 'cl', t: 'Dal clustering' }], su: aggiorna });
    const letture = M.letture([
      { id: 'g', etichetta: 'accordo con i gruppi biologici' },
      { id: 'l', etichetta: 'accordo con i lotti' },
    ]);
    const esito = h('p', { class: 'hm-esito', 'aria-live': 'polite' });

    const stretto = (el.clientWidth || window.innerWidth) < 520;
    const TW = stretto ? 400 : 640, TH = stretto ? 392 : 440, FONT = stretto ? 12 : 13;
    const tela = M.tela(TW, TH);
    tela.canvas.setAttribute('role', 'img');
    const ctx = tela.ctx;
    // margine sinistro (albero dei geni), alto (albero dei campioni), larghezza della mappa, altezza di una riga
    const geo = stretto ? { sx: 60, sy: 56, w: 334, hc: 4.6 } : { sx: 92, sy: 76, w: 536, hc: 5 };
    geo.cw = geo.w / NS; geo.hh = geo.hc * NG;

    el.append(
      M.due(
        h('div', {},
          M.palco(h('div', { class: 'hm-tela' }, tela.canvas)),
          h('p', { class: 'w-dida', html: 'Righe: geni; colonne: campioni. Rosso: più attivo del riferimento; verde: meno; nero: invariato. Sopra, l’albero dei campioni; a sinistra, quello dei geni. Sotto la mappa, il gruppo biologico vero di ogni campione e il giorno di lavorazione.' })),
        M.pannello(sLotto.el, sDist.el, sLeg.el, sOrd.el,
          M.bottone('Nuova estrazione', () => { st.seme++; st.dati = genera(st.seme); aggiorna(); }),
          letture.el, esito)),
      M.nota('Dati simulati con un generatore a seme fisso: tre gruppi di 8 campioni, ciascuno con 12 geni più attivi; con il lotto acceso, metà dei campioni riceve uno spostamento su 40 geni. «Nuova estrazione» cambia il seme.'));

    function colore(v, rosso, verde) {
      const t = Math.max(-1, Math.min(1, v / 1.9));
      const c = t > 0 ? rosso : verde, a = Math.abs(t);
      return `rgb(${Math.round(c[0] * a)},${Math.round(c[1] * a)},${Math.round(c[2] * a)})`;
    }
    const rgb = (css) => {
      const p = document.createElement('span'); p.style.color = css; el.append(p);
      const m = getComputedStyle(p).color.match(/\d+/g).map(Number); p.remove(); return m;
    };
    function dendro(t, pos, alt, oriz, maxAlt, lung) {
      // disegna ricorsivamente; restituisce la coordinata del nodo lungo l'asse delle foglie
      if (t.foglia !== undefined) return pos(t.foglia);
      const a = dendro(t.sx, pos, alt, oriz, maxAlt, lung), b = dendro(t.dx, pos, alt, oriz, maxAlt, lung);
      const hN = alt - (lung * t.alt) / maxAlt, ha = alt - (lung * t.sx.alt) / maxAlt, hb = alt - (lung * t.dx.alt) / maxAlt;
      ctx.beginPath();
      if (oriz) { ctx.moveTo(ha, a); ctx.lineTo(hN, a); ctx.lineTo(hN, b); ctx.lineTo(hb, b); }
      else { ctx.moveTo(a, ha); ctx.lineTo(a, hN); ctx.lineTo(b, hN); ctx.lineTo(b, hb); }
      ctx.stroke();
      return (a + b) / 2;
    }

    function aggiorna() {
      const d = st.dati, X = sLotto.valore === 'si' ? d.conLotto : d.base;
      const tipo = sDist.valore, leg = sLeg.valore;
      const colonne = Array.from({ length: NS }, (_, j) => X.map((riga) => riga[j]));
      const tS = cluster(colonne, tipo, leg), tG = cluster(X, tipo, leg);
      const ordS = sOrd.valore === 'cl' ? foglie(tS) : d.arrivoS, ordG = sOrd.valore === 'cl' ? foglie(tG) : d.arrivoG;
      const posS = new Array(NS), posG = new Array(NG);
      ordS.forEach((j, k) => { posS[j] = k; }); ordG.forEach((i, k) => { posG[i] = k; });
      // disegno
      const fg = M.css(el, '--w-fg'), fg2 = M.css(el, '--w-fg2'), mono = M.css(el, '--mono') || 'monospace';
      const rosso = rgb('var(--nT)'), verde = rgb('var(--nA)');
      ctx.clearRect(0, 0, TW, TH);
      ctx.fillStyle = '#000'; ctx.fillRect(geo.sx, geo.sy, geo.w, geo.hh);
      for (let i = 0; i < NG; i++) for (let j = 0; j < NS; j++) {
        ctx.fillStyle = colore(X[i][j], rosso, verde);
        ctx.fillRect(geo.sx + posS[j] * geo.cw + 0.5, geo.sy + posG[i] * geo.hc, geo.cw - 1, geo.hc);
      }
      if (sOrd.valore === 'cl') {
        ctx.strokeStyle = fg2; ctx.lineWidth = 1.2;
        dendro(tS, (j) => geo.sx + (posS[j] + 0.5) * geo.cw, geo.sy - 4, false, tS.alt || 1, geo.sy - 12);
        dendro(tG, (i) => geo.sy + (posG[i] + 0.5) * geo.hc, geo.sx - 4, true, tG.alt || 1, geo.sx - 12);
      } else {
        ctx.fillStyle = fg2; ctx.font = `${FONT}px ${mono}`; ctx.textAlign = 'center';
        ctx.fillText(stretto ? 'nessun ordine' : 'nessun ordine: campioni e geni come arrivano', geo.sx + geo.w / 2, geo.sy - 24);
      }
      // strisce: gruppo vero e lotto
      const colG = ['--mol-l', '--calc-l', '--mis-l'].map((v) => M.css(el, v) || fg);
      const y1 = geo.sy + geo.hh + 8, y2 = y1 + 16;
      for (let j = 0; j < NS; j++) {
        const x = geo.sx + posS[j] * geo.cw + 0.5;
        ctx.fillStyle = colG[d.gruppo[j]]; ctx.fillRect(x, y1, geo.cw - 1, 12);
        ctx.fillStyle = d.lotto[j] ? fg2 : fg; ctx.globalAlpha = sLotto.valore === 'si' ? 1 : 0.35; ctx.fillRect(x, y2, geo.cw - 1, 12); ctx.globalAlpha = 1;
      }
      ctx.fillStyle = fg2; ctx.font = `${FONT}px ${mono}`; ctx.textAlign = 'right';
      ctx.fillText('gruppo', geo.sx - 8, y1 + 10); ctx.fillText('lotto', geo.sx - 8, y2 + 10);
      ctx.textAlign = 'left'; ctx.fillText('lotto: chiaro = giorno 1, scuro = giorno 2', stretto ? 6 : geo.sx, y2 + 30);
      // accordo
      const tagli = taglia(tS, GRUPPI);
      const ag = arc(tagli, d.gruppo), al = arc(tagli, d.lotto);
      letture.imposta('g', num(ag, 2)); letture.imposta('l', num(al, 2));
      const lotto = sLotto.valore === 'si';
      if (ag > 0.8) esito.innerHTML = `I tre rami principali dell’albero dei campioni ritrovano i <b>gruppi biologici</b>${lotto ? ', nonostante il lotto' : ''}.`;
      else if (al > ag && al > 0.3) esito.innerHTML = `I campioni si raggruppano soprattutto per <b>giorno di lavorazione</b>: il lotto pesa più della biologia.`;
      else esito.innerHTML = `I tre rami principali mescolano gruppi e lotti: con queste scelte l’albero ${leg === 'singolo' ? 'fa catene e ' : ''}non separa bene i gruppi.`;
      tela.canvas.setAttribute('aria-label', `Mappa di calore di ${NG} geni per ${NS} campioni, ${sOrd.valore === 'cl' ? 'ordinata dal clustering' : 'nell’ordine di arrivo'}. Indice di Rand corretto con i gruppi ${num(ag, 2)}, con i lotti ${num(al, 2)}.`);
    }

    st.dati = genera(st.seme);
    aggiorna();
  });
})();
