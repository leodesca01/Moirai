# Come si scrive una sala

Questa cartella contiene tutto ciò da cui `build.mjs` costruisce la mostra. Una sala è fatta di quattro cose:

| File | Che cos'è |
|---|---|
| `sale/NN.html` | il testo della sala, in HTML con poche etichette su misura |
| `sale/NN.data.mjs` | i dati: scheda, eventi della cronologia, persone, fonti, glossario |
| `widgets/NN-nome.js` | le vetrine interattive (una per file) |
| `figure/NN-nome.svg` | le figure disegnate; se sono geometriche le genera `tools/figure/NN.mjs` |

La sala IV (`04.*`) è il campione: in caso di dubbio si fa come lì.

```
node build.mjs --sala=7                                  costruisce (stampa gli avvisi: vanno portati a zero)
NODE_USE_ENV_PROXY=1 node tools/verifica-doi.mjs --sala=7 --dettagli   controlla i DOI della sala su Crossref
NODE_USE_ENV_PROXY=1 node tools/verifica-doi.mjs --cerca="Needleman Wunsch 1970 general method"   trova un DOI
node tools/controlli.mjs --sala=7 --foto=CARTELLA        collegamenti, console, vetrine, resa a 1280 e 390 px
```

## La voce

Una mostra divulgativa: curiosa, precisa, senza enfasi. Si rivolge a un adulto colto che non è del mestiere, e un livello più sotto (negli approfondimenti) a chi il mestiere lo fa.

- Italiano. Racconto al presente storico («Nel 1951 Franklin arriva al King’s»), frasi brevi, un fatto per frase.
- Niente lineette lunghe usate come inciso, niente punti esclamativi, niente aggettivi da comunicato («rivoluzionario», «straordinario», «incredibile»). Poche domande retoriche. Si evita la formula «non è X, è Y».
- Ogni affermazione che non sia nozione comune ha una fonte. Prima la fonte primaria (l’articolo originale), poi una storia o una rassegna affidabile. Le date sono precise quanto le fonti permettono, giorno compreso.
- Il merito va dato con cura: dottorandi, tecnici, programmatrici, chi ha fatto il lavoro e non ha avuto il nome. Le storie contese si raccontano con i fatti accertati, le versioni e ciò che resta discusso. I lati in ombra (eugenetica, consenso, brevetti, frodi) non si saltano.
- Le citazioni tra virgolette si usano solo se il testo originale è certo; si traducono in italiano e si dà la fonte.
- Numeri all’italiana: `5.386 basi`, `3,4 ångström`, `5 × 10⁻⁸`. Nomi di specie in `<em>`.
- Ogni sala finisce su ciò che ancora manca: è il passaggio alla sala successiva (`meta.eredita`).
- Si distingue sempre ciò che è dimostrato da ciò che è promessa, soprattutto nelle sale sul presente. Le cifre recenti portano l’anno.

Misure di una sala: 3.000–4.500 parole, 10–16 stazioni in 3–4 parti, 2–3 vetrine, 2–4 figure, 4–7 approfondimenti per esperti, 1–3 note a margine, 25–40 fonti, 14–24 eventi.

## Il testo: `sale/NN.html`

```html
<parte id="copia" titolo="Dimostrare la copia" intro="Una o due frasi che dicono che cosa succede in questa parte.">

<stazione id="meselson-stahl" quando="1957–1958" fili="mol mis" titolo="Azoto pesante">
<p>Testo. {p:meselson|Matthew Meselson} e {p:stahl|Franklin Stahl} coltivano batteri… con l’{g:isotopo|isotopo} pesante.[[meselson1958]]</p>

<margine titolo="Intanto">Nota breve (meno di 45 parole) che sugli schermi larghi sta nel margine destro. Va scritta PRIMA del paragrafo che deve affiancare e deve reggersi da sola.</margine>
<p>Altro paragrafo. Rimando a un’altra sala: {s:7|sala VII} oppure {s:7#blast|BLAST}.</p>

<esperti titolo="Le frazioni attese in una coltura che cresce">
<p>Qui le formule vere: \( f = 2^{1-t} \) in linea, oppure in evidenza:</p>
\[ I_l(R) \propto \sum_n J_n^2(2\pi R r) \]
</esperti>

<nota tipo="contesa" titolo="Furto o normale circolazione dei dati?">
<p>I fatti, le versioni, che cosa resta discusso.[[cobb2023]]</p>
</nota>

<fig src="04-elica" alt="Descrizione completa per chi non vede la figura." larga>Didascalia, anche con fonti.[[wing1980]]</fig>

<numeri>
<numero v="34" u="ångström">La lunghezza di un giro completo.</numero>
</numeri>

<citazione di="Watson e Crick, 1953" fonte="watson1953a">Testo della citazione, tradotto.</citazione>

<cue>Suggerimento per chi accompagna un gruppo: una domanda da fare, un gesto, dove fermarsi.</cue>
</stazione>

</parte>

<vetrina id="centrifuga" titolo="Tre ipotesi, una centrifuga" dati="storici">
<p>Due o tre righe: che cosa si può fare e che cosa guardare.</p>
<widget nome="04-meselson-stahl"></widget>
<ul><li><b>Che cosa notare</b>: …</li></ul>
<esperti titolo="…">…</esperti>
</vetrina>
```

