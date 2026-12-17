// Genera le figure della sala V: la firma (ruota del codice senza testo), la ruota del codice,
// il dogma centrale, l'operone del lattosio e lo schema a trifoglio dell'RNA transfer.
// Uso: node tools/figure/05.mjs
// La tabella del codice è la numero 1 dell'NCBI (codice standard), nell'ordine U, C, A, G.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../src/figure');
const f = (n) => Number(n.toFixed(1));

const BASI = 'UCAG';
const AA = 'FFLLSSSSYY**CC*W' + 'LLLLPPPPHHQQRRRR' + 'IIIMTTTTNNKKSSRR' + 'VVVVAAAADDEEGGGG';
const TRE = { A: 'Ala', R: 'Arg', N: 'Asn', D: 'Asp', C: 'Cys', Q: 'Gln', E: 'Glu', G: 'Gly', H: 'His', I: 'Ile', L: 'Leu', K: 'Lys', M: 'Met', F: 'Phe', P: 'Pro', S: 'Ser', T: 'Thr', W: 'Trp', Y: 'Tyr', V: 'Val', '*': 'stop' };
// gruppi di codoni consecutivi con lo stesso significato, girando sulla ruota
const GRUPPI = [];
for (let i = 0; i < 64; i++) {
  const u = GRUPPI[GRUPPI.length - 1];
  if (u && u.aa === AA[i]) u.b = i; else GRUPPI.push({ aa: AA[i], a: i, b: i });
}
const rad = (g) => (g * Math.PI) / 180;
const polo = (cx, cy, r, g) => [cx + r * Math.cos(rad(g)), cy + r * Math.sin(rad(g))];
const P_ = (p) => `${f(p[0])} ${f(p[1])}`;
// angolo d'inizio del settore i su n, partendo dall'alto e girando in senso orario
const ang = (i, n) => -90 + (i * 360) / n;
const arco = (cx, cy, r, g0, g1) => `M${P_(polo(cx, cy, r, g0))}A${r} ${r} 0 ${g1 - g0 > 180 ? 1 : 0} 1 ${P_(polo(cx, cy, r, g1))}`;
const settore = (cx, cy, r0, r1, g0, g1) => `M${P_(polo(cx, cy, r0, g0))}L${P_(polo(cx, cy, r1, g0))}A${r1} ${r1} 0 0 1 ${P_(polo(cx, cy, r1, g1))}L${P_(polo(cx, cy, r0, g1))}A${r0} ${r0} 0 0 0 ${P_(polo(cx, cy, r0, g0))}Z`;

