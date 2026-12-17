// Genera le figure della sala XIV: la nuvola di punti (firma), il chip a gocce, la catena di analisi,
// il paesaggio di Waddington, la griglia di punti su un tessuto.
// Uso: node tools/figure/14.mjs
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
const gauss = (r) => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
const freccia = (x1, y1, x2, y2, cls = 'fg2') => {
  const a = Math.atan2(y2 - y1, x2 - x1), p = 7;
  const ala = (s) => `${f(x2 - p * Math.cos(a + s * 0.5))} ${f(y2 - p * Math.sin(a + s * 0.5))}`;
  return `<path class="${cls}" d="M${f(x1)} ${f(y1)}L${f(x2)} ${f(y2)}M${ala(1)}L${f(x2)} ${f(y2)}L${ala(-1)}"/>`;
};
const cerchio = (x, y, r, cls, extra = '') => `<circle class="${cls}" cx="${f(x)}" cy="${f(y)}" r="${f(r)}"${extra}/>`;

// ---------- firma: una mappa a due dimensioni, isole di cellule e una traiettoria ----------
{
  const W = 520, r = rng(14);
  let s = apri(W, W);
  const isole = [
    { x: 150, y: 140, sx: 44, sy: 30, n: 150, op: 0.95 },
    { x: 380, y: 120, sx: 30, sy: 26, n: 90, op: 0.75 },
    { x: 410, y: 300, sx: 22, sy: 34, n: 70, op: 0.55 },
    { x: 120, y: 390, sx: 36, sy: 22, n: 100, op: 0.85 },
    { x: 300, y: 430, sx: 16, sy: 14, n: 35, op: 0.6 },
    { x: 455, y: 450, sx: 12, sy: 12, n: 18, op: 0.95 },
  ];
  for (const is of isole) {
    for (let i = 0; i < is.n; i++) {
      const x = is.x + is.sx * gauss(r), y = is.y + is.sy * gauss(r);
      s += cerchio(x, y, 4, 'r1', ` opacity="${is.op}"`);
    }
  }
  // traiettoria: una curva da un’isola all’altra, sempre più chiara man mano che procede
  const P = [[175, 175], [230, 260], [300, 250], [370, 285]];
  const bez = (t) => [0, 1].map((k) => (1 - t) ** 3 * P[0][k] + 3 * (1 - t) ** 2 * t * P[1][k] + 3 * (1 - t) * t * t * P[2][k] + t ** 3 * P[3][k]);
  for (let i = 0; i < 130; i++) {
    const t = r();
    const [x, y] = bez(t);
    s += cerchio(x + 9 * gauss(r), y + 9 * gauss(r), 3.6, 'r1', ` opacity="${f(0.2 + 0.8 * t)}"`);
  }
  salva('14-firma', s);
}