- `<parte>` è una fascia chiara che contiene stazioni; `<vetrina>` è una fascia scura e sta **fuori** dalle parti, tra una parte e l’altra.
- `fili` di una stazione: `mol` (la molecola, biologia molecolare), `calc` (il calcolo, bioinformatica), `mis` (la misura, biostatistica).
- `nota tipo=`: `merito` (a chi va il merito), `contesa` (storia contesa), `ombra` (il lato in ombra), `dettaglio`, `oggi` (che cosa è diventato).
- `dati=` di una vetrina dice onestamente che cosa si sta guardando: `calcolati` (un calcolo esatto fatto dal browser), `simulati` (estrazioni casuali: nel testo si dice che cosa si simula e con quali parametri), `reali` (dati pubblicati, incorporati: si cita la fonte), `storici` (numeri ripresi da una pubblicazione storica: si cita la fonte).
- `fig`: larghezza della colonna; `larga` fino a 920 px; `stretta` 420 px. L’`alt` è obbligatorio e descrive ciò che la figura mostra.
- Gli id delle stazioni sono parole minuscole con trattini, stabili: altre sale e la cronologia puntano lì.
- Formule: LaTeX tra `\( \)` e `\[ \]`, convertito in MathML da Temml al momento del build. Nei file `.html` le barre rovesciate si scrivono normalmente.
- Tabelle: `<div class="tab-s"><table class="tab"><caption>…</caption>…</table></div>`; celle numeriche con `class="n"`.
- Sequenze: `<span class="seq">ATG…</span>`; basi colorate con `<span class="nA">A</span>` ecc.

## I dati: `sale/NN.data.mjs`

```js
export default {
  meta: {
    abstract: 'Tre frasi: da dove si parte, che cosa succede, che cosa resta aperto.',
    firma: '07-firma',            // figura SVG appesa alla parete, oppure 'widget:07-nome' (il widget riceve opz.modo === 'firma')
    protagonisti: ['dayhoff', 'needleman'],
    parole: ['allineamento', 'matrice di sostituzione'],
    ereditaTitolo: 'Che cosa esce da questa sala',
    eredita: '<p>Che cosa è stato conquistato e che cosa manca: il gancio verso la sala successiva.</p>',
  },
  eventi: [
    { id: 'needleman-wunsch', data: '1970-03', quando: 'marzo 1970', titolo: 'Needleman e Wunsch: l’allineamento globale',
      testo: 'Una o due frasi complete, comprensibili anche fuori dalla sala.', fili: ['calc'], tier: 1,
      persone: ['needleman', 'wunsch'], ancora: 'needleman-wunsch', rif: ['needleman1970'] },
  ],
  persone: [
    { id: 'dayhoff', nome: 'Margaret Oakley Dayhoff', nascita: 1925, morte: 1983, paese: 'Stati Uniti', fili: ['calc'],
      ruolo: 'Chimica fisica, pioniera della bioinformatica', bio: 'Due o tre frasi.', nobel: 'per la Chimica 1980' /* solo se c’è */ },
  ],
  rif: [
    { k: 'needleman1970', autori: 'Needleman S.B., Wunsch C.D.', anno: 1970, titolo: 'A general method applicable to the search for similarities in the amino acid sequence of two proteins',
      sede: 'Journal of Molecular Biology', vol: 48, num: 3, pagine: '443–453', doi: '10.1016/0022-2836(70)90057-4', tipo: 'primaria',
      nota: 'Una riga: perché conta, o un’avvertenza.' },
    { k: 'judson1979', autori: 'Judson H.F.', anno: 1979, titolo: 'The Eighth Day of Creation', editore: 'Simon & Schuster', tipo: 'libro' },
    { k: 'nhgri-costi', ente: 'National Human Genome Research Institute', anno: 2023, titolo: 'DNA Sequencing Costs: Data', url: 'https://www.genome.gov/…', tipo: 'dati', consultato: 'dicembre 2026' },
  ],
  glossario: [
    { id: 'allineamento', termine: 'Allineamento', en: 'alignment', def: 'Una o due frasi piane.', piu: 'Facoltativo: una riga in più per chi vuole.' },
  ],
};
```

