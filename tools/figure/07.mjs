// Genera le figure della sala VII: la scheda perforata, il diagramma a punti della ferredossina, i tre domini,
// la crescita di GenBank 1982–1990 e la firma (un tabulato con un allineamento).
// Uso: node tools/figure/07.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const QUI = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(QUI, '../../src/figure');
globalThis.window = { Moire: {} };
await import(path.join(QUI, '../../src/js/lib/allinea.js'));
const A = window.Moire.allinea;

const f = (n) => Number(n.toFixed(1));
const apri = (w, h) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" class="figura">\n`;
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const testo = (x, y, t, cls = '', anc = 'middle') => `<text${cls ? ` class="${cls}"` : ''} x="${f(x)}" y="${f(y)}" text-anchor="${anc}">${t}</text>`;
const salva = (nome, s) => { fs.writeFileSync(path.join(OUT, `${nome}.svg`), `${s}\n</svg>\n`); console.log(nome); };

// Sequenze da UniProtKB (controllate su rest.uniprot.org, dicembre 2026)
const UOMO = 'MGDVEKGKKIFIMKCSQCHTVEKGGKHKTGPNLHGLFGRKTGQAPGYSYTAANKNKGIIWGEDTLMEYLENPKKYIPGTKMIFVGIKKKEERADLIAYLKKATNE'; // P99999
const LIEVITO = 'MTEFKAGSAKKGATLFKTRCLQCHTVEKGGPHKVGPNLHGIFGRHSGQAEGYSYTDANIKKNVLWDENNMSEYLTNPKKYIPGTKMAFGGLKKEKDRNDLITYLKKACE'; // P00044
const FERREDOSSINA = 'MAYKIADSCVSCGACASECPVNAISQGDSIFVIDADTCIDCGNCANVCPVGAPVQE'; // P00195, Clostridium pasteurianum

// ---------- la scheda perforata: le prime 80 lettere del citocromo c umano maturo ----------
{
  const seq = UOMO.slice(1, 81); // senza la metionina iniziale
  // codice Hollerith dei perforatori IBM: A–I = 12 + 1…9, J–R = 11 + 1…9, S–Z = 0 + 2…9
  const fori = (c) => {
    const k = c.charCodeAt(0) - 65;
    if (k < 9) return ['12', String(k + 1)];
    if (k < 18) return ['11', String(k - 8)];
    return ['0', String(k - 16)];
  };
  const RIGHE = ['12', '11', '0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];
  const W = 640, x0 = 30, passo = 7.4, yT = 22, y0 = 40, dy = 18.5, H = y0 + dy * 12 + 8;
  let s = apri(W, H);
  // il cartoncino con l'angolo tagliato
  s += `<path class="zu" d="M${x0 - 18} 14L${x0 + 2} 2H${W - 6}V${H - 2}H${x0 - 18}Z"/>`;
  for (let r = 0; r < 12; r++) s += testo(x0 - 6, y0 + dy * r + 4, RIGHE[r], 'ah', 'end');
  for (let c = 0; c < 80; c++) {
    const x = x0 + 4 + passo * c;
    s += testo(x, yT, seq[c], 'ah');
    for (const r of fori(seq[c])) {
      const y = y0 + dy * RIGHE.indexOf(r);
      s += `<rect class="r1" x="${f(x - 1.9)}" y="${f(y - 5.5)}" width="3.8" height="9" rx="0.6"/>`;
    }
  }
  salva('07-scheda', s);
  console.log('  sequenza sulla scheda:', seq);
}

// ---------- il diagramma a punti della ferredossina contro sé stessa ----------
{
  const q = FERREDOSSINA, n = q.length;
  // la diagonale secondaria più ricca di coincidenze
  let migliore = { k: 0, c: 0 };
  for (let k = 5; k < n - 10; k++) {
    let c = 0;
    for (let i = 0; i + k < n; i++) if (q[i] === q[i + k]) c++;
    if (c > migliore.c) migliore = { k, c };
  }
  const C = 9.5, L = 40, T = 40, W = L + C * n + 20, H = T + C * n + 20;
  let s = apri(W, H);
  s += `<rect class="fq2" x="${L}" y="${T}" width="${f(C * n)}" height="${f(C * n)}"/>`;
  for (let i = 0; i < n; i++) {
    s += testo(L + C * i + C / 2, T - 8, q[i], 'ah');
    s += testo(L - 6, T + C * i + C / 2 + 3.5, q[i], 'ah', 'end');
  }
  // la diagonale spostata, evidenziata sotto i punti
  const k = migliore.k;
  s += `<path class="fg sa" stroke-width="7" stroke-linecap="round" opacity=".25" d="M${f(L + C * (k + 0.5))} ${f(T + C * 0.5)}L${f(L + C * (n - 0.5))} ${f(T + C * (n - k - 0.5))}M${f(L + C * 0.5)} ${f(T + C * (k + 0.5))}L${f(L + C * (n - k - 0.5))} ${f(T + C * (n - 0.5))}"/>`;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    if (q[i] !== q[j]) continue;
    s += `<circle class="${i === j ? 'r2' : 'r1'}" cx="${f(L + C * j + C / 2)}" cy="${f(T + C * i + C / 2)}" r="2.8"/>`;
  }
  salva('07-punti', s);
  console.log('  diagonale secondaria più ricca: spostamento', k, 'coincidenze', migliore.c);
}

