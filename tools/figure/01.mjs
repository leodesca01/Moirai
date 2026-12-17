// Genera le figure della sala I: i cromosomi in metafase (firma), la mitosi alla Flemming,
// il tetranucleotide di Levene, il cromosoma X di Drosophila in tre misure.
// Uso: node tools/figure/01.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../src/figure');
const f = (n) => Number(n.toFixed(1));
const apri = (w, h) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" class="figura">\n`;
const testo = (x, y, t, cls = '', anc = '') => `<text${cls ? ` class="${cls}"` : ''} x="${f(x)}" y="${f(y)}"${anc ? ` text-anchor="${anc}"` : ''}>${t}</text>`;
const it = (x, d = 1) => x.toLocaleString('it-IT', { minimumFractionDigits: d, maximumFractionDigits: d });
function rng(seme) {
  let a = seme >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
// punti lungo una curva di Bézier quadratica
const bezier = (a, c, b, n = 14) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]]; });
// la stessa linea spostata di d lungo la normale: serve per disegnare un filamento sdoppiato
function accanto(pts, d) {
  return pts.map((p, i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    const tx = b[0] - a[0], ty = b[1] - a[1], l = Math.hypot(tx, ty) || 1;
    return [p[0] - (ty / l) * d, p[1] + (tx / l) * d];
  });
}
const linea = (pts, cls) => `<path class="${cls}" d="M${pts.map((p) => `${f(p[0])} ${f(p[1])}`).join('L')}"/>`;
const doppio = (pts, d, cls) => linea(accanto(pts, d), cls) + linea(accanto(pts, -d), cls);

// ---------- firma: una piastra equatoriale vista dal polo ----------
// Ogni cromosoma è un'ansa a V con il vertice verso il centro, già divisa per il lungo in due fili paralleli:
// è l'immagine che Flemming disegna nelle cellule di salamandra. Il numero delle anse qui è arbitrario.
{
  const W = 520, H = 520, CX = 260, CY = 262, N = 16;
  const r = rng(1879);
  let s = apri(W, H);
  s += `<circle class="fq" cx="${CX}" cy="${CY}" r="246"/>`;
  for (let k = 0; k < N; k++) {
    const th = (2 * Math.PI * k) / N + (r() - 0.5) * 0.12;
    const apice = 52 + r() * 34, apertura = 0.15 + r() * 0.05;
    const l1 = 176 + r() * 52, l2 = 176 + r() * 52;
    const piega = (r() - 0.5) * 0.5;
    const P = (rho, a) => [CX + rho * Math.cos(a), CY + rho * Math.sin(a)];
    const v = P(apice, th);
    const t1 = P(l1, th - apertura), t2 = P(l2, th + apertura);
    const c1 = P((apice + l1) / 2, th - apertura * (0.55 + piega)), c2 = P((apice + l2) / 2, th + apertura * (0.55 - piega));
    const ansa = [...bezier(t1, c1, v, 12), ...bezier(v, c2, t2, 12).slice(1)];
    s += doppio(ansa, 3.9, 'el el-a');
  }
  s += '\n</svg>\n';
  fs.writeFileSync(path.join(OUT, '01-firma.svg'), s);
}

