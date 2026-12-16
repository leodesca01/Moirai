/* Persone, glossario, fonti: ricerca e filtri sugli elenchi. */
(function () {
  'use strict';
  const { $, $$ } = window.Moire;
  const piano = (t) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  function elenco({ voci, cerca, conta, nome, filtro }) {
    if (!voci.length) return;
    const testo = new Map(voci.map((v) => [v, piano(v.textContent)]));
    let q = '';
    const applica = () => {
      let n = 0;
      for (const v of voci) {
        const ok = (!q || testo.get(v).includes(q)) && (!filtro || filtro(v));
        v.hidden = !ok;
        if (ok) n++;
      }
      if (conta) conta.textContent = n === voci.length ? '' : `${n} ${nome} su ${voci.length}.`;
    };
    cerca && cerca.addEventListener('input', (e) => { q = piano(e.target.value.trim()); applica(); });
    return applica;
  }
  // persone
  const fili = new Set(['mol', 'calc', 'mis']);
  const aP = elenco({ voci: $$('.pers'), cerca: $('#peCerca'), conta: $('#peConta'), nome: 'schede', filtro: (v) => !v.dataset.fili || v.dataset.fili.split(' ').some((f) => fili.has(f)) });
  for (const b of $$('.persone .chip[data-filo]'))
    b.addEventListener('click', () => {
      const su = b.getAttribute('aria-pressed') !== 'true';
      b.setAttribute('aria-pressed', String(su));
      su ? fili.add(b.dataset.filo) : fili.delete(b.dataset.filo);
      aP && aP();
    });
  // glossario
  elenco({ voci: $$('.gv'), cerca: $('#glCerca'), nome: 'voci' });
  // fonti
  const tipi = new Set($$('.fonti .chip[data-tipo]').map((b) => b.dataset.tipo));
  const aF = elenco({ voci: $$('.fonti-tutte li'), cerca: $('#foCerca'), conta: $('#foConta'), nome: 'riferimenti', filtro: (v) => tipi.has(v.dataset.tipo) });
  for (const b of $$('.fonti .chip[data-tipo]'))
    b.addEventListener('click', () => {
      const su = b.getAttribute('aria-pressed') !== 'true';
      b.setAttribute('aria-pressed', String(su));
      su ? tipi.add(b.dataset.tipo) : tipi.delete(b.dataset.tipo);
      aF && aF();
    });
  // se l'ancora punta a una voce, la si porta in vista dopo i filtri
  const t = location.hash && document.getElementById(location.hash.slice(1));
  if (t) t.scrollIntoView();
})();
