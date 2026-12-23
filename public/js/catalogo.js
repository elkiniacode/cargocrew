/* Todo lo que se vende. Agregar un producto = agregar una entrada aquí y su foto en img/.
   `claves` son otras palabras con que la gente lo busca. Con `detalle`, el producto tiene su propia página en #producto-<id>. */
import {PRECIOS, OFERTAS} from './config.js';

/* Un camión por color. Fotos: img/modelo-<color> (tienda) e img/camion-<color> (juego en 2D) */
const CAMIONES = {azul: 'Azul', rojo: 'Rojo', negro: 'Negro y gris', amarillo: 'Amarillo'};
const claveCamion = color => `camion-${color}`;

/* La página del camión es la misma en los cuatro colores; cambian la primera foto, el visor 3D y el nombre */
const detalleCamion = (color, corto) => ({
  preguntaPrecio: '¿Cuánto cuesta un camión contenedor de juguete de 33 cm?',
  preguntas: [
    ['¿El camión necesita baterías?', 'No. Lo echas atrás, lo sueltas y arranca solo.'],
    ['¿Para qué edad es el camión?', 'Desde 3 años, según indica la caja.'],
    ['¿Se puede separar la cabina?', 'Sí. La cabina se suelta del contenedor y se vuelve a enganchar.'],
    [
      '¿Hay precio por cantidad?',
      'Sí. Hay paquetes de 3, 5, 10 y 15 camiones y puedes combinar colores. Se cotizan por WhatsApp.',
    ],
  ],
  titulo: 'Camión contenedor de 33 cm',
  sub: 'Échalo atrás, suéltalo y arranca solo. La cabina se separa del contenedor para enganchar y volver a salir.',
  marca: 'Truck King',
  variantes: Object.keys(CAMIONES).map(claveCamion),
  color: corto,
  fotos: [
    {img: `modelo-${color}`, alt: `Camión contenedor ${corto.toLowerCase()}`},
    {
      img: 'camion-real-cabina',
      alt: 'Cabina blanca con parabrisas transparente y espejos',
      pie: 'Foto real del modelo azul',
    },
    {
      img: 'camion-real-separado',
      alt: 'La cabina suelta, delante del contenedor',
      pie: 'Foto real del modelo azul, con la cabina separada',
    },
    {
      img: 'estudio',
      alt: 'Camión azul dentro de su caja con ventana',
      pie: 'Llega en su caja con ventana',
      llena: true,
    },
  ],
  ficha: [
    ['Color', corto],
    ['Tamaño', '33 × 5,5 × 8 cm'],
    ['Escala', '1:50'],
    ['Materiales', 'Cabina de aleación y contenedor de plástico'],
    ['Movimiento', 'Impulso hacia atrás'],
    ['Baterías', 'No usa'],
    ['Edad', 'Desde 3 años, según la caja'],
    ['Empaque', 'Caja con ventana, 38,5 × 7 × 12 cm'],
  ],
  sobre: [
    'La cabina se suelta y se vuelve a enganchar.',
    'Las puertas de atrás del contenedor se abren.',
    'Cabina con parabrisas transparente, espejos y rines cromados.',
    'Sin baterías ni cargador: siempre está listo para jugar.',
  ],
  iconos: [
    {icono: 'reversa', titulo: 'Échalo atrás y suéltalo', texto: 'Toma impulso y arranca solo.'},
    {icono: 'enganche', titulo: 'Engancha y desengancha', texto: 'La cabina se separa del contenedor.'},
    {icono: 'pila', titulo: 'Cero baterías', texto: 'Se juega apenas sale de la caja.'},
  ],
  video: {
    archivo: 'camion',
    portada: 'camion-video',
    alt: 'Una mano echa el camión hacia atrás, lo suelta y el camión sale andando solo',
    titulo: 'Échalo atrás y míralo arrancar',
    texto: 'Sin baterías y sin control. Es un video real del modelo azul.',
  },
  visor: {
    color,
    portada: `modelo-${color}`,
    titulo: 'Dale la vuelta',
    texto: 'Arrástralo para girarlo. Es un modelo 3D: los dibujos del juguete pueden variar un poco.',
  },
  destacados: {
    titulo: 'Míralo de cerca',
    tarjetas: true,
    lista: [
      {
        img: 'camion-t-cabina',
        alt: 'Cabina blanca de cerca',
        titulo: 'Cabina con detalle',
        texto: 'Parabrisas transparente, espejos y rines cromados.',
      },
      {
        img: 'camion-t-separa',
        alt: 'Cabina separada del contenedor',
        titulo: 'Dos piezas',
        texto: 'Suelta el contenedor y sal por otro.',
      },
      {
        img: 'camion-t-colores',
        alt: 'Camiones azul, rojo, gris y amarillo',
        titulo: 'Cuatro colores',
        texto: 'Uno para cada conductor, o la flota completa.',
      },
      {
        img: 'camion-t-caja',
        alt: 'El camión en su caja con ventana',
        titulo: 'Listo para regalar',
        texto: 'Se ve completo sin abrir la caja.',
      },
    ],
  },
  paquetes: {
    titulo: 'Arma la flota',
    texto: 'Combina los colores que quieras. Elige cuántos y te cotizamos por WhatsApp.',
    lista: [3, 5, 10, 15],
  },
  antes: {
    titulo: 'Antes de comprarlo',
    lista: [
      ['Desde 3 años', 'Es la edad que indica la caja. No es para niños más pequeños.'],
      ['Compara el tamaño', 'Mide 33 cm de largo, un poco más que una regla escolar de 30.'],
      ['El color que quieres', 'Confirmamos por WhatsApp que esté disponible antes de que pagues.'],
    ],
  },
});