// ---------- la mitosi, in cinque disegni ----------
{
  const W = 640, H = 172, CY = 70, R = 54, PASSO = 128;
  const cx = (i) => 64 + i * PASSO;
  const groviglio = (x, y, a, n = 90) => Array.from({ length: n + 1 }, (_, i) => { const t = (2 * Math.PI * i) / n; return [x + a * Math.sin(3 * t + 0.6), y + a * Math.sin(4 * t)]; });
  const FILO = 'pi sm';
  let s = apri(W, H);
  // 1. il gomitolo
  {
    const x = cx(0);
    s += `<circle class="fg2" cx="${x}" cy="${CY}" r="${R}"/><circle class="fq" cx="${x}" cy="${CY}" r="35"/>`;
    s += linea(groviglio(x, CY, 26), FILO);
  }
  // 2. i filamenti si accorciano e si sdoppiano per il lungo
  {
    const x = cx(1);
    s += `<circle class="fg2" cx="${x}" cy="${CY}" r="${R}"/>`;
    const anse = [
      [[-30, -28], [-12, -6], [6, -32]],
      [[14, -20], [34, -4], [22, 18]],
      [[-34, 0], [-14, 14], [-30, 32]],
      [[-8, 34], [6, 10], [24, 36]],
    ];
    for (const [a, c, b] of anse) s += doppio(bezier([x + a[0], CY + a[1]], [x + c[0], CY + c[1]], [x + b[0], CY + b[1]]), 2.6, FILO);
  }
  // 3. all'equatore: ogni metà guarda un polo
  {
    const x = cx(2);
    s += `<circle class="fg2" cx="${x}" cy="${CY}" r="${R}"/>`;
    for (const dy of [-30, -10, 10, 30]) {
      s += `<path class="fa" d="M${x - 46} ${CY}L${f(x - 2.6)} ${CY + dy}M${x + 46} ${CY}L${f(x + 2.6)} ${CY + dy}"/>`;
      s += doppio([[x, CY + dy - 7], [x, CY + dy + 7]], 2.6, FILO);
    }
    s += `<circle class="r2" cx="${x - 46}" cy="${CY}" r="2.4"/><circle class="r2" cx="${x + 46}" cy="${CY}" r="2.4"/>`;
  }
  // 4. le due metà vanno ai poli
  {
    const x = cx(3);
    s += `<circle class="fg2" cx="${x}" cy="${CY}" r="${R}"/>`;
    for (const dy of [-27, -9, 9, 27]) {
      for (const v of [-1, 1]) {
        const ax = x + v * 27, ay = CY + dy * 0.82;
        s += `<path class="fa" d="M${x + v * 46} ${CY}L${ax} ${f(ay)}"/>`;
        s += linea([[ax - v * 11, ay - 6], [ax, ay], [ax - v * 11, ay + 6]], FILO);
      }
    }
    s += `<circle class="r2" cx="${x - 46}" cy="${CY}" r="2.4"/><circle class="r2" cx="${x + 46}" cy="${CY}" r="2.4"/>`;
  }
  // 5. due nuclei figli
  {
    const x = cx(4);
    for (const v of [-1, 1]) {
      s += `<circle class="fg2" cx="${x + v * 29}" cy="${CY}" r="29"/><circle class="fq" cx="${x + v * 29}" cy="${CY}" r="18"/>`;
      s += linea(groviglio(x + v * 29, CY, 12, 70), FILO);
    }
  }
  ['gomitolo', 'fili doppi', 'all’equatore', 'ai due poli', 'due nuclei'].forEach((t, i) => {
    s += testo(cx(i), CY + R + 24, String(i + 1), 'tt', 'middle') + testo(cx(i), CY + R + 42, t, 'ts', 'middle');
  });
  s += '\n</svg>\n';
  fs.writeFileSync(path.join(OUT, '01-mitosi.svg'), s);
}

// ---------- il tetranucleotide ----------
{
  const W = 420, H = 318, BASI = ['A', 'G', 'C', 'T'];
  const X = (i) => 76 + i * 92;
  const YP = 96, YS = 132, YB = 180;
  const penta = (x, y, r) => 'M' + Array.from({ length: 5 }, (_, k) => { const a = (-90 + 72 * k) * (Math.PI / 180); return `${f(x + r * Math.cos(a))} ${f(y + r * Math.sin(a))}`; }).join('L') + 'Z';
  let s = apri(W, H);
  // legenda
  s += `<circle class="pc" cx="20" cy="26" r="9"/><circle class="fg" cx="20" cy="26" r="9"/>` + testo(36, 31, 'fosfato', 'ts');
  s += `<path class="zu" d="${penta(138, 27, 11)}"/>` + testo(155, 31, 'zucchero', 'ts');
  s += `<rect class="r3" x="254" y="17" width="18" height="18" rx="2"/>` + testo(279, 31, 'base', 'ts');
  // la catena: fosfato, zucchero, fosfato, zucchero...
  let catena = '';
  for (let i = 0; i < 4; i++) catena += `M${X(i) - 36} ${YP + 8}L${X(i) - 14} ${YS - 12}M${X(i) + 14} ${YS - 12}L${X(i) + 36} ${YP + 8}`;
  s += `<path class="fg" d="${catena}"/>`;
  s += `<path class="fq" d="M${X(0) - 60} ${YP - 12}L${X(0) - 74} ${YP - 26}M${X(3) + 58} ${YP + 8}L${X(3) + 72} ${YP + 22}"/>`;
  for (let i = 0; i < 4; i++) {
    const x = X(i);
    s += `<circle class="pc" cx="${x - 46}" cy="${YP}" r="13"/><circle class="fg" cx="${x - 46}" cy="${YP}" r="13"/>` + testo(x - 46, YP + 4.8, 'P', 'at', 'middle');
    s += `<path class="fg" d="M${x} ${YS + 19}V${YB}"/>`;
    s += `<path class="zu" d="${penta(x, YS, 21)}"/>`;
    s += `<rect class="${BASI[i]}" x="${x - 18}" y="${YB}" width="36" height="36" rx="3"/>` + testo(x, YB + 23, BASI[i], 'at', 'middle');
  }
  s += `<circle class="pc" cx="${X(3) + 46}" cy="${YP}" r="13"/><circle class="fg" cx="${X(3) + 46}" cy="${YP}" r="13"/>` + testo(X(3) + 46, YP + 4.8, 'P', 'at', 'middle');
  s += `<path class="fq2" d="M${X(0) - 18} ${YB + 46}v6H${X(3) + 18}v-6"/>` + testo((X(0) + X(3)) / 2, YB + 68, 'un blocco: quattro nucleotidi, uno per base', 'ta', 'middle');
  // lo stesso blocco, ripetuto
  const y = 276, q = 13, passo = 16, tra = 8;
  for (let b = 0; b < 6; b++) for (let k = 0; k < 4; k++) s += `<rect class="${BASI[k]}" x="${10 + b * (4 * passo + tra) + k * passo}" y="${y}" width="${q}" height="${q}" rx="2"/>`;
  s += testo(W / 2, y + 34, 'e poi lo stesso blocco, sempre uguale', 'ta', 'middle');
  s += '\n</svg>\n';
  fs.writeFileSync(path.join(OUT, '01-tetranucleotide.svg'), s);
}

