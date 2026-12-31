// El hover no se enciende solo con la página moviéndose debajo de un cursor quieto (así se graba la vista previa).
// El seguro (.rolando en el <html>) se activa solo con un gesto de scroll (rueda, teclas de scroll) y se apaga con el primer movimiento
// real del mouse (más de 3 px). No se activa por el evento "scroll": Lenis sigue moviendo ~1 s después del gesto y,
// activándolo en cada cuadro, el hover parpadeaba con el mouse en movimiento.
const html = document.documentElement;
let x0 = -1, y0 = -1, x = -1, y = -1;
const liga = () => { if (!html.classList.contains('rolando')) { html.classList.add('rolando'); x0 = x; y0 = y; } };
addEventListener('wheel', liga, { passive: true });
addEventListener('keydown', (e) => { if (['PageDown', 'PageUp', 'Space', ' ', 'ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key) && !e.target.closest?.('input, textarea')) liga(); });
addEventListener('pointermove', (e) => {
  if (e.pointerType !== 'mouse') return;
  x = e.clientX; y = e.clientY;
  if (html.classList.contains('rolando') && Math.hypot(x - x0, y - y0) > 3) html.classList.remove('rolando');
}, { passive: true });
