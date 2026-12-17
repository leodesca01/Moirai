/* Sala XI. La trasformata che comprime e cerca.
   Calcolo esatto nel browser: rotazioni del testo terminato da $, ordinate con $ < A < C < G < T; la trasformata
   di Burrows–Wheeler è l'ultima colonna (Burrows e Wheeler 1994). La ricerca all'indietro usa solo l'ultima
   colonna, la tabella C (lettere minori di c) e Occ(c, i) (c nelle prime i righe dell'ultima colonna), come
   nell'indice FM (Ferragina e Manzini 2000): lo ← C[c] + Occ(c, lo), hi ← C[c] + Occ(c, hi). */
(function () {
  'use strict';
  const M = window.Moire;
  const { h } = M;
  const ALFA = '$ACGT';

  M.stile('11-trasformata', `
.bw-tab{border-collapse:collapse;font:500 15.5px/1.3 var(--mono,monospace);color:var(--w-fg)}
.bw-tab caption{caption-side:bottom;font:400 13px/1.35 var(--testo,inherit);color:var(--w-fg2);text-align:left;padding-top:6px;max-width:30ch}
.bw-tab th{font:600 11.5px var(--testo,inherit);color:var(--w-fg2);text-align:left;padding:2px 8px;border-bottom:1px solid var(--w-riga)}
.bw-tab td{padding:1px 8px;white-space:pre}
.bw-tab td.n{color:var(--w-fg2);text-align:right}
.bw-tab tr.su td{background:color-mix(in srgb,var(--w-acc) 22%,transparent)}
.bw-tab .f,.bw-tab .l{font-weight:700}
.bw-tab .l{outline:1px solid var(--w-riga);outline-offset:-1px}
.bw-tab .l.prossima{background:var(--w-acc);color:var(--w-bg)}
.bw-lato{display:flex;flex-direction:column;gap:12px;min-width:0;flex:1 1 180px}
.bw-palco{display:flex;flex-wrap:wrap;gap:18px 28px;align-items:flex-start;padding:4px}
.bw-righe{font:500 16px/1.4 var(--mono,monospace);margin:0;color:var(--w-fg);word-break:break-all;letter-spacing:.04em}
.bw-righe span{display:block;color:var(--w-fg2);font:400 13px/1.35 var(--testo,inherit);letter-spacing:0;word-break:normal}
.bw-passo{font-size:15px;line-height:1.45;margin:0}
.bw-passo b{color:var(--w-acc)}
.bw-bott{display:flex;flex-wrap:wrap;gap:8px}
.bw-scorri{overflow-x:auto}
`);

  M.widget('11-trasformata', (el) => {
    const stato = { T: 'GATTACATTACA', P: 'TACA', k: 0 };
    const pulisci = (v, max) => String(v).toUpperCase().replace(/[^ACGT]/g, '').slice(0, max);
    let S, n, SA, L, F, C, passi;

    function calcola() {
      S = stato.T + '$';
      n = S.length;
      const chiavi = Array.from({ length: n }, (_, i) => [i, (S.slice(i) + S.slice(0, i)).replace(/./g, (c) => String.fromCharCode(65 + ALFA.indexOf(c)))]);
      chiavi.sort((a, b) => (a[1] < b[1] ? -1 : a[1] > b[1] ? 1 : 0));
      SA = chiavi.map((c) => c[0]);
      L = SA.map((i) => S[(i + n - 1) % n]);
      F = SA.map((i) => S[i]);
      C = {};
      for (const c of ALFA) C[c] = [...S].filter((x) => ALFA.indexOf(x) < ALFA.indexOf(c)).length;
    }
    const occ = (c, i) => { let k = 0; for (let j = 0; j < i; j++) if (L[j] === c) k++; return k; };
    function cerca() {
      const P = stato.P;
      passi = [{ lo: 0, hi: n }];
      for (let j = P.length - 1; j >= 0; j--) {
        const c = P[j], prec = passi[passi.length - 1];
        const lo = C[c] + occ(c, prec.lo), hi = C[c] + occ(c, prec.hi);
        passi.push({ c, lo, hi, oLo: occ(c, prec.lo), oHi: occ(c, prec.hi), pLo: prec.lo, pHi: prec.hi });
        if (lo >= hi) break;
      }
    }

    const campoT = M.campo({ etichetta: 'Testo (A, C, G, T; al più 16 lettere)', valore: stato.T, su: (v) => { stato.T = pulisci(v, 16) || 'A'; stato.k = 0; calcola(); disegna(); } });
    const campoP = M.campo({ etichetta: 'Motivo da cercare (al più 8 lettere)', valore: stato.P, su: (v) => { stato.P = pulisci(v, 8); stato.k = 0; disegna(); } });
    campoT.input.setAttribute('maxlength', '16');
    campoP.input.setAttribute('maxlength', '8');
    const bPasso = M.bottone('Un passo', () => { if (stato.k < passi.length - 1) stato.k++; disegna(); }, { pieno: true });
    const bTutto = M.bottone('Tutta la ricerca', () => { stato.k = passi.length - 1; disegna(); });
    const bDaCapo = M.bottone('Ricomincia', () => { stato.k = 0; disegna(); });
    const let_ = M.letture([
      { id: 'iv', etichetta: 'intervallo [lo, hi)' },
      { id: 'occ', etichetta: 'occorrenze (hi − lo)' },
      { id: 'letto', etichetta: 'parte del motivo già letta' },
    ]);
    const spiega = h('p', { class: 'bw-passo', 'aria-live': 'polite' });
    const tabella = h('div', { class: 'bw-scorri' });
    const righe = h('div', { class: 'bw-lato' });

    function disegna() {
      cerca();
      stato.k = Math.min(stato.k, passi.length - 1);
      const P = stato.P, m = P.length, k = stato.k, cur = passi[k];
      const prossima = k < m && cur.lo < cur.hi ? P[m - 1 - k] : null;
      const tab = h('table', { class: 'bw-tab' },
        h('caption', { text: `Le ${n} rotazioni di ${S}, in ordine alfabetico ($ viene prima di tutto). Prima colonna e ultima colonna in grassetto; l’ultima è la trasformata.` }),
        h('thead', {}, h('tr', {}, h('th', { text: 'riga' }), h('th', { text: 'rotazione' }), h('th', { text: 'inizio' }))),
        h('tbody', {}, SA.map((i, r) => {
          const rot = S.slice(i) + S.slice(0, i);
          const dentro = r >= cur.lo && r < cur.hi;
          const lCls = 'l' + (prossima && dentro && L[r] === prossima ? ' prossima' : '');
          return h('tr', { class: dentro ? 'su' : '' },
            h('td', { class: 'n', text: String(r) }),
            h('td', {}, h('span', { class: 'f', text: rot[0] }), rot.slice(1, -1), h('span', { class: lCls, text: rot[n - 1] })),
            h('td', { class: 'n', text: i === n - 1 ? '$' : String(i + 1) }));
        })));
      tabella.replaceChildren(tab);
      righe.replaceChildren(
        h('p', { class: 'bw-righe' }, h('span', { text: 'Prima colonna: le lettere in ordine' }), F.join('')),
        h('p', { class: 'bw-righe' }, h('span', { text: 'Ultima colonna: la trasformata' }), L.join('')),
        h('p', { class: 'bw-righe' }, h('span', { text: 'Tabella C: quante lettere vengono prima' }), ALFA.slice(1).split('').map((c) => `${c}→${C[c]}`).join('  ')),
        h('p', { class: 'bw-righe' }, h('span', { text: 'Righe evidenziate: l’intervallo [lo, hi). Nell’ultima colonna, in pieno, le lettere che il prossimo passo conta.' })));
      const letto = P.slice(m - k);
      let_.imposta('iv', cur.lo < cur.hi ? `[${cur.lo}, ${cur.hi})` : 'vuoto');
      let_.imposta('occ', String(Math.max(0, cur.hi - cur.lo)));
      let_.imposta('letto', k ? letto : '–');
      bPasso.disabled = k >= passi.length - 1;
      if (!m) spiega.textContent = 'Scrivi un motivo da cercare.';
      else if (k === 0) spiega.innerHTML = `Prima di cominciare l’intervallo contiene tutte le righe, [0, ${n}). Il primo passo legge l’ultima lettera del motivo, <b>${P[m - 1]}</b>: nell’ultima colonna sono evidenziate le ${P[m - 1]} dell’intervallo.`;
      else {
        const t = `Letta <b>${cur.c}</b>: lo = C[${cur.c}] + Occ(${cur.c}, ${cur.pLo}) = ${C[cur.c]} + ${cur.oLo} = ${cur.lo}; hi = C[${cur.c}] + Occ(${cur.c}, ${cur.pHi}) = ${C[cur.c]} + ${cur.oHi} = ${cur.hi}.`;
        if (cur.lo >= cur.hi) spiega.innerHTML = `${t} L’intervallo è vuoto: «${letto}» non compare nel testo, e la ricerca finisce qui.`;
        else if (k === m) {
          const pos = SA.slice(cur.lo, cur.hi).map((i) => i + 1).sort((a, b) => a - b);
          spiega.innerHTML = `${t} Fatto: «${P}» compare <b>${cur.hi - cur.lo}</b> ${cur.hi - cur.lo === 1 ? 'volta' : 'volte'}, a partire dalla lettera ${pos.join(' e ')} del testo, come dice la colonna «inizio».`;
        } else spiega.innerHTML = `${t} Le righe [${cur.lo}, ${cur.hi}) cominciano con «${letto}». Prossima lettera: <b>${P[m - 1 - k]}</b>.`;
      }
    }

    el.append(
      M.due(
        M.palco(h('div', { class: 'bw-palco' }, tabella, righe)),
        M.pannello(campoT.el, campoP.el, h('div', { class: 'bw-bott' }, bPasso, bTutto, bDaCapo), let_.el, spiega)
      ),
      M.nota('Calcolo esatto. Il browser costruisce le rotazioni solo per mostrarle: la ricerca usa soltanto l’ultima colonna, la tabella C e i conteggi Occ, come un indice FM.')
    );
    calcola();
    disegna();
  });
})();
