/* Página de producto. Recibe un producto del catálogo y pinta todo: galería, compra, ficha y sugeridos; lo de abajo es de secciones.js.
   Hacia afuera solo tiene mostrar() y ocultar(). */
import {articulo, articulos, preguntasDe} from './catalogo.js';
import {DESCUENTOS} from './config.js';
import {pedido} from './pedido.js';
import {abrirPedido} from './panel-pedido.js';
import {tarjeta} from './tarjetas.js';
import {animarSecciones, secciones} from './secciones.js';
import {rutaProducto} from './rutas.js';
import {etiqueta, precio} from './ofertas.js';
import {$, cerrable, foto} from './util.js';

const raiz = $('producto');
let actual = null,
  vista = 0,
  cantidad = 1,
  apagar = () => {};

const filas = f => f.map(([a, b]) => `<tr><th scope="row">${a}</th><td>${b}</td></tr>`).join('');
/* Cuatro productos distintos del que se está viendo; un camión, si no es un camión */
const sugeridos = ({clave, color}) => {
  const otros = articulos().filter(a => !a.color && a.clave !== clave);
  return (color ? otros : [articulos().find(a => a.color), ...otros]).slice(0, 4);
};
/* Un solo color, o uno por variante con enlace a su página */
const colores = ({clave, img, detalle: d}) =>
  (d.variantes ?? [clave])
    .map(v => {
      const a = articulo(v),
        muestra = `<img src="${foto(a.img ?? img)}" alt="${d.variantes ? a.corto : d.color}">`;
      return `<li${v === clave ? ' class="on"' : ''}>${d.variantes ? `<a href="${rutaProducto(v)}"${v === clave ? ' aria-current="true"' : ''}>${muestra}</a>` : muestra}</li>`;
    })
    .join('');
const plantilla = p => {
  const {clave: id, nombre, grupo, detalle: d} = p;
  return `
  <nav class="migas" aria-label="Ruta"><a href="#${grupo}">← Volver a la tienda</a><span>${nombre}</span></nav>
  <div class="ficha${d.fotos.length === 1 ? ' una' : ''}">
    <div class="minis" role="group" aria-label="Fotos">${d.fotos.map((f, i) => `<button type="button" data-foto="${i}" aria-label="${f.alt}"><img src="${foto(f.img)}" alt=""></button>`).join('')}</div>
    <div class="foto"><button type="button" id="ampliar" aria-label="Ver la foto en grande"><img id="grande" alt=""></button><p id="pie"></p></div>
    <div class="datos">
      <h1>${d.titulo}</h1><p class="sub">${d.sub}</p>${d.marca ? `<p class="marca">Marca: ${d.marca}</p>` : ''}
      <div class="precio">${etiqueta(id)}${precio(id)}<a class="jugar" id="jugar" href="#juego">Juega y gana hasta ${Math.max(...DESCUENTOS)} % de descuento</a></div>
      <div class="var">Color: <b>${d.color}</b><ul>${colores(p)}</ul></div>
      <div class="compra"><div class="q" role="group" aria-label="Cantidad"><button type="button" data-mas="-1" aria-label="Menos">−</button><span id="cuantos" aria-live="polite">1</span><button type="button" data-mas="1" aria-label="Más">+</button></div>
        <button class="b rojo" id="comprar" type="button">Agregar al pedido</button><a class="b wa" href="${pedido.enlacePregunta(nombre)}">Preguntar por WhatsApp</a></div>
      <table><tbody>${filas(d.ficha)}</tbody></table>
      <h2>Sobre este producto</h2><ul class="lista">${d.sobre.map(t => `<li>${t}</li>`).join('')}</ul>
    </div>
  </div>
  ${secciones(d)}
  <section class="mas"><h2>Preguntas frecuentes</h2><div class="dudas">${preguntasDe(p)
    .map(([q, r]) => `<div><h3>${q}</h3><p>${r}</p></div>`)
    .join('')}</div></section>
  <section class="mas"><h2>También te puede gustar</h2><div class="otros">${sugeridos(p)
    .map(a => tarjeta(a))
    .join('')}</div></section>
  <dialog id="vista" aria-label="Foto en grande"><button class="x" type="button" data-cerrar aria-label="Cerrar">×</button><img alt=""></dialog>`;
};

const verFoto = i => {
  const fotos = actual.detalle.fotos;
  vista = (i + fotos.length) % fotos.length;
  const f = fotos[vista],
    g = $('grande');
  g.src = foto(f.img);
  g.alt = f.alt;
  $('pie').textContent = f.pie ?? 'Toca la foto para verla en grande';
  g.style.width = f.ancho ? f.ancho + 'px' : '';
  $('ampliar').classList.toggle('llena', !!f.llena);
  raiz.querySelectorAll('[data-foto]').forEach((b, n) => b.setAttribute('aria-pressed', n === vista));
  const v = $('vista').querySelector('img');
  v.src = g.src;
  v.alt = f.alt;
};
/* La invitación a jugar sobra cuando ya jugó */
const verJuego = () => {
  if (actual) $('jugar').hidden = pedido.yaJugo;
};

raiz.addEventListener('click', e => {
  const en = s => e.target.closest(s);
  const mini = en('[data-foto]'),
    mas = en('[data-mas]');
  if (mini) verFoto(+mini.dataset.foto);
  if (mas) {
    cantidad = Math.max(1, Math.min(99, cantidad + +mas.dataset.mas));
    $('cuantos').textContent = cantidad;
  }
  if (en('#ampliar')) $('vista').showModal();
  if (en('#comprar')) {
    pedido.agregar(actual.clave, cantidad);
    abrirPedido();
  }
});
raiz.addEventListener('keydown', e => {
  const paso = {ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1}[e.key];
  if (!paso || !e.target.closest('.minis, #vista')) return;
  e.preventDefault();
  verFoto(vista + paso);
  if (e.target.closest('.minis')) raiz.querySelector(`[data-foto="${vista}"]`).focus();
});
pedido.alCambiar(verJuego);

export const paginaProducto = {
  /* true si el producto existe y tiene página */
  mostrar(id) {
    const p = articulo(id);
    if (!p?.detalle) return false;
    apagar();
    actual = p;
    cantidad = 1;
    raiz.innerHTML = plantilla(p);
    raiz.hidden = false;
    cerrable($('vista'));
    apagar = animarSecciones(raiz);
    verFoto(0);
    verJuego();
    return true;
  },
  ocultar() {
    apagar();
    raiz.hidden = true;
    raiz.innerHTML = '';
    actual = null;
  },
};