- `data` di un evento: `'1953'`, `'1953-04'` o `'1953-04-25'`. `tier`: 1 per le 3–5 pietre miliari della sala (compaiono nella pianta d’ingresso), 2 normale, 3 minore. `ancora` è l’id di una stazione, di una parte o di una vetrina della sala.
- `tipo` di una fonte: `primaria`, `rassegna`, `storia`, `dati`, `libro`, `web`. Chi non ha DOI può avere `url` o `pmid`.
- **Chiavi.** Persone: cognome minuscolo senza accenti (`franklin`, `nusslein-volhard`); per gli omonimi `smith-hamilton`, `smith-michael`. Fonti: primo cognome e anno (`watson1953a`). Glossario: il termine italiano con trattini. Le stesse chiavi valgono in tutta la mostra: se una persona, una fonte o una voce esiste già in un’altra sala (`grep -n "id: 'crick'" src/sale/*.data.mjs`) si usa quella senza ridefinirla; se la si ridefinisce vince la prima sala e il build segnala le discordanze.
- Ogni DOI va controllato con `tools/verifica-doi.mjs`: il build mette il segno ✓ solo ai DOI il cui titolo, anno e primo autore coincidono con il registro. Nessun DOI scritto a memoria senza controllo. Con `--dettagli` lo strumento segnala anche volume e pagine discordanti.

## Le vetrine: `widgets/NN-nome.js`

```js
// @richiede stat            (facoltativo: librerie di src/js/lib da caricare prima, separate da spazi)
/* Sala VII. Che cosa mostra la vetrina, con quali dati, e la fonte dei numeri. */
(function () {
  'use strict';
  const M = window.Moire;
  const { h, s, num } = M;
  M.stile('07-nome', `.xx-griglia{…}`);        // CSS proprio della vetrina, con un prefisso proprio
  M.widget('07-nome', (el, opz) => {
    // el è il contenitore; opz sono gli attributi di <widget …>
    const g = M.grafico({ x: { dom: [0, 10], etichetta: 'generazioni' }, y: { dom: [0, 1] }, titolo: 'Descrizione del grafico' });
    const curva = g.linea(punti, { stroke: 'var(--w-acc)' });
    const n = M.cursore({ etichetta: 'Campione', min: 10, max: 1000, passo: 10, valore: 100, su: aggiorna });
    const letture = M.letture([{ id: 'p', etichetta: 'valore p' }]);
    el.append(M.due(M.palco(g.svg), M.pannello(n.el, letture.el, M.nota('Una riga che dice che cosa si sta guardando.'))));
    function aggiorna() { … letture.imposta('p', M.sci(p)); }
    aggiorna();
  });
})();
```

La cassetta degli attrezzi (`src/js/moire.js`):

- elementi: `h(tag, attributi, …figli)`, `s(tag, attributi, …figli)` per SVG; attributi speciali `class`, `text`, `html`, `style: {}`, `on: { click }`
- numeri: `num(x, cifre)` all’italiana, `sci(x)` per `3,2 × 10⁻⁸`
- caso: `rng(seme)` restituisce un generatore ripetibile `r()`; `normale(r)`, `poisson(r, λ)`, `binomiale(r, n, p)`
- comandi: `cursore({etichetta, min, max, passo, valore, formato, su})`, `scelta({etichetta, opzioni: [{v, t}], valore, su})`, `bottone(testo, su, {pieno})`, `campo({etichetta, valore, su, righe})`, `menu({…})`; restituiscono `{ el, valore }`, tranne `bottone`, che restituisce direttamente l’elemento. `M.grafico` ha domini fissi: per cambiarli si ricostruisce il grafico
- impaginazione: `due(palco, pannello, {pari})`, `palco(…)`, `pannello(…)`, `letture([{id, etichetta}])` con `.imposta(id, testo)`, `nota(html)`
- disegno: `tela(w, h)` restituisce `{canvas, ctx}` già pronto per gli schermi ad alta densità; `grafico({x: {dom, log, etichetta, tacche, fmt}, y: {…}, titolo})` restituisce `{svg, X, Y, g, linea(punti, attributi)}`; `tacche(a, b, n)`
- `anima(el, passo)` restituisce `{via(), ferma()}`: gira solo mentre la vetrina è in vista
- `ridotto` è vero se chi guarda ha chiesto meno movimento: in quel caso niente animazioni automatiche
- `stat` (con `// @richiede stat`): `pNorm, codaNorm, qNorm, pT, p2T, pChi2, codaChi2, pF, dBinom, pBinom, dPois, dBinNeg, dBeta, pBeta, dIper, fisher(a,b,c,d), chi2Tabella, chi2Adatta, media, varianza, devst, quantile, correlazione, retta, tDue, istogramma, mescola, ricampiona, bh, gammaCasuale, betaCasuale`

