// Genera le figure della sala IV: le coppie di basi e la doppia elica quotata.
// Uso: node tools/figure/04.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../src/figure');
const f = (n) => Number(n.toFixed(1));

// ---------- coppie di basi ----------
{
  const b = 34; // lunghezza di legame, in unità di disegno
  const D = 4.15 * b;
  const W = 540, Hh = 580;
  const esag = (cx, cy) => Array.from({ length: 6 }, (_, i) => [cx + b * Math.cos((i * 60 * Math.PI) / 180), cy - b * Math.sin((i * 60 * Math.PI) / 180)]);
  const fuori = (c, v, k = 1) => [v[0] + (v[0] - c[0]) * k, v[1] + (v[1] - c[1]) * k];
  const P_ = (p) => `${f(p[0])} ${f(p[1])}`;
  const poly = (pts) => `<path class="fg" d="M${pts.map(P_).join('L')}Z"/>`;
  const lin = (a, c, cls = 'fg') => `<path class="${cls}" d="M${P_(a)}L${P_(c)}"/>`;
  // secondo tratto di un doppio legame, spostato verso il punto "verso" e accorciato
  const doppio = (a, c, verso, acc = 0.16) => {
    const m = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2];
    const n = [verso[0] - m[0], verso[1] - m[1]];
    const nl = Math.hypot(...n) || 1;
    const o = [(n[0] / nl) * 5, (n[1] / nl) * 5];
    const a2 = [a[0] + (c[0] - a[0]) * acc + o[0], a[1] + (c[1] - a[1]) * acc + o[1]];
    const c2 = [c[0] + (a[0] - c[0]) * acc + o[0], c[1] + (a[1] - c[1]) * acc + o[1]];
    return lin(a2, c2);
  };
  const atomo = (p, t) => `<circle class="pc" cx="${f(p[0])}" cy="${f(p[1])}" r="10"/><text class="at" x="${f(p[0])}" y="${f(p[1] + 4.8)}" text-anchor="middle">${t}</text>`;
  const acca = (p) => `<circle class="pc" cx="${f(p[0])}" cy="${f(p[1])}" r="6.5"/><text class="ah" x="${f(p[0])}" y="${f(p[1] + 3.8)}" text-anchor="middle">H</text>`;
  // legame a idrogeno: donatore–H ····· accettore, su una riga orizzontale
  const ponte = (don, acc) => {
    const v = acc[0] > don[0] ? 1 : -1;
    const hp = [don[0] + v * 25, don[1]];
    return { linee: lin([don[0] + v * 10, don[1]], [hp[0] - v * 6, hp[1]]) + `<path class="hb" d="M${f(hp[0] + v * 10)} ${f(hp[1])}L${f(acc[0] - v * 13)} ${f(acc[1])}"/>`, h: acca(hp) };
  };
  function coppia(y0, pur, pir) {
    const cP = [158, y0], cY = [158 + D, y0];
    const P = esag(...cP), Y = esag(...cY);
    // purina: N1=P[0], C6=P[1], C5=P[2], C4=P[3], N3=P[4], C2=P[5]; l'anello a cinque è costruito su C4–C5
    const [c5, c4] = [P[2], P[3]];
    const m = [(c5[0] + c4[0]) / 2, (c5[1] + c4[1]) / 2];
    const nl = Math.hypot(m[0] - cP[0], m[1] - cP[1]);
    const u = [(m[0] - cP[0]) / nl, (m[1] - cP[1]) / nl];
    const tg = [(c4[0] - c5[0]) / b, (c4[1] - c5[1]) / b];
    const n7 = [c5[0] + u[0] * b * 0.951 - tg[0] * b * 0.309, c5[1] + u[1] * b * 0.951 - tg[1] * b * 0.309];
    const n9 = [c4[0] + u[0] * b * 0.951 + tg[0] * b * 0.309, c4[1] + u[1] * b * 0.951 + tg[1] * b * 0.309];
    const c8 = [m[0] + u[0] * b * 1.539, m[1] + u[1] * b * 1.539];
    const c5c = [(c5[0] + c4[0] + n7[0] + n9[0] + c8[0]) / 5, (c5[1] + c4[1] + n7[1] + n9[1] + c8[1]) / 5];
    const zP = fuori(c5c, n9, 1.3);
    // pirimidina: C6=Y[0], C5=Y[1], C4=Y[2], N3=Y[3], C2=Y[4], N1=Y[5]
    const zY = fuori(cY, Y[5], 1.1);
    const s6 = fuori(cP, P[1]), s2 = fuori(cP, P[5]);
    const s4 = fuori(cY, Y[2]), o2 = fuori(cY, Y[4]);
    let s = poly(P) + poly([c5, n7, c8, n9, c4]) + poly(Y);
    s += lin(P[1], s6) + lin(Y[2], s4) + lin(Y[4], o2) + lin(n9, zP) + lin(Y[5], zY);
    // doppi legami
    s += doppio(P[5], P[4], cP) + doppio(P[3], P[2], cP) + doppio(n7, c8, c5c);
    s += pur.cheto ? doppio(P[1], s6, [s6[0] - 30, s6[1] + 10], 0.1) : doppio(P[0], P[1], cP);
    s += doppio(Y[4], o2, [o2[0] + 30, o2[1] - 10], 0.1) + doppio(Y[0], Y[1], cY);
    s += pir.cheto ? doppio(Y[2], s4, [s4[0] + 30, s4[1] + 10], 0.1) : doppio(Y[3], Y[2], cY);
    if (pur.s2) s += lin(P[5], s2);
    let etich = '';
    if (pir.metile) { const me = fuori(cY, Y[1], 0.9); s += lin(Y[1], me); etich += `<text class="at" x="${f(me[0] + 4)}" y="${f(me[1] - 2)}">CH₃</text>`; }
    // i legami a idrogeno
    const ponti = [pur.d6 ? ponte(s6, s4) : ponte(s4, s6), pur.d1 ? ponte(P[0], Y[3]) : ponte(Y[3], P[0])];
    if (pur.s2) ponti.push(ponte(s2, o2));
    s += ponti.map((x) => x.linee).join('');
    // il secondo idrogeno dei gruppi amminici
    const ammino = (n, dx, dy) => { const hp = [n[0] + dx, n[1] + dy]; s += lin([n[0] + dx * 0.42, n[1] + dy * 0.42], [hp[0] - dx * 0.3, hp[1] - dy * 0.3]); etich += acca(hp); };
    if (pur.d6) ammino(s6, -12, -21);
    if (!pur.d6) ammino(s4, 12, -21);
    if (pur.s2) ammino(s2, -12, 21);
    s += atomo(P[0], 'N') + atomo(P[4], 'N') + atomo(n7, 'N') + atomo(n9, 'N') + atomo(s6, pur.s6);
    if (pur.s2) s += atomo(s2, 'N');
    s += atomo(Y[3], 'N') + atomo(Y[5], 'N') + atomo(s4, pir.s4) + atomo(o2, 'O');
    s += ponti.map((x) => x.h).join('') + etich;
    s += `<circle class="zu" cx="${f(zP[0])}" cy="${f(zP[1])}" r="13"/><text class="ts" x="${f(zP[0])}" y="${f(zP[1] + 4)}" text-anchor="middle">Z</text>`;
    s += `<circle class="zu" cx="${f(zY[0])}" cy="${f(zY[1])}" r="13"/><text class="ts" x="${f(zY[0])}" y="${f(zY[1] + 4)}" text-anchor="middle">Z</text>`;
    s += `<text class="tt" x="${f(cP[0] - 22)}" y="${f(y0 - 108)}" text-anchor="middle">${pur.nome}</text><text class="ts" x="${f(cP[0] - 22)}" y="${f(y0 - 91)}" text-anchor="middle">purina, due anelli</text>`;
    s += `<text class="tt" x="${f(cY[0] + 14)}" y="${f(y0 - 108)}" text-anchor="middle">${pir.nome}</text><text class="ts" x="${f(cY[0] + 14)}" y="${f(y0 - 91)}" text-anchor="middle">pirimidina, un anello</text>`;
    s += `<text class="ta" x="${f(158 + D / 2)}" y="${f(y0 + 104)}" text-anchor="middle">${pur.s2 ? 'tre legami a idrogeno' : 'due legami a idrogeno'}</text>`;
    return { s, zP, zY };
  }
  const AT = coppia(140, { nome: 'adenina', s6: 'N', d6: true, d1: false }, { nome: 'timina', s4: 'O', cheto: true, metile: true });
  const GC = coppia(400, { nome: 'guanina', s6: 'O', cheto: true, d6: false, d1: true, s2: true }, { nome: 'citosina', s4: 'N' });
  const x1 = AT.zP[0], x2 = AT.zY[0];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${Hh}" class="figura">
