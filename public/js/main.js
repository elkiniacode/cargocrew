/* Punto de entrada: arma la tienda y conecta los módulos entre sí.

   config ─► catalogo ─► pedido ─► ofertas ─► tarjetas ─► carrusel, bloques, producto
                              └─► encabezado, buscador, panel-pedido, juego
   rutas decide si se ve la tienda o la página de un producto */
import {articulo} from './catalogo.js';
import {pedido} from './pedido.js';
import {iniciarAmbiente} from './ambiente.js';
import {iniciarPanel, abrirPedido} from './panel-pedido.js';
import {iniciarTarjetas} from './tarjetas.js';
import {iniciarBloques} from './bloques.js';
import {iniciarOfertas} from './ofertas.js';
import {iniciarJuego} from './juego.js';
import {iniciarCarrusel} from './carrusel.js';
import {paginaProducto} from './producto.js';
import {iniciarRutas, rutaProducto} from './rutas.js';
import {iniciarEncabezado} from './encabezado.js';
import {iniciarBuscador} from './buscador.js';
import {iniciarMedicion} from './medicion.js';
import {$} from './util.js';

iniciarAmbiente();
iniciarTarjetas();
iniciarPanel();

const juego = iniciarJuego();
iniciarCarrusel();
iniciarBloques();
iniciarOfertas();

/* Las páginas de productos/ son para buscadores e IA; quien ya está en la tienda sigue en ella */
document.addEventListener('click', e => {
  const a = e.target.closest('a[data-producto]');
  if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
  e.preventDefault();
  location.hash = rutaProducto(a.dataset.producto);
});

const abrir = a => (location.hash = rutaProducto(a.clave));
iniciarEncabezado({alElegir: abrir});
iniciarBuscador({alElegir: abrir});
$('guse').onclick = () => (pedido.resumen().unidades ? abrirPedido() : $('productos').scrollIntoView());

iniciarRutas({
  alProducto: id => {
    const ok = paginaProducto.mostrar(id);
    $('tienda').hidden = ok;
    const color = ok && articulo(id).color;
    if (color) juego.color(color); /* el camión que miró es el que corre en el juego */
    return ok;
  },
  alaTienda: () => {
    paginaProducto.ocultar();
    $('tienda').hidden = false;
  },
});

iniciarMedicion();
