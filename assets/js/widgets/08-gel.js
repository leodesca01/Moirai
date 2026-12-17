/* Sala VIII. Forbici e gel: il plasmide pBR322 tagliato da uno o due enzimi di restrizione.
   Dati: sequenza GenBank J01749.1 (Cloning vector pBR322, complete sequence, 4.361 bp, circolare).
   Le posizioni dei siti sono state calcolate su quella sequenza cercando le sequenze di riconoscimento
   (posizione = prima base del sito, numerazione GenBank); coincidono con quelle usate nei cataloghi
   (EcoRI 4359, HindIII 29, BamHI 375, SalI 651, PstI 3607, PvuII 2064). Il taglio cade dopo la base
   indicata da «t» (filamento superiore). Il browser calcola i frammenti; la corsa nel gel usa
   d = a − b·log10(L), con a e b scelti per riempire il gel. La scala ha lunghezze tonde, come le scale
   in commercio: non viene da una digestione reale. */
(function () {
  'use strict';
  const M = window.Moire;
  const { h, s, num } = M;
  const L = 4361;
  const ENZIMI = [
    { n: 'EcoRI', sito: 'G^AATTC', t: 1, pos: [4359] },
    { n: 'HindIII', sito: 'A^AGCTT', t: 1, pos: [29] },
    { n: 'ClaI', sito: 'AT^CGAT', t: 2, pos: [23] },
    { n: 'EcoRV', sito: 'GAT^ATC', t: 3, pos: [185] },
    { n: 'BamHI', sito: 'G^GATCC', t: 1, pos: [375] },
    { n: 'SphI', sito: 'GCATG^C', t: 5, pos: [562] },
    { n: 'SalI', sito: 'G^TCGAC', t: 1, pos: [651] },
    { n: 'EagI', sito: 'C^GGCCG', t: 1, pos: [939] },
    { n: 'NruI', sito: 'TCG^CGA', t: 3, pos: [972] },
    { n: 'AvaI', sito: 'C^YCGRG', t: 1, pos: [1425] },
    { n: 'PvuII', sito: 'CAG^CTG', t: 3, pos: [2064] },
    { n: 'NdeI', sito: 'CA^TATG', t: 2, pos: [2295] },
    { n: 'PstI', sito: 'CTGCA^G', t: 5, pos: [3607] },
    { n: 'PvuI', sito: 'CGAT^CG', t: 4, pos: [3733] },
    { n: 'ScaI', sito: 'AGT^ACT', t: 3, pos: [3844] },
    { n: 'HincII', sito: 'GTY^RAC', t: 3, pos: [651, 3905] },
  ];
  const SCALA = [10000, 8000, 6000, 5000, 4000, 3000, 2500, 2000, 1500, 1000, 750, 500, 250];
  const LMAX = 12000, LMIN = 180;
  const trova = (n) => ENZIMI.find((e) => e.n === n);
  // confini di taglio (indice tra due basi, 0…L) di un insieme di enzimi
  const tagli = (lista) => [...new Set(lista.flatMap((e) => e.pos.map((p) => (p - 1 + e.t) % L)))].sort((a, b) => a - b);
  function frammenti(c) {
    if (!c.length) return [];
    if (c.length === 1) return [{ l: L, da: c[0], a: c[0] + L }];
    return c.map((x, i) => {
      const y = i + 1 < c.length ? c[i + 1] : c[0] + L;
      return { l: y - x, da: x, a: y };
    });
  }
  const mig = (x) => String(Math.round(x)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const fmtbp = (x) => `${mig(x)} bp`;

  M.stile('08-gel', `
.ge-due{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.25fr);gap:6px;align-items:start;padding:8px 10px 4px}
@media (max-width:560px){.ge-due{grid-template-columns:1fr}}
.ge-due svg{width:100%;height:auto;display:block}
.ge-gel{fill:color-mix(in srgb,var(--w-fg) 7%,transparent);stroke:var(--w-riga)}
.ge-pozzo{fill:var(--w-bg);stroke:var(--w-riga)}
.ge-banda{fill:var(--w-acc)}
.ge-scala{fill:var(--w-fg2)}
.ge-esito{font-size:16px;line-height:1.45;margin:0}
.ge-esito b{color:var(--w-acc)}
.ge-cerchio{fill:none;stroke:var(--w-fg2);stroke-width:5;opacity:.35}
.ge-arco{fill:none;stroke-width:5;stroke-linecap:butt}
`);

  M.widget('08-gel', (el) => {
    const stato = { e1: 'EcoRI', e2: 'PstI' };
    const mappa = s('svg', { viewBox: '-36 -6 372 312', role: 'img' });
    const gel = s('svg', { viewBox: '0 0 360 330', role: 'img' });
    const esito = h('p', { class: 'ge-esito', 'aria-live': 'polite' });
    const let_ = M.letture([
      { id: 'n', etichetta: 'frammenti con entrambi' },
      { id: 'fr', etichetta: 'lunghezze' },
      { id: 'somma', etichetta: 'somma' },
    ]);
    const txt = (x, y, t, attr = {}) => s('text', { x, y, class: 'w-txt', 'text-anchor': 'middle', text: t, ...attr });

    function disegnaMappa(e1, e2, fr) {
      mappa.replaceChildren();
      const C = 150, R = 84;
      const ang = (b) => (b / L) * 2 * Math.PI - Math.PI / 2;
      const P = (b, r) => [C + r * Math.cos(ang(b)), C + r * Math.sin(ang(b))];
      mappa.append(s('circle', { cx: C, cy: C, r: R, class: 'ge-cerchio' }));
      // archi dei frammenti, alternati
      fr.forEach((f, i) => {
        if (fr.length < 2) return;
        const [x1, y1] = P(f.da, R), [x2, y2] = P(f.a, R);
        const grande = f.l > L / 2 ? 1 : 0;
        mappa.append(s('path', { d: `M${x1.toFixed(1)} ${y1.toFixed(1)}A${R} ${R} 0 ${grande} 1 ${x2.toFixed(1)} ${y2.toFixed(1)}`, class: 'ge-arco', stroke: i % 2 ? 'var(--w-fg2)' : 'var(--w-acc)', opacity: i % 2 ? 0.55 : 0.9 }));
      });
      mappa.append(txt(C, C - 4, 'pBR322', { 'font-weight': 600 }));
      mappa.append(txt(C, C + 14, fmtbp(L), { fill: 'var(--w-fg2)' }));
      // i siti
      const etichette = [];
      for (const [e, col] of [[e1, 'var(--w-fg)'], [e2, 'var(--w-fg)']]) {
        if (!e) continue;
        for (const p of e.pos) {
          const b = (p - 1 + e.t) % L;
          const [a1, b1] = P(b, R - 9), [a2, b2] = P(b, R + 9);
          mappa.append(s('line', { x1: a1, y1: b1, x2: a2, y2: b2, stroke: col, 'stroke-width': 2 }));
          etichette.push({ b, t: `${e.n} ${mig(p)}` });
        }
      }
      // etichette fuori dal cerchio, distanziate se troppo vicine
      etichette.sort((a, b) => a.b - b.b);
      let ult = -1e9;
      for (const et of etichette) {
        let b = et.b;
        if (b - ult < L * 0.06) b = ult + L * 0.06;
        ult = b;
        const [x, y] = P(b, R + 24);
        const anc = Math.abs(x - C) < 12 ? 'middle' : x > C ? 'start' : 'end';
        mappa.append(txt(x, y + 4, et.t, { 'text-anchor': anc }));
      }
      mappa.setAttribute('aria-label', `Mappa circolare di pBR322 con i siti: ${etichette.map((e) => e.t).join(', ') || 'nessuno'}.`);
    }

    function disegnaGel(corsie) {
      gel.replaceChildren();
      const top = 40, bot = 312, sx = 64, larga = 66, passo = 74;
      const Y = (l) => top + 12 + ((Math.log10(LMAX) - Math.log10(Math.min(LMAX, Math.max(LMIN, l)))) / (Math.log10(LMAX) - Math.log10(LMIN))) * (bot - top - 24);
      gel.append(s('rect', { x: sx - 8, y: top - 8, width: passo * corsie.length + 8, height: bot - top + 16, rx: 6, class: 'ge-gel' }));
      corsie.forEach((c, i) => {
        const x = sx + i * passo;
        gel.append(txt(x + larga / 2, top - 16, c.nome, { 'font-size': '12' }));
        gel.append(s('rect', { x: x + 4, y: top - 2, width: larga - 8, height: 6, rx: 1.5, class: 'ge-pozzo' }));
        if (!c.fr) { gel.append(txt(x + larga / 2, (top + bot) / 2, '—', { fill: 'var(--w-fg2)' })); return; }
        for (const f of c.fr) {
          const y = Y(f.l);
          const alfa = c.scala ? 0.55 : Math.max(0.3, Math.min(1, 0.25 + f.l / L));
          const b = s('rect', { x: x + 6, y: y - 2.5, width: larga - 12, height: 5, rx: 2, class: c.scala ? 'ge-scala' : 'ge-banda', opacity: alfa.toFixed(2) });
          b.append(s('title', { text: fmtbp(f.l) }));
          gel.append(b);
          if (c.scala) gel.append(s('text', { x: x - 12, y: y + 4, class: 'w-txt', 'text-anchor': 'end', 'font-size': '11', fill: 'var(--w-fg2)', text: f.l >= 1000 ? `${num(f.l / 1000, f.l % 1000 ? 1 : 0)}k` : String(f.l) }));
        }
      });
      gel.append(s('text', { x: 8, y: bot + 2, class: 'w-txt', 'font-size': '11', fill: 'var(--w-fg2)', text: '+' }));
      gel.append(s('text', { x: 8, y: top + 6, class: 'w-txt', 'font-size': '11', fill: 'var(--w-fg2)', text: '−' }));
      gel.setAttribute('aria-label', `Gel di agarosio. ${corsie.filter((c) => c.fr && !c.scala).map((c) => `${c.nome}: ${c.fr.map((f) => fmtbp(f.l)).join(', ')}`).join('. ')}.`);
    }

    function aggiorna() {
      const e1 = trova(stato.e1), e2 = stato.e2 === '-' ? null : trova(stato.e2);
      const doppio = e2 && e2 !== e1 ? [e1, e2] : [e1];
      const f1 = frammenti(tagli([e1])), f2 = e2 ? frammenti(tagli([e2])) : null, f12 = frammenti(tagli(doppio));
      disegnaMappa(e1, e2 && e2 !== e1 ? e2 : null, f12);
      disegnaGel([
        { nome: 'scala', scala: true, fr: SCALA.map((l) => ({ l })) },
        { nome: e1.n, fr: f1 },
        { nome: e2 ? e2.n : '—', fr: f2 },
        { nome: 'insieme', fr: doppio.length > 1 ? f12 : null },
      ]);
      const ord = [...f12].sort((a, b) => b.l - a.l);
      let_.imposta('n', String(f12.length));
      let_.imposta('fr', ord.map((f) => mig(f.l)).join(' + '));
      let_.imposta('somma', fmtbp(ord.reduce((a, f) => a + f.l, 0)));
      const vicini = ord.some((f, i) => i && ord[i - 1].l / f.l < 1.06);
      if (f12.length === 1) {
        esito.innerHTML = `${doppio.map((e) => e.n).join(' e ')} ${doppio.length > 1 ? 'tagliano' : 'taglia'} l’anello in un solo punto: resta <b>una molecola lineare di ${fmtbp(L)}</b>, che corre tra le tacche dei 4.000 e dei 5.000.`;
      } else {
        esito.innerHTML = `${f12.length} tagli, <b>${f12.length} frammenti</b>. Ogni corsia singola apre l’anello${f1.length > 1 || (f2 && f2.length > 1) ? ' o lo divide' : ''}; la corsia «insieme» dice in quale ordine stanno i siti.${vicini ? ' Due frammenti quasi uguali corrono sovrapposti: sul gel sembrano una banda sola, più luminosa.' : ''}`;
      }
    }

    const opz = ENZIMI.map((e) => ({ v: e.n, t: `${e.n}  ${e.sito}` }));
    const m1 = M.menu({ etichetta: 'Primo enzima', valore: stato.e1, opzioni: opz, su: (v) => { stato.e1 = v; aggiorna(); } });
    const m2 = M.menu({ etichetta: 'Secondo enzima', valore: stato.e2, opzioni: [{ v: '-', t: 'nessuno' }, ...opz], su: (v) => { stato.e2 = v; aggiorna(); } });
    el.append(
      M.due(
        h('div', {},
          M.palco(h('div', { class: 'ge-due' }, mappa, gel)),
          h('p', { class: 'w-dida', html: 'Nella mappa i trattini sono i siti e gli archi i frammenti. Nel gel i pozzetti sono in alto e il DNA corre verso il polo positivo; ogni banda mostra la sua lunghezza se ci passi sopra.' })
        ),
        M.pannello(m1.el, m2.el, let_.el, esito)
      ),
      M.nota('Calcolo esatto sulla sequenza GenBank J01749.1. La posizione del gel segue la retta tra distanza percorsa e logaritmo della lunghezza; l’intensità di una banda cresce con la lunghezza, perché a parità di molecole il colorante si lega in proporzione alla massa. La scala ha lunghezze tonde ed è solo un riferimento.')
    );
    aggiorna();
  });
})();
