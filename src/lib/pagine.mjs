// Generatori delle pagine.
import { MOSTRA, FILI, SALE, romano, due, fileSala } from '../mostra.mjs';
import { pagina, esc, glifi, anni } from './pagina.mjs';
import { formattaRif, chiaveOrdine, TIPI } from './fonti.mjs';
import { trasforma } from './trasforma.mjs';
export { ingresso } from './ingresso.mjs';
export { cercaPagina, indice } from './cerca.mjs';

const MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
const MESI3 = ['gen', 'feb', 'mar', 'apr', 'mag', 'giu', 'lug', 'ago', 'set', 'ott', 'nov', 'dic'];
export function dataBreve(d, lunga = false) {
  const m = /^(-?\d{1,4})(?:-(\d{2}))?(?:-(\d{2}))?$/.exec(String(d));
  if (!m) return String(d);
  const mesi = lunga ? MESI : MESI3;
  let t = m[1];
  if (m[2]) t = `${mesi[Number(m[2]) - 1]} ${t}`;
  if (m[3]) t = `${Number(m[3])}${Number(m[3]) === 1 ? '°' : ''} ${t}`;
  return t;
}
export const annoDi = (d) => Number(/^(-?\d{1,4})/.exec(String(d))[1]);
const vita = (p) => (p.nascita ? `${p.nascita}–${p.morte || ''}` : '');

const scriptWidget = (nomi, libDi) => {
  const lib = [];
  for (const n of nomi) for (const l of libDi(n)) if (!lib.includes(l)) lib.push(l);
  return [...lib.map((l) => `assets/js/lib/${l}.js`), ...nomi.map((n) => `assets/js/widgets/${n}.js`)];
};

function datiPopover(ctx, gUsati, pUsate) {
  const g = {};
  for (const id of gUsati) {
    const v = ctx.glossario.get(id);
    if (v) g[id] = { t: v.termine, d: v.def };
  }
  const p = {};
  for (const id of pUsate) {
    const v = ctx.persone.get(id);
    if (v) p[id] = { n: v.nome, a: vita(v), r: v.ruolo || '' };
  }
  return { g, p };
}

// ---------- sala ----------
export function sala(s, ctx) {
  const { base, sale, eventi, persone, rif, libDi } = ctx;
  const prec = sale.find((x) => x.n === s.n - 1);
  const succ = sale.find((x) => x.n === s.n + 1);
  const ev = eventi.filter((e) => e.sala === s.n);
  const vicine = { prec: prec ? base + fileSala(prec) : base + 'index.html', succ: succ ? base + fileSala(succ) : base + 'cronologia.html' };

  const firmaW = s.firma && s.firma.startsWith('widget:') ? s.firma.slice(7) : null;
  const firma = !s.firma
    ? ''
    : firmaW
      ? `<div class="firma firma-w"><div class="widget nuda" data-widget="${firmaW}" data-modo="firma" aria-hidden="true"></div></div>`
      : `<div class="firma" aria-hidden="true">${ctx.figura(s.firma)}</div>`;
  const testa = `
<header class="band muro sala-testa">
  <div class="wrap">
    <p class="occhiello"><span>Sala ${romano(s.n)} di ${romano(sale.length)}</span><span>${anni(s)}</span>${glifi(s.fili, { nomi: true })}</p>
    <div class="sala-titolo${s.firma ? ' con-firma' : ''}">
      <div class="sala-tt">
        <span class="num" aria-hidden="true">${romano(s.n)}</span>
        <h1><span class="vh">Sala ${romano(s.n)}. </span>${esc(s.titolo)}</h1>
        ${s.abstract ? `<p class="abstract">${s.abstract}</p>` : ''}
      </div>
      ${firma}
    </div>
  </div>
</header>`;

  if (!s.reso) {
    return pagina({
      titolo: `Sala ${romano(s.n)}. ${s.titolo}`,
      base,
      classe: `sala sala-${s.n}`,
      attiva: s.n,
      vicine,
      corpo: `${testa}<section class="band carta"><div class="wrap"><p class="lede">Questa sala è in allestimento.</p></div></section>`,
    });
  }

  const usateP = new Set(s.reso.personeUsate);
  const prot = (s.protagonisti || [])
    .map((id) => {
      const p = persone.get(id);
      if (!p) return ctx.avviso(`sala ${romano(s.n)}: protagonista mancante ${id}`), '';
      usateP.add(id);
      return `<a class="pe" href="${base}persone.html#p-${id}" data-p="${id}">${esc(p.nome)}</a>`;
    })
    .filter(Boolean)
    .join(', ');

  const nastro = ev.length
    ? `<div class="nastro"><h2 class="et">La sala in ordine di tempo</h2><ol>${ev
        .map((e) => {
          const dentro = `<time datetime="${e.data}">${e.quando || dataBreve(e.data)}</time><b>${e.titolo}</b>${glifi(e.fili)}`;
          const anc = e.ancora && s.reso.ancore.has(e.ancora) ? e.ancora : null;
          if (e.ancora && !anc) ctx.avviso(`evento ${e.id}: ancora inesistente #${e.ancora}`);
          return `<li class="ev t${e.tier || 2}">${anc ? `<a href="#${anc}">${dentro}</a>` : `<span>${dentro}</span>`}</li>`;
        })
        .join('')}</ol></div>`
    : '';

  const scheda = `
