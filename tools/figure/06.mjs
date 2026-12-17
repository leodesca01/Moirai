// Genera le figure della sala VI: l'insegna (curve di Kaplan-Meier), i tre disegni di studio,
// le osservazioni censurate e i due strumenti di Tukey.
// I tempi di remissione sono quelli della prova di Freireich e colleghi (1963), come riportati da Gehan (1965).
// Uso: node tools/figure/06.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../src/figure');
const f = (n) => Number(n.toFixed(1));

// [settimane, 1 = ricaduta, 0 = ancora in remissione alla fine dell'osservazione]
const MP = [[6, 1], [6, 1], [6, 1], [6, 0], [7, 1], [9, 0], [10, 1], [10, 0], [11, 0], [13, 1], [16, 1], [17, 0], [19, 0], [20, 0], [22, 1], [23, 1], [25, 0], [32, 0], [32, 0], [34, 0], [35, 0]];
const PLACEBO = [1, 1, 2, 2, 3, 4, 4, 5, 5, 8, 8, 8, 8, 11, 11, 12, 12, 15, 17, 22, 23].map((t) => [t, 1]);

// stimatore di Kaplan-Meier: elenco di [tempo, S dopo il gradino]
function km(dati) {
  const tempi = [...new Set(dati.filter((d) => d[1]).map((d) => d[0]))].sort((a, b) => a - b);
  let S = 1;
  return tempi.map((t) => {
    const n = dati.filter((d) => d[0] >= t).length;
    const d = dati.filter((d) => d[0] === t && d[1]).length;
    S *= 1 - d / n;
    return [t, S];
  });
}
const valore = (curva, t) => curva.reduce((s, [ti, si]) => (ti <= t ? si : s), 1);

