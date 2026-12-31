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
const letra = (l) => `<span class="l">${l === ' ' ? '&nbsp;' : esc(l)}</span>`;
const letras = (palavras) => [].concat(palavras).map((p) => `<span class="palavra-linha">${[...p].map(letra).join('')}<i class="base"></i></span>`).join('');
const svg = (nome) => {
  const arquivo = `src/marca/${nome}.svg`;
  if (!existsSync(resolve(import.meta.dirname, arquivo))) return '';
  return ler(arquivo).replace(/<\?xml[^>]*>\s*/, '').replace(/<svg /, '<svg aria-hidden="true" focusable="false" ');
};
const { TELA, FOCO, CASES, CASES_ROTULO, SERVICOS, FROTA, VILLA, RESERVA, RODAPE, MARCA } = DADOS;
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
      link: corte(`<a href="#contato" data-plan="${c.plan}">${c.plan === 'sunset' ? 'Reservar el atardecer' : 'Reservar el Tour 5 Islas'} <span aria-hidden="true">→</span></a>`),
      conta: c.plan === 'sunset' ? 'Atardecer' : `${dois(i + 1)} / 05`,
    })[k] ?? '')).join('\n'),
  // cada palabra con una letra por span y el marcador de la línea de base (el WebGL dibuja las palabras en su lugar)
  servicos: () => SERVICOS.itens.map((s) => `<li class="servico"><a class="servico__link" href="#contato" ${s.plan ? `data-plan="${s.plan}"` : `data-extra="${s.extra}"`} aria-label="${esc(s.d)}"><span class="servico__palavra" aria-hidden="true">${[...s.p.toUpperCase()].map(letra).join('')}<i class="base"></i></span></a></li>`).join(''),
  'villa-frases': () => VILLA.frases.map(([t, d], i) => `<div class="villa__frase${i ? '' : ' ativa'}"><b>${esc(t)}</b><p>${esc(d)}</p></div>`).join(''),
  'villa-vistas': () => VILLA.vistas.map((v, i) => `<div class="vista${i ? '' : ' ativa'}" data-vista="${i}"${i ? ' inert' : ''}><div class="vista__cam">
    <img src="./img/villa/${v.id}.webp" alt="${esc(v.alt)}" width="2000" height="1500" loading="lazy" decoding="async" draggable="false">
    ${v.pontos.map((p, j) => `<button class="ponto" type="button" data-ponto="${j}" style="left:${p.x * 100}%;top:${p.y * 100}%" aria-pressed="false"><i aria-hidden="true"></i><span>${esc(p.t)}</span></button>`).join('')}
  </div></div>`).join(''),
  'villa-abas': () => VILLA.vistas.map((v, i) => `<li><button type="button" class="aba" data-aba="${i}" aria-pressed="${i === 0}">${esc(v.nome)}</button></li>`).join(''),
  frota: () => FROTA.botes.map((b, i) => `<li class="bote${i ? '' : ' ativo'}" data-bote="${b.id}">
  <img src="./img/${b.foto}.webp" alt="${esc(b.alt)}" style="object-position:${b.foco}" loading="lazy" decoding="async" draggable="false">
  <button class="bote__abre" type="button" aria-expanded="${i === 0}"><span class="bote__nome grao-m">${esc(b.nome)}</span>${b.novo ? '<span class="bote__novo">Nuevo</span>' : ''}</button>
  <div class="bote__ficha grao-p"${i ? ' inert' : ''}><ul>${b.dados.map((d) => `<li>${esc(d)}</li>`).join('')}</ul><a href="#contato" data-bote-reserva="${b.id}">Reservar ${esc(b.nome)} <span aria-hidden="true">→</span></a></div>
</li>`).join('\n'),
  'r-planos': () => RESERVA.planos.map((p, i) => `<label class="opcao opcao--plano"><input type="radio" name="plan" value="${p.id}"${i ? '' : ' checked'}><span><b>${esc(p.t)}</b><small>${esc(p.d)}</small></span></label>`).join(''),
  'r-paradas': () => RESERVA.paradas.map((p) => `<label class="opcao"><input type="checkbox" name="parada" value="${esc(p)}"><span>${esc(p)}</span></label>`).join(''),
  'r-botes': () => [...FROTA.botes.map((b) => [b.id, b.nome, b.max ? `Hasta ${b.max}` : 'Consulta el cupo']), ['ayuda', 'Recomiéndenme', 'Según mi grupo']].map(([id, n, d], i) => `<label class="opcao"><input type="radio" name="bote" value="${id}"${i ? '' : ' checked'}><span>${esc(n)}<small>${esc(d)}</small></span></label>`).join(''),
  'r-extras': () => RESERVA.extras.map((e) => `<label class="opcao"><input type="checkbox" name="extra" value="${e.id}"><span>${esc(e.t)}</span></label>`).join(''),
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