// ---------- i tre domini, in schema ----------
{
  const W = 420, H = 408;
  const dom = [
    { nome: 'Bacteria', foglie: ['cianobatteri', 'proteobatteri', 'batteri Gram-positivi', '<tspan font-style="italic">Thermotoga</tspan>'] },
    { nome: 'Archaea', foglie: ['metanogeni', 'alofili estremi', '<tspan font-style="italic">Sulfolobus</tspan>'] },
    { nome: 'Eucarya', foglie: ['animali', 'piante', 'funghi', 'ciliati'] },
  ];
  let s = apri(W, H);
  const xR = 24, xA = 110, xD = 190, xF = 262, dy = 26;
  let y = 46;
  const centri = [];
  for (const d of dom) {
    const ys = d.foglie.map((_, i) => y + i * dy);
    const yc = (ys[0] + ys[ys.length - 1]) / 2;
    centri.push(yc);
    s += testo(xF + 8, ys[0] - 22, d.nome, 'tt', 'start');
    for (let i = 0; i < ys.length; i++) {
      s += `<path class="fg" d="M${xD} ${yc}L${xF} ${ys[i]}"/>`;
      s += testo(xF + 8, ys[i] + 4.5, d.foglie[i], '', 'start');
    }
    y = ys[ys.length - 1] + 2.2 * dy + 6;
  }
  // radice tra i batteri e gli altri due domini
  const yAE = (centri[1] + centri[2]) / 2, yR = (centri[0] + yAE) / 2;
  s += `<path class="fg" d="M${xR} ${f(yR)}H${xR + 26}M${xR + 26} ${f(centri[0])}V${f(yAE)}M${xR + 26} ${f(centri[0])}H${xD}M${xR + 26} ${f(yAE)}H${xA}M${xA} ${f(centri[1])}V${f(centri[2])}M${xA} ${f(centri[1])}H${xD}M${xA} ${f(centri[2])}H${xD}"/>`;
  s += `<circle class="r1" cx="${xR}" cy="${f(yR)}" r="4"/>` + testo(xR - 2, yR + 20, 'radice', 'ts', 'start');
  salva('07-domini', s);
}

