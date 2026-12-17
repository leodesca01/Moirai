// Genera le figure della sala XVII: la pagina di quaderno (firma), il grafo di un pangenoma,
// la catena sequenza → modello → predizione → esperimento con i punti in cui si sbaglia.
// Uso: node tools/figure/17.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../src/figure');
const f = (n) => Number(n.toFixed(1));
const apri = (w, h) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" class="figura">\n`;
const testo = (x, y, t, cls = '', anc = 'middle') => `<text${cls ? ` class="${cls}"` : ''} x="${f(x)}" y="${f(y)}" text-anchor="${anc}">${t}</text>`;
const salva = (nome, s) => { fs.writeFileSync(path.join(OUT, `${nome}.svg`), `${s}\n</svg>\n`); console.log(nome); };
const freccia = (x1, y1, x2, y2, cls = 'fg2') => {
  const a = Math.atan2(y2 - y1, x2 - x1), p = 7;
  const ala = (s) => `${f(x2 - p * Math.cos(a + s * 0.5))} ${f(y2 - p * Math.sin(a + s * 0.5))}`;
  return `<path class="${cls}" d="M${f(x1)} ${f(y1)}L${f(x2)} ${f(y2)}M${ala(1)}L${f(x2)} ${f(y2)}L${ala(-1)}"/>`;
};
const blocco = (x, y, w, cls = 'zu') => `<rect class="${cls}" x="${f(x)}" y="${f(y - 9)}" width="${f(w)}" height="18" rx="4"/>`;

// ---------- firma: una pagina di quaderno a quadretti con uno schizzo di grafo ----------
{
  const W = 520;
  let s = apri(W, W);
  s += `<rect class="rc" x="20" y="20" width="480" height="480" rx="6"/>`;
  for (let v = 40; v <= 480; v += 20) s += `<path class="fq" d="M${v} 20V500M20 ${v}H500"/>`;
  s += `<path class="fg2 sa" d="M70 20V500"/>`;
  // un grafo di pangenoma disegnato a mano: un percorso con tre bolle
  const y = 200;
  const nodi = [[100, y], [170, y], [250, y], [330, y], [410, y], [460, y]];
  s += `<path class="fg" d="M100 ${y}H170M250 ${y}H330M410 ${y}H460"/>`;
  s += `<path class="fg" d="M170 ${y}C190 ${y - 60} 230 ${y - 60} 250 ${y}"/><path class="fg sk" d="M170 ${y}C190 ${y + 60} 230 ${y + 60} 250 ${y}"/>`;
  s += `<path class="fg sm" d="M330 ${y}C350 ${y - 50} 390 ${y - 50} 410 ${y}"/><path class="fg" d="M330 ${y}H410"/><path class="fg ss" d="M330 ${y}C350 ${y + 50} 390 ${y + 50} 410 ${y}"/>`;
  for (const [x, yy] of nodi) s += `<circle class="r1" cx="${x}" cy="${yy}" r="7"/>`;
  // sotto, uno schizzo di cellule: una griglia di punti e una curva che scende
  for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) s += `<circle class="${(i + j) % 3 ? 'r2' : 'ra'}" cx="${120 + i * 40}" cy="${330 + j * 30}" r="${5 + ((i * 7 + j * 3) % 4)}" opacity=".8"/>`;
  s += `<path class="fg sa" d="M380 320C400 360 420 400 470 420"/>`;
  s += testo(80, 60, 'adesso', 'ta', 'start');
  salva('17-firma', s);
}