// ---------- il cromosoma X in tre misure ----------
// Riga 1: Sturtevant 1913, diagramma 1. Righe 2 e 3: FlyBase, gene map table FB2026_03
// (posizione genetica in unità di mappa; posizione del gene lungo la sequenza, in milioni di basi).
{
  const W = 640, H = 312, X0 = 132, X1 = 612;
  const GENI = [
    ['giallo', 0.0, 0, 0.36],
    ['bianco', 1.0, 1.5, 2.79],
    ['vermiglio', 30.7, 33, 10.92],
    ['miniatura', 33.7, 36, 11.75],
    ['rudimentale', 57.6, 54, 16.66],
  ];
  const RIGHE = [
    { y: 92, titolo: '1913', sotto: 'Sturtevant', fine: 60, col: 1, cifre: 1 },
    { y: 176, titolo: 'Oggi', sotto: 'mappa genetica', fine: 60, col: 2, cifre: 1 },
    { y: 260, titolo: 'Oggi', sotto: 'milioni di basi', fine: 17.5, col: 3, cifre: 1 },
  ];
  const X = (v, fine) => X0 + (v / fine) * (X1 - X0);
  // i geni vicini a due a due: l'etichetta del primo va a sinistra della tacca, quella del secondo a destra
  const lato = ['end', 'start', 'end', 'start', 'end'];
  const sposta = { end: -4, start: 4, middle: 0 };
  let s = apri(W, H);
  // fili che seguono lo stesso gene da una riga all'altra
  for (const g of GENI) for (let k = 0; k < 2; k++) {
    const a = RIGHE[k], b = RIGHE[k + 1];
    // il filo scende dritto accanto al numero, poi piega: così non taglia nessuna etichetta
    s += `<path class="fa" d="M${f(X(g[a.col], a.fine))} ${a.y + 9}V${a.y + 35}L${f(X(g[b.col], b.fine))} ${b.y - 9}"/>`;
  }
  RIGHE.forEach((r, k) => {
    s += testo(0, r.y - 1, r.titolo, 'tt') + testo(0, r.y + 16, r.sotto, 'ts');
    s += `<path class="el el-d" d="M${X0} ${r.y}H${X1}"/>`;
    GENI.forEach((g, i) => {
      const x = X(g[r.col], r.fine);
      s += `<path class="fg" d="M${f(x)} ${r.y - 9}V${r.y + 9}"/>`;
      const n = r.col === 3 ? it(g[3], 1) : g[r.col] === 0 ? '0' : it(g[r.col], g[r.col] % 1 ? 1 : 0);
      const vicini = k < 2 || i === 2 || i === 3;
      const a = k < 2 ? lato[i] : vicini ? lato[i] : 'middle';
      s += testo(x + sposta[a], r.y + 27, n, 'ts', a);
      if (k === 0) s += testo(i === 4 ? x + 12 : x + sposta[lato[i]], r.y - 18, g[0], '', i === 4 ? 'end' : lato[i]);
    });
  });
  s += testo(X1, 22, 'cromosoma X di Drosophila melanogaster', 'ta', 'end');
  s += '\n</svg>\n';
  fs.writeFileSync(path.join(OUT, '01-mappa.svg'), s);
}
console.log('figure della sala I scritte in', OUT);
