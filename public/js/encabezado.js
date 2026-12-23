/* Encabezado: ciudad de entrega, menú "Todo" y sección activa. El buscador vive en buscador.js. */
import {articulos} from './catalogo.js';
import {pedido} from './pedido.js';
import {$, cerrable, foto} from './util.js';

export const iniciarEncabezado = ({alElegir}) => {
  cerrable($('menu'), 'a');
  cerrable($('lugar'));

  const cosas = articulos();
  $('m-productos').innerHTML = cosas
    .map(
      (p, i) =>
        `<li><button type="button" data-i="${i}"><img src="${foto(p.img)}" alt="" loading="lazy">${p.nombre}</button></li>`,
    )
    .join('');
  $('m-productos').onclick = e => {
    const b = e.target.closest('[data-i]');
    if (b) {
      $('menu').close();
      alElegir(cosas[b.dataset.i]);
    }
  };
  document.querySelectorAll('[data-menu]').forEach(b => (b.onclick = () => $('menu').showModal()));

  $('h-lugar').onclick = () => {
    $('l-ciudad').value = pedido.resumen().ciudad;
    $('lugar').showModal();
  };
  $('l-form').onsubmit = e => {
    e.preventDefault();
    pedido.entregarEn($('l-ciudad').value.trim());
    $('lugar').close();
  };

  let antes = null;
  pedido.alCambiar(({ciudad, unidades}) => {
    $('h-ciudad').textContent = ciudad.trim() || 'Elige tu ciudad';
    $('h-lugar').classList.toggle('lista', !!ciudad.trim());
    if (antes !== null && unidades > antes) {
      const c = $('open');
      c.classList.remove('salta');
      void c.offsetWidth;
      c.classList.add('salta');
    }
    antes = unidades;
  });

  /* Sección activa: la que cruza el tercio superior de la pantalla */
  const enlaces = new Map([...document.querySelectorAll('.enc nav a')].map(a => [a.hash.slice(1), a]));
  const visibles = new Set();
  const ojo = new IntersectionObserver(
    es => {
      es.forEach(e => visibles[e.isIntersecting ? 'add' : 'delete'](e.target.id));
      enlaces.forEach((a, id) =>
        visibles.has(id) ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'),
      );
    },
    {rootMargin: '-30% 0px -62% 0px'},
  );
  enlaces.forEach((_, id) => {
    const s = $(id);
    if (s) ojo.observe(s);
  });
};
