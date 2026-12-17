// Genera le figure della sala X: l'insegna (un vetrino a due colori), lo schema dell'ibridazione competitiva,
// la procedura di Benjamini e Hochberg sul loro esempio e un grafico MA prima e dopo la normalizzazione.
// I 15 valori p sono quelli dell'esempio di Benjamini e Hochberg (1995), tratti dalla sperimentazione di Neuhaus et al. (1992).
// I dati del grafico MA sono simulati con un generatore a seme fisso (vedi sotto).
// Uso: node tools/figure/10.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../src/figure');
const f = (n) => Number(n.toFixed(1));
const scrivi = (nome, svg) => { fs.writeFileSync(path.join(OUT, nome), svg.replace(/\n\s*\n/g, '\n')); console.log(nome, svg.length); };

// generatore ripetibile (lo stesso di Moire.rng) e normale di Box-Muller
function rng(seme) {
  let a = seme >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const normale = (r) => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());

// ---------- insegna: 4 × 4 blocchi di 6 × 6 punti, come li stampa un robot con 16 punte ----------
{
  const r = rng(1995);
  const W = 520, passo = 19.2, gap = 12, r0 = 7.2;
  const lato = 4 * 6 * passo + 3 * gap; // 496,8
  const x0 = (W - lato) / 2 + passo / 2;
  const gruppi = { T: [], A: [], G: [], spento: [] };
  // tre «moduli» di geni: alcuni blocchi tendono al rosso, altri al verde, come in un esperimento vero
  const tendenza = Array.from({ length: 16 }, () => normale(r) * 0.6);
  for (let bi = 0; bi < 4; bi++) for (let bj = 0; bj < 4; bj++) for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) {
    const cx = x0 + (bj * 6 + j) * passo + bj * gap, cy = x0 + (bi * 6 + i) * passo + bi * gap;
    const M = tendenza[bi * 4 + bj] + normale(r) * 1.1;
    const lum = Math.min(1, Math.max(0.18, 0.55 + normale(r) * 0.3));
    if (r() < 0.07) { gruppi.spento.push([cx, cy, 0.5]); continue; }
    const k = M > 0.7 ? 'T' : M < -0.7 ? 'A' : 'G';
    gruppi[k].push([cx, cy, lum]);
  }
  const cerchi = (lista, cls) => lista.map(([x, y, o]) => `<circle class="${cls}" cx="${f(x)}" cy="${f(y)}" r="${r0}"${o < 0.98 ? ` opacity="${o.toFixed(2)}"` : ''}/>`).join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${W}" class="figura">
