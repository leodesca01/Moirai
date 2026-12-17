// @richiede stat
/* Sala III. Il test di fluttuazione (Luria e Delbrück, 1943).
   Simulazione: ogni coltura parte da una cellula e raddoppia G volte; a ogni generazione i nuovi mutanti
   sono di Poisson e ciascuno lascia un clone che raddoppia fino alla fine. Sotto l'ipotesi dell'adattamento
   i resistenti sono estratti da una Poisson con la media osservata nelle colture simulate con mutazione.
   Dati storici: Luria S.E., Delbrück M. (1943) Genetics 28, 491–511, tabelle 1, 2 e 3. I conteggi sono
   trascritti dalle tabelle; medie e varianze sono quelle riportate nell'articolo (per le tabelle 2 e 3
   la varianza è «corretta per il campionamento»). */
(function () {
  'use strict';
  const M = window.Moire;
  const { h, num } = M;
  const G = 20;
  const CLASSI = [[0, 0], [1, 1], [2, 2], [3, 3], [4, 4], [5, 5], [6, 10], [11, 20], [21, 50], [51, 100], [101, 200], [201, 500], [501, 1000], [1001, Infinity]];
  const NOMI = ['0', '1', '2', '3', '4', '5', '6–10', '11–20', '21–50', '51–100', '101–200', '201–500', '501–1000', 'oltre 1000'];
  const STORICI = [
    { id: 't1-10a', nome: 'Tabella 1, esp. 10a: 10 campioni di una stessa coltura', stessa: true, x: [14, 15, 13, 21, 15, 14, 26, 16, 20, 13], media: 16.7, vr: 15 },
    { id: 't1-11a', nome: 'Tabella 1, esp. 11a: 10 campioni di una stessa coltura', stessa: true, x: [46, 56, 52, 48, 65, 44, 49, 51, 56, 47], media: 51.4, vr: 27 },
    { id: 't2-1', nome: 'Tabella 2, esp. 1: 9 colture separate', x: [10, 18, 125, 10, 14, 27, 3, 17, 17], media: 26.8, vr: 1217 },
    { id: 't2-11', nome: 'Tabella 2, esp. 11: 10 colture separate', x: [30, 10, 40, 45, 183, 12, 173, 23, 57, 51], media: 62, vr: 3498 },
    { id: 't2-15', nome: 'Tabella 2, esp. 15: 10 colture separate', x: [6, 5, 10, 8, 24, 13, 165, 15, 6, 10], media: 26.2, vr: 2178 },
    { id: 't2-16', nome: 'Tabella 2, esp. 16: 20 colture separate', x: [1, 0, 3, 0, 0, 5, 0, 5, 0, 6, 107, 0, 0, 0, 1, 0, 0, 64, 0, 35], media: 11.35, vr: 694 },
    { id: 't2-17', nome: 'Tabella 2, esp. 17: 12 colture separate', x: [1, 0, 0, 7, 0, 303, 0, 0, 3, 48, 1, 4], media: 30, vr: 6620 },
    { id: 't2-21a', nome: 'Tabella 2, esp. 21a: 19 colture separate', x: [0, 0, 0, 0, 8, 1, 0, 1, 0, 15, 0, 0, 19, 0, 0, 17, 11, 0, 0], media: 3.8, vr: 40.8 },
    { id: 't3-22', nome: 'Tabella 3, esp. 22: 100 colture separate (per classi)', classi: [57, 20, 5, 2, 3, 1, 7, 2, 2, 0, 0, 0, 1, 0], media: 10.12, vr: 6270 },
    { id: 't3-23', nome: 'Tabella 3, esp. 23: 87 colture separate (per classi)', classi: [29, 17, 4, 3, 3, 2, 5, 6, 7, 5, 2, 4, 0, 0], media: 28.6, vr: 6431 },
  ];
  const classeDi = (x) => CLASSI.findIndex(([a, b]) => x >= a && x <= b);
  const corto = (x) => (x < 1000 ? String(x) : x < 9950 ? `${num(x / 1000, 1)}k` : `${num(x / 1000, 0)}k`);

  function coltura(r, ipotesi, m) {
    const mu = m / (2 ** (G + 1) - 2); // probabilità di mutazione per cellula figlia
    let x = 0;
    for (let i = 0; i < G; i++) x += M.poisson(r, mu * 2 ** (i + 1)) * 2 ** (G - i - 1);
    return x;
  }
  // conteggi attesi per classe da una Poisson di media data
  function attesi(media, n) {
    return CLASSI.map(([a, b]) => {
      if (b === Infinity) return n * Math.max(0, 1 - M.stat.pPois(a - 1, media));
      let p = 0;
      for (let k = a; k <= b; k++) p += M.stat.dPois(k, media);
      return n * p;
    });
  }

  M.stile('03-fluttuazione', `
.fl-griglia{display:grid;grid-template-columns:repeat(auto-fill,minmax(38px,1fr));gap:4px;padding:6px 14px 14px}
.fl-t{font:500 12px/1 var(--mono);height:30px;display:flex;align-items:center;justify-content:center;border-radius:5px;border:1px solid var(--w-riga);color:var(--w-fg);font-variant-numeric:tabular-nums}
.fl-t.forte{color:var(--w-bg);font-weight:600}
.fl-isto{padding:6px 14px 16px;display:grid;gap:4px}
.fl-r{display:grid;grid-template-columns:76px 1fr 30px;gap:8px;align-items:center;font:500 11.5px/1 var(--mono);color:var(--w-fg2)}
.fl-b{position:relative;height:13px;background:color-mix(in srgb,var(--w-fg) 8%,transparent);border-radius:3px}
.fl-b i{position:absolute;left:0;top:0;bottom:0;background:var(--w-acc);border-radius:3px}
.fl-b u{position:absolute;top:-3px;bottom:-3px;width:2px;margin-left:-1px;background:var(--w-fg)}
.fl-n{text-align:right;color:var(--w-fg);font-variant-numeric:tabular-nums}
.fl-tit{padding:14px 14px 4px}
.fl-esito{font-size:16px;line-height:1.45;margin:0}
.fl-esito b{color:var(--w-acc)}
`);

  M.widget('03-fluttuazione', (el) => {
    const stato = { modo: 'muta', C: 50, m: 1, seme: 1943, storico: 't2-11' };
    const griglia = h('div', { class: 'fl-griglia', role: 'img' });
    const isto = h('div', { class: 'fl-isto', role: 'img' });
    const titG = h('p', { class: 'w-titolo fl-tit' });
    const esito = h('p', { class: 'fl-esito', 'aria-live': 'polite' });
    const let_ = M.letture([
      { id: 'media', etichetta: 'media' },
      { id: 'var', etichetta: 'varianza' },
      { id: 'rap', etichetta: 'varianza / media' },
      { id: 'zero', etichetta: 'colture a zero' },
      { id: 'max', etichetta: 'la più ricca' },
    ]);

    function disegna(dati) {
      // dati: { x: [...]} oppure { classi: [...] }, più media e varianza
      const n = dati.x ? dati.x.length : dati.classi.reduce((a, b) => a + b, 0);
      const perClasse = dati.classi || CLASSI.map(() => 0);
      if (dati.x) for (const v of dati.x) perClasse[classeDi(v)]++;
      // caselle
      griglia.replaceChildren();
      const max = dati.x ? Math.max(...dati.x) : CLASSI[perClasse.reduce((u, c, i) => (c ? i : u), 0)][1];
      const rif = Math.log(1 + Math.max(10, max));
      const casella = (v, etichetta, titolo) => {
        const f = Math.min(1, Math.log(1 + v) / rif);
        const c = h('span', { class: 'fl-t' + (f > 0.55 ? ' forte' : ''), text: etichetta, title: titolo });
        c.style.background = `color-mix(in srgb, var(--w-acc) ${Math.round(f * 100)}%, transparent)`;
        griglia.append(c);
      };
      if (dati.x) dati.x.forEach((v) => casella(v, corto(v), `${num(v)} resistenti`));
      else perClasse.forEach((c, i) => { for (let k = 0; k < c; k++) casella(CLASSI[i][0], i < 6 ? NOMI[i] : `${CLASSI[i][0]}+`, `${NOMI[i]} resistenti`); });
      // istogramma, con i conteggi attesi da una Poisson di pari media
      const att = attesi(dati.media, n);
      const tetto = Math.max(...perClasse, ...att, 1);
      isto.replaceChildren(...CLASSI.map((_, i) => {
        const barra = h('span', { class: 'fl-b' }, h('i', { style: { width: `${(100 * perClasse[i]) / tetto}%` } }));
        if (att[i] > 0.05) barra.append(h('u', { style: { left: `${(100 * att[i]) / tetto}%` }, title: `attese da Poisson: ${num(att[i], 1)}` }));
        return h('div', { class: 'fl-r' }, h('span', { text: NOMI[i] }), barra, h('span', { class: 'fl-n', text: String(perClasse[i]) }));
      }));
      const zero = perClasse[0];
      let_.imposta('media', num(dati.media, dati.media < 100 ? 1 : 0));
      let_.imposta('var', num(dati.vr, dati.vr < 100 ? 1 : 0));
      let_.imposta('rap', num(dati.vr / dati.media, dati.vr / dati.media < 10 ? 2 : 0));
      let_.imposta('zero', `${zero} su ${n}`);
      let_.imposta('max', dati.x ? num(max) : NOMI[classeDi(max)]);
      griglia.setAttribute('aria-label', `${n} colture. Media ${num(dati.media, 1)} resistenti, varianza ${num(dati.vr, 0)}, ${zero} colture senza resistenti.`);
      isto.setAttribute('aria-label', `Distribuzione delle ${n} colture per numero di resistenti: ${perClasse.map((c, i) => `${NOMI[i]}: ${c}`).join('; ')}.`);
      return { n, max, zero };
    }
    // test di dispersione: sotto Poisson Σ(x−media)²/media segue un chi quadrato con n−1 gradi di libertà
    function dispersione(x) {
      const mu = M.stat.media(x);
      const chi = x.reduce((a, v) => a + (v - mu) ** 2, 0) / mu;
      const p = M.stat.codaChi2(chi, x.length - 1);
      return `χ² = ${num(chi, chi < 100 ? 1 : 0)} con ${x.length - 1} gradi di libertà, P ${p < 0.001 ? '&lt; 0,001' : '= ' + num(p, p < 0.1 ? 3 : 2)}`;
    }

    function aggiorna() {
      const storici = stato.modo === 'storici';
      for (const e of [nC.el, nM.el, nuovo]) e.style.display = storici ? 'none' : '';
      scegli.el.style.display = storici ? '' : 'none';
      if (storici) {
        const d = STORICI.find((e) => e.id === stato.storico);
        titG.textContent = d.stessa ? 'Campioni di una stessa coltura, 1943' : 'Colture separate, 1943';
        const { max } = disegna({ x: d.x && d.x.slice(), classi: d.classi && d.classi.slice(), media: d.media, vr: d.vr });
        esito.innerHTML = d.stessa
          ? `È il controllo: più campioni presi dalla <b>stessa</b> coltura. La varianza è vicina alla media, come vuole Poisson (${dispersione(d.x)}). L’errore di conteggio, da solo, non produce jackpot.`
          : `Colture separate: la varianza è <b>${num(d.vr / d.media, 0)} volte</b> la media${d.x ? ` (${dispersione(d.x)})` : ''}. Una legge di Poisson con questa media non darebbe mai una coltura con ${d.x ? num(max) : 'più di 500'} resistenti. Le mutazioni sono nate prima, a caso.`;
        return;
      }
      // le colture con mutazione casuale; l'adattamento ne riprende la media osservata, così il confronto è alla pari
      const r = M.rng(stato.seme * 7919 + 1);
      const mutanti = Array.from({ length: stato.C }, () => coltura(r, 'muta', stato.m));
      const pari = Math.max(0.2, M.stat.media(mutanti));
      const r2 = M.rng(stato.seme * 7919 + 2);
      const x = stato.modo === 'muta' ? mutanti : Array.from({ length: stato.C }, () => M.poisson(r2, pari));
      const media = M.stat.media(x), vr = M.stat.varianza(x);
      titG.textContent = stato.modo === 'muta' ? 'Simulazione: mutazione casuale' : 'Simulazione: adattamento';
      disegna({ x, media, vr });
      if (media === 0) { esito.textContent = 'In questa estrazione nessuna coltura contiene resistenti. Aumenta le colture o le mutazioni attese, oppure estrai di nuovo.'; return; }
      esito.innerHTML = stato.modo === 'adatta'
        ? `Ogni batterio ha la stessa probabilità di adattarsi. La media attesa è quella delle colture con mutazione, ma nessuna coltura se ne allontana molto: <b>varianza e media quasi coincidono</b> (${dispersione(x)}).`
        : `I resistenti arrivano a blocchi: una mutazione nata a metà della crescita lascia 512 discendenti, una nata all’ultima divisione ne lascia uno. <b>La varianza è ${num(vr / media, 0)} volte la media</b> (${media > 0 ? dispersione(x) : 'nessun resistente'}).`;
    }

    const modo = M.scelta({
      etichetta: 'Che cosa guardare',
      valore: stato.modo,
      opzioni: [{ v: 'adatta', t: 'Adattamento' }, { v: 'muta', t: 'Mutazione' }, { v: 'storici', t: 'Dati del 1943' }],
      su: (v) => { stato.modo = v; aggiorna(); },
    });
    const nC = M.cursore({ etichetta: 'Colture parallele', min: 10, max: 100, passo: 10, valore: stato.C, su: (v) => { stato.C = v; aggiorna(); } });
    const nM = M.cursore({ etichetta: 'Mutazioni attese per coltura', min: 0.2, max: 5, passo: 0.1, valore: stato.m, formato: (v) => num(v, 1), su: (v) => { stato.m = v; aggiorna(); } });
    const nuovo = M.bottone('Nuova estrazione', () => { stato.seme++; aggiorna(); }, { pieno: true });
    const scegli = M.menu({ etichetta: 'Esperimento', valore: stato.storico, opzioni: STORICI.map((e) => ({ v: e.id, t: e.nome })), su: (v) => { stato.storico = v; aggiorna(); } });

    el.append(
      M.due(
        h('div', {},
          M.palco(titG, griglia, h('p', { class: 'w-titolo fl-tit', text: 'Quante colture per numero di resistenti' }), isto),
          h('p', { class: 'w-dida', html: 'Barre: le colture osservate. Trattini: quante ne prevede una legge di Poisson con la stessa media.' })
        ),
        M.pannello(modo.el, scegli.el, nC.el, nM.el, nuovo, let_.el, esito)
      ),
      M.nota('Simulazione: ogni coltura parte da una cellula e raddoppia 20 volte, fino a circa un milione. A ogni generazione i nuovi mutanti sono estratti da una Poisson, e ciascuno lascia un clone che raddoppia fino alla fine; con l’adattamento i resistenti vengono da una Poisson che ha la media osservata nelle colture con mutazione. Dati del 1943: conteggi, medie e varianze delle tabelle 1, 2 e 3 di Luria e Delbrück. Nella tabella 3 i conteggi sono pubblicati solo per classi.')
    );
    aggiorna();
  });
})();
