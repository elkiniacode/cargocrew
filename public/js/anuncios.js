/* Avisa a Google Ads y a ChatGPT que un cliente envió su pedido. Los arranca etiquetas.js; si no arrancaron, aquí no pasa nada. */
import {GOOGLE_ADS} from './config.js';

/* Tocó "Enviar por WhatsApp". `total` es null si algún producto no tiene precio */
export const contarPedido = total => {
  if (window.gtag && GOOGLE_ADS.contacto)
    window.gtag('event', 'conversion', {send_to: `${GOOGLE_ADS.id}/${GOOGLE_ADS.contacto}`, value: total ?? 0, currency: 'COP'});
  /* Contacto y no compra: el pedido se cierra por WhatsApp. ChatGPT pide el valor en centavos */
  window.oaiq?.('measure', 'lead_created', {type: 'customer_action', ...(total && {amount: Math.round(total * 100), currency: 'COP'})});
};

export const olvidarAnuncios = () => {
  const dominio = location.hostname.replace(/^www\./, '');
  for (const c of document.cookie.split('; ')) {
    const nombre = c.split('=')[0];
    if (/^(_gcl|__op|__ob|__oaiq)/.test(nombre)) ['', `; domain=.${dominio}`].forEach(d => (document.cookie = `${nombre}=; max-age=0; path=/${d}`));
  }
};
