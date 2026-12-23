/* Partículas de la pista 3D: polvo al rodar y chocar, confeti al ganar. Quien la usa solo dice qué pasó y dónde. */
const COLORES = ['#d3262b', '#1f7ae8', '#ffffff', '#101e38', '#8be4ee'];
const azar = (a, b) => a + Math.random() * (b - a);

/* `activas` es false si la persona pidió menos movimiento: entonces nada se suelta */
export const crearParticulas = (T, escena, activas) => {
  const eje = new T.Object3D();
  /* Una nube reutiliza siempre los mismos `n` granos. crece: el grano se expande como humo */
  const nube = (n, geometria, material, {gravedad, roce, crece}) => {
    const malla = new T.InstancedMesh(geometria, material, n);
    malla.frustumCulled = false;
    escena.add(malla);
    const granos = Array.from({length: n}, () => ({vida: 0}));
    eje.scale.setScalar(0);
    eje.updateMatrix();
    granos.forEach((_, i) => malla.setMatrixAt(i, eje.matrix));
    let turno = 0;
    return {
      malla,
      soltar(x, y, z, [vx, vy, vz], vida, tam) {
        if (activas)
          Object.assign(granos[turno++ % n], {
            x,
            y,
            z,
            vx,
            vy,
            vz,
            vida,
            total: vida,
            tam,
            a: azar(0, 6),
            b: azar(-9, 9),
          });
      },
      avanzar(dt) {
        let vivos = 0;
        granos.forEach((q, i) => {
          if (q.vida <= 0) eje.scale.setScalar(0);
          else {
            vivos++;
            q.vida -= dt;
            q.vy -= gravedad * dt;
            const r = Math.exp(-roce * dt);
            q.vx *= r;
            q.vy *= r;
            q.vz *= r;
            q.x += q.vx * dt;
            q.y = Math.max(0.1, q.y + q.vy * dt);
            q.z += q.vz * dt;
            const vuela = q.y > 0.15;
            if (vuela) q.a += q.b * dt;
            const k = Math.max(0, q.vida / q.total);
            eje.position.set(q.x, q.y, q.z);
            eje.rotation.set(vuela ? q.a : -1.57, q.a * 0.7, q.a * 0.3);
            eje.scale.setScalar(q.tam * (crece ? (1.6 - k) * Math.min(1, k * 2) : Math.min(1, k * 4)));
          }
          eje.updateMatrix();
          malla.setMatrixAt(i, eje.matrix);
        });
        malla.instanceMatrix.needsUpdate = true;
        return vivos;
      },
    };
  };

  const polvo = nube(
    46,
    new T.IcosahedronGeometry(1, 1),
    new T.MeshStandardMaterial({color: '#ffffff', roughness: 1, transparent: true, opacity: 0.55, depthWrite: false}),
    {gravedad: -1, roce: 1.6, crece: true},
  );
  const papel = nube(
    130,
    new T.PlaneGeometry(1.1, 0.7),
    new T.MeshStandardMaterial({roughness: 0.6, side: T.DoubleSide}),
    {gravedad: 26, roce: 1.1},
  );
  for (let i = 0; i < 130; i++) papel.malla.setColorAt(i, new T.Color(COLORES[i % COLORES.length]));
  papel.malla.castShadow = true;

  return {
    /* Polvo detrás de las ruedas; x es el frente del camión */
    estela(x) {
      [1, -1].forEach(
        l =>
          Math.random() < 0.55 &&
          polvo.soltar(
            x + 11 + azar(0, 2),
            0.5,
            l * 2.4,
            [azar(4, 16), azar(2, 7), l * azar(1, 6)],
            azar(0.5, 0.95),
            azar(0.7, 1.5),
          ),
      );
    },
    golpe(x) {
      for (let i = 0; i < 16; i++)
        polvo.soltar(
          x - 1,
          azar(0.5, 4),
          azar(-4, 4),
          [azar(-4, 20), azar(2, 14), azar(-14, 14)],
          azar(0.5, 1),
          azar(0.8, 1.7),
        );
    },
    confeti(x) {
      for (let i = 0; i < 130; i++)
        papel.soltar(
          x + azar(-2, 16),
          azar(7, 10),
          azar(-3, 3),
          [azar(-26, 26), azar(22, 46), azar(-14, 18)],
          azar(2, 3.4),
          azar(0.8, 1.3),
        );
    },
    /* Mueve todo y devuelve cuántas siguen en el aire */
    avanzar: dt => polvo.avanzar(dt) + papel.avanzar(dt),
  };
};
