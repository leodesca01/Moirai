// Genera le figure della sala IX: il tracciato a quattro colori (firma), le due strategie di sequenziamento,
// le stime del numero di geni umani nel tempo.
// Uso: node tools/figure/09.mjs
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
  const a = Math.atan2(y2 - y1, x2 - x1), p = 6;
  const ala = (s) => `${f(x2 - p * Math.cos(a + s * 0.5))} ${f(y2 - p * Math.sin(a + s * 0.5))}`;
  return `<path class="${cls}" d="M${f(x1)} ${f(y1)}L${f(x2)} ${f(y2)}M${ala(1)}L${f(x2)} ${f(y2)}L${ala(-1)}"/>`;
};

// ---------- firma: tre righe di un cromatogramma, che si degradano andando avanti ----------
{
  const W = 520, BASI = 'ACGT';
  const r = rng(2001);
  let s = apri(W, W);
  const righe = [{ y: 150, w: 0.2, rum: 0.04 }, { y: 310, w: 0.27, rum: 0.12 }, { y: 470, w: 0.36, rum: 0.25 }];
  const nb = 15, x0 = 24, x1 = W - 24, alt = 104;
  for (const riga of righe) {
    const seq = Array.from({ length: nb }, () => BASI[(r() * 4) | 0]);
    const pos = [], amp = [], sp = [];
    let x = 0.5;
    for (let i = 0; i < nb; i++) { x += 1 + 0.06 * gauss(r); pos.push(x); amp.push(0.6 + 0.4 * r()); sp.push({ c: (BASI.indexOf(seq[i]) + 1 + ((r() * 3) | 0)) % 4, a: riga.rum * -Math.log(1 - r()) }); }
    const t0 = 0.5, t1 = pos[nb - 1] + 1;
    const X = (t) => x0 + ((t - t0) / (t1 - t0)) * (x1 - x0);
    const val = (c, t) => {
      let v = 0;
      for (let i = 0; i < nb; i++) {
        const g = Math.exp(-((t - pos[i]) ** 2) / (2 * riga.w * riga.w));
        if (BASI[c] === seq[i]) v += amp[i] * g;
        if (sp[i].c === c) v += sp[i].a * g;
      }
      return v;
    };
    for (let c = 0; c < 4; c++) {
      let d = '';
      for (let k = 0; k <= 300; k++) {
        const t = t0 + ((t1 - t0) * k) / 300;
        d += `${k ? 'L' : 'M'}${f(X(t))} ${f(riga.y - val(c, t) * alt)}`;
      }
      s += `<path class="pi ${BASI[c]}" d="${d}"/>`;
    }
    s += `<path class="fa" d="M${x0} ${riga.y + 0.5}H${x1}"/>`;
    pos.forEach((t, i) => { s += `<text class="at ${seq[i]}" x="${f(X(t))}" y="${riga.y - alt - 14}" text-anchor="middle">${seq[i]}</text>`; });
  }
  salva('09-firma', s);
}

