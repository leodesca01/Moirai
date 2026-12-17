// Genera le figure della sala XII: cariotipo a bande (firma), blocchi di linkage disequilibrium e SNP etichetta,
// il grafico quantile-quantile spiegato, l'albero Neanderthal–Denisova–sapiens, l'ascendenza dei partecipanti
// agli studi di associazione.
// Uso: node tools/figure/12.mjs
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
  const ala = (s) => `${f(x2 - p * Math.cos(a + s * 0.45))} ${f(y2 - p * Math.sin(a + s * 0.45))}`;
  return `<path class="${cls}" d="M${f(x1)} ${f(y1)}L${f(x2)} ${f(y2)}M${ala(1)}L${f(x2)} ${f(y2)}L${ala(-1)}"/>`;
};
// −log10 del valore p a due code per una statistica z (erfc di Numerical Recipes; coda asintotica per |z| grandi)
function mlp(z) {
  const x = Math.abs(z);
  if (x > 8) {
    const ln = -0.5 * x * x - Math.log(x) - 0.5 * Math.log(2 * Math.PI) + Math.log(1 - 1 / (x * x) + 3 / x ** 4);
    return -(Math.LN2 + ln) / Math.LN10;
  }
  const t = 1 / (1 + 0.5 * (x / Math.SQRT2));
  const y = t * Math.exp(-(x * x) / 2 - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277)))))))));
  return -Math.log10(y);
}

// ---------- firma: un cariotipo umano a bande, disegnato ----------
{
  const W = 520;
  // lunghezze in milioni di basi (GRCh38, arrotondate) e posizione approssimata del centromero (quota del braccio corto)
  const C = [
    [248, 0.50], [242, 0.39], [198, 0.46], [190, 0.26], [181, 0.27], [171, 0.35], [159, 0.37], [145, 0.31], [138, 0.34], [134, 0.30],
    [135, 0.40], [133, 0.27], [114, 0.15], [107, 0.15], [102, 0.17], [90, 0.41], [83, 0.30], [80, 0.22], [59, 0.45], [64, 0.45],
    [47, 0.25], [51, 0.27], [156, 0.39], [57, 0.18],
  ];
  const nomi = [...Array.from({ length: 22 }, (_, i) => String(i + 1)), 'X', 'Y'];
  const righe = [[[0, 1, 2], [3, 4]], [[5, 6, 7, 8, 9, 10, 11]], [[12, 13, 14], [15, 16, 17]], [[18, 19], [20, 21], [22, 23]]];
  const K = 128 / 248, CW = 11, GP = 4, GC = 15, GG = 30;
  const r = rng(1956);
  let s = apri(W, W);
  // metà larghezza del cromosoma alla quota y (0 in cima, L in fondo), con estremi arrotondati e centromero ristretto
  const meta = (y, L, cen) => {
    const R = CW / 2;
    let w = R;
    if (y < R) w = Math.sqrt(Math.max(0, R * R - (R - y) ** 2));
    if (y > L - R) w = Math.sqrt(Math.max(0, R * R - (y - (L - R)) ** 2));
    const d = Math.abs(y - cen);
    if (d < 4) w = Math.min(w, R * (0.45 + 0.55 * (d / 4)));
    return w;
  };
  const sagoma = (x, y0, L, cen, a, b) => {
    // poligono del tratto [a, b] del cromosoma
    const pt = [];
    const n = Math.max(2, Math.ceil((b - a) / 1.5));
    for (let i = 0; i <= n; i++) { const y = a + ((b - a) * i) / n; pt.push([x + meta(y, L, cen), y0 + y]); }
    for (let i = n; i >= 0; i--) { const y = a + ((b - a) * i) / n; pt.push([x - meta(y, L, cen), y0 + y]); }
    return 'M' + pt.map(([u, v]) => `${f(u)} ${f(v)}`).join('L') + 'Z';
  };
  const ytop = [26, 196, 330, 432];
  righe.forEach((gruppi, ri) => {
    const larghezza = gruppi.reduce((t, g) => t + g.length * (2 * CW + GP) + (g.length - 1) * GC, 0) + (gruppi.length - 1) * GG;
    let x = (W - larghezza) / 2;
    const fondo = ytop[ri] + Math.max(...gruppi.flat().map((k) => C[k][0] * K));
    for (const g of gruppi) {
      for (const k of g) {
        const L = C[k][0] * K, cen = C[k][1] * L;
        // il motivo delle bande è lo stesso per i due omologhi
        const bande = [];
        let y = 3 + r() * 4;
        while (y < L - 3) {
          const h = 2 + r() * (L > 60 ? 6 : 4);
          if (y + h < L - 2 && Math.abs(y + h / 2 - cen) > 4) bande.push([y, Math.min(L - 2, y + h), r() < 0.25 ? 'r1' : 'r2']);
          y += h + 2.5 + r() * 6;
        }
        for (let o = 0; o < 2; o++) {
          const cx = x + CW / 2 + o * (CW + GP);
          const y0 = fondo - L; // allineati in basso, come nei cariotipi stampati
          for (const [a, b, cl] of bande) s += `<path class="${cl}" d="${sagoma(cx, y0, L, cen, a, b)}"/>`;
          // eterocromatina accanto al centromero di 1, 9, 16 e sul braccio lungo di Y
          if ([0, 8, 15].includes(k)) s += `<path class="ra" d="${sagoma(cx, y0, L, cen, cen + 4, cen + 4 + L * 0.06)}"/>`;
          if (k === 23) s += `<path class="ra" d="${sagoma(cx, y0, L, cen, L * 0.55, L - 3)}"/>`;
          s += `<path class="fg2" d="${sagoma(cx, y0, L, cen, 0, L)}"/>`;
        }
        s += testo(x + CW + GP / 2, fondo + 15, nomi[k], 'ts');
        x += 2 * CW + GP + GC;
      }
      x += GG - GC;
    }
  });
  salva('12-firma', s);
}

