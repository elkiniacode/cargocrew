/* Etiquetas de los anuncios: Google Ads y ChatGPT. Van en el <head>, con las cuentas en data-google y data-chatgpt;
   las líneas las escribe herramientas/generar.mjs.
   No miden en localhost, si el cliente lo apagó en "Privacidad y cookies" o si el navegador pide no ser rastreado.
   Sin Tag Manager a propósito: ese contenedor recoge solo correos, teléfonos y direcciones de la página. */
(() => {
  const {google, chatgpt} = document.currentScript.dataset;
  let apagada = false;
  try {
    apagada = localStorage.ccMedir === '"no"';
  } catch {}
  if (apagada || location.hostname === 'localhost' || navigator.globalPrivacyControl || navigator.doNotTrack === '1') return;

  if (google) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () {
      window.dataLayer.push(arguments); /* Google exige `arguments`, no una lista */
    };
    gtag('consent', 'default', {ad_storage: 'granted', ad_user_data: 'granted', ad_personalization: 'denied', analytics_storage: 'denied'});
    gtag('js', new Date());
    gtag('config', google, {allow_enhanced_conversions: false, allow_ad_personalization_signals: false});
  }

  if (chatgpt) {
    /* oaiq guarda en q lo que se le pide hasta que llega su código */
    const oaiq = (window.oaiq = function () {
      oaiq.q.push(arguments);
    });
    oaiq.q = [];
    const s = document.createElement('script');
    s.async = true;
    s.src = 'https://bzrcdn.openai.com/sdk/oaiq.min.js';
    document.head.append(s);
    oaiq('init', {pixelId: chatgpt});
    oaiq('measure', 'page_viewed', {type: 'contents'});
  }
})();
