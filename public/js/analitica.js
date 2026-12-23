/* Permiso del cliente y conexión con PostHog. Sin POSTHOG ni GOOGLE_ADS en config.js no carga ni muestra nada.
   - Sin responder: cuenta la visita de forma anónima y la olvida al cerrar la pestaña.
   - "Sí, acepto": además recuerda este navegador y graba la visita; los campos de texto salen tapados. Google Ads empieza solo aquí.
   - "No, gracias", o un navegador que pide no ser rastreado: no mide nada.
   Hacia afuera: iniciarAnalitica() y medir(evento, datos). */
import {GOOGLE_ADS, POSTHOG} from './config.js';
import {cargarGoogle, olvidarGoogle} from './google-ads.js';
import {memoria} from './util.js';

const HAY_ALGO = !!(POSTHOG.clave || GOOGLE_ADS.id);
const PERMISO = 'ccMedir'; /* 'si', 'no' o nada si no ha respondido */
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

const aceptar = () => {
  posthog?.set_config({persistence: 'localStorage+cookie'});
  posthog?.startSessionRecording();
  cargarGoogle();
};
const rechazar = () => {
  activa = false;
  espera = [];
  posthog?.stopSessionRecording();
  posthog?.reset(true);
  posthog?.opt_out_capturing();
  olvidarGoogle();
};

const cargar = async () => {
  if (memoria.leer(PERMISO) === 'si') cargarGoogle();
  if (!POSTHOG.clave) return;
  const lib = (await import('./vendor/posthog.module.js')).default;
  if (!activa) return; /* dijo que no mientras cargaba */
  const si = memoria.leer(PERMISO) === 'si';
  lib.init(POSTHOG.clave, {
    api_host: `https://${POSTHOG.region}.i.posthog.com`,
    ui_host: `https://${POSTHOG.region}.posthog.com`,
    defaults: '2026-08-30',
    persistence: si ? 'localStorage+cookie' : 'sessionStorage',
    person_profiles: 'identified_only',
    capture_pageview: false /* las vistas las manda medicion.js: la dirección cambia después del # */,
    capture_pageleave: true,
    disable_capture_url_hashes: false /* el producto que se ve va después del # */,
    capture_heatmaps: true,
    capture_dead_clicks: true,
    disable_surveys: true,
    disable_session_recording: !si,
    session_recording: {maskAllInputs: true},
  });
  posthog = lib;
  espera.forEach(e => lib.capture(...e));
  espera = [];
};

const pedirPermiso = () => {
  const aviso = document.createElement('section');
  aviso.className = 'permiso';
  aviso.setAttribute('aria-label', 'Privacidad');
  aviso.innerHTML = `<p>Contamos las visitas y búsquedas de forma anónima para mejorar la tienda. ¿Nos dejas también recordar este navegador, grabar cómo usas la página y avisarle a Google si un anuncio suyo trajo tu pedido? Nunca guardamos tu ciudad ni tu dirección.</p>
    <div><button class="b" type="button" data-permiso="no">No, gracias</button><button class="b" type="button" data-permiso="si">Sí, acepto</button></div>`;
  aviso.onclick = e => {
    const r = e.target.closest('[data-permiso]')?.dataset.permiso;
    if (!r) return;
    memoria.guardar(PERMISO, r);
    aviso.remove();
    r === 'si' ? aceptar() : rechazar();
  };
  document.body.append(aviso);
};

/* Para cambiar de opinión, al pie de la página */
const ponerEnlace = () => {
  const pie = document.querySelector('footer .w');
  if (!pie) return;
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'privacidad';
  b.textContent = 'Cambiar permiso de medición';
  b.onclick = () => {
    memoria.guardar(PERMISO, null);
    location.reload();
  };
  pie.append(b);
};

export const iniciarAnalitica = () => {
  if (HAY_ALGO && memoria.leer(PERMISO)) ponerEnlace();
  if (!permitida()) return;
  activa = true;
  if (!memoria.leer(PERMISO)) pedirPermiso();
  /* Después de lo importante, para no demorar la tienda. Si algo falla o un bloqueador la detiene, la tienda sigue igual */
  const empezar = () => setTimeout(() => cargar().catch(e => console.info('Sin PostHog:', e.message)), 300);
  document.readyState === 'complete' ? empezar() : addEventListener('load', empezar, {once: true});
};
