// Formattazione delle fonti bibliografiche.
// Campi di una fonte:
//   k        chiave (es. 'watson1953a')
//   autori   'Watson J.D., Crick F.H.C.'   oppure   ente: 'International Human Genome Sequencing Consortium'
//   anno     1953
//   titolo   titolo dell'articolo, del libro o della pagina (in lingua originale)
//   sede     rivista o volume che la contiene (in corsivo); assente per i libri
//   vol, num, pagine
//   editore  per libri e rapporti
//   doi      senza prefisso; url per ciò che non ha DOI; pmid per gli articoli antichi senza DOI
//   consultato  'dicembre 2026', per le pagine web
//   tipo     'primaria' | 'rassegna' | 'storia' | 'dati' | 'libro' | 'web'
//   nota     una riga in italiano: perché conta, o un'avvertenza
import { esc } from './pagina.mjs';

export const TIPI = {
  primaria: 'Fonte primaria',
  rassegna: 'Rassegna',
  storia: 'Storia e testimonianze',
  dati: 'Dati e documenti',
  libro: 'Libro',
  web: 'Pagina web',
};

export const chiaveOrdine = (r) =>
  ((r.autori || r.ente || '') + ' ' + r.anno + ' ' + r.titolo)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

export function formattaRif(r, { conNota = true } = {}) {
  const chi = esc(r.autori || r.ente || '');
  const punto = (t) => (/[.?!]$/.test(t) ? t : t + '.');
  let h = `<span class="rf-a">${chi}</span> (${esc(r.anno)}). `;
  if (r.sede) {
    h += `${punto(esc(r.titolo))} <em>${esc(r.sede)}</em>`;
    if (r.vol) h += ` ${esc(r.vol)}`;
    if (r.num) h += `(${esc(r.num)})`;
    if (r.pagine) h += `, ${esc(r.pagine)}`;
    h += '.';
  } else {
    h += `<em>${punto(esc(r.titolo))}</em>`;
    if (r.editore) h += ` ${punto(esc(r.editore))}`;
  }
  if (r.doi) h += ` <a class="rf-doi" href="https://doi.org/${encodeURI(r.doi)}" rel="noopener">doi:${esc(r.doi)}</a>`;
  else if (r.url) h += ` <a class="rf-doi" href="${esc(r.url)}" rel="noopener">${esc(r.url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, ''))}</a>`;
  if (!r.doi && r.pmid) h += ` <a class="rf-doi" href="https://pubmed.ncbi.nlm.nih.gov/${esc(r.pmid)}/" rel="noopener">PMID ${esc(r.pmid)}</a>`;
  if (r.consultato) h += ` <span class="rf-c">Consultato: ${esc(r.consultato)}.</span>`;
  if (r.verificato && r.verificato.ok)
    h += ` <span class="rf-ok" title="DOI controllato su Crossref il ${esc(r.verificato.data)}: titolo e anno coincidono">✓</span>`;
  if (conNota && r.nota) h += ` <span class="rf-n">${r.nota}</span>`;
  return h;
}
