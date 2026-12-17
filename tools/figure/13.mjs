// Genera le figure della sala XIII: il locus CRISPR come archivio, la cronologia delle terapie approvate,
// la firma (cellule verdi fluorescenti).
// Uso: node tools/figure/13.mjs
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

// ---------- 1. il locus come archivio ----------
{
  const W = 660, H = 330;
  let s = apri(W, H);
  const y = 120, RW = 30, SW = 24, hh = 26;
  const colori = ['rm', 'rk', 'rs', 'ra', 'rm', 'rk'];
  const nomi = ['virus A', 'virus B', 'virus C', 'virus D', 'virus E', 'virus F'];
  // geni cas e sequenza guida
  s += `<rect class="r3" x="20" y="${y - 22}" width="150" height="44" rx="6"/>`;
  s += testo(95, y + 5, 'geni cas', 'tt');
  s += `<rect class="r2" x="182" y="${y - 14}" width="44" height="28" rx="4"/>`;
  s += testo(204, y + 30, 'testa', 'ts');
  let x = 238;
  const centri = [];
  for (let i = 0; i < 6; i++) {
    s += `<path class="r1" d="M${f(x)} ${y}L${f(x + RW / 2)} ${y - hh / 2}L${f(x + RW)} ${y}L${f(x + RW / 2)} ${y + hh / 2}Z"/>`;
    x += RW + 4;
    s += `<rect class="${colori[i]}" x="${f(x)}" y="${y - 12}" width="${SW}" height="24" rx="3"/>`;
    centri.push(x + SW / 2);
    x += SW + 4;
  }
  s += `<path class="r1" d="M${f(x)} ${y}L${f(x + RW / 2)} ${y - hh / 2}L${f(x + RW)} ${y}L${f(x + RW / 2)} ${y + hh / 2}Z"/>`;
  // «ripetizione» sopra il secondo rombo, «spaziatore» sotto il primo spaziatore, sulla stessa riga di «testa»:
  // il tratteggio verso il virus A riparte sotto l'etichetta invece di attraversarla
  const xr = 238 + RW / 2 + 34 + 28;
  s += testo(xr, y - 26, 'ripetizione', 'ts') + `<path class="fa" d="M${f(xr)} ${y - 21}V${y - 15}"/>`;
  s += testo(centri[0], y + 30, 'spaziatore', 'ts');
  // virus sotto ogni spaziatore
  centri.forEach((cx, i) => {
    s += `<path class="fq" d="M${f(cx)} ${i ? y + 14 : y + 40}V${y + 90}"/>`;
    s += `<circle class="${colori[i]}" cx="${f(cx)}" cy="${y + 112}" r="13"/>`;
    s += `<circle class="rc" cx="${f(cx)}" cy="${y + 112}" r="5"/>`;
    s += testo(cx, y + 142, nomi[i].replace('virus ', ''), 'ts');
  });
  // nuovo virus: nuovo spaziatore dal lato della testa
  s += `<path class="fg" d="M204 ${y - 30}V${y - 70}"/><path class="fg" d="M198 ${y - 40}L204 ${y - 30}L210 ${y - 40}"/>`;
  s += `<circle class="r2" cx="204" cy="${y - 88}" r="13"/><circle class="rc" cx="204" cy="${y - 88}" r="5"/>`;
  s += testo(204, y - 110, 'nuovo virus', 'ts');
  s += testo(W - 20, H - 24, 'il virus più vecchio è a destra, il più recente a sinistra', 'ta', 'end');
  s += testo(W - 20, H - 6, 'schema concettuale, non in scala', 'ta', 'end');
  salva('13-archivio', s);
}