<section class="band carta2 scheda-sala">
  <div class="wrap">
    <div class="scheda-grid">
      ${prot ? `<div><h2 class="et">Protagonisti</h2><p>${prot}</p></div>` : ''}
      ${s.parole ? `<div><h2 class="et">Parole chiave</h2><p>${s.parole.map(esc).join(' · ')}</p></div>` : ''}
      <div><h2 class="et">La parete</h2><p><span class="tinta"><i style="background:${s.wall}"></i>${esc(s.tinta)}</span>. ${esc(s.tintaNota)}</p></div>
    </div>
    ${nastro}
  </div>
</section>`;

  // nel testo di congedo valgono i rimandi {s:N|…} e {s:N#ancora|…}, come nel corpo della sala
  const rimandiSala = (t) =>
    t.replace(/\{s:(\d+)(#[\w-]+)?\|([^}]+)\}/g, (_, n, anc, testo) => {
      const d = sale.find((x) => x.n === Number(n));
      if (!d) return ctx.avviso(`sala ${romano(s.n)}: congedo con sala inesistente {s:${n}}`), testo;
      return `<a class="vs" href="${base}${fileSala(d)}${anc || ''}" title="Sala ${romano(d.n)}. ${esc(d.titolo)}">${testo}</a>`;
    });

  const passaggio = `
<section class="band muro passaggio">
  <div class="wrap">
    ${s.eredita ? `<div class="pas-testo"><h2>${esc(s.ereditaTitolo || 'Che cosa esce da questa sala')}</h2>${rimandiSala(s.eredita)}</div>` : ''}
    <nav class="pas-nav" aria-label="Sala precedente e successiva">
      ${
        prec
          ? `<a class="pas-a pas-prec" href="${base}${fileSala(prec)}"><span class="pas-k">← Sala ${romano(prec.n)}</span><span class="pas-t">${esc(prec.titolo)}</span></a>`
          : `<a class="pas-a pas-prec" href="${base}index.html"><span class="pas-k">← Ingresso</span><span class="pas-t">La pianta della mostra</span></a>`
      }
      ${
        succ
          ? `<a class="pas-a pas-succ" href="${base}${fileSala(succ)}"><span class="pas-k">Sala ${romano(succ.n)} →</span><span class="pas-t">${esc(succ.titolo)}</span><span class="pas-s">${anni(succ)}</span></a>`
          : `<a class="pas-a pas-succ" href="${base}cronologia.html"><span class="pas-k">Uscita →</span><span class="pas-t">Tutta la cronologia</span></a>`
      }
    </nav>
  </div>
</section>`;

  const fonti = s.reso.citate.length
    ? `
<section class="band carta fonti-sala" id="fonti-sala">
  <div class="wrap">
    <h2>Fonti della sala</h2>
    <p class="piccolo">I numeri nel testo rimandano a questo elenco. Il segno ✓ indica un DOI controllato su Crossref. La bibliografia completa è nella pagina <a href="${base}fonti.html">Fonti</a>.</p>
    <ol class="fonti-l">${s.reso.citate.map((k) => `<li id="f-${k}">${formattaRif(rif.get(k))}</li>`).join('')}</ol>
  </div>
