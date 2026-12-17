// Genera le figure della sala XI: il ciclo del sequenziamento per sintesi, una lettura in FASTQ e in SAM,
// letture corte e lunghe su una ripetizione, e la firma (una cella a flusso con i grappoli).
// Uso: node tools/figure/11.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const QUI = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(QUI, '../../src/figure');

const f = (n) => Number(n.toFixed(1));
const apri = (w, h) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" class="figura">\n`;
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const testo = (x, y, t, cls = '', anc = 'middle') => `<text${cls ? ` class="${cls}"` : ''} x="${f(x)}" y="${f(y)}" text-anchor="${anc}">${t}</text>`;
const rett = (x, y, w, h, cls, extra = '') => `<rect class="${cls}" x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}"${extra}/>`;
const linea = (x1, y1, x2, y2, cls) => `<line class="${cls}" x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}"/>`;
const freccia = (x1, y1, x2, y2, cls = 'fg2') => {
  const a = Math.atan2(y2 - y1, x2 - x1), l = 6;
  const p1 = [x2 - l * Math.cos(a - 0.45), y2 - l * Math.sin(a - 0.45)], p2 = [x2 - l * Math.cos(a + 0.45), y2 - l * Math.sin(a + 0.45)];
  return `${linea(x1, y1, x2, y2, cls)}<path class="${cls}" d="M${f(p1[0])} ${f(p1[1])}L${f(x2)} ${f(y2)}L${f(p2[0])} ${f(p2[1])}"/>`;
};
const salva = (nome, s) => { fs.writeFileSync(path.join(OUT, `${nome}.svg`), `${s}\n</svg>\n`); console.log(nome); };
// generatore ripetibile (mulberry32)
const rng = (seme) => () => { seme |= 0; seme = (seme + 0x6d2b79f5) | 0; let t = Math.imul(seme ^ (seme >>> 15), 1 | seme); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

// ---------- 1. il ciclo con i terminatori reversibili ----------
{
  const W = 640, H = 356;
  let s = apri(W, H);
  const titoli = ['1. Aggiunta', '2. Foto', '3. Taglio', '4. Di nuovo'];
  const dida = [['una base colorata', 'e bloccata'], ['un colore', 'per grappolo'], ['via colore', 'e blocco'], ['la base', 'successiva']];
  const pw = 148, gap = 9, x0 = 6, base = 168, passo = 13;
  // tre filamenti dello stesso grappolo: tutte le copie aggiungono la stessa base
  for (let k = 0; k < 4; k++) {
    const px = x0 + k * (pw + gap);
    s += rett(px, 8, pw, 206, 'zu', ' rx="6"');
    s += testo(px + pw / 2, 28, titoli[k], 'tt');
    s += testo(px + pw / 2, 190, dida[k][0], 'ta');
    s += testo(px + pw / 2, 206, dida[k][1], 'ta');
    s += linea(px + 12, base + 2, px + pw - 12, base + 2, 'fg');
    for (let j = 0; j < 3; j++) {
      const sx = px + 38 + j * 34;
      s += linea(sx, base, sx, 66, 'fg2'); // lo stampo
      const fatte = k === 3 ? 4 : 3; // basi già lette (grigie)
      for (let b = 0; b < fatte; b++) s += rett(sx + 3, base - 12 - b * passo, 11, 11, 'r3', ' rx="2"');
      const yNuova = base - 12 - (k === 3 ? 4 : 3) * passo;
      if (k === 0 || k === 1) {
        s += rett(sx + 3, yNuova, 11, 11, 'G', ' rx="2"');
        s += rett(sx + 4, yNuova - 4, 9, 3.5, 'r1');
      } else if (k === 2) {
        s += rett(sx + 3, yNuova, 11, 11, 'r3', ' rx="2"');
        s += `<circle class="G" cx="${f(sx + 9 + 8)}" cy="${f(yNuova - 20 - j * 4)}" r="3.4"/>`;
        s += rett(sx + 4 + 2, yNuova - 30 - j * 4, 8, 3, 'r1');
      } else {
        s += rett(sx + 3, yNuova, 11, 11, 'A', ' rx="2"');
        s += rett(sx + 4, yNuova - 4, 9, 3.5, 'r1');
      }
    }
    if (k === 1) {
      // la telecamera
      const cx = px + pw / 2;
      s += rett(cx - 17, 36, 34, 18, 'r2', ' rx="3"');
      s += `<circle class="rc" cx="${f(cx)}" cy="45" r="5"/>`;
      for (const dx of [-30, 0, 30]) s += linea(cx + dx * 0.3, 56, cx + dx, 92, 'fq');
    }
    if (k < 3) s += freccia(px + pw + 1, 110, px + pw + gap - 1, 110, 'fg2');
  }
  // la striscia dei cicli: sei grappoli fotografati quattro volte
  const seq = ['GATC', 'CTTA', 'AGCA', 'TTGC', 'GCAT', 'ACGG'];
  const pos = [[22, 30], [58, 22], [92, 40], [30, 66], [70, 70], [104, 74]];
  const yS = 234, bw = 124;
  s += testo(6, yS + 8, 'Gli stessi sei grappoli in quattro cicli', 'ts', 'start');
  for (let c = 0; c < 4; c++) {
    const bx = 6 + c * (bw + 12);
    s += rett(bx, yS + 16, bw, 96, 'pc', ' rx="4"');
    s += `<rect class="fa" x="${bx}" y="${yS + 16}" width="${bw}" height="96" rx="4"/>`;
    s += testo(bx + bw / 2, yS + 126, `ciclo ${c + 1}`, 'ah');
    pos.forEach(([x, y], i) => {
      s += `<circle class="${seq[i][c]}" cx="${f(bx + x)}" cy="${f(yS + 16 + y)}" r="7.5"/>`;
      if (i === 0) s += `<circle class="fg" cx="${f(bx + x)}" cy="${f(yS + 16 + y)}" r="11"/>`;
    });
  }
  const lx = 6 + 4 * (bw + 12) - 2;
  s += testo(lx + 46, yS + 52, 'il grappolo', 'ta');
  s += testo(lx + 46, yS + 68, 'cerchiato:', 'ta');
  [...seq[0]].forEach((b, i) => { s += testo(lx + 16 + i * 20, yS + 96, b, `at ${b}`); });
  salva('11-ciclo', s);
}

// ---------- 2. una lettura in FASTQ e in SAM ----------
{
  const W = 920, H = 466, cw = 6.32; // larghezza di un carattere a 10,5 px monospazio
  const RIF = 'TTGACCTAGGCATCAGTTCAACGTGGATCCTGAAACGTTAGCATGGTCAACCGT'; // riferimento d'esempio
  // la lettura: 30 basi uguali al riferimento, 2 inserite, 18 uguali
  const lettura = RIF.slice(2, 32) + 'GG' + RIF.slice(32, 50);
  const qual = 'IIIIIIIIIIIIHIIIIIIIIIIIIIIGIIIIIIIIGGGGEEEDDB@?;#';
  if (lettura.length !== 50 || qual.length !== 50) throw new Error('lunghezze');
  let s = apri(W, H);
  // FASTQ
  s += testo(10, 22, 'FASTQ: la lettura come esce dal sequenziatore', 'tt', 'start');
  const righe = ['@lettura_042', lettura, '+', qual];
  const note = ['nome della lettura', '50 basi', 'separatore', 'qualità: un carattere per base'];
  righe.forEach((r, i) => {
    const y = 50 + i * 20;
    s += testo(20, y, esc(r), 'ah', 'start');
    s += testo(360, y, note[i], 'ta', 'start');
  });
  // due caratteri di qualità spiegati
  const yQ = 50 + 3 * 20;
  const xI = 20 + 0.5 * cw, xH = 20 + 49.5 * cw;
  s += freccia(xI, yQ + 6, xI + 20, yQ + 30, 'fg2');
  s += testo(xI + 24, yQ + 38, 'I = codice 73 − 33 = phred 40: un errore su 10.000', 'ah', 'start');
  s += freccia(xH, yQ + 6, xH + 120, yQ + 52, 'fg2');
  s += testo(xH + 124, yQ + 58, '# = codice 35 − 33 = phred 2: sbagliata quasi due volte su tre', 'ah', 'start');
  // SAM
  const y0 = 222;
  s += testo(10, y0, 'SAM: la stessa lettura allineata al riferimento, una riga di undici campi', 'tt', 'start');
  const campi = [['lettura_042', 'nome'], ['99', 'indicatori'], ['chr21', 'cromosoma'], ['18043512', 'posizione'], ['60', 'qualità all.'], ['30M2I18M', 'CIGAR'], ['=', 'compagna'], ['18043790', 'pos. compagna'], ['328', 'frammento']];
  let x = 10;
  for (const [v, et] of campi) {
    const w = Math.max(v.length * 7.4 + 16, et.length * 6.1 + 10);
    s += rett(x, y0 + 12, w, 28, 'zu', ' rx="3"');
    s += testo(x + w / 2, y0 + 31, esc(v), 'at');
    s += testo(x + w / 2, y0 + 56, et, 'ah');
    x += w + 6;
  }
  const y1 = y0 + 72;
  [[lettura, 'basi'], [qual, 'qualità']].forEach(([v, et], i) => {
    const xx = 10 + i * (50 * cw + 30), w = 50 * cw + 16;
    s += rett(xx, y1, w, 26, 'zu', ' rx="3"');
    s += testo(xx + 8, y1 + 17, esc(v), 'ah', 'start');
    s += testo(xx + w / 2, y1 + 42, et, 'ah');
  });
  // che cosa dice la stringa CIGAR
  const y2 = y1 + 74;
  s += testo(10, y2, 'La stringa CIGAR 30M2I18M, letta sul riferimento:', 'ts', 'start');
  const xa = 110, pc = 7.6, rif = RIF.slice(2, 32) + '--' + RIF.slice(32, 50);
  s += testo(xa - 10, y2 + 28, 'riferimento', 'ta', 'end');
  s += testo(xa - 10, y2 + 48, 'lettura', 'ta', 'end');
  s += rett(xa + 30 * pc - 1, y2 + 14, 2 * pc + 2, 40, 'ra', ' opacity="0.25" rx="2"');
  for (let i = 0; i < 50; i++) {
    s += testo(xa + i * pc + pc / 2, y2 + 28, rif[i], 'ah');
    s += testo(xa + i * pc + pc / 2, y2 + 48, lettura[i], 'ah');
  }
  const tratti = [[0, 30, '30M: allineate', 0], [30, 32, '2I: inserite', 16], [32, 50, '18M: allineate', 0]];
  for (const [a, b, t, giu] of tratti) {
    const xa1 = xa + a * pc, xb = xa + b * pc;
    s += `<path class="fa" d="M${f(xa1 + 1)} ${y2 + 58}v5H${f(xb - 1)}v-5"/>`;
    if (giu) s += linea((xa1 + xb) / 2, y2 + 64, (xa1 + xb) / 2, y2 + 82, 'fa');
    s += testo((xa1 + xb) / 2, y2 + 78 + giu, t, 'ah');
  }
  salva('11-fastq-sam', s);
}

// ---------- 3. letture corte e lunghe su una ripetizione ----------
{
  const W = 920, H = 298;
  let s = apri(W, H);
  const pezzi = [['A', 90, false], ['R', 120, true], ['B', 90, false], ['R', 120, true], ['C', 90, false], ['R', 120, true], ['D', 90, false]];
  const x0 = 130, yG = 132;
  let x = x0;
  const tratti = [];
  for (const [n, w, rip] of pezzi) {
    s += rett(x, yG, w, 16, rip ? 'rs' : 'r2', ' rx="2"');
    s += testo(x + w / 2, yG + 36, n, rip ? 'tt' : 'tt');
    tratti.push({ n, a: x, b: x + w, rip });
    x += w;
  }
  const xFine = x;
  s += testo(x0 - 8, yG + 13, 'genoma', 'ta', 'end');
  // letture corte, lunghe 44 unità, ogni 13 unità su tre file
  const lc = 44, dentro = (a, b) => tratti.some((t) => t.rip && a >= t.a && b <= t.b);
  let fila = 0;
  for (let a = x0 - 20; a + lc <= xFine + 20; a += 13) {
    const y = 48 + (fila % 5) * 14;
    s += rett(a, y, lc, 7, dentro(a, a + lc) ? 'r3' : 'r1', ' rx="1.5"');
    fila++;
  }
  s += testo(x0 - 8, 76, 'letture', 'ta', 'end');
  s += testo(x0 - 8, 92, 'corte', 'ta', 'end');
  // una lettura lunga che scavalca la seconda copia di R, da B a C
  const tB = tratti[2], tC = tratti[4];
  const la = tB.a + 46, lb = tC.a + 54;
  s += rett(la, yG + 52, lb - la, 9, 'ra', ' rx="2"');
  s += testo(la - 8, yG + 60, 'lettura lunga', 'ta', 'end');
  // i due montaggi
  const y3 = 232;
  s += testo(x0, y3 - 14, 'Le letture corte grigie potrebbero venire da qualunque copia di R: due montaggi le spiegano ugualmente.', 'ts', 'start');
  const montaggi = [['A', 'R', 'B', 'R', 'C', 'R', 'D'], ['A', 'R', 'C', 'R', 'B', 'R', 'D']];
  montaggi.forEach((m, i) => {
    const bx = x0, by = y3 + i * 34;
    m.forEach((n, j) => {
      s += rett(bx + j * 40, by, 36, 22, n === 'R' ? 'rs' : 'zu', ' rx="3"');
      s += testo(bx + j * 40 + 18, by + 16, n, 'at');
    });
    s += testo(bx + 7 * 40 + 10, by + 16, i === 0 ? '← quello giusto: la lettura lunga lega B a C' : '← escluso dalla lettura lunga', 'ta', 'start');
  });
  salva('11-ripetizione', s);
}

// ---------- 4. la firma: una cella a flusso con i grappoli ----------
{
  const W = 520, H = 520, r = rng(2005);
  let s = apri(W, H);
  // il vetrino con otto corsie
  s += rett(70, 18, 300, 484, 'zu', ' rx="14"');
  const corsie = 8, cw = 28, gap = 6, xc0 = 70 + (300 - (corsie * cw + (corsie - 1) * gap)) / 2;
  for (let c = 0; c < corsie; c++) {
    const x = xc0 + c * (cw + gap);
    s += rett(x, 44, cw, 432, 'rc', ' rx="10"');
    s += `<rect class="fa" x="${f(x)}" y="44" width="${cw}" height="432" rx="10"/>`;
    for (let k = 0; k < 150; k++) {
      const px = x + 4 + r() * (cw - 8), py = 52 + r() * 416;
      s += `<circle class="r1" cx="${f(px)}" cy="${f(py)}" r="${f(0.8 + r() * 1.3)}" opacity="${f(0.25 + r() * 0.7)}"/>`;
    }
  }
  // la lente: i grappoli di un riquadro in un ciclo, colorati per base
  const lx = 392, ly = 300, lr = 112;
  const qx = xc0 + 5 * (cw + gap) + 4, qy = 300;
  s += `<rect class="fg" x="${f(qx)}" y="${qy - 10}" width="20" height="20"/>`;
  s += `<path class="fg2" d="M${f(qx + 20)} ${qy - 10}L${f(lx - lr * 0.72)} ${f(ly - lr * 0.7)}M${f(qx + 20)} ${qy + 10}L${f(lx - lr * 0.72)} ${f(ly + lr * 0.7)}"/>`;
  s += `<circle class="pc" cx="${lx}" cy="${ly}" r="${lr}"/>`;
  const basi = 'ACGT';
  for (let k = 0; k < 70; k++) {
    const a = r() * 2 * Math.PI, d = Math.sqrt(r()) * (lr - 12);
    s += `<circle class="${basi[(r() * 4) | 0]}" cx="${f(lx + d * Math.cos(a))}" cy="${f(ly + d * Math.sin(a))}" r="${f(5 + r() * 3.5)}" opacity="0.9"/>`;
  }
  s += `<circle class="fg" cx="${lx}" cy="${ly}" r="${lr}"/>`;
  salva('11-firma', s);
}
