// Genera le figure della sala II: la tavola di Galton (firma), i dadi di Weldon e il chi quadrato,
// il quadrato latino di Rothamsted, gli strumenti e i problemi da cui nascono, i due errori di Neyman e Pearson.
// Uso: node tools/figure/02.mjs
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
const phi = (z) => Math.exp(-0.5 * z * z) / Math.sqrt(2 * Math.PI);
// funzione di ripartizione della normale (Abramowitz e Stegun 26.2.17)
function Phi(z) {
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const p = phi(z) * t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
  return z >= 0 ? 1 - p : p;
}
const scegli = (n, k) => { let c = 1; for (let i = 1; i <= k; i++) c = (c * (n - k + i)) / i; return c; };

// ---------- firma: la tavola di Galton ----------
{
  const W = 520, H = 520, RIGHE = 10, DX = 40, DY = 26, X0 = 260, Y0 = 64, N = 220, R = 5.2, PASSO = 11.2, SUOLO = 508;
  let s = apri(W, H);
  // imbuto
  s += `<path class="fg" d="M${X0 - 70} 14L${X0 - 9} ${Y0 - 20}M${X0 + 70} 14L${X0 + 9} ${Y0 - 20}"/>`;
  // chiodi
  for (let r = 0; r < RIGHE; r++) for (let i = 0; i <= r; i++) s += `<circle class="r2" cx="${f(X0 + (i - r / 2) * DX)}" cy="${f(Y0 + r * DY)}" r="3"/>`;
  // scomparti
  const yMuro = Y0 + RIGHE * DY - 4;
  for (let k = 0; k <= RIGHE + 1; k++) { const x = X0 + (k - (RIGHE + 1) / 2) * DX; s += `<path class="fa" d="M${f(x)} ${f(yMuro)}V${SUOLO + 5}"/>`; }
  s += `<path class="fg2" d="M${f(X0 - ((RIGHE + 1) / 2) * DX)} ${SUOLO + 5}H${f(X0 + ((RIGHE + 1) / 2) * DX)}"/>`;
  // palline: ogni pallina va a destra o a sinistra a ogni chiodo, con probabilità un mezzo
  const r = rng(1877);
  const conta = new Array(RIGHE + 1).fill(0);
  for (let n = 0; n < N; n++) { let k = 0; for (let i = 0; i < RIGHE; i++) if (r() < 0.5) k++; conta[k]++; }
  conta.forEach((c, k) => {
    const xc = X0 + (k - RIGHE / 2) * DX;
    for (let j = 0; j < c; j++) s += `<circle class="ra" cx="${f(xc + ((j % 3) - 1) * PASSO)}" cy="${f(SUOLO - R - Math.floor(j / 3) * PASSO)}" r="${R}"/>`;
  });
  // la campana attesa: binomiale con dieci file, approssimata dalla normale
  const sd = (DX * Math.sqrt(RIGHE)) / 2;
  let d = '';
  for (let x = X0 - 5.5 * DX; x <= X0 + 5.5 * DX; x += 4) {
    const attesi = (N * phi((x - X0) / sd) * DX) / sd;
    d += `${d ? 'L' : 'M'}${f(x)} ${f(SUOLO - (attesi / 3) * PASSO)}`;
  }
  s += `<path class="fg" d="${d}"/>`;
  s += '\n</svg>\n';
  fs.writeFileSync(path.join(OUT, '02-firma.svg'), s);
  console.log('02-firma: conteggi', conta.join(' '));
}

