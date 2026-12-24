/* Etiqueta de Google Ads. Va en el <head>, antes de gtag.js, con la cuenta en data-id; las dos líneas las escribe herramientas/generar.mjs.
   No mide en localhost, si el cliente lo apagó en "Privacidad y cookies" o si el navegador pide no ser rastreado.
   Sin Tag Manager a propósito: ese contenedor recoge solo correos, teléfonos y direcciones de la página. */
(() => {
  const {id} = document.currentScript.dataset;
  let apagada = false;
  try {
    apagada = localStorage.ccMedir === '"no"';
  } catch {}
  if (apagada || location.hostname === 'localhost' || navigator.globalPrivacyControl || navigator.doNotTrack === '1') return;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () {
    window.dataLayer.push(arguments); /* Google exige `arguments`, no una lista */
  };
  gtag('consent', 'default', {ad_storage: 'granted', ad_user_data: 'granted', ad_personalization: 'denied', analytics_storage: 'denied'});
  gtag('js', new Date());
  gtag('config', id, {allow_enhanced_conversions: false, allow_ad_personalization_signals: false});
})();
