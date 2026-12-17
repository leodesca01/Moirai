// Genera le figure della sala VIII: il gel sotto la luce ultravioletta (firma), il sito di EcoRI con le
// estremità coesive, il plasmide ricombinante, il metodo dei dideossinucleotidi, un ciclo di PCR.
// Le bande della firma sono frammenti veri di pBR322 (GenBank J01749.1), calcolati qui dai siti.
// Uso: node tools/figure/08.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../src/figure');
const f = (n) => Number(n.toFixed(1));
const apri = (w, h) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" class="figura">\n`;
const testo = (x, y, t, cls = '', anc = 'middle') => `<text${cls ? ` class="${cls}"` : ''} x="${f(x)}" y="${f(y)}" text-anchor="${anc}">${t}</text>`;
const salva = (nome, s) => { fs.writeFileSync(path.join(OUT, `${nome}.svg`), `${s}\n</svg>\n`); console.log(nome); };
const freccia = (x1, y1, x2, y2, cls = 'fg2') => {
  const a = Math.atan2(y2 - y1, x2 - x1), p = 7;
  const ala = (s) => `${f(x2 - p * Math.cos(a + s * 0.5))} ${f(y2 - p * Math.sin(a + s * 0.5))}`;
  return `<path class="${cls}" d="M${f(x1)} ${f(y1)}L${f(x2)} ${f(y2)}M${ala(1)}L${f(x2)} ${f(y2)}L${ala(-1)}"/>`;
};

// ---------- firma: un gel di agarosio con bromuro di etidio, sotto la luce ultravioletta ----------
{
  const L = 4361;
  const siti = { EcoRI: [4359, 1], HindIII: [29, 1], BamHI: [375, 1], SalI: [651, 1], PstI: [3607, 5], PvuII: [2064, 3], HincII: [[651, 3905], 3], AvaI: [1425, 1], NdeI: [2295, 2] };
  const tagli = (nomi) => [...new Set(nomi.flatMap((n) => { const [p, t] = siti[n]; return (Array.isArray(p) ? p : [p]).map((x) => (x - 1 + t) % L); }))].sort((a, b) => a - b);
  const fram = (c) => (c.length < 2 ? [L] : c.map((x, i) => (i + 1 < c.length ? c[i + 1] : c[0] + L) - x));
  const corsie = [
    { scala: [10000, 8000, 6000, 5000, 4000, 3000, 2000, 1500, 1000, 750, 500, 250] },
    { e: ['EcoRI'] }, { e: ['EcoRI', 'PstI'] }, { e: ['HincII'] }, { e: ['BamHI', 'PvuII'] }, { e: ['HindIII', 'AvaI', 'NdeI'] }, { e: ['SalI', 'PstI'] },
  ];
  const W = 520, x0 = 78, x1 = 470, y0 = 78, y1 = 460, lw = (x1 - x0) / corsie.length;
  const Y = (l) => y0 + 22 + ((Math.log10(12000) - Math.log10(l)) / (Math.log10(12000) - Math.log10(180))) * (y1 - y0 - 40);
  let s = apri(W, W);
  s += `<rect class="r3" x="${x0 - 22}" y="${y0 - 34}" width="${x1 - x0 + 44}" height="${y1 - y0 + 58}" rx="14"/>`;
  s += `<rect class="fg2" x="${x0 - 22}" y="${y0 - 34}" width="${x1 - x0 + 44}" height="${y1 - y0 + 58}" rx="14"/>`;
  const conta = [];
  corsie.forEach((c, i) => {
    const cx = x0 + i * lw + lw / 2;
    s += `<rect class="rc" x="${f(cx - lw * 0.36)}" y="${y0 - 14}" width="${f(lw * 0.72)}" height="8" rx="2"/><rect class="fa" x="${f(cx - lw * 0.36)}" y="${y0 - 14}" width="${f(lw * 0.72)}" height="8" rx="2"/>`;
    const fr = c.scala || fram(tagli(c.e));
    conta.push(c.scala ? 'scala' : `${c.e.join('+')}: ${fr.join(', ')}`);
    for (const l of fr) {
      const y = Y(l), op = c.scala ? 0.5 : Math.min(1, 0.35 + l / L);
      s += `<rect class="ra" x="${f(cx - lw * 0.34)}" y="${f(y - 5)}" width="${f(lw * 0.68)}" height="10" rx="4" opacity="${(op * 0.35).toFixed(2)}"/>`;
      s += `<rect class="ra" x="${f(cx - lw * 0.3)}" y="${f(y - 3)}" width="${f(lw * 0.6)}" height="6" rx="3" opacity="${op.toFixed(2)}"/>`;
    }
  });
  s += freccia(36, y0, 36, y1 - 10, 'fg2');
  s += testo(28, y0 - 6, '−', 'ts') + testo(28, y1 + 4, '+', 'ts');
  salva('08-firma', s);
  console.log('  ', conta.join(' | '));
}

