import { defineConfig } from 'vite';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { consulta } from './server/consulta.js';

// Una sección por archivo: <!-- @secao hero --> en el index.html se vuelve el contenido de src/sections/hero.html
// (vale también dentro de una sección, si una necesita incluir otra).
const MARCA = /<!--\s*@secao\s+([\w-]+)\s*-->/g;
const inclui = (html) =>
  html.replace(MARCA, (_, nome) => inclui(readFileSync(resolve(import.meta.dirname, `src/sections/${nome}.html`), 'utf8')));
const secoes = () => ({
  name: 'secoes',
  transformIndexHtml: { order: 'pre', handler: inclui },
  handleHotUpdate({ file, server }) {
    if (file.includes('/src/sections/') && file.endsWith('.html')) server.ws.send({ type: 'full-reload' });
  },
});

// en local (dev y preview), /api/consulta responde con la misma regla que la función de Vercel
const apiLocal = (server) => {
  server.middlewares.use('/api/consulta', async (req, res) => {
    let txt = '';
    for await (const p of req) txt += p;
    let cuerpo = null;
    try { cuerpo = JSON.parse(txt); } catch { /* datos inválidos: responde 400 */ }
    const r = await consulta(cuerpo);
    res.statusCode = r.status;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify(r.json));
  });
};
const api = () => ({ name: 'api-local', configureServer: apiLocal, configurePreviewServer: apiLocal });

export default defineConfig({
  plugins: [secoes(), api()],
  build: { target: 'es2022', assetsInlineLimit: 0 },
});
