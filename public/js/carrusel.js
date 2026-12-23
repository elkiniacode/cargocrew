/* Fila circular de productos al inicio. Se desliza con el dedo, las flechas o el teclado y nunca termina:
   hay tres copias iguales y, al detenerse, vuelve a la del centro sin que se note.
   Las tarjetas y sus botones son de tarjetas.js. */
import {articulos} from './catalogo.js';
import {tarjeta} from './tarjetas.js';
import {$} from './util.js';

export const iniciarCarrusel = () => {
  const fila = $('fila'),
    cosas = articulos();
  fila.innerHTML = Array(3)
    .fill(cosas.map(p => tarjeta(p, 'li')).join(''))
    .join('');
  const tarjetas = [...fila.children],
    n = cosas.length;
  /* Las copias se ven y se tocan, pero el teclado y los lectores de pantalla solo pasan por la del centro */
  tarjetas.forEach((t, i) => {
    if (i >= n && i < 2 * n) return;
    t.setAttribute('aria-hidden', 'true');
    t.querySelectorAll('a, button').forEach(b => (b.tabIndex = -1));
  });

  const vuelta = () => tarjetas[n].offsetLeft - tarjetas[0].offsetLeft;
  const ir = x => fila.scrollTo({left: x, behavior: 'instant'});
  let avance = 0,
    reloj; /* avance: posición dentro de una vuelta, de 0 a 1 */

  const centrar = () => {
    const v = vuelta();
    if (!v) return;
    const dentro = ((fila.scrollLeft % v) + v) % v;
    avance = dentro / v;
    if (Math.abs(fila.scrollLeft - (v + dentro)) > 1) ir(v + dentro);
  };
  const pasar = d => {
    centrar();
    fila.scrollBy({left: d * Math.max(fila.clientWidth * 0.8, 200), behavior: 'smooth'});
  };

  $('f-antes').onclick = () => pasar(-1);
  $('f-despues').onclick = () => pasar(1);
  fila.addEventListener(
    'scroll',
    () => {
      clearTimeout(reloj);
      reloj = setTimeout(centrar, 140);
    },
    {passive: true},
  );
  fila.onkeydown = e => {
    const d = {ArrowRight: 1, ArrowLeft: -1}[e.key];
    if (d) {
      e.preventDefault();
      pasar(d);
    }
  };
  /* Al abrir, cambiar de tamaño o volver de un producto, conserva el lugar */
  new ResizeObserver(() => {
    const v = vuelta();
    if (v) ir(v + avance * v);
  }).observe(fila);
};