// ---------- il sito di EcoRI e le estremità coesive ----------
{
  const W = 620, H = 250, b = 26;
  const sopra = 'TCGAATTCGA'.split(''), comp = { A: 'T', T: 'A', C: 'G', G: 'C' }, sotto = sopra.map((x) => comp[x]);
  let s = apri(W, H);
  const casella = (x, y, base) => `<rect class="${base}" x="${f(x)}" y="${f(y)}" width="${b - 2}" height="${b - 2}" rx="3" opacity="0.25"/>${testo(x + (b - 2) / 2, y + 17, base, 'at')}`;
  const filamento = (x, y, basi, da, a) => { let o = ''; for (let i = da; i < a; i++) o += casella(x + i * b, y, basi[i]); return o; };
  // a sinistra: la doppia elica intatta, con il taglio sfalsato
  const X0 = 24, YS = 70, YI = 70 + b + 4;
  s += filamento(X0, YS, sopra, 0, 10) + filamento(X0, YI, sotto, 0, 10);
  s += testo(X0 - 10, YS + 17, '5′', 'ts', 'end') + testo(X0 + 10 * b + 4, YS + 17, '3′', 'ts', 'start');
  s += testo(X0 - 10, YI + 17, '3′', 'ts', 'end') + testo(X0 + 10 * b + 4, YI + 17, '5′', 'ts', 'start');
  const xt = X0 + 3 * b - 1, xb = X0 + 7 * b - 1;
  s += `<path class="fg sa" d="M${f(xt)} ${YS - 10}V${YS + b + 1}H${f(xb)}V${YI + b + 10}"/>`;
  s += `<rect class="fq2" x="${X0 + 2 * b - 3}" y="${YS - 4}" width="${6 * b + 4}" height="${2 * b + 12}" rx="6"/>`;
  s += testo(X0 + 5 * b, YS - 18, 'il sito: GAATTC su entrambi i filamenti', 'ta');
  s += testo(X0 + 5 * b, YI + b + 32, 'EcoRI taglia tra G e A', 'ts');
  s += freccia(X0 + 10 * b + 30, YS + b, X0 + 10 * b + 64, YS + b);
  // a destra: i due frammenti separati
  const XL = 370, YD = 40, YD2 = 160;
  s += filamento(XL - 0 * b, YD, sopra, 0, 3) + filamento(XL, YD + b + 4, sotto, 0, 7);
  const sh = 600 - 10 * b;
  s += filamento(sh, YD2, sopra, 3, 10);
  s += filamento(sh, YD2 + b + 4, sotto, 7, 10);
  s += testo(XL + 5 * b, YD + 2 * b + 24, 'coda 3′-TTAA-5′', 'ts');
  s += testo(sh + 5 * b, YD2 - 10, 'coda 5′-AATT-3′', 'ts');
  s += testo(X0 + 5 * b, H - 34, 'le due code sono complementari:', 'ta') + testo(X0 + 5 * b, H - 14, 'si riappaiano con qualunque estremità di EcoRI', 'ta');
  salva('08-ecori', s);
}

