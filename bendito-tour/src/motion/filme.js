// La película de la operación: la pantalla del cockpit abre las fotos de las operaciones en secuencia, a pantalla
// completa, cada una con el nombre del destino y un zoom lento; la barra del pie muestra el tiempo. Esc, "Volver al
// sitio" o el final la cierran.
import gsap from 'gsap';
import { lenis } from './rolagem.js';
import { reduzido } from './util.js';

const CENA = 3.4;          // segundos de cada foto
const TROCA = 0.9;         // el fundido entre una y otra
const NOME_SOBE = 24;      // px que sube el nombre del destino al entrar
const NOME_DUR = 0.94;

const doisDig = (n) => String(Math.floor(n)).padStart(2, '0');
const relogio = (s) => `${doisDig(s / 60)}:${doisDig(s % 60)}`;

export function iniciaFilme() {
  const dialogo = document.querySelector('.filme');
  if (!dialogo) return {};
  const palco = dialogo.querySelector('.filme__palco');
  const nome = dialogo.querySelector('.filme__nome');
  const tempo = dialogo.querySelector('.filme__tempo');
  const total = dialogo.querySelector('.filme__total');
  const trilha = dialogo.querySelector('.filme__trilha i');
  // las escenas: la proa y las operaciones, en el orden de la página
  const cenas = [
    { src: './img/tela/proa.webp', nome: '' },
    ...[...document.querySelectorAll('.case')].map((c) => ({ src: c.querySelector('.case__foto').getAttribute('src'), nome: c.querySelector('.case__nome').getAttribute('aria-label') })),
  ];
  const duracao = cenas.length * CENA;
  total.textContent = relogio(duracao);
  let tl = null;

  const monta = () => {
    if (palco.childElementCount) return;
    for (const c of cenas) {
      const img = new Image();
      img.src = c.src;
      img.alt = '';
      img.decoding = 'async';
      palco.appendChild(img);
    }
  };

  let pausa = null;
  const fecha = () => {
    tl?.kill();
    tl = null;
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    if (dialogo.open) dialogo.close();
    lenis?.start();
  };

  const abre = () => {
    monta();
    lenis?.stop();
    dialogo.showModal();
    const imgs = [...palco.children];
    const r = reduzido();
    gsap.set(imgs, { autoAlpha: 0, scale: 1.08 });
    tl = gsap.timeline({ onComplete: fecha });
    imgs.forEach((img, i) => {
      const t = i * CENA;
      tl.to(img, { autoAlpha: 1, duration: r ? 0.01 : TROCA, ease: 'power1.inOut' }, t)
        .to(img, { scale: 1, duration: r ? 0.01 : CENA + TROCA, ease: 'none' }, t)
        .call(() => { nome.textContent = cenas[i].nome; gsap.fromTo(nome, { autoAlpha: 0, y: NOME_SOBE }, { autoAlpha: cenas[i].nome ? 1 : 0, y: 0, duration: NOME_DUR, ease: 'expo.out' }); }, null, t + 0.2);
      if (i > 0) tl.set(imgs[i - 1], { autoAlpha: 0 }, t + TROCA);
    });
    tl.to({}, { duration: 0.6 }, duracao);
    tl.eventCallback('onUpdate', () => {
      const s = Math.min(tl.time(), duracao);
      tempo.textContent = relogio(s);
      trilha.style.transform = `scaleX(${(s / duracao).toFixed(4)})`;
    });
    pausa.textContent = 'Pausar';
    pausa.focus();
  };

  dialogo.querySelector('.filme__voltar').addEventListener('click', fecha);
  // pausar y continuar (también con la barra espaciadora), con el texto del botón diciendo lo que hace ahora
  pausa = dialogo.querySelector('.filme__pausa');
  const alterna = () => {
    if (!tl) return;
    tl.paused(!tl.paused());
    pausa.textContent = tl.paused() ? 'Continuar' : 'Pausar';
  };
  pausa.addEventListener('click', alterna);
  dialogo.addEventListener('keydown', (e) => {
    if (e.code === 'Space' && !e.target.closest('button')) { e.preventDefault(); alterna(); }
  });
  // pantalla completa solo donde el navegador lo permite (el iPhone no lo permite: el botón desaparece)
  const cheia = dialogo.querySelector('.filme__cheia');
  if (!document.fullscreenEnabled || !dialogo.requestFullscreen) cheia.hidden = true;
  document.addEventListener('fullscreenchange', () => {
    cheia.textContent = document.fullscreenElement ? 'Salir de pantalla completa' : 'Pantalla completa';
  });
  cheia.addEventListener('click', () => {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else dialogo.requestFullscreen?.().catch(() => {});
  });
  dialogo.addEventListener('cancel', (e) => { e.preventDefault(); fecha(); });
  return { abre, fecha };
}
