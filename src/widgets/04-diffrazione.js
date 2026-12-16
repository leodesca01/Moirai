// @richiede diffrazione
/* Sala IV. La Foto 51, calcolata: come un'elica diffrange i raggi X.
   data-modo="firma": solo la lastra, senza comandi (testa della sala e ingresso). */
(function () {
  'use strict';
  const M = window.Moire;
  const { h, s, num } = M;

  M.stile('04-diffrazione', `
.dif-lastra{position:relative;background:#050506;aspect-ratio:664/560}
.w-palco .dif-lastra canvas{position:absolute;left:2.41%;top:2.857%;width:79.52%;height:auto;border-radius:50%}
.w-palco .dif-guida{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.dif-t{stroke:#A7A69F;stroke-width:1.2;fill:none}
.dif-n{font:500 13px var(--mono);fill:#A7A69F}
.dif-k{font-size:11px;letter-spacing:.08em;text-transform:uppercase}
.dif-f{stroke:#F2EFE8;fill:#F2EFE8;font-weight:600}
text.dif-f{stroke:none}
.dif-x{fill:var(--w-acc)}
.dif-g .dif-n{font-size:22px}
.dif-g .dif-k{font-size:17px}
.dif-due{display:grid;grid-template-columns:minmax(96px,.8fr) minmax(0,1.4fr);gap:16px;align-items:center}
.dif-elica{display:block;width:100%;height:auto;background:var(--w-bg);border-radius:10px}
.dif-elica path{fill:none;stroke-linecap:round}
.dif-dietro path{stroke:var(--w-fg2);stroke-width:2.2;opacity:.55}
.dif-davanti path{stroke-width:4}
.dif-davanti .c0,.dif-dietro .c0{stroke:var(--w-fg)}
.dif-davanti .c1{stroke:var(--w-acc)}
.dif-pioli line{stroke:var(--w-fg2);stroke-width:1;opacity:.5}
.dif-elica .dif-t{stroke:var(--w-fg2)}
.dif-elica .dif-n{fill:var(--w-fg2);stroke:none;font-size:12px}
.widget.nuda{border:0;background:none;padding:0;margin:0}
.widget.nuda canvas{display:block;width:100%;height:auto;border-radius:50%}
`);

  M.widget('04-diffrazione', (el, opz) => {
    const D = M.diffrazione;
    const p = { ...D.PREDEFINITI };

    if (opz.modo === 'firma') {
      const t = M.tela(520, 520);
      t.canvas.setAttribute('role', 'img');
      t.canvas.setAttribute('aria-label', 'Figura di diffrazione calcolata per una doppia elica con i parametri del DNA in forma B: una croce di macchie scure e due archi intensi in alto e in basso.');
      el.append(t.canvas);
      el.classList.add('nuda');
      D.disegna(t.canvas, p, { lato: 300 });
      return;
    }

    const t = M.tela(560, 560);
    t.canvas.setAttribute('role', 'img');
    const guida = s('svg', { viewBox: '0 0 664 560', class: 'dif-guida', 'aria-hidden': 'true' });
    const lastra = h('div', { class: 'dif-lastra' }, t.canvas, guida);
    const elica = s('svg', { viewBox: '0 0 240 250', class: 'dif-elica', role: 'img', 'aria-label': 'Schema della molecola vista di lato con i parametri scelti' });

    const let_ = M.letture([
      { id: 'salita', etichetta: 'tra una base e la successiva' },
      { id: 'croce', etichetta: 'apertura della croce, dal meridiano' },
      { id: 'spente', etichetta: 'righe spente dalla seconda catena' },
    ]);

    let attesa = 0;
    const cur = {};
    function aggiorna() {
      cancelAnimationFrame(attesa);
      attesa = requestAnimationFrame(() => {
        D.disegna(t.canvas, p, { lato: 330 });
        disegnaGuida();
        disegnaElica();
        const salita = p.passo / p.perGiro;
        let_.imposta('salita', `${num(salita, 1)} Å`);
        let_.imposta('croce', `${num((Math.atan(p.passo / (2 * Math.PI * p.raggio)) * 180) / Math.PI, 0)}°`);
        const spente = [];
        if (p.filamenti === 2) for (let l = 1; l <= 8; l++) if (Math.cos(Math.PI * l * p.sfasamento) ** 2 < 0.02) spente.push(l);
        let_.imposta('spente', p.filamenti === 1 ? 'nessuna' : spente.length ? spente.map((l) => l + 'ª').join(', ') : 'nessuna');
        t.canvas.setAttribute('aria-label', `Figura di diffrazione calcolata: passo ${num(p.passo, 0)} ångström, raggio ${num(p.raggio, 1)}, ${p.perGiro} residui per giro, ${p.filamenti} ${p.filamenti === 1 ? 'catena' : 'catene'}.`);
      });
    }

    function disegnaGuida() {
      guida.replaceChildren();
      // la lastra occupa il quadrato 16…544 di un disegno 664×560; a destra resta la colonna della scala
      const c = 280, k = (264 * (1 - 4 / 330)) / D.SMAX;
      const passoPx = k / p.passo;
      const L = Math.floor(D.SMAX * p.passo);
      const N = Math.round(p.perGiro);
      const stretto = lastra.clientWidth < 460; // sul telefono: etichette più grandi e più rade
      guida.classList.toggle('dif-g', stretto);
      guida.append(s('text', { x: 556, y: 22, class: 'dif-n dif-k', text: 'riga' }));
      for (let l = 0; l <= L; l++) {
        const y = c - l * passoPx;
        if (y < 34) break;
        const spenta = l > 0 && p.filamenti === 2 && Math.cos(Math.PI * l * p.sfasamento) ** 2 < 0.02;
        const forte = l === N;
        if ((passoPx < 15 || stretto) && l % 2 && !forte && !spenta) continue;
        guida.append(s('line', { x1: 548, x2: forte ? 560 : 556, y1: y, y2: y, class: 'dif-t' + (forte ? ' dif-f' : '') }));
        guida.append(s('text', { x: 566, y: y + 4.5, class: 'dif-n' + (spenta ? ' dif-x' : '') + (forte ? ' dif-f' : ''), text: spenta ? `${l} ×` : forte && !stretto ? `${l} · ${num(p.passo / p.perGiro, 1)} Å` : `${l}` }));
      }
    }

    function disegnaElica() {
      elica.replaceChildren();
      const cx = 120, scala = 250 / 72, top = 6;
      const catene = p.filamenti === 2 ? [0, p.sfasamento] : [0];
      const dietro = s('g', { class: 'dif-dietro' }), davanti = s('g', { class: 'dif-davanti' }), pioli = s('g', { class: 'dif-pioli' });
      const salita = p.passo / p.perGiro;
      if (p.filamenti === 2)
        for (let z = 0; z <= 72; z += salita) {
          const a = (2 * Math.PI * z) / p.passo, b = (2 * Math.PI * (z - p.sfasamento * p.passo)) / p.passo;
          pioli.append(s('line', { x1: cx + p.raggio * scala * Math.cos(a), x2: cx + p.raggio * scala * Math.cos(b), y1: top + z * scala, y2: top + z * scala }));
        }
      catene.forEach((sf, i) => {
        const parti = { true: [], false: [] };
        let prima = null;
        for (let z = 0; z <= 72; z += 0.5) {
          const a = (2 * Math.PI * (z - sf * p.passo)) / p.passo;
          const pt = `${(cx + p.raggio * scala * Math.cos(a)).toFixed(1)} ${(top + z * scala).toFixed(1)}`;
          const avanti = Math.sin(a) > 0;
          if (avanti !== prima) {
            if (prima !== null) parti[prima].push('L' + pt);
            parti[avanti].push('M' + pt);
          } else parti[avanti].push('L' + pt);
          prima = avanti;
        }
        dietro.append(s('path', { d: parti.false.join(''), class: 'c' + i }));
        davanti.append(s('path', { d: parti.true.join(''), class: 'c' + i }));
      });
      elica.append(dietro, pioli, davanti);
      const yP = top + p.passo * scala;
      if (yP < 240) {
        elica.append(s('path', { d: `M214 ${top}v${p.passo * scala}M209 ${top}h10M209 ${yP}h10`, class: 'dif-t' }));
        elica.append(s('text', { x: 205, y: top + (p.passo * scala) / 2 + 4, 'text-anchor': 'end', class: 'dif-n', text: `${num(p.passo, 0)} Å` }));
      }
    }

    const preset = M.scelta({
      etichetta: 'Parti da qui',
      valore: 'B',
      opzioni: [
        { v: 'B', t: 'DNA, forma B' },
        { v: '1', t: 'Una catena sola' },
        { v: 'meta', t: 'Catene a metà passo' },
        { v: 'ordine', t: 'Fibra perfetta' },
      ],
      su(v) {
        Object.assign(p, D.PREDEFINITI);
        if (v === '1') p.filamenti = 1;
        if (v === 'meta') p.sfasamento = 0.5;
        if (v === 'ordine') p.disordine = 0;
        for (const k of Object.keys(cur)) cur[k].valore = p[k];
        nCatene.valore = p.filamenti;
        aggiorna();
      },
    });
    const mk = (k, etichetta, min, max, passo, formato) => (cur[k] = M.cursore({ etichetta, min, max, passo, valore: p[k], formato, su: (v) => { p[k] = v; aggiorna(); } })).el;
    const nCatene = M.scelta({ etichetta: 'Catene', valore: 2, opzioni: [{ v: 1, t: 'una' }, { v: 2, t: 'due' }], su: (v) => { p.filamenti = v; aggiorna(); } });

    el.append(
      M.due(
        h('div', {}, M.palco(lastra), h('p', { class: 'w-dida', html: 'La lastra calcolata. La scala a destra numera le righe di strato: la distanza tra una riga e l’altra dà il passo dell’elica, l’arco forte in alto dà la distanza tra due unità successive. Una × segna le righe spente dalla seconda catena.' })),
        M.pannello(
          preset.el,
          h('div', { class: 'dif-due' }, elica, h('div', { class: 'w-pannello' }, nCatene.el, mk('passo', 'Passo dell’elica', 20, 50, 1, (v) => `${num(v, 0)} Å`), mk('raggio', 'Raggio', 4, 12, 0.5, (v) => `${num(v, 1)} Å`))),
          mk('perGiro', 'Unità per giro', 5, 15, 1, (v) => num(v, 0)),
          mk('sfasamento', 'Distanza tra le due catene lungo l’asse', 0.05, 0.5, 0.025, (v) => `${num(v, 3)} del passo`),
          mk('disordine', 'Disordine della fibra', 0, 14, 1, (v) => `±${num(v, 0)}°`),
          let_.el
        )
      )
    );
    aggiorna();
  });
})();
