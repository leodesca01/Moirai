// @richiede stat
/* Sala II. La tavola di Galton, in due vedute.
   «I chiodi»: pallini che cadono tra file di chiodi sfalsati; a ogni urto vanno a destra o a sinistra
   con probabilità 1/2 (simulazione: la casella d'arrivo è una binomiale).
   «Genitori e figli»: 928 figli simulati con i parametri di Galton 1886 (J. Anthropol. Inst. 15: 246–263),
   convertiti in centimetri: media 68,25 pollici; errore probabile della popolazione 1,7 pollici, del genitore
   medio 1,7/√2; pendenza 2/3; errore probabile dei figli di genitori simili 1,5 pollici.
   Non sono i dati di Galton: sono estrazioni da una normale bivariata con quei parametri. */
(function () {
  'use strict';
  const M = window.Moire;
  const { h, s, num } = M;
  const S = M.stat;

  const POLLICE = 2.54, EP = 0.6745;            // un errore probabile = 0,6745 deviazioni standard
  const MEDIA = 68.25 * POLLICE;                // 173,4 cm
  const SD_POP = (1.7 / EP) * POLLICE;          // 6,4 cm
  const SD_GEN = SD_POP / Math.SQRT2;           // 4,5 cm: la media di due genitori
  const SD_RES = (1.5 / EP) * POLLICE;          // 5,6 cm
  const PEND = 2 / 3;
  const N_FIGLI = 928;
  const X0 = 158, X1 = 189, Y0 = 150, Y1 = 197; // campo del grafico, in cm

  M.stile('02-galton', `
.gt-svg .gt-p{fill:var(--w-fg2);opacity:.42}
.gt-svg .gt-ing{stroke:var(--w-fg2);stroke-width:1.5;stroke-dasharray:6 5;fill:none}
.gt-svg .gt-reg{stroke:var(--w-acc);stroke-width:2.5;fill:none}
.gt-svg .gt-rov{stroke:var(--mis-l);stroke-width:2.5;fill:none}
.gt-svg .gt-med{fill:var(--w-acc);stroke:var(--w-bg);stroke-width:1.5}
.gt-svg .gt-medr{fill:var(--mis-l);stroke:var(--w-bg);stroke-width:1.5}
.gt-svg .gt-banda{fill:var(--w-fg);opacity:.09}
.gt-svg .gt-croce{stroke:var(--w-fg2);stroke-width:1;stroke-dasharray:2 4}
.gt-svg .gt-et{font:600 12px var(--mono);fill:var(--w-fg)}
.gt-svg .gt-et.a{fill:var(--w-acc)}
.gt-svg .gt-et.r{fill:var(--mis-l)}
.gt-esito{font-size:16px;line-height:1.45;margin:0}
.gt-esito b{color:var(--w-acc)}
.gt-gruppo{display:grid;gap:14px}
.gt-gruppo[hidden]{display:none}
`);

  M.widget('02-galton', (el) => {
    let seme = 1877;
    // sugli schermi stretti il disegno ha meno unità in larghezza, così chiodi, punti e scritte restano leggibili
    const stretto = (el.clientWidth || window.innerWidth) < 520;

    /* ================= veduta 1: i chiodi ================= */
    const TW = stretto ? 420 : 640, TH = stretto ? 440 : 520;
    const tela = M.tela(TW, TH);
    tela.canvas.setAttribute('role', 'img');
    const ctx = tela.ctx;
    let file = 10, quanti = 300;
    let conteggi = [], inVolo = [], daLanciare = [], caduti = 0, attesa = 0;

    const geo = () => {
      const passo = Math.min(46, (TW - 60) / (file + 1));
      const alto = Math.min(22, 250 / file);
      return { passo, alto, cima: 34, fondo: 34 + alto * file + 16, base: TH - 14 };
    };
    function preparaChiodi() {
      const r = M.rng(seme);
      conteggi = new Array(file + 1).fill(0);
      inVolo = []; caduti = 0; attesa = 0;
      daLanciare = [];
      for (let i = 0; i < quanti; i++) {
        const passi = [];
        for (let k = 0; k < file; k++) passi.push(r() < 0.5 ? 0 : 1);
        daLanciare.push(passi);
      }
      daLanciare.reverse();
    }
    function tuttoSubito() {
      while (daLanciare.length) { const p = daLanciare.pop(); conteggi[p.reduce((a, b) => a + b, 0)]++; caduti++; }
      inVolo = [];
    }
    function passoChiodi(dt) {
      // si lanciano più pallini insieme quando sono tanti, così la caduta dura sempre pochi secondi
      const ritmo = Math.max(12, quanti / 9);
      attesa += dt * ritmo;
      while (attesa >= 1 && daLanciare.length) { attesa -= 1; inVolo.push({ passi: daLanciare.pop(), t: -0.6 }); }
      const vel = 9;
      for (const b of inVolo) b.t += dt * vel;
      const restano = [];
      for (const b of inVolo) {
        if (b.t >= file + 0.8) { conteggi[b.passi.reduce((a, x) => a + x, 0)]++; caduti++; } else restano.push(b);
      }
      inVolo = restano;
      disegnaChiodi();
      aggiornaLettureChiodi();
      if (!daLanciare.length && !inVolo.length) ciclo.ferma();
    }
    function disegnaChiodi() {
      const fg = M.css(el, '--w-fg'), fg2 = M.css(el, '--w-fg2'), riga = M.css(el, '--w-riga'), acc = M.css(el, '--w-acc');
      const { passo, alto, cima, fondo, base } = geo();
      const cx = TW / 2;
      ctx.clearRect(0, 0, TW, TH);
      // chiodi
      ctx.fillStyle = fg2;
      for (let k = 0; k < file; k++) {
        for (let j = 0; j <= k; j++) {
          ctx.beginPath();
          ctx.arc(cx + (j - k / 2) * passo, cima + k * alto, 2.6, 0, 7);
          ctx.fill();
        }
      }
      // caselle
      const xCas = (j) => cx + (j - file / 2) * passo;
      const hMax = base - fondo - 6;
      // altezza di riferimento: il conteggio atteso nella casella centrale, con un po' di margine
      const pCentro = S.dBinom(Math.floor(file / 2), file, 0.5);
      const scala = hMax / Math.max(8, quanti * pCentro * 1.35);
      ctx.strokeStyle = riga; ctx.lineWidth = 1;
      ctx.beginPath();
      for (let j = 0; j <= file + 1; j++) { const x = xCas(j) - passo / 2; ctx.moveTo(x, fondo); ctx.lineTo(x, base); }
      ctx.moveTo(xCas(0) - passo / 2, base); ctx.lineTo(xCas(file) + passo / 2, base);
      ctx.stroke();
      ctx.fillStyle = acc;
      for (let j = 0; j <= file; j++) {
        const hh = Math.min(hMax, conteggi[j] * scala);
        ctx.fillRect(xCas(j) - passo / 2 + 2, base - hh, passo - 4, hh);
      }
      // profilo atteso a caduta finita: la binomiale con probabilità 1/2
      ctx.strokeStyle = fg; ctx.lineWidth = 1.5; ctx.setLineDash([5, 4]);
      ctx.beginPath();
      for (let j = 0; j <= file; j++) {
        const y = base - Math.min(hMax, quanti * S.dBinom(j, file, 0.5) * scala);
        if (j === 0) ctx.moveTo(xCas(j), y); else ctx.lineTo(xCas(j), y);
      }
      ctx.stroke(); ctx.setLineDash([]);
      // pallini in volo
      ctx.fillStyle = fg;
      for (const b of inVolo) {
        const t = Math.max(0, Math.min(file, b.t));
        const k = Math.min(file - 1, Math.floor(t)), f = t - k;
        let col = 0;
        for (let i = 0; i < k; i++) col += b.passi[i];
        const xa = cx + (col - k / 2) * passo;
        const xb = cx + (col + b.passi[k] - (k + 1) / 2) * passo;
        const x = b.t < 0 ? cx : xa + (xb - xa) * f;
        const y = b.t < 0 ? cima + b.t * alto : cima + (k + f) * alto - Math.sin(f * Math.PI) * alto * 0.28;
        ctx.beginPath(); ctx.arc(x, Math.min(y, fondo) - 5, 3.4, 0, 7); ctx.fill();
      }
      tela.canvas.setAttribute('aria-label', `Tavola di Galton con ${file} file di chiodi: ${caduti} pallini caduti su ${quanti}. Le caselle centrali sono le più piene e il profilo è a campana.`);
    }
    function aggiornaLettureChiodi() {
      let m = 0, q = 0;
      conteggi.forEach((c, j) => { m += c * j; });
      m = caduti ? m / caduti : 0;
      conteggi.forEach((c, j) => { q += c * (j - m) ** 2; });
      const sd = caduti > 1 ? Math.sqrt(q / (caduti - 1)) : 0;
      lettureA.imposta('caduti', `${num(caduti)} / ${num(quanti)}`);
      lettureA.imposta('sd', caduti > 1 ? num(sd, 2) : '–');
      lettureA.imposta('att', num(Math.sqrt(file) / 2, 2));
    }
    const ciclo = M.anima(tela.canvas, passoChiodi);
    function lancia() {
      preparaChiodi();
      if (M.ridotto) { tuttoSubito(); disegnaChiodi(); aggiornaLettureChiodi(); } else { disegnaChiodi(); aggiornaLettureChiodi(); ciclo.via(); }
    }

    /* ================= veduta 2: genitori e figli ================= */
    const g = M.grafico({
      w: stretto ? 420 : 640, h: stretto ? 430 : 520, m: { t: 18, r: 16, b: 46, l: stretto ? 40 : 50 },
      x: { dom: [X0, X1], etichetta: 'genitore medio (cm)', tacche: [160, 165, 170, 175, 180, 185] },
      y: { dom: [Y0, Y1], etichetta: 'figlio adulto (cm)', tacche: [150, 160, 170, 180, 190] },
      titolo: 'Statura dei figli adulti contro la media dei genitori',
    });
    g.svg.classList.add('gt-svg');
    const strato = s('g');
    g.g.append(strato);
    let dati = [], verso = 'figli', scarto = 7;

    function estrai() {
      const r = M.rng(seme + 101);
      dati = [];
      for (let i = 0; i < N_FIGLI; i++) {
        const gen = MEDIA + SD_GEN * M.normale(r);
        const fig = MEDIA + PEND * (gen - MEDIA) + SD_RES * M.normale(r);
        dati.push([gen, fig]);
      }
    }
    function retta(a, b, cls) { // y = a + b x, tagliata sul campo del grafico
      const pts = [];
      for (const x of [X0, X1]) pts.push([x, a + b * x]);
      // taglio in verticale
      const taglia = ([x, y]) => (y < Y0 ? [(Y0 - a) / b, Y0] : y > Y1 ? [(Y1 - a) / b, Y1] : [x, y]);
      const [p, q] = pts.map(taglia);
      return s('line', { class: cls, x1: g.X(p[0]), y1: g.Y(p[1]), x2: g.X(q[0]), y2: g.Y(q[1]) });
    }
    function disegnaFigli() {
      strato.replaceChildren();
      const xs = dati.map((d) => d[0]), ys = dati.map((d) => d[1]);
      const mx = S.media(xs), my = S.media(ys), r = S.correlazione(xs, ys);
      const sx = S.devst(xs), sy = S.devst(ys);
      const bFigli = r * sy / sx;      // figli sul genitore medio
      const bGen = r * sx / sy;        // genitore medio sui figli
      // banda del gruppo scelto
      const centro = verso === 'figli' ? mx + scarto : my + scarto;
      if (verso === 'figli') strato.append(s('rect', { class: 'gt-banda', x: g.X(centro - 1.25), y: g.Y(Y1), width: g.X(centro + 1.25) - g.X(centro - 1.25), height: g.Y(Y0) - g.Y(Y1) }));
      else strato.append(s('rect', { class: 'gt-banda', x: g.X(X0), y: g.Y(centro + 1.25), width: g.X(X1) - g.X(X0), height: g.Y(centro - 1.25) - g.Y(centro + 1.25) }));
      // medie generali
      strato.append(s('line', { class: 'gt-croce', x1: g.X(mx), x2: g.X(mx), y1: g.Y(Y0), y2: g.Y(Y1) }), s('line', { class: 'gt-croce', x1: g.X(X0), x2: g.X(X1), y1: g.Y(my), y2: g.Y(my) }));
      // punti
      for (const [x, y] of dati) if (x > X0 && x < X1 && y > Y0 && y < Y1) strato.append(s('circle', { class: 'gt-p', cx: g.X(x).toFixed(1), cy: g.Y(y).toFixed(1), r: 2.2 }));
      // retta ingenua: figli alti quanto i genitori
      strato.append(retta(my - mx, 1, 'gt-ing'));
      // le etichette stanno fuori dal cuneo tra le due rette, dal lato in cui la retta si allontana dal testo
      strato.append(s('text', { class: 'gt-et', x: g.X(X1) - 6, y: g.Y(my - mx + X1) - 9, 'text-anchor': 'end', text: 'retta ingenua' }));
      // retta di regressione dei figli sui genitori, sempre presente
      strato.append(retta(my - bFigli * mx, bFigli, 'gt-reg'));
      strato.append(s('text', { class: 'gt-et a', x: g.X(X0 + 8), y: g.Y(my + bFigli * (X0 + 8 - mx)) - 9, 'text-anchor': 'end', text: 'regressione' }));
      if (verso === 'genitori') {
        // x = mx + bGen (y − my)  →  y = my + (x − mx)/bGen
        strato.append(retta(my - mx / bGen, 1 / bGen, 'gt-rov'));
        strato.append(s('text', { class: 'gt-et r', x: g.X(mx + bGen * (Y1 - my)) - 16, y: g.Y(Y1) + 14, 'text-anchor': 'end', text: 'genitori dai figli' }));
      }
      // medie di classe, larghe 2,5 cm (circa un pollice, come le classi di Galton)
      const classi = new Map();
      for (const [x, y] of dati) {
        const chiave = verso === 'figli' ? Math.round((x - mx) / 2.5) : Math.round((y - my) / 2.5);
        const c = classi.get(chiave) || { n: 0, sx: 0, sy: 0 };
        c.n++; c.sx += x; c.sy += y; classi.set(chiave, c);
      }
      for (const [k, c] of classi) {
        if (c.n < 8) continue;
        const px = verso === 'figli' ? mx + k * 2.5 : c.sx / c.n;
        const py = verso === 'figli' ? c.sy / c.n : my + k * 2.5;
        strato.append(s('circle', { class: verso === 'figli' ? 'gt-med' : 'gt-medr', cx: g.X(px), cy: g.Y(py), r: 5.5 }));
      }
      // letture
      const b = verso === 'figli' ? bFigli : bGen;
      lettureB.imposta('pend', num(b, 2));
      lettureB.imposta('r', num(r, 2));
      const segno = (v) => (v > 0 ? '+' : v < 0 ? '−' : '') + num(Math.abs(v), 1);
      lettureB.imposta('eff', `${segno(b * scarto)} cm`);
      const chi = verso === 'figli' ? ['I genitori', 'i figli'] : ['I figli', 'i genitori'];
      esito.innerHTML = scarto === 0
        ? `${chi[0]} nella media hanno ${chi[1]} nella media.`
        : `${chi[0]} che ${scarto > 0 ? 'superano la media' : 'stanno sotto la media'} di ${num(Math.abs(scarto))} cm hanno ${chi[1]} che in media ${scarto > 0 ? 'la superano' : 'ne stanno sotto'} di <b>${num(Math.abs(b * scarto), 1)} cm</b>: ${verso === 'figli' ? 'circa due terzi' : 'circa un terzo'}, non tutto lo scarto.`;
      g.svg.setAttribute('aria-label', `Nuvola di ${N_FIGLI} punti simulati: statura del figlio adulto contro la media dei genitori. Correlazione ${num(r, 2)}; pendenza della retta di regressione ${num(bFigli, 2)}, più piatta della retta ingenua di pendenza 1.`);
    }

    /* ================= comandi ================= */
    const lettureA = M.letture([{ id: 'caduti', etichetta: 'pallini caduti' }, { id: 'sd', etichetta: 'dev. standard, in caselle' }, { id: 'att', etichetta: 'attesa: √file / 2' }]);
    const lettureB = M.letture([{ id: 'pend', etichetta: 'pendenza della retta' }, { id: 'r', etichetta: 'correlazione' }, { id: 'eff', etichetta: 'scarto medio previsto' }]);
    const esito = h('p', { class: 'gt-esito', 'aria-live': 'polite' });

    const cFile = M.cursore({ etichetta: 'File di chiodi', min: 4, max: 16, passo: 1, valore: file, su: (v) => { file = v; lancia(); } });
    const cQuanti = M.cursore({ etichetta: 'Pallini', min: 50, max: 1000, passo: 50, valore: quanti, su: (v) => { quanti = v; lancia(); } });
    const cScarto = M.cursore({ etichetta: 'Scarto del gruppo scelto', min: -10, max: 10, passo: 1, valore: scarto, formato: (v) => `${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(v)}\u00a0cm`, su: (v) => { scarto = v; disegnaFigli(); } });
    const cVerso = M.scelta({ etichetta: 'Si predice', opzioni: [{ v: 'figli', t: 'i figli dai genitori' }, { v: 'genitori', t: 'i genitori dai figli' }], valore: verso, su: (v) => { verso = v; disegnaFigli(); } });

    const gruppoA = h('div', { class: 'gt-gruppo' }, cFile.el, cQuanti.el, lettureA.el,
      M.nota('A ogni chiodo il pallino va a destra o a sinistra con probabilità uguale. La casella d’arrivo conta quante volte è andato a destra. Tratteggio: i pallini attesi in ogni casella a caduta finita.'));
    const gruppoB = h('div', { class: 'gt-gruppo' }, cVerso.el, cScarto.el, lettureB.el, esito,
      M.nota('Punti grossi: la media di ogni classe di 2,5 cm. Tratteggio: figli alti quanto i genitori. Estrazioni casuali con i parametri di Galton (1886), non i suoi dati.'));
    const scena = M.palco(tela.canvas);

    let veduta = 'chiodi';
    function mostra() {
      const chiodi = veduta === 'chiodi';
      gruppoA.hidden = !chiodi; gruppoB.hidden = chiodi;
      if (chiodi) { scena.replaceChildren(tela.canvas); lancia(); } else { ciclo.ferma(); scena.replaceChildren(g.svg); disegnaFigli(); }
    }
    const cVeduta = M.scelta({ etichetta: 'Veduta', opzioni: [{ v: 'chiodi', t: 'I chiodi' }, { v: 'figli', t: 'Genitori e figli' }], valore: veduta, su: (v) => { veduta = v; mostra(); } });
    const nuova = M.bottone('Nuova estrazione', () => { seme += 1; estrai(); mostra(); }, { pieno: true });

    el.append(M.due(scena, M.pannello(cVeduta.el, gruppoA, gruppoB, nuova)));
    estrai();
    mostra();
  });
})();