Regole:

1. Nessuna libreria esterna, nessuna richiesta di rete: tutto deve funzionare aprendo il file dal disco.
2. I colori si prendono dalle variabili: `var(--w-fg)` testo, `var(--w-fg2)` testo attenuato, `var(--w-riga)` linee, `var(--w-acc)` accento, `var(--w-bg)` fondo del palco; basi `var(--nA) var(--nC) var(--nG) var(--nT)`; i tre fili `var(--mol-l) var(--calc-l) var(--mis-l)` sulle teche scure. Testi dei grafici: classe `w-txt`.
3. Le simulazioni usano `M.rng(seme)` e offrono un bottone «Nuova estrazione»: lo stesso seme dà sempre lo stesso risultato.
4. Una vetrina insegna una cosa sola, e la dice: comandi a destra, ciò che cambia a sinistra, due o tre numeri che riassumono (`letture`), una riga di verdetto.
5. Deve reggere a 390 px di larghezza (`due` va in colonna da sola), con la tastiera, e con un lettore di schermo: `role="img"` e `aria-label` su tele e grafici.
6. I dati reali o storici incorporati portano nel commento in testa la fonte e la tabella o figura da cui vengono. Non si inventano dati spacciandoli per reali.

## Le figure: `figure/NN-nome.svg`

SVG in linea con `class="figura"` e solo le classi del vocabolario comune (in `css/moire.css`, alla voce «figure disegnate»): linee `fg fg2 fq fq2 fa`, campi `r1 r2 r3 rc ra rm rk rs`, tratti colorati `sa sm sk ss`, basi `A C G T U`, testi `tt ts ta tn`. Così la stessa figura funziona su carta, in una teca scura e appesa alla parete come firma della sala. Niente colori scritti a mano, niente caratteri incorporati, niente immagini raster, niente fotografie. `viewBox` largo 540–640 per la colonna, 920 per le figure `larga`, circa 520×520 per la firma. Le figure geometriche si generano con uno script in `tools/figure/NN.mjs`, così i numeri restano controllabili.

Non si ridisegnano figure protette: si disegna da capo a partire dai dati o dalla geometria.

## Il lavoro: come si porta in fondo una sala

Il piano di ogni sala (taglio, stazioni con gli id pubblici, vetrine, figure, confini, fonti di partenza) è in `src/PIANO.md`. Gli id pubblici vanno creati con quel nome esatto: altre sale, la cronologia e l’ingresso puntano lì.

Più sale si scrivono in parallelo nella stessa cartella. Chi scrive la sala NN tocca solo `src/sale/NN.html`, `src/sale/NN.data.mjs`, `src/widgets/NN-*.js`, `src/figure/NN-*.svg`, `tools/figure/NN.mjs` e, se serve, una libreria propria `src/js/lib/<nome>.js`. I file condivisi (`build.mjs`, `src/lib`, `src/css`, `src/js/moire.js`, `src/js/lib/stat.js`, `src/mostra.mjs`, `src/pagine`) non si toccano: un difetto o una mancanza si segnala nel rapporto finale. Niente commit: li fa il curatore.

Ordine di lavoro, salvando su disco a ogni passo (un’interruzione non deve far perdere niente):

1. `NN.data.mjs` con scheda, eventi, persone, fonti, glossario; `NN.html` con tutte le stazioni. `node build.mjs --sala=NN` fino a zero avvisi per la sala.
2. I DOI: `NODE_USE_ENV_PROXY=1 node tools/verifica-doi.mjs --sala=NN --dettagli` finché sono tutti confermati (`--cerca="autore anno parole del titolo"` per trovarne uno). Le fonti senza DOI hanno editore, oppure `url` con `consultato`, oppure `pmid`.
3. Vetrine e figure.
4. `NODE_PATH=/opt/node-tools/node_modules node tools/controlli.mjs --sala=NN --foto=CARTELLA` e si guardano le immagini a 1280 e a 390 px: sovrapposizioni, etichette tagliate, vetrine che non si capiscono. Si ripete finché i controlli passano.

