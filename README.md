# Cayetana · Lotes frente al lago

Sitio comercial de Cayetana (Barú, Cartagena) enfocado en los 130 lotes de la Etapa 2.

Publicado en https://cayetana-villas.vercel.app (proyecto `cayetana-villas` en Vercel, rama `cayetana`).

## Contenido
- **Plano de lotes:** los polígonos reales de los lotes sobre el plano del brochure, con zoom táctil, estados (disponible / reservado / vendido) y filtros por tipo, disponibilidad y frente al lago.
- **Listado** ordenable junto al plano y **detalle de cada lote**: precio COP/USD, plan de pagos (separación + 48 cuotas) y ubicación. Enlace directo: `/#lote-72`.
- Tipos de lote Aqua, Vista y Altezza; qué incluye el lote; ubicación; calculadora de cuotas; avance de obra; equipo; formulario de contacto y WhatsApp.

## Desarrollo
```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # genera dist/
```

## Operación
- **Disponibilidad:** hoy es una simulación (`src/store.js`). Con `?asesor` en la URL, cada clic en un lote cambia su estado y se puede exportar el JSON. Para producción, conectar `lots[].status` a un CRM/API.
- **Contacto y TRM:** `src/config.js` (correo, número de WhatsApp, TRM).
- **Datos de lotes:** `src/data/masterplan.json` (plano de 3600×2989 px, escala 5,15 px/m).
- **Desactivar el sitio temporalmente:** en `vercel.json` usar `"framework": null`, `"installCommand": "echo off"` y `"buildCommand": "rm -rf dist && mkdir -p dist && cp offline/404.html dist/404.html"`. Todas las rutas responderán 404.

> Imágenes, renders y planos ilustrativos. Precios de referencia sujetos a cotización.
