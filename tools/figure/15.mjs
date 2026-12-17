// Genera le figure della sala XV: i quattro livelli di struttura, la crescita del PDB per metodo, il paesaggio a imbuto,
// lo schema di AlphaFold 2 e la firma della sala.
// Dati del PDB: voci sperimentali oggi presenti nell'archivio, per anno di primo rilascio e per metodo, ricavate con la
// Search API di RCSB (ricerca a faccette su exptl.method e rcsb_accession_info.initial_release_date), il 17 dicembre 2026.
// Firma: atomi Cα e pLDDT del modello AlphaFold dell'istone H3.1 umano (AlphaFold DB, AF-P68431-F1, versione 6).
// Uso: node tools/figure/15.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../src/figure');
const f = (n) => Number(n.toFixed(1));
const scrivi = (nome, svg) => { fs.writeFileSync(path.join(OUT, nome), svg.replace(/\n\s*\n/g, '\n')); console.log(nome, svg.length); };
const mille = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');

// ---------- crescita del PDB per metodo, 1976–2025 ----------
{
  // [anno, raggi X, NMR (soluzione e stato solido), crio-microscopia elettronica]
  const D = [[1976,13,0,0],[1977,23,0,0],[1978,6,0,0],[1979,11,0,0],[1980,7,0,0],[1981,16,0,0],[1982,32,0,0],[1983,36,0,0],[1984,22,0,0],[1985,20,0,0],[1986,17,1,0],[1987,25,0,0],[1988,52,0,0],[1989,71,2,0],[1990,135,7,0],[1991,162,23,0],[1992,181,11,0],[1993,622,74,0],[1994,1057,222,0],[1995,748,190,0],[1996,980,188,0],[1997,1233,329,1],[1998,1721,331,0],[1999,1960,390,1],[2000,2231,371,11],[2001,2375,413,9],[2002,2525,441,24],[2003,3582,531,29],[2004,4394,729,12],[2005,4426,874,23],[2006,5506,861,26],[2007,6141,965,19],[2008,6197,653,41],[2009,6662,568,40],[2010,7163,518,53],[2011,7341,524,53],[2012,8143,536,65],[2013,8709,506,118],[2014,8808,550,186],[2015,8589,433,213],[2016,9931,453,406],[2017,10075,412,549],[2018,9870,399,844],[2019,9632,385,1421],[2020,11204,386,2361],[2021,9249,364,2947],[2022,9833,307,4058],[2023,9594,274,4561],[2024,9196,290,5779],[2025,10081,236,7197]];
  const W = 920, H = 400, ml = 70, mr = 20, mt = 56, mb = 44;
  const bw = (W - ml - mr) / D.length, YMAX = 18000;
  const Y = (v) => H - mb - (v / YMAX) * (H - mt - mb);
  let s = '';
  for (const v of [0, 5000, 10000, 15000]) s += `<path class="fq" d="M${ml} ${f(Y(v))}H${W - mr}"/><text class="ts" x="${ml - 8}" y="${f(Y(v) + 4)}" text-anchor="end">${mille(v)}</text>`;
  D.forEach(([a, x, n, e], i) => {
    const x0 = ml + i * bw + 1.5, w = bw - 3;
    s += `<rect class="r2" x="${f(x0)}" y="${f(Y(x))}" width="${f(w)}" height="${f(Y(0) - Y(x))}"/>`;
    if (n) s += `<rect class="rs" x="${f(x0)}" y="${f(Y(x + n))}" width="${f(w)}" height="${f(Y(x) - Y(x + n))}"/>`;
    if (e) s += `<rect class="rk" x="${f(x0)}" y="${f(Y(x + n + e))}" width="${f(w)}" height="${f(Y(x + n) - Y(x + n + e))}"/>`;
    if (a % 10 === 0 || a === 2025) s += `<path class="fg2" d="M${f(x0 + w / 2)} ${H - mb}v5"/><text class="ts" x="${f(x0 + w / 2)}" y="${H - mb + 20}" text-anchor="middle">${a}</text>`;
  });
  s += `<path class="fg" d="M${ml} ${H - mb}H${W - mr}"/>`;
  s += `<text class="ts" x="${ml - 8}" y="${f(Y(YMAX) - 4)}" text-anchor="end">strutture</text>`;
  const leg = [['r2', 'cristallografia ai raggi X'], ['rs', 'risonanza magnetica nucleare'], ['rk', 'crio-microscopia elettronica']];
  leg.forEach(([c, t], i) => { const x = ml + 20 + i * 250; s += `<rect class="${c}" x="${x}" y="8" width="14" height="14"/><text class="ts" x="${x + 22}" y="20">${t}</text>`; });
  // annotazione 2025
  const u = D[D.length - 1], xu = ml + (D.length - 1) * bw + bw / 2;
  const ya = Y(16600);
  s += `<path class="fa" d="M${f(xu - 10)} ${f(ya)}H${f(xu - 40)}"/><text class="ta" x="${f(xu - 46)}" y="${f(ya + 4)}" text-anchor="end">2025: ${mille(u[3])} da crio-microscopia</text>`;
  scrivi('15-pdb.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" class="figura">\n${s}\n</svg>\n`);
}

// ---------- il paesaggio a imbuto ----------
{
  const W = 420, H = 420, cx = 215, top = 70, bot = 360, half = 165;
  // sezione: profondità come |x|^1.5, rugosità che cresce verso l'alto
  const E = (x) => Math.abs(x) ** 1.5 + 0.07 * Math.abs(x) * Math.sin(29 * x + 1) + 0.035 * Math.sin(53 * x) * Math.abs(x);
  const X = (x) => cx + x * half, Y = (e) => bot - e * (bot - top);
  let d = '';
  for (let k = 0; k <= 240; k++) { const x = -1 + (2 * k) / 240; d += `${k ? 'L' : 'M'}${f(X(x))} ${f(Y(E(x)))}`; }
  let s = `<path class="r3" d="${d}L${X(1)} ${Y(0) + 30}L${X(-1)} ${Y(0) + 30}Z" opacity="0.5"/><path class="fg" d="${d}"/>`;
  // tre percorsi che scendono
  const percorso = (xs, alto = 12) => { let p = ''; const P = xs.map((x) => [X(x), Y(E(x)) - alto]); P.forEach(([a, b], i) => { p += `${i ? 'L' : 'M'}${f(a)} ${f(b)}`; }); const [a1, b1] = P[P.length - 2], [a2, b2] = P[P.length - 1], an = Math.atan2(b2 - b1, a2 - a1), c = Math.cos(an), sn = Math.sin(an); p += `M${f(a2 - 8 * c + 4 * sn)} ${f(b2 - 8 * sn - 4 * c)}L${f(a2)} ${f(b2)}L${f(a2 - 8 * c - 4 * sn)} ${f(b2 - 8 * sn + 4 * c)}`; return p; };
  s += `<path class="fg2 sa" d="${percorso([-0.95, -0.8, -0.62, -0.45, -0.3, -0.16, -0.05])}" style="stroke-dasharray:5 4"/>`;
  s += `<path class="fg2 sa" d="${percorso([0.97, 0.85, 0.7, 0.56, 0.4, 0.22, 0.07])}" style="stroke-dasharray:5 4"/>`;
  // una trappola: il minimo locale più profondo tra 0,35 e 0,6
  let xt = 0.35, et = 9;
  for (let x = 0.35; x <= 0.6; x += 0.002) if (E(x) - Math.abs(x) ** 1.5 < et) { et = E(x) - Math.abs(x) ** 1.5; xt = x; }
  et = E(xt);
  s += `<path class="fg2 sa" d="${percorso([0.9, 0.8, 0.7, xt + 0.03], 22)}" style="stroke-dasharray:5 4"/>`;
  s += `<circle class="r1" cx="${f(X(xt))}" cy="${f(Y(et) - 6)}" r="4"/><path class="fa" d="M${f(X(xt) + 6)} ${f(Y(et) - 8)}L${f(X(xt) + 40)} ${f(Y(et) - 40)}"/><text class="ta" x="${f(X(xt) + 44)}" y="${f(Y(et) - 44)}">trappola</text>`;
  s += `<circle class="ra" cx="${cx}" cy="${f(Y(E(0)) - 6)}" r="6"/><text class="ts" x="${cx}" y="${f(Y(0) + 24)}" text-anchor="middle">forma nativa</text>`;
  s += `<text class="ts" x="${cx}" y="${top - 30}" text-anchor="middle">catena srotolata: molte conformazioni</text>`;
  // assi
  s += `<path class="fg2" d="M22 ${bot}V${top - 10}"/><path class="fg2" d="M17 ${top - 2}L22 ${top - 12}L27 ${top - 2}"/><text class="ts" x="14" y="${(top + bot) / 2}" text-anchor="middle" transform="rotate(-90 14 ${(top + bot) / 2})">energia libera</text>`;
  s += `<path class="fq2" d="M${X(-1)} ${top - 14}H${X(1)}"/><path class="fq2" d="M${X(-1)} ${top - 19}v10M${X(1)} ${top - 19}v10"/>`;
  s += `<text class="ta" x="${cx}" y="${H - 8}" text-anchor="middle">la larghezza misura le conformazioni ancora possibili</text>`;
  scrivi('15-imbuto.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" class="figura">\n${s}\n</svg>\n`);
}

// ---------- i quattro livelli di struttura ----------
{
  const W = 920, H = 290;
  let s = '';
  const titolo = (x, t, sub) => `<text class="tt" x="${x}" y="30">${t}</text><text class="ts" x="${x}" y="50">${sub}</text>`;
  // 1. primaria: perline con lettere
  s += titolo(14, 'Primaria', 'la sequenza');
  // a serpentina: la prima riga da sinistra a destra, la seconda al contrario, la terza di nuovo da sinistra
  const lett = 'MQIFVKTLTGKT';
  const pos = [...lett].map((c, i) => { const r = Math.floor(i / 4), k = i % 4, col = r % 2 ? 3 - k : k; return [30 + col * 46, 100 + r * 56, c]; });
  let leg = '';
  for (let i = 0; i < pos.length - 1; i++) {
    const [x1, y1] = pos[i], [x2, y2] = pos[i + 1];
    if (y1 === y2) leg += `M${Math.min(x1, x2) + 17} ${y1}H${Math.max(x1, x2) - 17}`;
    else { const dx = x1 > 100 ? 1 : -1; leg += `M${x1 + dx * 12} ${y1 + 12}C${x1 + dx * 34} ${y1 + 22} ${x2 + dx * 34} ${y2 - 22} ${x2 + dx * 12} ${y2 - 12}`; }
  }
  s += `<path class="fg2" d="${leg}"/>`;
  pos.forEach(([x, y, c]) => { s += `<circle class="zu" cx="${x}" cy="${y}" r="17"/><text class="at" x="${x}" y="${y + 5}" text-anchor="middle">${c}</text>`; });
  // 2. secondaria: elica e due filamenti
  const x2 = 250;
  s += titolo(x2, 'Secondaria', 'eliche e foglietti');
  let el = '';
  for (let k = 0; k <= 200; k++) { const t = k / 200, y = 78 + t * 150, x = x2 + 45 + 26 * Math.sin(t * Math.PI * 2 * 4.2); el += `${k ? 'L' : 'M'}${f(x)} ${f(y)}`; }
  s += `<path class="fg sm" d="${el}" style="stroke-width:5"/>`;
  const freccia = (x, y1, y2) => { const su = y2 < y1, dy = su ? 14 : -14; return `<path class="rk" d="M${x - 9} ${y1}L${x - 9} ${y2 + dy}L${x - 17} ${y2 + dy}L${x} ${y2}L${x + 17} ${y2 + dy}L${x + 9} ${y2 + dy}L${x + 9} ${y1}Z"/>`; };
  s += freccia(x2 + 125, 226, 82) + freccia(x2 + 170, 82, 226);
  s += `<path class="hb" d="M${x2 + 136} 110H${x2 + 159}M${x2 + 136} 140H${x2 + 159}M${x2 + 136} 170H${x2 + 159}M${x2 + 136} 200H${x2 + 159}"/>`;
  s += `<text class="ts" x="${x2 + 45}" y="252" text-anchor="middle">elica α</text><text class="ts" x="${x2 + 148}" y="252" text-anchor="middle">foglietto β</text>`;
  // 3. terziaria: una catena unica che porta un'elica e due filamenti
  const x3 = 480;
  s += titolo(x3, 'Terziaria', 'la catena intera');
  const terziaria = (ox, oy, sc, rot) => {
    const R = (x, y) => { const c = Math.cos(rot), sn = Math.sin(rot); return [ox + sc * (x * c - y * sn), oy + sc * (x * sn + y * c)]; };
    let p = '';
    const pts = [];
    // filamento 1 su, ansa, filamento 2 giù, ansa, elica di traverso
    for (let k = 0; k <= 20; k++) pts.push([-40, 60 - k * 6]);
    for (let k = 1; k <= 10; k++) { const a = Math.PI - (k / 10) * Math.PI; pts.push([-20 + 20 * Math.cos(a), -60 - 18 * Math.sin(a)]); }
    for (let k = 1; k <= 20; k++) pts.push([0, -60 + k * 6]);
    for (let k = 1; k <= 8; k++) { const a = (k / 8) * Math.PI * 0.9; pts.push([18 - 18 * Math.cos(a), 60 + 16 * Math.sin(a)]); }
    for (let k = 0; k <= 60; k++) { const t = k / 60; pts.push([40 + 9 * Math.sin(t * Math.PI * 2 * 3.5), 60 - t * 120]); }
    pts.forEach(([x, y], i) => { const [a, b] = R(x, y); p += `${i ? 'L' : 'M'}${f(a)} ${f(b)}`; });
    return p;
  };
  s += `<path class="fg" d="${terziaria(x3 + 90, 150, 1, 0)}" style="stroke-width:4"/>`;
  // 4. quaternaria: quattro catene accostate
  const x4 = 700;
  s += titolo(x4, 'Quaternaria', 'più catene insieme');
  const col = ['sm', 'sk', 'ss', 'sa'];
  [[x4 + 60, 112, 0], [x4 + 150, 112, Math.PI / 2], [x4 + 60, 202, -Math.PI / 2], [x4 + 150, 202, Math.PI]].forEach(([ox, oy, r], i) => { s += `<path class="fg ${col[i]}" d="${terziaria(ox, oy, 0.55, r)}" style="stroke-width:3"/>`; });
  scrivi('15-livelli.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" class="figura">\n${s}\n</svg>\n`);
}

// ---------- lo schema di AlphaFold 2 ----------
{
  const W = 920, H = 340;
  let s = '';
  const scatola = (x, y, w, h, t, sub) => `<rect class="zu" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/><text class="tt" x="${x + w / 2}" y="${y + 26}" text-anchor="middle">${t}</text>${sub ? `<text class="ts" x="${x + w / 2}" y="${y + 46}" text-anchor="middle">${sub}</text>` : ''}`;
  const freccia = (x1, y1, x2, y2) => { const a = Math.atan2(y2 - y1, x2 - x1), c = Math.cos(a), sn = Math.sin(a); return `<path class="fg2" d="M${x1} ${y1}L${x2} ${y2}"/><path class="fg2" d="M${f(x2 - 9 * c + 5 * sn)} ${f(y2 - 9 * sn - 5 * c)}L${x2} ${y2}L${f(x2 - 9 * c - 5 * sn)} ${f(y2 - 9 * sn + 5 * c)}"/>`; };
  // ingresso
  s += `<text class="tt" x="20" y="40">Sequenza</text><text class="ts" x="20" y="60">MQIFVKTLTGKT…</text>`;
  s += freccia(60, 72, 110, 112) + freccia(60, 72, 110, 232);
  // allineamento multiplo
  s += `<text class="ts" x="115" y="92">allineamento multiplo</text>`;
  for (let r = 0; r < 6; r++) for (let c = 0; c < 9; c++) s += `<rect class="${r === 0 ? 'r1' : 'r3'}" x="${115 + c * 13}" y="${100 + r * 11}" width="11" height="9"/>`;
  s += `<text class="ts" x="115" y="182">sequenze × posizioni</text>`;
  // coppie
  s += `<text class="ts" x="115" y="212">coppie di residui</text>`;
  for (let r = 0; r < 7; r++) for (let c = 0; c < 7; c++) s += `<rect class="${Math.abs(r - c) < 2 || (r + c === 7) ? 'r2' : 'r3'}" x="${128 + c * 11}" y="${220 + r * 11}" width="9" height="9"/>`;
  s += `<text class="ts" x="115" y="314">posizioni × posizioni</text>`;
  s += freccia(240, 132, 300, 132) + freccia(240, 258, 300, 258);
  // Evoformer
  s += scatola(300, 84, 220, 210, 'Evoformer', '48 blocchi');
  s += `<rect class="rc" x="322" y="140" width="176" height="38" rx="5"/><text class="ts" x="410" y="164" text-anchor="middle">attenzione su righe e colonne</text>`;
  s += `<rect class="rc" x="322" y="232" width="176" height="38" rx="5"/><text class="ts" x="410" y="256" text-anchor="middle">aggiornamenti a triangolo</text>`;
  s += freccia(380, 180, 380, 228) + freccia(440, 230, 440, 182);
  s += freccia(520, 190, 566, 190);
  // modulo di struttura
  s += scatola(566, 120, 184, 140, 'Modulo di struttura', '8 blocchi');
  s += `<text class="ts" x="658" y="200" text-anchor="middle">ogni residuo è</text><text class="ts" x="658" y="216" text-anchor="middle">un corpo rigido</text>`;
  s += freccia(750, 190, 792, 190);
  // struttura colorata per fiducia
  const pts = [];
  for (let k = 0; k <= 90; k++) { const t = k / 90; pts.push([830 + 22 * Math.sin(t * 9) + (t - 0.5) * 30, 120 + t * 140]); }
  for (let k = 0; k < pts.length - 1; k++) { const c = k < 8 ? 'T' : k < 16 ? 'G' : k > 80 ? 'G' : 'sk'; s += `<path class="fg ${c}" d="M${f(pts[k][0])} ${f(pts[k][1])}L${f(pts[k + 1][0])} ${f(pts[k + 1][1])}" style="stroke-width:6"/>`; }
  s += `<text class="ts" x="840" y="290" text-anchor="middle">coordinate e pLDDT</text>`;
  // riciclo
  s += `<path class="fq2" d="M840 300V328H410V300" style="stroke-dasharray:6 4"/><path class="fg2" d="M405 306L410 296L415 306"/><text class="ta" x="625" y="321" text-anchor="middle">riciclo: il risultato torna in ingresso, tre volte</text>`;
  scrivi('15-alphafold.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" class="figura">\n${s}\n</svg>\n`);
}

// ---------- firma: il modello AlphaFold dell'istone H3.1, colorato per pLDDT ----------
{
  // [x, y, z, pLDDT] degli atomi Cα, residui 1–136
  const CA = [[30.5,-8.0,-62.9,49],[30.4,-9.2,-59.3,59],[27.3,-11.5,-59.1,55],[25.8,-12.1,-55.6,64],[25.4,-15.7,-54.1,71],[22.2,-15.2,-52.0,67],[21.5,-18.6,-50.5,65],[17.8,-19.3,-50.7,65],[16.4,-20.0,-47.1,62],[13.7,-22.7,-47.6,59],[10.4,-21.0,-46.4,60],[8.9,-24.0,-44.5,61],[11.1,-25.1,-41.5,55],[8.4,-26.7,-39.2,63],[10.3,-29.4,-37.0,59],[12.2,-32.5,-38.2,60],[10.4,-35.7,-37.0,59],[12.7,-38.3,-35.4,57],[11.7,-41.8,-34.2,51],[10.7,-43.7,-31.1,54],[11.1,-44.5,-27.4,56],[10.6,-43.0,-24.0,56],[10.6,-40.2,-21.4,55],[9.0,-37.1,-20.0,58],[7.3,-34.0,-21.4,60],[10.4,-32.0,-22.5,58],[8.7,-28.6,-22.4,59],[11.2,-26.1,-24.0,59],[13.5,-25.3,-21.0,57],[17.2,-25.0,-21.8,60],[19.8,-27.5,-23.2,58],[21.5,-29.3,-20.3,62],[24.9,-27.9,-21.4,59],[25.4,-24.2,-22.6,61],[24.1,-20.8,-21.5,66],[20.6,-20.1,-20.1,69],[19.3,-17.5,-22.6,73],[19.2,-14.2,-20.5,81],[15.7,-14.3,-18.9,85],[13.5,-11.7,-20.6,89],[13.2,-8.7,-18.1,92],[10.7,-5.8,-18.6,94],[12.2,-2.3,-18.2,96],[11.4,-0.5,-14.9,96],[8.0,1.2,-15.1,96],[6.7,-1.2,-17.9,98],[5.1,-3.6,-15.4,98],[3.8,-0.7,-13.2,97],[2.0,1.0,-16.1,98],[0.4,-2.3,-17.0,98],[-0.8,-2.8,-13.4,98],[-2.2,0.8,-13.3,98],[-4.1,0.2,-16.6,98],[-5.4,-3.2,-15.2,98],[-6.6,-1.9,-11.9,98],[-8.2,1.3,-13.4,97],[-10.3,-1.0,-15.7,98],[-11.4,-3.4,-12.8,97],[-13.7,-2.8,-9.8,97],[-12.3,-5.7,-7.8,96],[-11.4,-5.1,-4.1,97],[-7.6,-5.2,-3.7,98],[-7.4,-5.7,0.1,98],[-7.7,-9.3,1.2,98],[-11.1,-9.9,2.9,96],[-9.9,-11.9,6.0,97],[-7.1,-9.5,7.1,98],[-9.4,-6.5,6.6,98],[-12.1,-8.2,8.7,97],[-9.6,-8.9,11.5,98],[-8.5,-5.2,11.5,98],[-12.1,-4.0,11.6,97],[-12.8,-6.3,14.6,96],[-9.6,-5.3,16.4,97],[-10.5,-1.5,16.0,97],[-14.1,-2.2,17.0,97],[-13.0,-4.0,20.2,96],[-11.3,-0.8,21.5,96],[-14.8,1.0,21.5,96],[-17.1,-1.9,22.6,96],[-16.5,-5.5,23.4,94],[-18.6,-8.4,22.0,93],[-19.7,-6.6,18.8,95],[-21.3,-8.7,16.0,96],[-20.9,-7.6,12.4,96],[-23.1,-8.3,9.5,97],[-21.2,-9.6,6.4,96],[-22.6,-6.6,4.4,97],[-21.3,-4.2,7.1,97],[-17.7,-5.4,6.8,97],[-18.0,-5.3,3.0,97],[-19.4,-1.7,3.1,98],[-16.4,-0.7,5.3,98],[-14.0,-2.3,2.8,98],[-15.5,-0.6,-0.3,98],[-15.4,2.8,1.5,98],[-11.8,2.3,2.8,98],[-10.5,1.3,-0.6,98],[-12.3,4.1,-2.4,98],[-10.8,6.6,0.2,97],[-7.3,5.2,-0.2,98],[-7.5,5.3,-4.1,98],[-8.6,9.0,-4.0,97],[-5.8,9.8,-1.4,97],[-3.2,8.1,-3.7,98],[-4.5,10.2,-6.7,98],[-3.9,13.5,-4.7,98],[-0.6,12.1,-3.4,98],[0.5,11.4,-7.0,98],[-0.4,15.0,-8.0,98],[1.7,16.3,-5.0,98],[4.7,14.1,-6.1,98],[4.4,15.4,-9.8,98],[4.2,19.0,-8.5,98],[7.5,18.3,-6.7,98],[9.1,17.0,-10.1,98],[9.1,13.4,-8.8,98],[7.5,10.1,-10.0,97],[7.9,8.3,-6.7,98],[5.3,9.1,-4.0,98],[6.7,9.8,-0.5,98],[5.1,10.1,3.0,98],[5.4,14.0,2.8,97],[3.1,13.9,-0.3,98],[0.4,12.0,1.7,97],[0.8,14.5,4.6,96],[0.4,17.4,2.1,96],[-2.7,15.9,0.4,96],[-4.3,15.2,3.8,96],[-3.4,18.8,4.9,96],[-5.1,20.3,1.8,95],[-8.2,18.1,2.3,95],[-8.6,19.3,5.9,94],[-8.4,15.7,7.3,86],[-5.7,16.7,9.8,68],[-6.7,17.5,13.3,51]];
  // componenti principali per scegliere la vista
  const n = CA.length, m = [0, 1, 2].map((k) => CA.reduce((t, p) => t + p[k], 0) / n);
  const P = CA.map((p) => [p[0] - m[0], p[1] - m[1], p[2] - m[2]]);
  const cov = [0, 1, 2].map((a) => [0, 1, 2].map((b) => P.reduce((t, p) => t + p[a] * p[b], 0) / n));
  const pot = (A, v) => { for (let k = 0; k < 200; k++) { const w = [0, 1, 2].map((i) => A[i][0] * v[0] + A[i][1] * v[1] + A[i][2] * v[2]); const l = Math.hypot(...w); v = w.map((x) => x / l); } return v; };
  const e1 = pot(cov, [1, 0.3, 0.2]);
  const l1 = e1.reduce((t, x, i) => t + x * cov[i].reduce((u, y, j) => u + y * e1[j], 0), 0);
  const cov2 = cov.map((r, i) => r.map((v, j) => v - l1 * e1[i] * e1[j]));
  const e2 = pot(cov2, [0.2, 1, 0.3]);
  const e3 = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
  // la vista mette l'asse lungo in diagonale
  const ang = -0.62, c = Math.cos(ang), sn = Math.sin(ang);
  const Q = P.map((p) => { const a = p[0] * e1[0] + p[1] * e1[1] + p[2] * e1[2], b = p[0] * e2[0] + p[1] * e2[1] + p[2] * e2[2], z = p[0] * e3[0] + p[1] * e3[1] + p[2] * e3[2]; return [a * c - b * sn, a * sn + b * c, z]; });
  const xs = Q.map((q) => q[0]), ys = Q.map((q) => q[1]);
  const W = 520, pad = 40, sc = Math.min((W - 2 * pad) / (Math.max(...xs) - Math.min(...xs)), (W - 2 * pad) / (Math.max(...ys) - Math.min(...ys)));
  const ox = W / 2 - sc * (Math.max(...xs) + Math.min(...xs)) / 2, oy = W / 2 + sc * (Math.max(...ys) + Math.min(...ys)) / 2;
  const T = Q.map((q) => [ox + sc * q[0], oy - sc * q[1], q[2]]);
  // spline di Catmull-Rom: 6 punti per residuo
  const curva = [];
  for (let i = 0; i < n - 1; i++) {
    const p0 = T[Math.max(0, i - 1)], p1 = T[i], p2 = T[i + 1], p3 = T[Math.min(n - 1, i + 2)];
    for (let k = 0; k < 6; k++) {
      const t = k / 6, t2 = t * t, t3 = t2 * t;
      const v = [0, 1, 2].map((j) => 0.5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3));
      curva.push([...v, CA[i][3] * (1 - t) + CA[i + 1][3] * t]);
    }
  }
  curva.push([...T[n - 1], CA[n - 1][3]]);
  const classe = (b) => (b > 90 ? 'sk' : b > 70 ? 'C' : b > 50 ? 'G' : 'T');
  const opac = () => '';
  // pezzi di 3 punti, disegnati dal più lontano al più vicino, con un bordo scuro
  const pezzi = [];
  for (let k = 0; k < curva.length - 3; k += 3) {
    const seg = curva.slice(k, k + 4), z = seg.reduce((t, p) => t + p[2], 0) / seg.length, b = seg[1][3];
    const d = seg.map((p, i) => `${i ? 'L' : 'M'}${f(p[0])} ${f(p[1])}`).join('');
    pezzi.push([z, `<path class="fg" d="${d}" style="stroke-width:15;stroke-linecap:butt"/><path class="fg ${classe(b)}" d="${d}" style="stroke-width:11"${opac(b)}/>`]);
  }
  pezzi.sort((a, b) => a[0] - b[0]);
  scrivi('15-firma.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${W}" class="figura">\n${pezzi.map((p) => p[1]).join('\n')}\n</svg>\n`);
}
