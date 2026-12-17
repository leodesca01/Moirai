// @richiede codice
/* Sala V. La tabella, viva: dal DNA all'mRNA alla proteina, in tre fasi di lettura.
   Si può inserire, togliere o cambiare una base e vedere che cosa succede alla proteina:
   è la logica dell'esperimento di Crick, Barnett, Brenner e Watts-Tobin (Nature, 1961).
   Tutto è calcolato dal browser con il codice genetico standard.
   La sequenza della beta-globina è l'inizio del gene umano HBB (NCBI RefSeq NM_000518.5, primi 20 codoni). */
(function () {
  'use strict';
  const M = window.Moire;
  const { h, num } = M;

  const HBB = 'ATGGTGCATCTGACTCCTGAGGAGAAGTCTGCCGTTACTGCCCTGTGGGGCAAGGTGAAC';
  const PREDEFINITI = {
    globina: { t: 'β-globina', dna: HBB },
    falce: { t: 'β-globina falciforme', dna: HBB, mod: [{ tipo: 'x', pos: 20, base: 'T' }] },
    poliu: { t: 'poli-U', dna: 'TTT'.repeat(12) },
    uc: { t: 'UC ripetuto', dna: 'TC'.repeat(18) },
    aag: { t: 'AAG ripetuto', dna: 'AAG'.repeat(12) },
    moire: { t: 'Moire', dna: 'ATGTAGATCCGTGAATAA', pyl: true }, // le stesse terne scritte all'ingresso: AUG UAG AUC CGU GAA, più uno stop
  };
  const MAX = 240;

  M.stile('05-traduttore', `
.tr-tit{font:600 11.5px/1.3 var(--mono);letter-spacing:.08em;text-transform:uppercase;color:var(--w-fg2);padding:12px 14px 0;margin:0}
.tr-riga{display:flex;flex-wrap:wrap;gap:6px 3px;padding:8px 12px 12px;min-height:58px}
.tr-c{display:inline-flex;flex-direction:column;align-items:center;padding:3px 3px 4px;border-radius:6px;border:1px solid transparent;min-width:36px}
.tr-b{font:600 14px/1.25 var(--mono);letter-spacing:.07em;white-space:nowrap}
.tr-b i{font-style:normal;border-bottom:2px solid transparent}
.tr-b i.tr-sel{border-bottom-color:var(--w-fg);background:color-mix(in srgb,var(--w-fg) 16%,transparent)}
.tr-a{font:500 11px/1.35 var(--mono);color:var(--w-fg2)}
.tr-c.tr-stop{border-color:var(--w-fg2)}
.tr-c.tr-stop .tr-a{color:var(--w-fg);font-weight:700}
.tr-c.tr-div{border-color:var(--w-acc)}
.tr-c.tr-div .tr-a{color:var(--w-acc);font-weight:700}
.tr-c.tr-dopo{opacity:.36}
.tr-c.tr-resto .tr-a{opacity:.6}
.tr-prot{padding:0 14px 12px;margin:0;font:500 13.5px/1.5 var(--mono);color:var(--w-fg2);word-break:break-all}
.tr-prot b{color:var(--w-fg);letter-spacing:.08em;font-weight:600}
.tr-tab{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:1px;background:var(--w-riga);border-top:1px solid var(--w-riga)}
.tr-cel{background:var(--w-bg);padding:6px 4px 6px 6px;font:500 11px/1.55 var(--mono);color:var(--w-fg2)}
.tr-cel span{display:block;white-space:nowrap;border-radius:3px;padding:0 3px}
.tr-cel span.on{background:var(--w-acc);color:var(--w-bg);font-weight:700}
.tr-esito{font-size:16px;line-height:1.45;margin:0}
.tr-esito b{color:var(--w-acc)}
.tr-azioni{display:flex;flex-wrap:wrap;gap:6px}
@media(max-width:440px){.tr-c{min-width:33px}.tr-b{font-size:13px;letter-spacing:.04em}.tr-cel{font-size:10px;padding-left:3px}}
`);

  M.widget('05-traduttore', (el) => {
    const C = M.codice;
    const stato = { chiave: 'globina', dna: HBB, mod: [], fase: 0, pyl: false, pos: 20, base: 'T' };

    // applica le modifiche in ordine; pos è contata da 1 sulla sequenza del momento
    function modificata() {
      let x = stato.dna;
      for (const m of stato.mod) {
        const p = Math.max(1, Math.min(m.pos, x.length + (m.tipo === '+' ? 1 : 0)));
        if (m.tipo === '+') x = x.slice(0, p - 1) + m.base + x.slice(p - 1);
        else if (m.tipo === '-') x = x.slice(0, p - 1) + x.slice(p);
        else x = x.slice(0, p - 1) + m.base + x.slice(p);
      }
      return x.slice(0, MAX + 12);
    }

    const rigaO = h('div', { class: 'tr-riga', role: 'group', 'aria-label': 'Sequenza originale divisa in codoni' });
    const titM = h('p', { class: 'tr-tit', text: 'Dopo le modifiche' });
    const rigaM = h('div', { class: 'tr-riga', role: 'group', 'aria-label': 'Sequenza modificata divisa in codoni' });
    const prot = h('p', { class: 'tr-prot', 'aria-live': 'polite' });
    const tab = h('div', { class: 'tr-tab', role: 'img', 'aria-label': 'Tabella dei 64 codoni: sono evidenziati quelli letti in questo momento' });
    const celle = {};
    for (let i = 0; i < 16; i++) {
      const cel = h('div', { class: 'tr-cel' });
      for (let k = 0; k < 4; k++) {
        const cod = C.CODONI[i * 4 + k];
        const aa = C.TABELLA[cod];
        celle[cod] = h('span', { text: `${cod} ${C.NOMI[aa][0]}` });
        cel.append(celle[cod]);
      }
      tab.append(cel);
    }

    function fiches(seq, fase, confronto, selezione) {
      const r = C.trascrivi(seq);
      const out = [];
      const lett = (i) => h('i', { class: 'n' + r[i] + (selezione === i + 1 ? ' tr-sel' : ''), text: r[i] });
      if (fase) out.push(h('span', { class: 'tr-c tr-resto' }, h('span', { class: 'tr-b' }, [...Array(fase).keys()].map(lett)), h('span', { class: 'tr-a', text: '·' })));
      const cod = C.traduci(r, fase, { pirrolisina: stato.pyl });
      let finito = false, diversi = 0, prima = 0;
      cod.forEach((c, k) => {
        const div = confronto && confronto[k] && confronto[k].aa !== c.aa;
        const fuori = confronto && !confronto[k];
        if (!finito && (div || fuori)) diversi++;
        const cl = 'tr-c' + (c.aa === '*' ? ' tr-stop' : '') + ((div || fuori) && !finito ? ' tr-div' : '') + (finito ? ' tr-dopo' : '');
        out.push(h('span', { class: cl, title: `${c.codone}: ${C.NOMI[c.aa][1]}` }, h('span', { class: 'tr-b' }, [0, 1, 2].map((j) => lett(c.inizio + j))), h('span', { class: 'tr-a', text: C.NOMI[c.aa][0] })));
        if (!finito && c.aa !== '*') prima++;
        if (c.aa === '*') finito = true;
      });
      const resto = (r.length - fase) % 3;
      if (resto > 0 && r.length > fase) out.push(h('span', { class: 'tr-c tr-resto' + (finito ? ' tr-dopo' : '') }, h('span', { class: 'tr-b' }, [...Array(resto).keys()].map((j) => lett(r.length - resto + j))), h('span', { class: 'tr-a', text: '·' })));
      return { nodi: out, cod, stop: finito, prima, diversi };
    }

    const let_ = M.letture([
      { id: 'n', etichetta: 'amminoacidi prima dello stop' },
      { id: 'd', etichetta: 'cambiati dalle modifiche' },
      { id: 'f', etichetta: 'cornice di lettura' },
    ]);
    const etN = let_.el.querySelector('.w-lettura span');
    const esito = h('p', { class: 'tr-esito', 'aria-live': 'polite' });

    const ingresso = M.campo({
      etichetta: 'DNA, filamento codificante, da 5′ a 3′',
      valore: stato.dna,
      righe: 3,
      su: (v) => { stato.dna = C.inDna(v).slice(0, MAX); stato.mod = []; stato.chiave = 'tuo'; pre.valore = 'tuo'; aggiorna(); },
      attributi: { 'aria-describedby': 'tr-aiuto', autocapitalize: 'characters' },
    });
    const pre = M.scelta({
      etichetta: 'Sequenze pronte',
      valore: 'globina',
      opzioni: Object.entries(PREDEFINITI).map(([v, p]) => ({ v, t: p.t })),
      su: (v) => {
        const p = PREDEFINITI[v];
        Object.assign(stato, { chiave: v, dna: p.dna, mod: (p.mod || []).map((m) => ({ ...m })), fase: 0, pyl: !!p.pyl });
        ingresso.valore = p.dna; fase.valore = 0; uag.valore = stato.pyl ? 'pyl' : 'stop';
        aggiorna();
      },
    });
    const fase = M.scelta({ etichetta: 'Fase di lettura: si comincia dalla base', valore: 0, opzioni: [{ v: 0, t: '1' }, { v: 1, t: '2' }, { v: 2, t: '3' }], su: (v) => { stato.fase = v; aggiorna(); } });
    const uag = M.scelta({ etichetta: 'Il codone UAG si legge', valore: 'stop', opzioni: [{ v: 'stop', t: 'stop' }, { v: 'pyl', t: 'pirrolisina' }], su: (v) => { stato.pyl = v === 'pyl'; aggiorna(); } });
    const pos = M.cursore({ etichetta: 'Posizione della base', min: 1, max: HBB.length, passo: 1, valore: stato.pos, su: (v) => { stato.pos = v; aggiorna(); } });
    const base = M.scelta({ etichetta: 'Base da mettere', valore: 'T', opzioni: ['A', 'C', 'G', 'T'].map((b) => ({ v: b, t: b })), su: (v) => { stato.base = v; } });
    const fai = (tipo) => () => {
      if (!modificata().length && tipo !== '+') return;
      if (stato.mod.length >= 9) stato.mod.shift();
      stato.mod.push({ tipo, pos: stato.pos, base: stato.base });
      aggiorna();
    };
    const azioni = h('div', { class: 'tr-azioni' },
      M.bottone('+ Inserisci', fai('+')),
      M.bottone('− Togli', fai('-')),
      M.bottone('Sostituisci', fai('x')),
      M.bottone('Annulla le modifiche', () => { stato.mod = []; aggiorna(); }));

    function racconto(o, m, netto, inDel, sost) {
      const k = stato.chiave;
      if (!stato.dna.length) return 'Scrivi o incolla una sequenza di DNA: bastano le lettere A, C, G e T.';
      if (!stato.mod.length) {
        if (k === 'poliu') return 'Un RNA di sole U contiene un solo codone, UUU, in qualunque fase lo si legga: ne esce una catena di sola fenilalanina. È ciò che trovarono Nirenberg e Matthaei nel maggio 1961.';
        if (k === 'uc') return 'Due lettere alternate danno due codoni alternati, UCU e CUC: serina e leucina, una sì e una no, in ogni fase. Con polimeri come questo Khorana dimostrò che le parole sono di tre lettere e non si sovrappongono.';
        if (k === 'aag') return 'Tre lettere ripetute danno un codone solo per fase: <b>cambia la fase</b> e la catena passa da tutta lisina a tutta arginina a tutto acido glutammico. In provetta, dove la lettura parte a caso, Khorana ottenne tutte e tre.';
        if (k === 'moire') return stato.pyl
          ? 'Con UAG riletto come pirrolisina la catena è Met–Pyl–Ile–Arg–Glu. Nelle sigle a una lettera: <b>M-O-I-R-E</b>. La O è il ventiduesimo amminoacido, che alcuni archei inseriscono dove tutti gli altri leggono uno stop.'
          : 'Letto con il codice standard il messaggio si ferma subito: dopo la metionina c’è UAG, uno stop. Prova a rileggerlo come pirrolisina.';
        if (stato.fase) return `Nella fase ${stato.fase + 1} le stesse basi formano altri codoni e la proteina è un’altra${o.stop ? `: qui si ferma dopo ${o.prima} amminoacidi` : ''}. Il messaggio non contiene virgole: tutto dipende da dove si comincia.`;
        if (k === 'globina') return 'L’inizio della catena beta dell’emoglobina umana. Scegli una posizione e prova a <b>inserire una base</b>: poi inseriscine altre due poco più avanti.';
        return o.stop ? `La lettura si ferma al primo codone di stop, dopo ${o.prima} amminoacidi.` : `Si leggono ${o.cod.length} codoni senza incontrare uno stop.`;
      }
      if (!inDel) {
        if (k === 'falce' && stato.mod.length === 1) return 'Una sola base cambiata, da A a T: il codone GAG diventa GUG e un acido glutammico diventa <b>valina</b>. Tutto il resto della catena è identico. È la mutazione dell’anemia falciforme.';
        return m.diversi === 0
          ? 'La base è cambiata ma l’amminoacido no: più codoni indicano lo stesso amminoacido. È la degenerazione del codice.'
          : `Una sostituzione cambia un codone solo: ${m.diversi === 1 ? 'un amminoacido diverso' : m.diversi + ' amminoacidi diversi'}, e il resto della catena non se ne accorge.`;
      }
      if (netto !== 0) return `La cornice di lettura è scivolata di ${netto === 1 ? 'una base' : 'due basi'}: dal punto della modifica <b>ogni codone è un altro</b>${m.stop ? `, e dopo ${m.prima} amminoacidi compare uno stop` : ''}. Una proteina così di solito non funziona.`;
      return 'Le basi aggiunte e tolte si compensano a tre a tre: <b>la lettura torna in fase</b> e cambia solo il tratto in mezzo. Nel 1961 tre mutazioni dello stesso segno restituirono al fago un gene funzionante: le parole del codice sono di tre lettere.';
    }

    function aggiorna() {
      const mut = modificata();
      const haMod = stato.mod.length > 0;
      const lung = Math.max(1, (haMod ? mut : stato.dna).length);
      pos.input.max = lung;
      if (stato.pos > lung) { stato.pos = lung; pos.valore = lung; }
      const o = fiches(stato.dna, stato.fase, null, haMod ? null : stato.pos);
      rigaO.replaceChildren(...o.nodi);
      let m = o;
      if (haMod) { m = fiches(mut, stato.fase, o.cod, stato.pos); rigaM.replaceChildren(...m.nodi); }
      titM.hidden = rigaM.hidden = !haMod;
      // la tabella: accesi i codoni letti prima dello stop
      const letti = new Set();
      for (const c of m.cod) { letti.add(c.codone); if (c.aa === '*') break; }
      for (const [cod, nodo] of Object.entries(celle)) {
        nodo.classList.toggle('on', letti.has(cod));
        const aa = cod === 'UAG' && stato.pyl ? 'O' : C.TABELLA[cod];
        nodo.textContent = `${cod} ${C.NOMI[aa][0]}`;
      }
      const lettere = [];
      for (const c of m.cod) { if (c.aa === '*') break; lettere.push(c.aa); }
      prot.replaceChildren('Proteina, una lettera per amminoacido: ', h('b', { text: lettere.join('') || '–' }));
      const ins = stato.mod.filter((x) => x.tipo === '+').length, tol = stato.mod.filter((x) => x.tipo === '-').length;
      const netto = (((ins - tol) % 3) + 3) % 3;
      let_.imposta('n', num(m.prima));
      etN.textContent = m.stop ? 'amminoacidi prima dello stop' : 'amminoacidi, nessuno stop';
      let_.imposta('d', haMod ? num(m.diversi) : '–');
      let_.imposta('f', !(ins + tol) ? 'intatta' : netto === 0 ? 'tornata in fase' : `scivolata di ${netto}`);
      esito.innerHTML = racconto(o, m, netto, ins + tol, stato.mod.length - ins - tol);
    }

    el.append(
      M.due(
        h('div', {},
          M.palco(h('p', { class: 'tr-tit', text: 'mRNA e proteina' }), rigaO, titM, rigaM, prot, tab),
          h('p', { class: 'w-dida', id: 'tr-aiuto', html: 'Sopra ogni terna di basi l’amminoacido che le corrisponde. La base sottolineata è quella scelta con il cursore. Nella tabella sono accesi i codoni letti fino al primo stop.' })),
        M.pannello(pre.el, ingresso.el, fase.el, pos.el, base.el, azioni, uag.el, let_.el, esito)
      )
    );
    aggiorna();
  });
})();