// ---------- i dadi di Weldon e il chi quadrato ----------
// Conteggi: 26.306 lanci di dodici dadi; per ogni lancio, quanti dadi mostrano 5 o 6. L'ultima classe è «dieci o più».
// Fonte: Pearson 1900, Phil. Mag. 50: 157–175, Illustrazione I (dati di W. F. R. Weldon). Le classi 10, 11 e 12 (14, 4 e 0 lanci) sono riunite.
// Pearson, con tredici classi e frequenze teoriche arrotondate, pubblica χ² = 43,87241; qui il conto è rifatto con gli attesi esatti.
{
  const OSS = [185, 1149, 3265, 5475, 6114, 5194, 3067, 1331, 403, 105, 18];
  const N = OSS.reduce((a, b) => a + b, 0);
  const pmf = (k, p) => scegli(12, k) * p ** k * (1 - p) ** (12 - k);
  const attesi = (p) => OSS.map((_, k) => N * (k < 10 ? pmf(k, p) : pmf(10, p) + pmf(11, p) + pmf(12, p)));
  const ATT = attesi(1 / 3);
  const RES = OSS.map((o, k) => (o - ATT[k]) / Math.sqrt(ATT[k]));
  const chi2 = RES.reduce((a, x) => a + x * x, 0);
  const successi = OSS.reduce((a, o, k) => a + o * k, 0) + 4; // la classe «10 o più» contiene 14 lanci con dieci dadi e 4 con undici
  const pStimata = successi / (12 * N);
  const ATT2 = attesi(pStimata);
  const chi2b = OSS.reduce((a, o, k) => a + (o - ATT2[k]) ** 2 / ATT2[k], 0);
  console.log('02-dadi: N', N, 'chi2 (p=1/3)', chi2.toFixed(2), 'gl 10 · p stimata', pStimata.toFixed(4), 'chi2', chi2b.toFixed(2), 'gl 9');
  console.log('   attesi', ATT.map((x) => x.toFixed(0)).join(' '), '· residui', RES.map((x) => x.toFixed(2)).join(' '));

  const W = 640, H = 432, L = 58, Rm = 14, banda = (W - L - Rm) / 11, lb = 30;
  const yA0 = 210, hA = 160, maxA = 6500, yB0 = 318, uB = 11;
  const X = (k) => L + banda * (k + 0.5);
  let s = apri(W, H);
  s += testo(L, 18, '26.306 lanci di dodici dadi: quanti mostrano 5 o 6', 'tt');
  // assi del pannello alto
  for (const v of [0, 2000, 4000, 6000]) {
    const y = yA0 - (v / maxA) * hA;
    s += `<path class="${v ? 'fq' : 'fq2'}" d="M${L} ${f(y)}H${W - Rm}"/>` + testo(L - 8, y + 4, v.toLocaleString('it-IT'), 'ts', 'end');
  }
  OSS.forEach((o, k) => {
    const ho = (o / maxA) * hA, ya = yA0 - (ATT[k] / maxA) * hA;
    s += `<rect class="rs" x="${f(X(k) - lb / 2)}" y="${f(yA0 - ho)}" width="${lb}" height="${f(ho)}"/>`;
    s += `<path class="fg" d="M${f(X(k) - lb / 2 - 5)} ${f(ya)}H${f(X(k) + lb / 2 + 5)}"/>`;
  });
  // legenda
  s += `<rect class="rs" x="${W - 236}" y="72" width="14" height="14"/>` + testo(W - 216, 84, 'osservati da Weldon');
  s += `<path class="fg" d="M${W - 238} 97H${W - 220}"/>` + testo(W - 216, 102, 'attesi con dadi perfetti');
  // pannello basso: gli scarti, in unità di radice degli attesi
  s += testo(L, yB0 - 62, '(osservati − attesi) / √attesi', 'ts');
  for (const v of [-4, 0, 4]) {
    const y = yB0 - v * uB;
    s += `<path class="${v ? 'fq' : 'fq2'}" d="M${L} ${f(y)}H${W - Rm}"/>` + testo(L - 8, y + 4, v > 0 ? `+${v}` : String(v).replace('-', '−'), 'ts', 'end');
  }
  RES.forEach((r, k) => {
    const hh = Math.abs(r) * uB;
    s += `<rect class="${r > 0 ? 'ra' : 'r2'}" x="${f(X(k) - lb / 2)}" y="${f(r > 0 ? yB0 - hh : yB0)}" width="${lb}" height="${f(hh)}"/>`;
    s += testo(X(k), yB0 + 62, k < 10 ? String(k) : '10+', 'ts', 'middle');
  });
  s += testo(W - Rm, yB0 + 82, 'dadi con 5 o 6 in un lancio', 'ts', 'end');
  s += testo(L, H - 6, `χ² = somma dei quadrati degli scarti = ${it(chi2)}, con 10 gradi di libertà`, 'ta');
  s += '\n</svg>\n';
  fs.writeFileSync(path.join(OUT, '02-dadi.svg'), s);
}

