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
  // se si arriva con un'ancora su un evento nascosto dai filtri, i filtri si allargano quanto basta
  function mostra(id) {
    const el = id && document.getElementById(id);
    if (!el) return null;
    if (el.classList.contains('cr-e')) {
      if (Number(el.dataset.tier) > stato.tier) {
        stato.tier = Number(el.dataset.tier);
        for (const x of $$('.chip[data-tier]')) x.setAttribute('aria-pressed', String(Number(x.dataset.tier) === stato.tier));
      }
      const fili = el.dataset.fili.split(' ');
      if (!fili.some((f) => stato.fili.has(f))) {
        for (const f of fili) stato.fili.add(f);
        for (const x of $$('.chip[data-filo]')) x.setAttribute('aria-pressed', String(stato.fili.has(x.dataset.filo)));
      }
      if (stato.q) { stato.q = ''; $('#crCerca').value = ''; }
    }
    applica();
    return el;
  }
  // la pagina si può aprire già filtrata: cronologia.html?filo=calc&livello=1
  const par = new URLSearchParams(location.search);
  const filoChiesto = (par.get('filo') || '').split(',').filter((f) => ['mol', 'calc', 'mis'].includes(f));
  if (filoChiesto.length) {
    stato.fili = new Set(filoChiesto);
    for (const x of $$('.chip[data-filo]')) x.setAttribute('aria-pressed', String(stato.fili.has(x.dataset.filo)));
  }
  if (['1', '2', '3'].includes(par.get('livello'))) {
    stato.tier = Number(par.get('livello'));
    for (const x of $$('.chip[data-tier]')) x.setAttribute('aria-pressed', String(Number(x.dataset.tier) === stato.tier));
  }
  const iniziale = mostra(location.hash.slice(1));
  if (!iniziale) applica();
  else iniziale.scrollIntoView();
  window.addEventListener('hashchange', () => { const el = mostra(location.hash.slice(1)); if (el) el.scrollIntoView(); });

  // panorama: sulla corsia si cerca la tacca più vicina al puntatore
  const pano = $('#pano'), tip = $('#panoTip');
  if (pano && tip) {
    let accesa = null;
    const spegni = () => { if (accesa) accesa.classList.remove('su'); accesa = null; tip.hidden = true; };
    for (const corsia of $$('.pano-c .pano-l', pano)) {
      const tacche = $$('.pano-e', corsia).map((el) => ({ el, x: parseFloat(el.style.left) }));
      const vicina = (e) => {
        const r = corsia.getBoundingClientRect();
        const x = ((e.clientX - r.left) / r.width) * 100;
        let m = null, d = Infinity;
        for (const t of tacche) { const dd = Math.abs(t.x - x); if (dd < d) { d = dd; m = t; } }
        return m && (d * r.width) / 100 < 16 ? m : null;
      };
      corsia.addEventListener('pointermove', (e) => {
        const m = vicina(e);
        if (!m) return spegni();
        if (accesa !== m.el) { spegni(); accesa = m.el; accesa.classList.add('su'); }
        tip.textContent = m.el.dataset.t;
        tip.hidden = false;
        const rp = pano.getBoundingClientRect(), rc = corsia.getBoundingClientRect();
        const cx = rc.left - rp.left + (m.x / 100) * rc.width;
        tip.style.left = Math.max(0, Math.min(rp.width - tip.offsetWidth, cx - tip.offsetWidth / 2)) + 'px';
      });
      corsia.addEventListener('pointerleave', spegni);
      corsia.addEventListener('click', (e) => {
        const m = vicina(e);
        if (!m) return;
        e.preventDefault();
        const id = m.el.getAttribute('href').slice(1);
        if (location.hash.slice(1) === id) { const el = mostra(id); if (el) el.scrollIntoView(); }
        else location.hash = id;
      });
    }
  }
})();