// ---------- il chip a gocce e il filamento sulla perlina ----------
{
  const W = 920, H = 380, r = rng(2015);
  let s = apri(W, H);
  const yc = 190, mezzo = 26;
  // canali d'acqua: cellule dall'alto a sinistra, perline dal basso a sinistra, che si uniscono
  s += `<path class="fg2" d="M20 ${yc - 110 - mezzo}H90Q130 ${yc - 110 - mezzo} 160 ${yc - mezzo}H${300 - mezzo}"/>`;
  s += `<path class="fg2" d="M20 ${yc - 110 + mezzo}H70Q100 ${yc - 110 + mezzo} 125 ${yc - 40}Q138 ${yc} 125 ${yc + 40}Q100 ${yc + 110 - mezzo} 70 ${yc + 110 - mezzo}H20"/>`;
  s += `<path class="fg2" d="M20 ${yc + 110 + mezzo}H90Q130 ${yc + 110 + mezzo} 160 ${yc + mezzo}H${300 - mezzo}"/>`;
  // canali dell'olio, dall'alto e dal basso
  s += `<path class="fg2" d="M${300 - mezzo} ${yc - mezzo}V20M${300 + mezzo} 20V${yc - mezzo}H640"/>`;
  s += `<path class="fg2" d="M${300 - mezzo} ${yc + mezzo}V${H - 20}M${300 + mezzo} ${H - 20}V${yc + mezzo}H640"/>`;
  s += testo(28, yc - 148, 'cellule', 'ts', 'start') + testo(28, yc + 160, 'perline con il codice a barre', 'ts', 'start');
  s += testo(300 + mezzo + 10, 40, 'olio', 'ts', 'start') + testo(300 + mezzo + 10, H - 28, 'olio', 'ts', 'start');
  s += freccia(300, 50, 300, 92, 'fg2') + freccia(300, H - 50, 300, H - 92, 'fg2');
  // cellule e perline che arrivano
  for (let i = 0; i < 3; i++) s += cerchio(40 + i * 34, yc - 110, 6, 'rm');
  for (let i = 0; i < 3; i++) s += cerchio(36 + i * 34, yc + 110, 9, 'rk');
  // gocce nel canale d'uscita: vuote, giuste, una con due cellule
  const gocce = ['v', 'ok', 'v', 'v', 'ok', 'due', 'v'];
  gocce.forEach((g, i) => {
    const x = 360 + i * 40;
    s += cerchio(x, yc, 17, 'zu');
    if (g === 'ok' || g === 'due') s += cerchio(x - 5, yc + 5, 6.5, 'rk');
    if (g === 'ok') s += cerchio(x + 6, yc - 5, 4.5, 'rm');
    if (g === 'due') { s += cerchio(x + 7, yc - 6, 4.5, 'rm') + cerchio(x + 4, yc + 9, 4.5, 'rm'); }
  });
  s += testo(360, yc + 48, 'vuota', 'ta') + testo(560, yc + 48, 'due cellule', 'ta') + testo(520, yc - 32, 'una cellula, una perlina', 'ta');
  s += `<path class="fq" d="M${360 + 40 - 5} ${yc - 10}L${668 - 36} 84"/>`;
  // a destra, ingrandito: la perlina e un filamento
  const bx = 668, by = 70;
  s += cerchio(bx, by, 34, 'rk');
  const pezzi = [
    { da: by + 34, a: by + 74, cls: 'r2', t: 'tratto per la PCR' },
    { da: by + 74, a: by + 130, cls: 'rk', t: 'codice a barre della cellula' },
    { da: by + 130, a: by + 168, cls: 'ra', t: 'identificatore molecolare (UMI)' },
    { da: by + 168, a: by + 258, cls: 'T', t: 'coda di T' },
  ];
  for (const p of pezzi) {
    s += `<rect class="${p.cls}" x="${bx - 6}" y="${p.da}" width="12" height="${p.a - p.da - 2}" rx="2"/>`;
    s += `<path class="fa" d="M${bx + 9} ${f((p.da + p.a) / 2)}H${bx + 22}"/>` + testo(bx + 26, (p.da + p.a) / 2 + 4, p.t, 'ts', 'start');
  }
  // l'RNA messaggero con la coda di A, appaiato alla coda di T
  s += `<rect class="A" x="${bx + 9}" y="${by + 168}" width="6" height="88" rx="2"/>`;
  s += `<path class="fg" d="M${bx + 12} ${by + 256}C${bx + 12} ${by + 290} ${bx + 40} ${by + 280} ${bx + 46} ${by + 310}"/>`;
  s += testo(bx + 54, by + 302, 'RNA messaggero', 'ts', 'start') + testo(bx + 54, by + 318, 'con la coda di A', 'ts', 'start');
  s += testo(bx - 44, by + 4, 'perlina', 'ta', 'end');
  salva('14-goccia', s);
}

