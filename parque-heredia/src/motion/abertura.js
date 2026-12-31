// La apertura del hero, por tiempo, al cargar: el hero se arma como calcomanías pegadas en el pizarrón, sin exagerar. Las líneas
// del título se posan una a una (poca escala, poco giro, un sobrepaso de resorte corto), los objetos de arcilla aparecen
// creciendo, el avión de papel se desliza recto a su lugar mientras la estela punteada se dibuja, la línea de recorte se dibuja a partir de la tijera, los
// garabatos se dibujan y el sello llega girando despacio.
// Cualquier gesto (rueda, toque, tecla) lleva la apertura directo al final; el scroll nunca queda trabado.
import gsap from 'gsap';
import { prepara, desenha } from './rabiscos.js';

export function abertura({ recorte }) {
  const html = document.documentElement;
  const hero = document.querySelector('[data-hero]');
  const tocar = html.classList.contains('abre');
  const linhas = [...hero.querySelectorAll('[data-linha]')];
  const pops = [...hero.querySelectorAll('.obj__pop')];
  const aviao = hero.querySelector('[data-aviao]');
  const selo = hero.querySelector('.selo__mov');
  const nota = hero.querySelector('.hero__nota');
  const barra = document.querySelector('.nav__barra');
  const tracos = [...prepara(hero, { escondidos: tocar }), ...prepara(document.querySelector('[data-nav]'), { escondidos: tocar })];

  if (!tocar) { window.__kite = true; return null; }
  window.__kite = true;

  gsap.set(linhas, { opacity: 0, scale: 0.95, rotation: (i) => (i % 2 ? 1.2 : -1.2), y: 18, transformOrigin: '50% 60%' });
  gsap.set(pops.filter((p) => p !== aviao), { opacity: 0, scale: 0.72, rotation: -7 });
  gsap.set(selo, { opacity: 0, scale: 0.8, rotation: -45 });
  gsap.set(barra, { opacity: 0, y: -16 });
  gsap.set(nota, { opacity: 0, y: 12 });
  recorte?.esconde();
  gsap.set(aviao, { opacity: 0 });
  html.classList.remove('abre');

  const tl = gsap.timeline({ delay: 0.15, onComplete: fim });
  tl.to(barra, { opacity: 1, y: 0, duration: 0.6, ease: 'k-out' }, 0);
  tl.to(linhas, { opacity: 1, duration: 0.3, stagger: 0.11, ease: 'sine.out' }, 0.05);
  tl.to(linhas, { scale: 1, rotation: 0, y: 0, duration: 0.95, stagger: 0.11, ease: 'back.out(1.25)' }, 0.05);

  const ordem = ['giz', 'lupa', 'livros'].map((n) => hero.querySelector(`.obj--${n} .obj__pop`));
  tl.to(ordem, { opacity: 1, duration: 0.35, stagger: 0.14, ease: 'sine.out' }, 0.45);
  tl.to(ordem, { scale: 1, rotation: 0, duration: 1.05, stagger: 0.14, ease: 'back.out(1.35)' }, 0.45);

  // el avión sale de cerca de la línea de recorte y se desliza recto hasta su lugar (sin girar), mientras la estela se dibuja
  const trilhaTraco = hero.querySelector('.rabisco--trilha [data-traco]');
  tl.fromTo(aviao, { opacity: 0, x: -70, y: 46 }, { opacity: 1, x: 0, y: 0, duration: 1.25, ease: 'sine.out' }, 0.75);
  if (trilhaTraco) desenha(trilhaTraco, { dur: 1.15, ease: 'sine.inOut', at: 0.7, tl });

  // los garabatos: la espiral sale del crayón, el brillo de la lupa, las estrellas, la nota y el círculo del botón
  const s = (sel) => [...document.querySelectorAll(`${sel} [data-traco]`)];
  desenha(s('.rabisco--espiral'), { dur: 0.95, at: 0.78, tl });
  desenha(s('.rabisco--brilho'), { dur: 0.25, passo: 0.07, at: 0.95, tl });
  desenha(s('.rabisco--estrela'), { dur: 0.5, passo: 0.2, at: 1.1, tl });
  desenha(s('.rabisco--bola'), { dur: 0.4, passo: 0.25, at: 1.2, tl });
  desenha(s('.nav__cta-volta'), { dur: 0.8, at: 1.0, tl, ease: 'power2.out' });
  desenha(s('.nav__cta-brilho'), { dur: 0.22, passo: 0.07, at: 1.7, tl });
  recorte?.corta(tl, 0.95, 1.2);

  tl.to(selo, { opacity: 1, duration: 0.35, ease: 'sine.out' }, 1.05);
  tl.to(selo, { scale: 1, rotation: 0, duration: 1.2, ease: 'k-out' }, 1.05);
  tl.to(nota, { opacity: 1, y: 0, duration: 0.6, ease: 'k-out' }, 1.6);
  desenha(s('.hero__nota'), { dur: 0.5, passo: 0.25, at: 1.75, tl });

  function fim() {
    // GSAP deja translate/rotate/scale inline en las piezas: se quita todo, para que valgan los hovers del CSS
    gsap.set([...linhas, selo, barra, nota], { clearProps: 'transform,translate,rotate,scale,opacity' });
    gsap.set(tracos, { attr: { 'stroke-dashoffset': 0 } });
    recorte?.mostra();
  }
  const pula = () => { if (tl.isActive()) tl.progress(1); tira(); };
  const tira = () => { removeEventListener('wheel', pula); removeEventListener('touchstart', pula); removeEventListener('keydown', pula); };
  addEventListener('wheel', pula, { passive: true });
  addEventListener('touchstart', pula, { passive: true });
  addEventListener('keydown', pula);
  tl.eventCallback('onComplete', () => { fim(); tira(); });
  return tl;
}