// ---------- disposizione sistematica e quadrato latino ----------
{
  const W = 640, H = 356, C = 42, Y0 = 62;
  const SIST = Array.from({ length: 5 }, () => ['A', 'B', 'C', 'D', 'E']);
  const LATINO = ['BDAEC', 'EACBD', 'CEDAB', 'ACBDE', 'DBECA'].map((r) => r.split(''));
  // controllo: ogni lettera una volta per riga e per colonna
  for (let i = 0; i < 5; i++) {
    if (new Set(LATINO[i]).size !== 5 || new Set(LATINO.map((r) => r[i])).size !== 5) throw new Error('quadrato latino non valido');
  }
  let s = apri(W, H);
  const griglia = (x0, tab, titolo, nota) => {
    let g = testo(x0 + (C * 5) / 2, 24, titolo, 'tt', 'middle');
    for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) {
      const x = x0 + c * C, y = Y0 + r * C, t = tab[r][c];
      g += `<rect class="r2" x="${x}" y="${y}" width="${C}" height="${C}" opacity="${(0.06 + c * 0.075).toFixed(2)}"/>`;
      if (t === 'A') g += `<rect class="ra" x="${x + 3}" y="${y + 3}" width="${C - 6}" height="${C - 6}" opacity=".85"/>`;
      g += `<rect class="fg2" x="${x}" y="${y}" width="${C}" height="${C}"/>`;
      g += `<text${t === 'A' ? ' class="tt rc"' : ''} x="${x + C / 2}" y="${y + C / 2 + 5}" text-anchor="middle">${t}</text>`;
    }
    g += `<path class="fq2" d="M${x0} ${Y0 + 5 * C + 18}H${x0 + 5 * C - 6}m0 0l-7 -4m7 4l-7 4"/>`;
    g += testo(x0, Y0 + 5 * C + 38, 'terreno via via più fertile', 'ts');
    g += testo(x0 + (C * 5) / 2, Y0 + 5 * C + 66, nota, 'ta', 'middle');
    return g;
  };
  s += griglia(48, SIST, 'Disposizione sistematica', 'A sta sempre sul terreno peggiore');
  s += griglia(W - 48 - 5 * C, LATINO, 'Quadrato latino, tirato a sorte', 'A una volta per riga e per colonna');
  s += '\n</svg>\n';
  fs.writeFileSync(path.join(OUT, '02-blocchi.svg'), s);
}

