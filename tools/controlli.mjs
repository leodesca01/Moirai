// Controlli sulle pagine costruite: collegamenti, ancore, errori in console, vetrine, resa su schermo largo e stretto.
//
//   node tools/controlli.mjs                 tutte le pagine
//   node tools/controlli.mjs --sala=4        una sola sala
//   node tools/controlli.mjs --pagina=cronologia.html
//   node tools/controlli.mjs --foto=CARTELLA salva anche le immagini delle pagine (1280 e 390 px di larghezza)
//   node tools/controlli.mjs --statici       solo i controlli che non richiedono un browser
//
// I controlli nel browser usano Playwright, se è installato (qui o in NODE_PATH). Senza, si fermano a quelli statici.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const arg = Object.fromEntries(process.argv.slice(2).map((a) => { const i = a.indexOf('='); return i < 0 ? [a.replace(/^--/, ''), true] : [a.slice(2, i), a.slice(i + 1)]; }));
const problemi = [];
const segnala = (pagina, testo) => problemi.push(`${pagina}: ${testo}`);

// ---------- quali pagine ----------
let pagine = fs.readdirSync(ROOT).filter((f) => f.endsWith('.html'));
if (fs.existsSync(path.join(ROOT, 'sale'))) pagine.push(...fs.readdirSync(path.join(ROOT, 'sale')).filter((f) => f.endsWith('.html')).map((f) => 'sale/' + f));
const tutte = [...pagine];
if (arg.sala) pagine = pagine.filter((p) => p.startsWith(`sale/${String(arg.sala).padStart(2, '0')}-`));
if (arg.pagina) pagine = pagine.filter((p) => p === arg.pagina);
if (!pagine.length) { console.log('Nessuna pagina da controllare.'); process.exit(1); }

