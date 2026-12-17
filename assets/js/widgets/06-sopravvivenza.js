// @richiede stat
/* Sala VI. Costruire una curva di sopravvivenza: lo stimatore di Kaplan e Meier passo per passo.
   Dati reali: settimane di remissione dei 42 pazienti della prova di Freireich e colleghi (Blood 1963),
   come riportate da Gehan (Biometrika 1965) e da Cox (JRSS B 1972, tabella 1). Asterisco = censura:
   remissione ancora in corso alla fine dell'osservazione. 6-MP: 6, 6, 6, 6*, 7, 9*, 10, 10*, 11*, 13, 16,
   17*, 19*, 20*, 22, 23, 25*, 32*, 32*, 34*, 35*. Placebo: 1, 1, 2, 2, 3, 4, 4, 5, 5, 8, 8, 8, 8, 11, 11,
   12, 12, 15, 17, 22, 23 (nessuna censura). */
(function () {
  'use strict';
  const M = window.Moire;
  const { h, s, num } = M;
  const MP = [[6, 1], [6, 1], [6, 1], [6, 0], [7, 1], [9, 0], [10, 1], [10, 0], [11, 0], [13, 1], [16, 1], [17, 0], [19, 0], [20, 0], [22, 1], [23, 1], [25, 0], [32, 0], [32, 0], [34, 0], [35, 0]];
  const PL = [1, 1, 2, 2, 3, 4, 4, 5, 5, 8, 8, 8, 8, 11, 11, 12, 12, 15, 17, 22, 23].map((t) => [t, 1]);
  const GRUPPI = [
    { id: 'mp', nome: '6-MP', dati: MP, col: 'var(--w-acc)' },
    { id: 'pl', nome: 'placebo', dati: PL, col: 'var(--mis-l)' },
  ];
  const TEMPI = [...new Set([...MP, ...PL].map((d) => d[0]))].sort((a, b) => a - b);

  // trattamento delle censure: 'km' corretto, 'ricadute' contate come ricadute, 'scarta' tolte dai dati
  function prepara(dati, modo) {
    if (modo === 'ricadute') return dati.map(([t]) => [t, 1]);
    if (modo === 'scarta') return dati.filter((d) => d[1]);
    return dati;
  }
  function km(dati) {
    const passi = [];
    let S = 1;
    for (const t of [...new Set(dati.map((d) => d[0]))].sort((a, b) => a - b)) {
      const n = dati.filter((d) => d[0] >= t).length;
      const e = dati.filter((d) => d[0] === t && d[1]).length;
      const c = dati.filter((d) => d[0] === t && !d[1]).length;
      const prima = S;
      if (e) S *= 1 - e / n;
      passi.push({ t, n, e, c, prima, S });
    }
    return passi;
  }
  const mediana = (passi) => { const p = passi.find((q) => q.S <= 0.5); return p ? p.t : null; };
  function logrank(a, b) {
    let O = 0, E = 0, V = 0;
    const tt = [...new Set([...a, ...b].filter((d) => d[1]).map((d) => d[0]))];
    for (const t of tt) {
      const n1 = b.filter((d) => d[0] >= t).length, n = n1 + a.filter((d) => d[0] >= t).length;
      const d1 = b.filter((d) => d[0] === t && d[1]).length, dd = d1 + a.filter((d) => d[0] === t && d[1]).length;
      O += d1; E += (dd * n1) / n;
      if (n > 1) V += (dd * (n1 / n) * (1 - n1 / n) * (n - dd)) / (n - 1);
    }
    const chi = (O - E) ** 2 / V;
    return { O, E, V, chi, p: M.stat.codaChi2(chi, 1) };
  }

  M.stile('06-sopravvivenza', `
.so-tab{width:100%;border-collapse:collapse;font:500 13px/1.3 var(--mono);color:var(--w-fg);margin:6px 0 0}
.so-tab th,.so-tab td{padding:5px 6px;border-bottom:1px solid var(--w-riga);text-align:right;font-variant-numeric:tabular-nums}
.so-tab th:first-child,.so-tab td:first-child{text-align:left}
.so-tab th{color:var(--w-fg2);font-weight:500}
.so-pz{padding:10px 14px 14px;overflow-x:auto}
@media (max-width:520px){.so-tab{font-size:12px}.so-tab th,.so-tab td{padding:4px 3px}.so-tab th:nth-child(4),.so-tab td:nth-child(4){display:none}}
.so-esito{font-size:16px;line-height:1.45;margin:0}
.so-esito b{color:var(--w-acc)}
.so-fila{display:flex;gap:8px;flex-wrap:wrap}
`);

  M.widget('06-sopravvivenza', (el) => {
    const stato = { i: 0, modo: 'km' };
    const g = M.grafico({ w: 640, h: 340, x: { dom: [0, 36], etichetta: 'settimane di remissione', tacche: [0, 5, 10, 15, 20, 25, 30, 35] }, y: { dom: [0, 1], etichetta: 'ancora in remissione', fmt: (v) => num(v, 1) }, titolo: 'Curve di Kaplan e Meier' });
    const strati = { cursore: s('g'), curve: s('g'), tacche: s('g'), leg: s('g') };
    g.g.append(strati.cursore, strati.curve, strati.tacche, strati.leg);
    GRUPPI.forEach((gr, k) => {
      const x = g.X(26), y = g.m.t + 14 + 18 * k;
      strati.leg.append(s('line', { x1: x, x2: x + 22, y1: y - 4, y2: y - 4, stroke: gr.col, 'stroke-width': 3 }), s('text', { class: 'w-txt', x: x + 28, y, text: gr.nome }));
    });
    const tb = {};
    const tab = h('table', { class: 'so-tab' },
      h('thead', {}, h('tr', {}, ...['', 'a rischio', 'ricadute', 'censure', 'fattore', 'S(t)'].map((t) => h('th', { scope: 'col', text: t })))),
      h('tbody', {}, ...GRUPPI.map((gr) => h('tr', {}, h('td', { text: gr.nome }), ...['n', 'e', 'c', 'f', 's'].map((c) => (tb[gr.id + c] = h('td', {})))))));
    const titT = h('p', { class: 'w-titolo' });
    const let_ = M.letture([
      { id: 'mmp', etichetta: 'mediana 6-MP, settimane' },
      { id: 'mpl', etichetta: 'mediana placebo, settimane' },
      { id: 'lr', etichetta: 'log-rank χ²' },
      { id: 'p', etichetta: 'valore P' },
    ]);
    const esito = h('p', { class: 'so-esito', 'aria-live': 'polite' });

    function aggiorna() {
      const t = stato.i ? TEMPI[stato.i - 1] : 0;
      const tutte = GRUPPI.map((gr) => ({ gr, d: prepara(gr.dati, stato.modo) })).map((o) => ({ ...o, passi: km(o.d) }));
      strati.curve.replaceChildren(); strati.tacche.replaceChildren(); strati.cursore.replaceChildren();
      if (stato.i) strati.cursore.append(s('line', { x1: g.X(t), x2: g.X(t), y1: g.m.t, y2: g.h - g.m.b, stroke: 'var(--w-fg2)', 'stroke-dasharray': '3 4' }));
      const frasi = [], Sfin = {};
      for (const { gr, d, passi } of tutte) {
        // curva fino al tempo t
        const pt = [[0, 1]];
        let S = 1;
        for (const p of passi) {
          if (p.t > t) break;
          pt.push([p.t, S]); S = p.S; pt.push([p.t, S]);
          if (p.c) for (let k = 0; k < p.c; k++) strati.tacche.append(s('line', { x1: g.X(p.t), x2: g.X(p.t), y1: g.Y(S) - 6 - 3 * k, y2: g.Y(S) + 6, stroke: gr.col, 'stroke-width': 2 }));
        }
        const ultimo = Math.max(...d.map((x) => x[0]));
        pt.push([Math.min(t, ultimo), S]);
        g.linea(pt, { stroke: gr.col, 'stroke-width': 2.5 });
        const qui = passi.find((p) => p.t === t);
        const n = d.filter((x) => x[0] >= t).length;
        tb[gr.id + 'n'].textContent = stato.i ? n : d.length;
        tb[gr.id + 'e'].textContent = qui ? qui.e : 0;
        tb[gr.id + 'c'].textContent = qui ? qui.c : 0;
        tb[gr.id + 'f'].textContent = qui && qui.e ? `${qui.n - qui.e}/${qui.n}` : '1';
        tb[gr.id + 's'].textContent = num(S, 3);
        Sfin[gr.id] = S;
        if (qui && qui.e) frasi.push(`nel gruppo ${gr.nome} ${qui.e === 1 ? 'una ricaduta' : `${qui.e} ricadute`} su ${qui.n} a rischio: la curva si moltiplica per ${qui.n - qui.e}/${qui.n} e scende a ${num(qui.S, 3)}`);
        if (qui && qui.c) frasi.push(`nel gruppo ${gr.nome} ${qui.c === 1 ? 'una remissione esce' : `${qui.c} remissioni escono`} dall’osservazione ancora in corso: la curva non scende, ma da qui in poi i pazienti a rischio sono meno`);
      }
      titT.textContent = stato.i ? `Settimana ${t}` : 'Inizio: tutti in remissione';
      const [a, b] = tutte;
      const fine = stato.i === TEMPI.length;
      const ma = mediana(a.passi), mb = mediana(b.passi);
      let_.imposta('mmp', fine ? (ma ? String(ma) : 'non raggiunta') : '–');
      let_.imposta('mpl', fine ? (mb ? String(mb) : 'non raggiunta') : '–');
      if (fine && stato.modo !== 'scarta') {
        const lr = logrank(a.d, b.d);
        let_.imposta('lr', num(lr.chi, 1)); let_.imposta('p', M.sci(lr.p));
      } else { let_.imposta('lr', '–'); let_.imposta('p', '–'); }
      g.svg.setAttribute('aria-label', `Curve di sopravvivenza fino alla settimana ${t}: ancora in remissione ${num(Sfin.mp, 2)} nel gruppo 6-MP e ${num(Sfin.pl, 2)} nel gruppo placebo.`);
      if (!stato.i) esito.innerHTML = 'Tutti i 42 pazienti partono in remissione: la curva vale 1. Premi «Avanti» per passare al primo tempo in cui succede qualcosa.';
      else if (fine) {
        const lr = stato.modo !== 'scarta' ? logrank(a.d, b.d) : null;
        esito.innerHTML = stato.modo === 'km'
          ? `Fine dei dati. Remissione mediana: <b>${ma} settimane</b> con la 6-mercaptopurina, <b>${mb}</b> con il placebo. Il test log-rank dà χ² = ${num(lr.chi, 1)}: una differenza così, per caso, si vedrebbe meno di una volta su diecimila.`
          : stato.modo === 'ricadute'
            ? `Contare le 12 remissioni ancora in corso come ricadute abbassa la curva del gruppo 6-MP: la mediana scende a <b>${ma} settimane</b>. Si attribuisce al farmaco un fallimento che nessuno ha osservato.`
            : `Scartare le remissioni censurate lascia solo 9 pazienti nel gruppo 6-MP, quelli andati peggio: la mediana scende a <b>${ma} settimane</b>. I pazienti più fortunati spariscono dai conti.`;
      } else esito.textContent = frasi.length ? `Settimana ${t}: ${frasi.join('; ')}.` : `Settimana ${t}.`;
      indietro.disabled = !stato.i; avanti.disabled = fine; tutto.disabled = fine;
    }
    const indietro = M.bottone('Indietro', () => { stato.i = Math.max(0, stato.i - 1); aggiorna(); });
    const avanti = M.bottone('Avanti', () => { stato.i = Math.min(TEMPI.length, stato.i + 1); aggiorna(); }, { pieno: true });
    const tutto = M.bottone('Fino alla fine', () => { stato.i = TEMPI.length; aggiorna(); });
    const daCapo = M.bottone('Da capo', () => { stato.i = 0; aggiorna(); });
    const modo = M.scelta({
      etichetta: 'Le remissioni censurate',
      valore: stato.modo,
      opzioni: [{ v: 'km', t: 'Kaplan–Meier' }, { v: 'ricadute', t: 'come ricadute' }, { v: 'scarta', t: 'scartate' }],
      su: (v) => { stato.modo = v; aggiorna(); },
    });

    el.append(
      M.due(
        h('div', {},
          M.palco(g.svg, h('div', { class: 'so-pz' }, titT, tab)),
          h('p', { class: 'w-dida', html: 'Ogni gradino è una ricaduta; ogni tacca verticale è una remissione ancora in corso alla fine dell’osservazione. Il fattore è la quota di chi era a rischio che supera quel momento.' })),
        M.pannello(h('div', { class: 'so-fila' }, indietro, avanti), h('div', { class: 'so-fila' }, tutto, daCapo), modo.el, let_.el, esito)),
      M.nota('Dati reali: i tempi di remissione, in settimane, della prova di Freireich e colleghi (1963), come pubblicati da Gehan (1965) e da Cox (1972, tabella 1). Il test log-rank è calcolato nel browser con la varianza ipergeometrica.')
    );
    aggiorna();
  });
})();
