// La carpeta con pestañas de las extraescolares. Cambia con el clic, el toque y el teclado (flechas, Home, End). Mientras nadie la toca
// y está a la vista, cambia sola cada INTERVALO segundos, con un trazo de tiza dibujándose debajo de la pestaña
// activa como reloj; el primer clic en una pestaña apaga el cambio automático. El mouse quieto encima de ella (leyendo)
// detiene el cambio. El cambio: el cuerpo toma el color de la pestaña, el texto nuevo sube y la hoja del objeto aparece.
import gsap from 'gsap';
import { REDUZIDO } from './ease.js';

const INTERVALO = 5.5;

export function pasta() {
  const el = document.querySelector('[data-pasta]');
  if (!el) return null;
  const abas = [...el.querySelectorAll('[data-aba]')];
  const paineis = [...el.querySelectorAll('[data-painel]')];
  const riscos = abas.map((a) => {
    const p = a.querySelector('.aba__tempo path');
    if (!p) return null;
    p.setAttribute('pathLength', '1000');
    p.style.strokeDasharray = '1000 1100';
    p.setAttribute('stroke-dashoffset', 1020);
    return p;
  }).filter(Boolean);
  let atual = 0, sozinha = false, avista = false, segura = false, relogio = null;

  function cores(i) {
    const cs = getComputedStyle(abas[i]);
    el.style.setProperty('--cor-ativa', cs.getPropertyValue('--cor').trim());
    el.style.setProperty('--tinta-ativa', cs.getPropertyValue('--tinta-aba').trim() || 'var(--tinta)');
  }

  function mostra(i, { foco = false } = {}) {
    if (i === atual) return;
    const de = paineis[atual], para = paineis[i];
    abas.forEach((a, k) => { a.setAttribute('aria-selected', String(k === i)); a.tabIndex = k === i ? 0 : -1; });
    if (foco) abas[i].focus();
    cores(i);
    const pecasDe = [de, ...de.querySelectorAll('*')], pecasPara = [para, ...para.querySelectorAll('*')];
    gsap.killTweensOf([...pecasDe, ...pecasPara]);
    gsap.set(para, { opacity: 1 });
    para.hidden = false;
    if (REDUZIDO) { de.hidden = true; atual = i; return; }
    gsap.to(de, { opacity: 0, duration: 0.2, ease: 'sine.in', onComplete: () => { de.hidden = true; gsap.set(de, { clearProps: 'opacity' }); gsap.set(de.querySelectorAll('*'), { clearProps: 'all' }); } });
    gsap.fromTo(para.querySelectorAll('.painel__texto > *'), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.65, stagger: 0.06, delay: 0.1, ease: 'k-out', clearProps: 'transform,opacity' });
    gsap.fromTo(para.querySelector('.painel__folha'), { opacity: 0 }, { opacity: 1, duration: 0.45, delay: 0.08, ease: 'sine.out', clearProps: 'opacity' });
    gsap.fromTo(para.querySelector('.painel__folha img'), { scale: 0.9, y: 10 }, { scale: 1, y: 0, duration: 0.9, delay: 0.12, ease: 'back.out(1.3)', clearProps: 'transform,scale,translate' });
    atual = i;
    if (sozinha) corre();
  }

  // el reloj del cambio automático: el trazo de la pestaña activa se dibuja en INTERVALO s y, al final, pasa a la siguiente
  function corre() {
    relogio?.kill();
    riscos.forEach((r) => r.setAttribute('stroke-dashoffset', 1020));
    if (!sozinha) return;
    relogio = gsap.fromTo(riscos[atual], { attr: { 'stroke-dashoffset': 1020 } }, {
      attr: { 'stroke-dashoffset': 0 }, duration: INTERVALO, ease: 'none',
      onComplete: () => mostra((atual + 1) % abas.length),
    });
    if (!avista || segura) relogio.pause();
  }
  function para() { sozinha = false; el.classList.remove('is-sozinha'); relogio?.kill(); riscos.forEach((r) => r.setAttribute('stroke-dashoffset', 1020)); }

  abas.forEach((a, i) => {
    a.addEventListener('click', () => { para(); mostra(i); });
    a.addEventListener('keydown', (e) => {
      const n = abas.length;
      const alvo = { ArrowRight: (atual + 1) % n, ArrowLeft: (atual - 1 + n) % n, Home: 0, End: n - 1 }[e.key];
      if (alvo == null) return;
      e.preventDefault();
      para();
      mostra(alvo, { foco: true });
    });
  });
  // leyendo (mouse encima de la carpeta, de verdad, sin que la página se mueva debajo de él), el cambio espera
  el.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && !document.documentElement.classList.contains('rolando')) { segura = true; relogio?.pause(); } });
  el.addEventListener('pointerleave', () => { segura = false; if (avista) relogio?.resume(); });
  new IntersectionObserver(([v]) => {
    avista = v.isIntersecting;
    if (!relogio) return;
    if (avista && !segura) relogio.resume(); else relogio.pause();
  }, { threshold: 0.45 }).observe(el);

  cores(0);
  if (sozinha) { el.classList.add('is-sozinha'); corre(); }
  return { mostra };
}