// ---------- gli strumenti e i problemi da cui nascono ----------
{
  const VOCI = [
    ['1886', 'Regressione verso la media', 'Galton · stature di genitori e figli'],
    ['1888', 'Correlazione', 'Galton · statura e avambraccio'],
    ['1900', 'Chi quadrato', 'K. Pearson · dadi, granchi, tabelle di frequenze'],
    ['1908', 'Test t', 'Student (Gosset) · orzo e luppolo alla Guinness'],
    ['1918', 'Varianza e sue componenti', 'Fisher · la somiglianza tra parenti'],
    ['1922', 'Massima verosimiglianza', 'Fisher · stimare un parametro dai dati'],
    ['1923', 'Analisi della varianza', 'Fisher e Mackenzie · patate e concimi'],
    ['1925', 'Randomizzazione', 'Fisher · parcelle di campo, tazze di tè'],
    ['1933', 'Errori di primo e secondo tipo', 'Neyman e E. Pearson · scegliere tra due ipotesi'],
    ['1937', 'Intervalli di confidenza', 'Neyman · dire quanto è incerta una stima'],
  ];
  const W = 540, P = 46, Y0 = 34, H = Y0 + P * VOCI.length + 2, XA = 70;
  let s = apri(W, H);
  s += `<path class="fg2" d="M${XA} ${Y0 - 14}V${Y0 + P * (VOCI.length - 1) + 14}"/>`;
  VOCI.forEach(([anno, cosa, chi], i) => {
    const y = Y0 + i * P;
    s += `<circle class="rs" cx="${XA}" cy="${y}" r="6"/>`;
    s += testo(XA - 16, y + 4, anno, 'ts', 'end') + testo(XA + 22, y + 1, cosa, 'tt') + testo(XA + 22, y + 19, chi, 'ts');
  });
  s += '\n</svg>\n';
  fs.writeFileSync(path.join(OUT, '02-strumenti.svg'), s);
}

// ---------- i due errori ----------
{
  const W = 640, H = 318, SD = 62, X0 = 196, DELTA = 2.8, Z = 1.645, Y0 = 250, ALT = 152 / phi(0);
  const X1 = X0 + DELTA * SD, XC = X0 + Z * SD;
  const y = (x, m) => Y0 - ALT * phi((x - m) / SD);
  const curva = (m, a, b) => { let d = ''; for (let x = a; x <= b + 0.01; x += 3) d += `${d ? 'L' : 'M'}${f(x)} ${f(y(x, m))}`; return d; };
  const beta = Phi(Z - DELTA);
  console.log('02-errori: alfa 0,05 · beta', beta.toFixed(3), '· potenza', (1 - beta).toFixed(3));
  let s = apri(W, H);
  s += `<path class="r2" opacity=".3" d="${curva(X1, X1 - 3.4 * SD, XC)}L${f(XC)} ${Y0}L${f(X1 - 3.4 * SD)} ${Y0}Z"/>`;
  s += `<path class="ra" opacity=".75" d="M${f(XC)} ${Y0}L${curva(X0, XC, X0 + 3.6 * SD).slice(1)}L${f(X0 + 3.6 * SD)} ${Y0}Z"/>`;
  s += `<path class="fg" d="${curva(X0, X0 - 3 * SD, X0 + 3.6 * SD)}"/><path class="fg" d="${curva(X1, X1 - 3.4 * SD, X1 + 3 * SD)}"/>`;
  s += `<path class="fq2" d="M10 ${Y0}H${W - 10}"/><path class="fq" d="M${f(XC)} 40V${Y0 + 8}"/>`;
  s += testo(X0, 74, 'se vale l’ipotesi nulla', 'tt', 'middle') + testo(X1 + 22, 74, 'se vale l’alternativa', 'tt', 'middle');
  s += testo(XC, 30, 'soglia di rifiuto', 'ts', 'middle');
  s += `<path class="fa" d="M${f(XC + 26)} ${Y0 - 9}L${f(XC + 96)} ${Y0 + 32}"/>` + testo(XC + 100, Y0 + 40, 'α: falso allarme (primo tipo)', 'ta');
  s += `<path class="fa" d="M${f(XC - 22)} ${Y0 - 12}L${f(XC - 86)} ${Y0 + 32}"/>` + testo(XC - 90, Y0 + 40, 'β: effetto mancato (secondo tipo)', 'ta', 'end');
  s += testo(X1 + 30, Y0 - 52, 'potenza', 'ts', 'middle') + testo(X1 + 30, Y0 - 36, '1 − β', 'ts', 'middle');
  s += testo(W - 12, Y0 + 62, 'valore della statistica calcolata sui dati →', 'ts', 'end');
  s += '\n</svg>\n';
  fs.writeFileSync(path.join(OUT, '02-errori.svg'), s);
}
console.log('figure della sala II scritte in', OUT);
