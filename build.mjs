// Moire: costruzione della mostra.
// Legge i contenuti in src/ e scrive pagine statiche nella radice del progetto.
// Uso: node build.mjs            (tutto)
//      node build.mjs --sala=4   (solo una sala, più veloce mentre si scrive)

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import temml from 'temml';
import { MOSTRA, FILI, SALE, romano, due, fileSala } from './src/mostra.mjs';
import { pagina, esc, glifi } from './src/lib/pagina.mjs';
import { trasforma } from './src/lib/trasforma.mjs';
import { formattaRif, chiaveOrdine } from './src/lib/fonti.mjs';
import * as P from './src/lib/pagine.mjs';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.join(ROOT, 'src');
const arg = Object.fromEntries(process.argv.slice(2).map((a) => a.replace(/^--/, '').split('=')));
const soloSala = arg.sala ? Number(arg.sala) : null;

const leggi = (p) => fs.readFileSync(p, 'utf8');
const esiste = (p) => fs.existsSync(p);
const scrivi = (rel, testo) => {
  const p = path.join(ROOT, rel);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, testo);
};
const avvisi = [];
const avviso = (m) => avvisi.push(m);

// ---------- 1. dati ----------
const persone = new Map();
const rif = new Map();
const glossario = new Map();
const eventi = [];
const sale = [];

function unisci(mappa, voce, chiave, origine, tipo) {
  const k = voce[chiave];
  if (!k) return avviso(`${tipo} senza ${chiave} in ${origine}`);
  if (mappa.has(k)) {
    const v = mappa.get(k);
    // due definizioni diverse sotto la stessa chiave sono quasi sempre un errore
    if (tipo === 'fonte' && voce.doi && v.doi && voce.doi.toLowerCase() !== v.doi.toLowerCase()) avviso(`fonte ${k}: chiave usata per due lavori diversi (sale ${v._origini.join(', ')} e ${origine})`);
    if (tipo === 'fonte' && voce.titolo && v.titolo && voce.titolo.slice(0, 24).toLowerCase() !== v.titolo.slice(0, 24).toLowerCase()) avviso(`fonte ${k}: titoli diversi tra le sale ${v._origini.join(', ')} e ${origine}`);
    if (tipo === 'persona' && voce.nascita && v.nascita && voce.nascita !== v.nascita) avviso(`persona ${k}: anni di nascita diversi tra le sale ${v._origini.join(', ')} e ${origine}`);
    // la prima definizione vince; i campi mancanti si completano
    for (const [c, val] of Object.entries(voce)) if (v[c] == null || v[c] === '') v[c] = val;
    v._origini.push(origine);
  } else mappa.set(k, { ...voce, _origini: [origine] });
}

async function caricaDati(file, origine) {
  let m;
  try {
    m = (await import(pathToFileURL(file).href + `?t=${Date.now()}`)).default;
  } catch (err) {
    // un file a metà scrittura non deve fermare le altre sale
    avviso(`dati non leggibili in ${path.basename(file)}: ${String(err.message).split('\n')[0]}`);
    return {};
  }
  for (const p of m.persone || []) unisci(persone, p, 'id', origine, 'persona');
  for (const r of m.rif || []) unisci(rif, r, 'k', origine, 'fonte');
  for (const g of m.glossario || []) unisci(glossario, g, 'id', origine, 'voce di glossario');
  for (const e of m.eventi || []) eventi.push({ ...e, sala: e.sala ?? (typeof origine === 'number' ? origine : null) });
  return m;
}

for (const s of SALE) {
  const fd = path.join(SRC, 'sale', `${due(s.n)}.data.mjs`);
  const fh = path.join(SRC, 'sale', `${due(s.n)}.html`);
  const dati = esiste(fd) ? await caricaDati(fd, s.n) : {};
  sale.push({ ...s, ...(dati.meta || {}), corpo: esiste(fh) ? leggi(fh) : null, pronta: esiste(fh) });
}
if (esiste(path.join(SRC, 'dati', 'comuni.mjs'))) await caricaDati(path.join(SRC, 'dati', 'comuni.mjs'), 'comuni');

// verifiche DOI salvate (tools/verifica-doi.mjs)
const fv = path.join(SRC, 'dati', 'doi-verificati.json');
const verificati = esiste(fv) ? JSON.parse(leggi(fv)) : {};

