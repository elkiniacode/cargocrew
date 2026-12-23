/* Visor del camión en 3D: se gira con el dedo, el mouse o las flechas y se le puede separar la cabina.
   Hacia afuera: {separar(si), destruir()}. Dibuja solo cuando algo se mueve. */
import {abrirEstudio} from './estudio3d.js';
import {crearCamion} from './camion3d.js';
import {sinMovimiento} from './util.js';

const MITAD = 16.5 /* centro del camión de 33 cm */,
  SEPARACION = 9,
  INICIO = 0.62;

export const crearVisor3d = async (caja, color, alPerder) => {
  const {T, render, lona, escena, ajustarReflejos, cerrar} = await abrirEstudio(caja, {
    clase: 'lona3d',
    rotulo: 'Camión de juguete en 3D. Usa las flechas izquierda y derecha para girarlo',
    alPerder,
  });
  const camara = new T.PerspectiveCamera(26, 2, 1, 900);
  const camion = crearCamion(T),
    mesa = new T.Group();
  camion.pintar(color);
  camion.grupo.position.x = -MITAD;
  mesa.add(camion.grupo);
  escena.add(mesa);
  ajustarReflejos();
  lona.tabIndex = 0;

  let meta = INICIO,
    angulo = sinMovimiento.matches ? INICIO : INICIO - 1.5,
    separa = 0,
    separaMeta = 0,
    cuadroPedido = 0,
    antes = 0,
    agarre = null;

  const cuadro = ahora => {
    const dt = Math.min(0.05, (ahora - antes) / 1000);
    antes = ahora;
    const k = sinMovimiento.matches ? 1 : 1 - Math.exp(-dt * 6);
    angulo += (meta - angulo) * k;
    separa += (separaMeta - separa) * k;
    mesa.rotation.y = angulo;
    camion.separar(separa);
    camion.grupo.position.x = -MITAD + separa / 2; /* el conjunto sigue centrado */
    const lejos = Math.max(54, (84 + separa * 2.2) / camara.aspect); /* se aleja para que quepa separado */
    camara.position.set(0, lejos * 0.3, lejos);
    camara.lookAt(0, 3.4, 0);
    render.render(escena, camara);
    const listo = Math.abs(meta - angulo) + Math.abs(separaMeta - separa) < 0.002;
    cuadroPedido = listo ? 0 : requestAnimationFrame(cuadro);
  };
  const mover = () => {
    if (cuadroPedido) return;
    antes = performance.now();
    cuadroPedido = requestAnimationFrame(cuadro);
  };

  const medir = new ResizeObserver(() => {
    const w = caja.clientWidth,
      h = caja.clientHeight;
    if (!w || !h) return;
    render.setPixelRatio(Math.min(devicePixelRatio, 2));
    render.setSize(w, h, false);
    camara.aspect = w / h;
    camara.updateProjectionMatrix();
    mover();
  });
  medir.observe(caja);

  lona.onpointerdown = e => {
    agarre = {x: e.clientX, desde: meta};
    lona.setPointerCapture(e.pointerId);
  };
  lona.onpointermove = e => {
    if (!agarre) return;
    meta = agarre.desde + (e.clientX - agarre.x) * 0.009;
    mover();
  };
  lona.onpointerup = lona.onpointercancel = () => (agarre = null);
  lona.onkeydown = e => {
    const d = {ArrowLeft: -0.35, ArrowRight: 0.35}[e.key];
    if (!d) return;
    e.preventDefault();
    meta += d;
    mover();
  };

  return {
    separar(si) {
      separaMeta = si ? SEPARACION : 0;
      mover();
    },
    destruir() {
      cancelAnimationFrame(cuadroPedido);
      medir.disconnect();
      cerrar();
    },
  };
};
