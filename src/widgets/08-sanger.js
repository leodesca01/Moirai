/* Sala VIII. Leggere un gel di Sanger (metodo dei dideossinucleotidi, Sanger, Nicklen e Coulson 1977).
   Simulazione. Il browser estrae una sequenza casuale (basi equiprobabili) e un innesco di 20 basi.
   Per la catena che termina alla posizione k (lunghezza 20 + k) l'intensità della banda nella corsia
   della sua base è q(1−q)^(m−1), dove m conta le basi uguali fino a k (terminazione geometrica, q = 0,06),
   moltiplicata per un rumore lognormale (σ = 0,3); con probabilità 0,04 per posizione compare una banda
   spuria debole in un'altra corsia. La distanza percorsa è d = a − b·log10(L), con a e b fissi: la
   larghezza delle bande è costante, lo spazio tra bande consecutive cala come 1/L. */
(function () {
  'use strict';
  const M = window.Moire;
  const { h, s, num } = M;
  const BASI = ['A', 'C', 'G', 'T'];
  const INNESCO = 20, Q = 0.06, NMAX = 120;
  const LMIN = 19;

  M.stile('08-sanger', `
.sg-gel{width:100%;max-width:360px;height:auto;display:block;margin:4px auto 0}
.sg-film{fill:color-mix(in srgb,var(--w-fg) 6%,transparent);stroke:var(--w-riga)}
.sg-banda{fill:var(--w-fg)}
.sg-err{fill:none;stroke:var(--w-acc);stroke-width:2}
.sg-ok{fill:var(--w-acc)}
.sg-esito{font-size:16px;line-height:1.45;margin:0}
.sg-esito b{color:var(--w-acc)}
.sg-campo input{font:500 15px/1.3 var(--mono);letter-spacing:.08em;text-transform:uppercase}
`);

  M.widget('08-sanger', (el) => {
    const stato = { seme: 1977, n: 30, mostra: false };
    let seq = [], bande = [];
    const gel = s('svg', { viewBox: '0 0 330 560', class: 'sg-gel', role: 'img' });
    const esito = h('p', { class: 'sg-esito', 'aria-live': 'polite' });
    const let_ = M.letture([
      { id: 'ok', etichetta: 'basi lette giuste' },
      { id: 'err', etichetta: 'primo errore' },
      { id: 'spazio', etichetta: 'spazio tra bande, in basso e in alto' },
    ]);
    const top = 44, bot = 540, x0 = 58, lw = 62;
    // il gel corre quanto basta perché la banda più lunga arrivi in cima: a e b dipendono dalla corsa
    const Y = (l) => { const lmax = INNESCO + stato.n + 4; return top + ((Math.log10(lmax) - Math.log10(l)) / (Math.log10(lmax) - Math.log10(LMIN))) * (bot - top); };

    function estrai() {
      const r = M.rng(stato.seme * 7919 + 77);
      seq = Array.from({ length: NMAX }, () => BASI[Math.floor(r() * 4)]);
      const conta = { A: 0, C: 0, G: 0, T: 0 };
      bande = [];
      seq.forEach((b, i) => {
        conta[b]++;
        const lum = Q * (1 - Q) ** (conta[b] - 1) * Math.exp(0.3 * M.normale(r));
        bande.push({ k: i + 1, b, lum });
        if (r() < 0.04) {
          const altra = BASI.filter((x) => x !== b)[Math.floor(r() * 3)];
          bande.push({ k: i + 1, b: altra, lum: Q * 0.22 * (1 - Q) ** (conta[b] - 1) * (0.5 + r()), spuria: true });
        }
      });
    }

    function letto() {
      const v = campo.valore.toUpperCase().replace(/[^ACGT]/g, '');
      let ok = 0;
      while (ok < v.length && ok < stato.n && v[ok] === seq[ok]) ok++;
      return { v, ok, err: ok < v.length && ok < stato.n ? ok + 1 : null };
    }

    function disegna() {
      gel.replaceChildren();
      const vis = bande.filter((b) => b.k <= stato.n);
      const maxLum = Math.max(...vis.map((b) => b.lum));
      gel.append(s('rect', { x: x0 - 8, y: top - 14, width: lw * 4 + 12, height: bot - top + 22, rx: 5, class: 'sg-film' }));
      BASI.forEach((b, i) => {
        gel.append(s('text', { x: x0 + i * lw + lw / 2 - 2, y: top - 22, class: `w-txt ${b}`, 'text-anchor': 'middle', 'font-weight': 600, fill: `var(--n${b})`, text: `dd${b}` }));
      });
      // tacche ogni 10 basi
      for (let k = 10; k <= stato.n; k += 10) {
        const y = Y(INNESCO + k);
        gel.append(s('line', { x1: x0 - 14, x2: x0 - 8, y1: y, y2: y, stroke: 'var(--w-fg2)' }));
        gel.append(s('text', { x: x0 - 17, y: y + 4, class: 'w-txt', 'text-anchor': 'end', 'font-size': '11', fill: 'var(--w-fg2)', text: String(k) }));
      }
      const { ok, err } = letto();
      for (const b of vis) {
        const i = BASI.indexOf(b.b);
        const y = Y(INNESCO + b.k);
        const a = Math.min(1, 0.12 + 0.95 * Math.sqrt(b.lum / maxLum));
        gel.append(s('rect', { x: x0 + i * lw + 5, y: y - 1.3, width: lw - 14, height: 2.6, rx: 1.2, class: 'sg-banda', opacity: a.toFixed(2) }));
        if (stato.mostra && !b.spuria) gel.append(s('text', { x: x0 + 4 * lw + 4, y: y + 3.5, class: 'w-txt', 'font-size': '9', fill: 'var(--w-fg2)', text: `${b.k} ${b.b}` }));
      }
      if (ok) gel.append(s('rect', { x: x0 - 6, y: Y(INNESCO + ok) - 3, width: 3, height: Y(INNESCO + 1) - Y(INNESCO + ok) + 6, class: 'sg-ok' }));
      if (err) {
        const y = Y(INNESCO + err), i = BASI.indexOf(seq[err - 1]);
        gel.append(s('rect', { x: x0 + i * lw + 1, y: y - 6, width: lw - 6, height: 12, rx: 3, class: 'sg-err' }));
      }
      gel.append(s('text', { x: x0 + 2 * lw - 4, y: bot + 16, class: 'w-txt', 'text-anchor': 'middle', 'font-size': '11', fill: 'var(--w-fg2)', text: 'si comincia da qui, dal basso' }));
      gel.setAttribute('aria-label', `Autoradiografia simulata di un gel di sequenza con quattro corsie, ddA, ddC, ddG e ddT, e ${stato.n} posizioni. Le bande in basso sono ben separate, quelle in alto ravvicinate e deboli.${stato.mostra ? ` Sequenza: ${seq.slice(0, stato.n).join('')}.` : ''}`);
      return { ok, err };
    }

    function aggiorna() {
      const { ok, err } = disegna();
      const { v } = letto();
      const sp = (k) => Y(INNESCO + k) - Y(INNESCO + k + 1);
      let_.imposta('ok', `${ok} su ${stato.n}`);
      let_.imposta('err', err ? `base ${err}` : '–');
      let_.imposta('spazio', `${num(sp(1), 1)} e ${num(sp(stato.n - 1), 1)} px`);
      if (!v.length) esito.innerHTML = `Parti dalla banda più bassa: in quale corsia sta? Quella è la prima base dopo l’innesco. Poi sali di una banda alla volta, passando da una corsia all’altra.`;
      else if (err) esito.innerHTML = `Le prime <b>${ok}</b> basi sono giuste. Alla base ${err} la banda vera è nella corsia evidenziata${bande.some((b) => b.k === err && b.spuria) ? ', e accanto c’è una banda spuria che inganna' : ''}.`;
      else if (ok >= stato.n) esito.innerHTML = `<b>Tutte le ${stato.n} basi giuste.</b> Allunga la corsa: verso le 80 basi le bande in alto si toccano, e la lettura diventa un’ipotesi.`;
      else esito.innerHTML = `Finora <b>${ok}</b> basi giuste. In alto le bande sono ${num(sp(1) / sp(stato.n - 1), 1)} volte più vicine che in basso.`;
    }

    const campo = M.campo({ etichetta: 'La tua lettura, dal basso', segnaposto: 'per esempio GATC…', su: aggiorna });
    campo.el.classList.add('sg-campo');
    const nN = M.cursore({ etichetta: 'Basi sul gel', min: 20, max: NMAX, passo: 10, valore: stato.n, su: (v) => { stato.n = v; aggiorna(); } });
    const bSol = M.bottone('Mostra la sequenza', () => { stato.mostra = !stato.mostra; bSol.textContent = stato.mostra ? 'Nascondi la sequenza' : 'Mostra la sequenza'; aggiorna(); });
    const bNuova = M.bottone('Nuova estrazione', () => { stato.seme++; campo.valore = ''; estrai(); aggiorna(); }, { pieno: true });
    el.append(
      M.due(
        h('div', {}, M.palco(gel), h('p', { class: 'w-dida', html: 'Ogni corsia contiene le catene che finiscono con una base. La barra arancione a sinistra segna fin dove la tua lettura è giusta; un riquadro indica il primo errore.' })),
        M.pannello(campo.el, nN.el, h('div', { class: 'w-riga' }, bNuova, bSol), let_.el, esito)
      ),
      M.nota('Simulazione: sequenza casuale, terminazione geometrica con probabilità 0,06 a ogni base del tipo giusto, rumore sulle intensità e rare bande spurie. La distanza percorsa è proporzionale al logaritmo della lunghezza, come in un gel di poliacrilammide.')
    );
    estrai();
    aggiorna();
  });
})();
