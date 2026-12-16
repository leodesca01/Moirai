// Guscio comune a tutte le pagine: testata, striscia delle sale, piè di pagina.
import { MOSTRA, FILI, SALE, romano, fileSala } from '../mostra.mjs';

export const esc = (s) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

export const glifi = (fili = [], { nomi = false } = {}) =>
  `<span class="fili">${fili
    .map(
      (f) =>
        `<span class="filo filo-${f}" title="${esc(FILI[f].nome)}: ${esc(FILI[f].disciplina)}"><i aria-hidden="true">${FILI[f].glifo}</i>${
          nomi ? `<span>${esc(FILI[f].breve)}</span>` : `<span class="vh">${esc(FILI[f].breve)}</span>`
        }</span>`
    )
    .join('')}</span>`;

export const anni = (s) => `${s.da}–${s.a >= 2026 ? 'oggi' : s.a}`;

const ICONA =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='6' fill='%230E1012'/%3E%3Ccircle cx='9' cy='16' r='4' fill='%23E5486B'/%3E%3Crect x='14' y='12' width='8' height='8' fill='%235B8DEF' transform='translate(-2 0)'/%3E%3Cpath d='M26 12l4 8h-8z' fill='%23E2A91C' transform='translate(-2 0)'/%3E%3C/svg%3E";

export function striscia(base, attiva) {
  return `<ol class="striscia" aria-label="Le sale della mostra">${SALE.map(
    (s) =>
      `<li><a href="${base}${fileSala(s)}" class="sw sala-${s.n}"${s.n === attiva ? ' aria-current="page"' : ''} title="Sala ${romano(s.n)}. ${esc(
        s.titolo
      )}, ${anni(s)}"><span class="sw-n">${romano(s.n)}</span><span class="sw-t">${esc(s.breve)}</span></a></li>`
  ).join('')}</ol>`;
}

export function pagina({ titolo, descrizione, base = '', classe = '', corpo, script = [], attiva = null, voce = '', datiPagina = null, vicine = null }) {
  const t = titolo ? `${titolo} · ${MOSTRA.titolo}` : `${MOSTRA.titolo}. ${MOSTRA.sottotitolo}`;
  const link = (href, testo, k) => `<li><a href="${base}${href}"${voce === k ? ' aria-current="page"' : ''}>${testo}</a></li>`;
  return `<!DOCTYPE html>
<html lang="it">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(t)}</title>
<meta name="description" content="${esc(descrizione || MOSTRA.descrizione)}">
<meta name="color-scheme" content="light">
<meta property="og:title" content="${esc(t)}">
<meta property="og:description" content="${esc(descrizione || MOSTRA.descrizione)}">
<meta property="og:type" content="website">
<link rel="icon" href="${ICONA}">
<link rel="stylesheet" href="${base}assets/fonts/fonts.css">
<link rel="stylesheet" href="${base}assets/css/moire.css">
<link rel="stylesheet" href="${base}assets/css/sale.css">
</head>
<body class="${classe}"${vicine ? ` data-prec="${vicine.prec || ''}" data-succ="${vicine.succ || ''}"` : ''}>
<a class="salta" href="#contenuto">Salta al contenuto</a>
<header class="testata">
  <nav class="nav" aria-label="Navigazione della mostra">
    <a class="brand" href="${base}index.html" aria-label="Moire, ingresso della mostra">Moire</a>
    <ul class="voci">
      ${link('index.html#pianta', 'Pianta', 'pianta')}
      ${link('cronologia.html', 'Cronologia', 'cronologia')}
      ${link('persone.html', 'Persone', 'persone')}
      ${link('glossario.html', 'Glossario', 'glossario')}
      ${link('fonti.html', 'Fonti', 'fonti')}
      ${link('metodo.html', 'Metodo', 'metodo')}
      ${link('cerca.html', 'Cerca', 'cerca')}
    </ul>
    <div class="leve">
      <button type="button" class="leva" id="levaEsperti" aria-pressed="false" title="Apre in ogni sala gli approfondimenti con formule e dettagli tecnici">Livello esperto</button>
      <button type="button" class="leva" id="levaGuida" aria-pressed="false" title="Mostra i suggerimenti per chi accompagna un gruppo; le frecce ← → cambiano sala">Per chi guida</button>
    </div>
  </nav>
  ${striscia(base, attiva)}
</header>
<main id="contenuto">
${corpo}
</main>
<footer class="piede">
  <div class="wrap piede-in">
    <div>
      <p class="piede-brand">Moire</p>
      <p>${esc(MOSTRA.sottotitolo)}.</p>
      <p class="piede-nota">Mostra divulgativa. Ogni affermazione rimanda alla sua fonte; le simulazioni sono dichiarate come tali. Aggiornata al ${new Date(
        MOSTRA.aggiornata
      ).toLocaleDateString('it-IT', { day: 'numeric', month: 'long', year: 'numeric' })}.</p>
    </div>
    <ul class="piede-voci">
      <li><a href="${base}index.html">Ingresso</a></li>
      <li><a href="${base}cronologia.html">Cronologia</a></li>
      <li><a href="${base}persone.html">Persone</a></li>
      <li><a href="${base}glossario.html">Glossario</a></li>
      <li><a href="${base}fonti.html">Fonti</a></li>
      <li><a href="${base}metodo.html">Metodo e limiti</a></li>
      <li><a href="${base}cerca.html">Cerca</a></li>
    </ul>
  </div>
</footer>
<div class="scheda-volante" id="schedaVolante" role="dialog" aria-live="polite" hidden></div>
${datiPagina ? `<script type="application/json" id="datiPagina">${JSON.stringify(datiPagina).replace(/</g, '\\u003c')}</script>` : ''}
<script src="${base}assets/js/moire.js"></script>
${script.map((s) => `<script src="${base}${s}"></script>`).join('\n')}
</body>
</html>
`;
}
