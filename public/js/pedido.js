/* El pedido: qué lleva, qué descuento tiene y qué mensaje se envía.
   Es la única fuente de verdad. Las vistas lo cambian con sus métodos y se enteran con alCambiar(). */
import {WHATSAPP, DESCUENTOS, VIGENCIA_DIAS} from './config.js';
import {articulo} from './catalogo.js';
import {memoria, pesos} from './util.js';

const cantidades = {},
  oyentes = [];
let ciudad = '',
  jugada =
    null; /* lo que ganó: {d: porcentaje, until: vencimiento}. Se guarda para siempre: solo hay una por persona */

/* Recupera lo guardado y descarta lo que ya no se vende o venció */
for (const [clave, n] of Object.entries(memoria.leer('ccCart', {})))
  if (articulo(clave) && n > 0) cantidades[clave] = Math.floor(n);
ciudad = String(memoria.leer('ccCity', '') ?? '');
jugada = memoria.leer('ccPrize');

/* El descuento que hoy vale, o null si no ha jugado o ya venció */
const vigente = () => (jugada && DESCUENTOS.includes(jugada.d) && jugada.until > Date.now() ? jugada : null);

const avisar = () => {
  memoria.guardar('ccCart', cantidades);
  memoria.guardar('ccCity', ciudad);
  oyentes.forEach(f => f(resumen()));
};
const enlace = texto => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}`;
/* Lo que paga este cliente por un artículo. Los descuentos no se suman: entre la oferta y el del juego, vale el mejor */
const precioFinal = ({precio, antes}) => {
  const premio = vigente();
  return precio && premio ? Math.min(precio, Math.round(((antes ?? precio) * (100 - premio.d)) / 100)) : precio;
};
const usaPremio = a => precioFinal(a) < a.precio;

const resumen = () => {
  const lineas = Object.entries(cantidades).map(([clave, cantidad]) => {
    const a = articulo(clave);
    return {...a, cantidad, final: precioFinal(a)};
  });
  const completo = lineas.length > 0 && lineas.every(l => l.precio);
  return {
    lineas,
    ciudad,
    premio: vigente(),
    unidades: lineas.reduce((a, l) => a + l.cantidad, 0),
    total: completo ? lineas.reduce((a, l) => a + l.final * l.cantidad, 0) : null,
  };
};

export const pedido = {
  resumen,
  get premio() {
    return vigente();
  },
  /* true desde que gana, aunque el descuento ya haya vencido */
  get yaJugo() {
    return !!jugada;
  },
  cantidad: clave => cantidades[clave] || 0,
  agregar(clave, n = 1) {
    if (!articulo(clave)) return;
    cantidades[clave] = (cantidades[clave] || 0) + n;
    if (cantidades[clave] < 1) delete cantidades[clave];
    avisar();
  },
  entregarEn(texto) {
    ciudad = texto;
    avisar();
  },
  /* Una sola vez por persona. Si ya ganó, aquí o en otra pestaña, conserva lo que tenía */
  ganarDescuento(d) {
    jugada ??= memoria.leer('ccPrize') ?? {d, until: Date.now() + VIGENCIA_DIAS * 864e5};
    memoria.guardar('ccPrize', jugada);
    avisar();
  },
  precioFinal,
  usaPremio,
  /* Avisa ahora y en cada cambio */
  alCambiar(f) {
    oyentes.push(f);
    f(resumen());
  },

  enlacePedido() {
    const r = resumen();
    return enlace(
      [
        'Hola, Cargo Crew. Quiero pedir:',
        ...r.lineas.map(l => `- ${l.cantidad} x ${l.nombre}`),
        r.premio && r.lineas.some(usaPremio) && `Descuento del juego: ${r.premio.d} %`,
        r.total && `Total: ${pesos(r.total)} más envío`,
        ciudad.trim() && `Entrega en: ${ciudad.trim()}`,
      ]
        .filter(Boolean)
        .join('\n'),
    );
  },
  enlacePregunta: sobre =>
    enlace(
      sobre
        ? `Hola, Cargo Crew. Quiero saber más sobre: ${sobre}.`
        : 'Hola, Cargo Crew. Vi su página y quiero más información.',
    ),
};