${cerchi(gruppi.spento, 'r3')}
${cerchi(gruppi.G, 'G')}
${cerchi(gruppi.A, 'A')}
${cerchi(gruppi.T, 'T')}
</svg>
`;
  scrivi('10-firma.svg', svg);
}

// ---------- schema dell'ibridazione competitiva ----------
{
  const W = 920, H = 320;
  const freccia = (x1, x2, y, testo) => `<path class="fg2" d="M${x1} ${y}H${x2 - 2}"/><path class="fg2" d="M${x2 - 9} ${y - 5}L${x2} ${y}L${x2 - 9} ${y + 5}"/><text class="ts" x="${f((x1 + x2) / 2)}" y="${y - 12}" text-anchor="middle">${testo}</text>`;
  const onda = (x, y, cls) => `<path class="${cls}" d="M${x} ${y}q6 -7 12 0t12 0t12 0t12 0"/>`;
  const provetta = (x, y, nome, cls) => `<path class="fg" d="M${x} ${y}v86a20 20 0 0 0 40 0v-86"/><path class="fg2" d="M${x - 6} ${y}h52"/>${onda(x + 2, y + 50, cls)}${onda(x + 2, y + 68, cls)}${onda(x + 2, y + 86, cls)}<text class="ts" x="${x + 20}" y="${y + 138}" text-anchor="middle">${nome}</text>`;
  // provette con RNA
  let s = `<text class="tt" x="20" y="30">1. Due campioni di RNA</text>`;
  s += provetta(40, 70, 'campione', 'fg2') + provetta(120, 70, 'riferimento', 'fg2');
  s += freccia(182, 262, 140, 'copia e marcatura');
  // cDNA marcati
  s += `<text class="tt" x="262" y="30">2. DNA marcato</text>`;
  const filamento = (x, y, cls) => `<path class="fg2" d="M${x} ${y}h44"/><circle class="${cls}" cx="${x + 48}" cy="${y}" r="5"/>`;
  for (let i = 0; i < 4; i++) s += filamento(280, 86 + i * 16, 'T');
  for (let i = 0; i < 4; i++) s += filamento(280, 170 + i * 16, 'A');
  s += `<text class="ts" x="350" y="114">Cy5</text><text class="ts" x="350" y="198">Cy3</text>`;
  s += freccia(392, 470, 140, 'si mescolano');
  // vetrino con un punto ingrandito
  s += `<text class="tt" x="478" y="30">3. Ibridazione sul vetrino</text>`;
  s += `<rect class="zu" x="478" y="70" width="150" height="104" rx="4"/>`;
  const esiti = ['T', 'G', 'A', 'G', 'T', 'r3', 'A', 'G', 'G', 'T', 'A', 'G', 'r3', 'A', 'T', 'G', 'G', 'A', 'T', 'G', 'A', 'G', 'r3', 'T'];
  for (let i = 0; i < 4; i++) for (let j = 0; j < 6; j++) s += `<circle class="fq2" cx="${498 + j * 22}" cy="${88 + i * 22}" r="7"/>`;
  s += `<circle class="fa" cx="498" cy="88" r="10"/><path class="fa" d="M498 98L520 206"/>`;
  s += `<circle class="fq2" cx="540" cy="250" r="44"/>`;
  for (let k = 0; k < 5; k++) {
    const x = 516 + k * 12;
    s += `<path class="fg" d="M${x} 280v-30"/>`;
    const c = k % 2 ? 'A' : 'T';
    if (k !== 2) s += `<path class="fg2" d="M${x + 4} 252v-26"/><circle class="${c}" cx="${x + 4}" cy="222" r="3.6"/>`;
  }
  s += `<text class="ta" x="594" y="236">sonde fisse,</text><text class="ta" x="594" y="254">copie marcate</text><text class="ta" x="594" y="272">che si legano</text>`;
  s += freccia(640, 712, 120, 'lettura laser');
  // lettura
  s += `<text class="tt" x="716" y="30">4. Due luci per punto</text>`;
  for (let i = 0; i < 4; i++) for (let j = 0; j < 6; j++) {
    const c = esiti[i * 6 + j];
    s += `<circle class="${c}" cx="${736 + j * 26}" cy="${84 + i * 26}" r="9"/>`;
  }
  const leggenda = [['T', 'più attivo nel campione'], ['A', 'più attivo nel riferimento'], ['G', 'uguale nei due'], ['r3', 'spento in entrambi']];
  leggenda.forEach(([c, t], i) => { s += `<circle class="${c}" cx="${730}" cy="${208 + i * 24}" r="7"/><text class="ts" x="${746}" y="${212 + i * 24}">${t}</text>`; });
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" class="figura">
${s}
</svg>
`;
  scrivi('10-vetrino.svg', svg);
}

