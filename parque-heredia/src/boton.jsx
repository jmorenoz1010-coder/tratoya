// Monta el botón de deslizar (components/ui/slide-confirm-button.tsx) dentro de la página.
import { render } from 'preact';
import { createRef, useId } from 'react';
import { SlideConfirmButton } from './components/ui/slide-confirm-button.tsx';

// cada botón se monta aparte y Preact numera los id desde cero en cada montaje: el segundo pide uno de más para no repetirlos
let montados = 0;
function Montaje({ salta, dentro, ...props }) {
  for (let i = 0; i < salta; i++) useId();
  return <SlideConfirmButton ref={dentro} {...props} />;
}

/**
 * toques: con cuántos toques sin arrastrar también se confirma. El componente, al tocarlo, solo enseña hacia dónde
 * deslizar; quien no reconozca el gesto igual tiene que poder pasar.
 */
export function boton(el, { toques, ...props }) {
  const ref = createRef();
  const salta = montados++;
  let extra = {};
  const pinta = () => render(<Montaje salta={salta} dentro={ref} {...props} {...extra} />, el);
  el.textContent = '';
  pinta();

  let x = 0, y = 0, n = 0;
  el.addEventListener('pointerdown', (e) => { x = e.clientX; y = e.clientY; });
  el.addEventListener('click', (e) => {
    if (e.detail === 0 || Math.hypot(e.clientX - x, e.clientY - y) > 6) return; // teclado, lector de pantalla o arrastre
    if (++n >= toques) { n = 0; ref.current.confirm(); }
  });
  return {
    confirma: () => ref.current.confirm(),
    regresa: () => { n = 0; ref.current.reset(); },
    error: (texto) => { extra = { errorLabel: texto }; pinta(); },
    enfoca: () => el.querySelector('button').focus({ preventScroll: true }),
  };
}
