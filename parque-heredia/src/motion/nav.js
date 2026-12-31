// La barra superior: suelta sobre el pizarrón; al bajar la página desaparece y, cuando la página sube, vuelve como barra de pizarrón.
// El cajón del menú (celular) abre y cierra con la transición estándar, con el foco atrapado dentro y Esc cerrándolo.
export function nav({ lenis }) {
  const topo = document.querySelector('[data-nav]');
  let antes = 0;
  function rola(y) {
    const desce = y > antes + 2, sobe = y < antes - 2;
    if (y < 40) { topo.classList.remove('is-barra', 'is-escondida'); }
    else {
      topo.classList.add('is-barra');
      if (desce && y > innerHeight * 0.6) topo.classList.add('is-escondida');
      if (sobe) topo.classList.remove('is-escondida');
    }
    antes = y;
  }
  if (lenis) lenis.on('scroll', ({ scroll }) => rola(scroll)); else addEventListener('scroll', () => rola(scrollY), { passive: true });
  topo.addEventListener('focusin', () => topo.classList.remove('is-escondida'));

  const botao = topo.querySelector('.nav__menu');
  const menu = document.getElementById('menu');
  if (!botao || !menu) return;
  const gaveta = menu.querySelector('.menu__gaveta');
  let aberto = false;
  function abre() {
    aberto = true;
    menu.hidden = false;
    botao.setAttribute('aria-expanded', 'true');
    lenis?.stop();
    requestAnimationFrame(() => requestAnimationFrame(() => menu.classList.add('is-aberto')));
    setTimeout(() => menu.querySelector('.menu__fecha')?.focus(), 60);
  }
  function fecha(devolveFoco = true) {
    if (!aberto) return;
    aberto = false;
    menu.classList.remove('is-aberto');
    botao.setAttribute('aria-expanded', 'false');
    lenis?.start();
    setTimeout(() => { if (!aberto) menu.hidden = true; }, 220);
    if (devolveFoco) botao.focus();
  }
  botao.addEventListener('click', () => (aberto ? fecha() : abre()));
  menu.addEventListener('click', (e) => {
    if (e.target.closest('[data-fecha]')) fecha();
    else if (e.target.closest('a')) fecha(false);
  });
  addEventListener('keydown', (e) => {
    if (!aberto) return;
    if (e.key === 'Escape') fecha();
    if (e.key === 'Tab') {
      const foco = [...gaveta.querySelectorAll('a, button')];
      const i = foco.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); foco.at(-1).focus(); }
      else if (!e.shiftKey && i === foco.length - 1) { e.preventDefault(); foco[0].focus(); }
    }
  });
}