// ---------- le due strategie: shotgun gerarchico e shotgun dell'intero genoma ----------
{
  const W = 920, H = 430, r = rng(1997);
  let s = apri(W, H);
  const colonne = [
    { x: 30, titolo: 'Shotgun gerarchico', sotto: 'il consorzio pubblico' },
    { x: 490, titolo: 'Shotgun dell’intero genoma', sotto: 'Celera' },
  ];
  const lw = 400;
  for (const c of colonne) {
    s += testo(c.x, 26, c.titolo, 'tt', 'start') + testo(c.x, 46, c.sotto, 'ta', 'start');
    s += `<path class="fg" d="M${c.x} 78H${c.x + lw}"/>` + testo(c.x + lw, 70, 'genoma', 'ts', 'end');
  }
  s += `<path class="fq2" d="M460 20V410"/>`;
  // a sinistra: BAC sulla mappa, uno aperto, i BAC montati
  {
    const x = 30;
    for (let k = 0; k < 9; k++) s += `<path class="fq2" d="M${f(x + 20 + k * 45)} 73V83"/>`; // marcatori STS
    s += testo(x, 100, '1. grandi cloni BAC ordinati sulla mappa', 'ts', 'start');
    for (let k = 0; k < 7; k++) {
      const a = x + k * 56, y = 114 + (k % 2) * 12;
      s += `<rect class="${k === 3 ? 'ra' : 'r3'}" x="${a}" y="${y}" width="76" height="8" rx="2"/>`;
    }
    const bx = x + 3 * 56;
    s += `<path class="fq" d="M${bx} 134L${x + 40} 168M${bx + 76} 134L${x + 360} 168"/>`;
    s += testo(x, 160, '2. ogni BAC spezzato e letto', 'ts', 'start');
    for (let i = 0; i < 26; i++) {
      const a = x + 40 + r() * 290, y = 176 + (i % 6) * 8;
      s += `<path class="fg2 sa" d="M${f(a)} ${y}h30"/>`;
    }
    s += testo(x, 246, '3. ogni BAC montato da solo', 'ts', 'start');
    s += `<rect class="ra" x="${x + 40}" y="256" width="320" height="9" rx="2"/>`;
    s += freccia(x + 200, 272, x + 200, 296);
    s += testo(x, 316, '4. i BAC montati uniti seguendo la mappa', 'ts', 'start');
    for (let k = 0; k < 7; k++) s += `<rect class="${k === 3 ? 'ra' : 'r2'}" x="${x + k * 56 + (k ? 10 : 0)}" y="328" width="${k ? 56 : 66}" height="9"/>`;
    s += `<path class="fg" d="M${x} 352H${x + lw}"/>`;
    s += testo(x, 384, 'Un solo DNA per BAC: le ripetizioni', 'ta', 'start') + testo(x, 402, 'si risolvono dentro pezzi di 150–200 mila basi.', 'ta', 'start');
  }
  // a destra: frammenti di tre lunghezze letti ai due capi, contig, impalcature
  {
    const x = 490;
    s += testo(x, 100, '1. tutto il genoma spezzato in frammenti', 'ts', 'start') + testo(x, 116, 'di 2, 10 e 50 mila basi, letti ai due capi', 'ts', 'start');
    const lung = [18, 60, 150];
    for (let i = 0; i < 30; i++) {
      const L = lung[i % 3], a = x + r() * (lw - L), y = 130 + (i % 10) * 8;
      s += `<path class="fq2" d="M${f(a)} ${y}h${L}"/><path class="fg sa" d="M${f(a)} ${y}h7M${f(a + L - 7)} ${y}h7"/>`;
    }
    s += testo(x, 228, '2. le letture montate in contig', 'ts', 'start');
    const contig = [[0, 70], [84, 64], [160, 90], [262, 58], [334, 66]];
    for (const [a, w] of contig) s += `<rect class="rk" x="${x + a}" y="240" width="${w}" height="9" rx="2"/>`;
    s += testo(x, 280, '3. le coppie di letture mettono i contig', 'ts', 'start') + testo(x, 296, 'in fila e nel verso giusto: impalcature', 'ts', 'start');
    for (const [a, w] of contig) s += `<rect class="rk" x="${x + a}" y="328" width="${w}" height="9" rx="2"/>`;
    for (let k = 0; k < contig.length - 1; k++) {
      const a = x + contig[k][0] + contig[k][1] - 22, b = x + contig[k + 1][0] + 18;
      s += `<path class="fg2 sa" d="M${a} 326Q${(a + b) / 2} 304 ${b} 326"/>`;
    }
    s += `<path class="fg" d="M${x} 352H${x + lw}"/>`;
    s += testo(x, 384, 'Niente mappa, ma tutto il peso', 'ta', 'start') + testo(x, 402, 'sull’assemblatore e sulle coppie.', 'ta', 'start');
  }
  salva('09-strategie', s);
}