const PRODUCTOS = {
  dron: {
    nombre: 'Dron con cámara',
    grupo: 'dron',
    claves: 'drone cuadricoptero avion volar video',
    resumen: 'Plegable, con cámara 1080p, control y estuche. Recomendado para adultos.',
    detalle: {
      preguntaPrecio: '¿Cuánto cuesta el dron con cámara?',
      preguntas: [
        [
          '¿El dron sirve para principiantes?',
          'Sí. Despega y aterriza con una tecla, tiene tres velocidades y un modo que responde según tu posición. Está recomendado para adultos.',
        ],
        ['¿Puedo ver el video en el celular?', 'Sí. La cámara 1080p transmite en vivo a la aplicación Velcase VGO.'],
        ['¿Qué trae el dron?', 'El dron plegable, el control con soporte para celular, las baterías y el estuche.'],
      ],
      titulo: 'Dron plegable con cámara 1080p',
      sub: 'Ve en tu celular lo que ve el dron. Despega y aterriza con una sola tecla y se guarda en su estuche.',
      marca: 'Velcase, modelo S101',
      fotos: [
        {img: 'dron', alt: 'Dron con control, baterías y estuche'},
        {img: 'dron-vuelo', alt: 'Dron abierto visto de frente'},
        {img: 'dron-control', alt: 'Control con soporte para el celular', ancho: 440},
        {img: 'dron-plegado', alt: 'Dron plegado junto a dos baterías', ancho: 520},
        {img: 'dron-estuche', alt: 'Estuche con el dron y el control adentro', ancho: 380},
      ],
      color: 'Negro',
      ficha: [
        ['Marca', 'Velcase'],
        ['Modelo', 'S101'],
        ['Color', 'Negro'],
        ['Video', '1080p'],
        ['Estabilidad', 'Posicionamiento de flujo óptico'],
        ['Se maneja con', 'Control o aplicación Velcase VGO'],
        ['Edad', 'Adultos'],
      ],
      sobre: [
        'Cámara 1080p con ángulo ajustable para fotos y video.',
        'Transmite el video en vivo a tu celular mientras vuela.',
        'Despegue y aterrizaje con una tecla.',
        'Control por gestos y por voz.',
        'Brazos plegables: cabe en el estuche con su control.',
      ],
      destacados: {
        titulo: 'Lo que lo hace fácil de volar',
        lista: [
          {
            img: 'dron-velocidades',
            titulo: 'Tres velocidades',
            texto: 'Empieza en baja y sube cuando le tomes confianza.',
          },
          {
            img: 'dron-orientacion',
            titulo: 'Modo sin cabeza',
            texto: 'Responde según tu posición, sin importar hacia dónde apunte el dron.',
          },
          {
            img: 'dron-flujo',
            titulo: 'Se mantiene en su lugar',
            texto: 'Un sensor mira el suelo y lo ayuda a quedarse quieto en el aire.',
          },
        ],
      },
    },
  },
  parlante: {
    nombre: 'Parlante Bluetooth',
    grupo: 'grandes',
    claves: 'bocina altavoz speaker sonido',
    resumen: '20 W, resistente al agua (IPX5) y hasta 24 horas de música.',
    detalle: {
      preguntaPrecio: '¿Cuánto cuesta el parlante Bluetooth?',
      preguntas: [
        ['¿El parlante resiste el agua?', 'Resiste salpicaduras y chorros suaves (IPX5). No es para sumergirlo.'],
        ['¿Cuánto dura la batería?', 'Hasta 24 horas de música. Dura menos si lo usas a todo volumen.'],
      ],
      titulo: 'Parlante Bluetooth de 20 W',
      sub: 'Música hasta por 24 horas, dentro o fuera de la casa.',
      fotos: [{img: 'parlante', alt: 'Parlante negro con luz en la parte superior'}],
      color: 'Negro',
      ficha: [
        ['Potencia', '20 W'],
        ['Conexión', 'Bluetooth'],
        ['Batería', 'Hasta 24 horas'],
        ['Resistencia al agua', 'IPX5'],
      ],
      sobre: [
        'IPX5: resiste salpicaduras y chorros suaves. No es para sumergirlo.',
        'Se conecta al celular por Bluetooth, sin cables.',
      ],
    },
  },
  cargador: {
    nombre: 'Cargador solar',
    grupo: 'grandes',
    claves: 'power bank bateria externa pila celular camping linterna yelomin panel',
    resumen: 'Batería de 20.000 mAh, 4 cables integrados y linterna.',
    detalle: {
      preguntaPrecio: '¿Cuánto cuesta el cargador solar portátil?',
      preguntas: [
        [
          '¿Cuántas veces carga un celular?',
          'Entre dos y tres veces, aproximadamente. Tiene 20.000 mAh (74 Wh) y depende de tu equipo.',
        ],
        [
          '¿Se puede llevar en avión?',
          'Sí, en el equipaje de mano. Tiene 74 Wh, bajo el límite de 100 Wh. No va en bodega ni se usa durante el vuelo.',
        ],
        [
          '¿Se carga solo con el sol?',
          'Puede, pero toma varios días. El panel es un respaldo; lo normal es recargarlo en la pared.',
        ],
      ],
      titulo: 'Cargador solar portátil de 20.000 mAh',
      sub: 'Batería externa con carga rápida, cables integrados, dos linternas y un panel solar de respaldo.',
      marca: 'Yelomin, modelo PS36K',
      fotos: [
        {img: 'cargador', alt: 'Cargador solar de frente y acostado, con la linterna encendida'},
        {img: 'cargador-picnic', alt: 'Una mujer carga su celular en un picnic, junto a su perro', llena: true},
        {img: 'cargador-mesa', alt: 'Cargador conectado a varios equipos sobre una mesa', llena: true},
        {img: 'cargador-campo', alt: 'Dos personas cargan sus celulares en un campamento', llena: true},
      ],
      color: 'Naranja',
      ficha: [
        ['Marca', 'Yelomin'],
        ['Modelo', 'PS36K'],
        ['Color', 'Naranja'],
        ['Capacidad', '20.000 mAh (74 Wh)'],
        ['Carga rápida', 'Hasta 22,5 W por USB-A y 20 W por USB-C'],
        ['Cables para tus equipos', 'USB-C, Lightning y Micro USB'],
        ['Cable para recargarlo', 'USB-A'],
        ['Puertos de salida', '2 USB-A y 1 USB-C'],
        ['Linterna', '2 luces LED: fija, SOS e intermitente'],
        ['Resistencia', 'IP65: polvo y salpicaduras'],
        ['En la caja', 'Cargador, manual y cordón'],
      ],
      sobre: [
        'Carga hasta seis equipos a la vez: tres con sus cables y tres por los puertos.',
        'Los cables van guardados en el cuerpo, así que no se quedan en casa.',
        'Protección contra sobrecarga, calor y cortocircuito.',
        'Sirve en apagones, viajes por carretera y campamentos.',
      ],
      iconos: [
        {icono: 'rayo', titulo: 'Carga rápida', texto: 'Hasta 22,5 W en celulares compatibles.'},
        {icono: 'cable', titulo: 'Cables incluidos', texto: 'USB-C, Lightning y Micro USB, siempre a la mano.'},
        {icono: 'sol', titulo: 'Sol de respaldo', texto: 'Suma energía cuando no hay enchufe.'},
      ],
      escena: {
        img: 'cargador-picnic',
        alt: 'Una mujer carga su celular en un picnic, junto a su perro',
        titulo: 'Un fin de semana sin buscar enchufe',
        texto: 'Alcanza para cargar un celular entre dos y tres veces. Es un cálculo aproximado: depende de tu equipo.',
        cifras: [
          ['20.000', 'mAh'],
          ['6', 'equipos'],
          ['2', 'linternas'],
        ],
      },
      destacados: {
        titulo: 'Listo para salir',
        tarjetas: true,
        lista: [
          {
            img: 'cargador-t-seis',
            alt: 'Celular, tableta, reloj y consola conectados al cargador',
            titulo: 'Todos conectados',
            texto: 'Celular, tableta, reloj y audífonos al tiempo.',
          },
          {
            img: 'cargador-t-sol',
            alt: 'Panel solar del cargador',
            titulo: 'Panel solar',
            texto: 'Un respaldo para emergencias.',
          },
          {
            img: 'cargador-t-luz',
            alt: 'Las dos linternas encendidas',
            titulo: 'Doble linterna',
            texto: 'Luz fija, SOS e intermitente.',
          },
          {
            img: 'cargador-t-campo',
            alt: 'Un hombre usa su celular en un campamento',
            titulo: 'Hecho para afuera',
            texto: 'Resiste polvo y salpicaduras (IP65).',
          },
        ],
      },
      antes: {
        titulo: 'Antes de comprarlo',
        lista: [
          [
            'El sol es un respaldo',
            'El panel es pequeño: llenarlo solo con sol toma varios días. Recárgalo en la pared y no lo dejes dentro de un carro al sol.',
          ],
          [
            'En avión, en la mano',
            'Con 74 Wh está bajo el límite de 100 Wh. No va en bodega, son máximo dos por persona y no se usa durante el vuelo.',
          ],
          [
            'Usa tu adaptador',
            'Trae cargador, manual y cordón. Para recargarlo en la pared, usa el adaptador de tu celular.',
          ],
        ],
      },
    },
  },
  camara: {
    nombre: 'Cámara Wyze Cam OG',
    grupo: 'grandes',
    claves: 'camara seguridad vigilancia',
    resumen: 'Video 1080p por Wi-Fi, para interior o exterior.',
    detalle: {
      preguntaPrecio: '¿Cuánto cuesta la cámara Wyze Cam OG?',
      preguntas: [
        ['¿La cámara sirve para exterior?', 'Sí, para interior y exterior. Necesita Wi-Fi donde la instales.'],
        ['¿Qué calidad de video tiene?', '1080p, y lo ves desde el celular.'],
      ],
      titulo: 'Cámara de seguridad Wyze Cam OG',
      sub: 'Mira tu casa en 1080p desde el celular.',
      marca: 'Wyze',
      fotos: [{img: 'camara', alt: 'Cámara blanca sobre su base'}],
      color: 'Blanco',
      ficha: [
        ['Marca', 'Wyze'],
        ['Modelo', 'Cam OG'],
        ['Video', '1080p'],
        ['Conexión', 'Wi-Fi'],
        ['Uso', 'Interior o exterior'],
      ],
      sobre: ['Necesita una red Wi-Fi donde la vayas a instalar.', 'Sirve para interior o exterior.'],
    },
  },
  timbre: {
    nombre: 'Timbre Blink con video 2K',
    grupo: 'grandes',
    claves: 'puerta citofono camara seguridad doorbell videoportero wired',
    resumen: 'Ves y hablas con quien llega, desde el celular. Se conecta al cableado del timbre.',
    detalle: {
      preguntaPrecio: '¿Cuánto cuesta el timbre Blink con video 2K?',
      preguntas: [
        [
          '¿El timbre Blink necesita cables?',
          'Sí. Usa el cableado de un timbre de 10 a 24 V CA y no tiene baterías. Nunca se conecta directo a 110 V.',
        ],
        [
          '¿Hace sonar la campana de mi casa?',
          'No. El aviso llega al celular. Para que suene adentro necesitas un Blink Chime o un Alexa compatible.',
        ],
        [
          '¿Funciona en Colombia?',
          'Blink no incluye a Colombia en su lista oficial de países. Escríbenos antes de pedirlo y lo revisamos contigo.',
        ],
      ],
      titulo: 'Timbre Blink con cable y video 2K+',
      sub: 'Ve de pies a cabeza a quien llega y háblale desde el celular, estés o no en casa.',
      marca: 'Blink, modelo Wired Doorbell 2K+',
      fotos: [
        {img: 'timbre-pared', alt: 'Timbre negro instalado en una pared, con gotas de agua'},
        {img: 'timbre-entrega', alt: 'Un repartidor saluda con una canasta de mercado', llena: true},
        {img: 'timbre-celular', alt: 'La aplicación de Blink en un celular, con los videos de la puerta', llena: true},
        {img: 'timbre', alt: 'Timbre negro sobre fondo blanco', ancho: 170},
      ],
      color: 'Negro',
      ficha: [
        ['Marca', 'Blink'],
        ['Modelo', 'Wired Doorbell 2K+'],
        ['Video', '2K, 1920 × 1920'],
        ['Ángulo de visión', '140° de ancho y de alto'],
        ['De noche', 'Visión infrarroja, hasta 10 m'],
        ['Audio', 'Doble vía, con cancelación de ruido'],
        ['Energía', 'Por cable, 10 a 24 V CA. No usa baterías'],
        ['Wi-Fi', '2,4 GHz'],
        ['Resistencia', 'IP65, lluvia y polvo'],
        ['En la caja', 'Timbre, kit de montaje, plantilla, herramienta para retirarlo y cable puente'],
      ],
      sobre: [
        'El video cuadrado muestra la cara y también el paquete que dejan en el piso.',
        'Hablas con quien está en la puerta desde donde estés.',
        'Siempre encendido: toma la energía del cableado y no hay baterías que cambiar.',
        'Se conecta directo al Wi-Fi, sin aparatos extra.',
      ],
      iconos: [
        {icono: 'cable', titulo: 'Energía por cable', texto: 'Usa el cableado de tu timbre actual. Sin baterías.'},
        {icono: 'video', titulo: 'Video 2K', texto: 'Ves la puerta completa, de arriba abajo.'},
        {icono: 'voz', titulo: 'Voz de doble vía', texto: 'Escuchas y respondes desde el celular.'},
      ],
      video: {
        archivo: 'timbre',
        portada: 'timbre-video',
        alt: 'Una mano oprime el botón del timbre junto a una puerta',
        titulo: 'Tocan y te enteras',
        texto: 'El aviso llega a tu celular. El del video es blanco; el que ofrecemos es negro.',
      },
      destacados: {
        titulo: 'Tu puerta, a la vista',
        tarjetas: true,
        lista: [
          {
            img: 'timbre-persona',
            alt: 'Una mujer se acerca a la puerta y aparece un aviso',
            titulo: 'Detecta personas',
            texto: 'Te avisa cuando alguien se acerca.*',
          },
          {
            img: 'timbre-celular',
            alt: 'Los videos de la puerta en el celular',
            titulo: 'De pies a cabeza',
            texto: 'La imagen cuadrada no corta a nadie.',
          },
          {
            img: 'timbre-noche',
            alt: 'Tres amigos llegan de noche con una pizza',
            titulo: 'También de noche',
            texto: 'Ves quién es aunque haya poca luz.',
          },
          {
            img: 'timbre-pared',
            alt: 'El timbre mojado sobre la pared',
            titulo: 'Hecho para afuera',
            texto: 'Resiste lluvia y polvo (IP65).',
          },
        ],
        nota: '* La detección de personas y guardar los videos en la nube necesitan un plan de Blink, que se paga aparte.',
      },
      antes: {
        titulo: 'Antes de comprarlo',
        lista: [
          [
            'Revisa tu cableado',
            'Funciona con 10 a 24 V CA. Nunca lo conectes directo a 110 V: pídele a un electricista que mida.',
          ],
          [
            'Tu campana actual no sonará',
            'El aviso llega al celular. Para que suene adentro necesitas un Blink Chime o un Alexa compatible, que se compran aparte.',
          ],
          [
            'Uso en Colombia',
            'Blink no incluye a Colombia en su lista oficial de países. Escríbenos antes de pedirlo y lo revisamos contigo.',
          ],
        ],
      },
    },
  },
};

