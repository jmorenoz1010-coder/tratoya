import './style.css';
import { CONFIG, LOT_TYPES, LOT_SIZES } from './config.js';
import { lots, byNum, STATUS, state, money, matches, sizeClass, cycleStatus, exportStatuses, MAP, on } from './store.js';
import { createMasterplan2D } from './masterplan2d.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

// Precios: COP como principal y USD como referencia
const cop = mm => money(mm, { currency: 'COP' });
const usd = mm => money(mm, { currency: 'USD' });
const SEPARACION = 5; // MM COP
const copExact = mm => `$${mm.toLocaleString('es-CO', { maximumFractionDigits: 2 })} MM`;
const usdExact = mm => `USD ${Math.round((mm * 1e6) / CONFIG.trm).toLocaleString('es-CO')}`;

let toastT;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2600); }

$$('[data-money]').forEach(el => (el.textContent = cop(+el.dataset.money)));
$$('[data-usd]').forEach(el => (el.textContent = `(≈ ${usd(+el.dataset.usd)})`));

// ---------- navegación ----------
const nav = $('#nav'), burger = $('#burger'), menu = $('#mobileMenu');
addEventListener('scroll', () => nav.classList.toggle('scrolled', scrollY > 10), { passive: true });
function closeMenu() { menu.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); document.body.classList.remove('lock'); }
burger.addEventListener('click', () => {
  const o = !menu.classList.contains('open');
  menu.classList.toggle('open', o); burger.setAttribute('aria-expanded', String(o)); document.body.classList.toggle('lock', o);
});
menu.addEventListener('click', e => { if (e.target.closest('a')) closeMenu(); });
const sections = $$('.nav-links a').map(a => [a, $(a.getAttribute('href'))]);
const navIO = new IntersectionObserver(entries => entries.forEach(en => {
  if (en.isIntersecting) sections.forEach(([a, s]) => a.classList.toggle('active', s === en.target));
}), { rootMargin: '-45% 0px -50% 0px' });
sections.forEach(([, s]) => s && navIO.observe(s));

// ---------- aparición suave ----------
const fadeIO = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); fadeIO.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
$$('.sec-head, .tipo, .split > *, .gallery figure, .steps, .calc, .timeline, .team, .form').forEach(el => { el.classList.add('fade'); fadeIO.observe(el); });

// ---------- filtros (solo Etapa 2: lotes) ----------
state.filters.etapa = '2';
state.filters.status = new Set(['disponible']);

const map = createMasterplan2D($('#map'), {
  onSelect: l => (state.admin ? cycleStatus(l.n) : openLot(l)),
  money: mm => `${cop(mm)} · ${usd(mm)}`,
});

let sortKey = 'price', shown = 12;
function sorted(list) {
  const k = sortKey.replace('-', ''), dir = sortKey.startsWith('-') ? -1 : 1;
  return list.sort((a, b) => (a[k] - b[k]) * dir || a.n - b.n);
}
function renderList() {
  const list = sorted(lots.filter(matches));
  const avail = list.filter(l => l.status === 'disponible').length;
  $('#listCount').textContent = state.filters.status.size === 1 ? `${avail} lotes disponibles` : `${list.length} lotes · ${avail} disponibles`;
  $('#lotList').innerHTML = list.slice(0, shown).map(l => `
    <li><button data-lot="${l.n}">
      <span class="n"><i style="--c:${STATUS[l.status].color}"></i>Lote ${l.id}</span>
      <span class="p">${l.status === 'vendido' ? 'Vendido' : cop(l.price)}<small>${l.status === 'vendido' ? '' : usd(l.price)}</small></span>
      <span class="d">${l.t} · ${l.a} m²${l.w ? ' · frente al lago' : ''}</span>
    </button></li>`).join('') || '<li class="empty">No hay lotes con estos filtros.</li>';
  $('#moreBtn').hidden = list.length <= shown;
  $('#moreBtn').textContent = `Ver ${Math.min(12, list.length - shown)} lotes más`;
}
function refresh() { map.refresh(); renderList(); }

$('#typeSeg').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  $$('#typeSeg button').forEach(x => x.classList.toggle('on', x === b));
  state.filters.types = new Set(b.dataset.t ? [b.dataset.t] : []);
  shown = 12; refresh();
});
$('#onlyAvail').addEventListener('change', e => {
  state.filters.status = new Set(e.target.checked ? ['disponible'] : ['disponible', 'reservado', 'vendido']);
  shown = 12; refresh();
});
$('#onlyWater').addEventListener('change', e => { state.filters.water = e.target.checked; shown = 12; refresh(); });
$('#sortSel').addEventListener('change', e => { sortKey = e.target.value; renderList(); });
$('#moreBtn').addEventListener('click', () => { shown += 12; renderList(); });
document.addEventListener('click', e => { const b = e.target.closest('[data-lot]'); if (b) openLot(byNum(b.dataset.lot)); });
on('status', () => refresh());
refresh();

