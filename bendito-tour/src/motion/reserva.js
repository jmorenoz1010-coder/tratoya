// La reserva: arma el mensaje con el plan, el bote, el día, el grupo y los extras, y lo abre en WhatsApp. Es una solicitud:
// no cobra ni confirma cupos. Lo elegido queda guardado en este navegador. Los enlaces de la página con data-plan,
// data-extra o data-bote-reserva dejan esa opción marcada antes de bajar hasta aquí.
import { MARCA, FROTA, RESERVA } from '../config.js';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const GUARDA = 'bendito-reserva';
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const MAX_PESSOAS = 60;

const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const deIso = (s) => { const [a, m, d] = s.split('-').map(Number); return new Date(a, m - 1, d); };
const porExtenso = (s) => { const d = deIso(s); return `${DIAS[d.getDay()]} ${d.getDate()} de ${MESES[d.getMonth()]} de ${d.getFullYear()}`; };

export function iniciaReserva() {
  const form = document.getElementById('reserva');
  if (!form) return;
  const $ = (s) => form.querySelector(s);
  const e = { plan: 'islas', paradas: [], bote: 'villa', dia: '', pessoas: 6, extras: [], nome: '' };
  try {
    const g = JSON.parse(localStorage.getItem(GUARDA) ?? '{}');
    if (RESERVA.planos.some((p) => p.id === g.plan)) e.plan = g.plan;
    if (g.bote === 'ayuda' || FROTA.botes.some((b) => b.id === g.bote)) e.bote = g.bote;
    if (Array.isArray(g.paradas)) e.paradas = RESERVA.paradas.filter((p) => g.paradas.includes(p));
    if (Array.isArray(g.extras)) e.extras = RESERVA.extras.map((x) => x.id).filter((x) => g.extras.includes(x));
    if (/^\d{4}-\d\d-\d\d$/.test(g.dia) && g.dia >= iso(new Date())) e.dia = g.dia;
    if (g.pessoas >= 1 && g.pessoas <= MAX_PESSOAS) e.pessoas = Math.round(g.pessoas);
  } catch { /* sin almacenamiento: se empieza de cero */ }

  const hoje = new Date();
  // en los últimos días del mes, el calendario abre en el siguiente
  const inicio = e.dia ? deIso(e.dia) : new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() + 3);
  let ano = inicio.getFullYear(), mes = inicio.getMonth();

  const calendario = () => {
    $('.cal__mes').textContent = `${MESES[mes]} ${ano}`;
    $('.cal__antes').disabled = ano === hoje.getFullYear() && mes === hoje.getMonth();
    const vazios = (new Date(ano, mes, 1).getDay() + 6) % 7;
    const total = new Date(ano, mes + 1, 0).getDate();
    const min = iso(hoje);
    let html = '<span></span>'.repeat(vazios);
    for (let d = 1; d <= total; d++) {
      const s = iso(new Date(ano, mes, d));
      html += `<button type="button" data-dia="${s}" aria-pressed="${s === e.dia}" aria-label="${porExtenso(s)}"${s < min ? ' disabled' : ''}>${d}</button>`;
    }
    $('.cal__dias').innerHTML = html;
  };

  const plano = () => RESERVA.planos.find((p) => p.id === e.plan);
  const bote = () => FROTA.botes.find((b) => b.id === e.bote);
  const extras = () => RESERVA.extras.filter((x) => e.extras.includes(x.id)).map((x) => x.t.toLowerCase());
  const mensagem = () => [
    'Hola, Bendito Tour. Quiero reservar:',
    `• Plan: ${plano().t}${e.plan === 'medida' && e.paradas.length ? ` (${e.paradas.join(', ')})` : ''}`,
    `• Bote: ${bote()?.nome ?? 'recomiéndenme uno'}`,
    `• Fecha: ${e.dia ? porExtenso(e.dia) : 'por definir'}`,
    `• Personas: ${e.pessoas}`,
    extras().length ? `• Foto y video, para cotizar aparte: ${extras().join(', ')}` : '',
    e.nome.trim() ? `• A nombre de: ${e.nome.trim()}` : '',
  ].filter(Boolean).join('\n');

  const atualiza = () => {
    for (const i of form.querySelectorAll('input[name=plan]')) i.checked = i.value === e.plan;
    for (const i of form.querySelectorAll('input[name=bote]')) i.checked = i.value === e.bote;
    for (const i of form.querySelectorAll('input[name=parada]')) i.checked = e.paradas.includes(i.value);
    for (const i of form.querySelectorAll('input[name=extra]')) i.checked = e.extras.includes(i.value);
    const paradas = $('.reserva__paradas');
    if (paradas.hidden !== (e.plan !== 'medida')) { paradas.hidden = e.plan !== 'medida'; ScrollTrigger.refresh(); }
    $('.conta__n').textContent = e.pessoas;
    $('.conta__menos').disabled = e.pessoas <= 1;
    $('.conta__mais').disabled = e.pessoas >= MAX_PESSOAS;
    const b = bote();
    const cabem = FROTA.botes.filter((x) => x.max && x.max >= e.pessoas).sort((x, y) => x.max - y.max)[0];
    $('.reserva__aviso').textContent = b?.max && e.pessoas > b.max
      ? `${b.nome} lleva hasta ${b.max} personas. ${cabem ? `Para tu grupo sirve ${cabem.nome}.` : 'Para tu grupo coordinamos más de un bote.'}`
      : '';
    $('.reserva__resumo').textContent = [plano().t, b?.nome ?? 'bote por recomendar', e.dia ? porExtenso(e.dia) : 'fecha por definir', `${e.pessoas} ${e.pessoas === 1 ? 'persona' : 'personas'}`, ...extras()].join(' · ');
    $('.reserva__envia').href = `https://wa.me/${MARCA.whatsapp}?text=${encodeURIComponent(mensagem())}`;
    // el nombre no se guarda en el navegador
    try { const { nome, ...resto } = e; void nome; localStorage.setItem(GUARDA, JSON.stringify(resto)); } catch { /* nada */ }
  };

  form.addEventListener('submit', (ev) => { ev.preventDefault(); $('.reserva__envia').click(); });
  form.addEventListener('change', (ev) => {
    const i = ev.target;
    const marcados = () => [...form.querySelectorAll(`input[name=${i.name}]:checked`)].map((x) => x.value);
    if (i.name === 'plan' || i.name === 'bote') e[i.name] = i.value;
    if (i.name === 'parada') e.paradas = marcados();
    if (i.name === 'extra') e.extras = marcados();
    atualiza();
  });
  $('input[name=nome]').addEventListener('input', (ev) => { e.nome = ev.target.value; atualiza(); });
  form.addEventListener('click', (ev) => {
    const b = ev.target.closest('button');
    if (!b) return;
    if (b.dataset.dia) {
      e.dia = e.dia === b.dataset.dia ? '' : b.dataset.dia;
      for (const x of form.querySelectorAll('[data-dia]')) x.setAttribute('aria-pressed', String(x.dataset.dia === e.dia));
    }
    if (b.matches('.cal__antes, .cal__depois')) {
      const d = new Date(ano, mes + (b.matches('.cal__antes') ? -1 : 1), 1);
      ano = d.getFullYear(); mes = d.getMonth();
      calendario();
    }
    if (b.matches('.conta__mais')) e.pessoas = Math.min(MAX_PESSOAS, e.pessoas + 1);
    if (b.matches('.conta__menos')) e.pessoas = Math.max(1, e.pessoas - 1);
    atualiza();
  });

  document.addEventListener('click', (ev) => {
    const a = ev.target.closest('[data-plan], [data-extra], [data-bote-reserva]');
    if (!a) return;
    if (a.dataset.plan) e.plan = a.dataset.plan;
    if (a.dataset.boteReserva) e.bote = a.dataset.boteReserva;
    if (a.dataset.extra) e.extras = [...new Set([...e.extras, ...a.dataset.extra.split(',')])];
    atualiza();
  }, true);

  calendario();
  atualiza();
}