// ---------- il plasmide ricombinante ----------
{
  const W = 640, H = 300, Y = 128;
  let s = apri(W, H);
  const arco = (cx, cy, r, a0, a1, cls) => {
    const p = (a) => [cx + r * Math.cos(a), cy + r * Math.sin(a)];
    const [x0, y0] = p(a0), [x1, y1] = p(a1);
    return `<path class="${cls}" d="M${f(x0)} ${f(y0)}A${r} ${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${f(x1)} ${f(y1)}"/>`;
  };
  const anello = (cx, cy, r, inserto) => {
    let o = `<circle class="el el-d" cx="${cx}" cy="${cy}" r="${r}"/>`;
    o += arco(cx, cy, r, 0.5, 2.0, 'el el-a');
    if (inserto) o += arco(cx, cy, r, -2.0, -1.1, 'el el-b');
    return o;
  };
  // 1. plasmide e DNA estraneo
  s += anello(80, Y, 44, false);
  s += `<path class="fg sa" d="M80 ${Y - 52}V${Y - 36}"/>` + testo(80, Y - 58, 'EcoRI', 'ts');
  s += testo(80, Y + 74, 'plasmide', 'tt') + testo(80, Y + 92, 'gene di resistenza', 'ta');
  s += `<path class="el el-b" d="M44 ${Y + 120}H116"/>` + `<path class="fg2" d="M40 ${Y + 114}v6h4M120 ${Y + 126}v-6h-4"/>`;
  s += testo(80, Y + 146, 'DNA estraneo, stesse code', 'ta');
  s += freccia(140, Y, 178, Y);
  // 2. il plasmide aperto accoglie il frammento
  s += arco(250, Y, 44, -1.1, 4.3, 'el el-d') + arco(250, Y, 44, 0.5, 2.0, 'el el-a');
  s += `<path class="el el-b" d="M232 ${Y - 66}L270 ${Y - 66}"/>`;
  s += `<path class="fq" d="M226 ${Y - 60}L229 ${Y - 44}M274 ${Y - 60}L271 ${Y - 44}"/>`;
  s += testo(250, Y + 74, 'taglio e ligasi', 'tt') + testo(250, Y + 92, 'le code si appaiano', 'ta');
  s += freccia(310, Y, 348, Y);
  // 3. plasmide ricombinante
  s += anello(420, Y, 44, true);
  s += testo(420, Y + 74, 'ricombinante', 'tt') + testo(420, Y + 92, 'una molecola nuova', 'ta');
  s += freccia(476, Y, 506, Y);
  // 4. nel batterio, molte copie
  s += `<rect class="zu" x="514" y="${Y - 34}" width="110" height="68" rx="34"/>`;
  for (const [dx, dy] of [[-28, -10], [0, 10], [26, -8], [-8, -16], [20, 14]]) s += `<circle class="fg2" cx="${569 + dx}" cy="${Y + dy}" r="7"/><path class="fg sk" d="M${569 + dx - 3} ${Y + dy - 6.3}a7 7 0 0 1 6 0"/>`;
  s += testo(569, Y + 74, 'nel batterio', 'tt') + testo(569, Y + 92, 'milioni di copie', 'ta');
  salva('08-plasmide', s);
}