Accuratezza prima del volume. Ogni data, numero e attribuzione si verifica su una fonte vista davvero: ricerca in rete, oppure `curl` su Crossref, Europe PMC e le pagine degli editori, tenendo solo le righe che servono. Un numero che non si riesce a verificare si dice in modo qualitativo o si toglie. Una vetrina «storici» o «reali» usa i dati veri della fonte citata; se non si recuperano con certezza diventa «simulati» e lo dichiara.

Economia: non si rileggono per intero file grandi, non si stampano pagine web intere, le schermate si guardano una volta per larghezza e poi solo dove si è corretto.

Chiavi condivise: prima di definire una persona, una fonte o una voce di glossario si cerca con `grep` in `src/sale/*.data.mjs` se esiste già, e si riusa quella chiave senza ridefinirla in modo diverso.

Rapporto finale, breve: parole, stazioni, vetrine, figure, fonti e DOI confermati; id pubblici cambiati o aggiunti; fatti non verificati e come sono stati trattati; difetti nei file condivisi.

## Note aggiunte durante il lavoro (17 dicembre 2026)

- `meta.eredita` accetta i rimandi `{s:N|…}` e `{s:N#ancora|…}`; le altre abbreviazioni no (lì si scrive HTML semplice).
- Le etichette delle letture (`M.letture`) non vengono più messe in maiuscolo: solo la prima lettera, e solo se la prima parola è una parola comune di almeno due lettere minuscole. Simboli come r, Aa, pH, tRNA restano come sono scritti.
- Una `<nota>` può stare dentro una `<vetrina>`: prende i colori della teca.
- Il testo degli assi di `M.grafico` cresce da solo quando il grafico si restringe (variabile `--zoom` sull'SVG, tra 1 e 1,6). Chi scrive testo proprio dentro un grafico usi la classe `w-txt`, che segue la stessa regola.
- Le figure statiche su schermi sotto i 640 px non scendono sotto l'80% della loro misura: se non ci stanno scorrono di lato dentro il loro riquadro. Non serve più rimpicciolire i testi delle figure per il telefono.
- Punteggiatura subito dopo una formula in riga (`\( … \),`): resta attaccata alla formula, non va a capo da sola.
- `Moire.stat.qT(p, gl)` dà il quantile della t di Student.
- `node build.mjs --sala=N` non rigenera le pagine trasversali: dopo aver aggiunto persone, voci o fonti si fa un build completo prima dei controlli, altrimenti `#p-…` risulta inesistente.
- `tools/verifica-doi.mjs` tollera una lettera di differenza nel cognome del primo autore (errori del registro), purché titolo e anno coincidano.
- Rimandi con ancora verso sale non ancora scritte: finché la sala non esiste si rimanda alla sala intera (`{s:7|…}`), e si annota l'ancora desiderata nel rapporto finale.
- `M.num` mette il punto anche nelle migliaia di quattro cifre (4.361), come nei testi. Gli anni non vanno passati a `M.num`: si scrivono come sono. Sugli assi di `M.grafico` le tacche che sono tutte anni (interi tra 1000 e 2200) restano senza punto.
- `M.zoom(svg, w, dopo)` imposta `--zoom` su un SVG fatto a mano con larghezza logica `w`, come fa `M.grafico`; il testo con classe `w-txt` o dentro `.w-asse` cresce di conseguenza. `dopo(z)` viene chiamata a ogni cambio, per spostare etichette se serve.
- In `M.grafico` l'etichetta dell'asse y non viene più tagliata: quando lo zoom cresce il disegno si allunga verso l'alto (cambia il `viewBox`). Non serve più alzare `m.t` a mano.
- Gli apici (10⁻⁸, 10¹⁰) prendono tutti lo stesso carattere (STIX Two Math, famiglia «Apici» in testa a tutte le pile): `M.sci` si può usare anche nelle letture.
- `tools/controlli.mjs` dà al massimo cinque minuti a ogni pagina per larghezza (e scorre la pagina solo se ha vetrine): una vetrina bloccata (ciclo infinito) viene segnalata invece di fermare tutto.
- Se il registro Crossref mette in testa un altro primo autore (per esempio un consorzio che nell'articolo è più in basso), si aggiunge alla fonte `autoreRegistro: 'Nome come nel registro'`: gli autori mostrati restano quelli giusti e il verificatore confronta con quel nome.
- I bottoni «Livello esperto» e «Per chi guida» sono stati tolti dalla testata. I riquadri `<esperti>` restano chiusi e si aprono uno per uno; i blocchi `<cue>` vengono ignorati dal build e non vanno più scritti.
