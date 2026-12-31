import { portada } from './portada.js';
import { consulta } from './consulta.js';
import { bloques } from './bloques.js';
import { idiomas } from './idiomas.js';

const ficha = consulta();
const cuadro = document.querySelector('[data-cuadro]');

/** trae los útiles y la letra del tablero cuando el video ya bajó, para que estén listos al llegar */
function adelanta() {
  for (const i of document.querySelectorAll('.util')) i.loading = 'eager';
  document.fonts?.load('900 40px "Anybody Variable"').catch(() => {});
}
const inicio = bloques();
const { vuelve } = portada({ alLlegar: ficha.entra, alSalir: ficha.limpia, adelanta, bloques: inicio });
idiomas();

// el botón Atrás: del resultado al formulario, del formulario a la entrada y de ahí, bloque por bloque, al principio
document.querySelector('[data-atras]').addEventListener('click', () => {
  if (location.hash !== '#consulta') inicio.ir(inicio.activo() - 1);
  else if (ficha.enResultado()) ficha.otra();
  else vuelve(2);
});

// con mouse, los útiles se mueven apenas, cada uno según su profundidad
if (matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) {
  cuadro.addEventListener('pointermove', (e) => {
    const r = cuadro.getBoundingClientRect();
    cuadro.style.setProperty('--mx', ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
    cuadro.style.setProperty('--my', ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
  });
  cuadro.addEventListener('pointerleave', () => { cuadro.style.setProperty('--mx', 0); cuadro.style.setProperty('--my', 0); });
}
