# Bendito Tour

Sitio de paseos en bote en Cartagena, hecho sobre la plantilla Saltmere (Vite, GSAP, Lenis y WebGL2, sin framework).

```
npm install
npm run dev      # desarrollo
npm run build    # deja el sitio en dist/ (sirve en cualquier carpeta)
```

- **Textos, botes, paradas, servicios y WhatsApp:** `src/config.js`. No lleva tarifas: todo se cotiza por WhatsApp.
- **HTML de cada sección:** `src/secoes/`. **Estilos:** `src/estilo/` (colores en `base.css`). **Movimiento:** `src/motion/`. **WebGL:** `src/gl/`.
- **El Villa:** fotos en `public/img/villa/`, vuelta de dron en `public/img/giro/` (50 cuadros del video) y puntos en `VILLA.vistas` del config.
- **Reserva:** `src/motion/reserva.js` arma el mensaje y abre WhatsApp. No cobra ni confirma cupos.

`villa-cenital.webp` (el bote que cruza el mar) es el recorte de la foto cenital real de El Villa, con el nombre en el toldo.
Imagen hecha con IA: `cockpit/timon*.webp` (el timón con la tableta). Las fotos de las cinco paradas se ampliaron con IA. El video de la tableta y las fotos de
los botes son reales.

Por confirmar: cupo de El Villa y duración del tour del atardecer.

## Publicación

En línea: https://bendito-tour.vercel.app (proyecto `bendito-tour` de Vercel). No se actualiza sola con cada cambio del repositorio:
hay que publicar de nuevo. Si se conecta el proyecto a este repositorio, el directorio raíz es `bendito-tour`.
Con un dominio propio, cambiar `og:url` y `og:image` en `index.html`.
