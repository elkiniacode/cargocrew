/* Estudio 3D compartido por el juego y el visor: carga three.js, crea el lienzo, las luces, la sombra del suelo
   y avisa si el celular le quita la tarjeta gráfica a la página. */
const THREE_URL = './vendor/three.module.min.js'; /* three.js 0.159, licencia MIT */

export const abrirEstudio = async (caja, {clase, rotulo, alPerder}) => {
  const T = await import(new URL(THREE_URL, import.meta.url));
  await Promise.all(
    ['900 40px Archivo', 'italic 900 40px Archivo', '800 40px Archivo'].map(f => document.fonts.load(f)),
  ).catch(() => {});
  const render = new T.WebGLRenderer({antialias: true, alpha: true, powerPreference: 'high-performance'});
  render.shadowMap.enabled = true;
  render.shadowMap.type = T.PCFSoftShadowMap;
  const lona = render.domElement;
  lona.className = clase;
  lona.setAttribute('role', 'img');
  lona.setAttribute('aria-label', rotulo);
  let abierto = true;
  lona.addEventListener('webglcontextlost', () => abierto && alPerder(), {once: true});
  caja.append(lona);
  const escena = new T.Scene();

  /* Estudio de luz: paneles blancos que se reflejan en el cromo y la pintura */
  const estudio = new T.Scene();
  estudio.background = new T.Color('#8fa9bb');
  [
    [0, 9, 0, 14, 0.2, 14, 5],
    [-10, 3, 6, 0.2, 7, 9, 3],
    [9, 4, 7, 0.2, 6, 7, 2],
    [0, 3, 11, 16, 4, 0.2, 2.2],
  ].forEach(([x, y, z, w, h, d, k]) => {
    const p = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({color: new T.Color(k, k, k)}));
    p.position.set(x, y, z);
    estudio.add(p);
  });
  const pmrem = new T.PMREMGenerator(render);
  escena.environment = pmrem.fromScene(estudio, 0.03).texture;
  pmrem.dispose();
  escena.add(new T.HemisphereLight('#ffffff', '#c6d8e0', 1));
  const sol = new T.DirectionalLight('#fff6e8', 2);
  sol.position.set(-30, 66, 46);
  sol.castShadow = true;
  sol.shadow.mapSize.setScalar(matchMedia('(pointer:coarse)').matches ? 1024 : 2048);
  sol.shadow.radius = 5;
  sol.shadow.bias = -0.0006;
  sol.shadow.normalBias = 0.05;
  Object.assign(sol.shadow.camera, {left: -92, right: 92, top: 40, bottom: -40, near: 10, far: 170});
  escena.add(sol, sol.target);

  const suelo = new T.Mesh(new T.PlaneGeometry(700, 300), new T.ShadowMaterial({opacity: 0.16}));
  suelo.rotation.x = -Math.PI / 2;
  suelo.receiveShadow = true;
  escena.add(suelo);

  return {
    T,
    render,
    lona,
    escena,
    suelo,
    /* El reflejo del estudio solo manda en cromo, vidrio y pintura; el resto conserva su color. Va al final, con todo puesto */
    ajustarReflejos() {
      escena.traverse(o =>
        [o.material].flat().forEach(m => {
          if (m?.isMeshStandardMaterial)
            m.envMapIntensity = m.metalness > 0.5 ? 1 : m.isMeshPhysicalMaterial ? 0.42 : 0.16;
        }),
      );
    },
    cerrar() {
      abierto = false;
      render.dispose();
      render.forceContextLoss();
      lona.remove();
    },
  };
};
