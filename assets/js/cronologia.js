/* Cronologia: filtri per filo, livello di dettaglio e ricerca. */
(function () {
  'use strict';
  const { $, $$ } = window.Moire;
  const voci = $$('.cr-e');
  const testo = new Map(voci.map((v) => [v, v.textContent.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')]));
  const stato = { fili: new Set(['mol', 'calc', 'mis']), tier: 2, q: '' };
  const conta = $('#crConta'), vuoto = $('#crVuoto');
  function applica() {
    let n = 0;
    const q = stato.q.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
    for (const v of voci) {
      const fili = v.dataset.fili.split(' ');
      const ok = fili.some((f) => stato.fili.has(f)) && (q ? testo.get(v).includes(q) : Number(v.dataset.tier) <= stato.tier);
      v.hidden = !ok;
      if (ok) n++;
    }
    for (const d of $$('.cr-dec')) d.hidden = !d.querySelector('.cr-e:not([hidden])');
    conta.textContent = `${n} ${n === 1 ? 'tappa' : 'tappe'} su ${voci.length}` + (q ? ' (la ricerca guarda in tutti i livelli di dettaglio)' : '');
    vuoto.hidden = n > 0;
  }
  for (const b of $$('.chip[data-filo]'))
    b.addEventListener('click', () => {
      const f = b.dataset.filo, su = b.getAttribute('aria-pressed') !== 'true';
      b.setAttribute('aria-pressed', String(su));
      su ? stato.fili.add(f) : stato.fili.delete(f);
      applica();
    });
  for (const b of $$('.chip[data-tier]'))
    b.addEventListener('click', () => {
      stato.tier = Number(b.dataset.tier);
      for (const x of $$('.chip[data-tier]')) x.setAttribute('aria-pressed', String(x === b));
      applica();
    });
  $('#crCerca').addEventListener('input', (e) => { stato.q = e.target.value; applica(); });
  // se si arriva con un'ancora su un evento nascosto dal filtro, si mostra tutto
  const bersaglio = location.hash && document.getElementById(location.hash.slice(1));
  if (bersaglio && bersaglio.classList.contains('cr-e') && Number(bersaglio.dataset.tier) > stato.tier) {
    stato.tier = 3;
    for (const x of $$('.chip[data-tier]')) x.setAttribute('aria-pressed', String(x.dataset.tier === '3'));
  }
  applica();
  if (bersaglio) bersaglio.scrollIntoView();
})();