</section>`
    : '';

  return pagina({
    titolo: `Sala ${romano(s.n)}. ${s.titolo}`,
    descrizione: s.abstract ? s.abstract.replace(/<[^>]+>/g, '') : undefined,
    base,
    classe: `sala sala-${s.n}`,
    attiva: s.n,
    vicine,
    datiPagina: datiPopover(ctx, s.reso.glossarioUsato, [...usateP]),
    script: scriptWidget(firmaW && !s.reso.widget.includes(firmaW) ? [firmaW, ...s.reso.widget] : s.reso.widget, libDi),
    corpo: testa + scheda + s.reso.html + passaggio + fonti,
  });
}

// ---------- cronologia ----------
export function cronologia(ctx) {
  const { base, eventi, sale, rif, persone } = ctx;
  const decenni = new Map();
  for (const e of eventi) {
    const a = annoDi(e.data);
    const d = a < 1900 ? 'Ottocento' : `${Math.floor(a / 10) * 10}`;
    (decenni.get(d) || decenni.set(d, []).get(d)).push(e);
  }
  const voce = (e) => {
    const s = sale.find((x) => x.n === e.sala);
    const ancora = s && s.reso && e.ancora && s.reso.ancore.has(e.ancora) ? '#' + e.ancora : '';
    const chi = (e.persone || [])
      .map((id) => persone.get(id))
      .filter(Boolean)
      .map((p) => p.nome)
      .join(', ');
    const fonti = (e.rif || [])
      .map((k) => rif.get(k))
      .filter(Boolean)
      .map((r) => `<li>${formattaRif(r, { conNota: false })}</li>`)
      .join('');
    return `<li class="cr-e t${e.tier || 2} ${(e.fili || []).map((f) => 'f-' + f).join(' ')}" id="e-${e.id}" data-fili="${(e.fili || []).join(' ')}" data-tier="${e.tier || 2}" data-sala="${e.sala || ''}">
      <time datetime="${e.data}">${e.quando || dataBreve(e.data, true)}</time>
      <div class="cr-c">
        <h3>${e.titolo}${glifi(e.fili)}</h3>
        ${e.testo ? `<p>${e.testo}</p>` : ''}
        <p class="cr-m">${chi ? `<span>${esc(chi)}</span>` : ''}${
          s ? `<a class="sw-mini sala-${s.n}" href="${base}${fileSala(s)}${ancora}">Sala ${romano(s.n)} · ${esc(s.breve)}</a>` : ''
        }</p>
        ${fonti ? `<details class="cr-f"><summary>Fonti</summary><ul>${fonti}</ul></details>` : ''}
      </div>
    </li>`;
  };
  // panorama: tutti gli eventi come tacche su tre corsie, una per filo, su un asse di anni uguali
  const DA = 1860, FINO = 2030;
  const fraz = (d) => {
    const m = /^(-?\d{1,4})(?:-(\d{2}))?(?:-(\d{2}))?/.exec(String(d));
    return Number(m[1]) + (m[2] ? (Number(m[2]) - 1 + (m[3] ? (Number(m[3]) - 1) / 31 : 0.5)) / 12 : 0.5);
  };
  const px = (a) => (((a - DA) / (FINO - DA)) * 100).toFixed(2);
  const nudo = (h) => String(h).replace(/<[^>]+>/g, '');
  const haDec = (a) => decenni.has(a < 1900 ? 'Ottocento' : String(a));
  const panorama = `
    <div class="pano-scorri">
      <div class="pano" id="pano">
        <div class="pano-corsie" aria-hidden="true">
        ${Object.entries(FILI)
          .map(
            ([k, f]) => `<div class="pano-c pano-${k}"><span class="pano-n"><i>${f.glifo}</i> ${esc(f.breve)}</span><div class="pano-l">${eventi
              .filter((e) => (e.fili || []).includes(k))
              .map((e) => `<a class="pano-e t${e.tier || 2}" href="#e-${e.id}" tabindex="-1" style="left:${px(fraz(e.data))}%" data-t="${esc(nudo(e.quando || dataBreve(e.data)) + ' · ' + nudo(e.titolo))}"></a>`)
              .join('')}</div></div>`
          )
          .join('')}
        </div>
        <nav class="pano-asse" aria-label="Vai a un decennio"><span class="pano-n"></span><div class="pano-l">${Array.from({ length: (FINO - DA) / 10 }, (_, i) => DA + i * 10)
          .map((a) => {
            const id = a < 1900 ? 'Ottocento' : String(a);
            const grande = a % 20 === 0;
            return haDec(a) && (a >= 1900 || a === 1860)
              ? `<a class="${grande ? 'g' : 'p'}" href="#d-${id}" style="left:${px(a)}%">${a}</a>`
              : `<span class="${grande ? 'g' : 'p'}" style="left:${px(a)}%">${a}</span>`;
          })
          .join('')}</div></nav>
        <p class="pano-tip" id="panoTip" hidden></p>
      </div>
    </div>
    <p class="pano-nota">Ogni tacca è un evento, sulla corsia del suo filo: più è alta, più l’evento pesa. Gli anni sono tutti larghi uguale. Passa sulle corsie per leggere i titoli, tocca per andare all’evento.</p>`;
  const corpo = `
