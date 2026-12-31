# Admisiones 2027 · IE Parque Heredia (Cartagena)

Consulta de admisión. Vite sin framework + Supabase (proyecto `parque-heredia-admisiones`). Publicada en https://www.ieparqueheredia.com (el dominio sin www redirige ahí).

    npm install
    npm run dev
    npm test         # la lectura del Excel
    npm run build

**Este repositorio es público: nunca subir aquí listados de estudiantes ni la clave de carga.**

## Cómo funciona
- **Validación:** número de documento + primer apellido del estudiante (sin importar tildes ni mayúsculas). El documento es único, así que hermanos, gemelos u homónimos no se cruzan. Si falla cualquiera de los dos datos, la respuesta es la misma.
- **Un resultado por estudiante** (`consulta_admision`, en `supabase/`): quien está en el listado está admitido, salvo que una columna diga claramente que no. Si aparece en varios cursos, sale admitido y el colegio confirma cuál.
- **La portada:** `src/portada.js`. Muestra el primer cuadro del video como imagen; el botón reproduce el video (`src/media`, ya acelerado 1,6×) y termina en la consulta.
- **El botón de deslizar:** `src/components/ui/slide-confirm-button.tsx`, sin modificar. Lo ejecuta Preact (alias en `vite.config.js`); se monta en `src/boton.jsx` y sus colores están en `src/estilo.css`.
- **La lista de documentos** se arma por curso y edad en `src/papeles.js`.
- **Días de atención por grado, hora y lugar:** `src/config.js`. Con `DIAS_CONFIRMADOS = false` las familias solo ven el rango.
- **El tablero de aeropuerto:** `src/tablero.js`.

## El listado
- Se carga en `/cargar` con la clave de carga (`cargar.html`, `src/cargar.js`, `src/listado.js`). El Excel se lee en el navegador; cada carga reemplaza todo el listado.
- Las tablas están en el esquema `admisiones`, que la API no publica. Desde afuera solo existen `consulta_admision` y `carga_listado`.
- Para cambiar la clave: `update admisiones.ajustes set clave_sha256 = encode(sha256('clave nueva'::bytea), 'hex');` (que sea larga y al azar).
- Freno: en 15 minutos, 30 intentos fallidos por conexión y 10 por documento.
- La fecha con la que se calculan los 7 años está en `consulta_admision`; si cambian los días, cámbiala también allá.

## Pendiente
1. Hora y lugar de la cita (`src/config.js`).
2. Publicar la política de tratamiento de datos.

## Encabezado e idiomas
- El encabezado (`.cab`) usa el logo original de la Secretaría: el escudo y su letra (`sed-letra.webp`, como máscara para que se vea blanca u oscura).
- `src/idiomas.js`: los textos con `data-en` y `data-fr` pasan a inglés y francés con el mouse encima, o al tocarlos en el celular, y vuelven solos al español. Fechas, documentos y avisos quedan siempre en español.
- El botón Atrás va del resultado al formulario, del formulario a los pasos y de ahí al inicio.
- El inicio tiene dos bloques. El botón de deslizar está en el segundo y, al completarlo, entra directo el video de la puerta.
