/* Sala V. Quante lettere per parola? Tre conti fatti a tavolino tra il 1954 e il 1957, prima di ogni esperimento:
   1. quante parole si scrivono con quattro lettere (4^n contro 20 amminoacidi);
   2. che cosa comporta un codice sovrapposto (Gamow 1954) e perché i dati lo escludono (Brenner 1957);
   3. il codice senza virgole di Crick, Griffith e Orgel (1957): al massimo 20 parole.
   Tutto è calcolato dal browser. La «soluzione del 1957» è una delle soluzioni possibili: le parole XYZ con X<Y e Z≤Y
   (ordine alfabetico A<C<G<U); che siano 20 e senza conflitti lo verifica il programma, non lo si prende per buono. */
(function () {
  'use strict';
  const M = window.Moire;
  const { h, num } = M;
  const B = 'ACGU';
  const TUTTE = [];
  for (const a of B) for (const b of B) for (const c of B) TUTTE.push(a + b + c);
  const ruota = (w) => [w, w[1] + w[2] + w[0], w[2] + w[0] + w[1]];
  // le 20 classi di tre parole che si ottengono l'una dall'altra ruotando le lettere, più le 4 parole di una lettera sola
  const CLASSI = [];
  const viste = new Set();
  for (const w of TUTTE) {
    if (viste.has(w) || (w[0] === w[1] && w[1] === w[2])) continue;
    const c = ruota(w);
    c.forEach((x) => viste.add(x));
    CLASSI.push(c);
  }
  const SOLUZIONE = TUTTE.filter((w) => B.indexOf(w[0]) < B.indexOf(w[1]) && B.indexOf(w[2]) <= B.indexOf(w[1]));
  const FRASE = 'AUGGCACUUGAGCGU';

  M.stile('05-lettere', `
.ql-scena{padding:14px;min-height:300px}
.ql-tit{font:600 11.5px/1.3 var(--mono);letter-spacing:.08em;text-transform:uppercase;color:var(--w-fg2);margin:0 0 10px}
.ql-quadri{display:flex;flex-wrap:wrap;gap:3px;align-content:flex-start}
.ql-quadri i{display:block;border:1px solid var(--w-riga);border-radius:3px;font:600 11px/1 var(--mono);font-style:normal;color:var(--w-fg2);display:grid;place-items:center}
.ql-quadri i.on{background:var(--w-acc);border-color:var(--w-acc);color:var(--w-bg)}
.ql-quadri i.manca{border-style:dashed;border-color:var(--w-fg2)}
.ql-griglia{display:grid;grid-template-columns:repeat(15,minmax(0,1fr));gap:5px 2px;align-items:center}
.ql-griglia button{min-height:40px;border:1px solid var(--w-riga);border-radius:6px;background:transparent;font:600 15px/1 var(--mono);padding:0}
.ql-griglia button[aria-pressed=true]{border-color:var(--w-fg);box-shadow:inset 0 -3px 0 var(--w-fg)}
.ql-barra{height:16px;border-radius:4px;background:var(--w-riga);font:600 9.5px/16px var(--mono);text-align:center;color:var(--w-fg2);overflow:hidden;white-space:nowrap}
.ql-barra.on{background:var(--w-acc);color:var(--w-bg)}
.ql-classi{display:grid;grid-template-columns:repeat(auto-fill,minmax(132px,1fr));gap:6px 10px}
.ql-classe{display:grid;grid-template-columns:repeat(3,1fr);gap:3px}
.ql-classe button{min-height:34px;border:1px solid var(--w-riga);border-radius:6px;background:transparent;font:600 12.5px/1 var(--mono);letter-spacing:.04em;color:var(--w-fg2);padding:0}
.ql-classe button:hover{border-color:var(--w-fg)}
.ql-classe button[aria-pressed=true]{background:var(--w-acc);border-color:var(--w-acc);color:var(--w-bg)}
.ql-classe button.male{background:var(--nT);border-color:var(--nT);color:var(--w-bg)}
.ql-classe button:disabled{opacity:.4;border-style:dashed}
.ql-msg{font:600 14px/1.9 var(--mono);letter-spacing:.05em;margin:0 0 4px;display:grid;grid-template-columns:auto 1fr;gap:0 10px;align-items:baseline}
.ql-msg span.et{font:500 11px/1.9 var(--mono);color:var(--w-fg2);letter-spacing:.03em}
.ql-msg span.pa{display:inline-block;margin-right:.55em;color:var(--w-fg2)}
.ql-msg span.pa.si{color:var(--w-fg)}
.ql-msg span.pa.no{color:var(--nT);text-decoration:underline}
.ql-esito{font-size:16px;line-height:1.45;margin:0}
.ql-esito b{color:var(--w-acc)}
.ql-sotto{font:500 12px/1.5 var(--mono);color:var(--w-fg2);margin:12px 0 0}
@media(max-width:440px){.ql-griglia button{font-size:13px;min-height:36px}.ql-msg{font-size:12.5px}}
`);

  M.widget('05-lettere', (el) => {
    const stato = { modo: 'conta', n: 3, passo: 1, frase: FRASE.split(''), scelta: 7, parole: new Set(), seme: 3 };
    const scena = h('div', { class: 'ql-scena' });
    const comandi = h('div', { class: 'w-pannello' });
    const let_ = M.letture([{ id: 'a', etichetta: '' }, { id: 'b', etichetta: '' }, { id: 'c', etichetta: '' }]);
    const etichette = [...let_.el.querySelectorAll('span')];
    const leggi = (i, etichetta, valore) => { etichette[i].textContent = etichetta; let_.imposta('abc'[i], valore); };
    const esito = h('p', { class: 'ql-esito', 'aria-live': 'polite' });

    /* ---- 1. contare ---- */
    const cN = M.cursore({ etichetta: 'Lettere per parola', min: 1, max: 4, passo: 1, valore: 3, su: (v) => { stato.n = v; disegna(); } });
    function conta() {
      const n = stato.n, tot = 4 ** n;
      const lato = [0, 62, 44, 27, 15][n];
      const q = h('div', { class: 'ql-quadri', role: 'img', 'aria-label': `${tot} parole possibili di ${n} lettere; servono 20 amminoacidi` });
      for (let i = 0; i < Math.max(tot, 20); i++) {
        let parola = '';
        for (let k = n - 1; k >= 0; k--) parola += 'UCAG'[(i >> (2 * k)) & 3];
        const c = h('i', { class: i >= tot ? 'manca' : i < 20 ? 'on' : '', text: n <= 2 && i < tot ? parola : '', style: { width: lato + 'px', height: lato + 'px' } });
        q.append(c);
      }
      scena.replaceChildren(h('p', { class: 'ql-tit', text: `Tutte le parole di ${n} ${n === 1 ? 'lettera' : 'lettere'}` }), q,
        h('p', { class: 'ql-sotto', text: tot < 20 ? 'Pieni: le parole che esistono. Tratteggiati: gli amminoacidi rimasti senza parola.' : 'Pieni: una parola per ciascuno dei 20 amminoacidi. Vuoti: le parole che avanzano.' }));
      leggi(0, 'parole possibili', num(tot));
      leggi(1, 'amminoacidi da indicare', '20');
      leggi(2, tot < 20 ? 'amminoacidi senza parola' : 'parole che avanzano', num(Math.abs(tot - 20)));
      esito.innerHTML = n === 1 ? 'Quattro lettere, quattro parole. <b>Non bastano</b>: sedici amminoacidi resterebbero senza nome.'
        : n === 2 ? 'Sedici parole per venti amminoacidi. <b>Non bastano ancora</b>, per poco.'
        : n === 3 ? 'Sessantaquattro parole: <b>tre lettere è il minimo</b>. Ma ne avanzano 44. O molte terne non significano nulla, o più terne indicano lo stesso amminoacido. Nel 1954 nessuno sa quale delle due.'
        : 'Con quattro lettere le parole sono 256: più di dodici per amminoacido. Possibile, ma sprecone. Quasi tutti scommettono sul tre.';
    }

    /* ---- 2. sovrapposto o no ---- */
    const cPasso = M.scelta({ etichetta: 'Tra una parola e la successiva si avanza di', valore: 1, opzioni: [{ v: 1, t: '1 base' }, { v: 2, t: '2 basi' }, { v: 3, t: '3 basi' }], su: (v) => { stato.passo = v; disegna(); } });
    const cMuta = M.bottone('Cambia la base scelta', () => { const i = stato.scelta; stato.frase[i] = 'UCAG'[('UCAG'.indexOf(stato.frase[i]) + 1) % 4]; stato.mutata = true; disegna(); }, { pieno: true });
    function sovrapposto() {
      const p = stato.passo, L = stato.frase.length;
      const g = h('div', { class: 'ql-griglia' });
      stato.frase.forEach((b, i) => {
        g.append(h('button', { type: 'button', class: 'n' + b, text: b, 'aria-pressed': String(i === stato.scelta), 'aria-label': `Base ${i + 1}: ${b}`, style: { gridColumn: String(i + 1), gridRow: '1' }, on: { click: () => { stato.scelta = i; disegna(); } } }));
      });
      let toccate = 0, k = 0;
      for (let s0 = 0; s0 + 3 <= L; s0 += p, k++) {
        const dentro = stato.scelta >= s0 && stato.scelta < s0 + 3;
        if (dentro) toccate++;
        g.append(h('div', { class: 'ql-barra' + (dentro ? ' on' : ''), text: stato.frase.slice(s0, s0 + 3).join(''), style: { gridColumn: `${s0 + 1} / span 3`, gridRow: String(2 + (p === 3 ? 0 : k % (p === 1 ? 3 : 2))) } }));
      }
      scena.replaceChildren(h('p', { class: 'ql-tit', text: 'Un messaggio di 15 basi e le sue parole' }), g,
        h('p', { class: 'ql-sotto', text: 'Tocca una base per sceglierla. In colore le parole che la contengono: sono gli amminoacidi che una mutazione in quel punto cambierebbe.' }));
      leggi(0, 'parole che contengono la base', num(toccate));
      leggi(1, 'basi per amminoacido', num(p));
      leggi(2, 'coppie di parole vicine possibili', num(4 ** (3 + p)));
      esito.innerHTML = p === 1
        ? 'È il codice di Gamow: massima economia, una base per amminoacido. Ma due parole vicine hanno due lettere in comune, quindi dopo ogni parola ne possono venire solo 4: delle 400 coppie di amminoacidi se ne potrebbero scrivere <b>al massimo 256</b>. E ogni mutazione cambierebbe tre amminoacidi di fila. Le sequenze vere dicono di no.'
        : p === 2
        ? 'Sovrapposizione parziale: le parole vicine condividono una lettera. Alcune basi stanno in due parole, altre in una. I vincoli sui vicini si allentano ma non spariscono.'
        : 'Nessuna sovrapposizione: ogni base appartiene a <b>una parola sola</b>, una mutazione cambia un solo amminoacido e qualunque amminoacido può seguire qualunque altro. Costa tre basi per amminoacido, e pone un problema nuovo: da dove si comincia a leggere?';
    }

    /* ---- 3. senza virgole ---- */
    const bottoni = {};
    const griglia = h('div', { class: 'ql-classi', role: 'group', 'aria-label': 'Le venti classi di parole: scegline una per classe' });
    CLASSI.forEach((cl) => {
      const riga = h('div', { class: 'ql-classe' });
      cl.forEach((w) => {
        bottoni[w] = h('button', { type: 'button', text: w, 'aria-pressed': 'false', on: { click: () => {
          const era = stato.parole.has(w);
          cl.forEach((x) => stato.parole.delete(x));
          if (!era) stato.parole.add(w);
          disegna();
        } } });
        riga.append(bottoni[w]);
      });
      griglia.append(riga);
    });
    const escluse = h('div', { class: 'ql-classe', style: { gridTemplateColumns: 'repeat(4,1fr)', maxWidth: '260px', marginTop: '8px' } }, ['AAA', 'CCC', 'GGG', 'UUU'].map((w) => h('button', { type: 'button', text: w, disabled: true })));
    const azioni = h('div', { class: 'w-riga' },
      M.bottone('Soluzione del 1957', () => { stato.parole = new Set(SOLUZIONE); disegna(); }, { pieno: true }),
      M.bottone('Una a caso per classe', () => { const r = M.rng(++stato.seme * 7919); stato.parole = new Set(CLASSI.map((c) => c[Math.floor(r() * 3)])); disegna(); }),
      M.bottone('Altro messaggio', () => { stato.seme++; disegna(); }),
      M.bottone('Azzera', () => { stato.parole = new Set(); disegna(); }));
    function conflitti(W) {
      const lista = [...W], fuori = new Set();
      let esempio = null;
      for (const u of lista) for (const v of lista) for (const t of [u[1] + u[2] + v[0], u[2] + v[0] + v[1]]) {
        if (W.has(t)) { fuori.add(t); if (!esempio) esempio = { u, v, t }; }
      }
      return { fuori, esempio };
    }
    function senzaVirgole() {
      const W = stato.parole;
      const { fuori, esempio } = conflitti(W);
      for (const [w, b] of Object.entries(bottoni)) { b.setAttribute('aria-pressed', String(W.has(w))); b.classList.toggle('male', fuori.has(w)); }
      // un messaggio di prova scritto con le parole scelte, letto nelle tre fasi
      const lista = [...W].sort();
      const r = M.rng(stato.seme * 104729 + 11);
      const msg = lista.length ? Array.from({ length: 7 }, () => lista[Math.floor(r() * lista.length)]).join('') : '';
      const righe = h('div', {});
      for (let f = 0; f < 3 && msg; f++) {
        const riga = h('p', { class: 'ql-msg' }, h('span', { class: 'et', text: f === 0 ? 'giusta' : `sfasata di ${f}` }));
        const corpo = h('span', {});
        if (f) corpo.append(h('span', { class: 'pa', text: msg.slice(0, f) }));
        for (let i = f; i + 3 <= msg.length; i += 3) { const w = msg.slice(i, i + 3); corpo.append(h('span', { class: 'pa ' + (f === 0 ? 'si' : W.has(w) ? 'no' : ''), text: w })); }
        riga.append(corpo);
        righe.append(riga);
      }
      scena.replaceChildren(h('p', { class: 'ql-tit', text: 'Scegli al più una parola per riga di tre' }), griglia, escluse,
        h('p', { class: 'ql-sotto', text: 'Le quattro parole tratteggiate sono escluse in partenza: ripetute, si leggono uguali in ogni fase.' }),
        h('p', { class: 'ql-tit', style: { marginTop: '16px' }, text: 'Un messaggio scritto con le parole scelte, letto in tre modi' }),
        msg ? righe : h('p', { class: 'ql-sotto', text: 'Scegli qualche parola per comporre un messaggio.' }),
        h('p', { class: 'ql-sotto', text: 'In rosso: parole del dizionario che compaiono anche nella lettura sfasata. Finché ce ne sono, il messaggio è ambiguo.' }));
      leggi(0, 'parole nel dizionario', `${W.size} su 20`);
      leggi(1, 'parole leggibili fuori fase', num(fuori.size));
      leggi(2, 'parole possibili in tutto', '64');
      esito.innerHTML = !W.size ? 'Un dizionario senza virgole è fatto così: comunque si accostino due parole, a cavallo tra l’una e l’altra non deve mai comparirne una terza. Prova a costruirne uno.'
        : esempio ? `Conflitto: scrivendo ${esempio.u} e poi ${esempio.v}, a cavallo si legge <b>${esempio.t}</b>, che è anch’essa nel dizionario. Chi legge non può sapere dove cominciano le parole.`
        : W.size < 20 ? `Nessun conflitto con ${W.size} ${W.size === 1 ? 'parola' : 'parole'}. Si arriva a 20?`
        : '<b>Venti parole, nessuna ambiguità</b>, e non se ne può aggiungere una di più. Venti come gli amminoacidi: nel 1957 sembra la soluzione. Nel 1961 la provetta risponde con UUU, una parola che in questo dizionario non può esistere.';
    }

    const modo = M.scelta({
      etichetta: 'Tre conti a tavolino',
      valore: 'conta',
      opzioni: [{ v: 'conta', t: 'Quante lettere' }, { v: 'sovra', t: 'Sovrapposto o no' }, { v: 'virgole', t: 'Senza virgole' }],
      su: (v) => { stato.modo = v; disegna(); },
    });
    function disegna() {
      const m = stato.modo;
      comandi.replaceChildren(...(m === 'conta' ? [cN.el] : m === 'sovra' ? [cPasso.el, h('div', { class: 'w-riga' }, cMuta)] : [azioni]));
      if (m === 'conta') conta(); else if (m === 'sovra') sovrapposto(); else senzaVirgole();
    }
    el.append(M.due(M.palco(scena), M.pannello(modo.el, comandi, let_.el, esito)));
    disegna();
  });
})();