// ---------- blocchi di linkage disequilibrium e SNP etichetta ----------
{
  const W = 920, H = 396;
  const r = rng(2005);
  // tre blocchi di 8 SNP; in ogni blocco tre aplotipi fondatori con frequenze 0,55 0,3 0,15. Ogni SNP distingue uno
  // dei fondatori dagli altri due (il primo nel 60% dei casi, il secondo nel 25%, il terzo nel 15%): gli SNP dello
  // stesso tipo sono quasi perfettamente correlati. Tra un blocco e l'altro un punto caldo di ricombinazione rende i
  // blocchi indipendenti; 0,5% di mutazioni sparse
  const NB = 3, PB = 8, NS = NB * PB, NCR = 400;
  const tipo = () => { const u = r(); return u < 0.6 ? 0 : u < 0.85 ? 1 : 2; };
  const fondatori = [];
  for (let b = 0; b < NB; b++) {
    const t = Array.from({ length: PB }, tipo);
    fondatori.push([0, 1, 2].map((k) => t.map((x) => (x === k ? 1 : 0))));
  }
  const freq = [0.55, 0.3, 0.15];
  const sceglie = () => { const u = r(); let c = 0; for (let i = 0; i < 3; i++) { c += freq[i]; if (u < c) return i; } return 2; };
  const H0 = [];
  for (let c = 0; c < NCR; c++) {
    const h = [];
    for (let b = 0; b < NB; b++) { const k = sceglie(); for (let j = 0; j < PB; j++) h.push(r() < 0.005 ? 1 - fondatori[b][k][j] : fondatori[b][k][j]); }
    H0.push(h);
  }
  const p = Array.from({ length: NS }, (_, j) => H0.reduce((a, h) => a + h[j], 0) / NCR);
  const r2 = (i, j) => {
    const pij = H0.reduce((a, h) => a + h[i] * h[j], 0) / NCR;
    const D = pij - p[i] * p[j];
    return (D * D) / (p[i] * (1 - p[i]) * p[j] * (1 - p[j]));
  };
  const R2 = Array.from({ length: NS }, (_, i) => Array.from({ length: NS }, (_, j) => (i === j ? 1 : r2(i, j))));
  // SNP etichetta: scelta avida, finché ogni SNP ha un'etichetta con r² ≥ 0,8
  const coperto = new Array(NS).fill(false), etichette = [];
  while (coperto.includes(false)) {
    let best = -1, nb = -1;
    for (let i = 0; i < NS; i++) { const n = R2[i].filter((v, j) => !coperto[j] && v >= 0.8).length; if (n > nb) { nb = n; best = i; } }
    etichette.push(best);
    R2[best].forEach((v, j) => { if (v >= 0.8) coperto[j] = true; });
  }
  let s = apri(W, H);
  const x0 = 70, x1 = W - 70;
  // posizioni fisiche: SNP fitti dentro i blocchi, larghi spazi dove cadono i punti caldi
  const pos = [];
  { let x = 0; for (let b = 0; b < NB; b++) { for (let j = 0; j < PB; j++) { pos.push(x); x += 1 + r() * 1.2; } x += 4.5; } }
  const pmax = pos[NS - 1];
  const XF = (i) => x0 + (pos[i] / pmax) * (x1 - x0);
  const XI = (i) => x0 + (i / (NS - 1)) * (x1 - x0);
  const yLinea = 52, yMappa = 96, passo = (x1 - x0) / (NS - 1) / 2, alto = passo * 0.62;
  s += testo(x0 - 12, yLinea + 4, 'SNP', 'ts', 'end');
  s += `<path class="fg" d="M${x0 - 4} ${yLinea}H${x1 + 4}"/>`;
  for (let i = 0; i < NS; i++) {
    s += `<path class="fg2" d="M${f(XF(i))} ${yLinea - 5}V${yLinea + 5}"/>`;
    s += `<path class="fa" d="M${f(XF(i))} ${yLinea + 5}L${f(XI(i))} ${yMappa - 4}"/>`;
    if (etichette.includes(i)) s += `<path class="ra" d="M${f(XF(i))} ${yLinea - 8}l-5 -9h10z"/>`;
  }
  // i punti caldi
  for (let b = 1; b < NB; b++) {
    const xm = (XF(b * PB - 1) + XF(b * PB)) / 2;
    s += testo(xm, 22, 'punto caldo', 'ta');
    s += `<path class="fq2" d="M${f(xm)} 28V${yLinea - 4}"/>`;
  }
  for (let b = 0; b < NB; b++) s += testo((XF(b * PB) + XF(b * PB + PB - 1)) / 2, 22, `blocco ${b + 1}`, 'ts');
  // il triangolo delle correlazioni
  const classe = (v) => (v >= 0.8 ? 'r1' : v >= 0.5 ? 'r2' : v >= 0.2 ? 'r3' : '');
  for (let i = 0; i < NS; i++) for (let j = i + 1; j < NS; j++) {
    const cx = (XI(i) + XI(j)) / 2, cy = yMappa + (j - i) * alto;
    const d = `M${f(cx)} ${f(cy - alto)}L${f(cx + passo)} ${f(cy)}L${f(cx)} ${f(cy + alto)}L${f(cx - passo)} ${f(cy)}Z`;
    const c = classe(R2[i][j]);
    s += c ? `<path class="${c}" d="${d}"/>` : `<path class="fa" d="${d}"/>`;
  }
  // legenda
  const yl = H - 12;
  const voci = [['r1', 'r² ≥ 0,8'], ['r2', '0,5–0,8'], ['r3', '0,2–0,5'], ['', 'sotto 0,2']];
  let xl = x0;
  for (const [c, t] of voci) {
    s += c ? `<rect class="${c}" x="${xl}" y="${yl - 10}" width="14" height="14"/>` : `<rect class="fa" x="${xl}" y="${yl - 10}" width="14" height="14"/>`;
    s += testo(xl + 20, yl + 1, t, 'ts', 'start');
    xl += 112;
  }
  s += `<path class="ra" d="M${xl + 14} ${yl - 6}l-6 -10h12z"/>` + testo(xl + 26, yl + 1, 'SNP etichetta', 'ts', 'start');
  salva('12-blocchi', s);
  console.log('  etichette:', etichette.length, 'su', NS);
}