// ---------- tipos de lote ----------
const TYPE_IMG = { Aqua: 'img/lake-beach.webp', Vista: 'img/aerial-lake.webp', Altezza: 'img/lake-sunset.webp' };
$('#tipoGrid').innerHTML = LOT_SIZES.map(s => {
  const t = LOT_TYPES[s.t];
  const all = lots.filter(l => l.t === s.t);
  const avail = all.filter(l => l.status === 'disponible').length;
  const water = all.filter(l => l.w).length;
  return `<article class="tipo">
    <img src="${TYPE_IMG[s.t]}" alt="" loading="lazy" />
    <h3>${t.name}<small>${s.name}</small></h3>
    <p>${t.desc}</p>
    <dl>
      <div><dt>Área</dt><dd>${t.range}</dd></div>
      <div><dt>Lotes</dt><dd>${all.length} · ${avail} disponibles</dd></div>
      <div><dt>Frente al lago</dt><dd>${water ? water + ' lotes' : 'Con vista al agua'}</dd></div>
      <div><dt>Separación</dt><dd>$5 MM</dd></div>
    </dl>
    <div class="price">Desde ${cop(s.from)}<small>${usd(s.from)}</small></div>
    <a href="#lotes" class="link" data-type="${s.t}">Ver lotes ${t.name} en el plano</a>
  </article>`;
}).join('');
document.addEventListener('click', e => {
  const a = e.target.closest('[data-type]'); if (!a) return;
  $(`#typeSeg button[data-t="${a.dataset.type}"]`)?.click();
});

