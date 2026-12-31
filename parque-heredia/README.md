# Admisiones 2027 · IE Parque Heredia (Cartagena)

Prototipo de consulta de admisión. Vite sin framework + una función de Vercel (`api/consulta.js`).

    npm install
    npm run dev      # incluye /api/consulta
    npm test         # la regla de admisión
    npm run build

## Cómo funciona
- **Validación:** número de documento + primer apellido del estudiante (sin importar tildes ni mayúsculas). El documento es único, así que hermanos, gemelos u homónimos no se cruzan. Si falla cualquiera de los dos datos, la respuesta es la misma.
- **Un resultado por estudiante** (`server/consulta.js`, `resuelve`): si está inscrito en varios cursos, vale el admitido; si quedó en más de uno, sale "en revisión".
- **La portada:** `src/portada.js`. Muestra el primer cuadro del video como imagen; el botón reproduce el video (`src/media`, ya acelerado 1,6×) y termina en la consulta.
- **El botón de deslizar:** `src/components/ui/slide-confirm-button.tsx`, sin modificar. Lo ejecuta Preact (alias en `vite.config.js`); se monta en `src/boton.jsx` y sus colores están en `src/estilo.css`.
- **La lista de documentos** se arma por curso y edad en `src/papeles.js`.
- **Fecha, hora y lugar de la cita:** `src/config.js`.

## Antes de usarlo con familias
1. Conectar el listado real en `buscar()` (`server/consulta.js`). **Este repositorio es público: no subir datos de estudiantes.**
2. Confirmar hora y lugar, y poner `DEMO = false`.
3. Quitar el aviso de demostración y el `noindex` (`index.html`, `vercel.json`).
4. Agregar una regla de límite de consultas en el firewall de Vercel y publicar la política de tratamiento de datos.
