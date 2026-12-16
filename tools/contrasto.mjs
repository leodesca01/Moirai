// Contrasto WCAG delle tavolozze delle sale: node tools/contrasto.mjs
import { SALE, FILI } from '../src/mostra.mjs';
const lum = (hex) => {
  const c = hex.replace('#', '').match(/../g).map((x) => parseInt(x, 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const cr = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};
const CARTA = '#F4F4EF', CARTA2 = '#E8E8E0', TECA = '#0E1012', TECA2 = '#171A1E';
let guai = 0;
const riga = (nome, v, min) => {
  const ok = v >= min;
  if (!ok) guai++;
  return `${nome} ${v.toFixed(2)}${ok ? '' : ' ✗(<' + min + ')'}`;
};
for (const s of SALE) {
  console.log(
    String(s.n).padStart(2),
    s.slug.padEnd(26),
    riga('on/wall', cr(s.on, s.wall), 4.5),
    '|',
    riga('on2/wall', cr(s.on2, s.wall), 4.5),
    '|',
    riga('acc/carta', cr(s.acc, CARTA), 4.5),
    '|',
    riga('acc/carta2', cr(s.acc, CARTA2), 4.5),
    '|',
    riga('luce/teca', cr(s.luce, TECA), 4.5),
    '|',
    riga('luce/teca2', cr(s.luce, TECA2), 4.5)
  );
}
for (const [k, f] of Object.entries(FILI)) console.log(k, riga('filo/carta', cr(f.colore, CARTA), 3), riga('filo/carta2', cr(f.colore, CARTA2), 3));
for (const [n, c] of [['mol-l', '#F0708F'], ['calc-l', '#7FA6F5'], ['mis-l', '#E8B23A']]) console.log(n, riga('su teca', cr(c, TECA), 4.5));
console.log(riga('ink2/carta', cr('#4B4E55', CARTA), 4.5), riga('ink2/carta2', cr('#4B4E55', CARTA2), 4.5), riga('su-teca2/teca', cr('#A7A69F', TECA), 4.5));
console.log(guai ? `${guai} coppie sotto soglia` : 'tutte le coppie sopra soglia');
