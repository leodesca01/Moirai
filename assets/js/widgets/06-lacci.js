// @richiede stat
/* Sala VI. Tirarsi su per i lacci: il bootstrap della correlazione.
   Dati reali: 15 facoltà di legge statunitensi estratte a caso da 82, con il punteggio medio LSAT e il
   voto medio di laurea (GPA) degli iscritti. Efron B., Tibshirani R.J. (1993) An Introduction to the
   Bootstrap, tabelle 3.1 e 3.2; trascritti dai dati «law» e «law82» del pacchetto R bootstrap.
   Simulazione: ogni ricampionamento estrae 15 facoltà con reinserimento dalle 15 osservate; la «verità»
   estrae 15 facoltà senza reinserimento dalle 82. */
(function () {
  'use strict';
  const M = window.Moire;
  const { h, s, num } = M;
  const LSAT = [576, 635, 558, 578, 666, 580, 555, 661, 651, 605, 653, 575, 545, 572, 594];
  const GPA = [3.39, 3.30, 2.81, 3.03, 3.44, 3.07, 3.00, 3.43, 3.36, 3.13, 3.12, 2.74, 2.76, 2.88, 2.96];
  const L82 = [622, 542, 579, 653, 606, 576, 620, 615, 553, 607, 558, 596, 635, 581, 661, 547, 599, 646, 622, 611, 546, 614, 628, 575, 662, 627, 608, 632, 587, 581, 605, 704, 477, 591, 578, 572, 615, 606, 603, 535, 595, 575, 573, 644, 545, 645, 651, 562, 609, 555, 586, 580, 594, 594, 560, 641, 512, 631, 597, 621, 617, 637, 572, 610, 562, 635, 614, 546, 598, 666, 570, 570, 605, 565, 686, 608, 595, 590, 558, 611, 564, 575];
  const G82 = [3.23, 2.83, 3.24, 3.12, 3.09, 3.39, 3.10, 3.40, 2.97, 2.91, 3.11, 3.24, 3.30, 3.22, 3.43, 2.91, 3.23, 3.47, 3.15, 3.33, 2.99, 3.19, 3.03, 3.01, 3.39, 3.41, 3.04, 3.29, 3.16, 3.17, 3.13, 3.36, 2.57, 3.02, 3.03, 2.88, 3.37, 3.20, 3.23, 2.98, 3.11, 2.92, 2.85, 3.38, 2.76, 3.27, 3.36, 3.19, 3.17, 3.00, 3.11, 3.07, 2.96, 3.05, 2.93, 3.28, 3.01, 3.21, 3.32, 3.24, 3.03, 3.33, 3.08, 3.13, 3.01, 3.30, 3.15, 2.82, 3.20, 3.44, 3.01, 2.92, 3.45, 3.15, 3.50, 3.16, 3.19, 3.15, 2.81, 3.16, 3.02, 2.74];
  const n = LSAT.length;
  const R = M.stat.correlazione(LSAT, GPA);
  const R82 = M.stat.correlazione(L82, G82);
  const ES_N = (1 - R * R) / Math.sqrt(n - 3);
  const zf = Math.atanh(R), ez = 1 / Math.sqrt(n - 3);
  const IC_N = [Math.tanh(zf - 1.96 * ez), Math.tanh(zf + 1.96 * ez)];
  const CLASSI = 50; // classi di larghezza 0,02 tra 0 e 1

  M.stile('06-lacci', `
.la-esito{font-size:16px;line-height:1.45;margin:0}
.la-esito b{color:var(--w-acc)}
.la-fila{display:flex;gap:8px;flex-wrap:wrap}
`);

  M.widget('06-lacci', (el) => {
    const stato = { seme: 1979, r: null, rs: [], ultimo: null, vera: false, veri: null };
    // dispersione delle 15 facoltà
    const gd = M.grafico({ w: 640, h: 300, x: { dom: [530, 680], etichetta: 'LSAT medio', tacche: [540, 570, 600, 630, 660] }, y: { dom: [2.7, 3.5], etichetta: 'GPA medio', tacche: [2.7, 2.9, 3.1, 3.3, 3.5], fmt: (v) => num(v, 1) }, titolo: 'Le 15 facoltà di legge' });
    const punti = s('g');
    gd.g.append(punti);
    // istogramma delle correlazioni ricampionate
    const gi = M.grafico({ w: 640, h: 280, x: { dom: [0, 1], etichetta: 'correlazione nel ricampionamento', tacche: [0, 0.2, 0.4, 0.6, 0.8, 1], fmt: (v) => num(v, 1) }, y: { dom: [0, 0.16], etichetta: 'frequenza', tacche: [0, 0.04, 0.08, 0.12, 0.16], fmt: (v) => `${num(v * 100)}%` }, titolo: 'Distribuzione delle correlazioni ricampionate' });
    const barre = s('g'), linee = s('g'), vera = s('path', { fill: 'none', stroke: 'var(--w-fg)', 'stroke-width': 2, 'stroke-dasharray': '5 4' });
    gi.g.append(barre, vera, linee);

    const let_ = M.letture([
      { id: 'r', etichetta: 'correlazione delle 15 facoltà' },
      { id: 'rs', etichetta: 'correlazione nell’ultimo ricampionamento' },
      { id: 'b', etichetta: 'ricampionamenti' },
      { id: 'es', etichetta: 'errore standard bootstrap (formula: 0,115)' },
      { id: 'ic', etichetta: 'intervallo percentile 95%' },
    ]);
    const esito = h('p', { class: 'la-esito', 'aria-live': 'polite' });

    function disegnaPunti(molt) {
      punti.replaceChildren();
      LSAT.forEach((x, i) => {
        const k = molt ? molt[i] : 1;
        const raggio = k ? 4 + 3 * Math.sqrt(k) : 5;
        punti.append(s('circle', { cx: gd.X(x), cy: gd.Y(GPA[i]), r: raggio, fill: k ? 'var(--w-acc)' : 'none', 'fill-opacity': k ? 0.85 : 0, stroke: k ? 'var(--w-acc)' : 'var(--w-fg2)', 'stroke-width': 1.5 }));
        if (molt && k > 1) punti.append(s('text', { class: 'w-txt', x: gd.X(x) + raggio + 3, y: gd.Y(GPA[i]) + 4, text: `×${k}` }));
      });
      gd.svg.setAttribute('aria-label', molt ? `Ricampionamento: ${molt.filter((k) => k === 0).length} facoltà su 15 non estratte, altre estratte più volte.` : 'Le 15 facoltà: il punteggio LSAT cresce insieme al voto di laurea, correlazione 0,78.');
    }
    function ricampiona() {
      const molt = new Array(n).fill(0), x = [], y = [];
      for (let i = 0; i < n; i++) { const k = Math.floor(stato.r() * n); molt[k]++; x.push(LSAT[k]); y.push(GPA[k]); }
      const r = M.stat.correlazione(x, y);
      stato.rs.push(r);
      stato.ultimo = { molt, r };
    }
    function veri() {
      // la distribuzione vera di r per campioni di 15 dalle 82 facoltà, sempre con lo stesso seme
      if (stato.veri) return stato.veri;
      const rr = M.rng(82), c = new Array(CLASSI).fill(0), B = 4000;
      const idx = L82.map((_, i) => i);
      for (let b = 0; b < B; b++) {
        const sc = M.stat.mescola(rr, idx).slice(0, n);
        const r = M.stat.correlazione(sc.map((i) => L82[i]), sc.map((i) => G82[i]));
        c[Math.min(CLASSI - 1, Math.max(0, Math.floor(r * CLASSI)))]++;
      }
      stato.veri = c.map((k) => k / B);
      return stato.veri;
    }
    function aggiorna() {
      const B = stato.rs.length;
      barre.replaceChildren(); linee.replaceChildren();
      const lb = gi.X(1 / CLASSI) - gi.X(0);
      if (B) {
        const c = new Array(CLASSI).fill(0);
        for (const r of stato.rs) c[Math.min(CLASSI - 1, Math.max(0, Math.floor(r * CLASSI)))]++;
        c.forEach((k, i) => {
          if (!k) return;
          const y = gi.Y(Math.min(0.16, k / B));
          barre.append(s('rect', { x: gi.X(i / CLASSI) + 0.5, y, width: lb - 1, height: gi.h - gi.m.b - y, fill: 'var(--w-acc)', opacity: 0.8 }));
        });
      }
      // la r osservata e i due intervalli
      const tratto = (x, col, et, alto) => {
        linee.append(s('line', { x1: gi.X(x), x2: gi.X(x), y1: gi.m.t, y2: gi.h - gi.m.b, stroke: col, 'stroke-width': 2 }));
        if (et) linee.append(s('text', { class: 'w-txt', x: gi.X(x) - 4, y: gi.m.t + alto, 'text-anchor': 'end', text: et }));
      };
      tratto(R, 'var(--w-fg)', 'r = 0,776', 12);
      const fascia = (a, b, y, col, et) => {
        linee.append(s('line', { x1: gi.X(a), x2: gi.X(b), y1: y, y2: y, stroke: col, 'stroke-width': 4 }));
        linee.append(s('text', { class: 'w-txt', x: gi.X(a) - 6, y: y + 4, 'text-anchor': 'end', text: et }));
      };
      fascia(IC_N[0], IC_N[1], gi.m.t + 40, 'var(--w-fg2)', 'formula');
      let ic = null;
      if (B >= 100) {
        ic = [M.stat.quantile(stato.rs, 0.025), M.stat.quantile(stato.rs, 0.975)];
        fascia(ic[0], Math.min(ic[1], 1), gi.m.t + 58, 'var(--w-acc)', 'bootstrap');
      }
      if (stato.vera) {
        const v = veri();
        vera.setAttribute('d', v.map((f, i) => `${i ? 'L' : 'M'}${gi.X(i / CLASSI).toFixed(1)} ${gi.Y(Math.min(f, 0.16)).toFixed(1)}H${gi.X((i + 1) / CLASSI).toFixed(1)}`).join(''));
      } else vera.setAttribute('d', '');
      const es = B > 1 ? M.stat.devst(stato.rs) : null;
      let_.imposta('r', num(R, 3));
      let_.imposta('rs', stato.ultimo ? num(stato.ultimo.r, 3) : '–');
      let_.imposta('b', num(B));
      let_.imposta('es', es ? num(es, 3) : '–');
      let_.imposta('ic', ic ? `${num(ic[0], 2)} – ${num(ic[1], 2)}` : '–');
      gi.svg.setAttribute('aria-label', B ? `${B} correlazioni ricampionate. Errore standard ${num(es || 0, 3)}.${ic ? ` Intervallo percentile da ${num(ic[0], 2)} a ${num(ic[1], 2)}; la formula normale dà da ${num(IC_N[0], 2)} a ${num(IC_N[1], 2)}.` : ''}` : 'Nessun ricampionamento ancora.');
      if (!B) esito.innerHTML = `La correlazione tra i due punteggi è <b>${num(R, 2)}</b>. Quanto ci si può fidare, con 15 facoltà? Premi «Un ricampionamento»: alcune facoltà verranno estratte più volte, altre mai.`;
      else if (B < 100) esito.innerHTML = `Ricampionamento n. ${B}: r = <b>${num(stato.ultimo.r, 3)}</b>. ${stato.ultimo.molt.filter((k) => k === 0).length} facoltà su 15 non sono state estratte. Servono qualche centinaio di ricampionamenti per vedere la forma della distribuzione.`;
      else esito.innerHTML = `Su ${num(B)} ricampionamenti l’errore standard è <b>${num(es, 3)}</b>, contro 0,115 della formula, e l’intervallo va da ${num(ic[0], 2)} a ${num(ic[1], 2)}. La distribuzione è asimmetrica: lunga verso il basso, schiacciata contro 1. ${stato.vera ? `Il tratteggio è la verità, campioni di 15 tratti dalle 82 facoltà (dove r = ${num(R82, 3)}): il bootstrap ne coglie la forma senza averla mai vista.` : 'Attiva «la verità» per confrontarla con i campioni veri.'}`;
    }
    function ricomincia() { stato.r = M.rng(stato.seme); stato.rs = []; stato.ultimo = null; disegnaPunti(null); aggiorna(); }
    const mostraVera = M.scelta({ etichetta: 'La verità, dalle 82 facoltà', valore: 'no', opzioni: [{ v: 'no', t: 'nascosta' }, { v: 'si', t: 'mostrata' }], su: (v) => { stato.vera = v === 'si'; aggiorna(); } });

    el.append(
      M.due(
        h('div', {},
          M.palco(gd.svg, gi.svg),
          h('p', { class: 'w-dida', html: 'In alto: le facoltà estratte nell’ultimo ricampionamento sono piene, più grandi se estratte più volte; quelle vuote sono rimaste fuori. In basso: le correlazioni di tutti i ricampionamenti e i due intervalli al 95%, della formula classica e del bootstrap.' })),
        M.pannello(
          h('div', { class: 'la-fila' },
            M.bottone('Un ricampionamento', () => { ricampiona(); disegnaPunti(stato.ultimo.molt); aggiorna(); }, { pieno: true }),
            M.bottone('Mille', () => { for (let i = 0; i < 1000; i++) ricampiona(); disegnaPunti(stato.ultimo.molt); aggiorna(); })),
          M.bottone('Nuova estrazione', () => { stato.seme++; ricomincia(); }),
          mostraVera.el, let_.el, esito)),
      M.nota('Dati reali: Efron e Tibshirani (1993), tabelle 3.1 e 3.2. Simulazione: ogni ricampionamento estrae 15 facoltà con reinserimento dalle 15 osservate; la verità tratteggiata viene da 4.000 campioni di 15 facoltà estratti senza reinserimento dalle 82. La formula classica usa la trasformazione z di Fisher.')
    );
    ricomincia();
  });
})();