// ---------- il grafico quantile-quantile spiegato ----------
{
  const W = 640, H = 440, N = 1e6;
  const r = rng(2010);
  const ml = 58, mr = 20, mt = 22, mb = 50;
  const XM = 6.5, YM = 12;
  const X = (v) => ml + (v / XM) * (W - ml - mr), Y = (v) => H - mb - (Math.min(v, YM) / YM) * (H - mt - mb);
  // tre scenari simulati su un milione di test, con le stesse estrazioni di rumore
  const z0 = new Float64Array(N);
  for (let i = 0; i < N; i++) z0[i] = gauss(r);
  const scen = {
    pochi: Float64Array.from(z0, (z, i) => (i < 30 ? z + 6 + r() * 6 : z)),
    strat: Float64Array.from(z0, (z) => z * Math.sqrt(1.1)),
    poli: Float64Array.from(z0, (z, i) => (i % 50 === 0 ? z + gauss(r) * 1.1 : z)),
  };
  const curva = (zs) => {
    const y = Float64Array.from(zs, mlp).sort().reverse();
    const pt = [];
    for (let i = 0; i < N; ) { const e = -Math.log10((i + 0.5) / N); pt.push([e, y[i]]); i += i < 200 ? 1 : i < 5000 ? 25 : 2000; }
    return pt;
  };
  let s = apri(W, H);
  for (let v = 0; v <= YM; v += 2) { s += `<path class="fq" d="M${ml} ${f(Y(v))}H${W - mr}"/>` + testo(ml - 8, Y(v) + 4, String(v), 'ts', 'end'); }
  for (let v = 0; v <= 6; v++) s += `<path class="fa" d="M${f(X(v))} ${H - mb}v5"/>` + testo(X(v), H - mb + 20, String(v), 'ts');
  s += `<path class="fg" d="M${ml} ${H - mb}H${W - mr}"/>`;
  s += testo(W - mr, H - 8, '−log₁₀ p atteso senza effetti', 'ts', 'end');
  s += testo(4, 12, '−log₁₀ p osservato', 'ts', 'start');
  s += `<path class="fq2" d="M${X(0)} ${Y(0)}L${f(X(XM))} ${f(Y(XM))}" stroke-dasharray="6 4"/>`;
  s += `<path class="fq" d="M${ml} ${f(Y(7.3))}H${W - mr}"/>` + testo(W - mr, Y(7.3) - 6, 'soglia 5 × 10⁻⁸', 'ts', 'end');
  const dis = (pt, cls) => `<path class="fg ${cls}" d="${pt.map(([a, b], i) => `${i ? 'L' : 'M'}${f(X(a))} ${f(Y(b))}`).join('')}"/>`;
  const cP = curva(scen.pochi), cS = curva(scen.strat), cG = curva(scen.poli);
  s += dis(cG, 'sk') + dis(cS, 'ss') + dis(cP, 'sm');
  // etichette accanto alle curve, con un filo verso un punto della curva
  const su = (pt, x) => { for (let i = pt.length - 1; i > 0; i--) if (pt[i][0] >= x) return Math.min(YM, pt[i][1]); return 0; };
  const filo = (pt, xc, xt, yt, t, anc) => {
    const yc = su(pt, xc);
    return testo(X(xt), Y(yt), t, 'ta', anc) + `<path class="fa" d="M${f(X(xt) + (anc === 'end' ? 4 : -4))} ${f(Y(yt) - 4)}L${f(X(xc))} ${f(Y(yc))}"/>`;
  };
  s += filo(cP, 4.62, 3.9, 10.6, 'pochi segnali forti', 'end');
  s += filo(cS, 6.1, 6.35, 2.6, 'inflazione uniforme, λ = 1,1', 'end');
  s += filo(cG, 5.5, 4.6, 9.0, 'segnale sparso in molte varianti', 'end');
  s += testo(X(4.9), Y(4.0), 'nessun effetto', 'ta', 'start');
  salva('12-qq', s);
}

