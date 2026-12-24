import {after, before, test} from 'node:test';
import assert from 'node:assert/strict';
import {crearApp, direccionPublica} from '../server.js';
import {CHATGPT_ADS, GOOGLE_ADS} from '../public/js/config.js';

let servidor, base;
before(async () => {
  servidor = crearApp('https://tienda.test').listen(0);
  await new Promise(listo => servidor.once('listening', listo));
  base = `http://localhost:${servidor.address().port}`;
});
after(() => servidor.close());
const pedir = ruta => fetch(base + ruta);

test('la portada sale con la dirección pública y sin caché', async () => {
  const r = await pedir('/'), html = await r.text();
  assert.equal(r.status, 200);
  assert.equal(r.headers.get('cache-control'), 'no-cache');
  assert.match(html, /https:\/\/tienda\.test\/img\/compartir\.jpg/);
  assert.doesNotMatch(html, /\{\{SITE_URL\}\}/);
  assert.doesNotMatch(html, /<script>/, 'La política de seguridad bloquea el código en línea');
});

test('todo archivo local que usan la portada y las páginas de producto existe', async () => {
  for (const pagina of ['/', ...['camion', 'dron', 'parlante', 'cargador', 'camara', 'timbre'].map(p => `/productos/${p}.html`)]) {
    const r = await pedir(pagina), html = await r.text();
    assert.equal(r.status, 200, pagina);
    assert.doesNotMatch(html, /\{\{SITE_URL\}\}/, pagina);
    const rutas = [...new Set([...html.matchAll(/(?:src|href)="([^"#:]+)(?:#[^"]*)?"/g)].map(m => new URL(m[1], base + pagina).pathname))];
    assert.ok(rutas.length > 8, pagina);
    await Promise.all(rutas.map(async ruta => assert.equal((await pedir(ruta)).status, 200, `${pagina} usa ${ruta}`)));
  }
});

test('salud, robots y mapa del sitio', async () => {
  assert.deepEqual(await (await pedir('/health')).json(), {ok: true});
  assert.match(await (await pedir('/robots.txt')).text(), /https:\/\/tienda\.test\/sitemap\.xml/);
  assert.match(await (await pedir('/sitemap.xml')).text(), /<loc>https:\/\/tienda\.test\/productos\/dron\.html<\/loc>/);
});

test('lo que no existe da 404 y no se sale de public/', async () => {
  for (const ruta of ['/no-existe', '/server.js', '/package.json', '/..%2fpackage.json', '/productos/no-existe.html', '/productos/..%2f..%2fpackage.html'])
    assert.ok([403, 404].includes((await pedir(ruta)).status), ruta);
});

test('caché y seguridad', async () => {
  assert.match((await pedir('/fonts/archivo.woff2')).headers.get('cache-control'), /immutable/);
  const js = await pedir('/js/config.js');
  assert.equal(js.headers.get('cache-control'), 'no-cache');
  assert.match(js.headers.get('content-security-policy'), /default-src 'self'/);
  assert.equal(js.headers.get('x-powered-by'), null);
});

test('PostHog y Google solo se permiten si hay medición', async () => {
  for (const medicion of [true, false]) {
    const s = crearApp('https://tienda.test', medicion, medicion).listen(0);
    await new Promise(listo => s.once('listening', listo));
    const h = (await fetch(`http://localhost:${s.address().port}/`)).headers;
    s.close();
    assert.equal(/connect-src [^;]*https:\/\/\*\.posthog\.com/.test(h.get('content-security-policy')), medicion);
    assert.equal(/script-src [^;]*googletagmanager\.com/.test(h.get('content-security-policy')), medicion);
    assert.equal(h.get('x-frame-options'), medicion ? null : 'SAMEORIGIN');
  }
});

test('Google puede encontrar y revisar la etiqueta', async () => {
  for (const [ruta, base2] of [['/', ''], ['/productos/camion.html', '../']]) {
    const r = await pedir(ruta), html = await r.text(), {id} = GOOGLE_ADS;
    if (id) assert.ok(html.indexOf(`<script src="${base2}js/etiquetas.js" data-google="${id}" data-chatgpt="${CHATGPT_ADS.id}">`) > 0 && html.includes(`gtag/js?id=${id}"`), `Corre "npm run generar": ${ruta}`);
    assert.equal(r.headers.get('cross-origin-opener-policy'), 'unsafe-none');
    assert.equal(r.headers.get('referrer-policy'), 'strict-origin-when-cross-origin');
  }
});

test('ChatGPT mide, pero no puede leer los datos del cliente', async () => {
  for (const chatgpt of [true, false]) {
    const s = crearApp('https://tienda.test', false, false, chatgpt).listen(0);
    await new Promise(listo => s.once('listening', listo));
    const csp = (await fetch(`http://localhost:${s.address().port}/`)).headers.get('content-security-policy');
    s.close();
    assert.equal(/script-src [^;]*bzrcdn\.openai\.com/.test(csp), chatgpt);
    assert.equal(/connect-src [^;]*\/\/bzr\.openai\.com/.test(csp), chatgpt);
    assert.doesNotMatch(csp, /connect-src [^;]*bzrcdn/, 'Con este permiso el píxel podría leer la ciudad del pedido');
  }
});

test('dirección pública: SITE_URL manda sobre Railway', () => {
  assert.equal(direccionPublica({SITE_URL: 'https://a.co/', RAILWAY_PUBLIC_DOMAIN: 'b.up.railway.app'}), 'https://a.co');
  assert.equal(direccionPublica({RAILWAY_PUBLIC_DOMAIN: 'b.up.railway.app'}), 'https://b.up.railway.app');
});
