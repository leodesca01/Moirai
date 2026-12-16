/* Ricerca in tutta la mostra. L'indice è in indice.js, generato dalla costruzione. */
(function () {
  'use strict';
  const { $, $$ } = window.Moire;
  const voci = window.MoireIndice || [];
  const campo = $('#cercaQ'), lista = $('#cercaRis'), stato = $('#cercaStato'), vuoto = $('#cercaVuoto'), fasciaTipi = $('#cercaFiltri'), tipiEl = $('#cercaTipi');
  if (!campo || !lista) return;
  let sale = {};
  try { sale = JSON.parse($('#datiPagina').textContent).sale || {}; } catch {}

  const TIPI = { a: ['Sala', 'Sale'], s: ['Stazione', 'Stazioni'], v: ['Vetrina', 'Vetrine'], e: ['Evento', 'Eventi'], p: ['Persona', 'Persone'], g: ['Voce di glossario', 'Glossario'] };
  const PESO = { a: 6, s: 3, v: 3, p: 3, g: 3, e: 1 };
  const MAX = 60;
  // una lettera accentata diventa la sua lettera base: la lunghezza resta la stessa, quindi le posizioni valgono anche sul testo originale
  const piano = (t) => {
    const n = t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    return n.length === t.length ? n : t.toLowerCase();
  };
  const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  for (const v of voci) { v.T = piano(v.t); v.X = piano(v.x || ''); v.Q = piano(v.q || ''); }
  const iniziale = (testo, i) => i === 0 || !/[a-z0-9]/.test(testo[i - 1]);

  function cerca(q) {
    const parole = piano(q).split(/\s+/).filter((p) => p.length > 1 || /\d/.test(p));
    if (!parole.length) return null;
    const trovati = [];
    for (const v of voci) {
      let punti = 0, ok = true, primo = -1;
      for (const p of parole) {
        const it = v.T.indexOf(p), ix = v.X.indexOf(p), iq = v.Q.indexOf(p);
        if (it < 0 && ix < 0 && iq < 0) { ok = false; break; }
        if (it >= 0) punti += iniziale(v.T, it) ? 14 : 8;
        if (iq >= 0) punti += 4;
        if (ix >= 0) {
          punti += iniziale(v.X, ix) ? 3 : 1;
          if (primo < 0 || ix < primo) primo = ix;
          let c = 0, j = ix;
          while (c < 4 && (j = v.X.indexOf(p, j + p.length)) >= 0) c++;
          punti += c;
        }
      }
      if (!ok) continue;
      if (v.T === parole.join(' ')) punti += 20;
      trovati.push({ v, punti: punti + PESO[v.k], primo });
    }
    trovati.sort((a, b) => b.punti - a.punti || a.v.n - b.v.n);
    return { parole, trovati };
  }

  function segna(testo, piatto, parole) {
    const tratti = [];
    for (const p of parole) {
      let i = -1;
      while ((i = piatto.indexOf(p, i + 1)) >= 0) tratti.push([i, i + p.length]);
    }
    if (!tratti.length) return esc(testo);
    tratti.sort((a, b) => a[0] - b[0]);
    let out = '', da = 0;
    for (const [a, b] of tratti) {
      if (a < da) continue;
      out += esc(testo.slice(da, a)) + '<mark>' + esc(testo.slice(a, b)) + '</mark>';
      da = b;
    }
    return out + esc(testo.slice(da));
  }

  function brano(v, parole, primo) {
    if (!v.x) return '';
    const L = 210;
    let da = primo < 0 ? 0 : Math.max(0, primo - 70);
    if (da > 0) { const sp = v.x.indexOf(' ', da); if (sp >= 0 && sp < da + 30) da = sp + 1; }
    let a = Math.min(v.x.length, da + L);
    if (a < v.x.length) { const sp = v.x.lastIndexOf(' ', a); if (sp > da + 120) a = sp; }
    return (da > 0 ? '… ' : '') + segna(v.x.slice(da, a), v.X.slice(da, a), parole) + (a < v.x.length ? ' …' : '');
  }

  let tipo = '';
  function mostra() {
    const q = campo.value.trim();
    const r = cerca(q);
    try { history.replaceState(null, '', q ? '?q=' + encodeURIComponent(q) : location.pathname); } catch {}
    if (!r) {
      lista.innerHTML = '';
      vuoto.hidden = false;
      fasciaTipi.hidden = true;
      stato.textContent = 'La ricerca guarda nel testo delle stazioni, negli eventi della cronologia, nelle schede delle persone e nel glossario.';
      return;
    }
    vuoto.hidden = true;
    const conta = {};
    for (const t of r.trovati) conta[t.v.k] = (conta[t.v.k] || 0) + 1;
    if (tipo && !conta[tipo]) tipo = '';
    const scelti = tipo ? r.trovati.filter((t) => t.v.k === tipo) : r.trovati;
    const n = r.trovati.length;
    stato.textContent = n ? `${n} ${n === 1 ? 'risultato' : 'risultati'} per «${q}»${scelti.length > MAX ? `. Qui i primi ${MAX}: aggiungi una parola per stringere.` : '.'}` : `Nessun risultato per «${q}». Prova con una parola sola, o con il termine inglese.`;
    fasciaTipi.hidden = !n;
    tipiEl.innerHTML =
      `<button type="button" class="chip" data-tipo="" aria-pressed="${!tipo}">Tutto <span class="chip-n">${n}</span></button>` +
      Object.keys(TIPI).filter((k) => conta[k]).map((k) => `<button type="button" class="chip" data-tipo="${k}" aria-pressed="${tipo === k}">${TIPI[k][1]} <span class="chip-n">${conta[k]}</span></button>`).join('');
    lista.innerHTML = scelti.slice(0, MAX).map(({ v, primo }) => {
      const s = v.n && sale[v.n];
      return `<li class="ris ris-${v.k}"><a href="${v.h}"><span class="ris-k">${TIPI[v.k][0]}${v.q ? ' · ' + esc(v.q) : ''}${s && v.k !== 'a' ? ` <span class="sw-mini sala-${v.n}">${s.r} · ${esc(s.b)}</span>` : ''}</span><b>${segna(v.t, v.T, r.parole)}</b>${v.x ? `<span class="ris-x">${brano(v, r.parole, primo)}</span>` : ''}</a></li>`;
    }).join('');
  }

  tipiEl.addEventListener('click', (e) => {
    const b = e.target.closest('.chip');
    if (!b) return;
    tipo = b.dataset.tipo;
    mostra();
  });
  let attesa = null;
  campo.addEventListener('input', () => { clearTimeout(attesa); attesa = setTimeout(mostra, 90); });
  for (const a of $$('.cerca-prove a')) a.addEventListener('click', (e) => { e.preventDefault(); campo.value = a.dataset.q; mostra(); campo.focus(); });
  const q0 = new URLSearchParams(location.search).get('q');
  if (q0) campo.value = q0;
  mostra();
})();
