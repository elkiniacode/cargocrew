/* Pista en 3D: carretera, zonas, torre, cámara y efectos. Cumple el mismo contrato que pista2d.js:
   {elemento, colocar(f), color(c), chocar(), celebrar(), destruir()}. `f` es la posición del frente, de 0 a 1.
   Dibuja solo cuando algo se mueve, para no gastar batería. */
import {abrirEstudio} from './estudio3d.js';
import {crearCamion} from './camion3d.js';
import {crearParticulas} from './particulas.js';
import {sinMovimiento} from './util.js';

const LARGO = 137; /* cm de pista: el camión de 33 ocupa el 24 % */
const X = f => (f - 0.5) * LARGO;

export const crearPista3d = async (caja, {zonas, inicio, choque}, alFallar) => {
  const {T, render, lona, escena, suelo, ajustarReflejos, cerrar} = await abrirEstudio(caja, {
    clase: 'pista3d',
    rotulo: 'Camión de juguete en 3D sobre una carretera con tres zonas de descuento',
    alPerder: alFallar,
  });
  const camara = new T.PerspectiveCamera(26, 2, 1, 900);
  const mat = (color, roughness = 0.7, mas) => new T.MeshStandardMaterial({color, roughness, ...mas});
  const poner = (geo, m, x, y, z, sombra = true) => {
    const o = new T.Mesh(geo, m);
    o.position.set(x, y, z);
    o.castShadow = sombra;
    o.receiveShadow = true;
    escena.add(o);
    return o;
  };

  /* Carretera y zonas */
  const via = mat('#101e38', 0.85);
  poner(new T.BoxGeometry(700, 0.5, 17), via, 0, -0.26, 0, false);
  const borde = mat('#ffffff', 0.6);
  [1, -1].forEach(l => poner(new T.BoxGeometry(700, 0.9, 0.9), borde, 0, 0.1, l * 8.9, false));
  const pintado = (w, d, color, x, z, y = 0.02) => {
    const o = poner(
      new T.PlaneGeometry(w, d),
      mat(color, 0.75, {polygonOffset: true, polygonOffsetFactor: -1}),
      x,
      y,
      z,
      false,
    );
    o.rotation.x = -Math.PI / 2;
    return o;
  };
  for (let x = X(0.64); x < 260; x += 9) pintado(5, 0.55, '#ffffff', x + 2.5, 5.6);
  const letrero = ({fondo, tinta, descuento}, w = 512, h = 288) => {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const k = c.getContext('2d');
    k.fillStyle = fondo;
    k.fillRect(0, 0, w, h);
    k.font = '900 170px Archivo, sans-serif';
    k.fontStretch = 'expanded';
    k.textAlign = 'center';
    k.textBaseline = 'middle';
    k.fillStyle = tinta;
    k.fillText(`${descuento}%`, w / 2, h / 2 + 10);
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  };
  const marco = mat('#101e38', 0.5),
    conoM = mat('#ff6a1f', 0.55),
    aro = mat('#ffffff', 0.5);
  const cono = (x, z) => {
    const g = new T.Group();
    [
      [new T.BoxGeometry(1.7, 0.25, 1.7), conoM, 0.13],
      [new T.ConeGeometry(0.7, 2.5, 24), conoM, 1.45],
      [new T.CylinderGeometry(0.33, 0.47, 0.5, 24), aro, 1.45],
    ].forEach(([geo, m, y]) => {
      const o = new T.Mesh(geo, m);
      o.position.y = y;
      o.castShadow = true;
      g.add(o);
    });
    g.position.set(x, 0.02, z);
    escena.add(g);
    return g;
  };
  zonas.forEach((zona, i) => {
    const {desde: a, hasta: b} = zona,
      w = (b - a) * LARGO,
      x = X((a + b) / 2);
    pintado(w - 0.9, 15, zona.fondo, x, 0);
    cono(X(b), -7.2);
    if (i === zonas.length - 1) cono(X(a), -7.2);
    const g = new T.Group();
    g.position.set(x, 0, -11.6);
    escena.add(g);
    const p = (geo, m, y, z = 0) => {
      const o = new T.Mesh(geo, m);
      o.position.set(0, y, z);
      o.castShadow = true;
      g.add(o);
      return o;
    };
    p(new T.CylinderGeometry(0.42, 0.42, 13, 16), aro, 6.5);
    p(new T.CylinderGeometry(1.5, 1.7, 0.5, 24), marco, 0.25);
    p(new T.BoxGeometry(12.4, 7.4, 0.9), marco, 16);
    p(new T.PlaneGeometry(11.5, 6.5), new T.MeshBasicMaterial({map: letrero(zona)}), 16, 0.47);
  });

  /* Torre contra la que rebota */
  const torre = new T.Group();
  torre.position.set(X(choque) - 5.6, 0, 0);
  escena.add(torre);
  const rojo = mat('#d3262b', 0.45),
    blanco = mat('#ffffff', 0.45);
  for (let i = 0; i < 4; i++) {
    const o = new T.Mesh(new T.CylinderGeometry(4.6 - i * 0.18, 4.78 - i * 0.18, 3.2, 40), i % 2 ? blanco : rojo);
    o.position.y = 1.6 + i * 3.2;
    o.castShadow = o.receiveShadow = true;
    torre.add(o);
  }
  const cupula = new T.Mesh(new T.SphereGeometry(4.06, 32, 16, 0, 7, 0, Math.PI / 2), rojo);
  cupula.position.y = 12.8;
  cupula.castShadow = true;
  torre.add(cupula);
  const tope = new T.Mesh(new T.TorusGeometry(4.95, 0.85, 14, 40).rotateX(Math.PI / 2), mat('#15171a', 0.9));
  tope.position.y = 1.9;
  tope.castShadow = true;
  torre.add(tope);

  const camion = crearCamion(T);
  escena.add(camion.grupo);
  /* Luz de los faros sobre la vía */
  const brillo = document.createElement('canvas');
  brillo.width = 128;
  brillo.height = 64;
  {
    const k = brillo.getContext('2d'),
      g = k.createRadialGradient(118, 32, 2, 92, 32, 88);
    g.addColorStop(0, 'rgba(255,238,180,1)');
    g.addColorStop(1, 'rgba(255,238,180,0)');
    k.fillStyle = g;
    k.fillRect(0, 0, 128, 64);
  }
  const haz = new T.Mesh(
    new T.PlaneGeometry(20, 10).rotateX(-Math.PI / 2),
    new T.MeshBasicMaterial({
      map: new T.CanvasTexture(brillo),
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  );
  haz.position.set(-10.2, 0.06, 0);
  camion.grupo.add(haz);

  ajustarReflejos();

  const particulas = crearParticulas(T, escena, !sinMovimiento.matches);

  /* Estado: resortes para la suspensión, la cámara y el quiebre del remolque */
  let x = X(inicio),
    previo = x,
    vel = 0,
    luz = 0,
    plano = 'reposo',
    marcha = 0,
    antes = 0,
    quieto = 0,
    viva = true,
    sacudida = 0;
  const resorte = (k, c) => ({
    v: 0,
    x: 0,
    paso(meta, dt) {
      this.v += ((meta - this.x) * k - this.v * c) * dt;
      this.x += this.v * dt;
      return this.x;
    },
  });
  const cabeceo = resorte(190, 11),
    quiebre = resorte(70, 5.5),
    giro = resorte(90, 8);
  const ojo = new T.Vector3(),
    mira = new T.Vector3(),
    metaOjo = new T.Vector3(),
    metaMira = new T.Vector3();

  const temblor = () => (Math.random() * 2 - 1) * sacudida;

  const encuadre = () => {
    const a = camara.aspect,
      angosto = a < 1.7;
    if (plano === 'reposo') {
      if (angosto) {
        metaMira.set(X(0.585), 8, 0);
        metaOjo.set(X(1.02), 42, 98);
      } else {
        const d = Math.max(84, 278 / a);
        metaMira.set(X(0.5), 8.8, 0);
        metaOjo.set(X(0.45), d * 0.3, d);
      }
    } else {
      const cerca = plano === 'final' ? 1 : 1.35,
        d = (angosto ? 70 : 50) * cerca;
      metaMira.set(x + (plano === 'final' ? 11 : 6), angosto ? 8.5 : 8, -2);
      metaOjo.set(x + (plano === 'final' ? -17 : -6) * (angosto ? 0.8 : 1), d * 0.3, d);
    }
  };
  const cuadro = ahora => {
    marcha = 0;
    if (!viva) return;
    const dt = Math.min(0.034, (ahora - antes) / 1000 || 0.016);
    antes = ahora;
    const v = (x - previo) / dt,
      acel = Math.max(-900, Math.min(900, (v - vel) / dt));
    vel += (v - vel) * 0.45;
    camion.rodar(x - previo);
    previo = x;
    camion.grupo.position.x = x;
    camion.actitud({
      cabeceo: cabeceo.paso(Math.max(-0.05, Math.min(0.05, acel * 0.00016)), dt),
      quiebre: quiebre.paso(0, dt),
      giro: giro.paso(0, dt),
    });
    luz += ((plano === 'reposo' ? 0 : 1) - luz) * Math.min(1, dt * 6);
    camion.luces(luz);
    haz.material.opacity = luz * 0.5;
    if (vel < -25) particulas.estela(x);
    const vivos = particulas.avanzar(dt);
    encuadre();
    const s = sinMovimiento.matches ? 1 : 1 - Math.exp(-dt * (plano === 'viaje' ? 3.4 : 2.6));
    ojo.lerp(metaOjo, s);
    mira.lerp(metaMira, s);
    sacudida *= Math.exp(-dt * 7);
    camara.position.copy(ojo);
    if (sacudida > 0.02) {
      camara.position.x += temblor();
      camara.position.y += temblor();
    }
    camara.lookAt(mira);
    render.render(escena, camara);
    const calma =
      Math.abs(v) < 0.01 &&
      !vivos &&
      Math.abs(cabeceo.v) + Math.abs(quiebre.v) + Math.abs(giro.v) < 0.002 &&
      ojo.distanceTo(metaOjo) < 0.05;
    quieto = calma ? quieto + 1 : 0;
    if (quieto < 4) seguir();
  };
  const seguir = () => {
    if (!marcha && viva && lona.clientWidth) {
      marcha = requestAnimationFrame(cuadro);
    }
  };
  const despertar = () => {
    if (!marcha) antes = performance.now() - 16;
    quieto = 0;
    seguir();
  };

  const medir = () => {
    const w = caja.clientWidth,
      h = caja.clientHeight;
    if (!w || !h) return;
    render.setPixelRatio(Math.min(devicePixelRatio, 2));
    render.setSize(w, h, false);
    camara.aspect = w / h;
    camara.updateProjectionMatrix();
    encuadre();
    if (plano === 'reposo') {
      ojo.copy(metaOjo);
      mira.copy(metaMira);
    }
    despertar();
  };
  const tamano = new ResizeObserver(medir);
  tamano.observe(caja);
  const tema = () => {
    via.color.set(document.documentElement.dataset.mode === 'dark' ? '#26396a' : '#101e38');
    suelo.material.opacity = document.documentElement.dataset.mode === 'dark' ? 0.34 : 0.16;
    despertar();
  };
  const modo = new MutationObserver(tema);
  modo.observe(document.documentElement, {attributes: true, attributeFilter: ['data-mode']});
  tema();
  medir();

  return {
    elemento: lona,
    colocar(f, momento = 'reposo') {
      x = X(f);
      if (momento !== plano) {
        if (momento === 'viaje' && !sinMovimiento.matches) quiebre.v = 0.5;
        plano = momento;
      }
      despertar();
    },
    color(c) {
      camion.pintar(c);
      despertar();
    },
    chocar() {
      if (sinMovimiento.matches) return;
      sacudida = 1.6;
      cabeceo.v = -2.2;
      quiebre.v = 2.6;
      giro.v = 0.5;
      particulas.golpe(x);
      despertar();
    },
    celebrar() {
      particulas.confeti(x);
      despertar();
    },
    destruir() {
      viva = false;
      tamano.disconnect();
      modo.disconnect();
      cerrar();
    },
  };
};