<header class="band muro pagina-testa">
  <div class="wrap">
    <p class="occhiello"><span>Cronologia generale</span><span>${annoDi(eventi[0]?.data || 1865)}–${annoDi(eventi.at(-1)?.data || 2026)}</span></p>
    <h1>Un secolo e mezzo, in ordine</h1>
    <p class="abstract">Tutti gli eventi della mostra su un’unica linea: ${eventi.length} tappe, ciascuna con il suo filo, la sua sala e le sue fonti. Usa i filtri per seguire un solo filo o per vedere soltanto l’essenziale.</p>
    ${panorama}
  </div>
</header>
<section class="band carta2 cr-filtri" id="filtri">
  <div class="wrap">
    <div class="filtri" role="group" aria-label="Filtra la cronologia">
      <div class="f-gr"><span class="et">Fili</span>
        ${Object.entries(FILI)
          .map(([k, f]) => `<button type="button" class="chip filo-${k}" data-filo="${k}" aria-pressed="true"><i aria-hidden="true">${f.glifo}</i> ${esc(f.nome)}</button>`)
          .join('')}
      </div>
      <div class="f-gr"><span class="et">Dettaglio</span>
        <button type="button" class="chip" data-tier="1" aria-pressed="false">Solo le svolte</button>
        <button type="button" class="chip" data-tier="2" aria-pressed="true">Le tappe principali</button>
        <button type="button" class="chip" data-tier="3" aria-pressed="false">Tutto</button>
      </div>
      <div class="f-gr f-cerca"><label class="et" for="crCerca">Cerca</label><input type="search" id="crCerca" placeholder="PCR, Fisher, 1977…" autocomplete="off"></div>
    </div>
    <p class="piccolo" id="crConta" aria-live="polite"></p>
  </div>
</section>
<section class="band carta cr">
  <div class="wrap">
    ${[...decenni.entries()]
      .map(
        ([d, lista]) => `<section class="cr-dec" id="d-${d}"><h2><span>${d === 'Ottocento' ? d : 'Anni ' + d}</span></h2><ol class="cr-l">${lista.map(voce).join('')}</ol></section>`
      )
      .join('')}
    <p class="cr-vuoto" id="crVuoto" hidden>Nessun evento con questi filtri.</p>
  </div>
</section>`;
  return pagina({
    titolo: 'Cronologia',
    descrizione: `Tutti gli eventi della mostra in ordine di tempo: ${eventi.length} tappe dal 1865 a oggi.`,
    base,
    classe: 'trasversale cronologia',
    voce: 'cronologia',
    corpo,
    script: ['assets/js/cronologia.js'],
  });
}

// ---------- persone ----------
export function personePagina(ctx) {
  const { base, persone, sale, personeIn } = ctx;
  const lista = [...persone.values()].sort((a, b) => (a.ordina || a.nome.split(' ').at(-1)).localeCompare(b.ordina || b.nome.split(' ').at(-1), 'it'));
  const scheda = (p) => {
    const dove = [...(personeIn.get(p.id) || [])].sort((a, b) => a - b).map((n) => sale.find((s) => s.n === n));
    return `<article class="pers ${(p.fili || []).map((f) => 'f-' + f).join(' ')}" id="p-${p.id}" data-fili="${(p.fili || []).join(' ')}">
      <header><h3>${esc(p.nome)}</h3><p class="pers-a">${vita(p)}${p.paese ? ` · ${esc(p.paese)}` : ''}</p></header>
      ${p.ruolo ? `<p class="pers-r">${p.ruolo}</p>` : ''}
      ${p.bio ? `<p>${p.bio}</p>` : ''}
      ${p.nobel ? `<p class="pers-n">Nobel ${esc(p.nobel)}</p>` : ''}
      <p class="pers-s">${glifi(p.fili || [])}${dove.map((s) => `<a class="sw-mini sala-${s.n}" href="${base}${fileSala(s)}">${romano(s.n)}</a>`).join('')}</p>
    </article>`;
  };
  const corpo = `
