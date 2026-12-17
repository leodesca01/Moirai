# Sala XII. Varianti e popolazioni: seconda lettura

Seconda lettura del 17 dicembre 2026. Controllati tutti gli eventi di livello 1 e quasi tutti gli altri, le biografie, i numeri delle stazioni, dei riquadri «Per esperti» e delle didascalie, e tutti i fatti successivi alla metà del 2025 (circa 95 affermazioni). Prima i punti segnalati in `RILETTURA.md`.

Fonti viste: Risch e Merikangas 1996, PDF dell'articolo (tabella delle famiglie necessarie; «Even for a GRR of 1.5, the sample sizes are generally less than 1000»; centomila geni con cinque varianti; α = 5 × 10⁻⁸); Martin et al. 2019, PDF dell'articolo («1.6-fold lower in Hispanic/Latino Americans […], 2.5-fold lower in East Asians, and 4.9-fold lower in Africans»); statistiche dell'API del GWAS Catalog (rilascio dell'8 dicembre 2026: 1.213.683 associazioni; il campo «studies», 7.931, è quello che la pagina principale chiama «publications»); file `gwas-catalog-ancestry.tsv` dello stesso rilascio, scaricato e ricalcolato con il metodo della figura (ascendenza europea nel 2025: 78,7%); comunicato VA del 15 novembre 2023 e notizia VA che dà l'8 novembre 2023 per il milionesimo veterano; comunicato TTAM del 14 luglio 2025 e articolo NPR del 30 giugno 2025 (approvazione del tribunale «late on Friday», cioè il 27 giugno; 305 milioni; più di 15 milioni di clienti; diritto di cancellare i dati); riassunti Europe PMC di Ozaki 2002 (92.788 SNP, 1.133 malati e 1.006 controlli), Khera 2018 (8%, venti volte), Backman 2021 (454.787, 3.994 caratteri, 564 geni, 2,18 × 10⁻¹¹, 91%), Lek 2016 (60.706, una variante ogni otto basi, 3.230 geni, 72%), Fry 2017 (9,2 milioni, 5,5%, mortalità più bassa del 46,2 e 55,5% a 70–74 anni), Novembre 2008; per il dato dei 310 km di Novembre, il testo dell'articolo citato nei risultati di ricerca (vale per i paesi con almeno sei persone, come dice la stazione).

Controllati a memoria e coerenti con le fonti citate: date degli eventi, HapMap (269 persone, quattro popolazioni, 3,1 milioni di SNP nella seconda fase), WTCCC (2.000 malati per malattia, 3.000 controlli, 24 segnali: 9 Crohn, 7 diabete di tipo 1, nessuno per l'ipertensione), Klein 2005, Yang 2010 (3.925 persone, 294.831 SNP, 45%), Yengo 2022 (5,4 milioni, 12.111 SNP, 7.209 segmenti, 21%), 1000 Genomi (2.504 persone, 26 popolazioni, 84,7 milioni di SNP), gnomAD, PCSK9 (28% e 88%), FOURIER (27.564, 15%), LIPG (20.913 e 95.407, 13%), Havasupai, Golden State Killer; i conti dei riquadri (soglia di Bonferroni, rapporto bayesiano 100, soglia di Patterson con 120 persone).

Punti di `RILETTURA.md`: il comunicato NIH del 30 giugno 2026 su All of Us risponde ancora 403 (anche con un secondo strumento). Le cifre restano: il titolo e il contenuto della pagina NIH compaiono nei risultati di ricerca, e il rapporto di qualità del programma riportato dalla ricerca dà 535.662 genomi a lettura corta, coerente con «535.000». La lettera della FDA a 23andMe del 22 novembre 2013 è un fatto documentato in molte fonti; la copia d'archivio CSHL resta la fonte citata.

## Correzioni

- Testo d'uscita della sala (file dei dati). Prima: «Nel 2026 i cataloghi contano centinaia di migliaia di associazioni tra varianti e caratteri». Dopo: «Nel 2026 i cataloghi contano più di un milione di associazioni». Fonte: GWAS Catalog, rilascio dell'8 dicembre 2026 (1.213.683), la stessa cifra citata nella stazione «Sette malattie».

## Reso qualitativo o tolto

- Niente.

## Resta da notare

- Ricalcolando la figura dell'ascendenza ottengo gli stessi valori dell'autore per il 2008 e il 2026, ma qualche punto in meno per gli anni con molte voci miste (2022: 70,2% contro 73,2%; 2024: 83,1% contro 85,4%). La differenza dipende da come si classificano le voci con più ascendenze; il metodo è dichiarato nello script della figura e non l'ho toccato. La frase della stazione («più dei tre quarti nel 2025») vale con entrambi i conti.

## Verifiche tecniche

- `node build.mjs`: nessun avviso per la sala. `tools/controlli.mjs`: 1 pagina, 0 problemi.