// ---------- insegna: due curve a gradini con le tacche delle censure ----------
{
  const W = 520, H = 520, x0 = 64, x1 = 492, y0 = 446, y1 = 66;
  const X = (t) => x0 + ((x1 - x0) * t) / 36, Y = (s) => y0 - (y0 - y1) * s;
  const gradini = (curva, fine) => {
    let d = `M${f(X(0))} ${f(Y(1))}`;
    for (const [t, s] of curva) d += `H${f(X(t))}V${f(Y(s))}`;
    return d + `H${f(X(fine))}`;
  };
  const cMP = km(MP), cPL = km(PLACEBO);
  const tacche = MP.filter((d) => !d[1]).map(([t]) => `M${f(X(t))} ${f(Y(valore(cMP, t)) - 11)}v22`).join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" class="figura">
<path class="fq2" d="M${x0} ${y1 - 16}V${y0}H${x1 + 8}"/>
<path class="fq" d="M${x0} ${f(Y(0.5))}H${x1}"/>
<path class="fg2" style="stroke-width:5" d="${gradini(cPL, 23)}"/>
<path class="fg" style="stroke-width:7" d="${gradini(cMP, 35)}"/>
<path class="fg" style="stroke-width:3" d="${tacche}"/>
<text class="ts" x="${x0 - 10}" y="${f(Y(1) + 4)}" text-anchor="end">1</text>
<text class="ts" x="${x0 - 10}" y="${f(Y(0.5) + 4)}" text-anchor="end">½</text>
<text class="ts" x="${x0 - 10}" y="${f(Y(0) + 4)}" text-anchor="end">0</text>
<text class="ts" x="${f(X(10))}" y="${y0 + 22}" text-anchor="middle">10</text>
<text class="ts" x="${f(X(20))}" y="${y0 + 22}" text-anchor="middle">20</text>
<text class="ts" x="${f(X(30))}" y="${y0 + 22}" text-anchor="middle">30</text>
<text class="ts" x="${x1 + 8}" y="${y0 + 44}" text-anchor="end">settimane in remissione</text>
<text class="tt" x="${f(X(24.4))}" y="${f(Y(0.448) - 30)}">6-mercaptopurina</text>
<text class="ta" x="${f(X(13.4))}" y="${f(Y(0.19) + 2)}">placebo</text>
<path class="fg2" d="${[10, 20, 30].map((t) => `M${f(X(t))} ${y0}v6`).join('')}"/>
</svg>
`;
  fs.writeFileSync(path.join(OUT, '06-firma.svg'), svg);
}

// ---------- i tre disegni di studio ----------
{
  const W = 600, H = 512;
  // una persona: cerchio pieno se malata, anello esterno se esposta (o trattata)
  const persona = (x, y, malato, esposto) =>
    (esposto ? `<circle class="fg2" cx="${x}" cy="${y}" r="11.5"/>` : '') + `<circle class="${malato ? 'ra' : 'rc'}" cx="${x}" cy="${y}" r="6.5"/><circle class="fg" cx="${x}" cy="${y}" r="6.5"/>`;
  const riga = (y, etichetta, malati, esposti) =>
    `<text class="ts" x="352" y="${y + 4}" text-anchor="end">${etichetta}</text>` + Array.from({ length: 6 }, (_, i) => persona(378 + i * 37, y, malati.includes(i), esposti.includes(i))).join('');
  const freccia = (y, verso, testo) =>
    verso > 0
      ? `<path class="fg2" d="M262 ${y}H572M564 ${y - 5}l9 5l-9 5"/><text class="ta" x="262" y="${y + 20}">${testo}</text>`
      : `<path class="fg2" d="M572 ${y}H262M270 ${y - 5}l-9 5l9 5"/><text class="ta" x="572" y="${y + 20}" text-anchor="end">${testo}</text>`;
  const tutti = [0, 1, 2, 3, 4, 5];
  const dado = (x, y) => `<rect class="zu" x="${x}" y="${y}" width="26" height="26" rx="5"/><circle class="r1" cx="${x + 7}" cy="${y + 7}" r="2"/><circle class="r1" cx="${x + 13}" cy="${y + 13}" r="2"/><circle class="r1" cx="${x + 19}" cy="${y + 19}" r="2"/>`;
  const fascia = (y, titolo1, titolo2, esempio, corpo) => `<g transform="translate(0 ${y})">
<text class="tt" x="0" y="24">${titolo1}</text><text class="tt" x="0" y="44">${titolo2}</text>
<text class="ta" x="0" y="${titolo2 ? 68 : 48}">${esempio}</text>
${corpo}
</g>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" class="figura">
${fascia(0, 'Sperimentazione', 'randomizzata', 'streptomicina, 1948', `${dado(210, 40)}<text class="ts" x="223" y="84" text-anchor="middle">sorte</text>
<path class="fa" d="M236 46L262 30M236 60L262 76"/>
${riga(30, 'trattati', [5], tutti)}${riga(76, 'non trattati', [3, 4, 5], [])}
${freccia(112, 1, 'si assegna, poi si aspetta: chi si ammala?')}`)}
<path class="fq" d="M0 158H${W}"/>
${fascia(168, 'Studio di coorte', '', 'medici britannici, dal 1951', `<text class="ta" x="0" y="72">ognuno ha già scelto</text><text class="ta" x="0" y="90">se esporsi o no</text>
${riga(30, 'esposti', [3, 4, 5], tutti)}${riga(76, 'non esposti', [5], [])}
${freccia(112, 1, 'si osserva, e si aspetta: chi si ammala?')}`)}
<path class="fq" d="M0 326H${W}"/>
${fascia(336, 'Studio', 'caso-controllo', 'Doll e Hill, 1950', `${riga(30, 'casi', tutti, [0, 1, 2, 3, 4])}${riga(76, 'controlli', [], [0, 1])}
${freccia(112, -1, 'si parte dai malati e si guarda indietro: chi era esposto?')}`)}
<path class="fq" d="M0 484H${W}"/>
<g transform="translate(0 502)">${persona(8, 0, true, false)}<text class="ts" x="22" y="4">malato</text>${persona(98, 0, false, false)}<text class="ts" x="112" y="4">sano</text>${persona(178, 0, false, true)}<text class="ts" x="196" y="4">esposto al fattore in studio (o trattato)</text></g>
</svg>
`;
  fs.writeFileSync(path.join(OUT, '06-disegni.svg'), svg);
}

// ---------- che cosa vuol dire «censurato»: i 21 pazienti del gruppo 6-MP ----------
{
  const W = 600, x0 = 34, x1 = 578, yA = 74, passo = 15;
  const X = (t) => x0 + ((x1 - x0) * t) / 36;
  const ord = [...MP].sort((a, b) => a[0] - b[0] || b[1] - a[1]);
  const yB = yA + ord.length * passo;
  const H = yB + 48;
  const righe = ord
    .map(([t, ev], i) => {
      const y = yA + i * passo;
      return `<path class="fg2" d="M${x0} ${y}H${f(X(t))}"/>` + (ev ? `<circle class="ra" cx="${f(X(t))}" cy="${y}" r="4.6"/>` : `<circle class="rc" cx="${f(X(t))}" cy="${y}" r="4.4"/><circle class="fg" cx="${f(X(t))}" cy="${y}" r="4.4"/>`);
    })
    .join('\n');
  const tac = [0, 5, 10, 15, 20, 25, 30, 35];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" class="figura">
<text class="tt" x="${x0}" y="18">Ventun pazienti, una riga ciascuno</text>
<circle class="ra" cx="${x0 + 5}" cy="43" r="4.6"/><text class="ts" x="${x0 + 16}" y="47">ricaduta</text>
<circle class="rc" cx="${x0 + 107}" cy="43" r="4.4"/><circle class="fg" cx="${x0 + 107}" cy="43" r="4.4"/><text class="ts" x="${x0 + 118}" y="47">ancora in remissione all’ultima osservazione: censurato</text>
${tac.map((t) => `<path class="fq" d="M${f(X(t))} ${yA - 12}V${yB}"/>`).join('')}
${righe}
<path class="fq2" d="M${x0} ${yB + 2}H${x1}${tac.map((t) => `M${f(X(t))} ${yB + 2}v6`).join('')}"/>
${tac.map((t) => `<text class="ts" x="${f(X(t))}" y="${yB + 23}" text-anchor="middle">${t}</text>`).join('')}
<text class="ts" x="${x1}" y="${yB + 42}" text-anchor="end">settimane dall’inizio del trattamento</text>
</svg>
`;
  fs.writeFileSync(path.join(OUT, '06-censure.svg'), svg);
}

