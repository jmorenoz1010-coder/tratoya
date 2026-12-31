# Admisiones 2027 · IE Parque Heredia (Cartagena)

Prototipo de consulta de admisión. Vite sin framework + una función de Vercel (`api/consulta.js`).

    npm install
    npm run dev      # incluye /api/consulta
    npm test         # la regla de admisión
    npm run build

## Cómo funciona
- **Validación:** número de documento + fecha de nacimiento del estudiante. El documento es único, así que hermanos, gemelos u homónimos no se cruzan. Si falla cualquiera de los dos datos, la respuesta es la misma.
- **Un resultado por estudiante** (`server/consulta.js`, `resuelve`): si está inscrito en varios cursos, vale el admitido; si quedó en más de uno, sale "en revisión".
- **La entrada:** `src/motion/entrada.js`. "Consultar resultado" reproduce el video; el scroll lo recorre cuadro a cuadro.
- **La lista de documentos** se arma por curso y edad en `src/motion/papeles.js`. Los documentos por nivel de la página están en `src/sections/documentos.html`.
- **Fecha, hora y lugar de la cita:** `src/config.js`.

## Antes de usarlo con familias
1. Conectar el listado real en `buscar()` (`server/consulta.js`). **Este repositorio es público: no subir datos de estudiantes.**
2. Confirmar hora y lugar, y poner `DEMO = false`.
3. Quitar el aviso de demostración (`nav.html`, `rodape.html`) y el `noindex` (`index.html`, `vercel.json`).
4. Agregar una regla de límite de consultas en el firewall de Vercel y publicar la política de tratamiento de datos.
