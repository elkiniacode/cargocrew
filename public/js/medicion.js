/* Qué se mide en la tienda. Mira desde afuera: los demás módulos no saben que existe.
   Embudo: $pageview ─► producto_visto ─► producto_agregado ─► pedido_abierto ─► pedido_enviado
   Interacción: descuento_ganado, juego_iniciado, busqueda, whatsapp_abierto, video_visto, camion_3d
   PostHog agrega solo los clics, los mapas de calor, cuánto se bajó en la página y de qué anuncio llegó (utm_).
   Nunca se manda la ciudad, porque ahí la gente escribe su dirección. */
import {articulo} from './catalogo.js';
import {pedido} from './pedido.js';
import {iniciarAnalitica, medir} from './analitica.js';
import {contarPedido} from './google-ads.js';
import {$} from './util.js';

const enPantalla = () => articulo(location.hash.replace(/^#producto-/, ''));
const ficha = a => ({producto: a.clave, nombre: a.nombre, grupo: a.grupo, precio: pedido.precioFinal(a)});
const cuenta = () => {
  const {lineas, unidades, total, premio} = pedido.resumen();
  return {productos: lineas.map(l => l.clave), unidades, total, descuento: premio?.d ?? 0};
};

/* La vista cambia de tienda a producto; moverse entre secciones de la tienda no cuenta */
let vista = null;
const verVista = () => {
  const a = enPantalla(),
    nueva = a?.clave ?? 'tienda';
  if (nueva === vista) return;
  vista = nueva;
  medir('$pageview', {vista: nueva});
  if (a) medir('producto_visto', ficha(a));
};

const buscar = () => {
  const texto = $('b-texto').value.trim().toLowerCase();
  if (texto) medir('busqueda', {texto, resultados: $('b-lista').children.length});
};

export const iniciarMedicion = () => {
  iniciarAnalitica();
  verVista();
  addEventListener('hashchange', verVista);

  /* En captura: antes de que la tienda cambie algo */
  document.addEventListener(
    'click',
    e => {
      const en = s => e.target.closest?.(s);
      const agrega = en('[data-add]');
      if (agrega) medir('producto_agregado', {...ficha(articulo(agrega.dataset.add)), cantidad: 1, desde: 'tarjeta'});
      else if (en('#comprar')) medir('producto_agregado', {...ficha(enPantalla()), cantidad: +$('cuantos').textContent, desde: 'pagina'});
      else if (en('#send[href]')) {
        const c = cuenta();
        medir('pedido_enviado', c);
        contarPedido(c.total);
      }
      else if (en('a[href*="//wa.me/"]')) medir('whatsapp_abierto', {vista});
      else if (en('#separar')) medir('camion_3d', {producto: vista});
      else if (en('#b-lista li')) buscar();
    },
    true,
  );
  $('busca').addEventListener('submit', buscar, true);

  new MutationObserver(() => $('cart').open && medir('pedido_abierto', cuenta())).observe($('cart'), {attributeFilter: ['open']});

  const vistos = new Set();
  document.addEventListener(
    'play',
    e => {
      if (vistos.has(vista)) return;
      vistos.add(vista);
      medir('video_visto', {producto: vista});
    },
    true,
  );

  let jugo = false;
  const jugar = () => {
    if (!jugo) medir('juego_iniciado', {ya_habia_jugado: pedido.yaJugo});
    jugo = true;
  };
  $('gbtn').addEventListener('click', jugar);
  $('track').addEventListener('pointerdown', jugar);
  let habia = pedido.yaJugo;
  pedido.alCambiar(({premio}) => {
    if (!habia && premio) medir('descuento_ganado', {descuento: premio.d});
    habia = pedido.yaJugo;
  });
};
