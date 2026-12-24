/* Conversiones de Google Ads. La etiqueta la arranca etiqueta-google.js; si no arrancó, aquí no pasa nada. */
import {GOOGLE_ADS} from './config.js';

/* Tocó "Enviar por WhatsApp". `total` es null si algún producto no tiene precio */
export const contarPedido = total => {
  if (window.gtag && GOOGLE_ADS.contacto)
    window.gtag('event', 'conversion', {send_to: `${GOOGLE_ADS.id}/${GOOGLE_ADS.contacto}`, value: total ?? 0, currency: 'COP'});
};

export const olvidarGoogle = () => {
  const dominio = location.hostname.replace(/^www\./, '');
  for (const c of document.cookie.split('; ')) {
    const nombre = c.split('=')[0];
    if (nombre.startsWith('_gcl')) ['', `; domain=.${dominio}`].forEach(d => (document.cookie = `${nombre}=; max-age=0; path=/${d}`));
  }
};
