// @richiede stat
/* Sala XVI. Otto contro centosessantadue: la distribuzione a posteriori dell'efficacia del vaccino BNT162b2.
   Dati reali: Polack et al. 2020, N Engl J Med 383: 2603–2615, tabella 2, prima riga (Covid-19 da 7 giorni dopo
   la seconda dose, partecipanti senza segni di infezione precedente): 8 casi in 2,214 migliaia di anni-persona
   (17.411 a rischio) con il vaccino, 162 casi in 2,222 (17.511) con il placebo; efficacia 95,0%, intervallo
   credibile al 95% 90,3–97,6. A priori dal protocollo C4591001: θ ~ beta(0,700102; 1) per θ = r(1−VE)/(1+r(1−VE)),
   con r il rapporto dei tempi di osservazione; la posteriore è beta(0,700102 + casi vaccino; 1 + casi placebo).
   Per confronto: a priori uniforme beta(1; 1) e intervallo esatto di Clopper–Pearson per θ condizionato al totale. */
(function () {
  'use strict';
  const M = window.Moire;
  const { h, s, num } = M;
  const S = M.stat;

  M.stile('16-otto', `
.ot-esito{font-size:16px;line-height:1.45;margin:0}
.ot-esito b{color:var(--w-acc)}
.ot-pal{display:grid;gap:6px}
`);

  const VERI = { xv: 8, xp: 162, tv: 2.214, tp: 2.222 };
  const PRIORI = { protocollo: [0.700102, 1], uniforme: [1, 1] };
  const qBeta = (p, a, b) => { // quantile per bisezione
    let lo = 0, hi = 1;
    for (let i = 0; i < 70; i++) { const m = (lo + hi) / 2; if (S.pBeta(m, a, b) < p) lo = m; else hi = m; }
    return (lo + hi) / 2;
  };
  const pct = (v, c = 1) => (v <= -10 ? '< −1.000%' : `${num(100 * v, c)}%`);

  M.widget('16-otto', (el) => {
    const cXv = M.cursore({ etichetta: 'Casi tra i vaccinati', min: 0, max: 80, passo: 1, valore: VERI.xv, su: aggiorna });
    const cXp = M.cursore({ etichetta: 'Casi tra chi ha avuto il placebo', min: 0, max: 250, passo: 1, valore: VERI.xp, su: aggiorna });
    const cTv = M.cursore({ etichetta: 'Osservazione, vaccinati (migliaia di anni-persona)', min: 0.2, max: 4, passo: 0.002, valore: VERI.tv, formato: (v) => num(v, 3), su: aggiorna });
    const cTp = M.cursore({ etichetta: 'Osservazione, placebo (migliaia di anni-persona)', min: 0.2, max: 4, passo: 0.002, valore: VERI.tp, formato: (v) => num(v, 3), su: aggiorna });
    const cPr = M.scelta({ etichetta: 'A priori', opzioni: [{ v: 'protocollo', t: 'del protocollo' }, { v: 'uniforme', t: 'uniforme' }], valore: 'protocollo', su: aggiorna });
    const riporta = M.bottone('Torna ai dati veri', () => { cXv.valore = VERI.xv; cXp.valore = VERI.xp; cTv.valore = VERI.tv; cTp.valore = VERI.tp; aggiorna(); });
    const presto = M.bottone('Un’analisi anticipata: 3 contro 12', () => { cXv.valore = 3; cXp.valore = 12; cTv.valore = 0.4; cTp.valore = 0.4; aggiorna(); });

    // il grafico si ricostruisce quando cambia il dominio: intero (da −50% a 100%) o ingrandito (da 70% a 100%)
    const palco = M.palco();
    const G = { dom: null };
    function costruisci(dom) {
      const tac = dom[0] < 0 ? [-0.5, -0.25, 0, 0.3, 0.5, 0.75, 1] : [0.7, 0.75, 0.8, 0.85, 0.9, 0.95, 1];
      const g = M.grafico({ w: 640, h: 340, m: { t: 20, r: 18, b: 96, l: 62 }, x: { dom, etichetta: 'efficacia del vaccino', tacche: tac, fmt: (v) => `${num(100 * v)}%` }, y: { dom: [0, 1], etichetta: 'densità (scala relativa)', tacche: [0, 0.5, 1], fmt: () => '' }, titolo: 'Distribuzione a posteriori dell’efficacia' });
      const e = {
        g,
        zonaCI: s('rect', { fill: 'var(--w-acc)', opacity: 0.16 }),
        area: s('path', { fill: 'var(--w-acc)', opacity: 0.35 }),
        linea: s('path', { fill: 'none', stroke: 'var(--w-acc)', 'stroke-width': 3 }),
        prior: s('path', { fill: 'none', stroke: 'var(--w-fg)', 'stroke-width': 1.6, 'stroke-dasharray': '6 4' }),
        soglia: s('line', { stroke: 'var(--w-fg2)', 'stroke-width': 1.5, 'stroke-dasharray': '3 4' }),
        sogliaT: s('text', { class: 'w-txt', 'text-anchor': 'end', text: 'soglia del 30%' }),
        yB: g.h - g.m.b + 38, yF: g.h - g.m.b + 60,
        barB: s('line', { stroke: 'var(--w-acc)', 'stroke-width': 6, 'stroke-linecap': 'round' }),
        barF: s('line', { stroke: 'var(--w-fg)', 'stroke-width': 6, 'stroke-linecap': 'round' }),
        tB: s('text', { class: 'w-txt', text: 'credibile' }),
        tF: s('text', { class: 'w-txt', text: 'esatto' }),
      };
      g.g.append(e.zonaCI, e.area, e.linea, e.prior, e.soglia, e.sogliaT, e.barB, e.barF, e.tB, e.tF);
      palco.replaceChildren(g.svg);
      Object.assign(G, e, { dom });
    }
    const letture = M.letture([
      { id: 've', etichetta: 'efficacia stimata, 1 − rapporto dei tassi' },
      { id: 'ci', etichetta: 'intervallo credibile al 95%' },
      { id: 'p30', etichetta: 'probabilità a posteriori che superi il 30%' },
      { id: 'fr', etichetta: 'intervallo esatto frequentista al 95%' },
    ]);
    const esito = h('p', { class: 'ot-esito', 'aria-live': 'polite' });
    el.append(
      M.due(
        h('div', { class: 'ot-pal' }, palco,
          h('p', { class: 'w-dida', html: 'Curva piena: la distribuzione a posteriori dell’efficacia, con l’intervallo credibile al 95% in colore chiaro. Tratteggio: l’a priori, sulla stessa scala. Sotto l’asse, i due intervalli al 95%: credibile (in colore) ed esatto di Clopper e Pearson (scuro).' })),
        M.pannello(cXv.el, cXp.el, cTv.el, cTp.el, cPr.el, h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: '8px' } }, riporta, presto), letture.el, esito)),
      M.nota('Dati reali della sperimentazione BNT162b2 (Polack et al. 2020, tabella 2) e a priori del protocollo. Calcolo esatto nel browser; i cursori permettono di vedere che cosa sarebbe successo con altri numeri.'));

    function aggiorna() {
      const xv = cXv.valore, xp = cXp.valore, tv = cTv.valore, tp = cTp.valore, r = tv / tp;
      const [a0, b0] = PRIORI[cPr.valore], a = a0 + xv, b = b0 + xp;
      const veDi = (t) => 1 - t / (r * (1 - t));
      const thDi = (v) => (r * (1 - v)) / (1 + r * (1 - v));
      const lo = veDi(qBeta(0.975, a, b)), hi = veDi(qBeta(0.025, a, b)), med = veDi(qBeta(0.5, a, b));
      const dom = lo > 0.78 ? [0.7, 1] : [-0.5, 1];
      if (!G.dom || G.dom[0] !== dom[0]) costruisci(dom);
      const { g } = G;
      // densità dell'efficacia: f_θ(θ(v)) · r / (1 + r(1 − v))²
      const dens = (v, aa, bb) => { const t = thDi(v); return S.dBeta(t, aa, bb) * (r / (1 + r * (1 - v)) ** 2); };
      const vs = [], passo = (dom[1] - dom[0]) / 600;
      for (let v = dom[0]; v < 0.9995; v += passo) vs.push(v);
      vs.push(0.9995);
      const dp = vs.map((v) => dens(v, a, b)), d0 = vs.map((v) => dens(v, a0, b0));
      const top = Math.max(...dp.filter(Number.isFinite), 1e-9);
      const Yd = (d) => g.Y(Math.min(1.05, d / top));
      const pts = vs.map((v, i) => `${g.X(v).toFixed(1)} ${Yd(dp[i]).toFixed(1)}`);
      G.linea.setAttribute('d', 'M' + pts.join('L'));
      G.area.setAttribute('d', `M${g.X(vs[0]).toFixed(1)} ${g.Y(0).toFixed(1)}L${pts.join('L')}L${g.X(vs[vs.length - 1]).toFixed(1)} ${g.Y(0).toFixed(1)}Z`);
      G.prior.setAttribute('d', 'M' + vs.map((v, i) => `${g.X(v).toFixed(1)} ${Yd(d0[i]).toFixed(1)}`).join('L'));
      const cl = (v) => Math.max(dom[0], Math.min(1, v));
      G.zonaCI.setAttribute('x', g.X(cl(lo))); G.zonaCI.setAttribute('width', Math.max(0, g.X(cl(hi)) - g.X(cl(lo))));
      G.zonaCI.setAttribute('y', g.m.t); G.zonaCI.setAttribute('height', g.Y(0) - g.m.t);
      const vedo30 = dom[0] < 0.3;
      const x30 = vedo30 ? g.X(0.3) : g.m.l + 120;
      G.soglia.setAttribute('display', vedo30 ? 'inline' : 'none'); G.sogliaT.setAttribute('display', vedo30 ? 'inline' : 'none');
      G.soglia.setAttribute('x1', x30); G.soglia.setAttribute('x2', x30); G.soglia.setAttribute('y1', g.m.t); G.soglia.setAttribute('y2', g.Y(0));
      G.sogliaT.setAttribute('x', x30 - 6); G.sogliaT.setAttribute('y', g.m.t + 14);
      const p30 = S.pBeta(thDi(0.3), a, b);
      // intervallo esatto di Clopper–Pearson per θ, condizionato al totale dei casi
      const n = xv + xp;
      let fLo = NaN, fHi = NaN;
      if (n > 0) {
        const tLo = xv > 0 ? qBeta(0.025, xv, n - xv + 1) : 0, tHi = xv < n ? qBeta(0.975, xv + 1, n - xv) : 1;
        fLo = veDi(tHi); fHi = veDi(tLo);
      }
      const barra = (linea, testo, y, v1, v2) => {
        const x1 = g.X(cl(v1)), x2 = g.X(cl(v2));
        linea.setAttribute('x1', x1); linea.setAttribute('x2', x2); linea.setAttribute('y1', y); linea.setAttribute('y2', y);
        const aSinistra = x1 - g.m.l > 90;
        testo.setAttribute('x', aSinistra ? x1 - 10 : x2 + 10); testo.setAttribute('y', y + 5);
        testo.setAttribute('text-anchor', aSinistra ? 'end' : 'start');
      };
      barra(G.barB, G.tB, G.yB, lo, hi);
      if (n > 0) barra(G.barF, G.tF, G.yF, fLo, fHi);
      const stima = tv && xp ? 1 - (xv / tv) / (xp / tp) : NaN;
      const iv = (u, w) => `${pct(u).replace('%', '')}–${pct(w)}`;
      letture.imposta('ve', Number.isFinite(stima) ? pct(stima) : '–');
      letture.imposta('ci', iv(lo, hi));
      letture.imposta('p30', p30 > 0.99995 ? '> 0,9999' : num(p30, 4));
      letture.imposta('fr', n ? iv(fLo, fHi) : '–');
      g.svg.setAttribute('aria-label', `Distribuzione a posteriori dell’efficacia con ${xv} casi tra i vaccinati e ${xp} con il placebo: mediana ${pct(med)}, intervallo credibile al 95% da ${pct(lo)} a ${pct(hi)}.`);
      const successo = p30 > 0.986;
      const veri = xv === VERI.xv && xp === VERI.xp && Math.abs(tv - VERI.tv) < 1e-9 && Math.abs(tp - VERI.tp) < 1e-9;
      esito.innerHTML = `${veri ? 'Con i dati della sperimentazione' : 'Con questi numeri'} la mediana a posteriori è <b>${pct(med)}</b> e la probabilità che l’efficacia superi il 30% è ${p30 > 0.99995 ? 'praticamente 1' : num(p30, 3)}: ${successo ? 'il criterio del protocollo (più di 0,986) è soddisfatto.' : '<b>il criterio del protocollo (più di 0,986) non è soddisfatto.</b>'}${dom[0] > 0 ? ' L’asse è ingrandito tra il 70% e il 100%.' : ''}`;
    }
    aggiorna();
  });
})();
