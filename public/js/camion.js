/* Camión de la portada: se arrastra cuesta arriba (a la izquierda), y al soltarlo baja y vuelve. */
import {$, animar, frenar, acelerar, sinMovimiento} from './util.js';

/* Centro de cada rueda en la foto (1480 × 800). La primera y la última coinciden en todos los colores. */
const RUEDAS = {
  azul: [[170, 450], [260.5, 469.9], [354, 489.5], [797.6, 591.8], [1107.6, 656.3]],
  rojo: [[170, 450], [263.6, 473.2], [362, 496.3], [839.4, 606.2], [1107.6, 656.3]],
  gris: [[170, 450], [273.6, 472.4], [374.8, 495], [807.1, 598.1], [1107.6, 656.3]],
  amarillo: [[170, 450], [259.8, 470.7], [354.4, 488.5], [831.1, 599.7], [1107.6, 656.3]],
};
const FOTO = {x: 90, y: 130}, PENDIENTE = .22, MAXIMO = 170, RADIO = 58;
/* El rin se ve de lado: es un círculo aplastado e inclinado, y gira dentro de esa forma */
const ANCHO = .74, INCLINA = -20;

export const iniciarCamion = () => {
  const zona = $('stage'), camion = $('truck');
  let x = 0, desde = null, ocupado = false, ruedas = [];

  /* v = cuánto se echó atrás; negativo = ya pasó de largo */
  const mover = v => {
    x = v; camion.setAttribute('transform', `translate(${-v} ${-v * PENDIENTE})`);
    for (const [g, cx, cy] of ruedas) g.setAttribute('transform', `translate(${cx} ${cy}) rotate(${INCLINA}) scale(${ANCHO} 1) rotate(${-v / RADIO * 57.3}) scale(${1 / ANCHO} 1) rotate(${-INCLINA}) translate(${-cx} ${-cy})`);
  };
  const color = c => {
    const foto = `img/camion-${c}.webp`, centros = RUEDAS[c].map(([a, b]) => [a + FOTO.x, b + FOTO.y]);
    $('timg').setAttribute('href', foto);
    $('wheels').innerHTML = centros.map(([a, b], i) => `<clipPath id="h${i}"><ellipse cx="${a}" cy="${b}" rx="${31 * ANCHO}" ry="31" transform="rotate(${INCLINA} ${a} ${b})"/></clipPath><g class="hub"><image href="${foto}" x="${FOTO.x}" y="${FOTO.y}" width="1480" height="800" clip-path="url(#h${i})"/></g>`).join('');
    ruedas = [...$('wheels').querySelectorAll('.hub')].map((g, i) => [g, ...centros[i]]);
    mover(x);
  };
  const soltar = async () => {
    if (x < 30 || sinMovimiento.matches) { ocupado = false; return mover(0); }
    ocupado = true;
    await animar(x, -1750, 1250 - x * 2, acelerar, mover);
    await animar(1750, 0, 1300, frenar, mover);
    ocupado = false;
  };
  $('go').onclick = async () => { if (ocupado || sinMovimiento.matches) return; ocupado = true; await animar(0, MAXIMO, 550, frenar, mover); soltar(); };
  zona.onpointerdown = e => { if (ocupado || e.target.closest('button')) return; desde = e.clientX; zona.setPointerCapture(e.pointerId); };
  zona.onpointermove = e => { if (desde !== null) mover(Math.max(0, Math.min(MAXIMO, (desde - e.clientX) / zona.querySelector('svg').getScreenCTM().a))); };
  zona.onpointerup = zona.onpointercancel = () => { if (desde !== null) { desde = null; soltar(); } };

  color('azul');
  return {color};
};