// ---------- 2. controlli sui dati ----------
const ANNO = /^(-?\d{1,4})(?:-(\d{2}))?(?:-(\d{2}))?$/;
for (const e of eventi) {
  if (!e.id) avviso(`evento senza id: ${e.titolo}`);
  if (!ANNO.test(String(e.data))) avviso(`evento ${e.id}: data non valida "${e.data}"`);
  for (const f of e.fili || []) if (!FILI[f]) avviso(`evento ${e.id}: filo sconosciuto ${f}`);
  if (!(e.fili || []).length) avviso(`evento ${e.id}: nessun filo`);
  for (const k of e.rif || []) if (!rif.has(k)) avviso(`evento ${e.id}: fonte mancante ${k}`);
  for (const p of e.persone || []) if (!persone.has(p)) avviso(`evento ${e.id}: persona mancante ${p}`);
}
{
  const visti = new Set();
  for (const e of eventi) {
    if (visti.has(e.id)) avviso(`evento duplicato: ${e.id}`);
    visti.add(e.id);
  }
}
const valData = (d) => {
  const m = ANNO.exec(String(d));
  return m ? Number(m[1]) + (m[2] ? (Number(m[2]) - 1) / 12 : 0) + (m[3] ? (Number(m[3]) - 1) / 372 : 0) : 0;
};
eventi.sort((a, b) => valData(a.data) - valData(b.data) || (a.tier || 2) - (b.tier || 2));
for (const r of rif.values()) {
  if (!r.autori && !r.ente) avviso(`fonte ${r.k}: senza autori`);
  if (!r.anno) avviso(`fonte ${r.k}: senza anno`);
  if (!r.titolo) avviso(`fonte ${r.k}: senza titolo`);
  if (r.doi && !/^10\.\d{4,9}\/\S+$/.test(r.doi)) avviso(`fonte ${r.k}: DOI malformato ${r.doi}`);
  r.verificato = r.doi ? verificati[r.doi.toLowerCase()] || null : null;
}

// ---------- 3. matematica ----------
const cacheMath = new Map();
function math(tex, display) {
  const k = (display ? 'D' : 'I') + tex;
  if (!cacheMath.has(k)) {
    try {
      cacheMath.set(k, temml.renderToString(tex, { displayMode: display, throwOnError: true }));
    } catch (err) {
      avviso(`formula non valida: ${tex.slice(0, 60)}… (${err.message.slice(0, 80)})`);
      cacheMath.set(k, `<code>${esc(tex)}</code>`);
    }
  }
  return cacheMath.get(k);
}

// ---------- 4. figure e widget ----------
const figura = (nome) => {
  const f = path.join(SRC, 'figure', nome + '.svg');
  if (!esiste(f)) {
    avviso(`figura mancante: ${nome}`);
    return '';
  }
  return leggi(f).replace(/<\?xml[^>]*\?>/, '').trim();
};
const widgetDisponibili = new Set(
  esiste(path.join(SRC, 'widgets')) ? fs.readdirSync(path.join(SRC, 'widgets')).filter((f) => f.endsWith('.js')).map((f) => f.slice(0, -3)) : []
);
const libDi = (nome) => {
  const f = path.join(SRC, 'widgets', nome + '.js');
  if (!esiste(f)) return []; // la vetrina mancante è già segnalata tra gli avvisi
  const t = leggi(f);
  const m = /^\/\/\s*@richiede\s+(.+)$/m.exec(t);
  return m ? m[1].trim().split(/[\s,]+/) : [];
};

const fm = path.join(SRC, 'pagine', 'metodo.html');
const ctxBase = { persone, rif, glossario, sale, eventi, math, figura, widgetDisponibili, avviso, FILI, SALE: sale, testoMetodo: esiste(fm) ? leggi(fm) : null };

// ---------- 5. pagine delle sale ----------
const citatiDa = new Map(); // chiave fonte -> insieme di sale
const personeIn = new Map(); // id persona -> insieme di sale
const segna = (mappa, k, n) => (mappa.get(k) || mappa.set(k, new Set()).get(k)).add(n);
const statistiche = [];

for (const s of sale) {
  for (const e of eventi.filter((e) => e.sala === s.n)) {
    for (const k of e.rif || []) segna(citatiDa, k, s.n);
    for (const p of e.persone || []) segna(personeIn, p, s.n);
  }
  for (const p of s.protagonisti || []) if (persone.has(p)) segna(personeIn, p, s.n);
  let reso = null;
  if (s.corpo) {
    try {
      reso = trasforma(s.corpo, { ...ctxBase, base: '../', sala: s });
    } catch (err) {
      avviso(`sala ${romano(s.n)}: testo non trasformabile (${String(err.message).split('\n')[0]})`);
    }
    if (!reso) continue;
    for (const k of reso.citate) segna(citatiDa, k, s.n);
    for (const p of reso.personeUsate) segna(personeIn, p, s.n);
    statistiche.push({ n: s.n, parole: reso.parole, fonti: reso.citate.length, widget: reso.widget.length });
  }
  s.reso = reso;
}