// ---------- il grafo di un pangenoma ----------
{
  const W = 640, H = 300, y = 90;
  let s = apri(W, H);
  // il percorso comune e tre bolle: una sostituzione, un’inserzione, un’inversione
  const pezzi = [[20, 90], [150, 80], [290, 80], [440, 80], [570, 50]];
  for (const [x, w] of pezzi) s += blocco(x, y, w, 'zu');
  const bolle = [
    { a: 110, b: 150, alt: [{ dy: -40, t: 'A', cls: 'A' }, { dy: 40, t: 'G', cls: 'G' }], nome: 'una base diversa' },
    { a: 230, b: 290, alt: [{ dy: -44, t: 'inserzione', cls: 'rk', w: 70 }, { dy: 0, salto: true }], nome: 'un tratto in più' },
    { a: 370, b: 440, alt: [{ dy: -44, t: '→ → →', cls: 'rm', w: 60 }, { dy: 44, t: '← ← ←', cls: 'rs', w: 60 }], nome: 'un’inversione' },
  ];
  for (const b of bolle) {
    for (const al of b.alt) {
      if (al.salto) { s += `<path class="fg" d="M${b.a} ${y}H${b.b}"/>`; continue; }
      const xm = (b.a + b.b) / 2, w = al.w || 22;
      s += `<path class="fg2" d="M${b.a} ${y}C${b.a + 10} ${y + al.dy} ${xm - w / 2 - 6} ${y + al.dy} ${xm - w / 2} ${y + al.dy}M${xm + w / 2} ${y + al.dy}C${xm + w / 2 + 6} ${y + al.dy} ${b.b - 10} ${y + al.dy} ${b.b} ${y}"/>`;
      s += `<rect class="${al.cls}" x="${f(xm - w / 2)}" y="${y + al.dy - 9}" width="${w}" height="18" rx="4" opacity=".85"/>`;
      if (al.t.length > 1) s += testo(xm, y + al.dy - 14, al.t, 'ts');
    }
    s += testo((b.a + b.b) / 2, y + (b.nome === 'un tratto in più' ? 32 : 70), b.nome, 'ta');
  }
  // quattro persone: cammini diversi nel grafo
  const persone = [
    { nome: 'persona 1', scelte: ['A', 'salto', '→'] },
    { nome: 'persona 2', scelte: ['G', 'ins', '→'] },
    { nome: 'persona 3', scelte: ['A', 'ins', '←'] },
    { nome: 'persona 4', scelte: ['G', 'salto', '←'] },
  ];
  persone.forEach((p, i) => {
    const yy = 200 + i * 24;
    s += testo(20, yy + 4, p.nome, 'ts', 'start');
    s += `<path class="fq2" d="M110 ${yy}H620"/>`;
    const xs = [130, 260, 405];
    p.scelte.forEach((c, j) => {
      const cls = c === 'A' ? 'A' : c === 'G' ? 'G' : c === 'ins' ? 'rk' : c === '→' ? 'rm' : c === '←' ? 'rs' : 'r3';
      s += `<rect class="${cls}" x="${xs[j] - 16}" y="${yy - 7}" width="32" height="14" rx="3"/>`;
    });
  });
  s += testo(620, 180, 'ogni genoma è un cammino', 'ta', 'end');
  salva('17-pangenoma', s);
}

// ---------- dalla sequenza all’esperimento ----------
{
  const W = 920, H = 240, y0 = 70, bw = 170, bh = 64, gap = 60;
  let s = apri(W, H);
  const titoli = ['sequenza', 'modello', 'predizione', 'esperimento'];
  const note = [
    ['la variante non c’è', 'nei dati di addestramento'],
    ['prova e addestramento', 'troppo simili'],
    ['un punteggio letto', 'come una probabilità'],
    ['un altro tipo cellulare,', 'un’altra persona'],
  ];
  const xs = titoli.map((_, i) => 20 + i * (bw + gap));
  xs.forEach((x, i) => {
    s += `<rect class="zu" x="${x}" y="${y0}" width="${bw}" height="${bh}" rx="8"/>`;
    s += testo(x + bw / 2, y0 + bh / 2 + 5, titoli[i], 'tt');
    if (i) s += freccia(xs[i - 1] + bw + 6, y0 + bh / 2, x - 6, y0 + bh / 2, 'fg');
    s += `<circle class="ra" cx="${x + bw / 2}" cy="${y0 + bh + 34}" r="6"/>`;
    s += `<path class="fa" d="M${x + bw / 2} ${y0 + bh + 4}V${y0 + bh + 28}"/>`;
    s += testo(x + bw / 2, y0 + bh + 62, note[i][0], 'ta') + testo(x + bw / 2, y0 + bh + 80, note[i][1], 'ta');
  });
  // ritorno: l’esperimento corregge i dati
  const xr = xs[3] + bw / 2, xl = xs[0] + bw / 2;
  s += `<path class="fq2" d="M${xr} ${y0 - 6}V30H${xl}V${y0 - 12}"/>` + freccia(xl, 40, xl, y0 - 6, 'fg2');
  s += testo((xl + xr) / 2, 24, 'i risultati tornano nei dati di addestramento', 'ts');
  salva('17-catena', s);
}
