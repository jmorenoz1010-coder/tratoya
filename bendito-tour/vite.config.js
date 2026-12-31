import { defineConfig } from 'vite';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import * as DADOS from './src/config.js';

// Una sección por archivo: <!-- @secao hero --> en el index.html se vuelve el contenido de src/secoes/hero.html.
// Dentro de los HTML:
//   %marca:campo%        un campo de MARCA (texto escapado)
//   %texto:GRUPO.campo%  un campo de cualquier grupo del config.js (SOBRE.texto, TELA.botao...)
//   %linhas:GRUPO.campo% una lista de líneas, cada una en un corte (la línea sube desde dentro de ella en la entrada)
//   <!-- @lista nome --> las listas armadas abajo a partir del config.js
//   <!-- @svg nome -->   incrusta src/marca/<nome>.svg (el símbolo)
const ler = (p) => readFileSync(resolve(import.meta.dirname, p), 'utf8');
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const dois = (n) => String(n).padStart(2, '0');
const fora = (url) => (/^https?:/.test(url) ? ' target="_blank" rel="noopener"' : '');
const campo = (caminho) => caminho.split('.').reduce((o, k) => o?.[k], DADOS) ?? '';
const corte = (html) => `<span class="corte"><span>${html}</span></span>`;
const linhas = (lista) => [].concat(lista).map((l) => corte(esc(l))).join('');
// una palabra con una letra por span (el canvas mide dónde cae cada una) y el marcador de la línea de base
const letras = (palavra) => [...String(palavra)].map((l) => `<span class="l">${l === ' ' ? '&nbsp;' : esc(l)}</span>`).join('') + '<i class="base"></i>';
const svg = (nome) => {
  const arquivo = `src/marca/${nome}.svg`;
  if (!existsSync(resolve(import.meta.dirname, arquivo))) return '';
  return ler(arquivo).replace(/<\?xml[^>]*>\s*/, '').replace(/<svg /, '<svg aria-hidden="true" focusable="false" ');
};
const { MARCA, TELA, FOCO, CASES, CASES_ROTULO, CASES_LINK, SERVICOS, EQUIPE, RODAPE } = DADOS;
const mailto = (email) => `mailto:${email}`;
const link = (texto, href) => (!href || href === '#'
  ? corte(esc(texto))
  : `<a href="${esc(href)}"${fora(href)}>${corte(esc(texto))}</a>`);

const listas = {
  // la lista de destinos corre en bucle: va dos veces, y el CSS avanza la mitad de la altura
  destinos: () => [...TELA.destinos, ...TELA.destinos].map((d, i) => `<li${i >= TELA.destinos.length ? ' aria-hidden="true"' : ''}>${esc(d)}</li>`).join(''),
  'foco-textos': () => FOCO.textos.map((t) => `<p class="foco__texto" data-linhas>${esc(t)}</p>`).join(''),
  'foco-numeros': () => FOCO.numeros.map(([rotulo, valor]) => `<li class="foco__numero"><span class="foco__rotulo-num">${esc(rotulo)}</span><span class="foco__valor">${esc(valor)}</span></li>`).join(''),
  // cada operación es un capítulo: la foto completa, el destino gigante y la línea de datos al pie
  // cada operación viene del modelo src/secoes/operacao.html (los campos %op:...% se llenan aquí)
  cases: () => CASES.map((c, i) => ler('src/secoes/operacao.html')
    .replace(/%op:(\w+)%/g, (_, k) => ({
      id: c.id,
      i: String(i),
      ancora: i === 0 ? 'id="operacoes" aria-labelledby="operacoes-titulo"' : '',
      titulo: i === 0 ? `<h2 class="sr" id="operacoes-titulo">${esc(CASES_ROTULO)}</h2>` : '',
      foco: c.foco ?? '50% 50%',
      alt: esc(c.alt),
      carga: i < 1 ? 'eager' : 'lazy',
      nome: esc(c.nome),
      letras: [...c.nome.toUpperCase()].map((l) => `<span class="case__letra" aria-hidden="true">${l === ' ' ? '&nbsp;' : esc(l)}</span>`).join(''),
      dados: c.dados.map(([k, v]) => `<div class="case__dado"><dt>${corte(esc(k))}</dt><dd>${corte(esc(v))}</dd></div>`).join(''),
      link: corte(`<a href="#contato">${esc(CASES_LINK)}<span class="sr">: ${esc(c.dados.find(([k]) => k === 'Ruta')?.[1] ?? c.nome)}</span> <span aria-hidden="true">→</span></a>`),
      conta: `${dois(i + 1)} / ${dois(CASES.length)}`,
    })[k] ?? '')).join('\n'),
  // cada palabra con una letra por span y el marcador de la línea de base (el WebGL dibuja las palabras en su lugar)
  servicos: () => SERVICOS.itens.map((s, i) => `<li class="servico" style="--i:${i}"><span class="servico__palavra" aria-hidden="true">${[...s.toUpperCase()].map((l) => `<span class="l">${esc(l)}</span>`).join('')}<i class="base"></i></span><span class="sr">${esc(s)}</span></li>`).join(''),
  pessoas: () => EQUIPE.pessoas.map((p, i) => `<li class="pessoa" style="--x0:${p.x[0]};--x1:${p.x[1]}">
  <span class="pessoa__alvo" aria-hidden="true"></span>
  <div class="pessoa__ficha grao-p" role="note">
    ${corte(`<b>${esc(p.nome)}</b>`)}${corte(esc(p.cargo))}${corte(esc(p.foco))}${corte(`<a href="${mailto(p.email)}">${esc(p.email)}</a>`)}
  </div>
</li>`).join('\n'),
  'rodape-pagina': () => RODAPE.pagina.map(([t, h]) => `<li>${link(t, h)}</li>`).join(''),
  'rodape-redes': () => RODAPE.redes.map(([t, h]) => `<li>${link(t, h)}</li>`).join(''),
};

const SECAO = /<!--\s*@secao\s+([\w-]+)\s*-->/g;
const inclui = (html) => html.replace(SECAO, (_, n) => inclui(ler(`src/secoes/${n}.html`)));
const monta = (html) => inclui(html)
  .replace(/<!--\s*@lista\s+([\w-]+)\s*-->/g, (_, n) => listas[n]())
  .replace(/<!--\s*@svg\s+([\w-]+)\s*-->/g, (_, n) => svg(n))
  .replace(/%linhas:([\w.]+)%/g, (_, c) => linhas(campo(c)))
  .replace(/%letras:([\w.]+)%/g, (_, c) => letras(campo(c)))
  .replace(/%texto:([\w.]+)%/g, (_, c) => esc(campo(c)))
  .replace(/%mailto:([\w.]+)%/g, (_, c) => esc(mailto(campo(c))))
  .replace(/%marca:([\w-]+)%/g, (_, c) => esc(MARCA[c] ?? ''));

export default defineConfig({
  plugins: [{
    name: 'secoes',
    transformIndexHtml: { order: 'pre', handler: monta },
    handleHotUpdate({ file, server }) {
      if (file.includes('/src/secoes/') || file.endsWith('/src/config.js') || file.includes('/src/marca/')) server.ws.send({ type: 'full-reload' });
    },
  }],
  base: './',
  build: { target: 'es2022', assetsInlineLimit: 0 },
});
