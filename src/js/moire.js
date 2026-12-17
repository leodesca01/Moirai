/* Moire: comportamento comune e cassetta degli attrezzi per le vetrine.
   Nessuna dipendenza. Funziona anche aprendo i file dal disco. */
(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const ridotto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const memoria = {
    leggi(k) { try { return localStorage.getItem(k); } catch { return null; } },
    scrivi(k, v) { try { localStorage.setItem(k, v); } catch {} },
  };

  /* ---------- elementi ---------- */
  function applica(el, attrs, figli, svg) {
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k === 'class') el.setAttribute('class', v);
      else if (k === 'text') el.textContent = v;
      else if (k === 'html') el.innerHTML = v;
      else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
      else if (k === 'on') for (const [e, f] of Object.entries(v)) el.addEventListener(e, f);
      else el.setAttribute(k, v === true ? '' : v);
    }
    for (const f of figli.flat(Infinity)) if (f != null && f !== false) el.append(f.nodeType ? f : document.createTextNode(f));
    return el;
  }
  const h = (tag, attrs, ...figli) => applica(document.createElement(tag), attrs, figli);
  const s = (tag, attrs, ...figli) => applica(document.createElementNS('http://www.w3.org/2000/svg', tag), attrs, figli, true);

  /* ---------- numeri e caso ---------- */
  // numeri all'italiana; anche le migliaia di quattro cifre hanno il punto (4.361), come nei testi della mostra.
  // Gli anni non passano di qui: si scrivono come sono.
  const num = (x, cifre = 0) => {
    if (!Number.isFinite(x)) return '–';
    const t = x.toLocaleString('it-IT', { minimumFractionDigits: cifre, maximumFractionDigits: cifre });
    return t.replace(/^(-?)(\d)(\d{3})(?=,|$)/, '$1$2.$3');
  };
  // notazione scientifica leggibile: 3,2 × 10⁻⁸
  const APICI = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
  const sci = (x, cifre = 1) => {
    if (!Number.isFinite(x)) return '–';
    if (x === 0) return '0';
    const e = Math.floor(Math.log10(Math.abs(x)));
    if (e > -4 && e < 5) return num(x, Math.max(0, cifre - e));
    const m = x / 10 ** e;
    return `${num(m, cifre)} × 10${String(e).split('').map((c) => APICI[c]).join('')}`;
  };
  function rng(seme = 1) {
    let a = seme >>> 0;
    return function () {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const normale = (r) => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
  function poisson(r, lambda) {
    if (lambda > 60) return Math.max(0, Math.round(lambda + Math.sqrt(lambda) * normale(r)));
    const L = Math.exp(-lambda);
    let k = 0, p = 1;
    do { k++; p *= r(); } while (p > L);
    return k - 1;
  }
  function binomiale(r, n, p) {
    if (n > 200) return Math.min(n, Math.max(0, Math.round(n * p + Math.sqrt(n * p * (1 - p)) * normale(r))));
    let k = 0;
    for (let i = 0; i < n; i++) if (r() < p) k++;
    return k;
  }

  /* ---------- comandi ---------- */
  let contatore = 0;
  const idNuovo = (p) => `${p}-${++contatore}`;
  function cursore({ etichetta, min, max, passo = 1, valore, formato = (v) => num(v), su }) {
    const id = idNuovo('cur');
    const out = h('output', { for: id, text: formato(valore) });
    const input = h('input', { type: 'range', id, min, max, step: passo, value: valore });
    input.addEventListener('input', () => { out.textContent = formato(+input.value); su && su(+input.value); });
    const el = h('div', { class: 'w-campo' }, h('label', { for: id }, h('span', { text: etichetta }), out), input);
    return { el, input, get valore() { return +input.value; }, set valore(v) { input.value = v; out.textContent = formato(+input.value); } };
  }
  function scelta({ etichetta, opzioni, valore, su }) {
    const gruppo = h('div', { class: 'w-seg', role: 'group', 'aria-label': etichetta });
    let attuale = valore;
    const bottoni = opzioni.map((o) => {
      const b = h('button', { type: 'button', 'aria-pressed': String(o.v === valore), text: o.t, title: o.titolo });
      b.addEventListener('click', () => { imposta(o.v); su && su(o.v); });
      gruppo.append(b);
      return [o.v, b];
    });
    function imposta(v) { attuale = v; for (const [ov, b] of bottoni) b.setAttribute('aria-pressed', String(ov === v)); }
    const el = h('div', { class: 'w-campo' }, etichetta ? h('span', { class: 'w-lab', text: etichetta }) : null, gruppo);
    return { el, get valore() { return attuale; }, set valore(v) { imposta(v); } };
  }
  const bottone = (testo, su, { pieno = false } = {}) => h('button', { type: 'button', class: 'w-btn' + (pieno ? ' pieno' : ''), text: testo, on: { click: su } });
  function campo({ etichetta, valore = '', su, tipo = 'text', segnaposto = '', righe = 0, attributi = {} }) {
    const id = idNuovo('cam');
    const input = righe ? h('textarea', { id, rows: righe, placeholder: segnaposto, spellcheck: 'false', ...attributi }) : h('input', { type: tipo, id, placeholder: segnaposto, spellcheck: 'false', autocomplete: 'off', ...attributi });
    input.value = valore;
    input.addEventListener('input', () => su && su(input.value));
    const el = h('div', { class: 'w-campo' }, h('label', { for: id, text: etichetta }), input);
    return { el, input, get valore() { return input.value; }, set valore(v) { input.value = v; } };
  }
  function menu({ etichetta, opzioni, valore, su }) {
    const id = idNuovo('men');
    const sel = h('select', { id }, opzioni.map((o) => h('option', { value: o.v, text: o.t })));
    sel.value = valore;
    sel.addEventListener('change', () => su && su(sel.value));
    const el = h('div', { class: 'w-campo' }, h('label', { for: id, text: etichetta }), sel);
    return { el, input: sel, get valore() { return sel.value; }, set valore(v) { sel.value = v; } };
  }
  // prima lettera maiuscola solo se la prima parola è una parola comune: «r», «Aa», «pH», «tRNA» restano come sono
  const maiuscola = (t) => {
    const prima = String(t ?? '').split(/\s/)[0];
    return prima.length > 1 && /^[a-zà-ÿ]+$/.test(prima) ? t.charAt(0).toUpperCase() + t.slice(1) : t;
  };
  function letture(voci) {
    const mappa = {};
    const el = h('div', { class: 'w-letture', 'aria-live': 'polite' }, voci.map((v) => {
      const b = h('b', { text: v.valore ?? '–' });
      mappa[v.id] = b;
      return h('div', { class: 'w-lettura' }, b, h('span', { text: maiuscola(v.etichetta) }));
    }));
    return { el, imposta(id, t) { if (mappa[id]) mappa[id].textContent = t; } };
  }
  const due = (palco, pannello, { pari = false } = {}) => h('div', { class: 'w-g2' + (pari ? ' pari' : '') }, palco, pannello);
  const palco = (...figli) => h('div', { class: 'w-palco' }, ...figli);
  const pannello = (...figli) => h('div', { class: 'w-pannello' }, ...figli);
  const nota = (html) => h('p', { class: 'w-nota', html });

  /* ---------- disegno ---------- */
  const css = (el, nome) => getComputedStyle(el).getPropertyValue(nome).trim();
  // tela ad alta densità: restituisce canvas, contesto già scalato e misure logiche
  function tela(w, hh, { max = 2 } = {}) {
    const dpr = Math.min(max, window.devicePixelRatio || 1);
    const canvas = h('canvas', { width: Math.round(w * dpr), height: Math.round(hh * dpr), style: { aspectRatio: `${w}/${hh}` } });
    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);
    return { canvas, ctx, w, h: hh, dpr };
  }
  const tacche = (a, b, n = 5) => {
    const passo0 = (b - a) / n;
    const p10 = 10 ** Math.floor(Math.log10(passo0));
    const passo = [1, 2, 2.5, 5, 10].map((k) => k * p10).find((k) => k >= passo0) || passo0;
    const out = [];
    for (let v = Math.ceil(a / passo) * passo; v <= b + passo * 1e-9; v += passo) out.push(Math.abs(v) < passo * 1e-9 ? 0 : +v.toPrecision(12));
    return out;
  };
  // testo leggibile negli SVG che si restringono: imposta --zoom (tra 1 e 1,6) in base alla larghezza logica w.
  // Il testo che usa le classi w-asse o w-txt cresce di conseguenza. dopo(z) viene chiamata a ogni cambio.
  function zoom(svg, w, dopo) {
    const applica = (largo) => {
      if (!(largo > 0)) return;
      const z = Math.max(1, Math.min(1.6, w / largo));
      svg.style.setProperty('--zoom', z.toFixed(2));
      if (dopo) dopo(z);
    };
    if ('ResizeObserver' in window) new ResizeObserver(([e]) => applica(e.contentRect.width)).observe(svg);
    return applica;
  }
  // grafico cartesiano in SVG con assi coerenti in tutta la mostra
  function grafico({ w = 640, h: alt = 380, m = { t: 16, r: 18, b: 44, l: 54 }, x, y, titolo }) {
    const svg = s('svg', { viewBox: `0 0 ${w} ${alt}`, role: 'img', 'aria-label': titolo || 'Grafico' });
    const scala = (asse, r0, r1) => {
      const [a, b] = asse.dom;
      return asse.log
        ? (v) => r0 + ((Math.log10(Math.max(v, 1e-300)) - Math.log10(a)) / (Math.log10(b) - Math.log10(a))) * (r1 - r0)
        : (v) => r0 + ((v - a) / (b - a)) * (r1 - r0);
    };
    const X = scala(x, m.l, w - m.r);
    const Y = scala(y, alt - m.b, m.t);
    const assi = s('g', { class: 'w-asse' });
    const tx = x.tacche || (x.log ? potenze(x.dom) : tacche(x.dom[0], x.dom[1], x.n || 6));
    const ty = y.tacche || (y.log ? potenze(y.dom) : tacche(y.dom[0], y.dom[1], y.n || 5));
    // un asse di anni (interi tra 1000 e 2200) non prende il punto delle migliaia
    const anni = tx.length > 0 && tx.every((v) => Number.isInteger(v) && v >= 1000 && v <= 2200);
    const fx = x.fmt || ((v) => (anni ? String(v) : num(v, v % 1 ? 1 : 0)));
    const fy = y.fmt || ((v) => num(v, v % 1 ? 1 : 0));
    for (const v of ty) {
      assi.append(s('line', { x1: m.l, x2: w - m.r, y1: Y(v), y2: Y(v), 'stroke-dasharray': '2 4' }));
      assi.append(s('text', { x: m.l - 8, y: Y(v) + 4, 'text-anchor': 'end', text: fy(v) }));
    }
    for (const v of tx) {
      assi.append(s('line', { x1: X(v), x2: X(v), y1: alt - m.b, y2: alt - m.b + 5 }));
      assi.append(s('text', { x: X(v), y: alt - m.b + 19, 'text-anchor': 'middle', text: fx(v) }));
    }
    assi.append(s('line', { x1: m.l, x2: w - m.r, y1: alt - m.b, y2: alt - m.b }));
    if (x.etichetta) assi.append(s('text', { x: w - m.r, y: alt - 6, 'text-anchor': 'end', text: x.etichetta }));
    const etY = y.etichetta ? s('text', { x: 4, y: 11, text: y.etichetta }) : null;
    if (etY) assi.append(etY);
    const g = s('g');
    svg.append(assi, g);
    // quando il grafico si restringe il testo cresce in proporzione (zoom), e l'etichetta dell'asse y sale quanto
    // serve per non toccare la prima tacca: il disegno si allunga verso l'alto invece di tagliarla
    zoom(svg, w, (z) => {
      if (!etY) return;
      const corpo = 11.5 * z;
      const sopra = Math.max(0, 1.75 * corpo - m.t - 2);
      svg.setAttribute('viewBox', `0 ${(-sopra).toFixed(1)} ${w} ${(alt + sopra).toFixed(1)}`);
      etY.setAttribute('y', (0.78 * corpo + 1 - sopra).toFixed(1));
    });
    const linea = (punti, attrs = {}) => {
      const d = punti.map((p, i) => `${i ? 'L' : 'M'}${X(p[0]).toFixed(1)} ${Y(p[1]).toFixed(1)}`).join('');
      const el = s('path', { d, fill: 'none', stroke: 'currentColor', 'stroke-width': 2, 'stroke-linejoin': 'round', ...attrs });
      g.append(el);
      return el;
    };
    return { svg, X, Y, g, assi, linea, m, w, h: alt };
  }
  const potenze = ([a, b]) => {
    const out = [];
    for (let e = Math.ceil(Math.log10(a) - 1e-9); e <= Math.floor(Math.log10(b) + 1e-9); e++) out.push(10 ** e);
    return out;
  };

  // ciclo di animazione che gira solo mentre l'elemento è in vista; passo(dt in secondi, t totale)
  function anima(el, passo) {
    let id = 0, prima = 0, t = 0, inVista = false, acceso = false;
    const giro = (ora) => {
      const dt = prima ? Math.min(0.1, (ora - prima) / 1000) : 0;
      prima = ora; t += dt;
      passo(dt, t);
      id = acceso && inVista ? requestAnimationFrame(giro) : 0;
    };
    const riparti = () => { if (acceso && inVista && !id) { prima = 0; id = requestAnimationFrame(giro); } };
    if ('IntersectionObserver' in window) new IntersectionObserver((v) => { inVista = v[0].isIntersecting; riparti(); }).observe(el);
    else inVista = true;
    return { via() { acceso = true; riparti(); }, ferma() { acceso = false; cancelAnimationFrame(id); id = 0; }, get acceso() { return acceso; } };
  }

  // foglio di stile di una vetrina: inserito una volta sola
  function stile(id, testo) {
    if (document.getElementById('stile-' + id)) return;
    document.head.append(h('style', { id: 'stile-' + id, text: testo }));
  }

  /* ---------- registro delle vetrine ---------- */
  const registro = {};
  let osservatore = null;
  function avvia(el) {
    if (el.dataset.su) return;
    const fn = registro[el.dataset.widget];
    if (!fn) return;
    el.dataset.su = '1';
    el.querySelector('noscript')?.remove();
    try {
      fn(el, el.dataset);
    } catch (err) {
      console.error('Vetrina ' + el.dataset.widget, err);
      el.append(h('p', { class: 'w-nota', text: 'Questa vetrina non è riuscita a partire. Ricarica la pagina; se il problema resta, il resto della sala si legge comunque.' }));
    }
  }
  function monta() {
    const attesa = $$('.widget[data-widget]:not([data-su])').filter((el) => registro[el.dataset.widget]);
    if (!attesa.length) return;
    if (!('IntersectionObserver' in window)) return attesa.forEach(avvia);
    osservatore = osservatore || new IntersectionObserver((voci) => {
      for (const v of voci) if (v.isIntersecting) { osservatore.unobserve(v.target); avvia(v.target); }
    }, { rootMargin: '500px 0px' });
    attesa.forEach((el) => osservatore.observe(el));
  }
  function widget(nome, fn) { registro[nome] = fn; if (document.readyState !== 'loading') monta(); }

  /* ---------- leve: livello esperto, per chi guida ---------- */
  function leve() {
    const lE = $('#levaEsperti'), lG = $('#levaGuida');
    const esperti = (si, ricorda = true) => {
      lE && lE.setAttribute('aria-pressed', String(si));
      document.body.classList.toggle('esperti', si);
      $$('details.exp').forEach((d) => (d.open = si));
      ricorda && memoria.scrivi('moire-esperti', si ? '1' : '0');
    };
    const guida = (si) => {
      lG && lG.setAttribute('aria-pressed', String(si));
      document.body.classList.toggle('guida', si);
      memoria.scrivi('moire-guida', si ? '1' : '0');
    };
    lE && lE.addEventListener('click', () => esperti(lE.getAttribute('aria-pressed') !== 'true'));
    lG && lG.addEventListener('click', () => guida(lG.getAttribute('aria-pressed') !== 'true'));
    if (memoria.leggi('moire-esperti') === '1') esperti(true, false);
    if (memoria.leggi('moire-guida') === '1') guida(true);
    document.addEventListener('keydown', (e) => {
      if (!document.body.classList.contains('guida') || e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.target.closest('input,textarea,select,button,[contenteditable],.widget')) return;
      const dove = e.key === 'ArrowRight' ? document.body.dataset.succ : e.key === 'ArrowLeft' ? document.body.dataset.prec : null;
      if (dove) location.href = dove;
    });
    // se si arriva con un'ancora dentro un approfondimento chiuso, lo si apre
    const apri = () => { const t = location.hash && document.getElementById(location.hash.slice(1)); const d = t && t.closest('details'); if (d) d.open = true; };
    addEventListener('hashchange', apri); apri();
  }

  /* ---------- scheda volante: fonti, glossario, persone ---------- */
  function schede() {
    const sv = $('#schedaVolante');
    if (!sv) return;
    let dati = { g: {}, p: {} };
    try { dati = JSON.parse($('#datiPagina')?.textContent || '{"g":{},"p":{}}'); } catch {}
    let ancora = null, timer = null;
    const chiudi = () => { sv.hidden = true; ancora = null; };
    const contenuto = (a) => {
      if (a.dataset.rif) {
        const li = document.getElementById('f-' + a.dataset.rif);
        if (!li) return null;
        return `<p class="sv-k">Fonte ${a.textContent}${a.dataset.loc ? ' · ' + a.dataset.loc : ''}</p><p>${li.innerHTML}</p><p><a href="#f-${a.dataset.rif}">Vai all’elenco delle fonti</a></p>`;
      }
      if (a.dataset.g && dati.g[a.dataset.g]) {
        const v = dati.g[a.dataset.g];
        return `<p class="sv-k">Glossario</p><h5>${v.t}</h5><p>${v.d}</p><p><a href="${a.getAttribute('href')}">Apri il glossario</a></p>`;
      }
      if (a.dataset.p && dati.p[a.dataset.p]) {
        const v = dati.p[a.dataset.p];
        return `<p class="sv-k">${v.a || 'Persona'}</p><h5>${v.n}</h5><p>${v.r}</p><p><a href="${a.getAttribute('href')}">Apri la scheda</a></p>`;
      }
      return null;
    };
    const apri = (a) => {
      const html = contenuto(a);
      if (!html) return false;
      sv.innerHTML = html;
      sv.hidden = false;
      ancora = a;
      const r = a.getBoundingClientRect();
      const lw = sv.offsetWidth, lh = sv.offsetHeight;
      let x = r.left + scrollX + r.width / 2 - lw / 2;
      x = Math.max(scrollX + 12, Math.min(x, scrollX + document.documentElement.clientWidth - lw - 12));
      let y = r.bottom + scrollY + 8;
      if (r.bottom + lh + 16 > innerHeight && r.top - lh - 8 > 0) y = r.top + scrollY - lh - 8;
      sv.style.left = x + 'px';
      sv.style.top = y + 'px';
      return true;
    };
    const SEL = '.cit a[data-rif], a.gl[data-g], a.pe[data-p]';
    document.addEventListener('click', (e) => {
      const a = e.target.closest(SEL);
      if (a && !sv.contains(a)) {
        if (ancora === a) return chiudi(); // secondo clic: chiude e segue il link
        if (apri(a)) e.preventDefault();
      } else if (!sv.contains(e.target)) chiudi();
      else if (e.target.closest('a')) chiudi();
    });
    if (matchMedia('(hover:hover)').matches) {
      document.addEventListener('mouseover', (e) => {
        const a = e.target.closest(SEL);
        if (a && !sv.contains(a)) { clearTimeout(timer); timer = setTimeout(() => apri(a), 180); }
        else if (sv.contains(e.target)) clearTimeout(timer);
      });
      document.addEventListener('mouseout', (e) => {
        if (e.target.closest(SEL) || sv.contains(e.target)) { clearTimeout(timer); timer = setTimeout(() => { if (!sv.matches(':hover') && !(ancora && ancora.matches(':hover'))) chiudi(); }, 260); }
      });
    }
    document.addEventListener('keydown', (e) => e.key === 'Escape' && chiudi());
  }

  /* ---------- striscia: porta in vista la sala corrente ---------- */
  function striscia() {
    const c = $('.striscia [aria-current]');
    const st = $('.striscia');
    if (c && st && st.scrollWidth > st.clientWidth) st.scrollLeft = c.parentElement.offsetLeft - st.clientWidth / 2 + c.offsetWidth / 2;
  }

  /* ---------- figure: se scorrono in orizzontale devono essere raggiungibili da tastiera ---------- */
  function figure() {
    const aggiorna = () => {
      for (const f of document.querySelectorAll('.fig-art')) {
        if (f.scrollWidth > f.clientWidth + 1) { f.tabIndex = 0; f.classList.add('scorre'); }
        else { f.removeAttribute('tabindex'); f.classList.remove('scorre'); }
      }
    };
    aggiorna();
    let attesa = 0;
    window.addEventListener('resize', () => { clearTimeout(attesa); attesa = setTimeout(aggiorna, 150); });
  }

  window.Moire = { widget, stile, h, s, $, $$, num, sci, rng, normale, poisson, binomiale, cursore, scelta, bottone, campo, menu, letture, due, palco, pannello, nota, css, tela, grafico, zoom, tacche, anima, ridotto, memoria };

  const via = () => { leve(); schede(); striscia(); figure(); monta(); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', via);
  else via();
})();