// ---------- le stime del numero di geni umani che codificano proteine ----------
{
  const W = 620, H = 380, ml = 64, mr = 16, mt = 20, mb = 46;
  const X = (a) => ml + ((a - 1989) / (2025 - 1989)) * (W - ml - mr);
  const Y = (g) => H - mb - (g / 140000) * (H - mt - mb);
  let s = apri(W, H);
  for (const g of [0, 20000, 40000, 60000, 80000, 100000, 120000, 140000]) {
    s += `<path class="fq" d="M${ml} ${f(Y(g))}H${W - mr}"/>` + testo(ml - 8, Y(g) + 4, g.toLocaleString('it-IT'), 'ts', 'end');
  }
  for (const a of [1990, 1995, 2000, 2005, 2010, 2015, 2020, 2025]) s += `<path class="fa" d="M${f(X(a))} ${H - mb}v5"/>` + testo(X(a), H - mb + 20, String(a), 'ts');
  s += `<path class="fg" d="M${ml} ${H - mb}H${W - mr}"/>`;
  s += testo(ml - 54, mt - 4, 'geni', 'ts', 'start');
  // intervalli (barre verticali) e valori singoli (punti); «su» e «giù» per «oltre» e «meno di»
  const voci = [
    { a: 1992.3, v: 100000, su: true, et: 'oltre 100.000 (1992)', d: 'start' },
    { a: 2000.2, v: 120000, et: '120.000', d: 'end' },
    { a: 2000.45, v: 35000, et: '', d: 'end' },
    { a: 2000.7, da: 28000, a2: 34000, et: '', d: 'end' },
    { a: 2001.1, da: 30000, a2: 40000, et: '30–40.000 (2001)', d: 'start', dx: 10, dy: -8 },
    { a: 2001.45, da: 26588, a2: 38588, et: '', d: 'start' },
    { a: 2003.3, v: 24847, et: '', d: 'start' },
    { a: 2004.8, da: 20000, a2: 25000, et: '20–25.000 (2004)', d: 'start', dx: 10, dy: 22 },
    { a: 2023.5, v: 20000, giu: true, et: 'meno di 20.000 (2023)', d: 'end', dx: -10, dy: -12 },
  ];
  for (const e of voci) {
    const x = X(e.a);
    if (e.v != null) {
      s += `<circle class="ra" cx="${f(x)}" cy="${f(Y(e.v))}" r="5"/>`;
      if (e.su) s += freccia(x, Y(e.v) - 8, x, Y(e.v) - 30, 'fg');
      if (e.giu) s += freccia(x, Y(e.v) + 8, x, Y(e.v) + 30, 'fg');
      if (e.et) s += testo(x + (e.dx ?? (e.d === 'start' ? 10 : -10)), Y(e.v) + (e.dy ?? 4), e.et, 'ts', e.d);
    } else {
      s += `<rect class="rk" x="${f(x - 3.5)}" y="${f(Y(e.a2))}" width="7" height="${f(Y(e.da) - Y(e.a2))}" rx="2"/>`;
      if (e.et) s += testo(x + (e.dx ?? 10), Y((e.da + e.a2) / 2) + (e.dy ?? 4), e.et, 'ts', e.d);
    }
  }
  // giugno 2000: tre stime nello stesso fascicolo
  s += `<path class="fa" d="M${f(X(2000.45))} ${f(Y(36000))}L${f(X(1996.2))} ${f(Y(56000))}"/>`;
  s += testo(X(1996), Y(56000) - 18, 'giugno 2000, tre stime:', 'ts', 'end') + testo(X(1996), Y(56000) - 3, '35.000 e 28–34.000', 'ts', 'end');
  s += `<path class="fa" d="M${f(X(2003.3))} ${f(Y(24847))}L${f(X(2008))} ${f(Y(50000))}"/>`;
  s += testo(X(2008) + 4, Y(50000) - 6, 'conteggio Ensembl del 2003:', 'ts', 'start') + testo(X(2008) + 4, Y(50000) + 9, '24.847 (GeneSweep)', 'ts', 'start');
  salva('09-geni', s);
}
