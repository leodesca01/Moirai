# Sala XI. Il diluvio: seconda lettura

Seconda lettura del 17 dicembre 2026. Controllati tutti gli eventi di livello 1 e quasi tutti gli altri, le biografie, le citazioni, i numeri delle stazioni, dei riquadri «Numeri» e dei riquadri «Per esperti», e i numeri della vetrina «Più in fretta di Moore» ricalcolati sui dati (circa 100 affermazioni). Prima i punti segnalati in `RILETTURA.md`.

Fonti viste: tabella NHGRI `Sequencing_Cost_Data_Table_May2022.xls`, scaricata da genome.gov e convertita (78 righe, identiche ai dati della vetrina), e pagina metodologica NHGRI (coperture 6, 10 e 30 volte, ammortamento in tre anni, voci escluse, gennaio 2008); su questi dati ho rifatto le regressioni dei tempi di dimezzamento e i rapporti con la retta di Moore (580 volte nell'ottobre 2015, 140 nel maggio 2022, circa 723.000 dollari nel 2015, divisione per circa 76.500: confermati). Storia della Solexa di Cambridge Enterprise (agosto 1997, Panton Arms, Osborne e Barnes «Chemistry postdocs», Manteia, circa mille copie, 650 milioni). Bollettino NLM sulla chiusura dell'SRA (annuncio del 16 febbraio 2011). Riassunti Europe PMC di Margulies 2005, Langmead 2009 (1,3 GB, 25 milioni di letture l'ora), Li e Durbin 2009 (10–20 volte MAQ), Bentley 2008 (Ibadan, più di 30 volte, letture di 35 basi), Venter 2004, Qin 2010, HMP 2012, Eid 2009 (99,3% a 15 volte), Quick 2016 (28.599 casi, 11.299 morti, 142 campioni, meno di 24 ore, bagaglio aereo), Mortazavi 2008 (41–52 milioni, cinque ordini di grandezza, 145.000 giunzioni), Bray 2016 (30 milioni di letture in meno di dieci minuti su un portatile), Johnson 2007 (1.946 siti, ±50 basi), Worthey 2011 (15 mesi, 16.124 varianti, oltre 42 giorni), Lo 1997 (24 su 30, nessuna su 13), Fan 2008 (18 gravidanze), Chiu 2008 (28 campioni), Palomaki 2011 (212 e 1.484, 98,6%, 0,20%, correzione GC); Jain 2016, testo integrale (MinION ai primi utenti nell'aprile 2014, dal 66% di giugno 2014 al 92% di marzo 2015); quaderno di Deamer del 25 giugno 1989 (pagine UCSC); affiliazioni dell'articolo FOCS 2000 sull'indice FM.

Punti di `RILETTURA.md`: l'errore della 454 sulle file di basi uguali non è nel riassunto di Margulies 2005; è descritto da fonti successive che lo attribuiscono a quella chimica. La frase è qualitativa e resta. «Molti lo leggono come la fine del DNA spazzatura» resta: Graur et al. 2013 discutono proprio quella lettura giornalistica. Le sedi di Ferragina (Università di Pisa) e Manzini (Università del Piemonte Orientale, Alessandria) nel 2000 sono confermate dall'intestazione dell'articolo FOCS.

## Correzioni

- Vetrina «Più in fretta di Moore», riquadro per esperti. Prima: «19,8 mesi tra settembre 2001 e ottobre 2007, con 20 punti; 5,6 mesi tra gennaio 2008 e ottobre 2011, con 15; 32,8 mesi tra gennaio 2012 e ottobre 2015; 41,9 mesi tra gennaio 2016 e maggio 2022». Dopo: «20,0 mesi […], con 21 punti; 5,7 mesi […], con 16; 25,3 mesi […]; 42,5 mesi […]». I numeri di prima corrispondono alle stesse regressioni senza l'ultimo punto di ogni intervallo (un errore di un posto); il caso più evidente è il 2012–2015, dove l'ultimo punto escluso è il calo dell'ottobre 2015. Fonte: tabella NHGRI, regressione di log₂ del costo sul tempo rifatta.
- Stazione «Più in fretta di Moore». Prima: «stima ogni tre mesi quanto costa». Dopo: «stima a intervalli regolari, dalla fine del 2003 ogni tre mesi, quanto costa». La serie è semestrale fino all'ottobre 2003. Fonte: tabella NHGRI.
- Introduzione della vetrina. Prima: «ogni tre mesi dal settembre 2001 al maggio 2022». Dopo: «dal settembre 2001 al maggio 2022, quasi sempre a distanza di tre mesi». Stessa fonte.
- Stazione «Grappoli su un vetrino». Prima: «con due ricercatori del suo gruppo, Mark Osborne e Colin Barnes». Dopo: «con due giovani ricercatori del dipartimento di chimica, Mark Osborne e Colin Barnes». La fonte citata li dice «two Chemistry postdocs», senza dire di quale gruppo. Fonte: Cambridge Enterprise.
- Abstract della sala (file dei dati). Prima: «Nel 2005 leggere un genoma umano costa decine di milioni di dollari». Dopo: «costa più di dieci milioni di dollari». Nella serie NHGRI il 2005 va da 17,5 a 13,8 milioni.
- Refuso: «letti con le macchine nuove.: l'uomo yoruba» → «letti con le macchine nuove: l'uomo yoruba».

## Reso qualitativo o tolto

- Niente.

## Resta da notare

- Il commento in testa al widget `11-moore.js` parla di «78 stime trimestrali»: le prime cinque sono semestrali. Il testo visibile è stato corretto; il widget non l'ho toccato.

## Verifiche tecniche

- `node build.mjs`: nessun avviso per la sala. `tools/controlli.mjs`: 1 pagina, 0 problemi.
