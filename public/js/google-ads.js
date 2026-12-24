/* Google Ads: le avisa a Google cuando un anuncio trajo un pedido. No se carga si el cliente apagó la medición (analitica.js).
   Sin Tag Manager a propósito: ese contenedor recoge solo correos, teléfonos y direcciones de la página. */
import {GOOGLE_ADS} from './config.js';

let listo = false;
function gtag() {
  window.dataLayer.push(arguments); /* Google exige `arguments`, no una lista */
}

export const cargarGoogle = () => {
  if (listo || !GOOGLE_ADS.id) return;
  listo = true;
  window.dataLayer = window.dataLayer || [];
  gtag('consent', 'default', {ad_storage: 'granted', ad_user_data: 'granted', ad_personalization: 'denied', analytics_storage: 'denied'});
  gtag('js', new Date());
  gtag('config', GOOGLE_ADS.id, {allow_enhanced_conversions: false, allow_ad_personalization_signals: false});
  const s = document.createElement('script');
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${GOOGLE_ADS.id}`;
  document.head.append(s);
};

/* Tocó "Enviar por WhatsApp". `total` es null si algún producto no tiene precio */
export const contarPedido = total => {
  if (listo && GOOGLE_ADS.contacto)
    gtag('event', 'conversion', {send_to: `${GOOGLE_ADS.id}/${GOOGLE_ADS.contacto}`, value: total ?? 0, currency: 'COP'});
};

export const olvidarGoogle = () => {
  const dominio = location.hostname.replace(/^www\./, '');
  for (const c of document.cookie.split('; ')) {
    const nombre = c.split('=')[0];
    if (nombre.startsWith('_gcl')) ['', `; domain=.${dominio}`].forEach(d => (document.cookie = `${nombre}=; max-age=0; path=/${d}`));
  }
};
