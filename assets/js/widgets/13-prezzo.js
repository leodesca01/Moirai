/* Sala XIII. Il prezzo di una cura. Calcolo esatto: costo = nati con anemia falciforme × quota curata × prezzo,
   confrontato con la spesa pubblica annua per la sanità del paese (spesa pubblica pro capite × popolazione).
   Nati con anemia falciforme (HbSS) all'anno, stime pubblicate:
   - Piel F.B. et al., Lancet 381:142–151 (2013), stima per il 2010: Nigeria 85.186, India 42.016, Rep. Dem. del Congo 38.217
     (testo dei risultati: «50% of the total AS and SS neonates were born in only three countries»).
   - Piel F.B. et al., PLoS Medicine 10:e1001484 (2013), modello demografico: 2010 Nigeria 91.000, India 44.400, RD Congo 39.700;
     proiezione 2050 Nigeria 140.800, India 33.900, RD Congo 44.700 (abstract).
   Spesa pubblica sanitaria pro capite, dollari correnti, 2023: Nigeria 9,58; RD Congo 4,39; India 33,05; Tanzania 11,48;
   Stati Uniti 7.269,29; Regno Unito 4.421,49 (indicatore SH.XPD.GHED.PC.CD, base di dati WHO Global Health Expenditure
   rilanciata dalla Banca Mondiale). Popolazione 2023 (SP.POP.TOTL): Nigeria 227.882.945; RD Congo 105.789.731; India 1.438.069.596;
   Tanzania 66.617.606; Stati Uniti 336.755.052; Regno Unito 68.526.000. Prezzi di listino negli Stati Uniti nel dicembre 2023:
   Casgevy 2,2 milioni di dollari, Lyfgenia 3,1 milioni. */