// ---------- l'albero Neanderthal–Denisova–sapiens ----------
{
  const W = 920, H = 390;
  let s = apri(W, H);
  // tempo da sinistra (passato) a destra (oggi), non in scala; le etichette stanno sopra i rami
  const linea = (pts, cls = 'fg') => `<path class="${cls}" d="M${pts.map(([x, y]) => `${f(x)} ${f(y)}`).join('L')}"/>`;
  const xR = 60, xA = 250, xFine = 540, xM = 600, xE = 680, xO = 760;
  const yDen = 76, yNea = 166, yArc = 121, yMod = 300, yNon = 255, yAfr = 345, yMel = 215, yAsia = 255, yEur = 295;
  s += linea([[xR - 30, (yArc + yMod) / 2], [xR, (yArc + yMod) / 2]]);
  s += linea([[xR, yArc], [xR, yMod]]) + linea([[xR, yArc], [xA, yArc]]) + linea([[xA, yDen], [xA, yNea]]);
  s += linea([[xA, yDen], [xFine - 40, yDen]]) + `<path class="fq2" d="M${xFine - 40} ${yDen}H${xFine}" stroke-dasharray="4 4"/>`;
  s += testo(xA + 12, yDen - 10, 'Denisova', 'tt', 'start') + testo(xA + 12, yDen + 20, 'noti quasi solo dal loro DNA', 'ta', 'start');
  s += linea([[xA, yNea], [xFine, yNea]]);
  s += testo(xA + 12, yNea - 10, 'Neanderthal', 'tt', 'start') + testo(xA + 120, yNea - 10, 'estinti circa 40.000 anni fa', 'ta', 'start');
  s += linea([[xR, yMod], [xM, yMod]]) + testo(xA + 12, yMod - 10, 'sapiens', 'tt', 'start');
  s += linea([[xM, yNon], [xM, yAfr]]) + linea([[xM, yAfr], [xO, yAfr]]) + testo(xO + 8, yAfr + 4, 'africani', 'ts', 'start');
  s += linea([[xM, yNon], [xE, yNon]]) + linea([[xE, yMel], [xE, yEur]]);
  s += linea([[xE, yMel], [xO, yMel]]) + testo(xO + 8, yMel + 4, 'melanesiani', 'ts', 'start');
  s += linea([[xE, yAsia], [xO, yAsia]]) + testo(xO + 8, yAsia + 4, 'asiatici orientali', 'ts', 'start');
  s += linea([[xE, yEur], [xO, yEur]]) + testo(xO + 8, yEur + 4, 'europei', 'ts', 'start');
  // flussi di geni
  s += freccia(xFine - 10, yNea + 4, 640, yNon - 5, 'fg sa');
  s += testo(578, 214, 'circa 2%', 'ts', 'end') + testo(578, 230, 'in tutti i non africani', 'ta', 'end');
  s += freccia(xFine + 6, yDen + 4, 718, yMel - 5, 'fg sa');
  s += testo(668, 140, '4–6%', 'ts', 'start') + testo(668, 156, 'in Melanesia', 'ta', 'start');
  s += freccia(470, yNea - 22, 470, yDen + 6, 'fg2 sa') + testo(478, (yDen + yNea) / 2 - 4, 'Neanderthal → Denisova', 'ta', 'start');
  // un gruppo arcaico più antico, sconosciuto
  s += `<path class="fq2" d="M${xR - 30} 28H380" stroke-dasharray="4 4"/>` + testo(xR - 30, 20, 'un gruppo arcaico più antico, sconosciuto', 'ta', 'start');
  s += freccia(380, 30, 400, yDen - 6, 'fg2 sa');
  s += testo(W - 10, H - 6, 'lunghezze dei rami non in scala', 'ta', 'end');
  salva('12-albero', s);
}