<header class="band muro pagina-testa">
  <div class="wrap">
    <p class="occhiello"><span>Persone</span><span>${lista.length} schede</span></p>
    <h1>Chi ha tenuto il filo</h1>
    <p class="abstract">Le persone che compaiono nelle sale, in ordine alfabetico. Nessun elenco del genere è completo: dietro quasi ogni nome ci sono tecnici, dottorandi e colleghi che le pubblicazioni dell’epoca non riportano.</p>
  </div>
</header>
<section class="band carta2 cr-filtri">
  <div class="wrap">
    <div class="filtri" role="group" aria-label="Filtra le persone">
      <div class="f-gr"><span class="et">Fili</span>
        ${Object.entries(FILI)
          .map(([k, f]) => `<button type="button" class="chip filo-${k}" data-filo="${k}" aria-pressed="true"><i aria-hidden="true">${f.glifo}</i> ${esc(f.nome)}</button>`)
          .join('')}
      </div>
      <div class="f-gr f-cerca"><label class="et" for="peCerca">Cerca</label><input type="search" id="peCerca" placeholder="Franklin, Nobel 1962, statistica…" autocomplete="off"></div>
    </div>
    <p class="piccolo" id="peConta" aria-live="polite"></p>
  </div>
</section>
<section class="band carta"><div class="wrap"><div class="pers-g" id="persG">${lista.map(scheda).join('')}</div></div></section>`;
  return pagina({ titolo: 'Persone', base, classe: 'trasversale persone', voce: 'persone', corpo, script: ['assets/js/elenchi.js'] });
}

// ---------- glossario ----------
export function glossarioPagina(ctx) {
  const { base, glossario, sale } = ctx;
  const lista = [...glossario.values()].sort((a, b) => a.termine.localeCompare(b.termine, 'it', { sensitivity: 'base' }));
  const lettere = [...new Set(lista.map((v) => v.termine.normalize('NFD')[0].toUpperCase()))];
  const corpo = `
<header class="band muro pagina-testa">
  <div class="wrap">
    <p class="occhiello"><span>Glossario</span><span>${lista.length} voci</span></p>
    <h1>Le parole del mestiere</h1>
    <p class="abstract">Definizioni brevi dei termini che nelle sale compaiono sottolineati. Dove serve, una riga in più per chi vuole il dettaglio tecnico.</p>
  </div>
</header>
<section class="band carta2 cr-filtri">
  <div class="wrap">
    <div class="filtri">
      <div class="f-gr f-lettere">${lettere.map((l) => `<a class="chip" href="#l-${l}">${l}</a>`).join('')}</div>
      <div class="f-gr f-cerca"><label class="et" for="glCerca">Cerca</label><input type="search" id="glCerca" placeholder="codone, p-value, contig…" autocomplete="off"></div>
    </div>
  </div>
</section>
<section class="band carta"><div class="wrap"><dl class="gloss" id="glossL">${lista
    .map((v, i) => {
      const L = v.termine.normalize('NFD')[0].toUpperCase();
      const primo = i === 0 || lista[i - 1].termine.normalize('NFD')[0].toUpperCase() !== L;
      const s = v._origini.find((o) => typeof o === 'number');
      const sl = s ? sale.find((x) => x.n === s) : null;
      return `<div class="gv" id="g-${v.id}"${primo ? ` data-l="${L}"` : ''}>${primo ? `<span class="gv-l" id="l-${L}" aria-hidden="true">${L}</span>` : ''}<dt>${v.termine}${
        v.en ? ` <span class="gv-en">${esc(v.en)}</span>` : ''
      }</dt><dd>${v.def}${v.piu ? ` <span class="gv-piu">${v.piu}</span>` : ''}${
        sl ? ` <a class="sw-mini sala-${sl.n}" href="${base}${fileSala(sl)}">${romano(sl.n)}</a>` : ''
      }</dd></div>`;
    })
    .join('')}</dl></div></section>`;
  return pagina({ titolo: 'Glossario', base, classe: 'trasversale glossario', voce: 'glossario', corpo, script: ['assets/js/elenchi.js'] });
}

// ---------- fonti ----------
export function fontiPagina(ctx) {
  const { base, rif, sale, citatiDa } = ctx;
  const lista = [...rif.values()].sort((a, b) => chiaveOrdine(a).localeCompare(chiaveOrdine(b), 'it'));
  const perTipo = {};
  for (const r of lista) perTipo[r.tipo || 'primaria'] = (perTipo[r.tipo || 'primaria'] || 0) + 1;
  const conDoi = lista.filter((r) => r.doi).length;
  const ok = lista.filter((r) => r.verificato && r.verificato.ok).length;
  const corpo = `