// ---------- firma: la ruota come trama, senza testo ----------
{
  const c = 260, R1 = 62, R2 = 124, R3 = 190;
  let s = '';
  // i codoni di stop come settori pieni, il codone d'inizio come settore velato
  for (let i = 0; i < 64; i++) {
    if (AA[i] === '*') s += `<path class="r2" d="${settore(c, c, R2, R3, ang(i, 64), ang(i + 1, 64))}"/>`;
    if (i === 35) s += `<path class="r3" d="${settore(c, c, R2, R3, ang(i, 64), ang(i + 1, 64))}"/>`;
  }
  s += `<circle class="fg" cx="${c}" cy="${c}" r="${R1}"/><circle class="fg2" cx="${c}" cy="${c}" r="${R2}"/><circle class="fg" cx="${c}" cy="${c}" r="${R3}"/>`;
  let d4 = '', d16 = '', d64 = '';
  for (let i = 0; i < 64; i++) {
    const g = ang(i, 64);
    if (i % 16 === 0) d4 += `M${P_(polo(c, c, 10, g))}L${P_(polo(c, c, R3, g))}`;
    else if (i % 4 === 0) d16 += `M${P_(polo(c, c, R1, g))}L${P_(polo(c, c, R3, g))}`;
    else d64 += `M${P_(polo(c, c, R2, g))}L${P_(polo(c, c, R3, g))}`;
  }
  s += `<path class="fa" d="${d64}"/><path class="fg2" d="${d16}"/><path class="fg" d="${d4}"/>`;
  // gli archi esterni: un arco per ogni gruppo di codoni sinonimi, su due raggi alterni
  GRUPPI.forEach((gr, k) => {
    const r = k % 2 ? 222 : 208;
    const g0 = ang(gr.a, 64) + 1.5, g1 = ang(gr.b + 1, 64) - 1.5;
    if (gr.aa === '*') {
      for (let i = gr.a; i <= gr.b; i++) { const p = polo(c, c, 215, ang(i + 0.5, 64)); s += `<circle class="r1" cx="${f(p[0])}" cy="${f(p[1])}" r="4.2"/>`; }
    } else s += `<path class="el el-a" d="${arco(c, c, r, g0, g1)}"/>`;
  });
  // un punto per ogni base della prima e della seconda lettera: la trama interna
  for (let i = 0; i < 16; i++) {
    const n = (i & 3) + 1; // seconda base: 1, 2, 3 o 4 punti
    for (let k = 0; k < n; k++) { const p = polo(c, c, R1 + 16 + k * 11, ang(i + 0.5, 16)); s += `<circle class="r2" cx="${f(p[0])}" cy="${f(p[1])}" r="2.6"/>`; }
  }
  for (let i = 0; i < 4; i++) for (let k = 0; k <= i; k++) { const p = polo(c, c, 22 + k * 10, ang(i + 0.5, 4)); s += `<circle class="r1" cx="${f(p[0])}" cy="${f(p[1])}" r="3"/>`; }
  // la terza lettera: un trattino di lunghezza crescente da U a G
  let d3 = '';
  for (let i = 0; i < 64; i++) { const g = ang(i + 0.5, 64); d3 += `M${P_(polo(c, c, R2 + 10, g))}L${P_(polo(c, c, R2 + 18 + (i & 3) * 11, g))}`; }
  s += `<path class="fg2" d="${d3}"/>`;
  fs.writeFileSync(path.join(OUT, '05-firma.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 520 520" class="figura">\n${s}\n</svg>\n`);
}

// ---------- la ruota del codice ----------
{
  const W = 640, c = 320, R1 = 62, R2 = 124, R3 = 196, RA = 206;
  let s = '';
  for (let i = 0; i < 64; i++) if (AA[i] === '*') s += `<path class="r3" d="${settore(c, c, R2, R3, ang(i, 64), ang(i + 1, 64))}"/>`;
  s += `<circle class="fg2" cx="${c}" cy="${c}" r="${R1}"/><circle class="fg2" cx="${c}" cy="${c}" r="${R2}"/><circle class="fg" cx="${c}" cy="${c}" r="${R3}"/>`;
  let d4 = '', d16 = '', d64 = '';
  for (let i = 0; i < 64; i++) {
    const g = ang(i, 64);
    if (i % 16 === 0) d4 += `M${c} ${c}L${P_(polo(c, c, R3 + 4, g))}`;
    else if (i % 4 === 0) d16 += `M${P_(polo(c, c, R1, g))}L${P_(polo(c, c, R3, g))}`;
    else d64 += `M${P_(polo(c, c, R2, g))}L${P_(polo(c, c, R3, g))}`;
  }
  s += `<path class="fa" d="${d64}"/><path class="fq2" d="${d16}"/><path class="fg" d="${d4}"/>`;
  const lettera = (cls, r, g, t, dy) => { const p = polo(c, c, r, g); return `<text class="${cls} ${t}" x="${f(p[0])}" y="${f(p[1] + dy)}" text-anchor="middle">${t}</text>`; };
  for (let i = 0; i < 4; i++) s += lettera('tn', 36, ang(i + 0.5, 4), BASI[i], 10.5);
  for (let i = 0; i < 16; i++) s += lettera('tt', 94, ang(i + 0.5, 16), BASI[i & 3], 5.5);
  for (let i = 0; i < 64; i++) s += lettera('at', 162, ang(i + 0.5, 64), BASI[i & 3], 4.8);
  // archi e sigle degli amminoacidi
  GRUPPI.forEach((gr) => {
    const g0 = ang(gr.a, 64) + 1.1, g1 = ang(gr.b + 1, 64) - 1.1, gm = (g0 + g1) / 2;
    s += `<path class="${gr.aa === '*' ? 'fg2' : 'fg'}" d="${arco(c, c, RA, g0, g1)}"/>`;
    const p = polo(c, c, RA + 10, gm);
    const cs = Math.cos(rad(gm)), sn = Math.sin(rad(gm));
    const ancora = cs > 0.35 ? 'start' : cs < -0.35 ? 'end' : 'middle';
    const dy = 4.5 + sn * 9; // sopra la ruota il testo sale, sotto scende
    s += `<text class="${gr.aa === '*' ? 'ta' : 'ts'}" x="${f(p[0] + (ancora === 'middle' ? 0 : cs * 2))}" y="${f(p[1] + dy)}" text-anchor="${ancora}">${TRE[gr.aa]}</text>`;
  });
  // legenda minima
  s += `<text class="ts" x="${c}" y="${W - 14}" text-anchor="middle">dal centro: prima, seconda, terza base · in grigio i tre codoni di stop</text>`;
  fs.writeFileSync(path.join(OUT, '05-ruota.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${W + 8}" class="figura">\n${s}\n</svg>\n`);
}

// ---------- il dogma centrale (Crick 1970) ----------
{
  const W = 600, H = 400;
  const D = [300, 92], R = [128, 312], Pr = [472, 312];
  const bw = 124, bh = 50;
  const box = (p, t) => `<rect class="zu" x="${p[0] - bw / 2}" y="${p[1] - bh / 2}" width="${bw}" height="${bh}" rx="10"/><text class="tt" x="${p[0]}" y="${p[1] + 5.5}" text-anchor="middle">${t}</text>`;
  // freccia tra due punti, accorciata ai bordi; cls 'fg' piena, 'fq' tratteggiata
  const punta = (a, b, cls) => {
    const an = Math.atan2(b[1] - a[1], b[0] - a[0]);
    const p1 = [b[0] - 11 * Math.cos(an - 0.42), b[1] - 11 * Math.sin(an - 0.42)];
    const p2 = [b[0] - 11 * Math.cos(an + 0.42), b[1] - 11 * Math.sin(an + 0.42)];
    return `<path class="${cls}" d="M${P_(b)}L${P_(p1)}L${P_(p2)}Z"/>`;
  };
  const freccia = (a, b, piena) => `<path class="${piena ? 'fg' : 'fq2'}"${piena ? '' : ' stroke-dasharray="5 5"'} d="M${P_(a)}L${P_(b)}"/>${punta(a, b, piena ? 'r1' : 'r2')}`;
  let s = '';
  // DNA -> RNA (piena) e RNA -> DNA (tratteggiata), affiancate
  s += freccia([262, 122], [144, 280], true) + freccia([112, 280], [230, 122], false);
  // RNA -> proteina (piena)
  s += freccia([196, 312], [404, 312], true);
  // DNA -> proteina (tratteggiata)
  s += freccia([346, 122], [462, 280], false);
  // DNA -> DNA: anello pieno sopra il riquadro
  s += `<path class="fg" d="M272 66C250 14 350 14 329 60"/>${punta([340, 34], [328, 64], 'r1')}`;
  // RNA -> RNA: anello tratteggiato sotto il riquadro
  s += `<path class="fq2" stroke-dasharray="5 5" d="M100 338C78 392 178 392 157 344"/>${punta([168, 370], [156, 340], 'r2')}`;
  s += box(D, 'DNA') + box(R, 'RNA') + box(Pr, 'proteina');
  s += `<text class="ta" x="372" y="34">replicazione</text>`;
  s += `<text class="ta" x="252" y="212">trascrizione</text>`;
  s += `<text class="ta" x="96" y="196" text-anchor="end">trascrizione</text><text class="ta" x="96" y="214" text-anchor="end">inversa</text>`;
  s += `<text class="ta" x="300" y="300" text-anchor="middle">traduzione</text>`;
  s += `<text class="ta" x="192" y="378">copia dell’RNA</text>`;
  s += `<text class="ts" x="472" y="362" text-anchor="middle">nessuna freccia in uscita</text>`;
  // legenda
  s += `<path class="fg" d="M424 150h34"/><text class="ts" x="466" y="154">passaggi generali</text>`;
  s += `<path class="fq2" stroke-dasharray="5 5" d="M424 172h34"/><text class="ts" x="466" y="176">passaggi speciali</text>`;
  fs.writeFileSync(path.join(OUT, '05-dogma.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" class="figura">\n${s}\n</svg>\n`);
}

// ---------- l'operone del lattosio, spento e acceso ----------
{
  const W = 620, H = 470;
  const geni = [['i', 52, 60], ['o', 196, 34], ['z', 238, 128], ['y', 374, 90], ['a', 472, 70]];
  const onda = (x0, x1, y) => { let d = `M${x0} ${y}`; for (let x = x0; x < x1; x += 16) d += `q4 -7 8 0t8 0`; return d; };
  function pannello(y0, acceso) {
    const yd = y0 + 74;
    let s = `<text class="tt" x="20" y="${y0 + 18}">${acceso ? 'Con il lattosio: acceso' : 'Senza lattosio: spento'}</text>`;
    s += `<path class="fg" d="M20 ${yd}H${W - 20}"/>`;
    for (const [n, x, w] of geni) {
      s += `<rect class="${n === 'o' ? 'rc' : 'zu'}" x="${x}" y="${yd - 15}" width="${w}" height="30" rx="${n === 'o' ? 3 : 6}"/>`;
      if (n === 'o') s += `<rect class="fg2" x="${x}" y="${yd - 15}" width="${w}" height="30" rx="3"/>`;
      s += `<text class="ta" x="${x + w / 2}" y="${yd + 5}" text-anchor="middle">${n}</text>`;
    }
    // il repressore nasce dal gene i
    s += `<path class="fa" d="M82 ${yd - 17}V${yd - 40}"/>`;
    if (!acceso) {
      s += `<path class="fa" d="M82 ${yd - 40}H190"/><path class="r2" d="M196 ${yd - 40}l-9 -4.5v9z"/>`;
      s += `<rect class="ra" x="190" y="${yd - 31}" width="46" height="18" rx="9"/>`;
      s += `<text class="ts" x="136" y="${yd - 48}" text-anchor="middle">repressore</text>`;
      s += `<text class="ts" x="213" y="${yd + 36}" text-anchor="middle">operatore</text><text class="ts" x="213" y="${yd + 51}" text-anchor="middle">occupato</text>`;
      s += `<text class="ta" x="390" y="${yd + 44}" text-anchor="middle">i tre geni non vengono copiati</text>`;
    } else {
      // repressore staccato, con due molecole di induttore
      s += `<rect class="ra" x="112" y="${yd - 62}" width="46" height="18" rx="9"/>`;
      s += `<circle class="rm" cx="124" cy="${yd - 68}" r="5"/><circle class="rm" cx="146" cy="${yd - 68}" r="5"/>`;
      s += `<path class="fa" d="M82 ${yd - 40}Q82 ${yd - 53} 110 ${yd - 53}"/>`;
      s += `<text class="ts" x="166" y="${yd - 62}">repressore con l’induttore:</text><text class="ts" x="166" y="${yd - 47}">non si lega più</text>`;
      s += `<text class="ts" x="213" y="${yd + 36}" text-anchor="middle">operatore</text><text class="ts" x="213" y="${yd + 51}" text-anchor="middle">libero</text>`;
      // RNA messaggero unico e tre proteine
      s += `<path class="fg sm" d="${onda(240, 544, yd + 34)}"/>`;
      s += `<text class="ts" x="552" y="${yd + 38}">mRNA</text>`;
      const prot = [[302, 'β-galattosidasi'], [419, 'permeasi'], [507, 'transacetilasi']];
      for (const [x, t] of prot) {
        s += `<path class="fa" d="M${x} ${yd + 42}V${yd + 62}"/><path class="r2" d="M${x} ${yd + 68}l-4.5 -9h9z"/>`;
        s += `<circle class="zu" cx="${x}" cy="${yd + 84}" r="13"/>`;
        s += `<text class="ts" x="${x}" y="${yd + 116}" text-anchor="middle">${t}</text>`;
      }
    }
    return s;
  }
  const s = pannello(0, false) + `<path class="fq" d="M20 176H${W - 20}"/>` + pannello(196, true);
  fs.writeFileSync(path.join(OUT, '05-operone.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H - 46}" class="figura">\n${s}\n</svg>\n`);
}

// ---------- l'RNA transfer a trifoglio ----------
{
  const W = 560, H = 590, cx = 280;
  let s = '';
  const pioli = (x0, y0, x1, y1, n, vert) => { let d = ''; for (let k = 0; k < n; k++) { const t = (k + 0.5) / n; d += vert ? `M${x0} ${f(y0 + (y1 - y0) * t)}H${x1}` : `M${f(x0 + (x1 - x0) * t)} ${y0}V${y1}`; } return `<path class="fa" d="${d}"/>`; };
  // gambo accettore (in alto), con l'estremità 3' che sporge
  s += pioli(266, 96, 294, 206, 7, true);
  // la catena: un solo tracciato, dall'estremità 5' alla 3'
  const d = [
    'M266 92V212',                                   // 5': gambo accettore, lato sinistro
    'Q266 232 246 232H176',                          // verso il braccio D
    'A32 32 0 1 0 176 262',                          // ansa D
    'H246Q266 262 266 282V376',                      // gambo dell'anticodone, lato sinistro
    'A38 38 0 1 0 294 376',                          // ansa dell'anticodone
    'V282Q294 262 314 262H384',                      // ansa variabile e braccio T
    'A32 32 0 1 0 384 232',                          // ansa T
    'H314Q294 232 294 212V58',                       // gambo accettore, lato destro, fino al 3'
  ].join('');
  s += `<path class="fg" d="${d}"/>`;
  s += pioli(182, 232, 244, 262, 4, false) + pioli(316, 232, 378, 262, 5, false) + pioli(266, 288, 294, 372, 5, true);
  // amminoacido
  s += `<circle class="ra" cx="294" cy="42" r="15"/><text class="ts" x="318" y="46">alanina</text>`;
  s += `<text class="ts" x="256" y="92" text-anchor="end">5′</text><text class="ts" x="304" y="76">3′</text>`;
  s += `<text class="ta" x="96" y="216" text-anchor="middle">ansa D</text><text class="ta" x="466" y="216" text-anchor="middle">ansa T</text>`;
  // anticodone e codone
  const ya = 449, ym = 512, xs = [254, 280, 306];
  const anti = ['I', 'G', 'C'], cod = ['C', 'C', 'G'];
  xs.forEach((x, k) => {
    s += `<circle class="pc" cx="${x}" cy="${ya - (k === 1 ? 0 : 9)}" r="11"/><text class="at${anti[k] === 'I' ? '' : ' ' + anti[k]}" x="${x}" y="${ya + 5 - (k === 1 ? 0 : 9)}" text-anchor="middle">${anti[k]}</text>`;
    s += `<path class="hb" d="M${x} ${ya + 14 - (k === 1 ? 0 : 9)}V${ym - 17}"/>`;
    s += `<text class="at ${cod[k]}" x="${x}" y="${ym}" text-anchor="middle">${cod[k]}</text>`;
  });
  s += `<path class="fg sm" d="M96 ${ym + 12}H464"/>`;
  let tac = '';
  for (let x = 124; x <= 436; x += 26) if (x < 240 || x > 320) tac += `M${x} ${ym + 12}v-10`;
  s += `<path class="fg2" d="${tac}"/>`;
  s += `<text class="ts" x="86" y="${ym + 16}" text-anchor="end">3′</text><text class="ts" x="474" y="${ym + 16}">5′</text>`;
  s += `<text class="ta" x="${cx}" y="${ym + 42}" text-anchor="middle">RNA messaggero: il codone GCC, letto da destra a sinistra</text>`;
  s += `<path class="fa" d="M344 ${ya - 6}H386"/><text class="ta" x="392" y="${ya - 1}">anticodone</text>`;
  fs.writeFileSync(path.join(OUT, '05-trna.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H - 20}" class="figura">\n${s}\n</svg>\n`);
}
console.log('figure della sala V scritte');