// ---------- ascendenza dei partecipanti agli studi di associazione ----------
{
  // Calcolato dal file gwas-catalog-ancestry.tsv del GWAS Catalog (rilascio dell'8 dicembre 2026): solo campioni di
  // scoperta (STAGE = initial); per ogni pubblicazione (PUBMEDID) e per ogni gruppo il campione più grande tra i suoi
  // studi; somma per anno di pubblicazione. Gruppi dalla colonna BROAD ANCESTRAL CATEGORY: europea; asiatica (East,
  // South, South East, Central Asian, Asian unspecified); africana (African American or Afro-Caribbean, Sub-Saharan
  // African, African unspecified); ispanica o latinoamericana; più ascendenze nella stessa voce o altre (Greater Middle
  // Eastern, Oceanian, Other…); non dichiarata (NR). Percentuali sul totale dell'anno.
  const D = [
    [2008, 96.6, 1.3, 0.2, 0.0, 1.5, 0.3], [2010, 87.6, 6.9, 1.1, 0.1, 3.0, 1.2], [2012, 76.0, 13.3, 5.1, 0.4, 1.8, 3.3],
    [2014, 80.9, 12.1, 3.4, 1.1, 0.8, 1.6], [2016, 86.7, 3.7, 2.0, 2.2, 0.2, 5.1], [2018, 90.1, 2.6, 1.0, 0.5, 0.7, 5.1],
    [2020, 81.7, 5.6, 0.9, 0.5, 5.4, 6.0], [2022, 73.2, 4.7, 1.8, 1.3, 13.6, 5.4], [2024, 85.4, 5.2, 1.5, 1.2, 5.3, 1.4],
    [2026, 76.3, 8.9, 2.9, 1.5, 9.1, 1.3],
  ];
  const CL = ['r3', 'rk', 'rm', 'rs', 'ra', 'r2'];
  const NOMI = ['europea', 'asiatica', 'africana o afroamericana', 'ispanica o latinoamericana', 'più ascendenze o altre', 'non dichiarata'];
  const W = 920, H = 468, x0 = 70, x1 = W - 40, y0 = 30, hb = 26, gap = 9;
  let s = apri(W, H);
  const X = (v) => x0 + (v / 100) * (x1 - x0);
  for (const v of [0, 25, 50, 75, 100]) s += `<path class="fq" d="M${f(X(v))} ${y0 - 6}V${y0 + D.length * (hb + gap)}"/>` + testo(X(v), y0 - 12, `${v}%`, 'ts');
  D.forEach((riga, i) => {
    const y = y0 + i * (hb + gap);
    s += testo(x0 - 10, y + hb / 2 + 5, String(riga[0]), 'ts', 'end');
    const tot = riga.slice(1).reduce((a, b) => a + b, 0);
    let a = 0;
    riga.slice(1).forEach((v, k) => {
      const w = (v / tot) * 100;
      if (w > 0) s += `<rect class="${CL[k]}" x="${f(X(a))}" y="${y}" width="${f(X(a + w) - X(a))}" height="${hb}"/>`;
      a += w;
    });
    s += testo(X(0) + 8, y + hb / 2 + 5, `${riga[1].toFixed(1).replace('.', ',')}%`, 'at', 'start');
  });
  // legenda su due righe
  const yl = y0 + D.length * (hb + gap) + 26;
  NOMI.forEach((t, k) => {
    const col = k % 3, rig = Math.floor(k / 3);
    const xl = x0 + col * 270, yy = yl + rig * 26;
    s += `<rect class="${CL[k]}" x="${xl}" y="${yy - 11}" width="16" height="14"/>` + testo(xl + 24, yy + 1, t, 'ts', 'start');
  });
  s += testo(x1, H - 6, 'quote dei partecipanti, per anno di pubblicazione', 'ta', 'end');
  salva('12-ascendenza', s);
}
