// Curvas de la marca y lo que la página sabe del dispositivo.
import gsap from 'gsap';
import { CustomEase } from 'gsap/CustomEase';

gsap.registerPlugin(CustomEase);

// las mismas del tokens.css (curvas de patrón público: easeOutQuart, easeOutBack, easeInOutQuart)
CustomEase.create('k-out', '0.25, 1, 0.5, 1');
CustomEase.create('k-mola', '0.34, 1.56, 0.64, 1');
CustomEase.create('k-io', '0.76, 0, 0.24, 1');

export const REDUZIDO = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const TOQUE = matchMedia('(hover: none)').matches;
const celular = matchMedia('(max-width: 760px)');
export const CELULAR = () => celular.matches;

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
/** dónde está v entre a y b, de 0 a 1 */
export const faixa = (v, a, b) => clamp((v - a) / (b - a));
/** fracción de aproximación por cuadro que da la misma suavidad a cualquier tasa de cuadros (k = fracción a 60 fps) */
export const amortece = (k, dt) => 1 - Math.pow(1 - k, dt * 60);