<path class="fq" d="M${f(x1)} ${f(AT.zP[1] + 18)}V${f(GC.zP[1] - 18)}M${f(x2)} ${f(AT.zY[1] + 18)}V${f(GC.zY[1] - 18)}M${f(x1)} ${f(GC.zP[1] + 18)}V538M${f(x2)} ${f(GC.zY[1] + 18)}V538"/>
${AT.s}
${GC.s}
<path class="fq2" d="M${f(x1)} 546H${f(x2)}M${f(x1)} 540v12M${f(x2)} 540v12"/>
<text class="ts" x="${f((x1 + x2) / 2)}" y="568" text-anchor="middle">da zucchero (Z) a zucchero, la stessa distanza</text>
</svg>
`;
  fs.writeFileSync(path.join(OUT, '04-coppie.svg'), svg);
}

// ---------- doppia elica quotata ----------
{
  const W = 920, H = 330, k = 7.2; // k: pixel per ångström
  const R = 10, P = 34, h = 3.4, sf = 135; // raggio, passo, salita, sfasamento angolare tra i filamenti
  const x0 = 96, L = 96, cy = 150;
  const th = (x) => (360 * x) / P - 60;
  const rad = (g) => (g * Math.PI) / 180;
  const y = (x, d) => cy - R * k * Math.sin(rad(th(x) + d));
  const z = (x, d) => -Math.cos(rad(th(x) + d)); // elica destrorsa: davanti i filamenti scendono da sinistra a destra
  const seq = 'GATTACAGCTAGGCATCCGATTAGCA';
  const comp = { A: 'T', T: 'A', G: 'C', C: 'G' };
  let dietro = '', avanti = '', pioli = '';
  for (const d of [0, sf]) {
    let tratto = [], segno = null;
    const chiudi = () => { if (tratto.length > 1) { const dd = 'M' + tratto.map((p) => `${f(p[0])} ${f(p[1])}`).join('L'); if (segno) avanti += `<path class="el el-${d ? 'b' : 'a'}" d="${dd}"/>`; else dietro += `<path class="el-d" d="${dd}"/>`; } };
    for (let x = 0; x <= L; x += 0.4) {
      const sg = z(x, d) > 0;
      const p = [x0 + x * k, y(x, d)];
      if (segno !== null && sg !== segno) { tratto.push(p); chiudi(); tratto = []; }
      tratto.push(p); segno = sg;
    }
    chiudi();
  }
  for (let i = 0, x = h / 2; x <= L; x += h, i++) {
    const ya = y(x, 0), yb = y(x, sf), ym = (ya + yb) / 2, X = f(x0 + x * k);
    const b1 = seq[i % seq.length], b2 = comp[b1];
    const fronte = (z(x, 0) + z(x, sf)) / 2 > 0;
    pioli += `<path class="${b1} pi${fronte ? '' : ' pi-d'}" d="M${X} ${f(ya)}V${f(ym)}"/><path class="${b2} pi${fronte ? '' : ' pi-d'}" d="M${X} ${f(ym)}V${f(yb)}"/>`;
  }
  const xa = x0 + 56.67 * k, xb = xa + P * k; // un giro, tra due passaggi dello stesso filamento
  const xr = x0 + (h / 2 + 3.4 * 13) * k;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" class="figura">
${dietro}
${pioli}
${avanti}
<path class="fq2" d="M${f(x0 - 26)} ${f(cy - R * k)}V${f(cy + R * k)}M${f(x0 - 32)} ${f(cy - R * k)}h12M${f(x0 - 32)} ${f(cy + R * k)}h12"/>
<text class="ts" x="${f(x0 - 36)}" y="${cy + 4}" text-anchor="end">20 Å</text>
<path class="fq2" d="M${f(xa)} 262H${f(xb)}M${f(xa)} 256v12M${f(xb)} 256v12"/>
<text class="ts" x="${f((xa + xb) / 2)}" y="282" text-anchor="middle">un giro: 34 Å, circa dieci coppie di basi</text>
<path class="fq2" d="M${f(xr)} 40H${f(xr + h * k)}M${f(xr)} 34v12M${f(xr + h * k)} 34v12"/>
<text class="ts" x="${f(xr + h * k + 8)}" y="44">3,4 Å tra una coppia e la successiva</text>
<text class="ta" x="${f(x0 + 33.3 * k)}" y="318" text-anchor="middle">solco maggiore</text>
<text class="ta" x="${f(x0 + 50.3 * k)}" y="318" text-anchor="middle">solco minore</text>
<path class="fa" d="M${f(x0 + 33.3 * k)} 304V${f(cy + 8)}M${f(x0 + 50.3 * k)} 304V${f(cy + 8)}"/>
<text class="ts" x="${f(x0 + L * k + 12)}" y="${f(y(L, 0) + 4)}">3′</text>
<text class="ts" x="${f(x0 + L * k + 12)}" y="${f(y(L, sf) + 4)}">5′</text>
<text class="ts" x="${f(x0 - 6)}" y="${f(y(0, 0) - 8)}" text-anchor="end">5′</text>
<text class="ts" x="${f(x0 - 6)}" y="${f(y(0, sf) + 16)}" text-anchor="end">3′</text>
<g transform="translate(${f(x0 + 2 * k)} 22)"><path class="A pi" d="M0 0h16"/><text class="ts" x="22" y="4">A</text><path class="T pi" d="M44 0h16"/><text class="ts" x="66" y="4">T</text><path class="G pi" d="M88 0h16"/><text class="ts" x="110" y="4">G</text><path class="C pi" d="M132 0h16"/><text class="ts" x="154" y="4">C</text></g>
</svg>
`;
  fs.writeFileSync(path.join(OUT, '04-elica.svg'), svg);
}
console.log('figure della sala IV scritte');
