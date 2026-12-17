// @richiede allinea
/* Sala VII. Un albero da venti citocromi c.
   Dati reali: le sequenze del citocromo c di venti specie, da UniProtKB/Swiss-Prot (numeri di accesso nella tabella
   qui sotto; controllate su rest.uniprot.org nel dicembre 2026). La metionina iniziale è quella registrata in UniProt.
   Il browser allinea ogni coppia con la programmazione dinamica (uguale +2, diverso −1, lacuna −3) e conta le
   posizioni con amminoacidi diversi, senza contare le lacune né correggere per le sostituzioni multiple.
   Poi costruisce l'albero con UPGMA (Sokal e Michener 1958) o neighbor joining (Saitou e Nei 1987). */
(function () {
  'use strict';
  const M = window.Moire;
  const { h, s, num } = M;
  // [nome, specie, accesso UniProt, sequenza]
  const CIT = [
    ["Uomo", "Homo sapiens", "P99999", 'MGDVEKGKKIFIMKCSQCHTVEKGGKHKTGPNLHGLFGRKTGQAPGYSYTAANKNKGIIWGEDTLMEYLENPKKYIPGTKMIFVGIKKKEERADLIAYLKKATNE'],
    ["Macaco", "Macaca mulatta", "P00002", 'MGDVEKGKKIFIMKCSQCHTVEKGGKHKTGPNLHGLFGRKTGQAPGYSYTAANKNKGITWGEDTLMEYLENPKKYIPGTKMIFVGIKKKEERADLIAYLKKATNE'],
    ["Cavallo", "Equus caballus", "P00004", 'MGDVEKGKKIFVQKCAQCHTVEKGGKHKTGPNLHGLFGRKTGQAPGFTYTDANKNKGITWKEETLMEYLENPKKYIPGTKMIFAGIKKKTEREDLIAYLKKATNE'],
    ["Asino", "Equus asinus", "P68097", 'MGDVEKGKKIFVQKCAQCHTVEKGGKHKTGPNLHGLFGRKTGQAPGFSYTDANKNKGITWKEETLMEYLENPKKYIPGTKMIFAGIKKKTEREDLIAYLKKATNE'],
    ["Maiale", "Sus scrofa", "P62895", 'MGDVEKGKKIFVQKCAQCHTVEKGGKHKTGPNLHGLFGRKTGQAPGFSYTDANKNKGITWGEETLMEYLENPKKYIPGTKMIFAGIKKKGEREDLIAYLKKATNE'],
    ["Cane", "Canis lupus familiaris", "P00011", 'MGDVEKGKKIFVQKCAQCHTVEKGGKHKTGPNLHGLFGRKTGQAPGFSYTDANKNKGITWGEETLMEYLENPKKYIPGTKMIFAGIKKTGERADLIAYLKKATKE'],
    ["Coniglio", "Oryctolagus cuniculus", "P00008", 'MGDVEKGKKIFVQKCAQCHTVEKGGKHKTGPNLHGLFGRKTGQAVGFSYTDANKNKGITWGEDTLMEYLENPKKYIPGTKMIFAGIKKKDERADLIAYLKKATNE'],
    ["Canguro", "Macropus giganteus", "P00014", 'MGDVEKGKKIFVQKCAQCHTVEKGGKHKTGPNLNGIFGRKTGQAPGFTYTDANKNKGIIWGEDTLMEYLENPKKYIPGTKMIFAGIKKKGERADLIAYLKKATNE'],
    ["Pollo", "Gallus gallus", "P67881", 'MGDIEKGKKIFVQKCSQCHTVEKGGKHKTGPNLHGLFGRKTGQAEGFSYTDANKNKGITWGEDTLMEYLENPKKYIPGTKMIFAGIKKKSERVDLIAYLKDATSK'],
    ["Piccione", "Columba livia", "P00021", 'MGDIEKGKKIFVQKCSQCHTVEKGGKHKTGPNLHGLFGRKTGQAEGFSYTDANKNKGITWGEDTLMEYLENPKKYIPGTKMIFAGIKKKAERADLIAYLKQATAK'],
    ["Anatra", "Anas platyrhynchos", "P00020", 'MGDVEKGKKIFVQKCSQCHTVEKGGKHKTGPNLHGLFGRKTGQAEGFSYTDANKNKGITWGEDTLMEYLENPKKYIPGTKMIFAGIKKKSERADLIAYLKDATAK'],
    ["Pinguino reale", "Aptenodytes patagonicus", "P00017", 'MGDIEKGKKIFVQKCSQCHTVEKGGKHKTGPNLHGIFGRKTGQAEGFSYTDANKNKGITWGEDTLMEYLENPKKYIPGTKMIFAGIKKKSERADLIAYLKDATSK'],
    ["Tartaruga azzannatrice", "Chelydra serpentina", "P00022", 'MGDVEKGKKIFVQKCAQCHTVEKGGKHKTGPNLNGLIGRKTGQAEGFSYTEANKNKGITWGEETLMEYLENPKKYIPGTKMIFAGIKKKAERADLIAYLKDATSK'],
    ["Serpente a sonagli", "Crotalus adamanteus", "P68517", 'MGDVEKGKKIFSMKCGTCHTVEEGGKHKTGPNLHGLFGRKTGQAVGYSYTAANKNKGIIWGDDTLMEYLENPKKYIPGTKMVFTGLKSKKERTDLIAYLKEATAK'],
    ["Tonnetto striato", "Katsuwonus pelamis", "P00025", 'MGDVAKGKKTFVQKCAQCHTVENGGKHKVGPNLWGLFGRKTGQAEGYSYTDANKSKGIVWNENTLMEYLENPKKYIPGTKMIFAGIKKKGERQDLVAYLKSATS'],
    ["Mosca delle corna", "Haematobia irritans", "P00035", 'MGVPAGDVEKGKKIFVQRCAQCHTVEAGGKHKVGPNLHGLFGRKTGQAAGFAYTNANKAKGITWQDDTLFEYLENPKKYIPGTKMIFAGLKKPNERGDLIAYLKSATK'],
    ["Falena dell’ailanto", "Samia cynthia", "P00037", 'MGVPAGNAENGKKIFVQRCAQCHTVEAGGKHKVGPNLHGFYGRKTGQAPGFSYSNANKAKGITWGDDTLFEYLENPKKYIPGTKMVFAGLKKANERADLIAYLKESTK'],
    ["Neurospora", "Neurospora crassa", "P00048", 'MGFSAGDSKKGANLFKTRCAQCHTLEEGGGNKIGPALHGLFGRKTGSVDGYAYTDANKQKGITWDENTLFEYLENPKKYIPGTKMAFGGLKKDKDRNDIITFMKEATA'],
    ["Lievito di birra", "Saccharomyces cerevisiae", "P00044", 'MTEFKAGSAKKGATLFKTRCLQCHTVEKGGPHKVGPNLHGIFGRHSGQAEGYSYTDANIKKNVLWDENNMSEYLTNPKKYIPGTKMAFGGLKKEKDRNDLITYLKKACE'],
    ["Lievito Pichia", "Pichia kudriavzevii", "P00041", 'PAPFEQGSAKKGATLFKTRCAQCHTIEAGGPHKVGPNLHGIFSRHSGQAEGYSYTDANKRAGVEWAEPTMSDYLENPKKYIPGTKMAFGGLKKAKDRNDLVTYMLEASK'],
  ];
  const CORTO = ["Uomo", "Mac", "Cav", "Asin", "Maia", "Cane", "Coni", "Cang", "Poll", "Picc", "Anat", "Ping", "Tart", "Serp", "Tonn", "Mosc", "Fale", "Neur", "Sacc", "Pich"];
  const N = CIT.length;

  M.stile('07-albero', `
.ab-svg{display:block;width:100%;height:auto}
.ab-svg .ramo{fill:none;stroke:var(--w-riga);stroke-width:1.4;stroke-linecap:round}
.ab-svg .ramo.on{stroke:var(--w-fg);stroke-width:2}
.ab-svg .ramo.nuovo{stroke:var(--w-acc);stroke-width:3}
.ab-svg .fo{fill:var(--w-fg2)}
.ab-svg .fo.on{fill:var(--w-fg)}
.ab-svg .fo.nuovo{fill:var(--w-acc);font-weight:700}
.ab-svg .cel{stroke:none}
.ab-svg .sel{fill:none;stroke:var(--w-acc);stroke-width:1.6}
.ab-svg .w-txt{font:500 calc(11.5px * var(--zoom,1)) var(--mono);fill:var(--w-fg2)}
.ab-svg .fo.w-txt{font:500 calc(12.5px * var(--zoom,1)) var(--testo)}
.ab-esito{font-size:15.5px;line-height:1.45;margin:0}
.ab-esito b{color:var(--w-acc)}
.ab-bott{display:flex;flex-wrap:wrap;gap:8px}
`);

  // la tabella delle distanze, calcolata una volta sola
  let D = null;
  function distanze() {
    if (D) return D;
    const A = M.allinea;
    D = Array.from({ length: N }, () => new Array(N).fill(0));
    for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) {
      const r = A.differenze(CIT[i][3], CIT[j][3], { uguale: 2, diverso: -1, gap: -3 });
      D[i][j] = D[j][i] = r.diversi;
    }
    return D;
  }
  // zoom del testo quando l'SVG si restringe, come in M.grafico
  function zoom(svg, w) {
    if (!('ResizeObserver' in window)) return;
    new ResizeObserver(([e]) => {
      const largo = e.contentRect.width;
      if (largo > 0) svg.style.setProperty('--zoom', Math.max(1, Math.min(1.4, w / largo)).toFixed(2));
    }).observe(svg);
  }

  M.widget('07-albero', (el) => {
    const A = M.allinea;
    const D = distanze();
    const stato = { metodo: 'nj', passo: N - 1 };
    let alb = null, disegno = null, passi = [];

    const W = 480, DY = 24, H = DY * N + 56, X0 = 16, XL = 270; // area dell'albero: da X0 a XL, etichette a destra
    const svgA = s('svg', { class: 'ab-svg', viewBox: `0 0 ${W} ${H}`, role: 'img', style: { maxWidth: '560px' } });
    zoom(svgA, W);
    const C = 15, ML = 46, MT = 40, WM = ML + C * N + 30, HM = MT + C * N + 8;
    const svgM = s('svg', { class: 'ab-svg', viewBox: `0 0 ${WM} ${HM}`, role: 'img', style: { maxWidth: '420px', margin: '0 auto' } });
    zoom(svgM, WM);
    const esito = h('p', { class: 'ab-esito', 'aria-live': 'polite' });
    const let_ = M.letture([{ id: 'n', etichetta: 'passo' }, { id: 'd', etichetta: 'distanza della coppia unita' }, { id: 'h', etichetta: 'uomo–lievito di birra' }]);

    // la matrice: una volta sola, con le caselle colorate dalla distanza
    const maxD = Math.max(...D.flat());
    const celle = [];
    for (let i = 0; i < N; i++) {
      svgM.append(s('text', { class: 'w-txt', x: ML - 5, y: MT + C * i + C * 0.72, 'text-anchor': 'end', text: CORTO[i] }));
      const t = s('text', { class: 'w-txt', x: 0, y: 0, 'text-anchor': 'start', transform: `translate(${ML + C * i + C * 0.7} ${MT - 4}) rotate(-60)`, text: CORTO[i] });
      svgM.append(t);
      celle[i] = [];
      for (let j = 0; j < N; j++) {
        const r = s('rect', { class: 'cel', x: ML + C * j + 0.5, y: MT + C * i + 0.5, width: C - 1, height: C - 1, rx: 2 });
        r.style.fill = `color-mix(in srgb, var(--w-acc) ${Math.round((100 * D[i][j]) / maxD)}%, transparent)`;
        r.append(s('title', { text: `${CIT[i][0]} – ${CIT[j][0]}: ${D[i][j]} amminoacidi diversi` }));
        svgM.append(r);
        celle[i][j] = r;
      }
    }
    const selG = s('g');
    svgM.append(selG);
    svgM.setAttribute('aria-label', `Tabella delle distanze tra i citocromi c di ${N} specie: numero di amminoacidi diversi, da 0 a ${maxD}. Uomo e macaco differiscono in ${D[0][1]} posizione, uomo e lievito di birra in ${D[0][18]}.`);
    let_.imposta('h', `${D[0][18]} amminoacidi`);

    function costruisci() {
      alb = stato.metodo === 'upgma' ? A.upgma(D) : A.nj(D);
      passi = alb.passi;
      const radicato = stato.metodo === 'upgma' ? { figli: alb.figli, radice: alb.radice } : A.radiceAMeta(alb);
      const disp = A.disposizione(radicato.figli, radicato.radice);
      const foglie = new Map(); // nodo -> insieme di foglie sotto
      const raccogli = (x) => { const ff = radicato.figli[x]; const f = ff ? ff.flatMap(([c]) => raccogli(c)) : [x]; foglie.set(x, f); return f; };
      raccogli(radicato.radice);
      disegno = { ...radicato, disp, foglie };
    }

    function disegna() {
      const { figli, radice, disp, foglie } = disegno;
      const maxP = Math.max(...[...disp.prof.values()]);
      const sx = (XL - X0) / maxP, y = (v) => 30 + DY * v;
      const k = Math.min(stato.passo, passi.length);
      // insiemi di foglie già unite e la coppia dell'ultimo passo
      const gruppi = passi.slice(0, k).map((p) => new Set(p.membri[0].concat(p.membri[1])));
      if (stato.metodo === 'nj' && k === passi.length) gruppi.push(new Set(Array.from({ length: N }, (_, i) => i)));
      const ultimo = k ? new Set(passi[k - 1].membri[0].concat(passi[k - 1].membri[1])) : null;
      // un ramo sta nel sottoalbero che collega un gruppo se separa foglie del gruppo da entrambe le parti
      const dentro = (gr, figlio) => { const sotto = foglie.get(figlio); let a = 0; for (const f of sotto) if (gr.has(f)) a++; return a > 0 && a < gr.size; };
      svgA.replaceChildren();
      const g = s('g');
      for (const [p, ff] of Object.entries(figli)) {
        const px = X0 + sx * disp.prof.get(+p);
        const ys = ff.map(([c]) => y(disp.y.get(c)));
        // tratto verticale del nodo, poi un tratto orizzontale per figlio
        for (const [c] of ff) {
          const on = gruppi.some((gr) => dentro(gr, c));
          const nuovo = ultimo && dentro(ultimo, c);
          const cls = 'ramo' + (nuovo ? ' nuovo' : on ? ' on' : '');
          const cy = y(disp.y.get(c)), cx = X0 + sx * disp.prof.get(c);
          g.append(s('path', { class: cls, d: `M${px.toFixed(1)} ${cy.toFixed(1)}H${cx.toFixed(1)}` }));
          const yp = y(disp.y.get(+p));
          g.append(s('path', { class: cls, d: `M${px.toFixed(1)} ${yp.toFixed(1)}V${cy.toFixed(1)}` }));
        }
        void ys;
      }
      for (const f of disp.ordine) {
        const on = gruppi.some((gr) => gr.has(f)), nuovo = ultimo && ultimo.has(f);
        g.append(s('text', { class: 'fo w-txt' + (nuovo ? ' nuovo' : on ? ' on' : ''), x: X0 + sx * disp.prof.get(f) + 6, y: y(disp.y.get(f)) + 4.5, text: CIT[f][0] }));
      }
      // scala: 5 differenze
      const yS = H - 12;
      g.append(s('path', { class: 'ramo on', d: `M${X0} ${yS}h${(5 * sx).toFixed(1)}` }));
      g.append(s('text', { class: 'w-txt', x: X0 + 5 * sx + 6, y: yS + 4, text: stato.metodo === 'upgma' ? '5 (metà delle differenze)' : '5 differenze' }));
      svgA.append(g);
      // la matrice: bordo sulle caselle della coppia unita
      selG.replaceChildren();
      if (k) {
        const [ga, gb] = passi[k - 1].membri;
        for (const i of ga) for (const j of gb) {
          selG.append(s('rect', { class: 'sel', x: ML + C * j + 0.5, y: MT + C * i + 0.5, width: C - 1, height: C - 1, rx: 2 }));
          selG.append(s('rect', { class: 'sel', x: ML + C * i + 0.5, y: MT + C * j + 0.5, width: C - 1, height: C - 1, rx: 2 }));
        }
      }
      // letture e verdetto
      let_.imposta('n', `${k} su ${passi.length}`);
      const nomi = (m) => (m.length <= 3 ? m.map((i) => CIT[i][0]).join(', ') : `${m.length} specie (${CIT[m[0]][0]}…)`);
      if (!k) {
        let_.imposta('d', '–');
        esito.innerHTML = 'Le venti specie sono ancora separate. Ogni passo unisce due gruppi.';
      } else {
        const p = passi[k - 1];
        let_.imposta('d', `${num(p.valore, p.valore % 1 ? 1 : 0)} amminoacidi`);
        const perche = stato.metodo === 'upgma'
          ? 'sono i due gruppi più vicini: la distanza tra gruppi è la media delle distanze tra le loro specie'
          : 'non sono per forza i più vicini, ma quelli che rendono minimo il criterio Q, che tiene conto della distanza di ciascuno da tutti gli altri';
        esito.innerHTML = k < passi.length
          ? `Passo ${k}: si uniscono <b>${nomi(p.membri[0])}</b> e <b>${nomi(p.membri[1])}</b>; ${perche}.`
          : stato.metodo === 'upgma'
            ? 'Albero finito. UPGMA presuppone l’orologio: guarda dove finiscono i primati, il cui citocromo c ha accumulato più differenze, e il serpente a sonagli.'
            : 'Albero finito, senza radice: qui è appeso a metà del cammino più lungo. I mammiferi stanno insieme; il serpente a sonagli, con un citocromo c molto cambiato, finisce lontano dagli altri rettili.';
      }
      svgA.setAttribute('aria-label', `Albero ${stato.metodo === 'upgma' ? 'UPGMA' : 'neighbor joining'} dei citocromi c, dopo ${k} passi su ${passi.length}. Ordine delle foglie dall’alto: ${disp.ordine.map((f) => CIT[f][0]).join(', ')}.`);
    }

    const metodo = M.scelta({ etichetta: 'Metodo', valore: stato.metodo, opzioni: [{ v: 'upgma', t: 'UPGMA' }, { v: 'nj', t: 'Neighbor joining' }], su: (v) => { stato.metodo = v; costruisci(); stato.passo = 0; disegna(); } });
    const bPasso = M.bottone('Un passo', () => { if (stato.passo < passi.length) stato.passo++; disegna(); }, { pieno: true });
    const bIndietro = M.bottone('Indietro', () => { if (stato.passo > 0) stato.passo--; disegna(); });
    const bTutto = M.bottone('Tutti i passi', () => { stato.passo = passi.length; disegna(); });

    el.append(
      M.due(
        h('div', {},
          M.palco(h('p', { class: 'w-titolo', style: { padding: '14px 14px 0' }, text: 'L’albero' }), svgA,
            h('p', { class: 'w-titolo', style: { padding: '6px 14px 0' }, text: 'Le distanze: amminoacidi diversi' }), svgM),
          h('p', { class: 'w-dida', html: 'Rami scuri: i gruppi già formati; rami colorati e caselle bordate: l’ultima unione. Passa sopra una casella per leggere la distanza.' })),
        M.pannello(metodo.el, h('div', { class: 'ab-bott' }, bPasso, bIndietro, bTutto), let_.el, esito)
      ),
      M.nota(`Sequenze di UniProtKB/Swiss-Prot: ${CIT.map((c) => `${c[0]} <em>${c[1]}</em> ${c[2]}`).join('; ')}. Distanze calcolate dal browser.`)
    );
    costruisci();
    disegna();
  });
})();
