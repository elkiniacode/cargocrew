/* Todo lo que se vende. Agregar un producto = agregar una entrada aquí y su foto en img/.
   Con `detalle`, el producto tiene su propia página en #producto-<id>. */
import {PRECIO_CAMION, PRECIOS} from './config.js';

export const COLORES = {azul: ['Azul', '#0b5fd8'], rojo: ['Rojo', '#d8141c'], gris: ['Gris', '#8d93a3'], amarillo: ['Amarillo', '#f9a800']};
export const PAQUETES = Object.keys(PRECIO_CAMION).map(Number);

const PRODUCTOS = {
  dron: {
    nombre: 'Dron con cámara', grupo: 'volar',
    resumen: 'Plegable, con cámara 1080p, control y estuche. Recomendado para adultos.',
    detalle: {
      titulo: 'Dron plegable con cámara 1080p',
      sub: 'Ve en tu celular lo que ve el dron. Despega y aterriza con una sola tecla y se guarda en su estuche.',
      marca: 'Velcase, modelo S101',
      fotos: [
        {img: 'dron', alt: 'Dron con control, baterías y estuche'},
        {img: 'dron-vuelo', alt: 'Dron abierto visto de frente'},
        {img: 'dron-control', alt: 'Control con soporte para el celular', ancho: 440},
        {img: 'dron-plegado', alt: 'Dron plegado junto a dos baterías', ancho: 520},
        {img: 'dron-estuche', alt: 'Estuche con el dron y el control adentro', ancho: 380},
      ],
      color: 'Negro',
      ficha: [['Marca', 'Velcase'], ['Modelo', 'S101'], ['Color', 'Negro'], ['Video', '1080p'], ['Estabilidad', 'Posicionamiento de flujo óptico'], ['Se maneja con', 'Control o aplicación Velcase VGO'], ['Edad', 'Adultos']],
      sobre: ['Cámara 1080p con ángulo ajustable para fotos y video.', 'Transmite el video en vivo a tu celular mientras vuela.', 'Despegue y aterrizaje con una tecla.', 'Control por gestos y por voz.', 'Brazos plegables: cabe en el estuche con su control.'],
      destacados: [
        {img: 'dron-velocidades', titulo: 'Tres velocidades', texto: 'Empieza en baja y sube cuando le tomes confianza.'},
        {img: 'dron-orientacion', titulo: 'Modo sin cabeza', texto: 'Responde según tu posición, sin importar hacia dónde apunte el dron.'},
        {img: 'dron-flujo', titulo: 'Se mantiene en su lugar', texto: 'Un sensor mira el suelo y lo ayuda a quedarse quieto en el aire.'},
      ],
    },
  },
  parlante: {nombre: 'Parlante Bluetooth', grupo: 'grandes', resumen: '20 W, resistente al agua (IPX5) y hasta 24 horas de música.'},
  cargador: {
    nombre: 'Cargador solar', grupo: 'grandes',
    resumen: 'Batería de 20.000 mAh, 4 cables integrados y linterna.',
    detalle: {
      titulo: 'Cargador solar portátil de 20.000 mAh',
      sub: 'Batería externa con carga rápida de 22,5 W, cuatro cables integrados y dos linternas LED.',
      marca: 'Yelomin',
      fotos: [
        {img: 'cargador', alt: 'Cargador solar de frente y acostado, con la linterna encendida'},
        {img: 'cargador-mesa', alt: 'Cargador conectado a varios equipos sobre una mesa', llena: true},
        {img: 'cargador-campo', alt: 'Dos personas cargan sus celulares en un campamento', llena: true},
      ],
      color: 'Naranja',
      ficha: [['Marca', 'Yelomin'], ['Color', 'Naranja'], ['Capacidad', '20.000 mAh'], ['Potencia', '22,5 W'], ['Conectores', 'USB-A, USB-C, Lightning y Micro USB'], ['Se carga con', 'Cable; el panel solar es de respaldo']],
      sobre: ['Cuatro cables integrados: no tienes que llevar los tuyos.', 'Carga varios equipos a la vez.', 'Dos linternas LED para emergencias o campamento.', 'El panel solar ayuda cuando no hay un enchufe cerca.'],
    },
  },
  camara: {nombre: 'Cámara Wyze Cam OG', grupo: 'grandes', resumen: 'Video 1080p por Wi-Fi, para interior o exterior.'},
  timbre: {nombre: 'Timbre Blink con video', grupo: 'grandes', resumen: 'Ves y hablas con quien llega, desde el celular.'},
};
for (const id in PRODUCTOS) Object.assign(PRODUCTOS[id], {id, img: id, precio: PRECIOS[id] ?? null});

export const productos = grupo => Object.values(PRODUCTOS).filter(p => !grupo || p.grupo === grupo);
export const producto = id => Object.hasOwn(PRODUCTOS, id) ? PRODUCTOS[id] : null;

/* Clave de un camión en el pedido, ej. "camion-rojo-3" */
export const claveCamion = (color, paquete) => `camion-${color}-${paquete}`;

/* De la clave del pedido a {nombre, precio, img}. null si ya no existe. */
export const articulo = clave => {
  const [tipo, color, n] = clave.split('-');
  if (tipo === 'camion') return Object.hasOwn(COLORES, color) && PAQUETES.includes(+n)
    ? {nombre: `${n === '1' ? 'Camión' : `Paquete de ${n} camiones`} · ${COLORES[color][0].toLowerCase()}`, precio: PRECIO_CAMION[n], img: 'camion-' + color} : null;
  return producto(clave);
};
