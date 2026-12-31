import { defineConfig } from 'vite';
import { consulta } from './server/consulta.js';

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
  plugins: [api()],
  build: { target: 'es2022', assetsInlineLimit: 0 },
});
