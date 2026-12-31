// El tablero de aeropuerto: cada letra es una paleta partida en dos que va cayendo hasta llegar a la suya.
const LETRAS = ' ABCDEFGHIJKLMNOPRSTUVWYZ!¡';
const ANCHO = 12;     // casillas por fila: "¡BIENVENIDO!" y "BIENVENUE !" caben justo
const PASO = 75;      // ms de cada paleta
const DESCANSO = 6500; // ms que se queda quieto antes de rotar los idiomas

export function tablero(raiz) {
  const quieto = matchMedia('(prefers-reduced-motion: reduce)');
  const filas = Array.from({ length: 3 }, () => {
    const f = document.createElement('div');
    f.className = 'fila';
    const casillas = Array.from({ length: ANCHO }, () => {
      const c = document.createElement('i');
      c.innerHTML = '<b class="sube"><u></u></b><b class="baja"><u></u></b><b class="cae"><u></u></b><b class="llega"><u></u></b>';
      const [sube, baja, cae, llega] = [...c.children].map((b) => b.firstChild);
      f.append(c);
      return { sube, baja, cae, llega, letra: ' ' };
    });
    return { f, casillas };
  });
  raiz.replaceChildren(...filas.map((x) => x.f));
  let turno = 0, reloj = 0;

  const fija = (c, letra) => { c.letra = letra; for (const u of [c.sube, c.baja, c.cae, c.llega]) u.textContent = letra; };

  function paleta(c, letra) {
    c.cae.textContent = c.baja.textContent = c.letra;
    c.sube.textContent = c.llega.textContent = letra;
    c.letra = letra;
    const a = { duration: PASO / 2, easing: 'linear', fill: 'both' };
    c.cae.parentNode.animate([{ transform: 'rotateX(0)' }, { transform: 'rotateX(-90deg)' }], a);
    return c.llega.parentNode.animate([{ transform: 'rotateX(90deg)' }, { transform: 'rotateX(0)' }], { ...a, delay: PASO / 2 }).finished;
  }

  async function gira(c, destino, espera, mio) {
    await new Promise((r) => { setTimeout(r, espera); });
    if (c.letra === destino) return;
    // unas cuantas letras al azar del abecedario, en orden, y la suya
    const fin = Math.max(0, LETRAS.indexOf(destino)), pasos = 4 + Math.floor(Math.random() * 5);
    for (let k = pasos; k >= 0; k--) {
      if (mio !== turno) return;
      await paleta(c, k ? LETRAS[(fin - k + LETRAS.length) % LETRAS.length] : destino);
    }
    c.baja.textContent = destino;
  }

  /** palabras: las tres lenguas. Después de un rato, cada una pasa a la fila de abajo */
  async function escribe(palabras) {
    const mio = ++turno;
    clearTimeout(reloj);
    const textos = palabras.map((p) => p.toUpperCase().padEnd(ANCHO).slice(0, ANCHO));
    if (quieto.matches) { filas.forEach(({ casillas }, i) => casillas.forEach((c, j) => fija(c, textos[i][j]))); return; }
    await Promise.all(filas.flatMap(({ casillas }, i) => casillas.map((c, j) => gira(c, textos[i][j], i * 160 + j * 45, mio))));
    if (mio !== turno) return;
    const otra = () => { if (mio !== turno) return; if (document.hidden || !raiz.offsetParent) reloj = setTimeout(otra, 1500); else escribe([palabras[2], palabras[0], palabras[1]]); };
    reloj = setTimeout(otra, DESCANSO);
  }
  return escribe;
}
