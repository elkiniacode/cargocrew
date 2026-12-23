/* Vitrina: la fila de productos que abre la tienda. Se desliza con el dedo, con las flechas o con el teclado. */
import {COLORES, PAQUETES, articulo, claveCamion, productos} from './catalogo.js';
import {rutaProducto} from './rutas.js';
import {$, pesos, sinMovimiento} from './util.js';

/* Ahorro real del primer paquete frente a comprar por unidad. Sale de config.js; si no hay ahorro, no dice nada. */
export const ahorroPaquete = (color, paquetes = PAQUETES) => {
  const precio = n => articulo(claveCamion(color, n))?.precio, uno = precio(1), n = paquetes.find(p => p > 1);
  const ahorro = uno && precio(n) ? uno * n - precio(n) : 0;
  return ahorro > 0 ? {n, precio: precio(n), ahorro} : null;
};

const ficha = ({clave, nombre, img, precio, nota = '', enlace, color}) => `<li><article class="card">
  <a class="ver" href="${enlace}"${color ? ` data-elige="${color}"` : ''}><div class="ph"><img src="img/${img}.webp" alt=""></div><h3>${nombre}</h3></a>
  <div class="vp"><span class="price">${pesos(precio)}</span>${nota ? `<p class="nota">${nota}</p>` : ''}</div>
  <button class="b" type="button" data-add="${clave}" aria-label="Agregar ${nombre}">Agregar</button></article></li>`;

const camiones = () => Object.entries(COLORES).map(([color, [nombre]]) => {
  const clave = claveCamion(color, 1), {precio, img} = articulo(clave), a = ahorroPaquete(color);
  return {clave, nombre: `Camión contenedor ${nombre.toLowerCase()}`, img, precio, color, enlace: '#camion',
    nota: a ? `${a.n} por ${pesos(a.precio)}<br>Ahorras ${pesos(a.ahorro)}` : ''};
});
const otros = () => productos().map(p => ({clave: p.id, nombre: p.nombre, img: p.img, precio: p.precio, enlace: p.detalle ? rutaProducto(p.id) : '#' + p.id}));

/* alElegir(color): tocaron la foto de un camión; la portada muestra ese color */
export const iniciarVitrina = ({alElegir}) => {
  const fila = $('vfila'), antes = $('vantes'), sigue = $('vsigue');
  fila.innerHTML = [...camiones(), ...otros()].map(ficha).join('');
  fila.addEventListener('click', e => { const a = e.target.closest('[data-elige]'); if (a) alElegir(a.dataset.elige); });

  const flechas = () => { antes.hidden = fila.scrollLeft < 8; sigue.hidden = fila.scrollLeft + fila.clientWidth > fila.scrollWidth - 8; };
  const pasar = lado => fila.scrollBy({left: lado * fila.clientWidth * .8, behavior: sinMovimiento.matches ? 'instant' : 'smooth'});
  antes.onclick = () => pasar(-1); sigue.onclick = () => pasar(1);
  fila.addEventListener('scroll', flechas, {passive: true});
  new ResizeObserver(flechas).observe(fila);
};
