/* Panel lateral del pedido y contadores del encabezado. */
import {pedido} from './pedido.js';
import {$, pesos} from './util.js';

export const abrirPedido = () => $('cart').showModal();

export const iniciarPanel = () => {
  $('open').onclick = $('open2').onclick = abrirPedido;
  $('close').onclick = () => $('cart').close();
  $('cart').onclick = e => { if (e.target === $('cart')) $('cart').close(); };
  $('ciudad').value = pedido.resumen().ciudad;
  $('ciudad').oninput = () => pedido.entregarEn($('ciudad').value);
  $('lines').onclick = e => { const b = e.target.closest('[data-q]'); if (b) pedido.agregar(b.dataset.q, +b.dataset.d); };
  document.querySelectorAll('.chat').forEach(a => a.href = pedido.enlacePregunta());

  pedido.alCambiar(({lineas, unidades, total, premio}) => {
    document.querySelectorAll('.count').forEach(e => e.textContent = unidades);
    $('lines').innerHTML = lineas.map(l => `<div class="ln"><img src="img/${l.img}.webp" alt=""><div><b>${l.nombre}</b><small class="soft">${pesos(l.precio)}</small></div>
      <div class="q"><button type="button" data-q="${l.clave}" data-d="-1" aria-label="Quitar uno">−</button><span>${l.cantidad}</span><button type="button" data-q="${l.clave}" data-d="1" aria-label="Agregar uno">+</button></div></div>`).join('')
      || '<p class="soft">Aún no has agregado nada.</p>';
    $('total').textContent = (premio ? `Tu descuento del juego: ${premio.d} %. ` : '')
      + (!unidades ? '' : total ? `Total: ${pesos(total)} más envío` : 'Te confirmamos el precio total y el envío por WhatsApp.');
    $('send').setAttribute('aria-disabled', !unidades);
    unidades ? $('send').href = pedido.enlacePedido() : $('send').removeAttribute('href');
  });
};
