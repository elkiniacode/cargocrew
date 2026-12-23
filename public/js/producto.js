/* Página de producto. Recibe un producto del catálogo y pinta todo: galería, compra, ficha y sugeridos.
   Hacia afuera solo tiene mostrar() y ocultar(). */
import {producto, productos} from './catalogo.js';
import {pedido} from './pedido.js';
import {abrirPedido} from './panel-pedido.js';
import {tarjeta, refrescarTarjetas} from './tarjetas.js';
import {$, pesos} from './util.js';

const raiz = $('producto'), TITULO = document.title;
let actual = null, foto = 0, cantidad = 1;

const src = img => `img/${img}.webp`;
const filas = f => f.map(([a, b]) => `<tr><th scope="row">${a}</th><td>${b}</td></tr>`).join('');
const plantilla = ({id, nombre, img, detalle: d}) => `
  <nav class="migas" aria-label="Ruta" style="display:flex;margin-inline:0"><a href="#${id}">← Volver a la tienda</a><span>${nombre}</span></nav>
  <div class="ficha">
    <div class="minis" role="group" aria-label="Fotos">${d.fotos.map((f, i) => `<button type="button" data-foto="${i}" aria-label="${f.alt}"><img src="${src(f.img)}" alt=""></button>`).join('')}</div>
    <div class="foto"><button type="button" id="ampliar" aria-label="Ver la foto en grande"><img id="grande" alt=""></button><p>Toca la foto para verla en grande</p></div>
    <div class="datos">
      <h1>${d.titulo}</h1><p class="sub">${d.sub}</p><p class="marca">Marca: ${d.marca}</p>
      <div class="precio" id="precio"></div>
      <div class="var">Color: <b>${d.color}</b><ul><li><img src="${src(img)}" alt="${d.color}"></li></ul></div>
      <div class="compra"><div class="q" role="group" aria-label="Cantidad"><button type="button" data-mas="-1" aria-label="Menos">−</button><span id="cuantos" aria-live="polite">1</span><button type="button" data-mas="1" aria-label="Más">+</button></div>
        <button class="b rojo" id="comprar" type="button">Agregar al pedido</button><a class="b wa" href="${pedido.enlacePregunta(d.titulo)}">Preguntar por WhatsApp</a></div>
      <table><tbody>${filas(d.ficha)}</tbody></table>
      <h2>Sobre este producto</h2><ul class="lista">${d.sobre.map(t => `<li>${t}</li>`).join('')}</ul>
    </div>
  </div>
  ${d.destacados ? `<section class="mas"><h2>Lo que lo hace fácil de volar</h2><div class="trio">${d.destacados.map(x => `<article><div class="im"><img src="${src(x.img)}" alt=""></div><div><h3>${x.titulo}</h3><p>${x.texto}</p></div></article>`).join('')}</div></section>` : ''}
  <section class="mas"><h2>También te puede gustar</h2><div class="otros">${productos().filter(p => p.id !== id).map(p => tarjeta(p)).join('')}</div></section>
  <dialog id="vista" aria-label="Foto en grande"><button class="x" type="button" aria-label="Cerrar">×</button><img alt=""></dialog>`;

const verFoto = i => {
  const fotos = actual.detalle.fotos; foto = (i + fotos.length) % fotos.length;
  const f = fotos[foto], g = $('grande');
  g.src = src(f.img); g.alt = f.alt; g.style.width = f.ancho ? f.ancho + 'px' : '';
  $('ampliar').classList.toggle('llena', !!f.llena);
  raiz.querySelectorAll('[data-foto]').forEach((b, n) => b.setAttribute('aria-pressed', n === foto));
  const v = $('vista').querySelector('img'); v.src = g.src; v.alt = f.alt;
};
const verPrecio = () => {
  if (!actual) return;
  const {precio} = actual, {premio} = pedido.resumen(), final = pedido.conDescuento(precio);
  $('precio').innerHTML = `<b>${pesos(precio && final)}</b>${precio && premio ? `<s>${pesos(precio)}</s>` : ''}<br>`
    + (premio ? `<span class="premio">Tienes ${premio.d} % de descuento del juego</span>` : '<a class="premio" href="#juego">Juega y gana un descuento</a>');
};

raiz.addEventListener('click', e => {
  const en = s => e.target.closest(s);
  const mini = en('[data-foto]'), mas = en('[data-mas]');
  if (mini) verFoto(+mini.dataset.foto);
  if (mas) { cantidad = Math.max(1, Math.min(99, cantidad + +mas.dataset.mas)); $('cuantos').textContent = cantidad; }
  if (en('#ampliar')) $('vista').showModal();
  if (en('#vista .x') || e.target.id === 'vista') $('vista').close();
  if (en('#comprar')) { pedido.agregar(actual.id, cantidad); abrirPedido(); }
});
raiz.addEventListener('keydown', e => {
  const paso = {ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1}[e.key];
  if (!paso || !e.target.closest('.minis, #vista')) return;
  e.preventDefault(); verFoto(foto + paso);
  if (e.target.closest('.minis')) raiz.querySelector(`[data-foto="${foto}"]`).focus();
});
pedido.alCambiar(verPrecio);

export const paginaProducto = {
  /* true si el producto existe y tiene página */
  mostrar(id) {
    const p = producto(id); if (!p?.detalle) return false;
    actual = p; cantidad = 1;
    raiz.innerHTML = plantilla(p); raiz.hidden = false; document.title = `${p.detalle.titulo} · Cargo Crew`;
    verFoto(0); verPrecio(); refrescarTarjetas();
    return true;
  },
  ocultar() { raiz.hidden = true; raiz.innerHTML = ''; actual = null; document.title = TITULO; },
};
