// Ingresso della mostra: titolo, i tre fili, la pianta sulle date, le sale una per una, come si visita.
import { FILI, romano, fileSala } from '../mostra.mjs';
import { pagina, esc, glifi, anni } from './pagina.mjs';

const num = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const annoFraz = (d) => {
  const m = /^(-?\d{1,4})(?:-(\d{2}))?/.exec(String(d));
  return m ? Number(m[1]) + (m[2] ? (Number(m[2]) - 0.5) / 12 : 0.5) : NaN;
};

// La treccia a tre capi: ogni capo percorre la stessa figura a otto, sfasato di un terzo di periodo.
// Nei punti d'incrocio le profondità dei due capi sono opposte, quindi basta disegnare prima i tratti
// che passano sotto e poi, con un bordo del colore della parete, quelli che passano sopra.
function treccia() {
  const W = 1200, H = 64, A = 21, periodi = 11;
  const om = (2 * Math.PI * periodi) / W;
  const q = Math.PI / 2;
  const sotto = [], sopra = [];
  ['mol', 'calc', 'mis'].forEach((f, k) => {
    const fase = (2 * Math.PI * k) / 3;
    const n0 = Math.floor(fase / q), n1 = Math.ceil((om * W + fase) / q);
    for (let n = n0; n < n1; n++) {
      const x0 = Math.max(0, (n * q - fase) / om), x1 = Math.min(W, ((n + 1) * q - fase) / om);
      if (x1 - x0 < 0.01) continue;
      const P = [];
      for (let i = 0; i <= 10; i++) {
        const x = x0 + ((x1 - x0) * i) / 10;
        P.push(`${x.toFixed(1)},${(H / 2 + A * Math.sin(om * x + fase)).toFixed(1)}`);
      }
      const z = Math.sin(2 * ((om * (x0 + x1)) / 2 + fase));
      (z < 0 ? sotto : sopra).push({ f, p: P.join(' ') });
    }
  });
  const linea = (t, cl) => `<polyline class="${cl}" points="${t.p}"/>`;
  return `<svg class="treccia" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true" focusable="false">${sotto
    .map((t) => linea(t, `tr-${t.f}`))
    .join('')}${sopra.map((t) => linea(t, 'tr-b') + linea(t, `tr-${t.f}`)).join('')}</svg>`;
}

const DA = 1860, FINO = 2030;
const pos = (anno) => ((anno - DA) / (FINO - DA)) * 100;

