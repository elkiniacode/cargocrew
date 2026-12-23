/* Punto de entrada: arma la tienda y conecta los módulos entre sí.

   config ─► catalogo ─► pedido ─► panel-pedido, tarjetas, juego, producto
   rutas decide si se ve la tienda o la página de un producto */
import {productos} from './catalogo.js';
import {pedido} from './pedido.js';
import {iniciarAmbiente} from './ambiente.js';
import {iniciarPanel, abrirPedido} from './panel-pedido.js';
import {iniciarTarjetas, tarjeta} from './tarjetas.js';
import {iniciarCamion} from './camion.js';
import {iniciarJuego} from './juego.js';
import {iniciarVitrina} from './vitrina.js';
import {iniciarSelector} from './selector-camion.js';
import {paginaProducto} from './producto.js';
import {iniciarRutas} from './rutas.js';
import {$} from './util.js';

iniciarAmbiente();
$('c1').innerHTML = productos('volar').map(p => tarjeta(p, {ancla: true})).join('');
$('c2').innerHTML = productos('grandes').map(p => tarjeta(p, {ancla: true})).join('');
iniciarPanel();

const camion = iniciarCamion(), juego = iniciarJuego();
const selector = iniciarSelector({alColor: c => { camion.color(c); juego.color(c); }, alAgregar: abrirPedido});
iniciarVitrina({alElegir: selector.elegir});
iniciarTarjetas(); // al final: marca lo ya agregado en todas las tarjetas
$('guse').onclick = () => pedido.resumen().unidades ? abrirPedido() : $('camion').scrollIntoView();

iniciarRutas({
  alProducto: id => { const ok = paginaProducto.mostrar(id); $('tienda').hidden = ok; return ok; },
  alaTienda: () => { paginaProducto.ocultar(); $('tienda').hidden = false; },
});
