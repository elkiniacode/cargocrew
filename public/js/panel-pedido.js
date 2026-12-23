/* Panel lateral del pedido y contadores del encabezado. */
import {WHATSAPP} from './config.js';
import {pedido} from './pedido.js';
import {$, cerrable, foto, pesos} from './util.js';

export const abrirPedido = () => $('cart').showModal();

export const iniciarPanel = () => {
  $('open').onclick = $('open2').onclick = abrirPedido;
  cerrable($('cart'));
  $('ciudad').value = pedido.resumen().ciudad;
  $('ciudad').oninput = () => pedido.entregarEn($('ciudad').value);
  $('lines').onclick = e => {
    const b = e.target.closest('[data-q]');
    if (b) pedido.agregar(b.dataset.q, +b.dataset.d);
  };
  /* El número escrito en el HTML es solo respaldo mientras carga; el que vale es el de config.js */
  document.querySelectorAll('.chat').forEach(a => {
    a.href = pedido.enlacePregunta();
  });
  document.querySelectorAll('[data-tel]').forEach(e => {
    e.textContent = WHATSAPP.replace(/^57(\d{3})(\d{3})(\d{4})$/, '$1 $2 $3');
  });

  pedido.alCambiar(({lineas, unidades, total, premio, ciudad}) => {
    if (document.activeElement !== $('ciudad')) $('ciudad').value = ciudad;
    document.querySelectorAll('.count').forEach(e => (e.textContent = unidades));
    const {q, d} = document.activeElement?.dataset ?? {}; /* al repintar, el teclado no pierde su lugar */
    $('lines').innerHTML =
      lineas
        .map(
          l => `<div class="ln"><img src="${foto(l.img)}" alt=""><div><b>${l.nombre}</b><small class="soft">${pesos(l.final)}</small></div>
      <div class="q"><button type="button" data-q="${l.clave}" data-d="-1" aria-label="Quitar uno">−</button><span>${l.cantidad}</span><button type="button" data-q="${l.clave}" data-d="1" aria-label="Agregar uno">+</button></div></div>`,
        )
        .join('') || '<p class="soft">Aún no has agregado nada.</p>';
    if (q) ($('lines').querySelector(`[data-q="${q}"][data-d="${d}"]`) ?? $('close')).focus();
    $('total').textContent =
      (premio && (!unidades || lineas.some(pedido.usaPremio)) ? `Tu descuento del juego: ${premio.d} %. ` : '') +
      (!unidades
        ? ''
        : total
          ? `Total: ${pesos(total)} más envío`
          : 'Te confirmamos el precio total y el envío por WhatsApp.');
    $('send').setAttribute('aria-disabled', !unidades);
    unidades ? ($('send').href = pedido.enlacePedido()) : $('send').removeAttribute('href');
  });
};
