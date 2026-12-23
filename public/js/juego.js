/* Juego "Estaciona y gana". Es de destreza: la fuerza decide dónde se detiene el camión, no hay azar.
   Entrega el resultado a pedido.ganarDescuento(); no sabe nada más de la tienda. */
import {DESCUENTOS, VIGENCIA_DIAS} from './config.js';
import {pedido} from './pedido.js';
import {$, animar, frenar, lineal, sinMovimiento} from './util.js';

/* Posiciones del frente del camión, como fracción del ancho de la pista, contadas desde la torre (derecha) */
const INICIO = .66, RETROCESO = .09, TORRE = .1;
const ZONAS = [[.44, .62], [.29, .44], [.18, .29]], FONDO = ['#fff', '#8be4ee', '#d3262b'], TINTA = ['#101e38', '#101e38', '#fff'];
const movil = innerWidth < 760, W = movil ? 560 : 1300, LARGO = W * (movil ? .3 : .24);
/* La carretera baja hacia la derecha: suelo(x) es su borde de arriba, VIA su ancho y LLANTA dónde apoya el camión */
const PENDIENTE = .11, VIA = movil ? 76 : 108, LLANTA = movil ? 34 : 46, suelo = x => 192 + PENDIENTE * x, H = Math.round(suelo(W) + VIA);
/* La foto mide 1480 × 800; el camión ocupa 1400 y apoya en (640, 608) */
const FOTO = LARGO / 1400, APOYO = 640 * FOTO - LARGO;

/* Regla del juego: de la fuerza (0 a 1) al lugar donde se detiene */
const dondePara = fuerza => .615 - .5 * fuerza ** 1.3;
const zonaDe = f => Math.max(0, ZONAS.findIndex(([a, b]) => f >= a && f < b));

const dibujo = () => {
  const señal = ([a, b], i) => {
    const x = (1 - b) * W + 3, w = (b - a) * W - 6, m = x + w / 2, s = movil ? 68 : 112, y = suelo(m), baja = PENDIENTE * w;
    return `<path d="M${x} ${suelo(x)}l${w} ${baja}v${VIA - 8}l${-w} ${-baja}z" fill="${FONDO[i]}"/><path d="M${m} ${y - 130}V${y}" stroke="var(--ink)" stroke-width="5"/><rect x="${m - s / 2}" y="${y - 178}" width="${s}" height="54" rx="14" fill="${FONDO[i]}" stroke="#101e38" stroke-width="3"/><text x="${m}" y="${y - (movil ? 142 : 139)}" fill="${TINTA[i]}" style="font-size:${movil ? 25 : 34}px">${DESCUENTOS[i]}${movil ? '' : ' '}%</text>`;
  };
  const t = TORRE * W + 22, x = W - t, y = suelo(W) - 118, raya = n => `M${x} ${y + 42 + 68 * n}h${t}v34h${-t}z`;
  return `<path d="M0 ${suelo(0)}L${W} ${suelo(W)}V${H}H0z" fill="var(--road)"/>${ZONAS.map(señal).join('')}
    <path d="M0 ${suelo(0) + VIA - 14}L${.37 * W} ${suelo(.37 * W) + VIA - 14}" stroke="var(--dash)" stroke-width="5" stroke-dasharray="34 24"/>
    <g id="gtruck"><ellipse cx="${-LARGO * .48}" cy="${PENDIENTE * -LARGO * .48 - LARGO * .02}" rx="${LARGO * .47}" ry="${LARGO * .035}" fill="#000" opacity=".4" transform="rotate(6.3 ${-LARGO * .48} ${PENDIENTE * -LARGO * .48})"/><image id="gimg" href="img/camion-azul.webp" x="${-LARGO}" y="${PENDIENTE * APOYO - 608 * FOTO}" width="${1480 * FOTO}" height="${800 * FOTO}" transform="rotate(-6.1 ${APOYO} ${PENDIENTE * APOYO})"/></g>
    <path d="M${x} ${H}V${y + 22}q0-22 22-22h${t - 44}q22 0 22 22V${H}z" fill="#d3262b"/><path d="${[0, 1, 2].map(raya).join('')}" fill="#fff"/><g id="conf"></g>`;
};
const confeti = f => {
  if (sinMovimiento.matches) return;
  $('conf').innerHTML = Array.from({length: 40}, (_, i) => `<rect width="9" height="14" rx="2" fill="${['#d3262b', '#0b6fd6', '#fff', '#101e38'][i % 4]}"/>`).join('');
  const x = (1 - f) * W - LARGO * .3, y = suelo(x) - 60;
  for (const e of $('conf').children) {
    const dx = (Math.random() - .5) * W * .5, sube = 90 + Math.random() * 90;
    e.animate([{transform: `translate(${x}px,${y}px)`, opacity: 1}, {transform: `translate(${x + dx * .7}px,${y - sube}px) rotate(200deg)`, opacity: 1, offset: .35}, {transform: `translate(${x + dx}px,${H}px) rotate(560deg)`, opacity: 0}], {duration: 1500 + Math.random() * 700, easing: 'ease-out', fill: 'both'});
  }
};

