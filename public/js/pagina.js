/* Medición en las páginas de productos/, donde llegan los anuncios y los buscadores. Los eventos se llaman igual que en la tienda. */
import {iniciarAnalitica, medir} from './analitica.js';

const producto = location.pathname.split('/').at(-1).replace('.html', '');
iniciarAnalitica();
medir('$pageview', {vista: `pagina-${producto}`});
medir('producto_visto', {producto, desde: 'pagina-buscadores'});
/* El anuncio (gclid, utm_) sigue con el cliente cuando pasa a la tienda */
if (location.search)
  document.querySelectorAll('a[href^="../index.html"]').forEach(a => {
    const u = new URL(a.href);
    u.search = location.search;
    a.href = u;
  });
document.addEventListener(
  'click',
  e => {
    if (e.target.closest?.('a[href*="//wa.me/"]')) medir('whatsapp_abierto', {vista: `pagina-${producto}`});
  },
  true,
);