// ---------- detalle de lote ----------
const drawer = $('#lotDrawer');
let current = null;
function miniMap(l) {
  const pad = 320, xs = l.pts.map(p => p[0]), ys = l.pts.map(p => p[1]);
  const x0 = Math.min(...xs) - pad, y0 = Math.min(...ys) - pad, w = Math.max(...xs) - x0 + pad, h = Math.max(...ys) - y0 + pad;
  return `<svg class="mini-map" viewBox="${x0} ${y0} ${w} ${h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <image href="img/lot-map-1800.webp" x="0" y="0" width="${MAP.w}" height="${MAP.h}"/>
    <polygon class="me" points="${l.pts.map(p => p.join(',')).join(' ')}"/></svg>`;
}
function openLot(l) {
  if (!l || l.etapa !== 2) return;
  current = l;
  const st = STATUS[l.status], sold = l.status === 'vendido';
  const saldo = l.price - SEPARACION, cuota = saldo / 48;
  $('#ldKicker').textContent = `Etapa 2 · ${l.t}`;
  $('#ldTitle').textContent = `Lote ${l.id}`;
  $('#ldBody').innerHTML = `
    <span class="ld-status" style="--c:${st.color}">${st.label}</span>
    <div class="ld-price">${sold ? 'Lote vendido' : cop(l.price)}<small>${sold ? 'Le mostramos lotes similares disponibles.' : `≈ ${usd(l.price)} · precio de referencia`}</small></div>
    <dl class="ld-facts">
      <div><dt>Área</dt><dd>${l.a} m²</dd></div>
      <div><dt>Tipo</dt><dd>${l.t} · ${sizeClass(l).name}</dd></div>
      <div><dt>Frente al lago</dt><dd>${l.w ? 'Sí' : 'No, con vista al agua'}</dd></div>
      <div><dt>Entrega</dt><dd>Oct 2029 (estimada)</dd></div>
    </dl>
    ${sold ? '' : `<h4>Plan de pagos</h4>
    <dl class="ld-plan">
      <div><dt>Separación</dt><dd>${cop(SEPARACION)}</dd></div>
      <div><dt>Saldo</dt><dd>${cop(saldo)}</dd></div>
      <div><dt>48 cuotas de</dt><dd>${copExact(cuota)}</dd></div>
    </dl>`}
    <h4>Ubicación</h4>
    ${miniMap(l)}`;
  const msg = `Hola, me interesa el Lote ${l.id} (${l.t}, ${l.a} m²) de Cayetana en Barú.`;
  $('#ldFoot').innerHTML = sold
    ? `<button class="btn btn-dark" id="ldSimilar">Ver lotes ${l.t} disponibles</button>`
    : `<a class="btn btn-dark" href="#contacto" id="ldReserve">Separar este lote</a><a class="btn btn-line" target="_blank" rel="noopener" href="${waHref(msg)}">WhatsApp</a>`;
  $('#ldReserve')?.addEventListener('click', () => { closeDrawer(); prefill(`Lote ${l.t}`, `Quiero separar el Lote ${l.id} (${l.t}, ${l.a} m²).`); });
  $('#ldSimilar')?.addEventListener('click', () => {
    closeDrawer(); $('#onlyAvail').checked = true; $('#onlyAvail').dispatchEvent(new Event('change'));
    $(`#typeSeg button[data-t="${l.t}"]`)?.click(); $('#lotes').scrollIntoView({ behavior: 'smooth' });
  });
  $$('#lotList button').forEach(b => b.classList.toggle('on', +b.dataset.lot === l.n));
  map.focus(l);
  drawer.classList.add('open'); drawer.setAttribute('aria-hidden', 'false'); document.body.classList.add('lock');
  history.replaceState(null, '', '#lote-' + l.n);
  setTimeout(() => $('.x', drawer).focus(), 300);
}
function closeDrawer() {
  drawer.classList.remove('open'); drawer.setAttribute('aria-hidden', 'true'); document.body.classList.remove('lock');
  map.clearSelection();
  if (location.hash.startsWith('#lote-')) history.replaceState(null, '', location.pathname + location.search);
}
drawer.addEventListener('click', e => { if (e.target.closest('[data-close]')) closeDrawer(); });
addEventListener('keydown', e => { if (e.key === 'Escape') { closeDrawer(); closeMenu(); } });
function fromHash() { const m = location.hash.match(/^#lote-(\d+)/); if (m && (!current || current.n !== +m[1])) openLot(byNum(m[1])); }
addEventListener('hashchange', fromHash);
fromHash();

// ---------- calculadora ----------
const cType = $('#cType'), cPrice = $('#cPrice'), cDown = $('#cDown'), cTerm = $('#cTerm');
function setTypeMin() {
  const s = LOT_SIZES.find(x => x.t === cType.value);
  const max = Math.max(...lots.filter(l => l.t === s.t).map(l => l.price));
  cPrice.min = s.from; cPrice.max = Math.ceil(max / 10) * 10; cPrice.value = s.from;
}
function calc() {
  const P = +cPrice.value, down = P * (+cDown.value / 100), n = +cTerm.value;
  const saldo = Math.max(0, P - SEPARACION - down), cuota = saldo / n;
  $('#cPriceOut').textContent = cop(P);
  $('#cDownOut').textContent = down ? `${cDown.value}% · ${cop(down)}` : 'Ninguno';
  $('#cTermOut').textContent = `${n} meses`;
  $('#cMonthly').textContent = copExact(cuota);
  $('#cMonthlyUsd').textContent = `≈ ${usdExact(cuota)} al mes`;
  $('#cBreak').innerHTML = `<div><dt>Separación</dt><dd>${cop(SEPARACION)}</dd></div>${down ? `<div><dt>Abono inicial</dt><dd>${cop(down)}</dd></div>` : ''}<div><dt>Saldo financiado</dt><dd>${cop(saldo)}</dd></div>`;
}
cType.addEventListener('change', () => { setTypeMin(); calc(); });
[cPrice, cDown, cTerm].forEach(i => i.addEventListener('input', calc));
setTypeMin(); calc();
$('#cAsk').addEventListener('click', () => prefill(`Lote ${cType.value}`, `Quiero una cotización de un lote ${cType.value} de aprox. ${cop(+cPrice.value)} a ${cTerm.value} cuotas.`));

// ---------- contacto ----------
function waHref(text) { return `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(text)}`; }
$('#waLink').href = waHref('Hola, quiero información sobre los lotes de Cayetana en Barú.');
$('#mapsLink').href = CONFIG.mapsUrl;
function prefill(interes, msg) {
  const sel = $('#interes'); if ([...sel.options].some(o => o.text === interes)) sel.value = interes;
  if (msg) $('#msg').value = msg;
}
document.addEventListener('click', e => { const a = e.target.closest('[data-interes]'); if (a) prefill(a.dataset.interes); });
$('#contactForm').addEventListener('submit', e => {
  e.preventDefault();
  const f = e.target; let ok = true;
  $$('input[required]', f).forEach(i => {
    const bad = i.type === 'checkbox' ? !i.checked : !i.value.trim() || (i.type === 'email' && !/^\S+@\S+\.\S+$/.test(i.value));
    i.classList.toggle('invalid', bad); if (bad) ok = false;
  });
  if (!ok) { toast('Revise los campos marcados'); return; }
  const d = Object.fromEntries(new FormData(f));
  const body = `Nombre: ${d.nombre}\nTeléfono: ${d.tel}\nCorreo: ${d.email}\nInterés: ${d.interes}\nVisita: ${d.visita}\n\n${d.msg || ''}`;
  location.href = `mailto:${CONFIG.email}?subject=${encodeURIComponent('Solicitud de información · ' + d.interes)}&body=${encodeURIComponent(body)}`;
  $('.form-ok', f).hidden = false;
});

// ---------- modo asesor (?asesor) ----------
if (state.admin) {
  $('#adminBar').hidden = false;
  $('#onlyAvail').checked = false; $('#onlyAvail').dispatchEvent(new Event('change'));
  $('#adminExport').addEventListener('click', () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([exportStatuses()], { type: 'application/json' }));
    a.download = 'cayetana-disponibilidad.json'; a.click();
  });
}
