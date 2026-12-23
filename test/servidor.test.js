import {after, before, test} from 'node:test';
import assert from 'node:assert/strict';
import {crearApp, direccionPublica} from '../server.js';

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
});

test('todo archivo local que usa la portada existe', async () => {
  const html = await (await pedir('/')).text();
  const rutas = [...html.matchAll(/(?:src|href)="([^"#:]+)"/g)].map(m => m[1]);
  assert.ok(rutas.length > 10);
  await Promise.all(rutas.map(async ruta => assert.equal((await pedir('/' + ruta)).status, 200, ruta)));
});

test('salud, robots y mapa del sitio', async () => {
  assert.deepEqual(await (await pedir('/health')).json(), {ok: true});
  assert.match(await (await pedir('/robots.txt')).text(), /https:\/\/tienda\.test\/sitemap\.xml/);
  assert.match(await (await pedir('/sitemap.xml')).text(), /<loc>https:\/\/tienda\.test\/<\/loc>/);
});

test('lo que no existe da 404 y no se sale de public/', async () => {
  for (const ruta of ['/no-existe', '/server.js', '/package.json', '/..%2fpackage.json'])
    assert.ok([403, 404].includes((await pedir(ruta)).status), ruta);
});

test('caché y seguridad', async () => {
  assert.match((await pedir('/ds/fonts/Archivo-Variable.woff2')).headers.get('cache-control'), /immutable/);
  const js = await pedir('/js/config.js');
  assert.equal(js.headers.get('cache-control'), 'no-cache');
  assert.match(js.headers.get('content-security-policy'), /default-src 'self'/);
  assert.equal(js.headers.get('x-powered-by'), null);
});

test('dirección pública: SITE_URL manda sobre Railway', () => {
  assert.equal(direccionPublica({SITE_URL: 'https://a.co/', RAILWAY_PUBLIC_DOMAIN: 'b.up.railway.app'}), 'https://a.co');
  assert.equal(direccionPublica({RAILWAY_PUBLIC_DOMAIN: 'b.up.railway.app'}), 'https://b.up.railway.app');
});