// ---------- dalla matrice alla mappa: la catena di analisi ----------
{
  const W = 920, H = 300, r = rng(7);
  let s = apri(W, H);
  const bw = 128, gap = 30, y0 = 56, bh = 150;
  const xs = Array.from({ length: 6 }, (_, i) => 6 + i * (bw + gap));
  const titoli = [['matrice', 'di conteggi'], ['controllo', 'di qualità'], ['normalizzazione,', 'geni variabili'], ['PCA', ''], ['grafo dei vicini', 'e gruppi'], ['mappa', 'e nomi']];
  const scelte = ['', 'soglie', 'quanti geni', 'quante componenti', 'k, risoluzione', 'perplessità'];
  xs.forEach((x, i) => {
    s += `<rect class="zu" x="${x}" y="${y0}" width="${bw}" height="${bh}" rx="6"/>`;
    s += testo(x + bw / 2, 26, titoli[i][0], 'ts') + (titoli[i][1] ? testo(x + bw / 2, 42, titoli[i][1], 'ts') : '');
    if (i) {
      s += freccia(x - gap + 4, y0 + bh / 2, x - 4, y0 + bh / 2, 'fg');
      s += testo(x - gap / 2, y0 + bh + 28 + (i % 2) * 18, scelte[i], 'ta');
    }
  });
  // 1: matrice quasi vuota
  {
    const x = xs[0] + 14, c = 10, l = 10;
    for (let i = 0; i < 10; i++) for (let j = 0; j < 13; j++) {
      const v = r();
      s += `<rect class="${v < 0.12 ? 'r1' : v < 0.22 ? 'r2' : 'r3'}" x="${x + i * l}" y="${y0 + 10 + j * l}" width="${c - 2}" height="${c - 2}"${v >= 0.22 ? ' opacity="0.45"' : ''}/>`;
    }
  }
  // 2: le stesse colonne, alcune scartate
  {
    const x = xs[1] + 14, l = 10;
    for (let i = 0; i < 10; i++) {
      const via = i === 2 || i === 6 || i === 9;
      for (let j = 0; j < 13; j++) s += `<rect class="${via ? 'r3' : r() < 0.2 ? 'r1' : 'r3'}" x="${x + i * l}" y="${y0 + 10 + j * l}" width="8" height="8"${via ? ' opacity="0.25"' : ''}/>`;
      if (via) s += `<path class="sa fg" d="M${x + i * l - 1} ${y0 + 8}L${x + i * l + 9} ${y0 + 142}"/>`;
    }
  }
  // 3: varianza per gene e soglia
  {
    const x = xs[2] + 12;
    for (let i = 0; i < 18; i++) {
      const v = 18 + 100 * r() ** 3;
      s += `<rect class="${v > 60 ? 'ra' : 'r2'}" x="${x + i * 6}" y="${y0 + bh - 12 - v}" width="4" height="${f(v)}"/>`;
    }
    s += `<path class="fq" d="M${x - 4} ${y0 + bh - 72}H${x + 110}"/>`;
  }
  // 4: PCA, una nuvola allungata con due assi
  {
    const cx = xs[3] + bw / 2, cy = y0 + bh / 2, a = -0.5;
    s += `<path class="fg2" d="M${f(cx - 52 * Math.cos(a))} ${f(cy - 52 * Math.sin(a))}L${f(cx + 52 * Math.cos(a))} ${f(cy + 52 * Math.sin(a))}M${f(cx + 26 * Math.sin(a))} ${f(cy - 26 * Math.cos(a))}L${f(cx - 26 * Math.sin(a))} ${f(cy + 26 * Math.cos(a))}"/>`;
    for (let i = 0; i < 60; i++) {
      const u = 22 * gauss(r), v = 8 * gauss(r);
      s += cerchio(cx + u * Math.cos(a) - v * Math.sin(a), cy + u * Math.sin(a) + v * Math.cos(a), 2.4, 'r1', ' opacity="0.7"');
    }
  }
  // 5: grafo dei vicini con tre comunità
  {
    const cx = xs[4] + bw / 2, cy = y0 + bh / 2;
    const centri = [[cx - 30, cy - 28, 'rm', 'sm'], [cx + 30, cy - 18, 'rk', 'sk'], [cx - 4, cy + 36, 'rs', 'ss']];
    const nodi = [];
    for (const [x, y, c, sc] of centri) for (let i = 0; i < 7; i++) nodi.push([x + 15 * gauss(r), y + 12 * gauss(r), c, sc]);
    let archi = '';
    nodi.forEach((a, i) => {
      const vic = nodi.map((b, j) => [Math.hypot(a[0] - b[0], a[1] - b[1]), j]).filter(([, j]) => j !== i).sort((p, q) => p[0] - q[0]).slice(0, 2);
      for (const [, j] of vic) archi += `<path class="fa" d="M${f(a[0])} ${f(a[1])}L${f(nodi[j][0])} ${f(nodi[j][1])}"/>`;
    });
    s += archi + nodi.map(([x, y, c]) => cerchio(x, y, 3.6, c)).join('');
  }
  // 6: la mappa con le isole e i nomi
  {
    const cx = xs[5] + bw / 2, cy = y0 + bh / 2;
    const is = [[cx - 26, cy - 30, 'rm', 'tipo 1'], [cx + 30, cy - 8, 'rk', 'tipo 2'], [cx - 14, cy + 38, 'rs', 'tipo 3']];
    for (const [x, y, c, t] of is) {
      for (let i = 0; i < 22; i++) s += cerchio(x + 10 * gauss(r), y + 8 * gauss(r), 2.4, c);
      s += testo(x, y - 26, t, 'ts');
    }
  }
  salva('14-pipeline', s);
}

