/* Lo que va debajo de la compra en la página de producto. Cada sección aparece solo si el catálogo trae sus datos:
   iconos [{icono, titulo, texto}], visor {color, portada, titulo, texto}, video {archivo, portada, titulo, texto}, destacados {titulo, lista, tarjetas, nota}
   escena {img, titulo, texto, cifras}, paquetes {titulo, texto, lista: [cantidades]} y antes {titulo, lista}: lo que el cliente debe saber antes de comprar. */
import {pedido} from './pedido.js';
import {equipoLiviano, foto, sinMovimiento} from './util.js';

const TRAZOS = {
  cable: '<path d="M9 3v5M15 3v5M6 8h12v3a6 6 0 0 1-12 0zM12 17v4"/>',
  video: '<rect x="3" y="6" width="12" height="12" rx="2"/><path d="m15 11 6-3.5v9L15 13"/>',
  reversa: '<path d="M9 6 4 11l5 5M4 11h11a5 5 0 0 1 0 10h-3"/>',
  enganche: '<path d="M3 7h9v9H3zM16 10h3l2 3v3h-5zM6 19h.01M18 19h.01"/>',
  pila: '<path d="M4 8h13v8H4zM20 11v2M3 21 21 3"/>',
  rayo: '<path d="M13 3 5 14h6l-1 7 8-11h-6z"/>',
  sol: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4"/>',
  voz: '<path d="M4 10v4M8 7v10M12 4v16M16 7v10M20 10v4"/>',
};
const icono = nombre =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${TRAZOS[nombre]}</svg>`;
const datos = x => `<div><h3>${x.titulo}</h3><p>${x.texto}</p></div>`;
const parte = (clase, dentro) => `<section class="mas ${clase}">${dentro}</section>`;

const iconos = lista =>
  parte('iconos', lista.map(x => `<article><i>${icono(x.icono)}</i>${datos(x)}</article>`).join(''));

const video = v =>
  parte(
    'filme',
    `<video src="video/${v.archivo}.mp4" poster="${foto(v.portada)}" muted loop playsinline controls preload="none" aria-label="${v.alt}"></video>
    <div><h2>${v.titulo}</h2><p>${v.texto}</p></div>`,
  );

/* Una foto grande con su texto y, si hay, unas cifras */
const escena = e =>
  parte(
    'filme',
    `<img src="${foto(e.img)}" alt="${e.alt}" loading="lazy"><div><h2>${e.titulo}</h2><p>${e.texto}</p>
    ${e.cifras ? `<ul class="cifras">${e.cifras.map(([n, que]) => `<li><b>${n}</b>${que}</li>`).join('')}</ul>` : ''}</div>`,
  );

const visor = v =>
  parte(
    'filme',
    `<div class="visor" id="visor" data-color="${v.color}"><img src="${foto(v.portada)}" alt=""></div>
    <div><h2>${v.titulo}</h2><p>${v.texto}</p><button class="b" type="button" id="separar" aria-pressed="false" hidden>Separar la cabina</button></div>`,
  );

const paquetes = p =>
  parte(
    'paquetes',
    `<div><h2>${p.titulo}</h2><p>${p.texto}</p></div><ul>${p.lista
      .map(n => `<li><a href="${pedido.enlacePregunta(`paquete de ${n} camiones`)}"><b>${n}</b>camiones</a></li>`)
      .join('')}</ul>`,
  );

/* `tarjetas`: fotos altas con el texto encima. Sin eso, la foto va arriba y el texto abajo */
const destacados = d =>
  parte(
    '',
    `<h2>${d.titulo}</h2><div class="${d.tarjetas ? 'altas' : 'trio'}">${d.lista
      .map(
        x =>
          `<article><div class="im"><img src="${foto(x.img)}" alt="${x.alt ?? ''}" loading="lazy"></div>${datos(x)}</article>`,
      )
      .join('')}</div>${d.nota ? `<p class="nota">${d.nota}</p>` : ''}`,
  );

const antes = a =>
  parte(
    'antes',
    `<h2>${a.titulo}</h2><ul>${a.lista.map(([t, texto]) => `<li><b>${t}</b>${texto}</li>`).join('')}</ul>`,
  );

const SECCIONES = {iconos, video, visor, escena, destacados, paquetes, antes};
export const secciones = detalle =>
  Object.entries(SECCIONES)
    .map(([nombre, pintar]) => (detalle[nombre] ? pintar(detalle[nombre]) : ''))
    .join('');

/* Avisa cada vez que `e` entra o sale de la pantalla. Devuelve cómo dejar de mirar */
const mirar = (e, alCambiar, opciones) => {
  const ojo = new IntersectionObserver(es => alCambiar(es.at(-1).isIntersecting), opciones);
  ojo.observe(e);
  return () => ojo.disconnect();
};

/* El video corre solo mientras se ve */
const animarVideo = v => mirar(v, seVe => (seVe ? v.play().catch(() => {}) : v.pause()), {threshold: 0.4});

/* El 3D llega cuando la sección está cerca. Si algo falla, queda la foto */
const animarVisor = caja => {
  const boton = caja.parentElement.querySelector('#separar');
  let visor3d = null,
    apagado = false;
  const apagar = () => {
    apagado = true;
    visor3d?.destruir();
    visor3d = null;
    caja.classList.remove('listo');
    boton.hidden = true;
  };
  const encender = async () => {
    try {
      const {crearVisor3d} = await import('./visor3d.js');
      if (apagado) return;
      const nuevo = await crearVisor3d(caja, caja.dataset.color, apagar);
      if (apagado) return nuevo.destruir(); /* se fue de la página mientras cargaba */
      visor3d = nuevo;
      caja.classList.add('listo');
      boton.hidden = false;
    } catch (e) {
      console.info('Visor sin 3D:', e.message);
    }
  };
  boton.onclick = () => {
    const separado = boton.getAttribute('aria-pressed') !== 'true';
    boton.setAttribute('aria-pressed', separado);
    boton.textContent = separado ? 'Enganchar la cabina' : 'Separar la cabina';
    visor3d.separar(separado);
  };
  const dejar = mirar(
    caja,
    cerca => {
      if (!cerca) return;
      dejar();
      encender();
    },
    {rootMargin: '300px'},
  );
  return () => {
    dejar();
    apagar();
  };
};

/* Pone en marcha lo que se mueve y devuelve cómo apagarlo */
export const animarSecciones = raiz => {
  if (equipoLiviano()) return () => {};
  const apagar = [
    ...(sinMovimiento.matches ? [] : [...raiz.querySelectorAll('video')].map(animarVideo)),
    ...[...raiz.querySelectorAll('.visor')].map(animarVisor),
  ];
  return () => apagar.forEach(f => f());
};