// rimandi tra sale: l'ancora deve esistere nella sala di arrivo (se quella sala è già scritta)
for (const s of sale) {
  for (const r of s.reso?.rimandi || []) {
    const arrivo = sale.find((x) => x.n === r.sala);
    if (arrivo?.reso && r.ancora && !arrivo.reso.ancore.has(r.ancora)) avviso(`sala ${romano(s.n)}: il rimando {s:${r.sala}#${r.ancora}} non trova la stazione`);
  }
}

for (const s of sale) {
  if (soloSala && s.n !== soloSala) continue;
  const html = P.sala(s, { ...ctxBase, base: '../', libDi });
  scrivi(fileSala(s), html);
}

// ---------- 6. pagine trasversali ----------
if (!soloSala) {
  const ctx = { ...ctxBase, base: '', citatiDa, personeIn, libDi, verificati };
  scrivi('index.html', P.ingresso(ctx));
  scrivi('cronologia.html', P.cronologia(ctx));
  scrivi('persone.html', P.personePagina(ctx));
  scrivi('glossario.html', P.glossarioPagina(ctx));
  scrivi('fonti.html', P.fontiPagina(ctx));
  scrivi('metodo.html', P.metodo(ctx));
  scrivi('cerca.html', P.cercaPagina(ctx));
  scrivi('assets/js/indice.js', '/* Indice della ricerca: generato da build.mjs, non si modifica a mano. */\nwindow.MoireIndice = ' + JSON.stringify(P.indice(ctx)).replace(/</g, '\\u003c') + ';\n');
}

// ---------- 7. risorse ----------
function copia(da, a, filtro = () => true) {
  if (!esiste(da)) return;
  fs.mkdirSync(a, { recursive: true });
  for (const f of fs.readdirSync(da)) if (filtro(f) && fs.statSync(path.join(da, f)).isFile()) fs.copyFileSync(path.join(da, f), path.join(a, f));
}
copia(path.join(SRC, 'css'), path.join(ROOT, 'assets/css'));
copia(path.join(SRC, 'js'), path.join(ROOT, 'assets/js'));
copia(path.join(SRC, 'js', 'lib'), path.join(ROOT, 'assets/js/lib'));
copia(path.join(SRC, 'widgets'), path.join(ROOT, 'assets/js/widgets'), (f) => f.endsWith('.js'));
copia(path.join(SRC, 'fonts'), path.join(ROOT, 'assets/fonts'));
// il CSS dei temi delle sale è generato dal registro
scrivi(
  'assets/css/sale.css',
  sale
    .map(
      (s) =>
        `.sala-${s.n}{--wall:${s.wall};--on:${s.on};--on2:${s.on2};--acc:${s.acc};--luce:${s.luce}}`
    )
    .join('\n') + '\n'
);

// ---------- 8. rapporto ----------
const inutilizzate = [...rif.keys()].filter((k) => !citatiDa.has(k));
if (!soloSala && inutilizzate.length) avviso(`fonti mai citate: ${inutilizzate.join(', ')}`);
const pronte = sale.filter((s) => s.pronta).length;
console.log(
  `Moire: ${pronte}/${sale.length} sale, ${eventi.length} eventi, ${persone.size} persone, ${rif.size} fonti, ${glossario.size} voci di glossario`
);
if (statistiche.length)
  console.log(statistiche.map((s) => `  sala ${romano(s.n)}: ${s.parole} parole, ${s.fonti} fonti, ${s.widget} widget`).join('\n'));
const conDoi = [...rif.values()].filter((r) => r.doi);
console.log(`  DOI: ${conDoi.length}, verificati: ${conDoi.filter((r) => r.verificato && r.verificato.ok).length}`);
// con --sala=N si mostrano solo gli avvisi che riguardano quella sala
const riguarda = (m, n) => {
  let x;
  if ((x = /^sala ([IVXL]+)\b/.exec(m))) return x[1] === romano(n);
  if ((x = /^evento ([\w-]+):/.exec(m))) return eventi.some((e) => e.id === x[1] && e.sala === n);
  if ((x = /^fonte ([\w-]+):/.exec(m))) return !!rif.get(x[1])?._origini.includes(n);
  if ((x = /^persona ([\w-]+):/.exec(m))) return !!persone.get(x[1])?._origini.includes(n);
  if ((x = /^(?:figura mancante: |dati non leggibili in )(\d\d)/.exec(m))) return Number(x[1]) === n;
  return true;
};
const unici = [...new Set(avvisi)];
const mostrati = soloSala ? unici.filter((m) => riguarda(m, soloSala)) : unici;
if (soloSala && unici.length > mostrati.length) console.log(`  (${unici.length - mostrati.length} avvisi di altre sale non mostrati)`);
if (mostrati.length) {
  console.log(`\n${mostrati.length} avvisi:`);
  for (const a of mostrati) console.log('  ! ' + a);
  if (arg.severo) process.exit(1);
}
