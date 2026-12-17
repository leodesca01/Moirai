/* Sala XIII. Dall'idea alla clinica: terapie geniche e cellulari approvate, 2003–2024.
   Date e autorità: pagine dei prodotti della FDA (Center for Biologics Evaluation and Research, lettera di prima approvazione),
   pagine dell'EMA (Glybera 25 ottobre 2012, Strimvelis 26 maggio 2016), comunicato della MHRA (Casgevy, 16 novembre 2023, concessa il 15),
   articolo su Gendicine (16 ottobre 2003, SFDA cinese). Pazienti: documenti «Summary Basis for Regulatory Action» della FDA e articoli
   dello studio decisivo (Maude 2018; Russell 2017; Frangoul 2024; ecc.); è indicato il numero di pazienti dell'analisi di efficacia
   quando è dato, altrimenti i trattati. Prezzi di listino negli Stati Uniti dichiarati dalle aziende e riportati dalla stampa
   (KFF Health News 2017, CNBC 2018, CBS News 2019, BioPharma Dive 2022–2024). Non sono prezzi netti. */
(function () {
  'use strict';
  const M = window.Moire;
  const { h, s, num } = M;

  M.stile('13-clinica', `
.cl-tab{width:100%;border-collapse:collapse;font-size:14px}
.cl-tab th,.cl-tab td{padding:5px 7px;border-bottom:1px solid var(--w-riga);text-align:left;vertical-align:top}
.cl-tab th{font-weight:500;color:var(--w-fg2);font-size:12.5px}
.cl-tab td:first-child{white-space:nowrap}
.cl-tab td.n,.cl-tab th.n{text-align:right;font-variant-numeric:tabular-nums}
.cl-sc{overflow-x:auto;margin-top:16px}
.cl-sc table{min-width:560px}
/* sul telefono ogni terapia diventa una scheda: nome e listino sulla prima riga, poi data e autorità, malattia, pazienti */
@media(max-width:620px){
.cl-sc table{min-width:0}
.cl-tab thead{display:none}
.cl-tab,.cl-tab tbody,.cl-tab td{display:block}
.cl-tab tr{display:grid;grid-template-columns:minmax(0,1fr) auto;column-gap:10px;padding:10px 0;border-bottom:1px solid var(--w-riga)}
.cl-tab tbody tr:first-child{border-top:1px solid var(--w-riga)}
.cl-tab td{grid-column:1/-1;border:0;padding:1px 0;text-align:left}
.cl-tab td:first-child{grid-column:1;grid-row:1}
.cl-tab td.n{grid-column:2;grid-row:1;text-align:right;white-space:nowrap}
.cl-tab td:nth-child(2){font-size:13px;color:var(--w-fg2)}
.cl-tab td[data-l]::before{content:attr(data-l) ': ';font-size:13px;color:var(--w-fg2)}
}
.cl-pt{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:6px}
.cl-esito{font-size:15.5px;line-height:1.45;margin:0}
`);

  const TIPI = {
    invivo: { t: 'Terapia genica in vivo', c: 'var(--mol-l)' },
    exvivo: { t: 'Terapia genica su cellule del paziente', c: 'var(--calc-l)' },
    car: { t: 'Cellule CAR-T', c: 'var(--mis-l)' },
    editing: { t: 'Editing del genoma', c: 'var(--w-acc)' },
  };
  // anno decimale, data, autorità, tipo, nome, malattia, pazienti (numero e dicitura), prezzo USA in dollari o null, nota
  const R = [
    { a: 2003.79, d: '16 ott 2003', au: 'SFDA (Cina)', tp: 'invivo', nome: 'Gendicine', mal: 'carcinoma della testa e del collo', n: null, nt: 'non verificato', p: null, nota: 'Mai approvato fuori dalla Cina.' },
    { a: 2012.81, d: '25 ott 2012', au: 'Commissione europea (EMA)', tp: 'invivo', nome: 'Glybera', mal: 'deficit di lipoproteina lipasi', n: 27, nt: '27 nel programma di studio', p: null, nota: 'Autorizzazione non rinnovata nel 2017. Nel 2014 in Germania si chiedevano circa 53.000 euro per fiala.' },
    { a: 2016.4, d: '26 mag 2016', au: 'Commissione europea (EMA)', tp: 'exvivo', nome: 'Strimvelis', mal: 'immunodeficienza ADA-SCID', n: 12, nt: '12', p: null, nota: 'Non approvato negli Stati Uniti. 594.000 euro (NICE).' },
    { a: 2017.66, d: '30 ago 2017', au: 'FDA', tp: 'car', nome: 'Kymriah', mal: 'leucemia linfoblastica acuta B', n: 63, nt: '63 nell’analisi di efficacia della FDA (68 infusi)', p: 475000 },
    { a: 2017.8, d: '18 ott 2017', au: 'FDA', tp: 'car', nome: 'Yescarta', mal: 'linfoma a grandi cellule B', n: 101, nt: '101 infusi', p: 373000 },
    { a: 2017.97, d: '19 dic 2017', au: 'FDA', tp: 'invivo', nome: 'Luxturna', mal: 'distrofia retinica da mutazioni di RPE65', n: 31, nt: '31, assegnati a sorte', p: 425000, nota: 'Per occhio: 850.000 per due.' },
    { a: 2019.39, d: '24 mag 2019', au: 'FDA', tp: 'invivo', nome: 'Zolgensma', mal: 'atrofia muscolare spinale', n: 21, nt: '21 (studio statunitense)', p: 2125000 },
    { a: 2022.63, d: '17 ago 2022', au: 'FDA', tp: 'exvivo', nome: 'Zynteglo', mal: 'β-talassemia dipendente da trasfusioni', n: 36, nt: '36 valutabili, su 41 trattati', p: 2800000 },
    { a: 2022.71, d: '16 set 2022', au: 'FDA', tp: 'exvivo', nome: 'Skysona', mal: 'adrenoleucodistrofia cerebrale', n: 32, nt: '32 trattati', p: 3000000 },
    { a: 2022.89, d: '22 nov 2022', au: 'FDA', tp: 'invivo', nome: 'Hemgenix', mal: 'emofilia B', n: 54, nt: '54 nello studio HOPE-B', p: 3500000 },
    { a: 2023.47, d: '22 giu 2023', au: 'FDA', tp: 'invivo', nome: 'Elevidys', mal: 'distrofia muscolare di Duchenne', n: 41, nt: '41 assegnati a sorte (studio 102, parte 1)', p: 3200000, nota: 'Approvazione accelerata.' },
    { a: 2023.49, d: '29 giu 2023', au: 'FDA', tp: 'invivo', nome: 'Roctavian', mal: 'emofilia A', n: 134, nt: '134 trattati', p: 2900000, nota: 'Ritirato dal mercato, annunciato il 23 febbraio 2026.' },
    { a: 2023.87, d: '16 nov 2023', au: 'MHRA (Regno Unito)', tp: 'editing', nome: 'Casgevy', mal: 'anemia falciforme; β-talassemia', n: 31, nt: '31 valutabili su 44 (anemia falciforme)', p: 2200000, nota: 'Negli Stati Uniti 8 dicembre 2023.' },
    { a: 2023.93, d: '8 dic 2023', au: 'FDA', tp: 'exvivo', nome: 'Lyfgenia', mal: 'anemia falciforme', n: 32, nt: '32 valutabili', p: 3100000 },
    { a: 2024.21, d: '18 mar 2024', au: 'FDA', tp: 'exvivo', nome: 'Lenmeldy', mal: 'leucodistrofia metacromatica', n: 37, nt: '37 nell’analisi di efficacia', p: 4250000 },
    { a: 2024.87, d: '13 nov 2024', au: 'FDA', tp: 'invivo', nome: 'Kebilidi', mal: 'deficit di AADC', n: 13, nt: '13', p: null, nota: 'Prezzo non verificato su fonte primaria.' },
  ];

  M.widget('13-clinica', (el) => {
    const stato = { tipo: 'tutti' };
    const box = h('div'), tab = h('div', { class: 'cl-sc' });
    const esito = h('p', { class: 'cl-esito', 'aria-live': 'polite' });
    const leg = h('p', { class: 'w-dida', html: Object.values(TIPI).map((k) => `<span style="margin-right:14px;white-space:nowrap"><i class="cl-pt" style="background:${k.c}"></i>${k.t}</span>`).join('') });

    function aggiorna() {
      const vis = R.filter((r) => stato.tipo === 'tutti' || r.tp === stato.tipo);
      const con = vis.filter((r) => r.p != null);
      const alt = Math.max(158, 70 + con.length * 24);
      const g = M.grafico({ w: 640, h: alt, m: { t: 12, r: 24, b: 54, l: 116 }, x: { dom: [1e5, 1e7], log: true, etichetta: 'prezzo di listino negli Stati Uniti (dollari)', fmt: (v) => (v >= 1e6 ? `${num(v / 1e6)} M` : `${num(v / 1e3)} mila`) }, y: { dom: [0, Math.max(con.length, 1)], tacche: [] }, titolo: 'Prezzo di listino negli Stati Uniti delle terapie approvate' });
      con.forEach((r, i) => {
        const y = g.Y(con.length - i - 0.5);
        g.g.append(s('line', { x1: g.X(1e5), x2: g.X(r.p), y1: y, y2: y, stroke: 'var(--w-riga)' }));
        const c = s('circle', { cx: g.X(r.p), cy: y, r: 6.5, fill: TIPI[r.tp].c, stroke: 'var(--w-bg)', 'stroke-width': 1.5 });
        c.append(s('title', { text: `${r.nome}, ${r.d}: ${num(r.p)} dollari` }));
        g.g.append(c);
        g.g.append(s('text', { x: g.m.l - 8, y: y + 4, 'text-anchor': 'end', class: 'w-txt', fill: 'var(--w-fg)', text: r.nome }));
      });
      g.svg.setAttribute('aria-label', 'Prezzi di listino: ' + con.map((r) => `${r.nome} ${r.d.slice(-4)}, ${num(r.p)} dollari`).join('; '));
      box.replaceChildren(g.svg);
      const t = h('table', { class: 'cl-tab' },
        h('thead', {}, h('tr', {}, h('th', { text: 'Terapia' }), h('th', { text: 'Data e autorità' }), h('th', { text: 'Malattia' }), h('th', { text: 'Pazienti dello studio' }), h('th', { class: 'n', text: 'Listino (USA)' }))),
        h('tbody', {}, ...vis.map((r) => h('tr', {},
          h('td', { html: `<i class="cl-pt" style="background:${TIPI[r.tp].c}"></i><b>${r.nome}</b>` }),
          h('td', { text: `${r.d}, ${r.au}` }),
          h('td', { text: r.mal + (r.nota ? `. ${r.nota}` : '') }),
          h('td', { 'data-l': 'Pazienti dello studio', text: r.nt }),
          h('td', { class: 'n', 'data-l': 'Listino (USA)', text: r.p == null ? '—' : `${r.p >= 1e6 ? num(r.p / 1e6, r.p % 1e5 ? 3 : 1) + ' M$' : num(r.p) + ' $'}` })))));
      tab.replaceChildren(t);
      const ns = vis.filter((r) => r.n != null).map((r) => r.n).sort((x, y) => x - y);
      const med = ns.length ? (ns.length % 2 ? ns[(ns.length - 1) / 2] : (ns[ns.length / 2 - 1] + ns[ns.length / 2]) / 2) : null;
      esito.innerHTML = `<b>${vis.length}</b> terapie in elenco. Studio decisivo: mediana di <b>${med == null ? '—' : num(med)}</b> pazienti, da ${ns.length ? num(ns[0]) : '—'} a ${ns.length ? num(ns[ns.length - 1]) : '—'}.`;
    }
    const sc = M.scelta({ etichetta: 'Tipo di terapia', valore: stato.tipo, opzioni: [{ v: 'tutti', t: 'Tutte' }, ...Object.entries(TIPI).map(([v, k]) => ({ v, t: k.t }))], su: (v) => { stato.tipo = v; aggiorna(); } });
    el.append(M.due(M.palco(box), M.pannello(sc.el, esito, leg)), tab,
      M.nota('Dati reali, scelti: non è l’elenco completo delle terapie approvate. La data è quella della prima autorizzazione nel mondo; i pazienti sono quelli dell’analisi di efficacia dello studio decisivo, quando la fonte li distingue dai trattati. I prezzi sono di listino negli Stati Uniti, non netti, e sono quelli dichiarati al lancio; per Glybera, Strimvelis, Gendicine e Kebilidi manca un prezzo statunitense verificato.'));
    aggiorna();
  });
})();
