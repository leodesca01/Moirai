/* Statistica per le vetrine: distribuzioni, code, test esatti, riassunti.
   Tutto in doppia precisione e senza dipendenze; le code sono calcolate direttamente,
   così restano accurate anche per valori come 5 × 10⁻⁸.
   Si usa con  // @richiede stat  in testa al widget, poi  const S = Moire.stat;  */
(function () {
  'use strict';
  const M = (typeof window !== 'undefined' ? window : globalThis).Moire || ((typeof window !== 'undefined' ? window : globalThis).Moire = {});

  // ln Γ(x), approssimazione di Lanczos (g = 7, 9 termini)
  const LG = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
  function lgamma(x) {
    if (x < 0.5) return Math.log(Math.PI / Math.abs(Math.sin(Math.PI * x))) - lgamma(1 - x);
    x -= 1;
    let a = LG[0];
    const t = x + 7.5;
    for (let i = 1; i < 9; i++) a += LG[i] / (x + i);
    return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(a);
  }
  const lfatt = (n) => lgamma(n + 1);
  const lscegli = (n, k) => (k < 0 || k > n ? -Infinity : lfatt(n) - lfatt(k) - lfatt(n - k));

  // gamma incompleta regolarizzata: P(a, x) inferiore, Q(a, x) superiore
  function gammaSerie(a, x) {
    let somma = 1 / a, term = somma;
    for (let n = 1; n < 500; n++) {
      term *= x / (a + n);
      somma += term;
      if (Math.abs(term) < Math.abs(somma) * 1e-16) break;
    }
    return somma * Math.exp(-x + a * Math.log(x) - lgamma(a));
  }
  function gammaFrazione(a, x) {
    const P = 1e-300;
    let b = x + 1 - a, c = 1 / P, d = 1 / b, h = d;
    for (let i = 1; i < 500; i++) {
      const an = -i * (i - a);
      b += 2;
      d = an * d + b; if (Math.abs(d) < P) d = P;
      c = b + an / c; if (Math.abs(c) < P) c = P;
      d = 1 / d;
      const del = d * c;
      h *= del;
      if (Math.abs(del - 1) < 1e-16) break;
    }
    return Math.exp(-x + a * Math.log(x) - lgamma(a)) * h;
  }
  const gammaP = (a, x) => (x <= 0 ? 0 : x < a + 1 ? gammaSerie(a, x) : 1 - gammaFrazione(a, x));
  const gammaQ = (a, x) => (x <= 0 ? 1 : x < a + 1 ? 1 - gammaSerie(a, x) : gammaFrazione(a, x));

  // beta incompleta regolarizzata I_x(a, b)
  function betaFrazione(x, a, b) {
    const P = 1e-300;
    const qab = a + b, qap = a + 1, qam = a - 1;
    let c = 1, d = 1 - (qab * x) / qap;
    if (Math.abs(d) < P) d = P;
    d = 1 / d;
    let h = d;
    for (let m = 1; m < 600; m++) {
      const m2 = 2 * m;
      let aa = (m * (b - m) * x) / ((qam + m2) * (a + m2));
      d = 1 + aa * d; if (Math.abs(d) < P) d = P;
      c = 1 + aa / c; if (Math.abs(c) < P) c = P;
      d = 1 / d; h *= d * c;
      aa = (-(a + m) * (qab + m) * x) / ((a + m2) * (qap + m2));
      d = 1 + aa * d; if (Math.abs(d) < P) d = P;
      c = 1 + aa / c; if (Math.abs(c) < P) c = P;
      d = 1 / d;
      const del = d * c;
      h *= del;
      if (Math.abs(del - 1) < 1e-16) break;
    }
    return h;
  }
  function betaI(x, a, b) {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    const bt = Math.exp(lgamma(a + b) - lgamma(a) - lgamma(b) + a * Math.log(x) + b * Math.log(1 - x));
    return x < (a + 1) / (a + b + 2) ? (bt * betaFrazione(x, a, b)) / a : 1 - (bt * betaFrazione(1 - x, b, a)) / b;
  }

  // normale
  const dNorm = (x, mu = 0, sd = 1) => Math.exp(-0.5 * ((x - mu) / sd) ** 2) / (sd * Math.sqrt(2 * Math.PI));
  const codaNorm = (z) => (z >= 0 ? 0.5 * gammaQ(0.5, (z * z) / 2) : 1 - 0.5 * gammaQ(0.5, (z * z) / 2)); // P(Z > z)
  const pNorm = (z) => codaNorm(-z);
  function qNorm(p) {
    if (p <= 0) return -Infinity;
    if (p >= 1) return Infinity;
    // Acklam, poi un passo di Halley
    const a = [-3.969683028665376e1, 2.209460984245205e2, -2.759285104469687e2, 1.38357751867269e2, -3.066479806614716e1, 2.506628277459239];
    const b = [-5.447609879822406e1, 1.615858368580409e2, -1.556989798598866e2, 6.680131188771972e1, -1.328068155288572e1];
    const c = [-7.784894002430293e-3, -3.223964580411365e-1, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783];
    const d = [7.784695709041462e-3, 3.224671290700398e-1, 2.445134137142996, 3.754408661907416];
    let x;
    if (p < 0.02425) { const q = Math.sqrt(-2 * Math.log(p)); x = (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
    else if (p > 1 - 0.02425) { const q = Math.sqrt(-2 * Math.log(1 - p)); x = -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
    else { const q = p - 0.5, r = q * q; x = ((((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q) / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1); }
    const e = pNorm(x) - p, u = e * Math.sqrt(2 * Math.PI) * Math.exp((x * x) / 2);
    return x - u / (1 + (x * u) / 2);
  }

  // t di Student, chi quadrato, F
  const codaT = (t, gl) => { const c = 0.5 * betaI(gl / (gl + t * t), gl / 2, 0.5); return t >= 0 ? c : 1 - c; }; // P(T > t)
  const pT = (t, gl) => 1 - codaT(t, gl);
  const p2T = (t, gl) => betaI(gl / (gl + t * t), gl / 2, 0.5); // due code
  // quantile della t: partenza dalla normale (Cornish-Fisher), poi Newton sulla ripartizione
  function qT(p, gl) {
    if (p <= 0) return -Infinity;
    if (p >= 1) return Infinity;
    if (p === 0.5) return 0;
    if (gl === 1) return Math.tan(Math.PI * (p - 0.5));
    if (gl === 2) { const a = 2 * p - 1; return a * Math.sqrt(2 / (1 - a * a)); }
    const z = qNorm(p);
    let x = z + (z ** 3 + z) / (4 * gl) + (5 * z ** 5 + 16 * z ** 3 + 3 * z) / (96 * gl * gl);
    for (let i = 0; i < 40; i++) {
      const passo = (pT(x, gl) - p) / dT(x, gl);
      x -= Math.max(-2, Math.min(2, passo));
      if (Math.abs(passo) < 1e-12 * (1 + Math.abs(x))) break;
    }
    return x;
  }
  const dT = (t, gl) => Math.exp(lgamma((gl + 1) / 2) - lgamma(gl / 2) - 0.5 * Math.log(gl * Math.PI) - ((gl + 1) / 2) * Math.log(1 + (t * t) / gl));
  const pChi2 = (x, gl) => gammaP(gl / 2, x / 2);
  const codaChi2 = (x, gl) => gammaQ(gl / 2, x / 2);
  const dChi2 = (x, gl) => (x <= 0 ? 0 : Math.exp((gl / 2 - 1) * Math.log(x) - x / 2 - (gl / 2) * Math.LN2 - lgamma(gl / 2)));
  const pF = (f, g1, g2) => (f <= 0 ? 0 : betaI((g1 * f) / (g1 * f + g2), g1 / 2, g2 / 2));
  const codaF = (f, g1, g2) => (f <= 0 ? 1 : betaI(g2 / (g2 + g1 * f), g2 / 2, g1 / 2));

  // discrete
  const dBinom = (k, n, p) => (k < 0 || k > n ? 0 : p <= 0 ? (k === 0 ? 1 : 0) : p >= 1 ? (k === n ? 1 : 0) : Math.exp(lscegli(n, k) + k * Math.log(p) + (n - k) * Math.log(1 - p)));
  const pBinom = (k, n, p) => (k < 0 ? 0 : k >= n ? 1 : 1 - betaI(p, k + 1, n - k)); // P(X ≤ k)
  const dPois = (k, l) => (k < 0 ? 0 : l <= 0 ? (k === 0 ? 1 : 0) : Math.exp(k * Math.log(l) - l - lfatt(k)));
  const pPois = (k, l) => (k < 0 ? 0 : gammaQ(Math.floor(k) + 1, l)); // P(X ≤ k)
  const dIper = (k, N, K, n) => Math.exp(lscegli(K, k) + lscegli(N - K, n - k) - lscegli(N, n)); // k successi estraendo n da N con K successi
  const dBinNeg = (k, media, disp) => { // binomiale negativa con varianza media + disp·media²
    if (disp <= 0) return dPois(k, media);
    const r = 1 / disp, p = r / (r + media);
    return Math.exp(lgamma(k + r) - lfatt(k) - lgamma(r) + r * Math.log(p) + k * Math.log(1 - p));
  };
  const dBeta = (x, a, b) => (x <= 0 || x >= 1 ? 0 : Math.exp(lgamma(a + b) - lgamma(a) - lgamma(b) + (a - 1) * Math.log(x) + (b - 1) * Math.log(1 - x)));
  const pBeta = (x, a, b) => betaI(x, a, b);

  // test esatto di Fisher per la tabella [[a, b], [c, d]]
  function fisher(a, b, c, d) {
    const r1 = a + b, c1 = a + c, N = a + b + c + d;
    const lo = Math.max(0, c1 - (N - r1)), hi = Math.min(r1, c1);
    const p0 = dIper(a, N, c1, r1);
    let due = 0, meno = 0, piu = 0;
    for (let k = lo; k <= hi; k++) {
      const p = dIper(k, N, c1, r1);
      if (p <= p0 * (1 + 1e-9)) due += p;
      if (k <= a) meno += p;
      if (k >= a) piu += p;
    }
    return { p: Math.min(1, due), minore: Math.min(1, meno), maggiore: Math.min(1, piu), or: (a * d) / (b * c) };
  }
  // chi quadrato di Pearson per una tabella r × c (matrice di conteggi)
  function chi2Tabella(t) {
    const R = t.map((r) => r.reduce((x, y) => x + y, 0));
    const C = t[0].map((_, j) => t.reduce((x, r) => x + r[j], 0));
    const N = R.reduce((x, y) => x + y, 0);
    let x2 = 0;
    for (let i = 0; i < t.length; i++) for (let j = 0; j < C.length; j++) { const e = (R[i] * C[j]) / N; if (e > 0) x2 += (t[i][j] - e) ** 2 / e; }
    const gl = (t.length - 1) * (C.length - 1);
    return { x2, gl, p: codaChi2(x2, gl) };
  }
  // chi quadrato di adattamento: osservati contro attesi (stesse somme)
  function chi2Adatta(oss, att) {
    let x2 = 0;
    for (let i = 0; i < oss.length; i++) x2 += (oss[i] - att[i]) ** 2 / att[i];
    return { x2, gl: oss.length - 1, p: codaChi2(x2, oss.length - 1) };
  }

  // riassunti
  const somma = (v) => { let s = 0; for (const x of v) s += x; return s; };
  const media = (v) => somma(v) / v.length;
  const varianza = (v) => { const m = media(v); let s = 0; for (const x of v) s += (x - m) ** 2; return s / (v.length - 1); };
  const devst = (v) => Math.sqrt(varianza(v));
  function quantile(v, q) {
    const o = Float64Array.from(v).sort();
    const i = (o.length - 1) * q, a = Math.floor(i), b = Math.min(o.length - 1, a + 1);
    return o[a] + (o[b] - o[a]) * (i - a);
  }
  const mediana = (v) => quantile(v, 0.5);
  function correlazione(x, y) {
    const mx = media(x), my = media(y);
    let sxy = 0, sxx = 0, syy = 0;
    for (let i = 0; i < x.length; i++) { sxy += (x[i] - mx) * (y[i] - my); sxx += (x[i] - mx) ** 2; syy += (y[i] - my) ** 2; }
    return sxy / Math.sqrt(sxx * syy);
  }
  function retta(x, y) { // minimi quadrati: y = a + b x
    const mx = media(x), my = media(y);
    let sxy = 0, sxx = 0, syy = 0;
    for (let i = 0; i < x.length; i++) { sxy += (x[i] - mx) * (y[i] - my); sxx += (x[i] - mx) ** 2; syy += (y[i] - my) ** 2; }
    const b = sxy / sxx, a = my - b * mx, n = x.length;
    const res = syy - b * sxy, es = Math.sqrt(res / (n - 2) / sxx), t = b / es;
    return { a, b, r: sxy / Math.sqrt(sxx * syy), es, t, p: n > 2 ? p2T(t, n - 2) : NaN };
  }
  // t di Welch per due campioni
  function tDue(x, y) {
    const mx = media(x), my = media(y), vx = varianza(x) / x.length, vy = varianza(y) / y.length;
    const t = (mx - my) / Math.sqrt(vx + vy);
    const gl = (vx + vy) ** 2 / (vx ** 2 / (x.length - 1) + vy ** 2 / (y.length - 1));
    return { t, gl, p: p2T(t, gl), diff: mx - my, es: Math.sqrt(vx + vy) };
  }
  function istogramma(v, { min, max, classi = 20 } = {}) {
    if (min == null) min = Math.min(...v);
    if (max == null) max = Math.max(...v);
    const c = new Array(classi).fill(0), w = (max - min) / classi || 1;
    for (const x of v) { const i = Math.floor((x - min) / w); if (i >= 0 && i < classi) c[i]++; else if (x === max) c[classi - 1]++; }
    return { conteggi: c, min, max, passo: w };
  }
  function mescola(r, v) { // copia mescolata (Fisher–Yates)
    const o = Array.from(v);
    for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; }
    return o;
  }
  const ricampiona = (r, v) => Array.from(v, () => v[Math.floor(r() * v.length)]); // con rimessa
  // Benjamini–Hochberg: valori q a partire dai valori p
  function bh(p) {
    const n = p.length, ord = p.map((v, i) => [v, i]).sort((a, b) => a[0] - b[0]), q = new Array(n);
    let min = 1;
    for (let k = n - 1; k >= 0; k--) { min = Math.min(min, (ord[k][0] * n) / (k + 1)); q[ord[k][1]] = min; }
    return q;
  }
  // variabili casuali in più (r è un generatore di Moire.rng)
  function gammaCasuale(r, forma, scala = 1) { // Marsaglia–Tsang
    if (forma < 1) return gammaCasuale(r, forma + 1, scala) * Math.pow(r() || 1e-12, 1 / forma);
    const d = forma - 1 / 3, c = 1 / Math.sqrt(9 * d);
    for (;;) {
      let x, v;
      do { x = Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r()); v = 1 + c * x; } while (v <= 0);
      v = v * v * v;
      const u = r();
      if (u < 1 - 0.0331 * x ** 4 || Math.log(u) < 0.5 * x * x + d * (1 - v + Math.log(v))) return d * v * scala;
    }
  }
  const betaCasuale = (r, a, b) => { const x = gammaCasuale(r, a), y = gammaCasuale(r, b); return x / (x + y); };

  M.stat = { lgamma, lfatt, lscegli, gammaP, gammaQ, betaI, dNorm, pNorm, codaNorm, qNorm, dT, pT, codaT, p2T, qT, dChi2, pChi2, codaChi2, pF, codaF, dBinom, pBinom, dPois, pPois, dIper, dBinNeg, dBeta, pBeta, fisher, chi2Tabella, chi2Adatta, somma, media, varianza, devst, quantile, mediana, correlazione, retta, tDue, istogramma, mescola, ricampiona, bh, gammaCasuale, betaCasuale };
})();