// ---------- il paesaggio epigenetico di Waddington, ridisegnato ----------
{
  const W = 420, H = 410;
  let s = apri(W, H);
  const centri = (v) => {
    if (v < 0.34) return [0];
    const s1 = 0.46 * Math.min(1, (v - 0.34) / 0.3);
    if (v < 0.68) return [-s1, s1];
    const s2 = 0.2 * Math.min(1, (v - 0.68) / 0.26);
    return [-0.46 - s2, -0.46 + s2, 0.46 - s2, 0.46 + s2];
  };
  const quota = (x, v) => {
    const w = 0.2 - 0.07 * v, prof = 0.35 + 0.65 * v;
    let m = 0;
    for (const c of centri(v)) m = Math.max(m, Math.exp(-((x - c) ** 2) / (2 * w * w)));
    return -prof * m + 0.25 * x * x;
  };
  const proietta = (x, v, z) => {
    const larg = 120 + 75 * v;
    return [W / 2 + larg * x, 70 + 230 * v - 46 * z];
  };
  const NS = 18;
  let fronte = [];
  for (let k = 0; k <= NS; k++) {
    const v = k / NS;
    const pti = [];
    for (let i = 0; i <= 80; i++) { const x = -1 + i / 40; pti.push(proietta(x, v, quota(x, v))); }
    const d = pti.map(([x, y], i) => `${i ? 'L' : 'M'}${f(x)} ${f(y)}`).join('') + `L${f(pti[80][0])} ${H}L${f(pti[0][0])} ${H}Z`;
    s += `<path class="zu" d="${d}"/>`;
    if (k === NS) fronte = pti;
  }
  // i tiranti dei geni, sotto il bordo anteriore
  for (const i of [8, 22, 34, 46, 58, 72]) {
    const [x, y] = fronte[i];
    const px = W / 2 + (x - W / 2) * 0.6;
    s += `<path class="fa" d="M${f(px)} ${H - 46}L${f(x)} ${f(y + 3)}"/>` + cerchio(px, H - 46, 2.5, 'r2');
  }
  // la pallina in cima alla valle principale
  const [bx, by] = proietta(0, 0.02, quota(0, 0.02));
  s += cerchio(bx, by - 9, 9, 'r1');
  s += testo(bx + 18, by - 22, 'una cellula', 'ta', 'start');
  s += testo(W - 8, H - 12, 'destini diversi', 'ta', 'end');
  s += testo(8, H - 12, 'i geni tirano la superficie', 'ta', 'start');
  salva('14-waddington', s);
}

