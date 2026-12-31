// Las dos funciones públicas de la base de datos (supabase/admisiones.sql). Esta llave es la pública: por sí sola no deja leer el listado.
const URL_BASE = 'https://frizzvzulolktkilrstu.supabase.co/rest/v1/rpc/';
const LLAVE = 'sb_publishable_pTXcIugP62pO8B9VAzfF3Q_TS7Xw02F';

/** devuelve la respuesta o { error }; nunca lanza. Los datos van en el cuerpo, no en la dirección */
export async function llama(funcion, datos, espera = 15000) {
  try {
    const r = await fetch(URL_BASE + funcion, {
      method: 'POST', headers: { 'Content-Type': 'application/json', apikey: LLAVE }, signal: AbortSignal.timeout(espera), body: JSON.stringify(datos),
    });
    return r.ok ? await r.json() : { error: 'servidor' };
  } catch { return { error: 'red' }; }
}
