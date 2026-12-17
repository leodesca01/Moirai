// Genera le figure della sala XVI: l'insegna (dispersione con retta e fascia di confidenza, nello stile a fondo grigio),
// tre grafi causali (confondente, mediatore, collider), due grafici a imbuto e lo schema di una sperimentazione a piattaforma.
// I punti dell'insegna e degli imbuti sono simulati con un generatore a seme fisso (lo stesso di Moire.rng): sono schemi, non dati.
// Uso: node tools/figure/16.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../src/figure');
const f = (n) => Number(n.toFixed(1));
const scrivi = (nome, svg) => { fs.writeFileSync(path.join(OUT, nome), svg.replace(/\n\s*\n/g, '\n')); console.log(nome, svg.length); };
const svgDi = (W, H, corpo) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" class="figura">\n${corpo}\n</svg>\n`;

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

// ---------- insegna: 40 punti, retta dei minimi quadrati, fascia al 95% per la media ----------
{
  const r = rng(2016);
  const n = 40, W = 520;
  const xs = [], ys = [];
  for (let i = 0; i < n; i++) { const x = 1 + 8 * r(); xs.push(x); ys.push(2 + 0.55 * x + 1.1 * normale(r)); }
  const mx = xs.reduce((a, b) => a + b) / n, my = ys.reduce((a, b) => a + b) / n;
  let sxx = 0, sxy = 0;
  for (let i = 0; i < n; i++) { sxx += (xs[i] - mx) ** 2; sxy += (xs[i] - mx) * (ys[i] - my); }
  const b = sxy / sxx, a = my - b * mx;
  let rss = 0; for (let i = 0; i < n; i++) rss += (ys[i] - a - b * xs[i]) ** 2;
  const s = Math.sqrt(rss / (n - 2)), t = 2.024; // t al 97,5% con 38 gradi di libertà
  const p0 = 40, p1 = 480; // pannello
  const X = (x) => p0 + ((x - 0) / 10) * (p1 - p0), Y = (y) => p1 - ((y - 0) / 10) * (p1 - p0);
  let c = `<rect class="r3" x="${p0}" y="${p0}" width="${p1 - p0}" height="${p1 - p0}"/>`;
  for (let v = 1; v < 10; v += 2) c += `<rect class="rc" x="${f(X(v) - 0.6)}" y="${p0}" width="1.2" height="${p1 - p0}" opacity=".7"/><rect class="rc" x="${p0}" y="${f(Y(v) - 0.6)}" width="${p1 - p0}" height="1.2" opacity=".7"/>`;
  for (let v = 2; v < 10; v += 2) c += `<rect class="rc" x="${f(X(v) - 1.3)}" y="${p0}" width="2.6" height="${p1 - p0}"/><rect class="rc" x="${p0}" y="${f(Y(v) - 1.3)}" width="${p1 - p0}" height="2.6"/>`;
  const su = [], giu = [];
  for (let x = 0.5; x <= 9.51; x += 0.25) {
    const m = a + b * x, e = t * s * Math.sqrt(1 / n + (x - mx) ** 2 / sxx);
    su.push(`${f(X(x))} ${f(Y(m + e))}`); giu.unshift(`${f(X(x))} ${f(Y(m - e))}`);
  }
  c += `<path class="r2" opacity=".32" d="M${su.join('L')}L${giu.join('L')}Z"/>`;
  for (let i = 0; i < n; i++) c += `<circle class="r1" cx="${f(X(xs[i]))}" cy="${f(Y(ys[i]))}" r="6.5" opacity=".85"/>`;
  c += `<path class="fg sa" style="stroke-width:5" d="M${f(X(0.5))} ${f(Y(a + b * 0.5))}L${f(X(9.5))} ${f(Y(a + b * 9.5))}"/>`;
  scrivi('16-firma.svg', svgDi(W, W, c));
}

