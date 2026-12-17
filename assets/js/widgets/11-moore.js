/* Sala XI. Più in fretta di Moore.
   Dati reali: National Human Genome Research Institute, «DNA Sequencing Costs: Data» (K.A. Wetterstrand),
   tabella Sequencing_Cost_Data_Table_May2022.xls, colonna «Cost per Genome», aggiornata il 16 maggio 2023,
   scaricata da genome.gov il 17 dicembre 2026. 78 stime da settembre 2001 a maggio 2022 (semestrali fino al 2003, poi trimestrali), in dollari,
   arrotondate al dollaro; la data è la fine del trimestre. Fino a ottobre 2007 macchine a capillari (Sanger),
   da gennaio 2008 macchine di seconda generazione. La retta di Moore parte dal primo punto e dimezza il costo
   ogni due anni, come nei grafici dell'NHGRI. */
(function () {
  'use strict';
  const M = window.Moire;
  const { h, s, num } = M;
  const DATI = [['2001-09',95263072],['2002-03',70175437],['2002-09',61448422],['2003-03',53751684],['2003-10',40157554],['2004-01',28780376],['2004-04',20442576],['2004-07',19934346],['2004-10',18519312],['2005-01',17534970],['2005-04',16159699],['2005-07',16180224],['2005-10',13801124],['2006-01',12585659],['2006-04',11732535],['2006-07',11455315],['2006-10',10474556],['2007-01',9408739],['2007-04',9047003],['2007-07',8927342],['2007-10',7147571],['2008-01',3063820],['2008-04',1352982],['2008-07',752080],['2008-10',342502],['2009-01',232735],['2009-04',154714],['2009-07',108065],['2009-10',70333],['2010-01',46774],['2010-04',31512],['2010-07',31125],['2010-10',29092],['2011-01',20963],['2011-04',16712],['2011-07',10497],['2011-10',7743],['2012-01',7666],['2012-04',5901],['2012-07',5985],['2012-10',6618],['2013-01',5671],['2013-04',5550],['2013-07',5550],['2013-10',5096],['2014-01',4008],['2014-04',4920],['2014-07',4905],['2014-10',5731],['2015-01',3970],['2015-04',4211],['2015-07',1363],['2015-10',1245],['2016-05',1176],['2016-08',1508],['2016-11',1356],['2017-02',1015],['2017-05',1333],['2017-08',1134],['2017-11',1844],['2018-02',1232],['2018-05',1463],['2018-08',1467],['2018-11',1392],['2019-02',993],['2019-05',606],['2019-08',942],['2019-11',695],['2020-02',645],['2020-05',702],['2020-08',689],['2020-11',512],['2021-02',851],['2021-05',454],['2021-08',562],['2021-11',552],['2022-02',525],['2022-05',525]];
  const MESI = ['gen', 'feb', 'mar', 'apr', 'mag', 'giu', 'lug', 'ago', 'set', 'ott', 'nov', 'dic'];
  const MESI_L = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
  const punti = DATI.map(([d, c]) => {
    const [a, m] = d.split('-').map(Number);
    return { a, m, t: a + m / 12, c, nuovo: a >= 2008 };
  });
  const t0 = punti[0].t, c0 = punti[0].c;
  const moore = (t) => c0 * Math.pow(2, -(t - t0) / 2);

  M.stile('11-moore', `
.mo-svg .p{fill:var(--w-fg2)}
.mo-svg .p.n{fill:var(--w-acc)}
.mo-svg .moore{fill:none;stroke:var(--w-fg);stroke-width:1.8;stroke-dasharray:7 5}
.mo-svg .sel{fill:none;stroke:var(--w-fg);stroke-width:2}
.mo-svg .scarto{stroke:var(--w-fg);stroke-width:1.4;stroke-dasharray:2 3}
.mo-esito{font-size:15.5px;line-height:1.45;margin:0}
.mo-esito b{color:var(--w-acc)}
`);

  const soldi = (c) => (c >= 1e6 ? `${num(c / 1e6, c >= 1e7 ? 0 : 1)} milioni di dollari` : `${num(Math.round(c))} dollari`);
  const tacca = (v) => ({ 100: '100', 1000: '1.000', 10000: '10.000', 100000: '100.000', 1000000: '1 mln', 10000000: '10 mln', 100000000: '100 mln' })[v] || '';

  M.widget('11-moore', (el) => {
    const g = M.grafico({
      w: 640, h: 390, m: { t: 18, r: 16, b: 44, l: 94 },
      x: { dom: [2001, 2023], tacche: [2002, 2006, 2010, 2014, 2018, 2022], etichetta: 'anno' },
      y: { dom: [100, 3e8], log: true, fmt: tacca, etichetta: 'dollari per genoma' },
      titolo: 'Costo stimato di un genoma umano, 2001–2022, su scala logaritmica, con la retta della legge di Moore',
    });
    g.svg.classList.add('mo-svg');
    const { X, Y } = g;
    // la retta di Moore
    const t1 = punti[punti.length - 1].t;
    g.g.append(s('path', { class: 'moore', d: `M${X(t0).toFixed(1)} ${Y(c0).toFixed(1)}L${X(t1).toFixed(1)} ${Y(moore(t1)).toFixed(1)}` }));
    g.g.append(s('text', { class: 'w-txt', x: X(2016.3), y: Y(moore(2016.3)) - 10, text: 'legge di Moore' }));
    // il passaggio alle macchine nuove
    const x08 = X(2007.95);
    g.g.append(s('line', { x1: x08, x2: x08, y1: Y(3e8), y2: Y(100), stroke: 'var(--w-riga)', 'stroke-dasharray': '3 4' }));
    g.g.append(s('text', { class: 'w-txt', x: x08 + 6, y: Y(100) - 8, text: 'seconda generazione →' }));
    g.g.append(s('text', { class: 'w-txt', x: x08 - 6, y: Y(100) - 8, 'text-anchor': 'end', text: '← capillari' }));
    for (const p of punti) g.g.append(s('circle', { class: 'p' + (p.nuovo ? ' n' : ''), cx: X(p.t), cy: Y(p.c), r: 3.4 }));
    const scarto = s('line', { class: 'scarto' }), sel = s('circle', { class: 'sel', r: 7 });
    g.g.append(scarto, sel);

    const let_ = M.letture([
      { id: 'c', etichetta: 'costo stimato' },
      { id: 'm', etichetta: 'previsto dalla legge di Moore' },
      { id: 'r', etichetta: 'quante volte meno di Moore' },
      { id: 'h', etichetta: 'dimezzamento nei due anni precedenti' },
    ]);
    const esito = h('p', { class: 'mo-esito', 'aria-live': 'polite' });
    const iniziale = punti.findIndex((p) => p.a === 2015 && p.m === 10);
    const cur = M.cursore({ etichetta: 'Trimestre', min: 0, max: punti.length - 1, valore: iniziale, formato: (i) => `${MESI[punti[i].m - 1]} ${punti[i].a}`, su: aggiorna });

    function aggiorna(i) {
      const p = punti[i], pm = moore(p.t), rap = pm / p.c;
      sel.setAttribute('cx', X(p.t)); sel.setAttribute('cy', Y(p.c));
      scarto.setAttribute('x1', X(p.t)); scarto.setAttribute('x2', X(p.t));
      scarto.setAttribute('y1', Y(p.c)); scarto.setAttribute('y2', Y(pm));
      let_.imposta('c', soldi(p.c));
      let_.imposta('m', soldi(pm));
      let_.imposta('r', rap >= 1 ? num(rap, rap < 10 ? 1 : 0) : `${num(1 / rap, 1)} volte di più`);
      // tempo di dimezzamento sui due anni precedenti (o dall'inizio della serie)
      let j = i;
      while (j > 0 && p.t - punti[j - 1].t <= 2.01) j--;
      const q = punti[j];
      if (j === i) let_.imposta('h', '–');
      else {
        const ln = Math.log(q.c / p.c);
        let_.imposta('h', ln > 0 ? `${num((12 * (p.t - q.t) * Math.LN2) / ln, 0)} mesi` : 'il costo è salito');
      }
      const quando = `${MESI_L[p.m - 1]} ${p.a}`;
      esito.innerHTML = rap >= 1.5
        ? `Nel ${quando} un genoma costa <b>${soldi(p.c)}</b>: ${num(rap, rap < 10 ? 1 : 0)} volte meno di quanto prevederebbe la legge di Moore partendo dal 2001.`
        : `Nel ${quando} un genoma costa <b>${soldi(p.c)}</b>, più o meno quanto prevede la legge di Moore partendo dal 2001.`;
      g.svg.setAttribute('aria-label', `Costo stimato di un genoma umano dal 2001 al 2022 su scala logaritmica. Selezionato ${quando}: ${soldi(p.c)}, contro ${soldi(pm)} previsti dalla legge di Moore.`);
    }

    el.append(
      M.due(
        h('div', {}, M.palco(g.svg), h('p', { class: 'w-dida', text: 'Punti grigi: macchine a capillari; punti colorati: macchine di seconda generazione. Tratteggio: un costo che si dimezza ogni due anni a partire dal settembre 2001.' })),
        M.pannello(cur.el, let_.el, esito)
      ),
      M.nota('Dati reali: stime dell’NHGRI dei costi di produzione nei centri che finanzia (genome.gov, «DNA Sequencing Costs: Data», aggiornamento del 16 maggio 2023, consultato il 17 dicembre 2026). Non comprendono l’analisi dei dati né lo sviluppo dei metodi.')
    );
    aggiorna(iniziale);
  });
})();
