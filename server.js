/* Servidor de la tienda: entrega la carpeta public/ con compresión, caché y cabeceras de seguridad. */
import {readFileSync} from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import compression from 'compression';
import express from 'express';
import helmet from 'helmet';

const PUBLICO = path.join(import.meta.dirname, 'public');
const PUERTO = process.env.PORT || 8090;

/* Dirección pública, sin "/" al final. Railway entrega RAILWAY_PUBLIC_DOMAIN; SITE_URL manda si tienes dominio propio. */
export const direccionPublica = (env = process.env) =>
  (env.SITE_URL || (env.RAILWAY_PUBLIC_DOMAIN ? `https://${env.RAILWAY_PUBLIC_DOMAIN}` : `http://localhost:${PUERTO}`)).replace(/\/+$/, '');

export const crearApp = (sitio = direccionPublica()) => {
  const app = express();
  const leer = archivo => readFileSync(path.join(PUBLICO, archivo), 'utf8').replaceAll('{{SITE_URL}}', sitio);
  const inicio = leer('index.html'), noEncontrada = leer('404.html');

  app.disable('x-powered-by');
  app.use(helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        /* La tienda pinta estilos en línea (colores de los botones, barra del juego) */
        styleSrc: ["'self'", "'unsafe-inline'"],
        fontSrc: ["'self'"],
        imgSrc: ["'self'", 'data:'],
        upgradeInsecureRequests: null,
      },
    },
  }));
  app.use(compression());

  app.get('/health', (req, res) => res.json({ok: true}));
  app.get(['/', '/index.html'], (req, res) => res.set('Cache-Control', 'no-cache').type('html').send(inicio));
  app.get('/robots.txt', (req, res) => res.type('text').send(`User-agent: *\nAllow: /\n\nSitemap: ${sitio}/sitemap.xml\n`));
  app.get('/sitemap.xml', (req, res) => res.type('xml').send(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${sitio}/</loc></url></urlset>\n`));

  /* El código se revalida siempre, para que un cambio de precio se vea de inmediato. Fotos: un día. Fuentes: un año. */
  app.use(express.static(PUBLICO, {
    index: false,
    setHeaders: (res, archivo) => {
      const ext = path.extname(archivo);
      res.set('Cache-Control', ext === '.woff2' ? 'public, max-age=31536000, immutable'
        : /^\.(webp|png|jpg|svg|ico)$/.test(ext) ? 'public, max-age=86400' : 'no-cache');
    },
  }));
  app.use((req, res) => res.status(404).set('Cache-Control', 'no-cache').type('html').send(noEncontrada));
  return app;
};

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const servidor = crearApp().listen(PUERTO, error => {
    if (error) throw error;
    console.log(`Cargo Crew en ${direccionPublica()} (puerto ${PUERTO})`);
  });
  /* Railway avisa con SIGTERM antes de reemplazar una versión */
  process.on('SIGTERM', () => servidor.close(() => process.exit(0)));
}
