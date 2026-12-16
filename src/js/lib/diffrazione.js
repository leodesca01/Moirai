/* Diffrazione dei raggi X da un'elica discontinua, secondo Cochran, Crick e Vand (1952).
   Modello volutamente povero: atomi puntiformi su una o due eliche coassiali, più un contributo
   vicino all'asse per le basi impilate. Media cilindrica, come in una fibra.
   Serve alla vetrina della sala IV e all'ingresso della mostra. */
(function () {
  'use strict';
  const M = window.Moire;

  // J_n(x), n intero: regola dei trapezi sull'integrale di Bessel (periodico, quindi molto accurata)
  function besselJ(n, x) {
    n = Math.abs(n);
    if (x === 0) return n === 0 ? 1 : 0;
    const N = 2 * Math.max(24, Math.ceil(n + Math.abs(x) + 12));
    let somma = 0;
    for (let k = 0; k < N; k++) {
      const t = (2 * Math.PI * k) / N;
      somma += Math.cos(n * t - x * Math.sin(t));
    }
    return somma / N;
  }

  const PREDEFINITI = { passo: 34, raggio: 9, perGiro: 10, sfasamento: 0.375, filamenti: 2, disordine: 7, basi: 0.55 };
  const SMAX = 0.345; // estensione dello spazio reciproco disegnato, in 1/Å (3,4 Å cade a 0,294)

  // profili radiali di intensità per ogni riga di strato l
  function profili(p, NR = 300) {
    const L = Math.floor(SMAX * p.passo) + 1;
    const righe = new Map();
    const N = Math.max(2, Math.round(p.perGiro));
    for (let l = 0; l <= L; l++) {
      const fattore = p.filamenti === 2 ? 4 * Math.cos(Math.PI * l * p.sfasamento) ** 2 : 1;
      const ordini = [];
      for (let m = -3; m <= 3; m++) {
        const n = l - N * m;
        if (Math.abs(n) <= 26) ordini.push(n);
      }
      const prof = new Float32Array(NR);
      for (let i = 0; i < NR; i++) {
        const R = (i / (NR - 1)) * SMAX;
        let fosfati = 0, basi = 0;
        for (const n of ordini) {
          const a = besselJ(n, 2 * Math.PI * R * p.raggio);
          fosfati += a * a;
          if (p.basi > 0) {
            const b = besselJ(n, 2 * Math.PI * R * 2.6);
            basi += b * b;
          }
        }
        prof[i] = fosfati * fattore + p.basi * basi * (p.filamenti === 2 ? 2 : 1);
      }
      righe.set(l, prof);
    }
    return { righe, L, NR };
  }

  // disegna la figura di diffrazione come una lastra: fondo chiaro, annerimento dove arrivano i raggi
  function disegna(canvas, param = {}, { lato = 340, grana = true, chiaro = [214, 211, 203], scuro = [12, 12, 13] } = {}) {
    const p = { ...PREDEFINITI, ...param };
    const { righe, L, NR } = profili(p);
    const off = document.createElement('canvas');
    off.width = off.height = lato;
    const ctx = off.getContext('2d');
    const img = ctx.createImageData(lato, lato);
    const d = img.data;
    const c = (lato - 1) / 2;
    const perPx = SMAX / (lato / 2 - 2);
    const sigZ = 0.0042;
    const K = p.disordine > 0.2 ? 7 : 1;
    const rot = [];
    let wTot = 0;
    for (let k = 0; k < K; k++) {
      const u = K === 1 ? 0 : -2 + (4 * k) / (K - 1);
      const w = Math.exp(-0.5 * u * u);
      const ang = (u * p.disordine * Math.PI) / 180;
      rot.push([Math.cos(ang), Math.sin(ang), w]);
      wTot += w;
    }
    const caso = M.rng(51);
    for (let py = 0; py < lato; py++) {
      for (let px = 0; px < lato; px++) {
        const X = (px - c) * perPx, Y = (c - py) * perPx;
        const s = Math.hypot(X, Y);
        const i4 = (py * lato + px) * 4;
        if (s > SMAX) { d[i4 + 3] = 0; continue; }
        let v = 0;
        for (const [co, si, w] of rot) {
          const Xr = X * co - Y * si, Yr = X * si + Y * co;
          const z = Math.abs(Yr), R = Math.abs(Xr);
          const l = Math.round(z * p.passo);
          if (l > L) continue;
          const dz = z - l / p.passo;
          const riga = Math.exp((-dz * dz) / (2 * sigZ * sigZ));
          if (riga < 1e-3) continue;
          const fi = (R / SMAX) * (NR - 1);
          const i0 = Math.min(NR - 2, fi | 0);
          const prof = righe.get(l);
          v += w * riga * (prof[i0] + (prof[i0 + 1] - prof[i0]) * (fi - i0));
        }
        v /= wTot;
        v *= Math.exp(-(s * s) / (0.27 * 0.27)); // gli atomi diffondono meno ad angoli grandi
        v += 0.55 * Math.exp(-(s * s) / (0.03 * 0.03)); // alone del fascio diretto
        let D = 1 - Math.exp(-3.1 * v); // annerimento della pellicola
        if (s < 0.011) D = 0.04; // ombra del fermafascio
        D = Math.min(1, D + 0.07 + (grana ? (caso() - 0.5) * 0.07 : 0));
        d[i4] = chiaro[0] + (scuro[0] - chiaro[0]) * D;
        d[i4 + 1] = chiaro[1] + (scuro[1] - chiaro[1]) * D;
        d[i4 + 2] = chiaro[2] + (scuro[2] - chiaro[2]) * D;
        d[i4 + 3] = s > SMAX - perPx * 1.5 ? 255 * Math.max(0, (SMAX - s) / (perPx * 1.5)) : 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    const g = canvas.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, canvas.width, canvas.height);
    g.imageSmoothingEnabled = true;
    g.imageSmoothingQuality = 'high';
    g.drawImage(off, 0, 0, canvas.width, canvas.height);
    return { p, L, perUnita: (canvas.width / 2 - (2 * canvas.width) / lato) / SMAX };
  }

  M.diffrazione = { besselJ, profili, disegna, PREDEFINITI, SMAX };
})();
