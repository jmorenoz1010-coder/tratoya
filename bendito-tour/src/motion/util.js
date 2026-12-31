// Piezas de motion que usa toda la página.
import gsap from 'gsap';

export const reduzido = () => document.documentElement.classList.contains('reduzido');
export const toque = () => document.documentElement.classList.contains('toque');

export const FORA = 114;       // el desplazamiento de lo que está oculto dentro del corte (en % de su propia línea)
export const LINHA_DUR = 0.98; // cuánto tarda una línea en subir
export const LINHA_PASSO = 0.063; // el retraso de una línea a la siguiente

/** Oculta las líneas (spans dentro de .corte o .linha) para la entrada. */
export function escondeLinhas(alvo) {
  const linhas = gsap.utils.toArray(alvo);
  gsap.set(linhas, { yPercent: FORA });
  return linhas;
}

/** Las líneas suben desde dentro del corte, una tras otra (con movimiento reducido, todas juntas y al instante). */
export function sobeLinhas(linhas, { atraso = 0, passo = LINHA_PASSO, dur = LINHA_DUR } = {}) {
  const r = reduzido();
  return gsap.to(linhas, { yPercent: 0, duration: r ? 0.01 : dur, ease: 'expo.out', stagger: r ? 0 : passo, delay: r ? 0 : atraso, overwrite: 'auto' });
}

/**
 * Parte un párrafo en las líneas que ocupa en el ancho actual: cada línea se vuelve .linha > span, para subir desde
 * dentro de ella. Guarda el texto original y lo rehace en otro ancho (llamar de nuevo al redimensionar).
 */
export function partirLinhas(el) {
  const texto = el.dataset.original ?? (el.dataset.original = el.textContent.trim().replace(/\s+/g, ' '));
  el.textContent = '';
  // cada palabra en un span y los espacios como texto suelto entre ellos: un span que empieza con un espacio mide la línea
  // equivocada en Safari (el espacio queda al final de la línea de arriba)
  const palavras = texto.split(' ').map((p, i) => {
    if (i) el.appendChild(document.createTextNode(' '));
    const s = document.createElement('span');
    s.textContent = p;
    el.appendChild(s);
    return s;
  });
  const grupos = [];
  let topo = null;
  for (const s of palavras) {
    const y = s.getClientRects()[0]?.top ?? s.offsetTop;
    if (topo === null || Math.abs(y - topo) > 2) { grupos.push([]); topo = y; }
    grupos[grupos.length - 1].push(s.textContent);
  }
  el.textContent = '';
  for (const g of grupos) {
    const linha = document.createElement('span');
    linha.className = 'linha';
    const dentro = document.createElement('span');
    dentro.textContent = g.join(' ');
    linha.appendChild(dentro);
    el.appendChild(linha);
  }
  return [...el.querySelectorAll('.linha > span')];
}

/** Espera a que una imagen cargue y se decodifique (sin trabarse cuando ya está lista o falla). */
export function pronta(img) {
  if (img.complete && img.naturalWidth) return img.decode ? img.decode().catch(() => {}) : Promise.resolve();
  return new Promise((ok) => {
    img.addEventListener('load', () => (img.decode ? img.decode().catch(() => {}).then(ok) : ok()), { once: true });
    img.addEventListener('error', ok, { once: true });
  });
}

/** Hace que una palabra quepa en un ancho: mide a 100 px y devuelve el tamaño de fuente. */
export function cabe(el, largura, { min = 10, max = 2000 } = {}) {
  const antes = el.style.fontSize;
  el.style.fontSize = '100px';
  const w = el.getBoundingClientRect().width;
  el.style.fontSize = antes;
  if (!w) return null;
  return Math.max(min, Math.min(max, (100 * largura) / w));
}

/** Se dispara en cada cambio de ancho (en el celular la altura cambia con la barra del navegador). */
export function aoMudarLargura(fn, espera = 160) {
  let w = innerWidth;
  let t = 0;
  addEventListener('resize', () => {
    if (innerWidth === w) return;
    w = innerWidth;
    clearTimeout(t);
    t = setTimeout(fn, espera);
  });
}