(function () {
  'use strict';
  const M = window.Moire;
  const { h, s, num } = M;

  M.stile('13-prezzo', `
.pz-esito{font-size:16px;line-height:1.45;margin:0}
.pz-esito b{color:var(--w-acc)}
.pz-tab{width:100%;border-collapse:collapse;font-size:14px;margin-top:10px}
.pz-tab th,.pz-tab td{padding:5px 8px;border-bottom:1px solid var(--w-riga);text-align:right}
.pz-tab th:first-child,.pz-tab td:first-child{text-align:left}
.pz-tab th{font-weight:500;color:var(--w-fg2)}
@media(max-width:520px){.pz-tab{font-size:12.5px}.pz-tab th,.pz-tab td{padding:5px 4px}}
`);

  const PAESI = [
    { id: 'nga', nome: 'Nigeria', pop: 227882945, gov: 9.58 },
    { id: 'ind', nome: 'India', pop: 1438069596, gov: 33.05 },
    { id: 'cod', nome: 'RD Congo', pop: 105789731, gov: 4.39 },
  ];
  const ALTRI = [
    { nome: 'Tanzania', gov: 11.48 },
    { nome: 'Stati Uniti', gov: 7269.29 },
    { nome: 'Regno Unito', gov: 4421.49 },
  ];
  const NATI = {
    lancet2010: { nga: 85186, ind: 42016, cod: 38217 },
    plos2010: { nga: 91000, ind: 44400, cod: 39700 },
    plos2050: { nga: 140800, ind: 33900, cod: 44700 },
  };
  const milioni = (v) => (v >= 1e9 ? `${num(v / 1e9, 1)} miliardi` : `${num(v / 1e6, v >= 1e7 ? 0 : 1)} milioni`);
  const dollari = (v) => `${v >= 1e6 ? milioni(v) : num(Math.round(v))} $`;
  // nella tabella stretta il simbolo del dollaro non va a capo da solo
  const tieni = (t) => t.replace(/ \$$/, '\u00a0$');

  M.widget('13-prezzo', (el) => {
    const st = { stima: 'lancet2010', quota: 0.1, prezzo: 2200000 };
    const box = h('div');
    const esito = h('p', { class: 'pz-esito', 'aria-live': 'polite' });
    const tab = h('div');

    function aggiorna() {
      const nati = NATI[st.stima];
      const righe = PAESI.map((p) => {
        const costo = nati[p.id] * st.quota * st.prezzo;
        const budget = p.gov * p.pop;
        return { ...p, nati: nati[p.id], costo, budget, rapp: costo / budget };
      });
      const g = M.grafico({ w: 640, h: 242, m: { t: 26, r: 22, b: 52, l: 104 }, x: { dom: [0.01, 1000], log: true, tacche: [0.01, 0.1, 1, 10, 100], etichetta: 'costo ÷ spesa pubblica sanitaria annua', fmt: (v) => `${num(v, v < 0.1 ? 2 : v < 1 ? 1 : 0)}×` }, y: { dom: [0, 3], tacche: [] }, titolo: 'Costo annuo di curare una parte dei nati con anemia falciforme, in multipli della spesa pubblica sanitaria annua del paese' });
      g.g.append(s('line', { x1: g.X(1), x2: g.X(1), y1: g.m.t, y2: g.Y(0), stroke: 'var(--w-acc)', 'stroke-width': 1.4, 'stroke-dasharray': '4 3' }));
      g.g.append(s('text', { x: g.X(1) + 5, y: g.m.t - 6, class: 'w-txt', fill: 'var(--w-acc)', text: 'tutta la spesa pubblica' }));
      righe.forEach((r, i) => {
        const y0 = g.Y(3 - i) + 14, alt = 30;
        g.g.append(s('rect', { x: g.X(0.01), y: y0, width: Math.max(1, g.X(Math.max(r.rapp, 0.01)) - g.X(0.01)), height: alt, fill: 'var(--mol-l)', opacity: 0.85 }));
        g.g.append(s('text', { x: g.m.l - 8, y: y0 + alt / 2 + 4, 'text-anchor': 'end', class: 'w-txt', fill: 'var(--w-fg)', text: r.nome }));
        g.g.append(s('text', { x: Math.min(g.X(Math.max(r.rapp, 0.01)) + 6, g.w - 66), y: y0 + alt / 2 + 4, class: 'w-txt', fill: 'var(--w-fg)', text: `${num(r.rapp, r.rapp < 10 ? 1 : 0)}×` }));
      });
      g.svg.setAttribute('aria-label', righe.map((r) => `${r.nome}: ${num(r.rapp, 1)} volte la spesa pubblica sanitaria annua`).join('; '));
      box.replaceChildren(g.svg);
      const t = h('table', { class: 'pz-tab' },
        h('thead', {}, h('tr', {}, h('th', { text: 'Paese' }), h('th', { text: 'Nati all’anno' }), h('th', { text: 'Costo annuo' }), h('th', { text: 'Spesa pubblica annua' }))),
        h('tbody', {}, ...righe.map((r) => h('tr', {}, h('td', { text: r.nome }), h('td', { text: num(r.nati) }), h('td', { text: tieni(dollari(r.costo)) }), h('td', { text: tieni(dollari(r.budget)) })))));
      tab.replaceChildren(t);
      const n = righe[0];
      esito.innerHTML = `Curare il <b>${num(100 * st.quota)}%</b> dei nati di un anno in ${n.nome} costerebbe <b>${dollari(n.costo)}</b>, <b>${num(n.rapp, n.rapp < 10 ? 1 : 0)} volte</b> la spesa pubblica sanitaria annua del paese. Un solo trattamento a ${dollari(st.prezzo)} equivale a ${num(Math.round(st.prezzo / n.gov))} anni di spesa pubblica sanitaria di una persona in ${n.nome}, ${num(st.prezzo / ALTRI[1].gov, 1)} negli Stati Uniti.`;
    }

    const sS = M.scelta({ etichetta: 'Stima dei nati', valore: st.stima, opzioni: [{ v: 'lancet2010', t: '2010, Lancet' }, { v: 'plos2010', t: '2010, PLoS Med' }, { v: 'plos2050', t: '2050, proiezione' }], su: (v) => { st.stima = v; aggiorna(); } });
    const sQ = M.cursore({ etichetta: 'Quota dei nati curata', min: 0.01, max: 1, passo: 0.01, valore: st.quota, formato: (v) => `${num(100 * v)}%`, su: (v) => { st.quota = v; aggiorna(); } });
    const sP = M.cursore({ etichetta: 'Prezzo del trattamento', min: 50000, max: 3500000, passo: 50000, valore: st.prezzo, formato: (v) => dollari(v), su: (v) => { st.prezzo = v; aggiorna(); } });
    const sPre = M.scelta({ etichetta: 'Prezzi di listino 2023', valore: 2200000, opzioni: [{ v: 2200000, t: 'Casgevy 2,2 M$' }, { v: 3100000, t: 'Lyfgenia 3,1 M$' }, { v: 100000, t: '100.000 $' }], su: (v) => { st.prezzo = v; sP.valore = v; aggiorna(); } });
    el.append(
      M.due(
        M.palco(box, tab),
        M.pannello(sS.el, sQ.el, sPre.el, sP.el, esito)
      ),
      M.nota('Calcolo esatto, nessuna estrazione. Nati con anemia falciforme (HbSS): Piel e colleghi 2013 (due modelli diversi, da non mescolare). Spesa pubblica sanitaria pro capite 2023 e popolazione: base di dati WHO, via Banca Mondiale. Prezzi: listino statunitense, dicembre 2023. Il prezzo non include ospedalizzazione, condizionamento e cure del centro trapianti, e il confronto non dice che nessun paese possa curare qualcuno.')
    );
    aggiorna();
  });
})();
