// El scroll: Lenis y ScrollTrigger en el reloj de GSAP, con el freno de la rueda. La página siempre se mueve atada al gesto y
// nunca se detiene sola, pero el objetivo nunca queda más de AVANCO pantallas por delante de donde está la página (~2 pantallas/s como
// máximo). Toque: el scroll es el nativo del dispositivo, sin freno y sin nada cancelado (Lenis llama a este filtro también
// en los eventos de toque; cancelar el touchend mataría el clic de todos los botones en el celular). Sin Lenis con movimiento
// reducido.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { REDUZIDO } from './ease.js';

gsap.registerPlugin(ScrollTrigger);

const AVANCO = 0.46; // pantallas de holgura entre el objetivo y la página (con el lerp 0.075: ~2 pantallas/s como máximo)

export function criarRolagem() {
  ScrollTrigger.config({ ignoreMobileResize: true });
  if (REDUZIDO) return null;
  const lenis = new Lenis({ lerp: 0.075, wheelMultiplier: 1, smoothWheel: true, syncTouch: false });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);

  lenis.options.virtualScroll = (data) => {
    const { deltaY, event } = data;
    if (event.type.includes('touch') || event.ctrlKey || !deltaY) return true;
    const alvo = lenis.targetScroll;
    const dir = Math.sign(deltaY);
    const lim = lenis.animatedScroll + dir * AVANCO * innerHeight;
    const novo = dir > 0 ? Math.max(alvo, Math.min(alvo + deltaY, lim)) : Math.min(alvo, Math.max(alvo + deltaY, lim));
    data.deltaY = novo - alvo;
    if (Math.abs(data.deltaY) < 0.5) { if (event.cancelable) event.preventDefault(); return false; }
    return true;
  };
  return lenis;
}
