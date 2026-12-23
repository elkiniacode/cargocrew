/* Pista en 2D: aparece de inmediato y queda como respaldo si el dispositivo no tiene 3D.
   Contrato (igual al de pista3d.js): {elemento, colocar(f, momento), color(c), chocar(), celebrar(), destruir()} */
import {foto, sinMovimiento} from './util.js';

export const crearPista2d = (caja, {zonas, inicio, choque}) => {
  const movil = innerWidth < 760,
    W = movil ? 560 : 1300,
    H = movil ? 250 : 300,
    PISO = 218,
    LARGO = W * (movil ? 0.3 : 0.24);
  const senal = ({desde: a, hasta: b, fondo, tinta, descuento}) => {
    const x = a * W,
      w = (b - a) * W,
      m = x + w / 2,
      s = movil ? 68 : 112;
    return `<path d="M${x + 3} ${PISO - 26}h${w - 6}v${H - PISO + 26}h${6 - w}z" fill="${fondo}"/><path d="M${m} 60V${PISO - 26}" stroke="var(--ink)" stroke-width="5"/><rect x="${m - s / 2}" y="14" width="${s}" height="54" rx="14" fill="${fondo}" stroke="#101e38" stroke-width="3"/><text x="${m}" y="${movil ? 50 : 53}" fill="${tinta}" style="font-size:${movil ? 25 : 34}px">${descuento}%</text>`;
  };
  const t = choque * W,
    svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.setAttribute('preserveAspectRatio', 'xMidYMax meet');
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', 'Carretera con tres zonas de descuento');
  svg.classList.add('pista2d');
  svg.innerHTML = `<path d="M0 ${PISO - 26}H${W}V${H}H0z" fill="var(--road)"/>${zonas.map(senal).join('')}
    <path d="M${0.62 * W + 10} ${H - 16}H${W}" stroke="var(--dash)" stroke-width="5" stroke-dasharray="34 24"/>
    <g class="cam"><ellipse cx="${LARGO / 2}" cy="${PISO + 1}" rx="${LARGO * 0.49}" ry="6" fill="#000" opacity=".4"/><image href="${foto('camion-azul')}" x="0" y="${PISO - LARGO * 0.27}" width="${LARGO}" height="${LARGO * 0.27}"/></g>
    <path d="M0 ${H}V96q0-22 22-22h${t - 44}q22 0 22 22V${H}z" fill="#d3262b"/><path d="M0 116h${t}v34H0zM0 184h${t}v34H0zM0 252h${t}v34H0z" fill="#fff"/><g class="conf"></g>`;
  caja.append(svg);
  const cam = svg.querySelector('.cam'),
    conf = svg.querySelector('.conf');
  let frente = inicio;
  return {
    elemento: svg,
    colocar(f) {
      frente = f;
      cam.setAttribute('transform', `translate(${f * W} 0)`);
    },
    color(c) {
      cam.querySelector('image').setAttribute('href', foto(`camion-${c}`));
    },
    chocar() {},
    celebrar() {
      if (sinMovimiento.matches) return;
      conf.innerHTML = Array.from(
        {length: 40},
        (_, i) => `<rect width="9" height="14" rx="2" fill="${['#d3262b', '#0b6fd6', '#fff', '#101e38'][i % 4]}"/>`,
      ).join('');
      const x = frente * W + LARGO * 0.3;
      for (const e of conf.children) {
        const dx = (Math.random() - 0.5) * W * 0.5,
          sube = 90 + Math.random() * 90;
        e.animate(
          [
            {transform: `translate(${x}px,150px)`, opacity: 1},
            {transform: `translate(${x + dx * 0.7}px,${150 - sube}px) rotate(200deg)`, opacity: 1, offset: 0.35},
            {transform: `translate(${x + dx}px,${H}px) rotate(560deg)`, opacity: 0},
          ],
          {duration: 1500 + Math.random() * 700, easing: 'ease-out', fill: 'both'},
        );
      }
    },
    destruir() {
      svg.remove();
    },
  };
};
