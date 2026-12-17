/* Sala XIII. La contesa sul brevetto di CRISPR-Cas9 come linea del tempo di domande, decisioni e ricorsi.
   Documenti: sentenza del Circuito federale del 12 maggio 2025 (cause 2022-1594 e 2022-1653), che riporta le domande
   provvisorie della California (61/652.086 del 25 maggio 2012) e la storia delle due interferenze; comunicato del Broad Institute
   sul brevetto US 8.697.359 (concesso il 15 aprile 2014) e sul processo di brevettazione; decisione del PTAB del 28 febbraio 2022;
   decisione del PTAB sul rinvio, 26 marzo 2026 (Paper 2915); decisione dell'Ufficio europeo T 844/18 (16 gennaio 2020).
   Dove la fonte dà solo l'anno o il mese, la data è mostrata così. */
(function () {
  'use strict';
  const M = window.Moire;
  const { h, s, num } = M;

  M.stile('13-brevetti', `
.bv-det{min-height:150px;font-size:15px;line-height:1.45}
.bv-det h4{margin:0 0 4px;font-size:16.5px;font-weight:650;line-height:1.25}
.bv-det .bv-q{font:500 12px var(--mono);color:var(--w-fg2);margin:0 0 6px}
.bv-det .bv-d{font-size:13px;color:var(--w-fg2);margin:8px 0 0}
.bv-lista{display:grid;gap:4px;max-height:260px;overflow:auto;margin:0 0 10px;padding:0;list-style:none;scrollbar-width:thin}
.bv-lista button{width:100%;text-align:left;background:transparent;border:1px solid var(--w-riga);border-radius:8px;color:var(--w-fg);padding:5px 9px;font:inherit;font-size:14px;cursor:pointer}
.bv-lista button[aria-pressed=true]{border-color:var(--w-acc);background:color-mix(in srgb,var(--w-acc) 14%,transparent)}
`);

  // corsia: 0 California (con Vienna e Charpentier), 1 Broad (MIT e Harvard), 2 uffici e tribunali, 3 Europa e mercato
  const EV = [
    { t: 2012.40, q: '25 maggio 2012', c: 0, titolo: 'La California deposita la domanda provvisoria', d: 'Università della California, Università di Vienna e Charpentier: domanda provvisoria 61/652.086. Sarà la data di priorità di tutte le domande successive.', doc: 'Circuito federale, sentenza del 12 maggio 2025, p. 4' },
    { t: 2012.95, q: '12 dicembre 2012', c: 1, titolo: 'Il Broad deposita la sua domanda', d: 'Domanda provvisoria del Broad Institute per Feng Zhang. Il Broad dichiara di aver chiesto anche l’esame accelerato.', doc: 'Broad Institute, nota sul processo di brevettazione' },
    { t: 2013.01, q: '3 gennaio 2013', c: 1, titolo: 'Cong et al. su Science', d: 'L’articolo di Zhang e colleghi, inviato a Science il 5 ottobre 2012, mostra l’editing in cellule umane. Per il PTAB è la riduzione alla pratica del Broad.', doc: 'Circuito federale 2025, pp. 6 e 14–15' },
    { t: 2013.79, q: '15 ottobre 2013', c: 1, titolo: 'Domanda ordinaria del Broad', d: 'Deposito della domanda non provvisoria 14/054.414, da cui nasce il brevetto 8.697.359.', doc: 'US 8,697,359' },
    { t: 2014.29, q: '15 aprile 2014', c: 1, titolo: 'Concesso il primo brevetto', d: 'L’Ufficio brevetti concede al MIT e al Broad il brevetto US 8.697.359, per Feng Zhang, prima di qualunque brevetto della California.', doc: 'US 8,697,359; comunicato del Broad, 15 aprile 2014' },
    { t: 2015.30, q: 'aprile 2015', c: 0, titolo: 'La California chiede un’interferenza', d: 'L’Università della California suggerisce all’ufficio una procedura di interferenza con i brevetti del Broad. La data esatta è riportata solo da fonti secondarie.', doc: 'Broad Institute, nota; fonti secondarie per il giorno' },
    { t: 2016.1, q: '2016', c: 2, titolo: 'Interferenza n. 106.048', d: 'Il PTAB dichiara l’interferenza tra una domanda della California e dodici brevetti del Broad. Il giorno esatto (gennaio o febbraio) non è confermato.', doc: 'Fonti secondarie' },
    { t: 2017.12, q: '15 febbraio 2017', c: 2, titolo: 'Nessuna interferenza di fatto', d: 'Il PTAB decide che le due rivendicazioni, in cellule eucariotiche e in generale, sono invenzioni distinte, e chiude la procedura.', doc: 'Morgan Lewis, analisi della decisione' },
    { t: 2018.69, q: '10 settembre 2018', c: 2, titolo: 'Il Circuito federale conferma', d: 'Corte d’appello del Circuito federale: conferma la decisione del PTAB (903 F.3d 1286).', doc: 'Broad Institute; citata dalla sentenza 2025, nota 5' },
    { t: 2019.48, q: 'giugno 2019', c: 2, titolo: 'Interferenza n. 106.115', d: 'Il PTAB apre una seconda interferenza, tra dieci domande della California e tredici brevetti e una domanda del Broad. La notizia è del 25 giugno 2019.', doc: 'Comunicato di Berkeley, 25 giugno 2019' },
    { t: 2020.02, q: '16 gennaio 2020', c: 3, titolo: 'Europa: revocato un brevetto del Broad', d: 'La Commissione di ricorso dell’Ufficio europeo (T 844/18) conferma la revoca del brevetto EP 2771468 del Broad, per un vizio nel diritto di priorità.', doc: 'Lewis Silkin, 4 febbraio 2020' },
    { t: 2020.77, q: '7 ottobre 2020', c: 3, titolo: 'Nobel per la Chimica', d: 'A Emmanuelle Charpentier e Jennifer Doudna, per lo sviluppo di un metodo di editing del genoma. Il premio non decide i brevetti.', doc: 'Nobel Prize Outreach' },
    { t: 2022.16, q: '28 febbraio 2022', c: 2, titolo: 'Priorità al Broad', d: 'Il PTAB decide che la California non ha provato di aver concepito, prima del Broad, un sistema completo per cellule eucariotiche.', doc: 'PTAB, decisione sulla priorità; Morgan Lewis' },
    { t: 2023.95, q: '13 dicembre 2023', c: 3, titolo: 'Vertex prende in licenza i brevetti di Editas', d: 'Accordo tra Vertex ed Editas per Casgevy: 50 milioni di dollari subito, altri 50 condizionati e rate annuali fino al 2034.', doc: 'Comunicato di Editas e Vertex, dicembre 2023' },
    { t: 2024.9, q: '27 novembre 2024', c: 3, titolo: 'Europa: revocati due brevetti della California', d: 'Dopo una lettera dei titolari che rinunciano ad approvare il testo, l’Ufficio europeo revoca i brevetti EP 2800811 ed EP 3401400.', doc: 'D Young & Co; MIT Technology Review' },
    { t: 2025.36, q: '12 maggio 2025', c: 2, titolo: 'Il Circuito federale rinvia', d: 'Conferma il giudizio sulla descrizione scritta, annulla quello sulla concezione perché il PTAB aveva usato un criterio sbagliato, e rinvia il caso.', doc: 'Circuito federale, cause 2022-1594 e 2022-1653' },
    { t: 2026.23, q: '26 marzo 2026', c: 2, titolo: 'Il PTAB conferma il Broad', d: 'Decisione sul rinvio (Paper 2915): la California non ha dimostrato di aver concepito il sistema prima della riduzione alla pratica del Broad.', doc: 'PTAB; Morrison Foerster, 7 aprile 2026' },
  ];
  const CORSIE = ['California, Vienna, Charpentier', 'Broad Institute, MIT, Harvard', 'Uffici e tribunali americani', 'Europa e mercato'];

  M.widget('13-brevetti', (el) => {
    const W = 640, Hh = 300, ml = 20, mr = 20, mt = 34, mb = 30;
    const X = (t) => ml + ((t - 2012) / (2027 - 2012)) * (W - ml - mr);
    const Y = (c) => mt + 18 + c * 58;
    const svg = s('svg', { viewBox: `0 0 ${W} ${Hh}`, role: 'img', 'aria-label': 'Linea del tempo del contenzioso sul brevetto di CRISPR-Cas9 dal 2012 al 2026, su quattro corsie: California, Broad, uffici e tribunali americani, Europa e mercato.' });
    const det = h('div', { class: 'bv-det', 'aria-live': 'polite' });
    const punti = [], bott = [];
    let sel = -1;

    for (let a = 2012; a <= 2026; a += 2) {
      svg.append(s('line', { x1: X(a), x2: X(a), y1: mt - 6, y2: Hh - mb, stroke: 'var(--w-riga)', 'stroke-dasharray': '2 4' }));
      svg.append(s('text', { x: X(a), y: Hh - 10, 'text-anchor': 'middle', class: 'w-txt', fill: 'var(--w-fg2)', text: String(a) }));
    }
    const nomiCorsie = CORSIE.map((n, c) => {
      svg.append(s('line', { x1: ml, x2: W - mr, y1: Y(c), y2: Y(c), stroke: 'var(--w-riga)' }));
      const t = s('text', { x: ml + 2, y: Y(c) - 15, class: 'w-txt', fill: 'var(--w-fg2)', text: n });
      svg.append(t);
      return t;
    });
    const colori = ['var(--calc-l)', 'var(--mol-l)', 'var(--w-acc)', 'var(--mis-l)'];
    // due eventi a pochi giorni di distanza nella stessa corsia (dicembre 2012 e gennaio 2013): un pallino sale e
    // l'altro scende di un raggio, così si vedono e si cliccano tutti e due
    const sopra = EV.map(() => 0);
    EV.forEach((e, i) => { const j = i - 1; if (j >= 0 && EV[j].c === e.c && X(e.t) - X(EV[j].t) < 14 && !sopra[j]) { sopra[j] = -1; sopra[i] = 1; } });
    EV.forEach((e, i) => {
      const p = s('circle', { cx: X(e.t), cy: Y(e.c), r: 6.5, fill: colori[e.c], stroke: 'var(--w-bg)', 'stroke-width': 2, style: { cursor: 'pointer' }, on: { click: () => scegli(i) } });
      p.append(s('title', { text: `${e.q}: ${e.titolo}` }));
      svg.append(p);
      punti.push(p);
    });
    // sullo schermo stretto il disegno si restringe: testo (w-txt) e pallini crescono con lo zoom
    let z = 1;
    const raggio = (k) => 6.5 * Math.min(z, 1.5) + (k === sel ? 3 * z : 0);
    const disponi = () => {
      punti.forEach((p, k) => {
        p.setAttribute('r', raggio(k).toFixed(1));
        p.setAttribute('cy', (Y(EV[k].c) + sopra[k] * (6.5 * Math.min(z, 1.5) + 0.5)).toFixed(1));
        p.setAttribute('stroke', k === sel ? 'var(--w-fg)' : 'var(--w-bg)');
      });
      nomiCorsie.forEach((t, c) => t.setAttribute('y', (Y(c) - 8 - 7 * z).toFixed(1)));
    };
    M.zoom(svg, W, (v) => { z = v; disponi(); });

    function scegli(i) {
      sel = i;
      const e = EV[i];
      det.replaceChildren(h('p', { class: 'bv-q', text: `${e.q} · ${CORSIE[e.c]}` }), h('h4', { text: e.titolo }), h('p', { text: e.d }), h('p', { class: 'bv-d', text: `Documento: ${e.doc}` }));
      disponi();
      svg.append(punti[i]); // il pallino scelto passa davanti agli altri
      bott.forEach((b, k) => b.setAttribute('aria-pressed', k === i ? 'true' : 'false'));
      // l'elenco scorre fino alla voce scelta, senza muovere la pagina
      const b = bott[i], l = b.closest('.bv-lista');
      if (l && l.clientHeight) {
        if (b.offsetTop < l.scrollTop) l.scrollTop = b.offsetTop;
        else if (b.offsetTop + b.offsetHeight > l.scrollTop + l.clientHeight) l.scrollTop = b.offsetTop + b.offsetHeight - l.clientHeight;
      }
    }
    const lista = h('ul', { class: 'bv-lista' }, ...EV.map((e, i) => {
      const b = h('button', { type: 'button', 'aria-pressed': 'false', text: `${e.q}: ${e.titolo}`, on: { click: () => scegli(i) } });
      bott.push(b);
      return h('li', {}, b);
    }));

    el.append(
      M.due(M.palco(svg), M.pannello(det, lista)),
      M.nota('Dati storici. Le date vengono dalla sentenza del Circuito federale del 2025, dai comunicati del Broad e di Berkeley e dalle decisioni dei collegi. Per due eventi (aprile 2015, 2016) la fonte dà solo mese o anno. Un ricorso della California del 2026 è riportato da un solo studio legale e non compare qui: la causa, a dicembre 2026, non è conclusa.')
    );
    scegli(EV.length - 1);
  });
})();