export function ingresso(ctx) {
  const { base, sale, eventi, persone, rif, glossario } = ctx;
  const scritte = sale.filter((s) => s.reso);
  const conta = (s, re) => (s.reso ? (s.reso.html.match(re) || []).length : 0);
  const nStazioni = scritte.reduce((t, s) => t + conta(s, /<article class="st"/g), 0);
  const nVetrine = scritte.reduce((t, s) => t + s.reso.widget.length, 0);
  const nParole = scritte.reduce((t, s) => t + s.reso.parole, 0);
  const tutteRif = [...rif.values()];
  const nDoiOk = tutteRif.filter((r) => r.verificato && r.verificato.ok).length;
  const haAncora = (n, id) => sale.find((s) => s.n === n)?.reso?.ancore.has(id);

  // ---------- testa ----------
  const peptide = [
    ['M', 'Met', 'AUG'],
    ['O', 'Pyl', 'UAG'],
    ['I', 'Ile', 'AUC'],
    ['R', 'Arg', 'CGU'],
    ['E', 'Glu', 'GAA'],
  ];
  const testa = `
<header class="band muro ing-testa">
  <div class="wrap">
    <p class="occhiello"><span>Mostra in diciassette sale</span><span>1865–oggi</span>${glifi(['mol', 'calc', 'mis'], { nomi: true })}</p>
    <div class="ing-tt">
      <div>
        <h1 class="ing-h1">Moire</h1>
        <p class="ing-sotto">Storia del filo della vita</p>
      </div>
      <figure class="ing-pep">
        <table aria-label="Il titolo scritto come un peptide">
          <tbody>
            <tr class="pep-l">${peptide.map((p) => `<td>${p[0]}</td>`).join('')}</tr>
            <tr class="pep-a">${peptide.map((p) => `<td>${p[1]}</td>`).join('')}</tr>
            <tr class="pep-c">${peptide.map((p) => `<td>${p[2]}</td>`).join('')}</tr>
          </tbody>
        </table>
        <figcaption>Il titolo, scritto con l’alfabeto delle proteine e poi in RNA. La O è la pirrolisina, il ventiduesimo amminoacido: alcuni archei la mettono dove quasi tutti gli altri organismi leggono UAG come segnale di fine.${
          haAncora(5, 'eccezioni') ? ` Le eccezioni al codice sono nella <a href="${base}${fileSala(sale[4])}#eccezioni">sala V</a>.` : ''
        }</figcaption>
      </figure>
    </div>
    <div class="ing-lede">
      <p>Nel mito greco le Moire sono tre sorelle con un solo mestiere: una fila il filo della vita, una lo misura, una lo taglia. In poco più di un secolo e mezzo la biologia ha imparato a fare le stesse tre cose con un filo vero, lungo circa due metri e ripiegato nel nucleo di ogni nostra cellula.</p>
      <p>La mostra segue tre fili che si intrecciano: la molecola, il calcolo, la misura. Comincia nel 1865 con i piselli di un frate a Brno e arriva ai fatti di quest’anno. Si può percorrere in ordine, una sala dopo l’altra, oppure entrare dove si vuole.</p>
    </div>
    <p class="ing-vai"><a class="bottone-p" href="${base}${fileSala(sale[0])}">Entra dalla sala I <span aria-hidden="true">→</span></a><a class="bottone-s" href="#pianta">Guarda la pianta</a></p>
  </div>
  ${treccia()}
</header>`;

  // ---------- i tre fili ----------
  const TESTI = {
    mol: 'Di che cosa è fatta l’eredità e come funziona. Dal nucleo delle cellule studiate da Miescher alla doppia elica, dal codice genetico agli enzimi che tagliano e copiano, fino alla correzione di una sola lettera in un genoma che ne ha tre miliardi.',
    calc: 'Come le sequenze sono diventate dati, e i dati programmi. L’atlante di proteine compilato da Margaret Dayhoff, gli allineamenti, le banche dati pubbliche, l’assemblaggio dei genomi, le reti neurali che predicono la forma di una proteina.',
    mis: 'Come si decide se un risultato è vero. La regressione di Galton, i campi sperimentali di Rothamsted, la sperimentazione clinica randomizzata, i ventimila test fatti in un colpo solo, la crisi di riproducibilità e i modi per uscirne.',
  };
  const fili = `
<section class="band carta ing-fili" aria-labelledby="h-fili">
  <div class="wrap">
    <h2 id="h-fili">Tre fili</h2>
    <p class="parte-i">Ogni sala, ogni stazione e ogni evento della cronologia porta il segno dei fili a cui appartiene. I tre segni hanno forme diverse, così si riconoscono anche senza il colore.</p>
    <div class="fili-3">
      ${Object.entries(FILI)
        .map(([k, f]) => {
          const dove = sale.filter((s) => s.fili.includes(k));
          const ne = eventi.filter((e) => (e.fili || []).includes(k)).length;
          return `<article class="filo-c filo-c-${k}">
        <p class="filo-g" aria-hidden="true">${f.glifo}</p>
        <h3>${esc(f.nome)}</h3>
        <p class="et">${esc(f.disciplina)}</p>
        <p>${TESTI[k]}</p>
        <p class="filo-dove"><span class="et">Passa per ${dove.length} sale${ne ? ` · ${num(ne)} ${ne === 1 ? 'evento' : 'eventi'}` : ''}</span>${dove
          .map((s) => `<a class="sw-mini sala-${s.n}" href="${base}${fileSala(s)}" title="${esc(s.titolo)}">${romano(s.n)}</a>`)
          .join('')}</p>
        <a class="filo-segui" href="${base}cronologia.html?filo=${k}">Segui questo filo nella cronologia <span aria-hidden="true">→</span></a>
      </article>`;
        })
        .join('\n      ')}
    </div>
  </div>
</section>`;

  // ---------- la pianta ----------
  const tacche = [];
  for (let a = DA; a <= FINO - 10; a += 20) tacche.push(a);
  const righe = sale
    .map((s) => {
      const fine = s.a >= 2026 ? 2027 : s.a + 1;
      const segni = eventi
        .filter((e) => e.sala === s.n && (e.tier || 2) === 1)
        .map((e) => annoFraz(e.data))
        .filter((a) => a >= s.da && a <= fine)
        .map((a) => `<i style="left:${(((a - s.da) / (fine - s.da)) * 100).toFixed(1)}%"></i>`)
        .join('');
      return `<li><a class="pi-r sala-${s.n}" href="${base}${fileSala(s)}">
        <span class="pi-n" aria-hidden="true">${romano(s.n)}</span>
        <span class="pi-t"><b><span class="vh">Sala ${romano(s.n)}. </span>${esc(s.titolo)}</b><span class="pi-a">${anni(s)} ${glifi(s.fili)}</span></span>
        <span class="pi-b" aria-hidden="true"><span class="pi-bar" style="left:${pos(s.da).toFixed(3)}%;width:${(pos(fine) - pos(s.da)).toFixed(3)}%">${segni}</span></span>
      </a></li>`;
    })
    .join('\n      ');
  const pianta = `
<section class="band carta2 ing-pianta" id="pianta" aria-labelledby="h-pianta">
  <div class="wrap">
    <h2 id="h-pianta">La pianta</h2>
    <p class="parte-i">Le diciassette sale in ordine di tempo, su un asse di anni uguali. La barra dice il periodo che ogni sala copre, i segni al suo interno gli eventi maggiori. Più di metà delle sale sta negli ultimi quarant’anni: la scala è la stessa da un capo all’altro, è la storia che accelera.</p>
    <div class="pianta">
      <div class="pi-asse" aria-hidden="true"><span class="pi-anni">${tacche.map((a) => `<i style="left:${pos(a).toFixed(3)}%">${a}</i>`).join('')}</span></div>
      <ol class="pi-righe">
      ${righe}
      </ol>
    </div>
    <p class="piccolo pi-nota">Le sale si sovrappongono perché le tre discipline corrono in parallelo: mentre a Cambridge si costruisce la doppia elica, a Londra Richard Doll e Austin Bradford Hill chiedono ai medici britannici quanto fumano, per poi seguirli negli anni. La <a href="${base}cronologia.html">cronologia</a> mette tutti gli eventi su un’unica linea e permette di filtrarli per filo.</p>
  </div>
</section>`;

  // ---------- le sale, una per una ----------
  const carte = sale
    .map((s) => {
      const st = conta(s, /<article class="st"/g);
      return `<li><a class="sc sala-${s.n}" href="${base}${fileSala(s)}">
        <span class="sc-m"><span class="sc-n" aria-hidden="true">${romano(s.n)}</span><span class="sc-a">${anni(s)}</span></span>
        <span class="sc-c"><b class="sc-t"><span class="vh">Sala ${romano(s.n)}. </span>${esc(s.titolo)}</b>
        ${s.abstract ? `<span class="sc-x">${s.abstract}</span>` : '<span class="sc-x">In allestimento.</span>'}
        <span class="sc-p">${glifi(s.fili, { nomi: true })}${st ? `<span>${st} stazioni</span>` : ''}${s.reso && s.reso.widget.length ? `<span>${s.reso.widget.length} vetrine</span>` : ''}</span></span>
      </a></li>`;
    })
    .join('\n      ');
  const elenco = `
<section class="band carta ing-sale" aria-labelledby="h-sale">
  <div class="wrap">
    <h2 id="h-sale">Le sale, una per una</h2>
    <p class="parte-i">Ogni sala è dipinta con il colorante o il supporto della sua epoca: il carminio dei citologi, la pellicola delle lastre a raggi X, il bromuro di etidio dei gel, la scala viridis dei grafici di oggi.</p>
    <ol class="sc-l">
      ${carte}
    </ol>
  </div>
</section>`;

  // ---------- come si visita ----------
  const visita = `
<section class="band muro ing-visita" aria-labelledby="h-visita">
  <div class="wrap">
    <h2 id="h-visita">Come si visita</h2>
    <div class="vis-g">
      <div><h3>Stazioni</h3><p>Una sala è una fila di stazioni datate. La data sta nel margine, accanto ai segni dei fili. In testa a ogni sala un nastro mette gli eventi in ordine di tempo.</p></div>
      <div><h3>Vetrine</h3><p>Le fasce scure sono interattive: una lastra di diffrazione da ricalcolare, un allineamento da riempire, una sperimentazione da simulare. Un’etichetta dice sempre se i dati sono calcolati, simulati, reali o storici.</p></div>
      <div><h3>Due livelli</h3><p>Il testo si legge senza formule. I riquadri <em>Per esperti</em> contengono la matematica e i dettagli di metodo; la leva <em>Livello esperto</em>, in alto, li apre tutti insieme.</p></div>
      <div><h3>Fonti</h3><p>I numeri tra parentesi quadre rimandano all’articolo originale. Il segno ✓ indica un DOI controllato sul registro degli editori. Come è stato fatto, e che cosa resta incerto, è scritto in <a href="${base}metodo.html">Metodo e limiti</a>.</p></div>
      <div><h3>Parole e persone</h3><p>I termini tecnici si aprono con una definizione breve e portano al <a href="${base}glossario.html">glossario</a>. I nomi portano alle <a href="${base}persone.html">schede biografiche</a>.</p></div>
      <div><h3>Per chi guida</h3><p>La leva <em>Per chi guida</em> mostra in ogni sala domande e spunti per accompagnare un gruppo o una classe. Con i tasti ← e → si passa da una sala all’altra.</p></div>
    </div>
  </div>
</section>`;

  // ---------- attraverso le sale ----------
  const N = (n, uno, molti) => `${num(n)} ${n === 1 ? uno : molti}`;
  const attraverso = `
<section class="band carta ing-attr" aria-labelledby="h-attr">
  <div class="wrap">
    <h2 id="h-attr">Attraverso le sale</h2>
    <ul class="attr-l">
      <li><a href="${base}cronologia.html"><b>Cronologia</b><span class="attr-n">${N(eventi.length, 'evento', 'eventi')}</span><span>Tutte le date su una linea sola, dal 1865 a oggi, da filtrare per filo e per importanza.</span></a></li>
      <li><a href="${base}persone.html"><b>Persone</b><span class="attr-n">${N(persone.size, 'scheda', 'schede')}</span><span>Chi ha fatto che cosa, compreso chi il nome sull’articolo non l’ha avuto.</span></a></li>
      <li><a href="${base}glossario.html"><b>Glossario</b><span class="attr-n">${N(glossario.size, 'voce', 'voci')}</span><span>Le parole dei tre mestieri, con il termine inglese e la sala in cui compaiono.</span></a></li>
      <li><a href="${base}fonti.html"><b>Fonti</b><span class="attr-n">${N(tutteRif.length, 'riferimento', 'riferimenti')}</span><span>La bibliografia completa. ${num(nDoiOk)} DOI sono stati controllati uno per uno su Crossref.</span></a></li>
      <li><a href="${base}cerca.html"><b>Cerca</b><span class="attr-n">in tutte le sale</span><span>Una parola, un nome o un anno: la ricerca guarda nel testo delle stazioni, nella cronologia, nelle persone e nel glossario.</span></a></li>
      <li><a href="${base}metodo.html"><b>Metodo e limiti</b><span class="attr-n">come è fatta</span><span>Che cosa è verificato e come, che cosa è una simulazione, dove la storia è contesa, che cosa manca.</span></a></li>
    </ul>
    <p class="piccolo attr-conto">In tutto ${N(scritte.length, 'sala', 'sale')}, ${N(nStazioni, 'stazione', 'stazioni')}, ${N(nVetrine, 'vetrina interattiva', 'vetrine interattive')} e circa ${num(Math.round(nParole / 1000) * 1000)} parole. La mostra è un sito statico: funziona anche aperta da disco, senza rete.</p>
  </div>
</section>`;

  return pagina({
    base,
    classe: 'trasversale ingresso',
    voce: 'pianta',
    corpo: testa + fili + pianta + elenco + visita + attraverso,
  });
}