// ---------- controlli statici ----------
const testo = new Map(tutte.map((p) => [p, fs.readFileSync(path.join(ROOT, p), 'utf8')]));
const idDi = new Map([...testo].map(([p, h]) => [p, new Set([...h.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]))]));
for (const p of pagine) {
  const h = testo.get(p);
  const visti = new Set();
  for (const m of h.matchAll(/\sid="([^"]+)"/g)) { if (visti.has(m[1])) segnala(p, `id ripetuto "${m[1]}"`); visti.add(m[1]); }
  for (const m of h.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
    const u = m[1];
    if (/^(https?:|mailto:|data:|#$)/.test(u)) continue;
    const [percorso, ancora] = u.split('#');
    const file = percorso.split('?')[0]; // la parte dopo ? la legge la pagina di arrivo
    const bersaglio = file ? path.posix.normalize(path.posix.join(path.posix.dirname(p), file)) : p;
    if (file && !fs.existsSync(path.join(ROOT, bersaglio))) { segnala(p, `collegamento rotto: ${u}`); continue; }
    if (ancora && bersaglio.endsWith('.html') && idDi.has(bersaglio) && !idDi.get(bersaglio).has(decodeURIComponent(ancora))) segnala(p, `ancora inesistente: ${u}`);
  }
  const senzaCodice = h.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<style[\s\S]*?<\/style>/g, '').replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/<math[\s\S]*?<\/math>/g, '');
  for (const [re, che] of [[/\[\[[^\]]*\]\]/, 'rimando a una fonte non trasformato'], [/\{[gps]:[^}]*\}/, 'abbreviazione non trasformata'], [/\\\(|\\\[/, 'formula non trasformata'], [/class="cit-manca"/, 'fonte mancante nel testo']]) {
    const m = re.exec(senzaCodice);
    if (m) segnala(p, `${che}: ${m[0].slice(0, 50)}`);
  }
  if (/[^\s(«“‘>—]\s—\s|\s—\s/.test(senzaCodice.replace(/<[^>]+>/g, ' '))) segnala(p, 'lineetta lunga usata come inciso (lo stile della mostra la evita)');
}

// ---------- controlli nel browser ----------
async function nelBrowser() {
  let chromium;
  for (const base of [ROOT, ...(process.env.NODE_PATH || '').split(path.delimiter), '/opt/node-tools/node_modules'].filter(Boolean)) {
    try { ({ chromium } = createRequire(path.join(base, 'x.js'))('playwright')); break; } catch {}
  }
  if (!chromium) return console.log('Playwright non trovato: eseguiti solo i controlli statici.');
  const browser = await chromium.launch();
  if (arg.foto) fs.mkdirSync(arg.foto, { recursive: true });
  for (const p of pagine) {
    for (const [sigla, larghezza, fetta] of [['d', 1280, 1500], ['m', 390, 2400]]) {
      const pg = await browser.newPage({ viewport: { width: larghezza, height: 900 }, deviceScaleFactor: 1 });
      const err = new Set();
      pg.on('console', (m) => m.type() === 'error' && err.add('console: ' + m.text().slice(0, 200)));
      pg.on('pageerror', (e) => err.add('errore: ' + e.message.slice(0, 200)));
      pg.on('requestfailed', (r) => err.add('risorsa non caricata: ' + r.url().replace('file://' + ROOT, '')));
      const dove = `${p} [${larghezza}px]`;
      // una pagina bloccata (per esempio da un ciclo infinito in una vetrina) non deve fermare tutto
      const una = async () => {
        await pg.goto('file://' + path.join(ROOT, p));
        await pg.evaluate(() => document.fonts.ready);
        let alto = await pg.evaluate(() => document.documentElement.scrollHeight);
        // si scorre la pagina solo se ci sono vetrine da far partire (si montano quando entrano in vista)
        const conVetrine = await pg.evaluate(() => !!document.querySelector('.widget[data-widget]'));
        if (conVetrine) for (let y = 0; y < alto; y += 600) { await pg.evaluate((y) => scrollTo(0, y), y); await pg.waitForTimeout(40); }
        await pg.waitForTimeout(300);
        const esito = await pg.evaluate(() => {
          const W = document.documentElement.clientWidth;
          scrollTo(300, 0);
          const scorre = scrollX > 0;
          scrollTo(0, 0);
          const fuori = [];
          for (const el of document.querySelectorAll('main *')) {
            const b = el.getBoundingClientRect();
            if (b.width && b.right > W + 3) {
              let a = el.parentElement, dentro = false;
              while (a && a !== document.body) { const o = getComputedStyle(a).overflowX; if (o !== 'visible') { dentro = true; break; } a = a.parentElement; }
              if (!dentro) fuori.push(`${el.tagName.toLowerCase()}${el.id ? '#' + el.id : ''}.${String(el.className.baseVal ?? el.className).split(' ')[0]} (+${Math.round(b.right - W)}px)`);
            }
          }
          const vetrine = [...document.querySelectorAll('.widget[data-widget]')].map((el) => ({
            nome: el.dataset.widget,
            su: !!el.dataset.su,
            guasta: /non è riuscita a partire/.test(el.textContent),
            alta: el.getBoundingClientRect().height,
          }));
          // testo SVG che esce dal proprio disegno (etichette tagliate)
          const tagliati = [];
          for (const t of document.querySelectorAll('.widget svg text, .fig svg text')) {
            const svg = t.ownerSVGElement.getBoundingClientRect(), b = t.getBoundingClientRect();
            if (b.width && (b.right > svg.right + 4 || b.left < svg.left - 4) && getComputedStyle(t.ownerSVGElement).overflow !== 'visible') tagliati.push(t.textContent.slice(0, 30));
            else {
              // una figura che scorre di lato nel suo riquadro può stare oltre lo schermo: conta solo se esce dal disegno
              const riq = t.ownerSVGElement.closest('.fig-art');
              const scorreDiLato = riq && riq.scrollWidth > riq.clientWidth + 1;
              if (scorreDiLato) { if (b.width && (b.right > svg.right + 4 || b.left < svg.left - 4)) tagliati.push(t.textContent.slice(0, 30)); }
              else if (b.width && (b.right > W + 2 || b.left < -2)) tagliati.push(t.textContent.slice(0, 30));
            }
          }
          return { scorre, fuori: [...new Set(fuori)].slice(0, 6), vetrine, tagliati: [...new Set(tagliati)].slice(0, 6) };
        });
        if (esito.scorre) segnala(dove, 'la pagina scorre in orizzontale');
        if (esito.fuori.length) segnala(dove, 'elementi oltre il bordo destro: ' + esito.fuori.join('; '));
        if (esito.tagliati.length) segnala(dove, 'etichette che escono dal disegno: ' + esito.tagliati.join(' | '));
        for (const v of esito.vetrine) {
          if (!v.su) segnala(dove, `vetrina ${v.nome} non montata`);
          else if (v.guasta) segnala(dove, `vetrina ${v.nome} non è partita`);
          else if (v.alta < 60) segnala(dove, `vetrina ${v.nome} vuota`);
        }
        if (arg.foto) {
          alto = await pg.evaluate(() => document.documentElement.scrollHeight);
          const nome = path.basename(p, '.html');
          for (let i = 0; i * fetta < alto; i++) await pg.screenshot({ path: path.join(arg.foto, `${nome}-${sigla}-${String(i).padStart(2, '0')}.png`), clip: { x: 0, y: i * fetta, width: larghezza, height: Math.min(fetta, alto - i * fetta) }, fullPage: true });
        }
        // si provano tutti i comandi delle vetrine: nessuno deve generare errori
        if (sigla === 'd') {
          const prima = err.size;
          await pg.evaluate(async () => {
            const pausa = (ms) => new Promise((ok) => setTimeout(ok, ms));
            for (const w of document.querySelectorAll('.widget[data-su]')) {
              for (const r of w.querySelectorAll('input[type=range]')) for (const v of [r.min, r.max, (Number(r.min) + Number(r.max)) / 2]) { r.value = v; r.dispatchEvent(new Event('input', { bubbles: true })); r.dispatchEvent(new Event('change', { bubbles: true })); await pausa(15); }
              for (const sel of w.querySelectorAll('select')) for (const o of sel.options) { sel.value = o.value; sel.dispatchEvent(new Event('change', { bubbles: true })); await pausa(15); }
              for (const b of [...w.querySelectorAll('button')].slice(0, 60)) { if (!b.disabled && b.isConnected) { b.click(); await pausa(25); } }
            }
            await pausa(400);
          });
          if (err.size > prima) segnala(dove, 'errori usando i comandi delle vetrine');
        }
      };
      let scaduto = null;
      const limite = new Promise((ok) => { scaduto = setTimeout(() => ok('scaduto'), 300000); });
      const esitoPagina = await Promise.race([una().then(() => 'fatto'), limite]);
      clearTimeout(scaduto);
      if (esitoPagina === 'scaduto') { segnala(dove, 'la pagina non risponde entro cinque minuti (ciclo infinito in una vetrina?)'); await pg.close({ runBeforeUnload: false }).catch(() => {}); continue; }
      for (const e of err) segnala(dove, e);
      await pg.close();
    }
  }
  await browser.close();
}
if (!arg.statici) await nelBrowser();

const unici = [...new Set(problemi)];
console.log(`Pagine controllate: ${pagine.length}. Problemi: ${unici.length}.`);
for (const x of unici) console.log('  ✗ ' + x);
process.exit(unici.length ? 1 : 0);