// ---------- tre grafi causali ----------
{
  const W = 920, H = 300;
  const nodo = (x, y, t, evid) => `<circle class="${evid ? 'ra' : 'zu'}" cx="${x}" cy="${y}" r="24"${evid ? ' opacity=".25"' : ''}/><circle class="zu" cx="${x}" cy="${y}" r="24" style="fill:none"/><text x="${x}" y="${y + 5}" text-anchor="middle" class="at">${t}</text>`;
  const freccia = (x1, y1, x2, y2, cls = 'fg') => {
    const L = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / L, uy = (y2 - y1) / L;
    const ax = x1 + ux * 28, ay = y1 + uy * 28, bx = x2 - ux * 30, by = y2 - uy * 30;
    const px = -uy, py = ux;
    return `<path class="${cls}" d="M${f(ax)} ${f(ay)}L${f(bx)} ${f(by)}"/><path class="${cls}" style="fill:none" d="M${f(bx - ux * 10 + px * 6)} ${f(by - uy * 10 + py * 6)}L${f(bx + ux * 2)} ${f(by + uy * 2)}L${f(bx - ux * 10 - px * 6)} ${f(by - uy * 10 - py * 6)}"/>`;
  };
  let c = '';
  const pannelli = [
    { x0: 20, tit: 'Confondente', terza: 'Z', alto: true, righe: ['Z causa sia X sia Y.', 'Aggiustare per Z: sì.'] },
    { x0: 330, tit: 'Mediatore', terza: 'M', alto: true, righe: ['X agisce su Y attraverso M.', 'Per l’effetto totale: non aggiustare.'] },
    { x0: 640, tit: 'Collider', terza: 'C', alto: false, righe: ['X e Y causano entrambi C.', 'Aggiustare per C: mai.'] },
  ];
  for (const [i, p] of pannelli.entries()) {
    const xX = p.x0 + 50, xY = p.x0 + 230, yb = 170, xm = p.x0 + 140, ym = i === 2 ? 245 : 85;
    c += `<text class="tt" x="${p.x0 + 10}" y="28">${p.tit}</text>`;
    c += nodo(xX, yb, 'X') + nodo(xY, yb, 'Y') + nodo(xm, ym, p.terza, true);
    if (i === 0) c += freccia(xm, ym, xX, yb) + freccia(xm, ym, xY, yb) + freccia(xX, yb, xY, yb);
    if (i === 1) c += freccia(xX, yb, xm, ym) + freccia(xm, ym, xY, yb) + `<path class="fq" d="M${xX + 28} ${yb}H${xY - 30}"/>`;
    if (i === 2) {
      c += freccia(xX, yb, xm, ym) + freccia(xY, yb, xm, ym);
      c += `<path class="fg2 sa" style="stroke-dasharray:6 5" d="M${xX + 28} ${yb - 4}Q${xm} ${yb - 40} ${xY - 28} ${yb - 4}"/><text class="ts" x="${xm}" y="${yb - 34}" text-anchor="middle">legame falso se si fissa C</text>`;
    }
    if (i === 0) c += `<text class="ts" x="${xm}" y="${yb + 44}" text-anchor="middle">effetto da stimare: X → Y</text>`;
    if (i === 1) c += `<text class="ts" x="${xm}" y="${yb + 44}" text-anchor="middle">effetto totale: X → M → Y</text>`;
    p.righe.forEach((t, k) => { c += `<text x="${p.x0 + 10}" y="${i === 2 ? 52 + k * 20 : 268 + k * 20}" class="${k ? 'ta' : ''}">${t}</text>`; });
  }
  c += `<path class="fa" d="M318 14V292M628 14V292"/>`;
  scrivi('16-dag.svg', svgDi(W, H, c));
}

// ---------- due grafici a imbuto (dati simulati) ----------
{
  const r = rng(1997);
  const vero = -0.35, n = 44;
  const studi = [];
  for (let i = 0; i < n; i++) {
    const es = 0.07 + 0.55 * r() ** 1.6; // errore standard: molti studi piccoli, pochi grandi
    const stima = vero + es * normale(r);
    studi.push({ es, stima, z: stima / es });
  }
  // a destra si «pubblicano» tutti gli studi grandi e, tra i piccoli, quasi solo quelli con effetto favorevole e significativo
  const r2 = rng(7);
  const pubblicati = studi.filter((s) => s.es < 0.2 || s.z < -1.96 || (s.stima < vero && r2() < 0.5));
  const W = 920, H = 390, mT = 78, mB = 58, larg = 380;
  const pann = [{ x0: 70, tit: 'Tutti gli studi', dati: studi }, { x0: 520, tit: 'Mancano i piccoli sfavorevoli', dati: pubblicati }];
  let c = '';
  for (const p of pann) {
    const X = (v) => p.x0 + ((v + 1.6) / 2.4) * larg; // da −1,6 a 0,8
    const Y = (prec) => H - mB - (prec / 15) * (H - mT - mB); // precisione 1/ES da 0 a 15
    // media pesata (effetto fisso) degli studi del pannello
    let sw = 0, swy = 0; for (const s of p.dati) { const w = 1 / s.es ** 2; sw += w; swy += w * s.stima; }
    const media = swy / sw;
    c += `<text class="tt" x="${p.x0 - 50}" y="20">${p.tit}</text>`;
    c += `<path class="fq2" d="M${p.x0} ${H - mB}H${p.x0 + larg}M${p.x0} ${H - mB}V${mT - 6}"/>`;
    for (const v of [-1.5, -1, -0.5, 0, 0.5]) c += `<path class="fq2" d="M${f(X(v))} ${H - mB}v6"/><text class="ts" x="${f(X(v))}" y="${H - mB + 22}" text-anchor="middle">${String(v).replace('.', ',').replace('-', '−')}</text>`;
    for (const v of [5, 10, 15]) c += `<path class="fq2" d="M${p.x0} ${f(Y(v))}h-6"/><text class="ts" x="${p.x0 - 10}" y="${f(Y(v) + 4)}" text-anchor="end">${v}</text>`;
    c += `<text class="ts" x="${p.x0 + larg}" y="${H - 10}" text-anchor="end">effetto stimato (log odds ratio)</text>`;
    c += `<text class="ts" x="${p.x0 - 50}" y="${mT - 30}">precisione (1 / errore standard)</text>`;
    // imbuto attorno all'effetto vero: vero ± 1,96 · ES, con ES = 1/precisione
    const sx = [], dx = [];
    for (let prec = 15; prec >= 1.4; prec -= 0.4) { sx.push(`${f(X(vero - 1.96 / prec))} ${f(Y(prec))}`); dx.push(`${f(X(vero + 1.96 / prec))} ${f(Y(prec))}`); }
    c += `<path class="fq" style="opacity:.9" d="M${sx.join('L')}"/><path class="fq" style="opacity:.9" d="M${dx.join('L')}"/>`;
    c += `<path class="fg2" style="stroke-dasharray:3 4" d="M${f(X(0))} ${H - mB}V${mT}"/><text class="ts" x="${f(X(0) + 6)}" y="${mT + 8}">nessun effetto</text>`;
    c += `<path class="fg" d="M${f(X(vero))} ${H - mB}V${mT}"/>`;
    for (const s of p.dati) c += `<circle class="r1" cx="${f(X(Math.max(-1.6, Math.min(0.8, s.stima))))}" cy="${f(Y(1 / s.es))}" r="5" opacity=".8"/>`;
    c += `<path class="fg sa" style="stroke-width:2.4" d="M${f(X(media))} ${f(Y(15) - 4)}v-10"/><text class="ts" x="${f(X(media))}" y="${f(Y(15) - 18)}" text-anchor="middle">media</text>`;
  }
  scrivi('16-imbuto.svg', svgDi(W, H, c));
}

