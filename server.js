/* Servidor de la tienda: entrega la carpeta public/ con compresión, caché y cabeceras de seguridad. */
import {existsSync, readFileSync} from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import compression from 'compression';
import express from 'express';
import helmet from 'helmet';
import {GOOGLE_ADS} from './public/js/config.js';

const PUBLICO = path.join(import.meta.dirname, 'public');
const PUERTO = process.env.PORT || 8090;

/* Dirección pública, sin "/" al final. Railway entrega RAILWAY_PUBLIC_DOMAIN; SITE_URL manda si tienes dominio propio. */
export const direccionPublica = (env = process.env) =>
  (env.SITE_URL || (env.RAILWAY_PUBLIC_DOMAIN ? `https://${env.RAILWAY_PUBLIC_DOMAIN}` : `http://localhost:${PUERTO}`)).replace(/\/+$/, '');

/* Clave de PostHog, de la variable POSTHOG_KEY. El navegador la recibe, así que solo pasa la pública (phc_), nunca una secreta (phx_). */
export const clavePosthog = (env = process.env) => env.POSTHOG_KEY?.match(/phc_\w+/)?.[0] ?? '';

/* Solo si hay medición: PostHog recibe los eventos, trae el grabador y muestra la tienda dentro de sus mapas de calor */
export const crearApp = (sitio = direccionPublica(), clave = clavePosthog(), anuncios = !!GOOGLE_ADS.id) => {
  const medicion = !!clave;
  const posthog = medicion ? ['https://*.posthog.com'] : [];
  const google = anuncios ? ['www.googletagmanager.com', 'www.googleadservices.com', 'googleads.g.doubleclick.net', 'ad.doubleclick.net', 'pagead2.googlesyndication.com', 'www.google.com', 'google.com', 'www.google.com.co'].map(d => `https://${d}`) : [];
  /* La lista de Google para Ads y para su modo de prueba: developers.google.com/tag-platform/security/guides/csp */
  const prueba = dominios => (anuncios ? dominios.map(d => `https://${d}`) : []);
  const app = express();
  const leer = archivo => readFileSync(path.join(PUBLICO, archivo), 'utf8').replaceAll('{{SITE_URL}}', sitio).replaceAll('{{POSTHOG_KEY}}', clave);
  /* Archivos que llevan por dentro la dirección pública o la clave de PostHog */
  const conDireccion = (ruta, tipo) => app.get(ruta, (req, res, next) => {
    const archivo = req.path === '/' ? 'index.html' : req.path.slice(1);
    if (!existsSync(path.join(PUBLICO, archivo))) return next();
    res.set('Cache-Control', 'no-cache').type(tipo).send(leer(archivo));
  });

  app.disable('x-powered-by');
  app.use(helmet({
    /* Tag Assistant abre la tienda y le habla: con las políticas estrictas de helmet, Google no puede revisar la etiqueta */
    crossOriginOpenerPolicy: {policy: 'unsafe-none'},
    referrerPolicy: {policy: 'strict-origin-when-cross-origin'},
    xFrameOptions: medicion ? false : undefined, /* lo reemplaza frameAncestors */
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        /* La tienda pinta estilos en línea (colores de los botones, barra del juego) */
        styleSrc: ["'self'", "'unsafe-inline'", ...posthog, ...prueba(['www.googletagmanager.com', 'tagmanager.google.com', 'fonts.googleapis.com'])],
        scriptSrc: ["'self'", ...posthog, ...google.slice(0, 3), ...prueba(['www.google.com', 'tagmanager.google.com'])],
        connectSrc: ["'self'", ...posthog, ...google],
        frameSrc: ["'self'", ...(anuncios ? ['https://td.doubleclick.net', 'https://www.googletagmanager.com'] : [])],
        workerSrc: ["'self'", ...(medicion ? ['blob:'] : [])],
        frameAncestors: ["'self'", ...posthog],
        fontSrc: ["'self'", ...posthog, ...(anuncios ? ['data:', 'https://fonts.gstatic.com'] : [])],
        imgSrc: ["'self'", 'data:', ...posthog, ...google, ...prueba(['ssl.gstatic.com', 'www.gstatic.com'])],
        upgradeInsecureRequests: null,
      },
    },
  }));
  app.use(compression());

  app.get('/health', (req, res) => res.json({ok: true}));
  conDireccion(['/', '/index.html', /^\/productos\/[a-z0-9-]+\.html$/], 'html');
  conDireccion('/robots.txt', 'text');
  conDireccion('/sitemap.xml', 'xml');
  conDireccion('/js/config.js', 'js');

  /* El código se revalida siempre, para que un cambio de precio se vea de inmediato. Fotos y videos: un día. Fuentes: un año. */
  app.use(express.static(PUBLICO, {
    index: false,
    setHeaders: (res, archivo) => {
      const ext = path.extname(archivo);
      res.set('Cache-Control', ext === '.woff2' ? 'public, max-age=31536000, immutable'
        : /^\.(webp|png|jpg|svg|ico|mp4)$/.test(ext) ? 'public, max-age=86400' : 'no-cache');
    },
  }));
  app.use((req, res) => res.status(404).set('Cache-Control', 'no-cache').type('html').send(leer('404.html')));
  return app;
};

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const servidor = crearApp().listen(PUERTO, error => {
    if (error) throw error;
    console.log(`Cargo Crew en ${direccionPublica()} (puerto ${PUERTO}). PostHog: ${clavePosthog() ? 'midiendo' : 'sin clave'}`);
  });
  /* Railway avisa con SIGTERM antes de reemplazar una versión */
  process.on('SIGTERM', () => servidor.close(() => process.exit(0)));
}
