/* Juego "Estaciona y gana": reglas y controles. Es de destreza: la fuerza decide dónde se detiene, no hay azar.
   No dibuja nada: le habla a una pista (2D o 3D) con el mismo contrato, y entrega el resultado a pedido. */
import {DESCUENTOS, VIGENCIA_DIAS} from './config.js';
import {pedido} from './pedido.js';
import {crearPista2d} from './pista2d.js';
import {$, animar, diaYMes, equipoLiviano, frenar, lineal, sinMovimiento} from './util.js';

/* Posiciones del frente del camión, de 0 (izquierda) a 1 (derecha) */
const INICIO = 0.66,
  RETROCESO = 0.09,
  CHOQUE = 0.12;
/* De la más cercana a la más lejana. `tinta` es el color del número sobre `fondo`. */
const ZONAS = [
  {desde: 0.44, hasta: 0.62, fondo: '#ffffff', tinta: '#101e38'},
  {desde: 0.29, hasta: 0.44, fondo: '#8be4ee', tinta: '#101e38'},
  {desde: 0.18, hasta: 0.29, fondo: '#d3262b', tinta: '#ffffff'},
].map((zona, i) => ({...zona, descuento: DESCUENTOS[i]}));
const medidas = {zonas: ZONAS, inicio: INICIO, choque: CHOQUE};

/* Regla del juego: de la fuerza (0 a 1) al lugar donde se detiene */
const dondePara = fuerza => 0.615 - 0.5 * fuerza ** 1.3;
const zonaDe = f => ZONAS.find(z => f >= z.desde && f < z.hasta) ?? ZONAS[0];

export const iniciarJuego = () => {
  const caja = $('track');
  let pista = crearPista2d(caja, medidas),
    color = 'azul',
    momento = 'reposo';
  let frente = INICIO,
    desde = null,
    reloj = 0,
    ocupado = false;

  const mover = f => {
    frente = f;
    pista.colocar(f, momento);
  };
  const tensar = k => {
    mover(INICIO + RETROCESO * k);
    $('gbar').style.width = k * 100 + '%';
  };
  const fuerza = () => (frente - INICIO) / RETROCESO;
  const viajar = (hasta, ms, curva) => animar(frente, hasta, sinMovimiento.matches ? 1 : ms, curva, mover);

  const lanzar = async () => {
    const k = fuerza();
    if (k < 0.12) {
      tensar(0);
      $('gmsg').textContent = 'Un poco más atrás para que tome impulso.';
      return;
    }
    ocupado = true;
    momento = 'viaje';
    $('gbar').style.width = 0;
    const meta = dondePara(k),
      ms = 1200 + 1100 * k;
    if (meta < ZONAS.at(-1).desde) {
      await viajar(CHOQUE, ms * 0.7, lineal);
      pista.chocar();
      await viajar((ZONAS[0].desde + ZONAS[0].hasta) / 2, 1200, frenar);
    } else await viajar(meta, ms, frenar);
    momento = 'final';
    mover(frente);
    ocupado = false;
    pista.celebrar();
    const d = zonaDe(frente).descuento;
    /* Hay una sola oportunidad; después se juega por diversión */
    if (pedido.yaJugo) {
      const {premio} = pedido;
      $('gmsg').textContent =
        `Esta vez caíste en ${d} %, solo por diversión. ${premio ? `Tu descuento es el de la primera vez: ${premio.d} %.` : 'Tu descuento ya venció.'}`;
    } else pedido.ganarDescuento(d);
  };
  const alInicio = () => {
    if (momento === 'reposo') return;
    momento = 'reposo';
    mover(INICIO);
  };

  $('gbtn').onclick = () => {
    if (ocupado) return;
    if (reloj) {
      cancelAnimationFrame(reloj);
      reloj = 0;
      $('gbtn').textContent = 'Dar cuerda';
      lanzar();
      return;
    }
    alInicio();
    $('gbtn').textContent = '¡Soltar!';
    const t0 = performance.now(),
      vaiven = t => {
        tensar((1 - Math.cos((t - t0) / 700)) / 2);
        reloj = requestAnimationFrame(vaiven);
      };
    reloj = requestAnimationFrame(vaiven);
  };
  const recorrido = () => Math.max(90, caja.clientWidth * RETROCESO * 1.5);
  caja.onpointerdown = e => {
    if (!ocupado && !reloj) {
      alInicio();
      desde = e.clientX;
      caja.setPointerCapture(e.pointerId);
    }
  };
  caja.onpointermove = e => {
    if (desde !== null) tensar(Math.max(0, Math.min(1, (e.clientX - desde) / recorrido())));
  };
  caja.onpointerup = () => {
    if (desde !== null) {
      desde = null;
      lanzar();
    }
  };
  caja.onpointercancel = () => {
    if (desde !== null) {
      desde = null;
      tensar(0);
    }
  };

  mover(INICIO);
  pedido.alCambiar(({premio}) => {
    $('gwin').hidden = !premio;
    $('gexp').textContent = premio
      ? `Tu descuento vence el ${diaYMes(premio.until)}.`
      : pedido.yaJugo
        ? 'Ya usaste tu oportunidad.'
        : `Vence a los ${VIGENCIA_DIAS} días de ganarlo.`;
    if (premio) {
      $('gpct').textContent = `Ganaste ${premio.d} %`;
      $('gmsg').textContent = 'Tu descuento ya está en el pedido. Puedes seguir jugando, pero solo por diversión.';
    } else if (pedido.yaJugo) $('gmsg').textContent = 'Tu descuento venció. Puedes seguir jugando por diversión.';
  });

  /* El juego arranca en 2D y sube a 3D cuando la página ya cargó y la sección está cerca.
     Se queda en 2D con ahorro de datos o poca memoria, y vuelve a 2D si algo falla. */
  const usar = nueva => {
    const vieja = pista;
    pista = nueva;
    pista.color(color);
    mover(frente);
    return vieja;
  };
  const volverA2d = () => {
    caja.classList.remove('con3d');
    usar(crearPista2d(caja, medidas)).destruir();
  };
  const subirA3d = async () => {
    try {
      const {crearPista3d} = await import('./pista3d.js');
      const nueva = await crearPista3d(caja, medidas, volverA2d);
      while (ocupado || reloj || desde !== null)
        await new Promise(r => setTimeout(r, 200)); /* nunca a mitad de una jugada */
      const vieja = usar(nueva);
      caja.classList.add('con3d');
      setTimeout(() => vieja.destruir(), 500);
    } catch (e) {
      console.info('Pista en 2D:', e.message);
    }
  };
  const vigilar = () => {
    const cerca = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          cerca.disconnect();
          subirA3d();
        }
      },
      {rootMargin: '200px'},
    );
    cerca.observe(caja);
  };
  if (!equipoLiviano())
    document.readyState === 'complete' ? vigilar() : addEventListener('load', vigilar, {once: true});

  return {
    color(c) {
      color = c;
      pista.color(c);
    },
  };
};
