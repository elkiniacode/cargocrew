/* Modelo 3D del camión, a escala real en centímetros: 33 de largo, 5 de ancho, 8 de alto.
   El frente está en x = 0 y mira hacia -x. Hacia afuera entrega:
   grupo, separar(cm), rodar(distancia), pintar(color), actitud({cabeceo, giro, quiebre}) y luces(0 a 1). */

const DISENOS = {
  azul: {caja: '#0f6fe0', cabina: '#f6f8fa', tinta: '#ffffff', dibujo: 'fast'},
  rojo: {caja: '#d3161d', cabina: '#d3161d', tinta: '#f1f1f1', dibujo: 'everyone', antes: 'MORE'},
  negro: {caja: '#8d93a1', cabina: '#0d0e11', tinta: '#22252a', dibujo: 'everyone', globo: '#2f86d6'},
  amarillo: {caja: '#f9ac0c', cabina: '#f9ac0c', tinta: '#1d1d1d', dibujo: 'busy'},
};
const EJES = {frente: 3.6, motor: 10.4, remolque: [22, 24.7, 27.4]},
  RUEDA = 1.02,
  PERNO = 10.2;
const CAJA = {x: 6.7, largo: 26.3, y: 2.95, alto: 5, ancho: 4.8};

export const crearCamion = T => {
  const V = (x, y) => new T.Vector2(x, y);
  const mat = (color, roughness = 0.5, metalness = 0, mas) =>
    new T.MeshStandardMaterial({color, roughness, metalness, ...mas});
  const M = {
    caja: mat('#0f6fe0', 0.48),
    cabina: new T.MeshPhysicalMaterial({color: '#fff', roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.12}),
    negro: mat('#15171a', 0.55),
    goma: mat('#101113', 0.9),
    cromo: mat('#e9edf0', 0.16, 1),
    vidrio: mat('#0b1216', 0.06, 0.55),
    faro: new T.MeshStandardMaterial({
      color: '#dfe9ee',
      roughness: 0.1,
      metalness: 0.3,
      emissive: '#fff3cf',
      emissiveIntensity: 0,
    }),
  };
  const pieza = (padre, geo, m, x = 0, y = 0, z = 0) => {
    const o = new T.Mesh(geo, m);
    o.position.set(x, y, z);
    o.castShadow = o.receiveShadow = true;
    padre.add(o);
    return o;
  };
  const bloque = (padre, m, x0, x1, y0, y1, z0, z1) =>
    pieza(padre, new T.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), m, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  const perfil = (puntos, ancho, bisel = 0, arco) => {
    const s = new T.Shape(puntos.map(p => V(...p)));
    if (arco) arco(s);
    const g = new T.ExtrudeGeometry(s, {
      depth: ancho - 2 * bisel,
      bevelEnabled: bisel > 0,
      bevelSize: bisel,
      bevelThickness: bisel,
      bevelOffset: -bisel,
      bevelSegments: 4,
      curveSegments: 20,
    });
    return g.translate(0, 0, -ancho / 2 + bisel);
  };
  const redondo = (w, h, r) => {
    const s = new T.Shape(),
      x = -w / 2,
      y = -h / 2;
    s.moveTo(x + r, y);
    s.lineTo(x + w - r, y);
    s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + h - r);
    s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h);
    s.quadraticCurveTo(x, y + h, x, y + h - r);
    s.lineTo(x, y + r);
    s.quadraticCurveTo(x, y, x + r, y);
    return s;
  };
  const lienzo = (w, h, dibujar) => {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    dibujar(c.getContext('2d'), w, h);
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  };
  const calca = (padre, tex, w, h, x, y, z, atras) => {
    const o = pieza(
      padre,
      new T.PlaneGeometry(w, h),
      new T.MeshStandardMaterial({
        map: tex,
        transparent: true,
        roughness: 0.5,
        polygonOffset: true,
        polygonOffsetFactor: -2,
      }),
      x,
      y,
      z,
    );
    o.castShadow = false;
    if (atras) o.rotation.y = Math.PI;
    return o;
  };
  const letra = (c, t, x, y, px, color, estilo = '900 ', ancho) => {
    c.font = `${estilo}${px}px Archivo, sans-serif`;
    c.fillStyle = color;
    c.textBaseline = 'middle';
    ancho ? c.fillText(t, x, y, ancho) : c.fillText(t, x, y);
    return c.measureText(t).width;
  };

  const grupo = new T.Group(),
    tractor = new T.Group(),
    remolque = new T.Group(),
    ruedas = [];
  grupo.add(tractor, remolque);
  remolque.position.x = PERNO;
  const R = new T.Group();
  R.position.x = -PERNO;
  remolque.add(R); /* mismas coordenadas, pero gira en el perno */

  /* ---- Ruedas ---- */
  const llanta = new T.LatheGeometry(
    [
      [0.0, 0.3],
      [0.62, 0.3],
      [0.72, 0.38],
      [0.94, 0.4],
      [RUEDA, 0.32],
      [RUEDA, -0.32],
      [0.94, -0.4],
    ]
      .reverse()
      .map(p => V(...p)),
    40,
  ).rotateX(Math.PI / 2);
  const rin = new T.LatheGeometry(
    [
      [0, 0.4],
      [0.2, 0.4],
      [0.24, 0.32],
      [0.5, 0.27],
      [0.6, 0.4],
      [0.7, 0.41],
      [0.72, 0.34],
    ]
      .reverse()
      .map(p => V(...p)),
    36,
  ).rotateX(Math.PI / 2);
  const tuerca = new T.CylinderGeometry(0.05, 0.05, 0.1, 8).rotateX(Math.PI / 2);
  const eje = (padre, x) =>
    [1, -1].forEach(lado => {
      const w = new T.Group();
      w.position.set(x, RUEDA, lado * 1.98);
      if (lado < 0) w.rotation.y = Math.PI;
      padre.add(w);
      const giro = new T.Group();
      w.add(giro);
      pieza(giro, llanta, M.goma);
      pieza(giro, rin, M.cromo);
      for (let i = 0; i < 10; i++) {
        const a = (i * Math.PI) / 5;
        pieza(
          giro,
          i % 2 ? tuerca : new T.SphereGeometry(0.055, 8, 6),
          i % 2 ? M.negro : M.cromo,
          Math.cos(a) * 0.4,
          Math.sin(a) * 0.4,
          0.33,
        );
      }
      ruedas.push({giro, lado});
    });
  /* Guardabarros: medio cilindro abierto sobre la rueda */
  const arco = r => new T.CylinderGeometry(r, r, 0.95, 28, 1, true, Math.PI / 2, Math.PI).rotateX(Math.PI / 2),
    mArco = mat('#15171a', 0.55, 0, {side: T.DoubleSide});
  const guarda = (padre, x, r = 1.32) => [1, -1].forEach(l => pieza(padre, arco(r), mArco, x, RUEDA + 0.02, l * 1.98));
  eje(tractor, EJES.frente);
  eje(tractor, EJES.motor);
  EJES.remolque.forEach(x => eje(R, x));

  /* ---- Cabina ---- */
  const cuerpo = perfil(
    [
      [0.3, 0.85],
      [0.12, 1.4],
      [0.05, 3.3],
      [0.2, 3.75],
      [0.85, 6],
      [1.25, 6.7],
      [1.9, 7.1],
      [3, 7.25],
      [5.5, 7.25],
      [5.5, 0.95],
      [4.9, 0.95],
    ],
    4.9,
    0.24,
    s => {
      s.absarc(EJES.frente, 1, 1.3, 0, Math.PI, false);
      s.lineTo(0.3, 0.85);
    },
  );
  pieza(tractor, cuerpo, M.cabina);
  const F = new T.Group();
  tractor.add(F); /* frente */
  const parabrisas = pieza(F, new T.ShapeGeometry(redondo(3.9, 2.05, 0.3)), M.vidrio, 0.47, 4.95, 0);
  parabrisas.rotation.order = 'YXZ';
  parabrisas.rotation.set(-0.27, -Math.PI / 2, 0);
  parabrisas.position.x = 0.44;
  const visera = pieza(F, new T.CapsuleGeometry(0.24, 4.2, 6, 14).rotateX(Math.PI / 2), M.cromo, 0.72, 6.28, 0);
  visera.scale.set(1.5, 0.8, 1);
  const parrilla = lienzo(512, 300, (c, w, h) => {
    c.fillStyle = '#cfd6db';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#17191c';
    c.fillRect(0, 58, w, 92);
    letra(c, 'TRUCK', 34, 116, 60, '#fff', 'italic 900 ');
    letra(c, 'SERIES', 84, 76, 22, '#fff', 'italic 800 ');
    c.fillStyle = '#fff';
    c.beginPath();
    c.moveTo(330, 74);
    c.lineTo(356, 134);
    c.lineTo(304, 134);
    c.fill();
    c.fillStyle = '#5d666c';
    for (let f = 0; f < 2; f++)
      for (let i = 0; i < 12; i++) {
        c.beginPath();
        c.roundRect(90 + i * 29, 186 + f * 44, 19, 16, 8);
        c.fill();
      }
  });
  const pg = pieza(
    F,
    new T.PlaneGeometry(3.9, 2),
    new T.MeshStandardMaterial({map: parrilla, roughness: 0.28, metalness: 0.55}),
    0.02,
    2.62,
    0,
  );
  pg.rotation.y = -Math.PI / 2;
  bloque(F, M.negro, -0.06, 0.12, 1.12, 1.4, -1.5, 1.5);
  [1, -1].forEach(l => {
    const f = pieza(F, new T.SphereGeometry(0.42, 20, 14), M.faro, 0.02, 1.66, l * 1.8);
    f.scale.set(0.4, 0.72, 1.2);
    const e = pieza(F, new T.CapsuleGeometry(0.24, 0.95, 5, 12), M.cabina, 0.55, 4.75, l * 2.78);
    e.scale.set(0.75, 1, 1.15);
    bloque(F, M.negro, 0.62, 0.82, 5.3, 5.42, l > 0 ? 2.3 : -2.8, l > 0 ? 2.8 : -2.3);
    const z = l * 2.455,
      lado = new T.Group();
    lado.position.z = z;
    tractor.add(lado);
    const cara = m => {
      m.rotation.y = l > 0 ? 0 : Math.PI;
      m.castShadow = false;
      return m;
    };
    const v1 = new T.Shape(
      [
        [-0.92, -0.7],
        [0.72, -0.95],
        [0.82, 0.85],
        [-0.45, 0.85],
        [-0.8, 0.5],
      ].map(p => V(p[0] * l, p[1])),
    );
    cara(pieza(lado, new T.ShapeGeometry(v1), M.vidrio, 2.05, 4.85, l * 0.012));
    cara(pieza(lado, new T.ShapeGeometry(redondo(1.15, 1.5, 0.16)), M.vidrio, 4.1, 4.95, l * 0.012));
    const h = pieza(lado, new T.CapsuleGeometry(0.13, 0.95, 4, 10).rotateZ(Math.PI / 2), M.cromo, 3, 6.45, l * 0.08);
    pieza(lado, new T.SphereGeometry(0.2, 12, 10), M.cromo, 2.45, 6.45, l * 0.1);
    h.castShadow = false;
    bloque(lado, M.negro, 3.02, 3.06, 2.5, 5.9, -0.01, 0.01);
  });
  const lateral = tinta =>
    lienzo(1024, 512, c => {
      c.fillStyle = tinta;
      for (let i = 0; i < 9; i++)
        for (let j = 0; j < 2; j++) if ((i + j) % 2 === 0) c.fillRect(560 + i * 34, 60 + j * 30, 34, 30);
      letra(c, 'TRUCK', 60, 250, 118, tinta, 'italic 900 ');
      letra(c, 'Super Power', 190, 176, 34, tinta, 'italic 700 ');
      for (let i = 0; i < 3; i++) c.fillRect(20, 400 + i * 30, 130 - i * 12, 15);
      c.beginPath();
      c.moveTo(20, 330);
      c.lineTo(200, 330);
      c.lineTo(20, 385);
      c.fill();
    });
  const puertas = [1, -1].map(l => calca(tractor, null, 5, 2.5, 2.75, 2.75, l * 2.462, l < 0));
  pieza(
    tractor,
    perfil(
      [
        [5.5, 1.25],
        [6.35, 1.25],
        [6.35, 7.6],
        [5.5, 7.6],
      ],
      4.85,
      0.1,
    ),
    M.negro,
  );
  pieza(
    tractor,
    perfil(
      [
        [2.3, 7.2],
        [6.35, 7.2],
        [6.35, 8.35],
        [5.6, 8.45],
        [2.5, 7.4],
      ],
      4.4,
      0.12,
    ),
    M.negro,
  );
  const techo = calca(
    tractor,
    lienzo(512, 256, c => {
      c.fillStyle = '#eef1f3';
      c.beginPath();
      c.moveTo(70, 50);
      c.lineTo(150, 50);
      c.lineTo(110, 120);
      c.fill();
      c.textAlign = 'center';
      letra(c, 'DIE CAST', 300, 128, 84, '#eef1f3', '800 ');
    }),
    3.4,
    1.7,
    4.05,
    8,
    0,
  );
  techo.rotation.x = -Math.PI / 2;
  techo.rotateY(-0.325);
  techo.position.y = 7.98;

  /* ---- Chasis ---- */
  bloque(tractor, M.negro, 5.3, 12.3, 1.5, 2.35, -1.1, 1.1);
  bloque(tractor, M.negro, 5.6, 9, 0.85, 2.3, -2.3, 2.3);
  guarda(tractor, EJES.motor);
  const aviso = lienzo(512, 128, c => {
    c.fillStyle = '#e9ecee';
    c.beginPath();
    c.roundRect(6, 44, 500, 78, 14);
    c.fill();
    c.fillStyle = '#16181b';
    c.fillRect(252, 52, 246, 62);
    letra(c, 'SUPER', 24, 86, 60, '#16181b', 'italic 900 ', 215);
    letra(c, 'TRUCK', 266, 86, 60, '#fff', 'italic 900 ', 220);
    c.strokeStyle = '#e0312d';
    c.lineWidth = 7;
    c.beginPath();
    c.moveTo(330, 6);
    c.lineTo(374, 76);
    c.lineTo(286, 76);
    c.closePath();
    c.stroke();
  });
  [1, -1].forEach(l => calca(tractor, aviso, 2.5, 0.62, 7.72, 1.55, l * 2.312, l < 0));
  bloque(R, M.negro, 9, 32.6, 2.3, 2.95, -1, 1);
  bloque(R, M.negro, 32.2, 32.6, 1.3, 2.3, -2.1, 2.1);
  EJES.remolque.forEach(x => guarda(R, x));
  bloque(R, M.negro, 21, 28.6, 2.2, 2.42, -2.42, 2.42);
  const rayas = lienzo(1024, 64, (c, w, h) => {
    c.fillStyle = '#f5f6f6';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#d3262b';
    for (let x = -40; x < w; x += 56) {
      c.beginPath();
      c.moveTo(x, h);
      c.lineTo(x + 28, h);
      c.lineTo(x + 62, 0);
      c.lineTo(x + 34, 0);
      c.fill();
    }
  });
  const mr = new T.MeshStandardMaterial({map: rayas, roughness: 0.5});
  [1, -1].forEach(l => {
    const z = l * 2.2;
    [1.98, 1.12].forEach(y =>
      pieza(R, new T.BoxGeometry(6.6, 0.4, 0.12), [M.negro, M.negro, M.negro, M.negro, mr, mr], 16.4, y, z),
    );
    [13.2, 16.4, 19.6].forEach(x => bloque(R, M.negro, x - 0.1, x + 0.1, 0.95, 2.9, z - 0.1, z + 0.05));
  });

  /* ---- Contenedor: láminas onduladas de verdad, con el logo encima ---- */
  const onda = (largo, alto, n, prof) => {
    const g = new T.PlaneGeometry(largo, alto, n * 4, 1).toNonIndexed(),
      p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const k = Math.round((p.getX(i) / largo + 0.5) * n * 4) % 4;
      p.setZ(i, k === 0 || k === 3 ? 0 : -prof);
    }
    g.computeVertexNormals();
    return g;
  };
  const cx = CAJA.x + CAJA.largo / 2,
    cy = CAJA.y + CAJA.alto / 2,
    hz = CAJA.ancho / 2;
  const mLado = [1, -1].map(l => {
    const m = new T.MeshStandardMaterial({roughness: 0.46});
    const o = pieza(R, onda(CAJA.largo - 0.5, CAJA.alto - 0.7, 44, 0.15), m, cx, cy, l * (hz - 0.03));
    if (l < 0) o.rotation.y = Math.PI;
    return m;
  });
  const tapa = pieza(R, onda(CAJA.largo - 0.5, CAJA.ancho - 0.4, 44, 0.12), M.caja, cx, CAJA.y + CAJA.alto - 0.04, 0);
  tapa.rotation.x = -Math.PI / 2;
  const [x0, x1, y0, y1] = [CAJA.x, CAJA.x + CAJA.largo, CAJA.y, CAJA.y + CAJA.alto];
  bloque(R, M.caja, x0 + 0.1, x1 - 0.1, y0, y0 + 0.2, -hz + 0.2, hz - 0.2);
  bloque(R, M.caja, x0, x0 + 0.25, y0, y1, -hz, hz);
  bloque(R, M.caja, x1 - 0.25, x1, y0, y1, -hz, hz);
  [1, -1].forEach(l => {
    const a = l * hz,
      b = l * (hz - 0.3),
      [m, n] = [Math.min(a, b), Math.max(a, b)];
    bloque(R, M.caja, x0, x1, y0, y0 + 0.38, m, n);
    bloque(R, M.caja, x0, x1, y1 - 0.34, y1, m, n);
    [x0, x1 - 0.42].forEach(x => {
      bloque(R, M.caja, x, x + 0.42, y0, y1, m, n);
      bloque(R, M.caja, x - 0.04, x + 0.5, y1 - 0.1, y1 + 0.12, m - 0.03, n + 0.03);
    });
  });
  [-1.6, -0.6, 0.6, 1.6].forEach(z => bloque(R, M.cromo, x1, x1 + 0.1, y0 + 0.3, y1 - 0.3, z - 0.05, z + 0.05));
  bloque(R, M.negro, x1 - 0.01, x1 + 0.03, y0 + 0.2, y1 - 0.2, -0.03, 0.03);

  const alas = (c, x, y, k, color) => {
    c.fillStyle = color;
    [1, -1].forEach(s => {
      c.save();
      c.translate(x, y);
      c.scale(s * k, k);
      c.beginPath();
      c.moveTo(6, 62);
      c.lineTo(10, 22);
      c.quadraticCurveTo(50, 14, 88, -42);
      c.quadraticCurveTo(92, -8, 80, 12);
      c.lineTo(86, 12);
      c.quadraticCurveTo(76, 32, 62, 34);
      c.lineTo(66, 40);
      c.quadraticCurveTo(50, 54, 36, 48);
      c.lineTo(36, 58);
      c.quadraticCurveTo(24, 60, 16, 52);
      c.lineTo(14, 76);
      c.lineTo(0, 66);
      c.lineTo(0, 40);
      c.fill();
      c.restore();
    });
  };
  const mundo = (c, x, y, r, a, b) => {
    c.lineWidth = 7;
    c.strokeStyle = b;
    c.fillStyle = a;
    c.beginPath();
    c.arc(x, y, r, 0, 7);
    c.fill();
    c.fillStyle = b;
    [
      [-0.35, -0.35, 0.42, 0.3],
      [0.1, 0.3, 0.3, 0.42],
      [0.5, -0.4, 0.28, 0.3],
      [-0.5, 0.35, 0.2, 0.2],
    ].forEach(([dx, dy, w, h]) => {
      c.beginPath();
      c.ellipse(x + dx * r, y + dy * r, w * r, h * r, 0.5, 0, 7);
      c.fill();
    });
    c.beginPath();
    c.ellipse(x, y, r * 1.35, r * 0.42, -0.45, 0.3, 3.6);
    c.stroke();
  };
  const rotulo = (d, frenteIzq) =>
    lienzo(2048, 344, (c, w, h) => {
      c.fillStyle = d.caja;
      c.fillRect(0, 0, w, h);
      if (d.dibujo === 'fast') {
        const x = frenteIzq ? 830 : 560,
          a = frenteIzq ? 610 : 1470;
        c.save();
        c.font = 'italic 900 210px Archivo, sans-serif';
        c.fillStyle = d.tinta;
        c.textBaseline = 'middle';
        c.fillText('FAST', x, 140, 720);
        c.restore();
        c.fillStyle = '#d9481c';
        c.fillRect(x + 190, 246, 460, 48);
        letra(c, 'POWERFUL CAR', x + 206, 272, 40, d.caja, '900 ', 430);
        alas(c, a, 166, 1.55, '#e2571f');
      }
      if (d.dibujo === 'everyone') {
        if (d.antes) letra(c, d.antes, 420, 186, 74, d.tinta, 'italic 800 ');
        letra(c, 'EVERYONE', 640, 172, 150, d.tinta, 'italic 800 ', 720);
        mundo(c, 1520, 170, 88, d.globo || d.caja, d.globo ? '#e8f1f8' : d.tinta);
      }
      if (d.dibujo === 'busy') {
        const a = letra(c, 'BUSY', 560, 172, 150, d.tinta, '400 ');
        const b = letra(c, 'TIME', 590 + a, 172, 160, d.tinta, '900 ');
        c.lineWidth = 22;
        c.strokeStyle = d.tinta;
        [90, 58, 26].forEach(r => {
          c.beginPath();
          c.arc(680 + a + b + 60, 225, r, Math.PI, Math.PI * 1.75);
          c.stroke();
        });
      }
      c.save();
      c.translate(frenteIzq ? w - 70 : 70, 30);
      c.rotate(Math.PI / 2);
      letra(c, 'SIMULATION MODEL', 0, 0, 24, d.tinta, '700 ');
      c.restore();
    });

  const cache = {};
  const pintar = color => {
    const d = DISENOS[color] || DISENOS.azul,
      oscura = color === 'negro';
    const t = (cache[color] ??= {a: rotulo(d, true), b: rotulo(d, false), p: lateral(oscura ? '#f2f4f5' : '#15181c')});
    M.caja.color.set(d.caja);
    M.cabina.color.set(d.cabina);
    mLado[0].map = t.a;
    mLado[1].map = t.b;
    mLado.forEach(m => (m.needsUpdate = true));
    puertas.forEach(p => {
      p.material.map = t.p;
      p.material.needsUpdate = true;
    });
  };
  pintar('azul');

  return {
    grupo,
    pintar,
    rodar(d) {
      ruedas.forEach(r => (r.giro.rotation.z += (-d / RUEDA) * r.lado));
    },
    actitud({cabeceo = 0, giro = 0, quiebre = 0}) {
      tractor.rotation.z = cabeceo;
      tractor.position.y = Math.abs(cabeceo) * 2;
      remolque.rotation.z = -cabeceo * 0.3;
      remolque.rotation.y = quiebre;
      grupo.rotation.y = giro;
    },
    /* Adelanta la cabina y deja el contenedor en su sitio */
    separar(cm) {
      tractor.position.x = -cm;
    },
    luces(k) {
      M.faro.emissiveIntensity = 2.4 * k;
    },
  };
};