// ---------- Benjamini e Hochberg sul loro esempio ----------
{
  const P = [0.0001, 0.0004, 0.0019, 0.0095, 0.0201, 0.0278, 0.0298, 0.0344, 0.0459, 0.3240, 0.4262, 0.5719, 0.6528, 0.7590, 1.000];
  const m = P.length, q = 0.05;
  let k = 0;
  P.forEach((p, i) => { if (p <= ((i + 1) * q) / m) k = i + 1; });
  const W = 640, H = 380, x0 = 70, x1 = 610, y0 = 320, y1 = 40, YMAX = 0.05;
  const X = (i) => x0 + ((x1 - x0) * i) / 15.5, Y = (p) => y0 - ((y0 - y1) * Math.min(p, YMAX)) / YMAX;
  let s = `<path class="fq2" d="M${x0} ${y1 - 10}V${y0}H${x1 + 10}"/>`;
  for (const v of [0.01, 0.02, 0.03, 0.04, 0.05]) s += `<path class="fq" d="M${x0} ${f(Y(v))}H${x1}"/><text class="ts" x="${x0 - 8}" y="${f(Y(v) + 4)}" text-anchor="end">${String(v).replace('.', ',')}</text>`;
  s += `<text class="ts" x="${x0 - 8}" y="${y0 + 4}" text-anchor="end">0</text>`;
  for (let i = 1; i <= m; i++) s += `<text class="ts" x="${f(X(i))}" y="${y0 + 20}" text-anchor="middle">${i}</text>`;
  s += `<text class="ts" x="${x1 + 10}" y="${y0 + 40}" text-anchor="end">posizione i nella classifica dei valori p</text>`;
  s += `<text class="ts" x="${x0 - 50}" y="${y1 - 18}">valore p</text>`;
  // retta di Benjamini e Hochberg e soglia di Bonferroni
  s += `<path class="fg sa" style="stroke-width:2" d="M${x0} ${y0}L${f(X(15))} ${f(Y(q))}"/>`;
  s += `<text class="ta" x="${f(X(11.2))}" y="${f(Y(0.0405))}" text-anchor="end">retta i · 0,05 / 15</text>`;
  const yb = Y(q / m);
  s += `<path class="fg2" style="stroke-dasharray:6 4" d="M${x0} ${f(yb)}H${x1}"/>`;
  s += `<text class="ta" x="${x1}" y="${f(yb + 18)}" text-anchor="end">Bonferroni: 0,05 / 15 = 0,0033</text>`;
  // punti
  P.forEach((p, i) => {
    const x = X(i + 1);
    if (p > YMAX) { s += `<path class="fg2" d="M${f(x)} ${y1 + 14}V${y1}M${f(x - 4)} ${y1 + 6}L${f(x)} ${y1}L${f(x + 4)} ${y1 + 6}"/>`; return; }
    s += i < k ? `<circle class="r1" cx="${f(x)}" cy="${f(Y(p))}" r="5.5"/>` : `<circle class="rc fg" cx="${f(x)}" cy="${f(Y(p))}" r="5.5"/>`;
  });
  s += `<text class="ta" x="${f(X(12.5))}" y="${y1 + 30}" text-anchor="middle">dal 10° al 15°: da 0,32 a 1</text>`;
  s += `<path class="fa" d="M${f(X(4) + 8)} ${f(Y(0.0095) - 4)}L${f(X(5.6))} ${f(Y(0.0125))}"/><text class="ta" x="${f(X(5.7))}" y="${f(Y(0.0125) - 2)}">mortalità, p = 0,0095</text>`;
  s += `<text class="ts" x="${f(X(2.5))}" y="${f(Y(0.0215))}" text-anchor="middle">${k} respinte</text>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" class="figura">
${s}
</svg>
`;
  scrivi('10-bh.svg', svg);
}