// ---------- una griglia di punti su una sezione di tessuto ----------
{
  const W = 920, H = 380, r = rng(2016);
  let s = apri(W, H);
  const cx = 230, cy = 190;
  // contorno della sezione
  const forma = (a) => 150 + 22 * Math.sin(3 * a + 0.5) + 12 * Math.cos(5 * a);
  const bordo = Array.from({ length: 121 }, (_, i) => { const a = (2 * Math.PI * i) / 120; return [cx + 1.1 * forma(a) * Math.cos(a), cy + 0.95 * forma(a) * Math.sin(a)]; });
  s += `<path class="zu" d="${bordo.map(([x, y], i) => `${i ? 'L' : 'M'}${f(x)} ${f(y)}`).join('')}Z"/>`;
  // tre regioni del tessuto
  s += `<path class="rm" opacity="0.35" d="M${cx - 150} ${cy - 30}Q${cx - 60} ${cy - 120} ${cx + 40} ${cy - 130}L${cx + 60} ${cy - 60}Q${cx - 40} ${cy - 30} ${cx - 140} ${cy + 20}Z"/>`;
  s += `<path class="rk" opacity="0.3" d="M${cx - 120} ${cy + 60}Q${cx} ${cy + 10} ${cx + 150} ${cy + 30}L${cx + 130} ${cy + 110}Q${cx} ${cy + 140} ${cx - 90} ${cy + 120}Z"/>`;
  s += `<path class="rs" opacity="0.35" d="M${cx + 70} ${cy - 110}Q${cx + 160} ${cy - 60} ${cx + 165} ${cy}L${cx + 90} ${cy - 10}Q${cx + 70} ${cy - 60} ${cx + 50} ${cy - 100}Z"/>`;
  // griglia esagonale di punti
  const passo = 26;
  let scelto = null;
  for (let j = 0; j < 14; j++) for (let i = 0; i < 18; i++) {
    const x = 20 + i * passo + (j % 2) * passo / 2, y = 26 + j * passo * 0.866;
    s += cerchio(x, y, 8, 'fg2');
    if (j === 6 && i === 9) scelto = [x, y];
  }
  s += cerchio(scelto[0], scelto[1], 9.5, 'fg sa');
  s += testo(20, H - 6, 'sezione di tessuto su una griglia di punti con codici di posizione', 'ts', 'start');
  // ingrandimento: un punto sopra quattro o cinque cellule
  const zx = 700, zy = 180, R = 120;
  s += `<path class="fq" d="M${scelto[0] + 10} ${scelto[1] - 6}L${zx - R * 0.8} ${zy - R * 0.6}M${scelto[0] + 10} ${scelto[1] + 6}L${zx - R * 0.8} ${zy + R * 0.6}"/>`;
  const cellule = [[zx - 70, zy - 50, 52, 40, 'rm'], [zx + 30, zy - 70, 50, 42, 'rm'], [zx + 70, zy + 20, 46, 50, 'rs'], [zx - 10, zy + 40, 56, 44, 'rk'], [zx - 95, zy + 50, 40, 38, 'rk'], [zx - 30, zy - 5, 30, 26, 'r2']];
  for (const [x, y, a, b, c] of cellule) {
    s += `<ellipse class="${c}" opacity="0.45" cx="${x}" cy="${y}" rx="${a}" ry="${b}"/>`;
    s += cerchio(x + 4 * gauss(r), y + 4 * gauss(r), 8, 'r2');
  }
  s += cerchio(zx, zy, R * 0.72, 'fg sa', ' fill="none"');
  s += testo(zx, zy + R + 22, 'un punto raccoglie l’RNA di più cellule:', 'ta') + testo(zx, zy + R + 40, 'per separarle serve un atlante a cellula singola', 'ta');
  salva('14-spot', s);
}
