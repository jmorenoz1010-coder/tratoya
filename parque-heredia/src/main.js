// El CSS no entra por aquí: viene en <link> en el index.html (importado por el JS, la página aparecía cruda al recargar).
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './motion/ease.js';
import './motion/rolando.js';
import { criarRolagem } from './motion/rolagem.js';
import { scrollbar } from './motion/scrollbar.js';
import { ancoras } from './motion/ancoras.js';
import { nav } from './motion/nav.js';
import { hero } from './motion/hero.js';
import { giz } from './motion/giz.js';
import { objetos } from './motion/objetos.js';
import { recorte, ferve } from './motion/rabiscos.js';
import { abertura } from './motion/abertura.js';
import { livro } from './motion/livro.js';
import { entra } from './motion/entra.js';
import { pasta } from './motion/pasta.js';
import { entrada } from './motion/entrada.js';
import { consulta } from './motion/consulta.js';
import { rodape } from './motion/rodape.js';

// nada tiene transición desde el estilo previo al CSS: las transiciones vuelven después del primer cuadro pintado
requestAnimationFrame(() => requestAnimationFrame(() => document.documentElement.classList.add('assentou')));
if (location.hash === '') scrollTo(0, 0);

const lenis = criarRolagem();
if (import.meta.env.DEV) window.__lenis = lenis; // solo en dev: para que las pruebas automáticas hagan scroll en la página
scrollbar({ lenis });
ancoras({ lenis });
nav({ lenis });

const lousa = hero({ lenis });
const heroEl = document.querySelector('[data-hero]');
// la tiza no escribe sobre las letras del título (ni dentro de la línea de recorte) ni de la nota (la parte de arriba ya es de la barra)
const letrasDaLousa = [...heroEl.querySelectorAll('.hero__txt, [data-recorte], .hero__boton, .hero__nota > span')];
giz({ hero: heroEl, canvas: heroEl.querySelector('[data-giz]'), ativo: lousa.visivel, letras: () => letrasDaLousa });
objetos({ raiz: heroEl, cobertura: lousa.cobertura, ativo: lousa.visivel });
ferve(() => lousa.visivel() || scrollY > innerHeight * 0.5);
const corte = recorte(heroEl.querySelector('[data-recorte]'));
abertura({ recorte: corte });
livro();
pasta();
const ficha = consulta({ lenis });
entrada({ lenis, lousa, alLlegar: ficha.entra });
rodape();
entra();

document.fonts?.ready.then(() => { ScrollTrigger.refresh(); lenis?.resize(); });
