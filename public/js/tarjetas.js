/* Tarjeta de producto. La usan la tienda y "También te puede gustar". */
import {pedido} from './pedido.js';
import {pesos} from './util.js';
import {rutaProducto} from './rutas.js';

export const tarjeta = (p, {ancla = false} = {}) => {
  const foto = `<div class="ph"><img src="img/${p.img}.webp" alt="${p.nombre}"></div><h3>${p.nombre}</h3>`;
  return `<article class="card"${ancla ? ` id="${p.id}"` : ''}>
    ${p.detalle ? `<a class="ver" href="${rutaProducto(p.id)}">${foto}<small>Ver fotos y detalles</small></a>` : foto}
    <p>${p.resumen}</p><span class="price">${pesos(p.precio)}</span><button class="b" type="button" data-add="${p.id}">Agregar</button></article>`;
};

/* Un solo oyente atiende todas las tarjetas, incluso las que se pintan después */
export const refrescarTarjetas = () => document.querySelectorAll('[data-add]').forEach(b => {
  const n = pedido.cantidad(b.dataset.add);
  b.textContent = n ? `Agregado · ${n}` : 'Agregar';
  b.closest('.card').classList.toggle('on', n > 0);
});
export const iniciarTarjetas = () => {
  document.addEventListener('click', e => { const b = e.target.closest('[data-add]'); if (b) pedido.agregar(b.dataset.add); });
  pedido.alCambiar(refrescarTarjetas);
};
