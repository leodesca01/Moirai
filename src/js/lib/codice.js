/* Il codice genetico standard (tabella 1 dell'NCBI), con i due amminoacidi aggiunti dopo il 1966:
   selenocisteina (UGA riletto) e pirrolisina (UAG riletto). Serve alle vetrine della sala V.
   Ordine delle basi nelle tabelle: U, C, A, G, come nella tabella presentata a Cold Spring Harbor nel 1966. */
(function () {
  'use strict';
  const M = window.Moire;

  const BASI = 'UCAG';
  // prima base U, C, A, G; dentro ogni blocco la seconda; dentro ogni riga la terza
  const AA = 'FFLLSSSSYY**CC*W' + 'LLLLPPPPHHQQRRRR' + 'IIIMTTTTNNKKSSRR' + 'VVVVAAAADDEEGGGG';
  const TABELLA = {};
  const CODONI = [];
  for (let i = 0; i < 64; i++) {
    const c = BASI[i >> 4] + BASI[(i >> 2) & 3] + BASI[i & 3];
    TABELLA[c] = AA[i];
    CODONI.push(c);
  }
  // sigla a una lettera: [sigla a tre lettere, nome italiano]
  const NOMI = {
    A: ['Ala', 'alanina'], R: ['Arg', 'arginina'], N: ['Asn', 'asparagina'], D: ['Asp', 'acido aspartico'],
    C: ['Cys', 'cisteina'], Q: ['Gln', 'glutammina'], E: ['Glu', 'acido glutammico'], G: ['Gly', 'glicina'],
    H: ['His', 'istidina'], I: ['Ile', 'isoleucina'], L: ['Leu', 'leucina'], K: ['Lys', 'lisina'],
    M: ['Met', 'metionina'], F: ['Phe', 'fenilalanina'], P: ['Pro', 'prolina'], S: ['Ser', 'serina'],
    T: ['Thr', 'treonina'], W: ['Trp', 'triptofano'], Y: ['Tyr', 'tirosina'], V: ['Val', 'valina'],
    '*': ['stop', 'stop'], O: ['Pyl', 'pirrolisina'], U: ['Sec', 'selenocisteina'], '?': ['···', 'codone incompleto'],
  };

  // tiene solo le lettere delle basi; T e U sono la stessa lettera in due alfabeti
  const pulisci = (testo) => String(testo || '').toUpperCase().replace(/[^ACGTU]/g, '');
  const trascrivi = (dna) => pulisci(dna).replace(/T/g, 'U'); // dal filamento codificante all'mRNA
  const inDna = (rna) => pulisci(rna).replace(/U/g, 'T');

  // traduce un mRNA nella fase 0, 1 o 2; restituisce i codoni con il loro amminoacido.
  // opzioni.pirrolisina: UAG si legge O; opzioni.selenocisteina: UGA si legge U
  function traduci(rna, fase = 0, opzioni = {}) {
    const r = trascrivi(rna);
    const out = [];
    for (let i = fase; i + 3 <= r.length; i += 3) {
      const codone = r.slice(i, i + 3);
      let aa = TABELLA[codone];
      if (codone === 'UAG' && opzioni.pirrolisina) aa = 'O';
      if (codone === 'UGA' && opzioni.selenocisteina) aa = 'U';
      out.push({ codone, aa, inizio: i });
    }
    return out;
  }
  // i codoni che danno lo stesso amminoacido
  const sinonimi = (aa) => CODONI.filter((c) => TABELLA[c] === aa);

  M.codice = { BASI, CODONI, TABELLA, NOMI, pulisci, trascrivi, inDna, traduci, sinonimi };
})();
