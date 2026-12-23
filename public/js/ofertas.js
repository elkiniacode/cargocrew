/* Precio y etiqueta de descuento, iguales en toda la tienda.
   La etiqueta solo muestra descuentos reales: una oferta de config.js, el que ganó el cliente en el juego
   o, con `invita`, el máximo que puede ganar.
   Uso: poner etiqueta(clave) y precio(clave) en el HTML. Salen listos y se actualizan solos. */
import {DESCUENTOS} from './config.js';
import {articulo} from './catalogo.js';
import {pedido} from './pedido.js';
import {diaYMes, pesos} from './util.js';

const cierre = hasta => {
  if (!hasta) return 'En oferta';
  const dia = d => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const faltan = Math.round((dia(hasta) - dia(new Date())) / 864e5);
  return ['Finaliza hoy', 'Finaliza mañana'][faltan] ?? `Hasta el ${diaYMes(hasta)}`;
};

/* {final, antes, porcentaje, texto} de un artículo para este cliente */
const calcular = clave => {
  const a = articulo(clave),
    final = pedido.precioFinal(a),
    normal = a.antes ?? a.precio;
  const rebajado = normal > final;
  return {
    final,
    antes: rebajado ? normal : null,
    porcentaje: rebajado ? Math.round((1 - final / normal) * 100) : 0,
    texto: pedido.usaPremio(a) ? 'Tu descuento' : cierre(a.hasta),
  };
};

export const etiqueta = (clave, {invita = false} = {}) => {
  let {porcentaje, texto} = calcular(clave);
  if (!porcentaje && invita && !pedido.yaJugo) {
    porcentaje = Math.max(...DESCUENTOS);
    texto = 'Gánalo en el juego';
  }
  const dentro = porcentaje ? `<em>-${porcentaje}%</em><span>${texto}</span>` : '';
  return `<span class="of" data-of="${clave}"${invita ? ' data-invita' : ''}>${dentro}</span>`;
};

export const precio = clave => {
  const {final, antes} = calcular(clave);
  return `<span class="pr${final ? '' : ' sin'}" data-precio="${clave}">${pesos(final)}${antes ? `<s>${pesos(antes)}</s>` : ''}</span>`;
};

/* Solo un descuento nuevo cambia precios y etiquetas; agregar productos o escribir la ciudad, no */
export const iniciarOfertas = () => {
  let anterior = pedido.premio;
  pedido.alCambiar(({premio}) => {
    if (premio === anterior) return;
    anterior = premio;
    document.querySelectorAll('[data-of]').forEach(e => {
      e.outerHTML = etiqueta(e.dataset.of, {invita: 'invita' in e.dataset});
    });
    document.querySelectorAll('[data-precio]').forEach(e => {
      e.outerHTML = precio(e.dataset.precio);
    });
  });
};