export const iniciarJuego = () => {
  const pista = $('track'); pista.setAttribute('viewBox', `0 0 ${W} ${H}`); pista.innerHTML = dibujo();
  let frente = INICIO, desde = null, reloj = 0, ocupado = false, ganado = false;

  const mover = f => { frente = f; $('gtruck').setAttribute('transform', `translate(${(1 - f) * W} ${suelo((1 - f) * W) + LLANTA})`); };
  const tensar = k => { mover(INICIO + RETROCESO * k); $('gbar').style.width = k * 100 + '%'; };
  const fuerza = () => (frente - INICIO) / RETROCESO;
  const viajar = (hasta, ms, curva) => animar(frente, hasta, sinMovimiento.matches ? 1 : ms, curva, mover);

  const lanzar = async () => {
    const k = fuerza();
    if (k < .12) { tensar(0); $('gmsg').textContent = 'Un poco más atrás para que tome impulso.'; return; }
    ocupado = true; $('gbar').style.width = 0;
    const meta = dondePara(k), ms = 900 + 900 * k;
    if (meta < ZONAS.at(-1)[0]) { await viajar(TORRE + 22 / W, ms * .7, lineal); await viajar((ZONAS[0][0] + ZONAS[0][1]) / 2, 900, frenar); }
    else await viajar(meta, ms, frenar);
    ocupado = false; confeti(frente); pedido.ganarDescuento(DESCUENTOS[zonaDe(frente)]);
  };
  const puede = () => !ocupado && !ganado;

  $('gbtn').onclick = () => {
    if (!puede()) return;
    if (reloj) { cancelAnimationFrame(reloj); reloj = 0; $('gbtn').textContent = 'Dar cuerda'; lanzar(); return; }
    $('gbtn').textContent = '¡Soltar!';
    const t0 = performance.now(), vaiven = t => { tensar((1 - Math.cos((t - t0) / 700)) / 2); reloj = requestAnimationFrame(vaiven); };
    reloj = requestAnimationFrame(vaiven);
  };
  pista.onpointerdown = e => { if (puede() && !reloj) { desde = e.clientX; pista.setPointerCapture(e.pointerId); } };
  pista.onpointermove = e => { if (desde !== null) tensar(Math.max(0, Math.min(1, (desde - e.clientX) / pista.getScreenCTM().a / (RETROCESO * W * 1.5)))); };
  pista.onpointerup = () => { if (desde !== null) { desde = null; lanzar(); } };
  pista.onpointercancel = () => { if (desde !== null) { desde = null; tensar(0); } };

  mover(INICIO);
  pedido.alCambiar(({premio}) => {
    ganado = !!premio; $('gctl').hidden = ganado; $('gwin').hidden = !ganado;
    $('gexp').textContent = premio ? `Tu descuento vence el ${new Date(premio.until).toLocaleDateString('es-CO', {day: 'numeric', month: 'long'})}.` : `Vence a los ${VIGENCIA_DIAS} días de ganarlo.`;
    if (premio) { $('gpct').textContent = `Ganaste ${premio.d} %`; $('gmsg').textContent = 'Tu descuento ya está en el pedido y va en el mensaje de WhatsApp.'; pista.style.cursor = 'default'; }
  });
  return {color: c => $('gimg').setAttribute('href', `img/camion-${c}.webp`)};
};
