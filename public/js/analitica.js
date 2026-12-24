/* Medición con Google Ads, ChatGPT y PostHog. Empieza al abrir la página, sin preguntar; se explica al pie, en "Privacidad y cookies",
   donde el cliente puede apagarla. Tampoco mide si el navegador pide no ser rastreado.
   Sin POSTHOG, GOOGLE_ADS ni CHATGPT_ADS en config.js no carga ni muestra nada.
   Hacia afuera: iniciarAnalitica() y medir(evento, datos). */
import {CHATGPT_ADS, GOOGLE_ADS, POSTHOG} from './config.js';
import {olvidarAnuncios} from './anuncios.js';
import {memoria} from './util.js';

const HAY_ALGO = !!(POSTHOG.clave || GOOGLE_ADS.id || CHATGPT_ADS.id);
const PERMISO = 'ccMedir'; /* 'no' si el cliente la apagó */
let posthog = null,
  activa = false,
  espera = []; /* lo que pasa mientras carga la librería */

/* En tu computador (localhost) no mide, para no ensuciar los datos. Para probarla: http://127.0.0.1:8090 */
const permitida = () =>
  HAY_ALGO &&
  location.hostname !== 'localhost' &&
  !navigator.globalPrivacyControl &&
  navigator.doNotTrack !== '1' &&
  memoria.leer(PERMISO) !== 'no';

export const medir = (evento, datos) => {
  if (!activa || !POSTHOG.clave) return;
  posthog ? posthog.capture(evento, datos) : espera.push([evento, {...datos, $current_url: location.href}, {timestamp: new Date()}]);
};

const rechazar = () => {
  activa = false;
  espera = [];
  posthog?.stopSessionRecording();
  posthog?.reset(true);
  posthog?.opt_out_capturing();
  olvidarAnuncios();
};

const cargar = async () => {
  if (!POSTHOG.clave) return;
  const lib = (await import('./vendor/posthog.module.js')).default;
  if (!activa) return; /* dijo que no mientras cargaba */
  lib.init(POSTHOG.clave, {
    api_host: `https://${POSTHOG.region}.i.posthog.com`,
    ui_host: `https://${POSTHOG.region}.posthog.com`,
    defaults: '2026-08-30',
    persistence: 'localStorage+cookie',
    person_profiles: 'identified_only',
    capture_pageview: false /* las vistas las manda medicion.js: la dirección cambia después del # */,
    capture_pageleave: true,
    disable_capture_url_hashes: false /* el producto que se ve va después del # */,
    capture_heatmaps: true,
    capture_dead_clicks: true,
    disable_surveys: true,
    session_recording: {maskAllInputs: true},
  });
  posthog = lib;
  espera.forEach(e => lib.capture(...e));
  espera = [];
};

/* Al pie de la página: qué se mide y cómo apagarlo */
const ponerPrivacidad = () => {
  const apagada = memoria.leer(PERMISO) === 'no';
  const que = [
    GOOGLE_ADS.id && 'Google Ads nos dice si un anuncio trajo tu visita o tu pedido.',
    CHATGPT_ADS.id && 'ChatGPT, de OpenAI, hace lo mismo con sus anuncios.',
    POSTHOG.clave && 'PostHog cuenta las visitas y búsquedas y graba cómo se usa la página, con los campos de texto tapados.',
  ].filter(Boolean);
  const caja = document.createElement('details');
  caja.className = 'privacidad';
  caja.innerHTML = `<summary>Privacidad y cookies</summary><p>Usamos cookies para medir la tienda. ${que.join(' ')} Nunca les enviamos tu ciudad ni tu dirección.</p>
    <button type="button">${apagada ? 'Volver a medir mis visitas' : 'No medir mis visitas'}</button>`;
  caja.querySelector('button').onclick = () => {
    memoria.guardar(PERMISO, apagada ? null : 'no');
    if (!apagada) rechazar();
    location.reload();
  };
  (document.querySelector('footer .w') ?? document.querySelector('main')).append(caja);
};

export const iniciarAnalitica = () => {
  if (HAY_ALGO) ponerPrivacidad();
  if (!permitida()) return;
  activa = true;
  /* PostHog, después de lo importante, para no demorar la tienda. Si un bloqueador lo detiene, la tienda sigue igual */
  const empezar = () => setTimeout(() => cargar().catch(e => console.info('Sin PostHog:', e.message)), 300);
  document.readyState === 'complete' ? empezar() : addEventListener('load', empezar, {once: true});
};
