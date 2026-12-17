# Moire

**Storia del filo della vita: la molecola, il calcolo, la misura.**

Una mostra divulgativa in diciassette sale sulla nascita della biologia molecolare, della bioinformatica e della biostatistica, dal 1865 a oggi. Tre fili si intrecciano dall'inizio alla fine:

| | filo | disciplina |
|---|---|---|
| ● | la molecola | biologia molecolare |
| ■ | il calcolo | bioinformatica |
| ▲ | la misura | biostatistica |

## Visitarla

Si apre `index.html` in un browser. Non serve altro: la mostra è un sito statico senza dipendenze, senza richieste di rete e senza tracciamento, e funziona anche da disco.

Per pubblicarla con GitHub Pages: *Settings → Pages → Deploy from a branch*, ramo `main`, cartella `/ (root)`.

## Che cosa c'è

- **Diciassette sale** in ordine di tempo (`sale/`), ognuna dipinta con il colorante o il supporto della sua epoca. Ogni sala è una fila di stazioni datate, con approfondimenti per esperti (formule comprese), note sul merito e sulle storie contese, figure disegnate e vetrine interattive che calcolano nel browser.
- **La pianta** (`index.html`): le sale su un asse di anni uguali.
- **La cronologia** (`cronologia.html`): tutti gli eventi su una linea sola, da filtrare per filo e per importanza.
- **Persone, glossario, fonti**: schede biografiche, le parole dei tre mestieri, la bibliografia completa con i DOI controllati su Crossref.
- **Cerca** (`cerca.html`): ricerca nel testo di tutte le sale.
- **Metodo e limiti** (`metodo.html`): che cosa è verificato e come, che cosa è una simulazione, dove la storia è contesa, che cosa manca, chi ha scritto.

## Com'è fatta

Le pagine nella radice sono generate: non si modificano a mano. Tutto nasce da `src/`.

```
src/
  LEGGIMI.md        come si scrive una sala (voce, formato, schema dei dati, regole)
  PIANO.md          il piano delle diciassette sale
  RILETTURA.md      i punti che gli autori hanno dichiarato non verificati
  rilettura/        l'esito della seconda lettura, sala per sala: fonti viste, correzioni
  mostra.mjs        il registro: sale, colori, fili
  sale/NN.html      il testo di una sala
  sale/NN.data.mjs  scheda, eventi, persone, fonti, glossario della sala
  widgets/          le vetrine interattive, una per file
  figure/           le figure SVG
  lib/              i generatori delle pagine
  js/, css/, fonts/ ciò che il browser carica
  pagine/           il testo di «Metodo e limiti»
tools/
  verifica-doi.mjs  controlla ogni DOI su Crossref (titolo e anno)
  controlli.mjs     collegamenti, console, resa a 1280 e 390 px, vetrine
  contrasto.mjs     contrasto dei colori delle sale
  figure/           i generatori delle figure geometriche
build.mjs           costruisce tutto
```

```
npm install                       una volta sola (serve soltanto temml, per le formule)
node build.mjs                    costruisce la mostra e stampa gli avvisi
node build.mjs --sala=7           solo una sala
node tools/verifica-doi.mjs       controlla i DOI (con NODE_USE_ENV_PROXY=1 dietro un proxy)
node tools/controlli.mjs          controlli su tutte le pagine (richiede Playwright)
node tools/contrasto.mjs          contrasto delle tavolozze
```

Serve Node 22 o successivo. Le formule sono composte in MathML al momento della costruzione; nel browser non gira nessuna libreria.

## Correggere un errore

Il testo di una sala è in `src/sale/NN.html`, i suoi dati in `src/sale/NN.data.mjs`. Dopo la correzione si rilancia `node build.mjs`. Una fonte nuova va aggiunta ai dati della sala con il suo DOI e verificata con `tools/verifica-doi.mjs`.

I limiti dichiarati della mostra sono in `metodo.html`. Il più importante: testi, figure e codice sono stati prodotti da un sistema di intelligenza artificiale e non sono stati riletti da specialisti. Ogni sala ha avuto una seconda lettura indipendente, fatta da un'altra istanza che non l'aveva scritta: l'esito, con le fonti viste e le correzioni, è in `src/rilettura/`. Le fonti sono lì perché si possa controllare.

## Caratteri

STIX Two Text e STIX Two Math, IBM Plex Mono, Xanh Mono: tutti con licenza SIL Open Font License, inclusi in `assets/fonts/`.