// ---------- GenBank 1982–1990: basi per versione (note di distribuzione, tabella «Growth of GenBank») ----------
{
  const MESI = { Jan: 1, Feb: 2, Mar: 3, Apr: 4, May: 5, Jun: 6, Jul: 7, Aug: 8, Sep: 9, Oct: 10, Nov: 11, Dec: 12 };
  const T = `3 Dec 1982 680338 606
14 Nov 1983 2274029 2427
20 May 1984 3002088 3665
24 Sep 1984 3323270 4135
25 Oct 1984 3368765 4175
26 Nov 1984 3689752 4393
32 May 1985 4211931 4954
36 Sep 1985 5204420 5700
40 Feb 1986 5925429 6642
42 May 1986 6765476 7416
44 Aug 1986 8442357 8823
46 Nov 1986 9615371 9978
48 Feb 1987 10961380 10913
50 May 1987 13048473 12534
52 Aug 1987 14855145 14020
53 Sep 1987 15514776 14584
54 Dec 1987 16752872 15465
55 Mar 1988 19156002 17047
56 Jun 1988 20795279 18226
57 Sep 1988 22019698 19044
57.1 Oct 1988 23800000 20579
58 Dec 1988 24690876 21248
59 Mar 1989 26382491 22479
60 Jun 1989 31808784 26317
61 Sep 1989 34762585 28791
62 Dec 1989 37183950 31229
63 Mar 1990 40127752 33377
64 Jun 1990 42495893 35100
65 Sep 1990 49179285 39533
66 Dec 1990 51306092 41057`;
  const dati = T.split('\n').map((r) => { const [, m, a, b, n] = r.split(' '); return { t: +a + (MESI[m] - 0.5) / 12, basi: +b, voci: +n }; });
  const W = 920, H = 380, ml = 92, mr = 40, mt = 24, mb = 46;
  const X = (t) => ml + ((t - 1982.5) / (1991.2 - 1982.5)) * (W - ml - mr);
  const lg = Math.log10, Y = (v) => mt + ((lg(1e8) - lg(v)) / (lg(1e8) - lg(3e5))) * (H - mt - mb);
  let s = apri(W, H);
  for (const [v, t] of [[1e6, '1 milione'], [1e7, '10 milioni'], [1e8, '100 milioni']]) {
    s += `<path class="fq" d="M${ml} ${f(Y(v))}H${W - mr}"/>` + testo(ml - 8, Y(v) + 4, t, 'ts', 'end');
  }
  for (const v of [2e6, 5e6, 2e7, 5e7]) s += `<path class="fa" d="M${ml - 4} ${f(Y(v))}H${ml}"/>`;
  s += `<path class="fg2" d="M${ml} ${mt}V${H - mb}H${W - mr}"/>`;
  for (let a = 1983; a <= 1991; a++) s += `<path class="fg2" d="M${f(X(a))} ${H - mb}v5"/>` + testo(X(a), H - mb + 20, String(a), 'ts');
  s += testo(ml - 8, mt - 8, 'basi in GenBank (scala logaritmica)', 'ts', 'start');
  s += `<path class="fg sa" d="${dati.map((d, i) => `${i ? 'L' : 'M'}${f(X(d.t))} ${f(Y(d.basi))}`).join('')}"/>`;
  for (const d of dati) s += `<circle class="ra" cx="${f(X(d.t))}" cy="${f(Y(d.basi))}" r="4"/>`;
  const p = dati[0], u = dati[dati.length - 1];
  s += testo(X(p.t) + 10, Y(p.basi) + 22, 'dicembre 1982: 680.338 basi, 606 sequenze', 'ta', 'start');
  s += testo(X(u.t) - 10, Y(u.basi) - 14, 'dicembre 1990: 51.306.092 basi, 41.057 sequenze', 'ta', 'end');
  const mesi = (u.t - p.t) * 12 / Math.log2(u.basi / p.basi);
  s += testo(X(1983) - 20, Y(5e7), `un raddoppio ogni ${Math.round(mesi)} mesi circa`, 'ts', 'start');
  salva('07-genbank', s);
  console.log('  tempo di raddoppio (mesi):', mesi.toFixed(1));
}

// ---------- la firma: un tabulato a modulo continuo con un allineamento ----------
{
  const W = 520, H = 520;
  const al = A.percorso(A.matrice(UOMO, LIEVITO, { uguale: 2, diverso: -1, gap: -3 }));
  let s = apri(W, H);
  s += `<rect class="rc" x="6" y="6" width="${W - 12}" height="${H - 12}"/>`;
  // bande del modulo continuo, tre righe ciascuna
  const r0 = 112, dr = 19;
  for (let b = -2; b * 3 * dr + r0 - 14 < H - 30; b += 2) if (r0 - 14 + b * 3 * dr > 0) s += `<rect class="rk" opacity=".13" x="40" y="${r0 - 14 + b * 3 * dr}" width="${W - 80}" height="${3 * dr}"/>`;
  // fori di trascinamento sui due bordi
  for (let y = 22; y < H - 10; y += 25) s += `<circle class="fa" cx="22" cy="${y}" r="5"/><circle class="fa" cx="${W - 22}" cy="${y}" r="5"/>`;
  s += `<path class="fq2" d="M40 6V${H - 6}M${W - 40} 6V${H - 6}"/>`;
  const riga = (k, t) => testo(52, r0 + k * dr, esc(t).replace(/ /g, '\u00a0'), 'at', 'start'); // spazi non separabili: in SVG gli spazi ripetuti si fondono
  s += riga(-1, 'CITOCROMO C   UOMO / LIEVITO DI BIRRA');
  const B = 40;
  let k = 1, iA = 1, iB = 1;
  for (let p = 0; p < al.r1.length; p += B) {
    const a = al.r1.slice(p, p + B), m = al.mezzo.slice(p, p + B), b = al.r2.slice(p, p + B);
    s += riga(k++, `UOMO ${String(iA).padStart(3)} ${a}`);
    s += riga(k++, `         ${m}`);
    s += riga(k++, `LIEV ${String(iB).padStart(3)} ${b}`);
    iA += a.replace(/-/g, '').length; iB += b.replace(/-/g, '').length;
    k++;
  }
  s += riga(k + 1, `UGUALI ${al.uguali}  DIVERSI ${al.diversi}  LACUNE ${al.gap}`);
  salva('07-firma', s);
  console.log('  allineamento della firma:', al.uguali, 'uguali,', al.diversi, 'diversi,', al.gap, 'lacune');
}