// ---------- una sperimentazione a piattaforma ----------
{
  const W = 920, H = 330, x0 = 150, x1 = 890, mesi = 24;
  const X = (m) => x0 + (m / mesi) * (x1 - x0);
  const bracci = [
    { y: 50, da: 0, a: 7, t: 'Trattamento A', esito: 'esce: nessun beneficio', cls: 'r2', op: 0.5 },
    { y: 100, da: 0, a: 10, t: 'Trattamento B', esito: 'esce: efficace', cls: 'ra', op: 0.75 },
    { y: 150, da: 5, a: 17, t: 'Trattamento C', esito: 'esce: nessun beneficio', cls: 'r2', op: 0.5 },
    { y: 200, da: 12, a: 24, t: 'Trattamento D', esito: 'in corso', cls: 'rk', op: 0.6 },
  ];
  let c = '';
  for (const b of bracci) {
    c += `<text x="${x0 - 12}" y="${b.y + 6}" text-anchor="end">${b.t}</text>`;
    c += `<rect class="${b.cls}" x="${f(X(b.da))}" y="${b.y - 13}" width="${f(X(b.a) - X(b.da))}" height="26" rx="4" opacity="${b.op}"/>`;
    const fuori = X(b.a) + 8 + 7 * b.esito.length > x1;
    c += `<text class="ts" x="${f(fuori ? X(b.a) - 8 : X(b.a) + 8)}" y="${b.y + 4}"${fuori ? ' text-anchor="end"' : ''}>${b.esito}</text>`;
  }
  // controllo comune
  c += `<text x="${x0 - 12}" y="${256}" text-anchor="end">Controllo</text><text x="${x0 - 12}" y="${274}" text-anchor="end" class="ta">cure abituali</text>`;
  c += `<rect class="zu" x="${X(0)}" y="243" width="${X(mesi) - X(0)}" height="26" rx="4"/>`;
  c += `<path class="fg sa" style="stroke-dasharray:5 4" d="M${f(X(10))} 236V284"/><text class="ts" x="${f(X(10) + 6)}" y="298">da qui B fa parte delle cure abituali</text>`;
  for (const b of bracci.filter((b) => b.da > 0)) c += `<path class="fq" d="M${f(X(b.da))} ${b.y + 14}V243"/>`;
  c += `<path class="fq2" d="M${X(0)} 312H${X(mesi)}"/>`;
  for (let m = 0; m <= mesi; m += 6) c += `<path class="fq2" d="M${f(X(m))} 312v5"/><text class="ts" x="${f(X(m))}" y="${328}" text-anchor="middle">${m}</text>`;
  c += `<text class="ts" x="${x0 - 12}" y="${328}" text-anchor="end">mesi</text>`;
  scrivi('16-piattaforma.svg', svgDi(W, H + 6, c));
}