/* Precio de hoy: el de la oferta si está vigente y rebaja de verdad; si no, el normal */
const precioDe = id => {
  const normal = PRECIOS[id] ?? null,
    oferta = OFERTAS[id];
  const hasta = oferta?.hasta ? new Date(oferta.hasta + 'T23:59:59') : null;
  const vigente = oferta && normal > oferta.precio && (!hasta || hasta >= new Date());
  return vigente ? {precio: oferta.precio, antes: normal, hasta} : {precio: normal, antes: null, hasta: null};
};

/* Todos los artículos tienen la misma forma: {clave, nombre, corto, grupo, claves, img, precio, antes, hasta}.
   Los camiones llevan además `color`. Con `detalle`, el artículo tiene su propia página. */
const ARTICULOS = new Map(
  [
    ...Object.entries(CAMIONES).map(([color, corto]) => ({
      clave: claveCamion(color),
      nombre: `Camión contenedor ${corto.toLowerCase()}, 33 cm`,
      corto,
      color,
      resumen: 'De 33 cm, arranca al echarlo atrás. Sin baterías, desde 3 años.',
      grupo: 'camion',
      img: `modelo-${color}`,
      detalle: detalleCamion(color, corto),
      claves: 'tractomula mula carro juguete niño truck king die cast tráiler',
      ...precioDe('camion'),
    })),
    ...Object.entries(PRODUCTOS).map(([id, p]) => ({...p, clave: id, corto: p.nombre, img: id, ...precioDe(id)})),
  ].map(a => [a.clave, a]),
);

export const articulos = () => [...ARTICULOS.values()];
/* null si no existe o ya no se vende */
export const articulo = clave => ARTICULOS.get(clave) ?? null;

/* Preguntas de un artículo con su respuesta directa; la del precio sale de config.js. Las usan la tienda y las páginas para buscadores */
export const preguntasDe = ({antes, precio, detalle: d}) => [
  ...((antes ?? precio)
    ? [
        [
          d.preguntaPrecio,
          `Cuesta $${(antes ?? precio).toLocaleString('es-CO')} pesos colombianos más el envío. Se pide por WhatsApp.`,
        ],
      ]
    : []),
  ...d.preguntas,
];
