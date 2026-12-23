/* Tarjeta de producto con "Agregar": la usan la fila de arriba y los sugeridos.
   Sale lista para mostrarse y un solo oyente atiende todas, incluso las que se pintan después. */
import {pedido} from './pedido.js';
import {etiqueta, precio} from './ofertas.js';
import {rutaProducto} from './rutas.js';
import {foto} from './util.js';

export const cuadro = (img, alt = '') => `<span class="ph"><img src="${foto(img)}" alt="${alt}"></span>`;

/* Lo que se toca para abrir la página de un producto */
export const abre = (a, clase, dentro) => `<a class="${clase}" href="${rutaProducto(a.clave)}">${dentro}</a>`;

const rotulo = n => (n ? `Agregado · ${n}` : 'Agregar');

export const tarjeta = (a, envoltura = 'article') => {
  const n = pedido.cantidad(a.clave);
  return `<${envoltura} class="card">${abre(a, 'toca', `${cuadro(a.img)}<span class="nom">${a.nombre}</span>`)}<span class="sep"></span>
    ${etiqueta(a.clave)}${precio(a.clave)}
    <button class="b${n ? ' on' : ''}" type="button" data-add="${a.clave}" aria-label="Agregar ${a.nombre}">${rotulo(n)}</button></${envoltura}>`;
};

export const iniciarTarjetas = () => {
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-add]');
    if (b) pedido.agregar(b.dataset.add);
  });
  pedido.alCambiar(() =>
    document.querySelectorAll('[data-add]').forEach(b => {
      const n = pedido.cantidad(b.dataset.add);
      b.textContent = rotulo(n);
      b.classList.toggle('on', n > 0);
    }),
  );
};