<header class="band muro pagina-testa">
  <div class="wrap">
    <p class="occhiello"><span>Fonti</span><span>${lista.length} riferimenti</span></p>
    <h1>Da dove viene ogni cosa</h1>
    <p class="abstract">La bibliografia completa della mostra. Dove esiste, è citato l’articolo originale: la nota di Watson e Crick, il tabulato di Dayhoff, il rapporto del Medical Research Council. Rassegne e libri di storia servono per il contesto e per le attribuzioni contese.</p>
  </div>
</header>
<section class="band carta2 cr-filtri">
  <div class="wrap">
    <div class="filtri" role="group" aria-label="Filtra le fonti">
      <div class="f-gr"><span class="et">Tipo</span>
        ${Object.entries(TIPI)
          .filter(([k]) => perTipo[k])
          .map(([k, t]) => `<button type="button" class="chip" data-tipo="${k}" aria-pressed="true">${t} <span class="chip-n">${perTipo[k]}</span></button>`)
          .join('')}
      </div>
      <div class="f-gr f-cerca"><label class="et" for="foCerca">Cerca</label><input type="search" id="foCerca" placeholder="Nature 1953, Sanger, bootstrap…" autocomplete="off"></div>
    </div>
    <p class="piccolo">${conDoi} riferimenti hanno un DOI; ${ok} sono stati controllati su Crossref (segno ✓): titolo e anno coincidono con quelli registrati dall’editore. <span id="foConta" aria-live="polite"></span></p>
  </div>
</section>
<section class="band carta"><div class="wrap"><ol class="fonti-l fonti-tutte" id="fontiL">${lista
    .map((r) => {
      const dove = [...(citatiDa.get(r.k) || [])].sort((a, b) => a - b).map((n) => sale.find((s) => s.n === n));
      return `<li id="f-${r.k}" data-tipo="${r.tipo || 'primaria'}"><span class="rf-t">${TIPI[r.tipo || 'primaria']}</span>${formattaRif(r)} <span class="rf-s">${dove
        .map((s) => `<a class="sw-mini sala-${s.n}" href="${base}${fileSala(s)}#f-${r.k}">${romano(s.n)}</a>`)
        .join('')}</span></li>`;
    })
    .join('')}</ol></div></section>`;
  return pagina({ titolo: 'Fonti', base, classe: 'trasversale fonti', voce: 'fonti', corpo, script: ['assets/js/elenchi.js'] });
}

// ---------- metodo ----------
export function metodo(ctx) {
  const { base } = ctx;
  let testo = '';
  try {
    testo = ctx.leggiPagina ? ctx.leggiPagina('metodo') : '';
  } catch {}
  const tutte = [...ctx.rif.values()];
  const cifre = { fonti: tutte.length, doi: tutte.filter((r) => r.doi).length, doiok: tutte.filter((r) => r.verificato && r.verificato.ok).length };
  const punti = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const sorgente = ctx.testoMetodo ? ctx.testoMetodo.replace(/\{\{(\w+)\}\}/g, (m, k) => (k in cifre ? punti(cifre[k]) : m)) : null;
  const reso = sorgente ? trasforma(sorgente, { ...ctx, sala: null }) : null;
  const corpo = `
<header class="band muro pagina-testa">
  <div class="wrap">
    <p class="occhiello"><span>Metodo e limiti</span></p>
    <h1>Come è fatta questa mostra</h1>
    <p class="abstract">Che cosa è stato verificato e come, che cosa è una simulazione, dove la storia è contesa, e che cosa manca.</p>
  </div>
</header>
${reso ? reso.html : '<section class="band carta"><div class="wrap"><p class="lede">Pagina in preparazione.</p></div></section>'}
${
  reso && reso.citate.length
    ? `<section class="band carta fonti-sala"><div class="wrap"><h2>Fonti di questa pagina</h2><ol class="fonti-l">${reso.citate
        .map((k) => `<li id="f-${k}">${formattaRif(ctx.rif.get(k))}</li>`)
        .join('')}</ol></div></section>`
    : ''
}`;
  return pagina({ titolo: 'Metodo e limiti', base, classe: 'trasversale metodo', voce: 'metodo', corpo, datiPagina: reso ? datiPopover(ctx, reso.glossarioUsato, reso.personeUsate) : null });
}
