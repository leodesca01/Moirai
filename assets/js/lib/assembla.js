/* Assemblaggio in miniatura, per la vetrina «Perché le ripetizioni rovinano tutto» della sala IX.
   Un genoma di prova (tratti unici separati da copie identiche di una ripetizione), letture senza
   errori prese tutte dallo stesso filamento, sovrapposizioni esatte suffisso-prefisso, un
   assemblatore avido, e poi le coppie di letture: taglio dei contig sospetti, collegamenti,
   impalcatura. È un modello povero di ciò che fecero TIGR Assembler (Sutton et al. 1995) e
   l'assemblatore di Celera (Myers et al. 2000): stessi princìpi, niente errori di lettura,
   niente filamento complementare. Non usa il DOM: si può provare con Node. */
(function () {
  'use strict';
  const radice = typeof window !== 'undefined' ? window : globalThis;
  const M = (radice.Moire = radice.Moire || {});
  const BASI = 'ACGT';
  const RIP = 9; // etichetta dei tratti ripetuti

  const sequenza = (r, n) => { let s = ''; for (let i = 0; i < n; i++) s += BASI[(r() * 4) | 0]; return s; };
  const gauss = (r) => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
  const mediana = (v) => { const o = Array.from(v).sort((a, b) => a - b); return o.length ? o[o.length >> 1] : 0; };

  // U0 R U1 R U2 R U3: le copie di R sono identiche
  function genoma(r, { unico = 800, rip = 400, copie = 3 } = {}) {
    const R = sequenza(r, rip);
    let seq = '';
    const segmenti = [];
    for (let k = 0; k <= copie; k++) {
      segmenti.push({ tipo: 'U', k, da: seq.length, a: seq.length + unico });
      seq += sequenza(r, unico);
      if (k < copie && rip > 0) { segmenti.push({ tipo: 'R', k, da: seq.length, a: seq.length + rip }); seq += R; }
    }
    const etichetta = new Uint8Array(seq.length);
    for (const sg of segmenti) etichetta.fill(sg.tipo === 'U' ? sg.k : RIP, sg.da, sg.a);
    return { seq, segmenti, etichetta, unico, rip, copie };
  }

  // frammenti di lunghezza circa «inserto», letti ai due capi: densità di letture uniforme su tutto il genoma
  function campiona(r, g, { L, copertura = 10, inserto = 1500, cv = 0.04 }) {
    const G = g.seq.length;
    const n = Math.round((copertura / (2 * L)) * (G - 2 * L + inserto + 1));
    const letture = [];
    for (let k = 0; k < n; k++) {
      const I = Math.max(L, Math.round(inserto * (1 + cv * gauss(r))));
      const a = Math.floor(r() * (G - 2 * L + inserto + 1)) - (inserto - L);
      const b = a + I - L;
      const va = a >= 0 && a <= G - L, vb = b >= 0 && b <= G - L;
      const ia = va ? letture.length : -1;
      if (va) letture.push({ pos: a, compagna: -1, prima: true });
      if (vb) {
        letture.push({ pos: b, compagna: ia, prima: false });
        if (va) letture[ia].compagna = letture.length - 1;
      }
    }
    for (const x of letture) x.seq = g.seq.substr(x.pos, L);
    return letture;
  }

  // tutte le sovrapposizioni esatte: un suffisso di i lungo almeno T coincide con un prefisso di j
  function sovrapposizioni(letture, T) {
    if (!letture.length) return [];
    const L = letture[0].seq.length;
    const pref = new Map();
    letture.forEach((x, j) => { const k = x.seq.slice(0, T); const v = pref.get(k); if (v) v.push(j); else pref.set(k, [j]); });
    const out = [];
    letture.forEach((x, i) => {
      for (let p = 0; p <= L - T; p++) {
        const js = pref.get(x.seq.substr(p, T));
        if (!js) continue;
        for (const j of js) {
          if (j === i || (p === 0 && j < i)) continue;
          if (x.seq.slice(p) === letture[j].seq.slice(0, L - p)) out.push([i, j, L - p]);
        }
      }
    });
    return out;
  }

  // assemblatore avido: le sovrapposizioni più lunghe per prime; ogni lettura ha al più un seguito e un precedente
  function avido(n, ovl) {
    const ord = ovl.slice().sort((a, b) => b[2] - a[2] || a[0] - b[0] || a[1] - b[1]);
    const succ = new Int32Array(n).fill(-1), pred = new Int32Array(n).fill(-1), ov = new Int32Array(n);
    const capo = Int32Array.from({ length: n }, (_, i) => i);
    const trova = (x) => { while (capo[x] !== x) { capo[x] = capo[capo[x]]; x = capo[x]; } return x; };
    for (const [i, j, o] of ord) {
      if (succ[i] >= 0 || pred[j] >= 0) continue;
      const a = trova(i), b = trova(j);
      if (a === b) continue;
      succ[i] = j; pred[j] = i; ov[i] = o; capo[a] = b;
    }
    return { succ, pred, ov };
  }

  function catene(n, L, { succ, pred, ov }) {
    const out = [];
    for (let i = 0; i < n; i++) {
      if (pred[i] >= 0) continue;
      const ids = [], off = [];
      let x = 0;
      for (let k = i; k >= 0; k = succ[k]) { ids.push(k); off.push(x); x += L - ov[k]; }
      out.push({ ids, off, lun: off[off.length - 1] + L });
    }
    return out;
  }

  // per ogni posizione del contig: da quale tratto del genoma vero viene (lo sa solo chi ha costruito il genoma)
  function descrivi(c, letture, g, L) {
    const lab = new Uint8Array(c.lun).fill(255), vero = new Int32Array(c.lun).fill(-1);
    c.ids.forEach((id, k) => {
      const p = letture[id].pos;
      for (let t = 0; t < L; t++) { const x = c.off[k] + t; if (lab[x] === 255) { lab[x] = g.etichetta[p + t]; vero[x] = p + t; } }
    });
    const blocchi = [];
    for (let x = 0; x < c.lun; x++) {
      const u = blocchi[blocchi.length - 1];
      if (u && u.lab === lab[x]) u.a = x + 1;
      else blocchi.push({ lab: lab[x], da: x, a: x + 1 });
    }
    // giunzioni sbagliate: due tratti unici che nel genoma vero non sono vicini, cuciti attraverso una ripetizione
    let errori = 0, ultimo = null;
    for (const b of blocchi) {
      if (b.lab === RIP) continue;
      if (ultimo && b.lab !== ultimo.lab + 1) { errori++; b.sbagliato = true; }
      ultimo = b;
    }
    c.lab = lab; c.vero = vero; c.blocchi = blocchi; c.errori = errori;
    return c;
  }

  const profondita = (c, L) => {
    const d = new Int16Array(c.lun + 1);
    for (const o of c.off) { d[o]++; d[o + L]--; }
    for (let x = 1; x <= c.lun; x++) d[x] += d[x - 1];
    return d.subarray(0, c.lun);
  };

  // divide un contig in pezzi nei punti dati (ordinati), assegnando ogni lettura al pezzo che ne contiene il centro
  function taglia(c, tagli, L) {
    if (!tagli.length) return [c];
    const lim = [0, ...tagli, c.lun];
    const pezzi = [];
    for (let k = 0; k + 1 < lim.length; k++) {
      const ids = [], off = [];
      c.ids.forEach((id, q) => { const m = c.off[q] + L / 2; if (m >= lim[k] && m < lim[k + 1]) { ids.push(id); off.push(c.off[q]); } });
      if (!ids.length) continue;
      const o0 = off[0];
      pezzi.push({ ids, off: off.map((o) => o - o0), lun: off[off.length - 1] - o0 + L });
    }
    return pezzi;
  }

  /* Le coppie. Di ogni coppia si sa la distanza nominale D tra gli inizi delle due letture.
     1) un contig si taglia dove nessuna coppia «felice» lo scavalca e almeno due coppie dicono che lì c'è un errore;
     2) i tratti letti molto più del resto (più copie finite una sull'altra) si mettono da parte;
     3) i pezzi rimasti si collegano quando almeno due coppie indicano la stessa vicinanza. */
  function impalca(contigs, letture, g, { L, inserto, cv = 0.04, soglia = 1.6 }) {
    const D = inserto - L, tol = Math.max(30, 4 * cv * inserto);
    const dove = (lista) => { const m = new Map(); lista.forEach((c, ci) => c.ids.forEach((id, q) => m.set(id, [ci, c.off[q]]))); return m; };

    // 1) tagli suggeriti dalle coppie
    let w = dove(contigs);
    const felici = contigs.map((c) => new Int16Array(c.lun + 1)), dubbi = contigs.map(() => []);
    letture.forEach((x, i) => {
      if (!x.prima || x.compagna < 0) return;
      const a = w.get(i), b = w.get(x.compagna);
      if (a[0] === b[0] && Math.abs(b[1] - a[1] - D) <= tol) { felici[a[0]][a[1]]++; felici[a[0]][b[1] + L]--; return; }
      if (a[1] + D + L <= contigs[a[0]].lun) dubbi[a[0]].push([a[1], a[1] + D + L]);
      if (b[1] - D >= 0) dubbi[b[0]].push([b[1] - D, b[1] + L]);
    });
    let tagliati = 0;
    const dopo1 = [];
    contigs.forEach((c, ci) => {
      const f = felici[ci];
      for (let x = 1; x <= c.lun; x++) f[x] += f[x - 1];
      let primo = 0, ultimo = c.lun - 1;
      while (primo < c.lun && f[primo] === 0) primo++;
      while (ultimo >= 0 && f[ultimo] === 0) ultimo--;
      const tagli = [];
      for (let x = primo; x <= ultimo; x++) {
        if (f[x] !== 0) continue;
        let y = x;
        while (y <= ultimo && f[y] === 0) y++;
        const m = (x + y) >> 1;
        if (dubbi[ci].filter(([p, q]) => p <= m && m < q).length >= 2) tagli.push(m);
        x = y;
      }
      tagliati += tagli.length;
      dopo1.push(...taglia(c, tagli, L));
    });

    // 2) tratti letti troppe volte
    const prof = dopo1.map((c) => profondita(c, L));
    const tutte = [];
    prof.forEach((d) => { for (let x = 0; x < d.length; x += 7) tutte.push(d[x]); });
    const med = Math.max(1, mediana(tutte));
    const corto = Math.max(30, L / 4);
    const pezzi = [];
    dopo1.forEach((c, ci) => {
      const d = prof[ci];
      let tratti = [];
      for (let x = 0; x < c.lun; x++) {
        if (d[x] < soglia * med) continue;
        let y = x;
        while (y < c.lun && d[y] >= soglia * med) y++;
        const u = tratti[tratti.length - 1];
        if (u && x - u[1] < corto) u[1] = y; else tratti.push([x, y]);
        x = y;
      }
      tratti = tratti.filter(([p, q]) => q - p >= corto);
      const tagli = [];
      for (const [p, q] of tratti) { if (p > 0) tagli.push(p); if (q < c.lun) tagli.push(q); }
      const parti = taglia(c, tagli, L);
      // quali parti sono ripetizione: quelle il cui centro (nelle coordinate del contig intero) cade in un tratto segnato
      let o = 0;
      const inizio = parti.map((p) => { const id0 = p.ids[0]; return c.off[c.ids.indexOf(id0)]; });
      parti.forEach((p, k) => {
        const centro = inizio[k] + p.lun / 2;
        p.ripetuto = tratti.some(([a, b]) => centro >= a && centro < b);
        pezzi.push(p);
        o += p.lun;
      });
    });
    pezzi.forEach((p) => descrivi(p, letture, g, L));
    const unici = pezzi.filter((p) => !p.ripetuto), ripetuti = pezzi.filter((p) => p.ripetuto);

    // 3) collegamenti tra pezzi unici
    w = dove(unici);
    const fasci = new Map();
    letture.forEach((x, i) => {
      if (!x.prima || x.compagna < 0) return;
      const a = w.get(i), b = w.get(x.compagna);
      if (!a || !b || a[0] === b[0]) return;
      const vuoto = D - (unici[a[0]].lun - a[1]) - b[1];
      if (vuoto < -2 * L) return;
      const k = a[0] + '>' + b[0];
      const v = fasci.get(k);
      if (v) v.push(vuoto); else fasci.set(k, [vuoto]);
    });
    const archi = [];
    for (const [k, v] of fasci) {
      if (v.length < 2) continue;
      const [p, q] = k.split('>').map(Number);
      archi.push({ p, q, n: v.length, vuoto: mediana(v) });
    }
    // per ogni pezzo il vicino più prossimo; si tengono i legami reciproci
    const dx = new Map(), sx = new Map();
    for (const e of archi) {
      if (!dx.has(e.p) || e.vuoto < dx.get(e.p).vuoto) dx.set(e.p, e);
      if (!sx.has(e.q) || e.vuoto < sx.get(e.q).vuoto) sx.set(e.q, e);
    }
    const seg = new Map(), prec = new Map();
    for (const [p, e] of dx) if (sx.get(e.q) === e) { seg.set(p, e); prec.set(e.q, e); }
    const impalcature = [];
    const visto = new Set();
    unici.forEach((_, p0) => {
      if (prec.has(p0)) return;
      const pz = [];
      for (let p = p0; p != null && !visto.has(p); ) {
        visto.add(p);
        const e = seg.get(p);
        pz.push({ pezzo: unici[p], vuoto: e ? e.vuoto : null, coppie: e ? e.n : 0 });
        p = e ? e.q : null;
      }
      impalcature.push({ pezzi: pz });
    });
    unici.forEach((u, p) => { if (!visto.has(p)) impalcature.push({ pezzi: [{ pezzo: u, vuoto: null, coppie: 0 }] }); });

    // verifica contro il genoma vero
    const primoU = (p) => p.blocchi.find((b) => b.lab !== RIP), ultimoU = (p) => [...p.blocchi].reverse().find((b) => b.lab !== RIP);
    let errori = 0, lunghezza = 0;
    for (const im of impalcature) {
      im.errori = 0;
      im.lun = 0;
      im.pezzi.forEach((x, k) => {
        im.errori += x.pezzo.errori;
        im.lun += x.pezzo.lun + Math.max(0, x.vuoto || 0);
        const y = im.pezzi[k + 1];
        if (!y) return;
        const a = ultimoU(x.pezzo), b = primoU(y.pezzo);
        if (!a || !b) return;
        const va = x.pezzo.vero[a.a - 1], vb = y.pezzo.vero[b.da];
        const giusto = b.lab === a.lab + 1 || (b.lab === a.lab && vb > va);
        if (!giusto) { im.errori++; x.sbagliato = true; }
      });
      errori += im.errori;
      lunghezza = Math.max(lunghezza, im.lun);
    }
    impalcature.sort((a, b) => b.lun - a.lun);
    return { impalcature, ripetuti, tagliati, errori, mediana: med, collegamenti: archi.length };
  }

  // tutto insieme: dal seme al risultato
  function esegui(r, { unico = 800, rip = 400, L = 300, copertura = 10, inserto = 1500, T = 20 } = {}) {
    const g = genoma(r, { unico, rip });
    const letture = campiona(r, g, { L, copertura, inserto });
    const ovl = sovrapposizioni(letture, T);
    const contigs = catene(letture.length, L, avido(letture.length, ovl)).map((c) => descrivi(c, letture, g, L)).sort((a, b) => b.lun - a.lun);
    const errori = contigs.reduce((a, c) => a + c.errori, 0);
    const imp = impalca(contigs, letture, g, { L, inserto });
    return { g, letture, sovrapposizioni: ovl.length, contigs, errori, imp, L, T, inserto };
  }

  M.assembla = { genoma, campiona, sovrapposizioni, avido, catene, descrivi, impalca, esegui, RIP };
})();
