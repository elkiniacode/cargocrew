/* Color y cantidad de camiones en la portada. Avisa el color con alColor(). */
import {COLORES, PAQUETES, articulo, claveCamion} from './catalogo.js';
import {pedido} from './pedido.js';
import {$, pesos} from './util.js';

export const iniciarSelector = ({alColor, alAgregar}) => {
  let color = 'azul', paquete = PAQUETES[0];
  $('colors').innerHTML = Object.entries(COLORES).map(([k, [n, tono]]) => `<button type="button" data-c="${k}"><i style="background:${tono}"></i>${n}</button>`).join('');
  $('packs').innerHTML = PAQUETES.map(n => `<button type="button" data-n="${n}" aria-label="${n} ${n === 1 ? 'camión' : 'camiones'}">${n}</button>`).join('');

  const pintar = () => {
    document.querySelectorAll('[data-c]').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === color));
    document.querySelectorAll('[data-n]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.n === paquete));
    $('tprice').textContent = pesos(articulo(claveCamion(color, paquete)).precio);
    alColor(color);
  };
  $('colors').onclick = e => { const b = e.target.closest('button'); if (b) { color = b.dataset.c; pintar(); } };
  $('packs').onclick = e => { const b = e.target.closest('button'); if (b) { paquete = +b.dataset.n; pintar(); } };
  $('tadd').onclick = () => { pedido.agregar(claveCamion(color, paquete)); alAgregar(); };
  for (const c in COLORES) new Image().src = `img/camion-${c}.webp`;
  pintar();
  return {elegir(c) { color = c; pintar(); }};
};
