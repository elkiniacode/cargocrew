import {test} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';

globalThis.matchMedia = () => ({matches: false}); // util.js lo consulta al cargar
const {WHATSAPP, PRECIO_CAMION, PRECIOS, DESCUENTOS} = await import('../public/js/config.js');
const {productos, articulo, claveCamion, COLORES, PAQUETES} = await import('../public/js/catalogo.js');
const {pedido} = await import('../public/js/pedido.js');
const {ahorroPaquete} = await import('../public/js/vitrina.js');

const existe = img => existsSync(new URL(`../public/img/${img}.webp`, import.meta.url));

test('config: WhatsApp, precios y descuentos válidos', () => {
  assert.match(WHATSAPP, /^57\d{10}$/);
  for (const [k, v] of [...Object.entries(PRECIO_CAMION), ...Object.entries(PRECIOS)])
    assert.ok(v === null || (Number.isInteger(v) && v > 0), `El precio de "${k}" debe ser un número entero sin puntos, o null`);
  assert.equal(DESCUENTOS.length, 3);
  for (const d of DESCUENTOS) assert.ok(d > 0 && d < 100);
});

test('cada precio corresponde a un producto', () => {
  assert.deepEqual(Object.keys(PRECIOS).sort(), productos().map(p => p.id).sort());
});

test('todas las fotos del catálogo existen', () => {
  const fotos = productos().flatMap(p => [p.img, ...(p.detalle?.fotos ?? []), ...(p.detalle?.destacados ?? [])].map(f => f.img ?? f));
  for (const f of [...fotos, ...Object.keys(COLORES).map(c => 'camion-' + c)]) assert.ok(existe(f), `Falta public/img/${f}.webp`);
});

test('todas las combinaciones de camión se pueden pedir', () => {
  for (const c in COLORES) for (const n of PAQUETES) assert.ok(articulo(claveCamion(c, n)));
  assert.equal(articulo('camion-verde-1'), null);
  assert.equal(articulo('constructor'), null);
});

test('el pedido suma, descuenta y arma el mensaje de WhatsApp', () => {
  pedido.agregar('camion-rojo-3', 2); pedido.agregar('dron'); pedido.agregar('timbre'); pedido.agregar('timbre', -1);
  pedido.entregarEn(' Chapinero '); pedido.ganarDescuento(10);
  assert.equal(pedido.resumen().unidades, 3);
  assert.equal(pedido.conDescuento(50000), 45000);
  const url = new URL(pedido.enlacePedido()), texto = url.searchParams.get('text');
  assert.equal(url.origin + url.pathname, `https://wa.me/${WHATSAPP}`);
  assert.match(texto, /- 2 x Paquete de 3 camiones · rojo\n- 1 x Dron con cámara\nDescuento del juego: 10 %/);
  assert.match(texto, /Entrega en: Chapinero$/);
  assert.doesNotMatch(texto, /Timbre/);
});

test('la vitrina solo anuncia un ahorro que sale de los precios', () => {
  const n = PAQUETES.find(p => p > 1), uno = PRECIO_CAMION[1], paquete = PRECIO_CAMION[n];
  const esperado = uno && paquete && uno * n > paquete ? {n, precio: paquete, ahorro: uno * n - paquete} : null;
  assert.deepEqual(ahorroPaquete('azul'), esperado);
  assert.equal(ahorroPaquete('azul', [1]), null);
});