// ---------- grafico MA prima e dopo la normalizzazione (dati simulati) ----------
{
  const r = rng(2002);
  const N = 2000, SU = 40, GIU = 40;
  // intensità media A tra 6 e 15 (log2), più fitta in basso; distorsione dei coloranti che dipende da A
  const dist = (A) => 0.75 * Math.tanh((9.6 - A) / 2.1);
  const geni = [];
  for (let g = 0; g < N; g++) {
    const u = (r() + r() + r()) / 3;
    const A = 6 + 9 * Math.pow(u, 1.25);
    const sd = 0.14 + 0.55 * Math.exp(-(A - 6) / 1.4);
    let vero = 0;
    if (g < SU) vero = 1.4 + r();
    else if (g < SU + GIU) vero = -(1.4 + r());
    geni.push({ A, M: dist(A) + vero + sd * normale(r), tipo: g < SU ? 'su' : g < SU + GIU ? 'giu' : '' });
  }
  // lowess robusto (Cleveland 1979): retta locale con pesi tricubici, due giri di pesi biquadratici
  const ord = geni.map((g) => [g.A, g.M]).sort((a, b) => a[0] - b[0]);
  const n = ord.length, span = Math.floor(0.3 * n);
  let rob = new Array(n).fill(1), fit = new Array(n).fill(0);
  for (let it = 0; it < 3; it++) {
    for (let i = 0; i < n; i++) {
      const x = ord[i][0];
      let lo = Math.max(0, i - span), hi = Math.min(n - 1, i + span);
      while (hi - lo > span) { if (x - ord[lo][0] > ord[hi][0] - x) lo++; else hi--; }
      const h = Math.max(x - ord[lo][0], ord[hi][0] - x) * 1.0001;
      let sw = 0, sx = 0, sy = 0, sxx = 0, sxy = 0;
      for (let j = lo; j <= hi; j++) {
        const d = Math.abs(ord[j][0] - x) / h, w = Math.pow(1 - d * d * d, 3) * rob[j];
        sw += w; sx += w * ord[j][0]; sy += w * ord[j][1]; sxx += w * ord[j][0] ** 2; sxy += w * ord[j][0] * ord[j][1];
      }
      const mx = sx / sw, my = sy / sw, vx = sxx / sw - mx * mx;
      fit[i] = vx > 1e-12 ? my + ((sxy / sw - mx * my) / vx) * (x - mx) : my;
    }
    const res = ord.map((p, i) => Math.abs(p[1] - fit[i]));
    const med = [...res].sort((a, b) => a - b)[Math.floor(n / 2)];
    rob = res.map((e) => { const u = e / (6 * med); return u < 1 ? (1 - u * u) ** 2 : 0; });
  }
  const curva = (A) => { // interpolazione lineare della curva stimata
    let lo = 0, hi = n - 1;
    while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (ord[mid][0] <= A) lo = mid; else hi = mid; }
    const t = (A - ord[lo][0]) / (ord[hi][0] - ord[lo][0] || 1);
    return fit[lo] + t * (fit[hi] - fit[lo]);
  };
  const W = 920, H = 360, pan = [[70, 440], [530, 900]], yT = 40, yB = 300;
  const X = (k, A) => pan[k][0] + ((pan[k][1] - pan[k][0]) * (A - 6)) / 9;
  const Y = (M) => yB - ((yB - yT) * (Math.max(-3, Math.min(3, M)) + 3)) / 6;
  let s = '';
  for (let k = 0; k < 2; k++) {
    const [a, b] = pan[k];
    s += `<path class="fq2" d="M${a} ${yT - 6}V${yB}H${b}"/>`;
    for (const v of [-2, 0, 2]) s += `<path class="fq" d="M${a} ${f(Y(v))}H${b}"/><text class="ts" x="${a - 8}" y="${f(Y(v) + 4)}" text-anchor="end">${String(v).replace('-', '−')}</text>`;
    for (const v of [6, 9, 12, 15]) s += `<text class="ts" x="${f(X(k, v))}" y="${yB + 18}" text-anchor="middle">${v}</text>`;
    s += `<text class="ts" x="${b}" y="${yB + 38}" text-anchor="end">A = ½ log₂(R · G)</text>`;
    s += `<text class="ts" x="${a - 44}" y="${yT - 16}">M = log₂(R / G)</text>`;
    s += `<text class="tt" x="${b}" y="${yT - 14}" text-anchor="end">${k ? 'dopo la normalizzazione' : 'prima'}</text>`;
    const punti = { '': '', su: '', giu: '' };
    for (const g of geni) {
      const M = k ? g.M - curva(g.A) : g.M;
      punti[g.tipo] += `M${f(X(k, g.A))} ${f(Y(M))}h0`;
    }
    s += `<path class="fg2" style="stroke-width:3;opacity:.55" d="${punti['']}"/>`;
    s += `<path class="fg T" style="stroke-width:4.5" d="${punti.su}"/><path class="fg A" style="stroke-width:4.5" d="${punti.giu}"/>`;
    if (!k) {
      let d = '';
      for (let A = 6.1; A <= 14.9; A += 0.2) d += `${d ? 'L' : 'M'}${f(X(0, A))} ${f(Y(curva(A)))}`;
      s += `<path class="fg" style="stroke-width:2.6" d="${d}"/><text class="ta" x="${f(X(0, 7.2))}" y="${f(Y(curva(7.2)) - 34)}">curva lowess</text>`;
    } else s += `<path class="fg" style="stroke-width:1.6" d="M${a} ${f(Y(0))}H${b}"/>`;
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" class="figura">
${s}
</svg>
`;
  scrivi('10-ma.svg', svg);
}
