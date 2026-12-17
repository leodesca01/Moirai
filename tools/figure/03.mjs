// Genera le figure della sala III: la piastra con le placche di lisi (firma), i quattro topi di Griffith,
// la caccia ai mutanti di Neurospora, il ciclo di un fago.
// Uso: node tools/figure/03.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../src/figure');
const f = (n) => Number(n.toFixed(1));
const apri = (w, h) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" class="figura">\n`;
const testo = (x, y, t, cls = '', anc = 'middle') => `<text${cls ? ` class="${cls}"` : ''} x="${f(x)}" y="${f(y)}" text-anchor="${anc}">${t}</text>`;
const salva = (nome, s) => { fs.writeFileSync(path.join(OUT, `${nome}.svg`), `${s}\n</svg>\n`); console.log(nome); };
function rng(seme) {
  let a = seme >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
// freccia dritta con la punta
const freccia = (x1, y1, x2, y2, cls = 'fg2') => {
  const a = Math.atan2(y2 - y1, x2 - x1), p = 6;
  const ala = (s) => `${f(x2 - p * Math.cos(a + s * 0.5))} ${f(y2 - p * Math.sin(a + s * 0.5))}`;
  return `<path class="${cls}" d="M${f(x1)} ${f(y1)}L${f(x2)} ${f(y2)}M${ala(1)}L${f(x2)} ${f(y2)}L${ala(-1)}"/>`;
};

// ---------- firma: una piastra di agar con le placche di lisi ----------
{
  const W = 520, C = 260, R = 232;
  let s = apri(W, W);
  s += `<circle class="fg" cx="${C}" cy="${C}" r="${R + 16}"/>`; // il bordo della piastra
  s += `<circle class="r3" cx="${C}" cy="${C}" r="${R}"/>`; // lo strato opaco di batteri
  s += `<circle class="fg2" cx="${C}" cy="${C}" r="${R}"/>`;
  // le placche: molte piccole, poche grandi, senza sovrapposizioni
  const r = rng(1939), pl = [];
  let tentativi = 0;
  while (pl.length < 48 && tentativi++ < 20000) {
    const rr = 6 + r() * r() * 17;
    const a = r() * 2 * Math.PI, d = Math.sqrt(r()) * (R - rr - 10);
    const x = C + d * Math.cos(a), y = C + d * Math.sin(a);
    if (pl.every((p) => Math.hypot(p.x - x, p.y - y) > p.r + rr + 6)) pl.push({ x, y, r: rr });
  }
  for (const p of pl) s += `<circle class="rc" cx="${f(p.x)}" cy="${f(p.y)}" r="${f(p.r)}"/><circle class="fa" cx="${f(p.x)}" cy="${f(p.y)}" r="${f(p.r)}"/>`;
  salva('03-firma', s);
  console.log('  placche:', pl.length);
}

// ---------- i quattro topi di Griffith ----------
{
  const W = 640, H = 300, xs = [80, 240, 400, 560];
  let s = apri(W, H);
  // uno pneumococco è una coppia di cocchi; la forma S ha intorno la capsula
  const cocco = (x, y, tipo) => {
    let o = '';
    if (tipo === 'S') o += `<ellipse class="fg" cx="${f(x)}" cy="${f(y)}" rx="14" ry="8.5"/>`;
    if (tipo === 'Sm') o += `<ellipse class="fq" cx="${f(x)}" cy="${f(y)}" rx="14" ry="8.5"/>`;
    const cls = tipo === 'Sm' ? 'fg2' : 'r1';
    o += `<circle class="${cls}" cx="${f(x - 4.2)}" cy="${f(y)}" r="3.8"/><circle class="${cls}" cx="${f(x + 4.2)}" cy="${f(y)}" r="3.8"/>`;
    return o;
  };
  const gruppo = (x, y, tipi) => tipi.map((t, i) => cocco(x + (i - (tipi.length - 1) / 2) * 32, y + (i % 2 ? 9 : -9), t)).join('');
  const topo = (x, y, vivo) => {
    const riempi = vivo ? 'rc' : 'r3';
    let o = `<g${vivo ? '' : ` transform="rotate(180 ${x} ${y})"`}>`;
    o += `<path class="fg2" d="M${x + 30} ${y + 4}q24 10 34 -8"/>`; // coda
    for (const dx of [-14, -4, 10, 20]) o += `<path class="fg2" d="M${x + dx} ${y + 14}v9"/>`; // zampe
    o += `<ellipse class="${riempi}" cx="${x}" cy="${y}" rx="32" ry="16"/><ellipse class="fg" cx="${x}" cy="${y}" rx="32" ry="16"/>`;
    o += `<circle class="${riempi}" cx="${x - 30}" cy="${y - 3}" r="11.5"/><circle class="fg" cx="${x - 30}" cy="${y - 3}" r="11.5"/>`;
    o += `<circle class="${riempi}" cx="${x - 25}" cy="${y - 15}" r="5.5"/><circle class="fg" cx="${x - 25}" cy="${y - 15}" r="5.5"/>`;
    o += vivo ? `<circle class="r1" cx="${x - 34}" cy="${y - 5}" r="1.7"/>` : `<path class="fg2" d="M${x - 36.5} ${y - 7.5}l5 5M${x - 31.5} ${y - 7.5}l-5 5"/>`;
    return `${o}</g>`;
  };
  const colonne = [
    { a: 'R vivi', b: 'senza capsula', tipi: ['R', 'R', 'R'], vivo: true },
    { a: 'S vivi', b: 'con la capsula', tipi: ['S', 'S', 'S'], vivo: false },
    { a: 'S uccisi', b: 'dal calore', tipi: ['Sm', 'Sm', 'Sm'], vivo: true },
    { a: 'R vivi + S uccisi', b: 'insieme', tipi: ['R', 'Sm', 'R', 'Sm'], vivo: false },
  ];
  colonne.forEach((c, i) => {
    const x = xs[i];
    s += testo(x, 20, c.a, 'tt') + testo(x, 38, c.b, 'ta');
    s += gruppo(x, 70, c.tipi);
    s += freccia(x, 94, x, 120);
    s += topo(x + 4, 158, c.vivo);
    s += testo(x, 214, c.vivo ? 'sopravvive' : 'muore', c.vivo ? '' : 'tt');
  });
  // dal quarto topo si isolano batteri S vivi
  const x4 = xs[3];
  s += freccia(x4, 224, x4, 244);
  s += gruppo(x4, 262, ['S', 'S']);
  s += testo(x4, 294, 'dal sangue: S vivi', 'ta');
  for (const x of [160, 320, 480]) s += `<path class="fa" d="M${x} 8V228"/>`;
  salva('03-griffith', s);
}

// ---------- Neurospora: completo, minimo, minimo più una sostanza ----------
{
  const W = 640, H = 262;
  let s = apri(W, H);
  const provetta = (x, y, cresce) => {
    let o = `<path class="zu" d="M${x - 13} ${y + 56}v24a13 13 0 0 0 26 0v-24z"/>`; // il terreno
    o += `<path class="fg" d="M${x - 16} ${y}h32M${x - 13} ${y}v80a13 13 0 0 0 26 0v-80"/>`;
    if (cresce) for (let i = 0; i < 7; i++) {
      const xx = x - 9 + i * 3, h = 9 + ((i * 5) % 7) * 1.4;
      o += `<path class="fg sm" d="M${f(xx)} ${y + 56}q-4 -${f(h / 2)} 0 -${f(h)}q4 -${f(h / 2)} 0 -${f(h)}"/>`;
    }
    return o;
  };
  const Y = 78;
  // la spora irradiata
  s += `<path class="fg2" d="M22 30l8 6l-6 5l8 6l-6 5l8 6"/>` + testo(26, 20, 'raggi X', 'ts');
  s += `<circle class="r1" cx="48" cy="66" r="4.5"/>` + freccia(56, 70, 76, 84);
  const tubi = [
    { x: 100, cresce: true, a: 'terreno', b: 'completo' },
    { x: 214, cresce: false, a: 'terreno', b: 'minimo' },
    { x: 334, cresce: false, a: '+ amminoacidi', b: '' },
    { x: 424, cresce: false, a: '+ vitamina B1', b: '' },
    { x: 514, cresce: true, a: '+ vitamina B6', b: '' },
    { x: 604, cresce: false, a: '+ altre', b: 'vitamine' },
  ];
  for (const t of tubi) {
    s += provetta(t.x, Y, t.cresce);
    s += testo(t.x, Y + 122, t.a) + (t.b ? testo(t.x, Y + 140, t.b) : '');
    s += testo(t.x, Y + 164, t.cresce ? 'cresce' : 'non cresce', t.cresce ? 'tt' : 'ta');
  }
  s += freccia(130, Y + 46, 184, Y + 46) + freccia(244, Y + 46, 294, Y + 46);
  // le quattro provette di destra sono tutte terreno minimo con un’aggiunta
  s += `<path class="fa" d="M308 ${Y - 22}v-10h322v10"/>` + testo(469, Y - 40, 'terreno minimo più una sostanza alla volta', 'ta');
  salva('03-neurospora', s);
}

// ---------- il ciclo di un fago ----------
{
  const W = 640, H = 250, xs = [64, 192, 320, 448, 576], Y = 128;
  let s = apri(W, H);
  // un fago: la coda parte da (x, y) e sale; pieno = la testa contiene ancora il suo carico
  const fago = (x, y, k, pieno, rot = 0) => {
    const r = 7 * k, cy = -(10 * k + r);
    const esa = Array.from({ length: 6 }, (_, i) => `${f(r * Math.sin((i * Math.PI) / 3))} ${f(cy - r * Math.cos((i * Math.PI) / 3))}`).join('L');
    return `<g transform="translate(${f(x)} ${f(y)}) rotate(${rot})"><path class="fg2" d="M0 0V${f(-10 * k)}M${f(-6 * k)} ${f(-1.5 * k)}L0 ${f(-4 * k)}L${f(6 * k)} ${f(-1.5 * k)}"/><path class="${pieno ? 'rm' : 'rc'}" d="M${esa}Z"/><path class="fg" d="M${esa}Z"/></g>`;
  };
  const batterio = (x, cls = 'zu') => `<rect class="${cls}" x="${x - 52}" y="${Y - 24}" width="104" height="48" rx="24"/>`;
  const filo = (x, y, n = 3) => { let d = `M${f(x)} ${f(y)}`; for (let i = 0; i < n; i++) d += `q4 -7 8 0q4 7 8 0`; return `<path class="fg sm" d="${d}"/>`; };
  const testa = (x, y) => { const r = 4.6; const e = Array.from({ length: 6 }, (_, i) => `${f(x + r * Math.sin((i * Math.PI) / 3))} ${f(y - r * Math.cos((i * Math.PI) / 3))}`).join('L'); return `<path class="fg2" d="M${e}Z"/>`; };
  // 1. attacco
  s += batterio(xs[0]) + fago(xs[0], Y - 24, 1, true);
  // 2. ingresso: fuori resta l’involucro vuoto
  s += batterio(xs[1]) + fago(xs[1], Y - 24, 1, false) + filo(xs[1] - 22, Y + 2, 3);
  // 3. dentro si moltiplicano i pezzi
  s += batterio(xs[2]) + fago(xs[2], Y - 24, 1, false);
  s += filo(xs[2] - 38, Y - 6, 2) + filo(xs[2] + 4, Y + 10, 2) + filo(xs[2] - 30, Y + 12, 1);
  s += testa(xs[2] + 22, Y - 8) + testa(xs[2] + 36, Y + 4) + testa(xs[2] - 2, Y - 6);
  // 4. montaggio
  s += batterio(xs[3]) + fago(xs[3], Y - 24, 1, false);
  [[-34, 8, 20], [-14, 12, -15], [6, 10, 10], [26, 12, -25], [-24, -2, 160], [16, -4, 200]].forEach(([dx, dy, rot]) => { s += fago(xs[3] + dx, Y + dy, 0.55, true, rot); });
  // 5. scoppio
  s += `<rect class="fq" x="${xs[4] - 52}" y="${Y - 24}" width="104" height="48" rx="24"/>`;
  [[-40, -30, -20], [-12, -40, 10], [20, -34, 30], [46, -18, 60], [-50, 6, -70], [-22, 4, 15], [8, 10, -10], [38, 14, 100], [-34, 40, 200], [0, 46, 170], [32, 44, 150]].forEach(([dx, dy, rot]) => { s += fago(xs[4] + dx, Y + dy, 0.55, true, rot); });
  for (let i = 0; i < 4; i++) s += freccia(xs[i] + 55, Y, xs[i] + 72, Y);
  const nomi = [['1. attacco', 'il virus si fissa'], ['2. ingresso', 'il guscio resta fuori'], ['3. copie', 'pezzi nuovi'], ['4. montaggio', 'virus completi'], ['5. scoppio', 'decine di virus']];
  nomi.forEach(([a, b], i) => { s += testo(xs[i], Y + 78, a, 'tt') + testo(xs[i], Y + 97, b, 'ta'); });
  // legenda
  s += fago(26, 40, 1, true) + testo(42, 30, 'testa piena', 'ts', 'start') + fago(176, 40, 1, false) + testo(192, 30, 'guscio vuoto', 'ts', 'start') + filo(318, 26, 2) + testo(358, 30, 'ciò che è entrato', 'ts', 'start');
  salva('03-fago', s);
}
