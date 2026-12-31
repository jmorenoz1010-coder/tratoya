// El video de dron a pantalla completa: la tableta del timón lo abre. Barra con tiempo y posición, pausa (también con la
// barra espaciadora), pantalla completa y Esc para volver.
import { lenis } from './rolagem.js';

const doisDig = (n) => String(Math.floor(n)).padStart(2, '0');
const relogio = (s) => `${doisDig(s / 60)}:${doisDig(s % 60)}`;

export function iniciaFilme() {
  const dialogo = document.querySelector('.filme');
  if (!dialogo) return {};
  const $ = (s) => dialogo.querySelector(s);
  const video = $('video');
  const pausa = $('.filme__pausa');
  const trilha = $('.filme__trilha');
  const cheia = $('.filme__cheia');

  const pinta = () => {
    const d = video.duration || 0;
    $('.filme__tempo').textContent = relogio(video.currentTime);
    $('.filme__total').textContent = relogio(d);
    if (d) trilha.value = Math.round((video.currentTime / d) * 1000);
    trilha.style.setProperty('--p', `${trilha.value / 10}%`);
  };
  const fecha = () => {
    video.pause();
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    if (dialogo.open) dialogo.close();
    lenis?.start();
  };
  const abre = () => {
    lenis?.stop();
    dialogo.showModal();
    video.currentTime = 0;
    video.play().catch(() => {});
    pausa.focus({ focusVisible: false });
  };
  const alterna = () => (video.paused ? video.play().catch(() => {}) : video.pause());

  for (const ev of ['timeupdate', 'loadedmetadata', 'seeked']) video.addEventListener(ev, pinta);
  for (const ev of ['play', 'pause']) video.addEventListener(ev, () => { pausa.textContent = video.paused ? 'Continuar' : 'Pausar'; });
  video.addEventListener('ended', fecha);
  video.addEventListener('click', alterna);
  pausa.addEventListener('click', alterna);
  trilha.addEventListener('input', () => { if (video.duration) video.currentTime = (trilha.value / 1000) * video.duration; });
  $('.filme__voltar').addEventListener('click', fecha);
  dialogo.addEventListener('keydown', (e) => {
    if (e.code === 'Space' && !e.target.closest('button')) { e.preventDefault(); alterna(); }
  });
  // pantalla completa solo donde el navegador lo permite (el iPhone no: el botón desaparece)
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