// ---------- il metodo dei dideossinucleotidi ----------
{
  const W = 640, H = 340;
  const seq = 'GACTTAGC'.split('');
  const comp = { A: 'T', T: 'A', C: 'G', G: 'C' };
  let s = apri(W, H);
  // stampo e innesco
  const bx = 14, X0 = 120, Y0 = 46;
  s += testo(X0 - 8, Y0 + 4, 'stampo 3′', 'ts', 'end');
  seq.forEach((b, i) => { s += testo(X0 + 60 + i * bx * 1.4, Y0 + 4, comp[b], 'at'); });
  s += `<path class="fg2" d="M${X0} ${Y0 - 2}H${X0 + 58}"/>` + testo(X0 + 60 + 8 * bx * 1.4 + 6, Y0 + 4, '5′', 'ts', 'start');
  s += `<path class="el el-a" d="M${X0} ${Y0 + 16}H${X0 + 52}"/>` + testo(X0 - 8, Y0 + 20, 'innesco 5′', 'ts', 'end');
  s += freccia(X0 + 54, Y0 + 16, X0 + 78, Y0 + 16, 'fg sa');
  // quattro provette con le catene interrotte
  const basi = ['A', 'C', 'G', 'T'];
  basi.forEach((b, j) => {
    const x = 20 + j * 88, y = 96;
    s += testo(x + 40, y, `dd${b}`, `at ${b}`);
    const catene = seq.map((v, i) => [v, i]).filter(([v]) => v === b);
    catene.forEach(([v, i], k) => {
      const yy = y + 20 + k * 16;
      s += `<path class="fg2" d="M${x} ${yy}H${x + 10}"/><path class="fg" d="M${x + 10} ${yy}H${x + 14 + i * 9}"/><circle class="${b}" cx="${x + 18 + i * 9}" cy="${yy}" r="4"/>`;
    });
  });
  s += testo(204, 190, 'ogni catena finisce dove la polimerasi ha preso un dideossinucleotide', 'ta');
  // il gel
  const gx = 430, gy = 70, gw = 180, gh = 250, lw = gw / 4;
  s += `<rect class="r3" x="${gx}" y="${gy}" width="${gw}" height="${gh}" rx="8"/>`;
  basi.forEach((b, j) => { s += testo(gx + j * lw + lw / 2, gy - 10, b, `at ${b}`); });
  seq.forEach((b, i) => {
    const j = basi.indexOf(b), y = gy + gh - 22 - i * 26;
    s += `<rect class="r1" x="${gx + j * lw + 8}" y="${y - 3}" width="${lw - 16}" height="6" rx="2"/>`;
    s += testo(gx + gw + 14, y + 4, b, `at ${b}`, 'start');
  });
  s += freccia(gx + gw + 40, gy + gh - 16, gx + gw + 40, gy + 30, 'fg2');
  s += testo(gx - 12, gy + gh - 18, 'corte', 'ts', 'end') + testo(gx - 12, gy + 28, 'lunghe', 'ts', 'end');
  s += testo(214, 236, 'quattro provette, quattro corsie:', 'ta') + testo(214, 256, 'la sequenza si legge dal basso verso l’alto', 'ta');
  s += testo(214, 290, seq.join(' '), 'at');
  salva('08-dideossi', s);
}

// ---------- un ciclo di PCR ----------
{
  const W = 640, H = 340;
  let s = apri(W, H);
  const T = (t) => 150 - (t - 40) * 1.9; // temperatura → y
  const x0 = 70;
  // assi
  s += `<path class="fg2" d="M${x0} 40V${T(40)}H600"/>` + `<path class="fg2" d="M${x0 + 10} ${T(40) + 12}v6H${x0 + 226}v-6"/>` + testo(x0 + 118, T(40) + 34, 'un ciclo', 'tt');
  for (const t of [55, 72, 95]) s += `<path class="fq" d="M${x0} ${f(T(t))}H600"/>` + testo(x0 - 8, T(t) + 4, `${t} °C`, 'ts', 'end');
  // profilo: due cicli
  let d = `M${x0} ${f(T(45))}`;
  let x = x0 + 10;
  const tratti = [];
  for (let c = 0; c < 2; c++) {
    d += `L${x + 12} ${f(T(95))}H${x + 70}`; tratti.push([x + 41, 95, 'separazione']); x += 70;
    d += `L${x + 16} ${f(T(55))}H${x + 70}`; tratti.push([x + 51, 55, 'appaiamento']); x += 70;
    d += `L${x + 8} ${f(T(72))}H${x + 76}`; tratti.push([x + 42, 72, 'allungamento']); x += 76;
  }
  s += `<path class="fg sa" d="${d}"/>`;
  tratti.slice(0, 3).forEach(([tx, t, n]) => { s += testo(tx, T(t) - 10, n, 'ts'); });
  // il raddoppio
  const yb = 248;
  [1, 2, 4, 8].forEach((n, i) => {
    const cx = 120 + i * 140;
    for (let k = 0; k < n; k++) {
      const yy = yb + (k - (n - 1) / 2) * 7;
      s += `<path class="el el-a" d="M${cx - 26} ${f(yy)}H${cx + 26}" style="stroke-width:3"/>`;
    }
    s += testo(cx, yb + 62, `${n}`, 'tn');
    if (i < 3) s += freccia(cx + 40, yb, cx + 98, yb);
  });
  s += testo(330, H - 4, 'a ogni ciclo il tratto tra i due inneschi raddoppia, se l’efficienza è piena', 'ta');
  salva('08-pcr', s);
}
