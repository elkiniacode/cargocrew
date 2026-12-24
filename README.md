# Cargo Crew: tienda web

Tienda en HTML, CSS y JavaScript puros (carpeta `public/`), servida por un servidor pequeño de Node (`server.js`).
Los pedidos se envían por WhatsApp; no hay base de datos ni pagos en línea.

## Verla en tu computador
Necesitas Node 22 o más nuevo.

    npm install
    npm run dev

Abre http://localhost:8090. Antes de publicar un cambio, corre `npm test`: revisa precios, fotos, pedido y servidor.

## Qué editar
| Quiero cambiar | Archivo |
| --- | --- |
| Precios, ofertas con fecha, WhatsApp, descuentos del juego | `public/js/config.js` |
| Productos, textos, fotos y especificaciones | `public/js/catalogo.js` |
| Fotos (`.webp`) y videos | carpetas `public/img/` y `public/video/` |
| Colores y tipografía | `public/css/base.css` |
| Textos de la portada y las preguntas | `public/index.html` |
| Imagen al compartir el enlace | `public/img/compartir.jpg` (1200 × 630) |

Las fotos y los videos se guardan un día en el navegador del cliente. Si reemplazas una, usa un nombre nuevo para que se vea de inmediato.

## Para que te encuentren los buscadores y las IA
Casi nunca ejecutan JavaScript, así que cada producto tiene una página propia en `public/productos/`, con precio, preguntas y datos estructurados.
Las escribe `herramientas/generar.mjs`, junto con `robots.txt`, `sitemap.xml` y los tramos `GENERADO` de `index.html`; no los edites a mano.
Corre solo con `npm run dev` y en cada despliegue (Railway ejecuta `npm run build`). A mano: `npm run generar`.

## Publicar en Railway
Con el repositorio conectado, cada `git push` a `main` publica la versión nueva.
Railway usa los comandos `build` y `start` de `package.json`; ya no lee `railway.json`. Sin repositorio, con la CLI desde esta carpeta:

    railway login
    railway init
    railway up
    railway domain
    railway redeploy

`railway domain` crea la dirección pública. El último paso hace que la tienda la use en la vista previa de los enlaces.
Con dominio propio, agrega la variable `SITE_URL` (ej. `https://midominio.com`).

Para probar un enlace a un producto: `https://tu-direccion/#producto-dron`.

## Medición con PostHog
Escribe tu clave pública (`phc_...`) en `POSTHOG`, en `public/js/config.js`. Vacía, PostHog no mide nada.
No mide en `localhost`; para probar abre http://127.0.0.1:8090.

- Embudo: `$pageview` → `producto_visto` → `producto_agregado` → `pedido_abierto` → `pedido_enviado`
- Interacción: `juego_iniciado`, `descuento_ganado`, `busqueda`, `whatsapp_abierto`, `video_visto`, `camion_3d`
- Mide sin preguntar. El cliente puede apagarlo al pie, en "Privacidad y cookies". Nunca se manda la ciudad.
- `pedido_enviado` es el toque en "Enviar por WhatsApp", no una venta confirmada.
- En los anuncios, usa enlaces con `?utm_source=chatgpt&utm_medium=anuncio&utm_campaign=camion` para saber cuál trae pedidos.

## Conversiones de Google Ads
`GOOGLE_ADS`, en `config.js`, lleva la cuenta y la etiqueta de la conversión Contact. Se cuenta al tocar "Enviar por WhatsApp", con el total del pedido, salvo que el cliente haya apagado la medición.
No instales el contenedor de Tag Manager: recoge correos, teléfonos y direcciones de la página.

## Anuncios de ChatGPT
`CHATGPT_ADS`, en `config.js`, lleva el código del píxel. Cuenta visitas (`page_viewed`) y pedidos enviados a WhatsApp (`lead_created`), con el total.
`server.js` bloquea a propósito la función que lee solos los datos del cliente. Por eso la consola muestra un bloqueo de `bzrcdn.openai.com/pixel-config`.

## Módulos (`public/js/`)
- `main.js`: arranca y conecta todo
- `pedido.js`: pedido, descuento y mensaje de WhatsApp
- `panel-pedido.js`: panel lateral del pedido
- `rutas.js`: tienda o página de producto (`#producto-dron`)
- `producto.js`: página de producto
- `secciones.js`: íconos, video, tarjetas y avisos de la página de producto
- `ofertas.js`: precio y etiqueta roja de descuento
- `tarjetas.js`: tarjeta de producto con "Agregar"
- `bloques.js`: los tres bloques de la tienda
- `encabezado.js`: ciudad, menú y sección activa
- `buscador.js`: buscador de productos
- `carrusel.js`: fila circular de productos al inicio
- `juego.js`: reglas de Estaciona y gana
- `estudio3d.js`: carga three.js (`js/vendor`), lienzo, luces y sombra; lo usan el juego y el visor
- `pista3d.js`: escena 3D del juego
- `visor3d.js`: el camión que se gira en su página
- `particulas.js`: polvo y confeti de la escena 3D
- `camion3d.js`: modelo 3D del camión y sus colores
- `pista2d.js`: respaldo sin 3D
- `ambiente.js`: modo oscuro y aviso de temporada
- `modo-inicial.js`: modo oscuro antes de pintar
- `medicion.js`: qué se mide en la tienda; `pagina.js`, lo mismo en `productos/`
- `analitica.js`: conexión con PostHog y opción de privacidad
- `etiquetas.js`: arranca Google Ads y el píxel de ChatGPT desde el `<head>`; `anuncios.js` les avisa de cada pedido
- `util.js`: funciones compartidas

## Reglas del código
- Un dato vive en un solo lugar: precios y WhatsApp en `config.js`, artículos en `catalogo.js`, el pedido en `pedido.js`.
- Las vistas no se hablan entre sí: cambian `pedido` con sus métodos y se enteran con `alCambiar()`.
- `etiqueta()`, `precio()` y `tarjeta()` salen listas; nadie tiene que refrescarlas.
- `pista2d.js` y `pista3d.js` cumplen el mismo contrato, por eso el juego funciona igual con cualquiera.
- Si agregas un módulo, súmalo a la lista `modulepreload` de `index.html` para que cargue rápido.
