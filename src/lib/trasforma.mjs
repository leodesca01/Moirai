// Trasforma il testo di una sala (HTML con poche etichette su misura) in HTML finale.
//
// Etichette di blocco
//   <parte id="" titolo="" intro="">…</parte>            fascia di lettura con più stazioni
//   <stazione id="" quando="" fili="mol calc" titolo="">  una tappa: data, titolo, testo
//   <esperti titolo="">…</esperti>                        approfondimento richiudibile
//   <nota tipo="merito|contesa|ombra|dettaglio|oggi" titolo="">…</nota>
//   <vetrina id="" titolo="" dati="calcolati|simulati|reali|storici">…</vetrina>   fascia scura interattiva
//   <widget nome="04-diffrazione" …></widget>             punto di montaggio di un widget
//   <fig src="04-elica" alt="" larga>didascalia</fig>     figura SVG in linea
//   <numeri><numero v="5.386" u="basi">testo</numero></numeri>
//   <citazione di="" fonte="chiave">testo</citazione>
//   <cue>…</cue>                         ignorato (i suggerimenti per chi guida sono stati tolti)
//   <margine titolo="Intanto">…</margine>                 nota breve a margine: va PRIMA del paragrafo che affianca
//
// Abbreviazioni in linea
//   [[chiave]] [[k1, k2]] [[chiave|p. 12]]   rimando alle fonti
//   {g:id|testo}   voce di glossario        {p:id|Nome}   persona
//   {s:7|testo}    altra sala               {s:7#blast|testo}  stazione di un'altra sala
//   \( … \)  formula in linea               \[ … \]  formula in evidenza

import { esc, glifi } from './pagina.mjs';
import { romano, fileSala } from '../mostra.mjs';

