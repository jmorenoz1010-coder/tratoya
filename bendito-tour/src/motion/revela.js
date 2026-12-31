// Las entradas de texto de la página: párrafos grandes línea por línea, etiquetas y listas desde dentro del corte. Cada
// bloque sube una vez, cuando llega a ~84% de la pantalla.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { partirLinhas, escondeLinhas, sobeLinhas, FORA, aoMudarLargura, reduzido } from './util.js';

const ENTRA = 'top 84%';
const PARAGRAFO = { passo: 0.066, dur: 1.02 };
const NUMEROS = { dur: 0.86, passo: 0.074, desce: 13 };

export function iniciaRevela() {
  // los párrafos grandes: partidos en las líneas del ancho actual (rehechos cuando cambia el ancho)
  const blocos = [...document.querySelectorAll('[data-linhas]')].map((el) => ({ el, visto: false, linhas: [] }));
  const parte = (b) => {
    b.linhas = partirLinhas(b.el);
    if (!b.visto) gsap.set(b.linhas, { yPercent: FORA });
  };
  blocos.forEach(parte);
  blocos.forEach((b) => ScrollTrigger.create({
    trigger: b.el, start: ENTRA, once: true,
    onEnter: () => { b.visto = true; sobeLinhas(b.linhas, PARAGRAFO); },
  }));
  aoMudarLargura(() => { blocos.forEach(parte); ScrollTrigger.refresh(); });
  // la fuente real corta las líneas en otros lugares que la de respaldo: se rehace cuando llega
  document.fonts.ready.then(() => { blocos.forEach(parte); ScrollTrigger.refresh(); });

  // etiquetas y listas: los spans dentro de .corte, agrupados por bloque
  const grupos = ['.agencia .cabeca', '.tela__rotulo', '.foco .cabeca', '.foco__titulo-num', '.servicos .cabeca', '.equipe .cabeca', '.contato .cabeca', '.contato__pergunta', '.contato__email', '.rodape__pagina', '.rodape__redes'];
  for (const sel of grupos) {
    for (const el of document.querySelectorAll(sel)) {
      const achadas = el.querySelectorAll('.corte > span');
      if (!achadas.length) continue;
      const spans = escondeLinhas(achadas);
      ScrollTrigger.create({ trigger: el, start: ENTRA, once: true, onEnter: () => sobeLinhas(spans, { passo: 0.058 }) });
    }
  }
  // la línea del pie queda al final de la página: el disparador tiene que caer antes del scroll máximo
  const pe = document.querySelector('.rodape__pe');
  if (pe) {
    const spans = escondeLinhas(pe.querySelectorAll('.corte > span'));
    ScrollTrigger.create({ trigger: pe, start: 'top bottom', once: true, onEnter: () => sobeLinhas(spans, { atraso: 0.15, passo: 0.058 }) });
  }
  // las filas de números entran una por una, con la línea creciendo
  const numeros = document.querySelectorAll('.foco__numero');
  if (numeros.length) {
    // opacidad (no autoAlpha): la tabla queda en el árbol de accesibilidad antes de aparecer
    const r = reduzido();
    gsap.set(numeros, { opacity: 0, y: r ? 0 : NUMEROS.desce });
    ScrollTrigger.create({
      trigger: '.foco__numeros', start: ENTRA, once: true,
      onEnter: () => gsap.to(numeros, { opacity: 1, y: 0, duration: r ? 0.01 : NUMEROS.dur, ease: 'expo.out', stagger: r ? 0 : NUMEROS.passo }),
    });
  }
}
