// Controlla i DOI della bibliografia contro i registri degli editori (Crossref; doi.org per gli altri).
// Per ogni fonte confronta titolo, anno e primo autore con quelli registrati.
//
//   node tools/verifica-doi.mjs              controlla le fonti nuove o cambiate
//   node tools/verifica-doi.mjs --tutti      ricontrolla tutto
//   node tools/verifica-doi.mjs --sala=4     solo le fonti definite nel file della sala 4
//   node tools/verifica-doi.mjs --cerca="Needleman Wunsch 1970 general method"
//                                            cerca un DOI a partire da autori, anno e titolo
//
// Il risultato finisce in src/dati/doi-verificati.json, che il build usa per il segno ✓.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const arg = Object.fromEntries(process.argv.slice(2).map((a) => { const i = a.indexOf('='); return i < 0 ? [a.replace(/^--/, ''), true] : [a.slice(2, i), a.slice(i + 1)]; }));
const UA = 'Moire/1.0 (mostra divulgativa; controllo bibliografico)';
const oggi = new Date().toISOString().slice(0, 10);

const piano = (t) =>
  String(t || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/<[^>]+>/g, ' ')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
function distanza(a, b) {
  // distanza di Levenshtein
  let riga = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const nuova = [i];
    for (let j = 1; j <= b.length; j++) nuova[j] = Math.min(riga[j] + 1, nuova[j - 1] + 1, riga[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    riga = nuova;
  }
  return riga[b.length];
}
function somiglianza(a, b) {
  const A = new Set(piano(a).split(' ').filter((w) => w.length > 2));
  const B = new Set(piano(b).split(' ').filter((w) => w.length > 2));
  if (!A.size || !B.size) return 0;
  let comuni = 0;
  for (const w of A) if (B.has(w)) comuni++;
  return comuni / Math.min(A.size, B.size);
}
async function json(url, accept = 'application/json') {
  for (let tentativo = 0; tentativo < 4; tentativo++) {
    try {
      const r = await fetch(url, { headers: { 'User-Agent': UA, Accept: accept }, redirect: 'follow', signal: AbortSignal.timeout(25000) });
      if (r.status === 404) return null;
      if (r.status === 429 || r.status >= 500) { await new Promise((ok) => setTimeout(ok, 1500 * (tentativo + 1))); continue; }
      if (!r.ok) return null;
      return await r.json();
    } catch { await new Promise((ok) => setTimeout(ok, 1200 * (tentativo + 1))); }
  }
  return undefined; // rete non disponibile
}
const annoDi = (m) => (m.issued || m['published-print'] || m['published-online'] || m.published || m.created || {})['date-parts']?.[0]?.[0];
async function registro(doi) {
  const c = await json(`https://api.crossref.org/works/${encodeURIComponent(doi)}`);
  if (c && c.message) {
    const m = c.message;
    const anni = ['published-print', 'published-online', 'issued', 'published'].map((k) => m[k]?.['date-parts']?.[0]?.[0]).filter(Boolean);
    return { titolo: [m.title?.[0], m.subtitle?.[0]].filter(Boolean).join(': '), anni, rivista: m['container-title']?.[0] || m.publisher, autore: m.author?.[0]?.family || m.author?.[0]?.name || '', vol: m.volume, pagine: m.page, registro: 'Crossref' };
  }
  if (c === undefined) return undefined;
  const d = await json(`https://doi.org/${encodeURI(doi)}`, 'application/vnd.citationstyles.csl+json');
  if (d && d.title) return { titolo: Array.isArray(d.title) ? d.title[0] : d.title, anni: [annoDi(d)].filter(Boolean), rivista: d['container-title'] || d.publisher, autore: d.author?.[0]?.family || d.author?.[0]?.literal || '', vol: d.volume, pagine: d.page, registro: 'doi.org' };
  return d === undefined ? undefined : null;
}

if (arg.cerca) {
  const r = await json(`https://api.crossref.org/works?rows=6&select=DOI,title,author,issued,container-title,volume,page,type&query.bibliographic=${encodeURIComponent(arg.cerca)}`);
  for (const m of r?.message?.items || [])
    console.log(`${m.DOI}\n   ${(m.author || []).slice(0, 3).map((a) => a.family).join(', ')} (${m.issued?.['date-parts']?.[0]?.[0]}) ${m.title?.[0]}\n   ${m['container-title']?.[0] || ''} ${m.volume || ''}, ${m.page || ''} [${m.type}]`);
  process.exit(0);
}

// raccoglie le fonti
const fonti = new Map();
const dir = path.join(ROOT, 'src', 'sale');
const file = fs.readdirSync(dir).filter((f) => f.endsWith('.data.mjs')).map((f) => path.join(dir, f));
if (fs.existsSync(path.join(ROOT, 'src/dati/comuni.mjs'))) file.push(path.join(ROOT, 'src/dati/comuni.mjs'));
for (const f of file) {
  if (arg.sala && !path.basename(f).startsWith(String(arg.sala).padStart(2, '0'))) continue;
  let m;
  try { m = (await import(pathToFileURL(f).href)).default; } catch (err) { console.log(`! ${path.basename(f)} non leggibile: ${String(err.message).split('\n')[0]}`); continue; }
  for (const r of m.rif || []) if (r.doi && !fonti.has(r.k)) fonti.set(r.k, r);
}
const fOut = path.join(ROOT, 'src/dati/doi-verificati.json');
fs.mkdirSync(path.dirname(fOut), { recursive: true });
const esito = fs.existsSync(fOut) ? JSON.parse(fs.readFileSync(fOut, 'utf8')) : {};
const firma = (r) => piano(`${r.titolo} ${r.anno} ${r.autori || r.ente || ''}`).slice(0, 200);

const coda = [...fonti.values()].filter((r) => arg.tutti || !esito[r.doi.toLowerCase()] || esito[r.doi.toLowerCase()].firma !== firma(r) || !esito[r.doi.toLowerCase()].ok);
let fatti = 0, male = 0, senzaRete = 0;
const toccati = new Set();
async function uno(r) {
  const k = r.doi.toLowerCase();
  toccati.add(k);
  const reg = await registro(r.doi);
  if (reg === undefined) { senzaRete++; return; }
  if (reg === null) {
    esito[k] = { ok: false, data: oggi, firma: firma(r), motivo: 'DOI inesistente' };
    console.log(`✗ ${r.k}: DOI inesistente ${r.doi}`);
    male++;
    return;
  }
  const sT = somiglianza(r.titolo, reg.titolo);
  const okAnno = !reg.anni.length || reg.anni.some((a) => Math.abs(a - Number(r.anno)) <= 1);
  // autoreRegistro: quando il registro mette in testa un altro nome (per esempio un consorzio), lo si dichiara nella fonte
  const primo = piano((r.autoreRegistro || r.autori || r.ente || '').split(/[ ,]/)[0]);
  // il registro a volte sbaglia una lettera nel cognome (Crossref scrive «Feulgren»): con cognomi di almeno
  // sei lettere si tollera una sola differenza, fermo restando che titolo e anno devono coincidere
  const cognomeReg = piano(reg.autore || '').split(' ')[0];
  const quasi = primo.length >= 6 && cognomeReg.length >= 6 && distanza(primo, cognomeReg) <= 1;
  const okAutore = !reg.autore || !primo || piano(reg.autore).includes(primo) || primo.includes(cognomeReg) || quasi;
  const ok = sT >= 0.6 && okAnno && okAutore;
  esito[k] = { ok, data: oggi, firma: firma(r), registro: reg.registro, titolo: reg.titolo, anni: reg.anni, rivista: reg.rivista, vol: reg.vol, pagine: reg.pagine };
  if (!ok) {
    male++;
    console.log(`✗ ${r.k} (${r.doi})\n    nostro:   ${r.autori || r.ente} (${r.anno}) ${r.titolo}\n    registro: ${reg.autore} (${reg.anni.join('/')}) ${reg.titolo} · ${reg.rivista || ''} ${reg.vol || ''}, ${reg.pagine || ''}\n    titolo ${sT.toFixed(2)}${okAnno ? '' : ', anno diverso'}${okAutore ? '' : ', autore diverso'}`);
  } else if (arg.dettagli) {
    const vp = [reg.vol && String(r.vol || '') !== String(reg.vol) ? `vol ${r.vol}≠${reg.vol}` : '', reg.pagine && r.pagine && piano(r.pagine).replace(/ /g, '') !== piano(reg.pagine).replace(/ /g, '') ? `pagine ${r.pagine}≠${reg.pagine}` : ''].filter(Boolean);
    if (vp.length) console.log(`~ ${r.k}: ${vp.join(', ')}`);
  }
  fatti++;
}
const lavoratori = Array.from({ length: 4 }, async () => { while (coda.length) await uno(coda.shift()); });
await Promise.all(lavoratori);
// si tolgono le voci di DOI che non compaiono più (solo in un controllo completo)
if (!arg.sala) {
  const vivi = new Set([...fonti.values()].map((r) => r.doi.toLowerCase()));
  for (const k of Object.keys(esito)) if (!vivi.has(k)) delete esito[k];
}
// si rilegge il file prima di scrivere: un altro controllo può averlo aggiornato nel frattempo
if (arg.sala && fs.existsSync(fOut)) {
  const fresco = JSON.parse(fs.readFileSync(fOut, 'utf8'));
  for (const [k, v] of Object.entries(fresco)) if (!toccati.has(k)) esito[k] = v;
}
fs.writeFileSync(fOut, JSON.stringify(Object.fromEntries(Object.entries(esito).sort()), null, 1) + '\n');
const tot = [...fonti.values()].length;
const buoni = [...fonti.values()].filter((r) => esito[r.doi.toLowerCase()]?.ok).length;
console.log(`DOI: ${tot} in elenco, ${buoni} confermati, ${tot - buoni} da sistemare${senzaRete ? `, ${senzaRete} non controllati per problemi di rete` : ''}.`);
process.exit(male ? 1 : 0);
