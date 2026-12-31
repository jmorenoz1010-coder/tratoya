// Función de Vercel. Solo POST: el documento nunca viaja en la dirección ni queda en el historial o en los registros.
import { consulta } from '../server/consulta.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return res.status(405).json({ error: 'metodo' }); }
  let cuerpo;
  try { cuerpo = req.body; } catch { return res.status(400).json({ error: 'datos' }); }
  const ip = req.headers['x-real-ip'] || 'desconocida';
  try {
    const r = await consulta(cuerpo, { ip });
    return res.status(r.status).json(r.json);
  } catch {
    return res.status(500).json({ error: 'servidor' });
  }
}
