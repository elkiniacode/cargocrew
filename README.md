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
| Precios, WhatsApp, descuentos del juego | `public/js/config.js` |
| Productos, textos, fotos y especificaciones | `public/js/catalogo.js` |
| Fotos (`.webp`) | carpeta `public/img/` |
| Colores y tipografía | `public/css/base.css` |
| Textos de la portada y las preguntas | `public/index.html` |
| Imagen al compartir el enlace | `public/img/compartir.jpg` (1200 × 630) |

Las fotos se guardan un día en el navegador del cliente. Si reemplazas una, usa un nombre nuevo para que se vea de inmediato.

## Publicar en Railway
La configuración está en `railway.json`. Con la CLI, desde esta carpeta:

    railway login
    railway init
    railway up
    railway domain
    railway redeploy

`railway domain` crea la dirección pública. El último paso hace que la tienda la use en la vista previa de los enlaces.
Con dominio propio, agrega la variable `SITE_URL` (ej. `https://midominio.com`).

Para probar un enlace a un producto: `https://tu-direccion/#producto-dron`.

## Módulos (`public/js/`)
- `main.js`: arranca y conecta todo
- `pedido.js`: pedido, descuento y mensaje de WhatsApp
- `panel-pedido.js`: panel lateral del pedido
- `rutas.js`: tienda o página de producto (`#producto-dron`)
- `producto.js`: página de producto
- `tarjetas.js`: tarjetas del catálogo
- `vitrina.js`: fila de productos que abre la tienda (se arma sola con el catálogo y los precios)
- `selector-camion.js`, `camion.js`: portada y animación del camión
- `juego.js`: Estaciona y gana
- `ambiente.js`, `modo-inicial.js`: modo oscuro y aviso de temporada
- `util.js`: funciones compartidas
