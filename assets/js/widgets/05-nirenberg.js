/* Sala V. La provetta di Nirenberg: i controlli dell'esperimento del poli-U.
   Dati storici, non simulati. Fonte: Nirenberg M.W., Matthaei J.H. (1961), «The dependence of cell-free
   protein synthesis in E. coli upon naturally occurring or synthetic polyribonucleotides»,
   Proc. Natl. Acad. Sci. USA 47: 1588–1602, doi:10.1073/pnas.47.10.1588.
   Tabella 6 (quale RNA), tabella 7 (che cosa serve), tabella 8 (quale amminoacido).
   Unità: colpi al minuto per milligrammo di proteina, come nell'articolo. I valori sono trascritti dalle
   tabelle senza alcuna correzione; le tre tabelle sono esperimenti distinti e non vanno confrontate tra loro. */
(function () {
  'use strict';
  const M = window.Moire;
  const { h, num } = M;

  const DOMANDE = {
    rna: {
      t: 'Quale RNA?',
      tit: 'Tabella 6 · fenilalanina marcata, 60 minuti',
      sotto: 'A tutte le provette lo stesso estratto di batteri e la stessa fenilalanina radioattiva. Cambia solo l’RNA aggiunto.',
      righe: [
        { t: 'Nessun RNA aggiunto', v: 44, n: 'È il fondo: quello che il contatore segna quando l’estratto non ha nessun messaggio da leggere. Ogni altra provetta va confrontata con questa.' },
        { t: 'Poli-U, 10 µg', v: 39800, n: '<b>Novecento volte il fondo.</b> La fenilalanina entra in una catena solo se nella provetta c’è un RNA fatto di sole U.' },
        { t: 'Poli-A, 10 µg', v: 50, n: 'Un RNA di sole A non fa incorporare fenilalanina: il conteggio resta al livello del fondo. Non basta un RNA qualsiasi.' },
        { t: 'Poli-C, 10 µg', v: 38, n: 'Nemmeno un RNA di sole C. In una nota aggiunta in bozza gli autori segnalano che il poli-C fa incorporare un altro amminoacido, la prolina.' },
        { t: 'Poli-I, 10 µg', v: 57, n: 'L’inosina è una base che somiglia alla guanina. Nessun effetto sulla fenilalanina.' },
        { t: 'Poli-AU misto (2 a 1), 10 µg', v: 53, n: 'Nemmeno un RNA in cui A e U sono mescolate a caso, due A per ogni U, fa incorporare fenilalanina.' },
        { t: 'Poli-U 10 µg + poli-A 20 µg', v: 60, n: '<b>Il controllo più fine.</b> Il poli-A si appaia al poli-U e forma un’elica a più filamenti: il segnale sparisce. Il messaggio viene letto solo a filamento singolo.' },
        { t: 'UTP, la base U non in catena', v: 72, c: 75, n: 'In un secondo esperimento, con un fondo di 75, i nucleotidi sciolti non fanno nulla: 81 con UMP, 77 con UDP, 72 con UTP. Conta la catena, non la base.' },
        { t: 'Proteine eliminate al tempo zero', v: 17, n: 'La provetta bianca: le proteine vengono fatte precipitare prima che la reazione cominci. Misura la radioattività che resta attaccata per caso.' },
      ],
      fondo: 44,
    },
    serve: {
      t: 'Che cosa serve?',
      tit: 'Tabella 7 · poli-U in tutte, salvo dove indicato',
      sotto: 'Si parte dalla provetta completa e si toglie, o si aggiunge, un ingrediente per volta.',
      righe: [
        { t: 'Provetta completa', v: 29500, n: 'Estratto, energia, fenilalanina radioattiva e 10 microgrammi di poli-U. È il riferimento di questa serie.' },
        { t: 'Senza poli-U', v: 70, n: 'Senza messaggio non si fabbrica nulla: resta il fondo.' },
        { t: 'Senza ribosomi', v: 52, n: 'Senza ribosomi il poli-U non serve: sono loro a leggerlo.' },
        { t: 'Senza la parte solubile dell’estratto', v: 106, n: 'Nel liquido che resta dopo aver tolto i ribosomi ci sono gli RNA transfer e gli enzimi che li caricano. Senza, niente catena.' },
        { t: 'Senza ATP e il sistema che lo rigenera', v: 83, n: 'Fabbricare una proteina costa energia. Senza ATP la reazione non parte.' },
        { t: 'Con RNasi, 6 µg', v: 120, n: '<b>L’enzima che distrugge l’RNA spegne tutto.</b> Il messaggio è un RNA.' },
        { t: 'Con DNasi, 6 µg', v: 27600, n: 'L’enzima che distrugge il DNA non cambia quasi nulla. Per leggere il poli-U il DNA non serve.' },
        { t: 'Con puromicina', v: 7100, n: 'Un antibiotico che interrompe le catene in crescita riduce il conteggio a un quarto: quello che si misura è vera sintesi di proteine.' },
        { t: 'Con cloramfenicolo', v: 12550, n: 'Un altro antibiotico che blocca la sintesi delle proteine nei batteri: il conteggio si dimezza e oltre.' },
        { t: 'Senza gli altri amminoacidi', v: 31700, n: '<b>Togliere gli altri amminoacidi non cambia nulla.</b> La catena che si forma contiene soltanto fenilalanina.' },
        { t: 'Proteine eliminate al tempo zero', v: 30, n: 'La provetta bianca di questa serie.' },
      ],
      completa: 29500,
    },
    aa: {
      t: 'Quale amminoacido?',
      tit: 'Tabella 8 · senza e con poli-U, 30 minuti',
      sotto: 'Stesso estratto, amminoacidi radioattivi diversi. Per ognuno due provette: barra sottile senza poli-U, barra piena con 10 microgrammi di poli-U.',
      righe: [
        { t: 'Fenilalanina', v0: 68, v: 38300, n: '<b>Da 68 a 38.300.</b> Il poli-U è un messaggio per la fenilalanina.' },
        { t: 'Glicina, alanina, serina, acido aspartico, acido glutammico', v0: 20, v: 33, n: 'Cinque amminoacidi marcati insieme: nessuno risponde al poli-U.' },
        { t: 'Altri undici amminoacidi, in miscela', v0: 276, v: 899, n: 'Leucina, isoleucina, treonina, metionina, arginina, istidina, lisina, tirosina, triptofano, prolina e valina, marcati insieme. Il conteggio sale di tre volte, contro le oltre cinquecento della fenilalanina: gli autori parlano di un effetto piccolo.' },
        { t: 'Cisteina, marcata con zolfo 35', v0: 95, v: 113, n: 'Nessun effetto apprezzabile. Sulle venti parole possibili, il poli-U ne pronuncia una.' },
      ],
    },
  };

  M.stile('05-nirenberg', `
.nb-scena{padding:14px 14px 12px}
.nb-tit{font:600 11.5px/1.3 var(--mono);letter-spacing:.08em;text-transform:uppercase;color:var(--w-fg2);margin:0 0 4px}
.nb-sotto{font:500 12px/1.5 var(--mono);color:var(--w-fg2);margin:0 0 12px}
.nb-righe{display:grid;gap:4px}
.nb-r{display:grid;grid-template-columns:minmax(0,1fr) 64px;gap:2px 10px;align-items:center;width:100%;text-align:left;background:transparent;border:1px solid transparent;border-radius:8px;padding:6px 8px;color:var(--w-fg);font:inherit}
.nb-r:hover{border-color:var(--w-riga)}
.nb-r[aria-pressed=true]{border-color:var(--w-fg);background:color-mix(in srgb,var(--w-fg) 6%,transparent)}
.nb-n{grid-column:1 / -1;font:500 12.5px/1.3 var(--mono);letter-spacing:.01em;color:var(--w-fg)}
.nb-b{display:block;height:12px;border-radius:3px;background:var(--w-riga);position:relative;overflow:hidden}
.nb-b i{position:absolute;left:0;top:0;bottom:0;border-radius:3px;background:var(--w-acc);min-width:2px}
.nb-b.nb-0{height:6px}
.nb-b.nb-0 i{background:var(--w-fg2)}
.nb-v{font:500 12.5px/1 var(--mono);font-variant-numeric:tabular-nums;text-align:right;color:var(--w-fg)}
.nb-v.nb-v0{color:var(--w-fg2)}
.nb-asse{display:flex;justify-content:space-between;font:500 10.5px/1 var(--mono);color:var(--w-fg2);padding:8px 82px 0 8px}
.nb-esito{font-size:16px;line-height:1.45;margin:0}
.nb-esito b{color:var(--w-acc)}
@media(max-width:440px){.nb-r{grid-template-columns:minmax(0,1fr) 56px;padding:6px 4px}.nb-n{font-size:12px}.nb-asse{padding-right:70px}}
`);

  M.widget('05-nirenberg', (el) => {
    const stato = { dom: 'rna', sel: 1, scala: 'lin' };
    const scena = h('div', { class: 'nb-scena' });
    const let_ = M.letture([{ id: 'a', etichetta: 'colpi al minuto per mg' }, { id: 'b', etichetta: '' }, { id: 'c', etichetta: '' }]);
    const etichette = [...let_.el.querySelectorAll('span')];
    const leggi = (i, etichetta, valore) => { etichette[i].textContent = etichetta; let_.imposta('abc'[i], valore); };
    const esito = h('p', { class: 'nb-esito', 'aria-live': 'polite' });

    const volte = (x) => (x >= 10 ? num(Math.round(x)) : num(x, 1)) + ' ×';

    function disegna() {
      const d = DOMANDE[stato.dom];
      const log = stato.scala === 'log';
      const tutti = d.righe.flatMap((r) => (r.v0 != null ? [r.v0, r.v] : [r.v]));
      const max = log ? 100000 : Math.max(...tutti);
      const larg = (v) => (log ? (Math.log10(Math.max(v, 1)) / 5) * 100 : (v / max) * 100).toFixed(2) + '%';
      const righe = h('div', { class: 'nb-righe', role: 'group', 'aria-label': `${d.t} Provette dell’esperimento: tocca una riga per leggerla` });
      d.righe.forEach((r, i) => {
        const b = h('button', { type: 'button', class: 'nb-r', 'aria-pressed': String(i === stato.sel), on: { click: () => { stato.sel = i; disegna(); } } },
          h('span', { class: 'nb-n', text: r.t }));
        if (r.v0 != null) b.append(
          h('span', { class: 'nb-b nb-0' }, h('i', { style: { width: larg(r.v0) } })), h('span', { class: 'nb-v nb-v0', text: num(r.v0) }));
        b.append(h('span', { class: 'nb-b' }, h('i', { style: { width: larg(r.v) } })), h('span', { class: 'nb-v', text: num(r.v) }));
        b.setAttribute('aria-label', r.v0 != null ? `${r.t}: ${num(r.v0)} colpi al minuto senza poli-U, ${num(r.v)} con il poli-U` : `${r.t}: ${num(r.v)} colpi al minuto`);
        righe.append(b);
      });
      const asse = h('div', { class: 'nb-asse', 'aria-hidden': 'true' }, (log ? ['1', '10', '100', '1.000', '10.000', '100.000'] : ['0', num(Math.round(max / 2)), num(max)]).map((t) => h('span', { text: t })));
      scena.replaceChildren(h('p', { class: 'nb-tit', text: d.tit }), h('p', { class: 'nb-sotto', text: d.sotto }), righe, asse);

      const r = d.righe[stato.sel];
      leggi(0, 'colpi al minuto per mg', num(r.v));
      if (stato.dom === 'rna') {
        const c = r.c || d.fondo;
        leggi(1, 'rispetto al fondo', volte(r.v / c));
        leggi(2, 'il fondo, senza RNA', num(c));
      } else if (stato.dom === 'serve') {
        leggi(1, 'della provetta completa', num((r.v / d.completa) * 100, r.v / d.completa < 0.1 ? 1 : 0) + '%');
        leggi(2, 'la provetta completa', num(d.completa));
      } else {
        leggi(1, 'aumento con il poli-U', volte(r.v / r.v0));
        leggi(2, 'senza poli-U', num(r.v0));
      }
      esito.innerHTML = r.n + (stato.scala === 'lin' && r.v < 0.01 * max ? ' <span class="w-dida">Su questa scala la barra non si vede: prova quella logaritmica.</span>' : '');
    }

    const domanda = M.scelta({
      etichetta: 'La domanda',
      valore: 'rna',
      opzioni: Object.entries(DOMANDE).map(([v, d]) => ({ v, t: d.t })),
      su: (v) => { stato.dom = v; stato.sel = v === 'rna' ? 1 : 0; disegna(); },
    });
    const scala = M.scelta({
      etichetta: 'Scala delle barre',
      valore: 'lin',
      opzioni: [{ v: 'lin', t: 'lineare' }, { v: 'log', t: 'logaritmica' }],
      su: (v) => { stato.scala = v; disegna(); },
    });

    el.append(
      M.due(
        h('div', {},
          M.palco(scena),
          h('p', { class: 'w-dida', text: 'Barre e numeri: colpi al minuto per milligrammo di proteina, dalle tabelle 6, 7 e 8 di Nirenberg e Matthaei (1961). Ogni tabella è un esperimento a sé.' })),
        M.pannello(domanda.el, scala.el, let_.el, esito)
      )
    );
    disegna();
  });
})();