// ---------- 2. cronologia delle terapie approvate ----------
{
  const W = 920, H = 372;
  let s = apri(W, H);
  const x0 = 60, x1 = 890, a0 = 2003, a1 = 2025;
  const X = (a) => x0 + ((a - a0) / (a1 - a0)) * (x1 - x0);
  // corsie distanti 80: il nome della corsia sta più vicino alla sua linea che alle etichette della corsia sopra
  const lane = { invivo: 70, exvivo: 150, car: 230, editing: 310 };
  const nomiLane = { invivo: 'terapia genica in vivo', exvivo: 'terapia genica su cellule del paziente', car: 'cellule CAR-T', editing: 'editing del genoma' };
  const cls = { invivo: 'rm', exvivo: 'rk', car: 'rs', editing: 'ra' };
  for (const [k, y] of Object.entries(lane)) {
    s += `<path class="fq" d="M${x0} ${y}H${x1}"/>`;
    s += testo(x0, y - 30, nomiLane[k], 'tt', 'start');
  }
  const E = [
    ['invivo', 2003.79, 'Gendicine'], ['invivo', 2012.81, 'Glybera'], ['exvivo', 2016.4, 'Strimvelis'], ['car', 2017.66, 'Kymriah'], ['car', 2017.8, 'Yescarta'],
    ['invivo', 2017.97, 'Luxturna'], ['invivo', 2019.39, 'Zolgensma'], ['exvivo', 2022.63, 'Zynteglo'], ['exvivo', 2022.71, 'Skysona'], ['invivo', 2022.89, 'Hemgenix'],
    ['invivo', 2023.47, 'Elevidys'], ['invivo', 2023.49, 'Roctavian'], ['editing', 2023.87, 'Casgevy'], ['exvivo', 2023.93, 'Lyfgenia'], ['exvivo', 2024.21, 'Lenmeldy'], ['invivo', 2024.87, 'Kebilidi'],
  ];
  const cont = {};
  // posizione dell'etichetta: [su?, spostamento orizzontale, ancora]
  const O = { Gendicine: [0, 0, 'middle'], Hemgenix: [1, -6, 'end'], Elevidys: [0, -4, 'end'], Roctavian: [1, 4, 'start'], Kebilidi: [0, 0, 'middle'], Zynteglo: [0, -6, 'end'], Skysona: [1, -6, 'end'], Lyfgenia: [0, 4, 'start'], Lenmeldy: [1, 6, 'end'] };
  const punti = E.map(([k, a, n]) => {
    const i = cont[k] = (cont[k] ?? -1) + 1;
    const [su0, dx, anc] = O[n] ?? [i % 2 === 0 ? 1 : 0, 0, 'middle'];
    return { k, a, n, su: !!su0, dx, anc, dy: 0 };
  });
  // due approvazioni a pochi giorni o settimane nella stessa corsia: i pallini si sovrapporrebbero,
  // quindi uno sale e l'altro scende di un raggio (quello con l'etichetta in alto sale)
  for (const k of Object.keys(lane)) {
    const c = punti.filter((p) => p.k === k).sort((p, q) => p.a - q.a);
    for (let j = 1; j < c.length; j++) {
      if (X(c[j].a) - X(c[j - 1].a) < 13 && !c[j - 1].dy) {
        const [p, q] = c[j - 1].su ? [c[j - 1], c[j]] : [c[j], c[j - 1]];
        p.dy = -6.5; q.dy = 6.5;
      }
    }
  }
  for (const { k, a, n, su, dx, anc, dy } of punti) {
    const y = lane[k] + dy;
    s += `<circle class="${cls[k]}" cx="${f(X(a))}" cy="${f(y)}" r="6"/>`;
    s += `<path class="fa" d="M${f(X(a))} ${f(y + (su ? -6 : 6))}v${su ? -10 : 10}"/>`;
    s += testo(X(a) + dx, y + (su ? -20 : 28), n, 'ts', anc);
  }
  for (const a of [2004, 2008, 2012, 2016, 2020, 2024]) {
    s += `<path class="fq2" d="M${f(X(a))} 340v6"/>` + testo(X(a), 362, String(a), 'ts');
  }
  s += `<path class="fq2" d="M${x0} 340H${x1}"/>`;
  salva('13-cronologia', s);
}

// ---------- 3. firma: cellule verdi fluorescenti ----------
{
  const W = 520;
  const r = rng(1994);
  let s = apri(W, W) + `<rect class="r1" x="0" y="0" width="${W}" height="${W}" rx="10"/>`;
  const celle = [];
  for (let t = 0; t < 4000 && celle.length < 38; t++) {
    const R = 17 + r() * 21, x = 40 + r() * (W - 80), y = 40 + r() * (W - 80);
    if (celle.every((c) => Math.hypot(c.x - x, c.y - y) > (c.R + R) * 0.92)) celle.push({ x, y, R });
  }
  for (const c of celle) {
    const lum = 0.55 + r() * 0.45;
    s += `<circle class="rc" cx="${f(c.x)}" cy="${f(c.y)}" r="${f(c.R * 1.5)}" opacity="${f(0.07 * lum)}"/>`;
    s += `<circle class="rc" cx="${f(c.x)}" cy="${f(c.y)}" r="${f(c.R * 1.15)}" opacity="${f(0.16 * lum)}"/>`;
    s += `<circle class="rc" cx="${f(c.x)}" cy="${f(c.y)}" r="${f(c.R)}" opacity="${f(0.55 * lum)}"/>`;
    const nx = c.x + (r() - 0.5) * c.R * 0.3, ny = c.y + (r() - 0.5) * c.R * 0.3;
    s += `<circle class="r1" cx="${f(nx)}" cy="${f(ny)}" r="${f(c.R * 0.42)}"/>`;
    for (let k = 0; k < 5; k++) {
      const a = r() * 2 * Math.PI, d = c.R * (0.55 + r() * 0.35);
      s += `<circle class="rc" cx="${f(c.x + Math.cos(a) * d)}" cy="${f(c.y + Math.sin(a) * d)}" r="${f(1 + r() * 1.6)}" opacity="${f(0.8 * lum)}"/>`;
    }
  }
  salva('13-firma', s);
}
