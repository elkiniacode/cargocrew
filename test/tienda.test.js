import {test} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync, readFileSync} from 'node:fs';

globalThis.matchMedia = () => ({matches: false}); // util.js lo consulta al cargar
const {WHATSAPP, PRECIOS, OFERTAS, DESCUENTOS, POSTHOG, GOOGLE_ADS} = await import('../public/js/config.js');
const {articulos, articulo} = await import('../public/js/catalogo.js');
const {pedido} = await import('../public/js/pedido.js');

const publico = ruta => new URL(`../public/${ruta}`, import.meta.url);
const entero = v => Number.isInteger(v) && v > 0;

test('config: WhatsApp, precios, ofertas y descuentos válidos', () => {
  assert.match(WHATSAPP, /^57\d{10}$/);
  for (const [k, v] of Object.entries(PRECIOS)) assert.ok(v === null || entero(v), `El precio de "${k}" debe ser un número entero sin puntos, o null`);
  for (const [k, o] of Object.entries(OFERTAS)) {
    assert.ok(entero(o.precio) && o.precio < PRECIOS[k], `La oferta de "${k}" debe ser menor que su precio normal`);
    assert.ok(!o.hasta || !Number.isNaN(Date.parse(o.hasta)), `La fecha de la oferta de "${k}" debe ser como 2026-12-31`);
  }
  assert.match(POSTHOG.clave, /^(phc_\w+)?$/, 'La clave de PostHog empieza por phc_ (la phx_ es secreta)');
  assert.match(GOOGLE_ADS.id, /^(AW-\d+)?$/);
  assert.doesNotMatch(GOOGLE_ADS.contacto, /[/\s]/, 'Solo lo que va después de la barra');
  assert.match(POSTHOG.region, /^(us|eu)$/);
  assert.equal(DESCUENTOS.length, 3);
  for (const d of DESCUENTOS) assert.ok(d > 0 && d < 100);
});

test('cada precio corresponde a un producto', () => {
  assert.deepEqual(Object.keys(PRECIOS).sort(), [...new Set(articulos().map(a => a.color ? 'camion' : a.clave))].sort());
});

test('todas las fotos y videos del catálogo existen', () => {
  for (const a of articulos()) {
    const {fotos, destacados, escena, video, visor} = a.detalle;
    const imgs = [a.img, ...fotos.map(f => f.img), ...(destacados?.lista ?? []).map(f => f.img), escena?.img, video?.portada, visor?.portada, a.color && a.clave];
    for (const i of imgs.filter(Boolean)) assert.ok(existsSync(publico(`img/${i}.webp`)), `Falta public/img/${i}.webp`);
    if (video) assert.ok(existsSync(publico(`video/${video.archivo}.mp4`)), `Falta public/video/${video.archivo}.mp4`);
  }
});

test('las páginas para buscadores tienen los precios de config.js', () => {
  for (const [id, precio] of Object.entries(PRECIOS)) {
    const html = readFileSync(publico(`productos/${id}.html`), 'utf8');
    assert.equal(+(html.match(/"price":(\d+)/)?.[1] ?? 0), precio ?? 0, `Corre "npm run generar": productos/${id}.html está desactualizada`);
  }
});

test('lo que ya no se vende sale del pedido', () => {
  assert.equal(articulo('camion-verde'), null);
  assert.equal(articulo('camion-rojo-3'), null); // paquetes de la versión anterior
  assert.equal(articulo('constructor'), null);
});

test('el pedido suma, descuenta una sola vez y arma el mensaje de WhatsApp', () => {
  pedido.agregar('camion-rojo', 2); pedido.agregar('dron'); pedido.agregar('timbre'); pedido.agregar('timbre', -1);
  pedido.entregarEn(' Chapinero '); pedido.ganarDescuento(10); pedido.ganarDescuento(15);
  const r = pedido.resumen();
  assert.equal(r.unidades, 3);
  assert.equal(r.premio.d, 10);
  assert.equal(r.total, r.lineas.reduce((s, l) => s + l.cantidad * l.final, 0));
  if (!Object.keys(OFERTAS).length && PRECIOS.camion && PRECIOS.dron) assert.equal(r.total, Math.round(PRECIOS.camion * .9) * 2 + Math.round(PRECIOS.dron * .9));
  const url = new URL(pedido.enlacePedido()), texto = url.searchParams.get('text');
  assert.equal(url.origin + url.pathname, `https://wa.me/${WHATSAPP}`);
  assert.match(texto, /- 2 x Camión contenedor rojo, 33 cm\n- 1 x Dron con cámara\nDescuento del juego: 10 %/);
  assert.match(texto, /Entrega en: Chapinero$/);
  assert.doesNotMatch(texto, /Timbre/);
});