// ---------- due strumenti di Tukey sugli stessi 21 numeri (gruppo placebo) ----------
{
  const W = 600, H = 344;
  const v = PLACEBO.map((d) => d[0]).sort((a, b) => a - b);
  // rami: decine spezzate in due (0–4 e 5–9), come nel manuale di Tukey
  const rami = [[0, 0], [0, 5], [1, 0], [1, 5], [2, 0]].map(([dec, da]) => ({ dec, foglie: v.filter((x) => Math.floor(x / 10) === dec && x % 10 >= da && x % 10 < da + 5).map((x) => x % 10) }));
  const n = v.length;
  const mediana = v[(n - 1) / 2];
  const prof = Math.floor(((n + 1) / 2 + 1) / 2); // profondità delle cerniere
  const c1 = v[prof - 1], c2 = v[n - prof];
  const x0 = 40, k = 21.5, X = (t) => x0 + k * t;
  const yD = 226, yS = 240, hS = 30;
  // punti impilati sopra la scatola
  const pile = {};
  const punti = v
    .map((t) => {
      pile[t] = (pile[t] || 0) + 1;
      return `<circle class="r2" cx="${f(X(t))}" cy="${yD - (pile[t] - 1) * 9}" r="3.4"/>`;
    })
    .join('');
  const quota = (t, nome, dy = 0) => `<path class="fa" d="M${f(X(t))} ${yS + hS + 5}v${10 + dy}"/><text class="ts" x="${f(X(t))}" y="${yS + hS + 28 + dy}" text-anchor="middle">${nome}</text><text class="at" x="${f(X(t))}" y="${yS + hS + 46 + dy}" text-anchor="middle">${t}</text>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" class="figura">
<text class="tt" x="0" y="18">Le stesse 21 durate, scritte e disegnate</text>
<path class="fg2" d="M66 36V${36 + rami.length * 22 + 2}"/>
${rami.map((r, i) => `<text class="at" x="56" y="${54 + i * 22}" text-anchor="end">${r.dec}</text><text class="at" x="78" y="${54 + i * 22}" style="letter-spacing:.5em">${r.foglie.join('')}</text>`).join('\n')}
<text class="ta" x="290" y="54">Ramo e foglia: a sinistra le decine,</text>
<text class="ta" x="290" y="73">a destra le unità. Ogni riga copre</text>
<text class="ta" x="290" y="92">cinque valori; la riga «0 | 5588 88»</text>
<text class="ta" x="290" y="111">dice due 5 e quattro 8. La sagoma è</text>
<text class="ta" x="290" y="130">già un istogramma, e i numeri restano.</text>
${punti}
<path class="fg2" d="M${f(X(v[0]))} ${yS + hS / 2}H${f(X(c1))}M${f(X(c2))} ${yS + hS / 2}H${f(X(v[n - 1]))}"/>
<rect class="zu" x="${f(X(c1))}" y="${yS}" width="${f(X(c2) - X(c1))}" height="${hS}"/>
<path class="fg sa" style="stroke-width:3" d="M${f(X(mediana))} ${yS}v${hS}"/>
${quota(v[0], 'minimo')}${quota(c1, 'cerniera')}${quota(mediana, 'mediana')}${quota(c2, 'cerniera')}${quota(v[n - 1], 'massimo')}
<text class="ta" x="${W}" y="${yS - 46}" text-anchor="end">Scatola e baffi: metà dei dati</text>
<text class="ta" x="${W}" y="${yS - 27}" text-anchor="end">sta dentro la scatola.</text>
</svg>
`;
  fs.writeFileSync(path.join(OUT, '06-tukey.svg'), svg);
}
console.log('figure della sala VI scritte');
