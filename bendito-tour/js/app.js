{
const $ = id => document.getElementById(id);
const KEY = 'bendito-solicitud';
const MAX = 60;
const icon = n => `<svg aria-hidden="true"><use href="#${n}"/></svg>`;
const img = (n, alt = '') => `<img src="img/${n}.webp" alt="${alt}" loading="lazy">`;
const cop = n => '$' + n.toLocaleString('es-CO') + ' COP';
const by = (list, id) => list.find(x => x.id === id);
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const today = () => iso(new Date());
const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const longDate = s => parse(s).toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const fresh = () => ({ date: '', guests: 6, plan: 'islas', boat: '', stops: [...by(PLANS, 'islas').stops], media: [], shots: [], occasion: '', name: '', notes: '' });

let S = fresh(), month = new Date(), shot = SHOTS[0], openTour = 0, note = '';
if (new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate() - month.getDate() < 3) month = new Date(month.getFullYear(), month.getMonth() + 1, 1);
const fits = b => !b.cap || S.guests <= b.cap;

/* ---- bloques fijos ---- */
$('included').innerHTML = INCLUDED.map(([i, t, p]) => `<li>${icon(i)}<div><h3>${t}</h3><p>${p}</p></div></li>`).join('');
$('faq').innerHTML = FAQ.map(([q, a]) => `<details><summary>${q}${icon('plus')}</summary><p>${a}</p></details>`).join('');
$('rail').innerHTML = GALLERY.map(([i, t]) => `<figure>${img(i, t)}<figcaption>${t}</figcaption></figure>`).join('');
$('f-fleet').innerHTML = BOATS.map(b => `<button type="button" data-boat="${b.id}">${b.name}</button>`).join('');
$('q-plan').innerHTML = PLANS.map(p => `<option value="${p.id}">${p.name}</option>`).join('');
$('fleet').innerHTML = BOATS.map(b => `<button type="button" class="card" data-boat="${b.id}"><span class="ph">${img(b.img)}</span><span class="in"><span><strong>${b.name}</strong><span>${b.line}</span><span class="sp">${b.cap ? `Hasta ${b.cap} personas` : 'Consulta el cupo'}, ${b.motor}</span></span><span class="go">${icon('arrow-up-right')}</span></span></button>`).join('');
$('tours').innerHTML = PLANS.map((p, i) => `<article class="tour">${img(p.img)}<button type="button" class="hit" data-tour="${i}" aria-label="Ver ${p.name}"></button><div class="tx"><h3>${p.name}</h3><div class="more"><p>${p.text}</p><p class="price">${p.price ? `${p.when}, desde ${cop(p.price)} por persona` : `${p.when}, precio según tu grupo`}</p><a class="btn" href="#reservar" data-plan="${p.id}">Elegir este plan</a></div></div></article>`).join('');
$('stops').innerHTML = STOPS.map(s => `<button type="button" class="stop" data-stop="${s.id}">${img(s.img)}<span class="ck"></span><span class="tx"><strong>${s.name}</strong>${s.text}${s.note ? `<small>${s.note}</small>` : ''}</span></button>`).join('');
$('shots').innerHTML = SHOTS.map(s => `<button type="button" class="chip" data-shot="${s.id}">${s.name}</button>`).join('');
$('media').innerHTML = MEDIA.map(m => `<button type="button" class="med" data-media="${m.id}">${icon(m.icon)}<strong>${m.name}</strong><span>${m.text}</span><b></b></button>`).join('');
$('occ').innerHTML = OCCASIONS.map(o => `<button type="button" class="chip" data-occ="${o}">${o}</button>`).join('');
$('b-plans').innerHTML = PLANS.map(p => `<button type="button" class="opt" data-plan="${p.id}"><strong>${p.name}</strong><span>${p.price ? 'Desde ' + cop(p.price) : 'Se cotiza'}</span></button>`).join('');
$('b-boats').innerHTML = [{ id: '', name: 'Recomiéndame', cap: -1 }, ...BOATS].map(b => `<button type="button" class="opt" data-pick="${b.id}"><strong>${b.name}</strong><span>${b.cap < 0 ? 'Según el grupo' : b.cap ? `Hasta ${b.cap}` : 'Consulta el cupo'}</span></button>`).join('');
$('b-stops').innerHTML = STOPS.map(s => `<button type="button" class="chip" data-stop="${s.id}">${s.name}</button>`).join('');
$('b-media').innerHTML = MEDIA.map(m => `<button type="button" class="chip" data-media="${m.id}">${icon(m.icon)}${m.name}</button>`).join('');

/* ---- cálculos ---- */
const chosenStops = () => STOPS.filter(s => S.stops.includes(s.id));
const suggested = () => BOATS.filter(b => b.cap && fits(b)).sort((a, b) => a.cap - b.cap)[0];
const boatText = () => S.boat ? by(BOATS, S.boat).name : suggested() ? `Sugerido: ${suggested().name}` : 'Más de un bote';
const usesStops = () => by(PLANS, S.plan).max > 0;
function rows() {
  const p = by(PLANS, S.plan), r = [['Plan', p.name], ['Fecha', S.date ? longDate(S.date) : 'Sin elegir'], ['Personas', String(S.guests)]];
  if (usesStops()) r.push(['Paradas', chosenStops().map(s => s.name).join(', ') || 'Por definir']);
  if (S.media.length) r.push(['Estudio', MEDIA.filter(m => S.media.includes(m.id)).map(m => m.name).join(', ')]);
  if (S.shots.length) r.push(['Tomas', SHOTS.filter(s => S.shots.includes(s.id)).map(s => s.name).join(', ')]);
  if (S.occasion) r.push(['Ocasión', S.occasion]);
  return r;
}
function message() {
  const p = by(PLANS, S.plan);
  return ['Hola, Bendito Tour. Quiero reservar:', '', ...rows().map(([k, v]) => `*${k}:* ${v}`), `*Bote:* ${boatText()}`,
    p.price ? `*Tarifa vista en la web:* desde ${cop(p.price)} por persona` : '', S.name.trim() ? `*Nombre:* ${S.name.trim()}` : '', S.notes.trim() ? `*Notas:* ${S.notes.trim()}` : '',
    '', '¿Me confirman disponibilidad y precio final?'].filter((l, i, a) => l || (i && a[i - 1])).join('\n');
}

/* ---- pintar ---- */
const press = (sel, test) => document.querySelectorAll(sel).forEach(e => e.setAttribute('aria-pressed', test(e)));
function calendar() {
  const y = month.getFullYear(), m = month.getMonth(), now = new Date();
  const lead = (new Date(y, m, 1).getDay() + 6) % 7, n = new Date(y, m + 1, 0).getDate();
  let h = `<div class="cal-h"><button type="button" data-mon="-1" aria-label="Mes anterior" ${y === now.getFullYear() && m === now.getMonth() ? 'disabled' : ''}>${icon('arrow-left')}</button><span>${month.toLocaleDateString('es-CO', { month: 'long', year: 'numeric' })}</span><button type="button" data-mon="1" aria-label="Mes siguiente">${icon('arrow-right')}</button></div><div class="grid">`;
  h += ['Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sá', 'Do'].map(d => `<span>${d}</span>`).join('');
  for (let d = 1; d <= n; d++) {
    const k = iso(new Date(y, m, d));
    h += `<button type="button" data-day="${k}" aria-label="${longDate(k)}" aria-pressed="${k === S.date}" ${k < today() ? 'disabled' : ''} ${d === 1 ? `style="grid-column:${lead + 1}"` : ''}>${d}</button>`;
  }
  $('cal').innerHTML = h + '</div>';
}
function studio() {
  const alt = +$('alt').value, im = $('shot-img');
  if (!im.src.endsWith(`/${shot.img}.webp`)) im.src = `img/${shot.img}.webp`;
  im.alt = shot.alt; im.style.objectPosition = shot.pos; im.style.transformOrigin = shot.pos;
  im.style.transform = `scale(${(1.9 - (alt - 15) / 85 * .9).toFixed(3)})`;
  $('hud-name').textContent = shot.name; $('hud-alt').textContent = alt; $('alt-out').textContent = `${alt} m`; $('shot-text').textContent = shot.text;
  const on = S.shots.includes(shot.id);
  $('shot-add').innerHTML = on ? `${icon('check')}Toma añadida` : `${icon('plus')}Añadir esta toma`;
  $('shot-add').setAttribute('aria-pressed', on);
  press('[data-shot]', e => e.dataset.shot === shot.id);
}
function render() {
  if (S.boat && !fits(by(BOATS, S.boat))) S.boat = '';
  document.querySelectorAll('[data-guests]').forEach(o => o.textContent = S.guests);
  const ok = BOATS.filter(b => b.cap && fits(b));
  $('fleet-msg').innerHTML = ok.length ? `Para <b>${S.guests} ${S.guests === 1 ? 'persona' : 'personas'}</b>: ${ok.map(b => b.name).join(', ').replace(/, ([^,]*)$/, ' o $1')}.` : `Para <b>${S.guests} personas</b> hace falta más de un bote. Escríbenos y lo armamos.`;
  document.querySelectorAll('.card').forEach(c => c.classList.toggle('no', !fits(by(BOATS, c.dataset.boat))));
  document.querySelectorAll('.tour').forEach((t, i) => t.classList.toggle('on', i === openTour));
  press('[data-stop]', e => S.stops.includes(e.dataset.stop));
  document.querySelectorAll('.stop .ck').forEach(c => c.innerHTML = icon(S.stops.includes(c.parentElement.dataset.stop) ? 'check' : 'plus'));
  press('[data-media]', e => S.media.includes(e.dataset.media));
  document.querySelectorAll('.med b').forEach(b => b.innerHTML = S.media.includes(b.parentElement.dataset.media) ? `${icon('check')}<span>En tu solicitud</span>` : `${icon('plus')}<span>Añadir</span>`);
  press('[data-occ]', e => e.dataset.occ === S.occasion);
  press('.opt[data-plan]', e => e.dataset.plan === S.plan);
  document.querySelectorAll('[data-pick]').forEach(e => { e.disabled = !!e.dataset.pick && !fits(by(BOATS, e.dataset.pick)); e.setAttribute('aria-pressed', e.dataset.pick === S.boat); });
  $('route').innerHTML = ['Cartagena', ...chosenStops().map(s => s.name), 'Regreso'].map(s => `<li>${s}</li>`).join('');
  $('route-note').textContent = note;
  $('fs-stops').hidden = !usesStops();
  $('q-date').value = S.date; $('q-date').min = today(); $('q-plan').value = S.plan;
  if ($('name').value !== S.name) $('name').value = S.name;
  if ($('notes').value !== S.notes) $('notes').value = S.notes;
  calendar(); studio();
  const p = by(PLANS, S.plan), b = by(BOATS, S.boat) || suggested();
  $('t-img').src = `img/${b ? b.img : 'trio'}.webp`; $('t-boat').textContent = boatText();
  $('t-list').replaceChildren(...rows().map(([k, v]) => { const d = document.createElement('div'), t = document.createElement('dt'), x = document.createElement('dd'); t.textContent = k; x.textContent = v; d.append(t, x); return d; }));
  $('t-price').innerHTML = p.price ? `<b>${cop(p.price * S.guests)}</b><span>Desde ${cop(p.price)} por persona. ${S.media.length ? 'Foto y video se cotizan aparte. ' : ''}Precio final por WhatsApp.</span>` : '<b>Por cotizar</b><span>Depende del bote, la fecha y la ruta.</span>';
  $('send').href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(message())}`; $('send').target = '_blank'; $('send').rel = 'noopener';
  if (S.date) $('warn').textContent = '';
  save();
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} }
function load(d) {
  if (!d || typeof d !== 'object') return;
  const n = { ...fresh(), ...d };
  if (!by(PLANS, n.plan)) n.plan = 'islas';
  if (!by(BOATS, n.boat)) n.boat = '';
  if (!n.date || n.date < today()) n.date = '';
  n.guests = Math.min(MAX, Math.max(1, +n.guests || 6));
  for (const k of ['stops', 'media', 'shots']) if (!Array.isArray(n[k])) n[k] = [];
  S = n;
}
const toggle = (k, v) => S[k] = S[k].includes(v) ? S[k].filter(x => x !== v) : [...S[k], v];
/* con más paradas de las que admite el plan (o en un plan sin islas), la solicitud pasa a bote privado */
function pickStop(id) {
  toggle('stops', id);
  const p = by(PLANS, S.plan);
  if (S.stops.length > p.max) { note = p.max ? `El ${p.name} lleva hasta ${p.max} paradas. Con ${S.stops.length} pasamos tu plan a Bote privado.` : 'Con paradas en las islas, tu plan pasa a Bote privado.'; S.plan = 'privado'; }
  else note = '';
}
function setPlan(id) { note = ''; S.plan = id; S.stops = [...by(PLANS, id).stops]; }

/* ---- eventos ---- */
let dBoat = '';
function openBoat(id) {
  const b = by(BOATS, id); dBoat = id;
  $('d-rail').innerHTML = b.pics.map(([i, t]) => img(i, t)).join('');
  $('d-name').textContent = b.name; $('d-text').textContent = b.text;
  $('d-specs').innerHTML = b.specs.map(s => `<li>${s}</li>`).join('');
  $('d-book').innerHTML = `Reservar ${b.name} ${icon('arrow-right')}`;
  $('boat').showModal(); $('boat').scrollTop = 0; $('d-rail').scrollLeft = 0;
}
document.addEventListener('click', e => {
  const t = e.target.closest('button,a'); if (!t) return;
  const d = t.dataset;
  if (d.d) S.guests = Math.min(MAX, Math.max(1, S.guests + +d.d));
  else if (d.boat) return openBoat(d.boat);
  else if (d.tour) openTour = +d.tour;
  else if (d.plan) setPlan(d.plan);
  else if (d.stop) pickStop(d.stop);
  else if (d.media) toggle('media', d.media);
  else if (d.occ) S.occasion = S.occasion === d.occ ? '' : d.occ;
  else if (d.shot) shot = by(SHOTS, d.shot);
  else if ('pick' in d) S.boat = d.pick;
  else if (d.mon) month = new Date(month.getFullYear(), month.getMonth() + +d.mon, 1);
  else if (d.day) S.date = d.day;
  else return;
  const back = d.day ? `[data-day="${d.day}"]` : d.mon ? `[data-mon="${d.mon}"]` : '';
  render(); if (back) document.querySelector(back)?.focus({ preventScroll: true });
});
$('shot-add').onclick = () => { toggle('shots', shot.id); if (S.shots.length && !S.media.some(m => m !== 'foto')) S.media.push('foto-dron'); render(); };
$('alt').oninput = studio;
$('q-date').onchange = e => { S.date = e.target.value >= today() ? e.target.value : ''; if (S.date) month = parse(S.date); render(); };
$('q-plan').onchange = e => { setPlan(e.target.value); render(); };
$('search').onsubmit = e => { e.preventDefault(); $('flota').scrollIntoView(); };
$('book').onsubmit = e => e.preventDefault();
for (const k of ['name', 'notes']) $(k).oninput = e => { S[k] = e.target.value; render(); };
$('send').onclick = e => { if (!S.date) { e.preventDefault(); $('warn').textContent = 'Elige una fecha en el calendario para enviar la solicitud.'; $('cal').scrollIntoView({ block: 'center' }); } };
$('copy').onclick = async () => {
  const l = $('copy').querySelector('span');
  try { await navigator.clipboard.writeText(message()); l.textContent = 'Solicitud copiada'; } catch { l.textContent = 'No se pudo copiar'; }
  setTimeout(() => l.textContent = 'Copiar solicitud', 2200);
};
$('reset').onclick = () => { S = fresh(); month = new Date(); render(); };
$('d-close').onclick = () => $('boat').close();
$('boat').onclick = e => { if (e.target === $('boat')) $('boat').close(); };
$('d-book').onclick = () => { S.boat = fits(by(BOATS, dBoat)) ? dBoat : S.boat; $('boat').close(); render(); $('reservar').scrollIntoView(); };
$('burger').onclick = () => $('burger').setAttribute('aria-expanded', $('nav').classList.toggle('open'));
$('menu').onclick = () => { $('nav').classList.remove('open'); $('burger').setAttribute('aria-expanded', false); };
const slide = n => $('rail').scrollBy({ left: n * $('rail').clientWidth * .7, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
$('g-prev').onclick = () => slide(-1); $('g-next').onclick = () => slide(1);
/* el botón flotante se esconde sobre el buscador y el módulo de reservas, para no tapar controles */
const busy = new Set();
const waObs = new IntersectionObserver(xs => { xs.forEach(x => x.isIntersecting ? busy.add(x.target) : busy.delete(x.target)); document.querySelector('.wa').classList.toggle('off', busy.size > 0); });
waObs.observe($('reservar')); waObs.observe($('search'));

const hot = window.claude?.hot;
hot?.snapshot(() => S);
const start = d => { let saved = null; try { saved = JSON.parse(localStorage.getItem(KEY)); } catch {} load(d?.plan ? d : saved); if (S.date) month = parse(S.date); render(); };
if (hot?.ready) hot.ready(start); else start(hot?.data);
}