const attr = (s) => {
  const o = {};
  for (const m of s.matchAll(/([\w-]+)(?:="([^"]*)")?/g)) o[m[1]] = m[2] === undefined ? true : m[2];
  return o;
};

const NOTE = {
  merito: 'Il merito',
  contesa: 'Storia contesa',
  ombra: 'Il lato in ombra',
  dettaglio: 'Dettaglio',
  oggi: 'Oggi',
};
const DATI = {
  calcolati: 'Calcolato dal vivo nel tuo browser',
  simulati: 'Dati simulati',
  reali: 'Dati reali',
  storici: 'Dati storici pubblicati',
};

export function trasforma(src, ctx) {
  const { rif, persone, glossario, math, figura, avviso, base, sala, sale } = ctx;
  const dove = sala ? `sala ${romano(sala.n)}` : 'pagina';
  const citate = [];
  const personeUsate = new Set();
  const glossarioUsato = new Set();
  const widget = [];
  const ancore = new Set();
  const rimandi = [];

  // 1. le formule vanno al riparo prima di ogni altra sostituzione
  const serbatoio = [];
  const riparo = (h) => `\u0001${serbatoio.push(h) - 1}\u0001`;
  let h = src.replace(/<!--[\s\S]*?-->/g, '');
  h = h.replace(/\\\[([\s\S]+?)\\\]/g, (_, t) => riparo(`<div class="formula">${math(t.trim(), true)}</div>`));
  h = h.replace(/\\\(([\s\S]+?)\\\)/g, (_, t) => riparo(math(t.trim(), false)));

  // 2. blocchi
  h = h.replace(/<parte\b([^>]*)>/g, (_, a) => {
    const o = attr(a);
    if (o.id) ancore.add(o.id);
    return `<section class="band carta parte"${o.id ? ` id="${o.id}"` : ''}><div class="wrap">${
      o.titolo ? `<header class="parte-h"><h2>${o.titolo}</h2>${o.intro ? `<p class="parte-i">${o.intro}</p>` : ''}</header>` : ''
    }<div class="stazioni">`;
  });
  h = h.replace(/<\/parte>/g, '</div></div></section>');

  h = h.replace(/<stazione\b([^>]*)>/g, (_, a) => {
    const o = attr(a);
    if (!o.id) avviso(`${dove}: stazione senza id (${o.titolo})`);
    if (ancore.has(o.id)) avviso(`${dove}: id ripetuto ${o.id}`);
    ancore.add(o.id);
    const fili = (o.fili || '').split(/\s+/).filter(Boolean);
    return `<article class="st" id="${o.id}"><div class="st-rail">${o.quando ? `<p class="st-quando">${o.quando}</p>` : ''}${
      fili.length ? glifi(fili, { nomi: true }) : ''
    }</div><div class="st-main"><h3>${o.titolo || ''}</h3>`;
  });
  h = h.replace(/<\/stazione>/g, '</div></article>');

  h = h.replace(
    /<esperti\b([^>]*)>/g,
    (_, a) =>
      `<details class="exp"><summary><span class="exp-k">Per esperti</span><span class="exp-t">${attr(a).titolo || 'Approfondimento'}</span></summary><div class="exp-b">`
  );
  h = h.replace(/<\/esperti>/g, '</div></details>');

  h = h.replace(/<nota\b([^>]*)>/g, (_, a) => {
    const o = attr(a);
    const tipo = NOTE[o.tipo] ? o.tipo : 'dettaglio';
    return `<aside class="nota nota-${tipo}"><p class="nota-k">${NOTE[tipo]}</p>${o.titolo ? `<h4>${o.titolo}</h4>` : ''}`;
  });
  h = h.replace(/<\/nota>/g, '</aside>');

  h = h.replace(/<vetrina\b([^>]*)>/g, (_, a) => {
    const o = attr(a);
    if (o.id) ancore.add(o.id);
    return `<section class="band vetrina"${o.id ? ` id="${o.id}"` : ''}><div class="wrap"><header class="vet-h"><p class="vet-k">Vetrina interattiva${
      o.dati && DATI[o.dati] ? ` <span class="vet-d">${DATI[o.dati]}</span>` : ''
    }</p><h2>${o.titolo || ''}</h2></header><div class="vet-b">`;
  });
  h = h.replace(/<\/vetrina>/g, '</div></div></section>');

  h = h.replace(/<widget\b([^>]*?)\/?>(?:\s*<\/widget>)?/g, (_, a) => {
    const o = attr(a);
    if (!o.nome) return avviso(`${dove}: widget senza nome`), '';
    if (!ctx.widgetDisponibili.has(o.nome)) avviso(`${dove}: widget non trovato ${o.nome}`);
    if (!widget.includes(o.nome)) widget.push(o.nome);
    const dati = Object.entries(o)
      .filter(([k]) => k !== 'nome')
      .map(([k, v]) => ` data-${k}="${v === true ? '' : v}"`)
      .join('');
    return `<div class="widget" data-widget="${o.nome}"${dati}><noscript><p class="w-nota">Questa vetrina è interattiva e ha bisogno di JavaScript.</p></noscript></div>`;
  });

  h = h.replace(/<fig\b([^>]*)>([\s\S]*?)<\/fig>/g, (_, a, cap) => {
    const o = attr(a);
    const grezzo = figura(o.src);
    // larghezza del disegno in unità proprie: su schermi stretti la figura non scende sotto una scala leggibile
    const vw = (grezzo.match(/viewBox="[\d.\-]+ [\d.\-]+ ([\d.]+) /) || [])[1];
    const svg = grezzo.replace(/<svg/, `<svg role="img" aria-label="${esc(o.alt || '')}"${vw ? ` style="--vw:${Math.round(vw)}"` : ''}`);
    if (!o.alt) avviso(`${dove}: figura ${o.src} senza testo alternativo`);
    return `<figure class="fig${o.larga ? ' fig-larga' : ''}${o.stretta ? ' fig-stretta' : ''}"><div class="fig-art">${svg}</div>${
      cap.trim() ? `<figcaption>${cap.trim()}</figcaption>` : ''
    }</figure>`;
  });

  h = h.replace(/<numeri>/g, '<div class="numeri">').replace(/<\/numeri>/g, '</div>');
  h = h.replace(/<numero\b([^>]*)>([\s\S]*?)<\/numero>/g, (_, a, t) => {
    const o = attr(a);
    return `<div class="numero"><p class="numero-v">${o.v || ''}${o.u ? `<span>${o.u}</span>` : ''}</p><p class="numero-t">${t.trim()}</p></div>`;
  });

  h = h.replace(/<citazione\b([^>]*)>([\s\S]*?)<\/citazione>/g, (_, a, t) => {
    const o = attr(a);
    return `<blockquote class="cit-b"><p>${t.trim()}</p><footer>${o.di || ''}${o.fonte ? `[[${o.fonte}]]` : ''}</footer></blockquote>`;
  });

  h = h.replace(/<margine\b([^>]*)>/g, (_, a) => {
    const o = attr(a);
    return `<aside class="marg">${o.titolo ? `<p class="marg-k">${o.titolo}</p>` : ''}`;
  });
  h = h.replace(/<\/margine>/g, '</aside>');
  // i suggerimenti per chi guida non fanno più parte delle pagine
  h = h.replace(/<cue>[\s\S]*?<\/cue>/g, '');

  // 3. rimandi in linea
  h = h.replace(/\[\[([^\]]+)\]\]/g, (_, dentro) => {
    const link = dentro
      .split(/[,;]\s*/)
      .map((pezzo) => {
        const [k, loc] = pezzo.split('|').map((x) => x.trim());
        if (!rif.has(k)) {
          avviso(`${dove}: fonte mancante [[${k}]]`);
          return `<a class="cit-manca">?</a>`;
        }
        if (!citate.includes(k)) citate.push(k);
        const n = citate.indexOf(k) + 1;
        return `<a href="#f-${k}" data-rif="${k}"${loc ? ` data-loc="${esc(loc)}"` : ''} aria-label="Fonte ${n}">${n}</a>`;
      })
      .join('<span aria-hidden="true">,</span>');
    return `<sup class="cit">${link}</sup>`;
  });

  h = h.replace(/\{g:([\w-]+)\|([^}]+)\}/g, (_, id, t) => {
    if (!glossario.has(id)) {
      avviso(`${dove}: voce di glossario mancante {g:${id}}`);
      return t;
    }
    glossarioUsato.add(id);
    return `<a class="gl" href="${base}glossario.html#g-${id}" data-g="${id}">${t}</a>`;
  });
  h = h.replace(/\{p:([\w-]+)\|([^}]+)\}/g, (_, id, t) => {
    if (!persone.has(id)) {
      avviso(`${dove}: persona mancante {p:${id}}`);
      return t;
    }
    personeUsate.add(id);
    return `<a class="pe" href="${base}persone.html#p-${id}" data-p="${id}">${t}</a>`;
  });
  h = h.replace(/\{s:(\d+)(#[\w-]+)?\|([^}]+)\}/g, (_, n, anc, t) => {
    const s = sale.find((x) => x.n === Number(n));
    if (!s) {
      avviso(`${dove}: sala inesistente {s:${n}}`);
      return t;
    }
    rimandi.push({ sala: s.n, ancora: anc ? anc.slice(1) : null });
    return `<a class="vs" href="${base}${fileSala(s)}${anc || ''}" title="Sala ${romano(s.n)}. ${esc(s.titolo)}">${t}</a>`;
  });

  const parole = h
    .replace(/\u0001\d+\u0001/g, ' ')
    .replace(/<svg[\s\S]*?<\/svg>/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .split(/\s+/)
    .filter(Boolean).length;

  // la punteggiatura che segue una formula in riga non deve andare a capo da sola
  h = h.replace(/\u0001(\d+)\u0001([.,;:!?)\u00bb]+)/g, (tutto, i, coda) => {
    const f = serbatoio[Number(i)];
    return f.startsWith('<div') ? tutto : `<span class="nb">${f}${coda}</span>`;
  });
  h = h.replace(/\u0001(\d+)\u0001/g, (_, i) => serbatoio[Number(i)]);
  const residui = h.match(/<\/?(parte|stazione|esperti|nota|vetrina|fig|numeri|numero|citazione|cue|widget|margine)\b[^>]*>/);
  if (residui) avviso(`${dove}: etichetta non trasformata ${residui[0]}`);

  return { html: h, citate, personeUsate: [...personeUsate], glossarioUsato: [...glossarioUsato], widget, parole, ancore, rimandi };
}
