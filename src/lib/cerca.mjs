// Ricerca in tutta la mostra: l'indice (stazioni, vetrine, eventi, persone, voci) e la pagina che lo interroga.
import { romano, fileSala } from '../mostra.mjs';
import { pagina } from './pagina.mjs';

const nudo = (h) =>
  String(h || '')
    .replace(/<math[\s\S]*?<\/math>/g, ' ')
    .replace(/<(script|style|noscript)[\s\S]*?<\/\1>/g, ' ')
    .replace(/<sup class="cit"[\s\S]*?<\/sup>/g, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

// Ogni voce: k tipo, t titolo, h indirizzo, n sala, q data o sottotitolo, x testo.
export function indice(ctx) {
  const { sale, eventi, persone, glossario } = ctx;
  const voci = [];
  for (const s of sale) {
    if (!s.reso) continue;
    const file = fileSala(s);
    voci.push({ k: 'a', t: `Sala ${romano(s.n)}. ${s.titolo}`, h: file, n: s.n, q: `${s.da}–${s.a >= 2026 ? 'oggi' : s.a}`, x: nudo(s.abstract) + ' ' + (s.parole || []).join(', ') });
    for (const m of s.reso.html.matchAll(/<article class="st" id="([^"]+)">([\s\S]*?)<\/article>/g)) {
      const quando = nudo((/<p class="st-quando">([\s\S]*?)<\/p>/.exec(m[2]) || [])[1]);
      const titolo = nudo((/<h3>([\s\S]*?)<\/h3>/.exec(m[2]) || [])[1]);
      const testo = nudo(m[2].replace(/<div class="st-rail">[\s\S]*?<\/div>/, '').replace(/<h3>[\s\S]*?<\/h3>/, ''));
      voci.push({ k: 's', t: titolo, h: `${file}#${m[1]}`, n: s.n, q: quando, x: testo });
    }
    for (const m of s.reso.html.matchAll(/<section class="band vetrina" id="([^"]+)">([\s\S]*?)<\/section>/g)) {
      const titolo = nudo((/<h2[^>]*>([\s\S]*?)<\/h2>/.exec(m[2]) || [])[1]);
      if (titolo) voci.push({ k: 'v', t: titolo, h: `${file}#${m[1]}`, n: s.n, q: 'vetrina interattiva', x: nudo(m[2].replace(/<header[\s\S]*?<\/header>/, '')) });
    }
  }
  const mesi = ['gen', 'feb', 'mar', 'apr', 'mag', 'giu', 'lug', 'ago', 'set', 'ott', 'nov', 'dic'];
  const data = (d) => {
    const m = /^(-?\d{1,4})(?:-(\d{2}))?(?:-(\d{2}))?$/.exec(String(d));
    return m ? `${m[3] ? Number(m[3]) + ' ' : ''}${m[2] ? mesi[Number(m[2]) - 1] + ' ' : ''}${m[1]}` : String(d);
  };
  for (const e of eventi) {
    const chi = (e.persone || []).map((id) => persone.get(id)?.nome).filter(Boolean).join(', ');
    voci.push({ k: 'e', t: nudo(e.titolo), h: `cronologia.html#e-${e.id}`, n: e.sala || 0, q: nudo(e.quando) || data(e.data), x: nudo(e.testo) + (chi ? ' ' + chi : '') });
  }
  for (const p of persone.values()) {
    voci.push({ k: 'p', t: p.nome, h: `persone.html#p-${p.id}`, n: 0, q: p.nascita ? `${p.nascita}–${p.morte || ''}` : '', x: nudo([p.ruolo, p.bio, p.nobel ? 'Nobel ' + p.nobel : '', p.paese].filter(Boolean).join('. ')) });
  }
  for (const g of glossario.values()) {
    voci.push({ k: 'g', t: nudo(g.termine), h: `glossario.html#g-${g.id}`, n: 0, q: g.en || '', x: nudo(g.def + ' ' + (g.piu || '')) });
  }
  return voci;
}

export function cercaPagina(ctx) {
  const { base, sale } = ctx;
  const corpo = `
<header class="band muro pagina-testa cerca-testa">
  <div class="wrap">
    <p class="occhiello"><span>Cerca</span><span>in tutte le sale</span></p>
    <h1><label for="cercaQ">Cerca nella mostra</label></h1>
    <div class="cerca-campo"><input type="search" id="cercaQ" placeholder="Franklin, bootstrap, PCR, 1977, valore p…" autocomplete="off" spellcheck="false" autofocus></div>
    <p class="abstract" id="cercaStato" aria-live="polite">La ricerca guarda nel testo delle stazioni, negli eventi della cronologia, nelle schede delle persone e nel glossario.</p>
  </div>
</header>
<section class="band carta2 cr-filtri" id="cercaFiltri" hidden>
  <div class="wrap">
    <div class="filtri" role="group" aria-label="Limita i risultati a un tipo">
      <div class="f-gr" id="cercaTipi"></div>
    </div>
  </div>
</section>
<section class="band carta cerca-ris">
  <div class="wrap">
    <ol class="ris-l" id="cercaRis"></ol>
    <div id="cercaVuoto" class="cerca-vuoto">
      <p class="et">Per cominciare</p>
      <p class="cerca-prove">${['Rosalind Franklin', 'verosimiglianza', 'BLAST', 'eugenetica', 'CRISPR', 'riproducibilità', 'Dayhoff', '1953']
        .map((q) => `<a class="chip" href="?q=${encodeURIComponent(q)}" data-q="${q}">${q}</a>`)
        .join(' ')}</p>
    </div>
    <noscript><p class="lede">La ricerca ha bisogno di JavaScript. Senza, si possono usare la <a href="${base}cronologia.html">cronologia</a>, le <a href="${base}persone.html">persone</a> e il <a href="${base}glossario.html">glossario</a>.</p></noscript>
  </div>
</section>`;
  return pagina({
    titolo: 'Cerca',
    descrizione: 'Ricerca nel testo di tutte le sale, nella cronologia, nelle schede delle persone e nel glossario.',
    base,
    classe: 'trasversale cerca',
    voce: 'cerca',
    corpo,
    datiPagina: { g: {}, p: {}, sale: Object.fromEntries(sale.map((s) => [s.n, { r: romano(s.n), b: s.breve }])) },
    script: ['assets/js/indice.js', 'assets/js/cerca.js'],
  });
}
