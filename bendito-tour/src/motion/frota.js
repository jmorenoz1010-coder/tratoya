// La flota: cuatro botes en paneles; el activo se abre y muestra la ficha. En computador basta pasar el cursor; en táctil y
// con teclado, tocar el nombre.
import { toque } from './util.js';

export function iniciaFrota() {
  const botes = [...document.querySelectorAll('.bote')];
  const abre = (alvo) => {
    for (const b of botes) {
      const sim = b === alvo;
      b.classList.toggle('ativo', sim);
      b.querySelector('.bote__abre').setAttribute('aria-expanded', String(sim));
      b.querySelector('.bote__ficha').inert = !sim;
    }
  };
  for (const b of botes) {
    b.addEventListener('click', (e) => { if (!e.target.closest('a')) abre(b); });
    if (!toque()) b.addEventListener('pointerenter', () => abre(b));
  }
}
