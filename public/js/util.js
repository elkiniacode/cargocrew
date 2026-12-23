/* Herramientas pequeñas que comparten los demás módulos. No conoce la tienda. */

export const $ = id => document.getElementById(id);

/* Guarda y lee en este navegador; si está bloqueado, la tienda sigue funcionando. */
export const memoria = {
  leer(clave, porDefecto = null) {
    try {
      return JSON.parse(localStorage[clave]) ?? porDefecto;
    } catch {
      return porDefecto;
    }
  },
  guardar(clave, valor) {
    try {
      localStorage[clave] = JSON.stringify(valor);
    } catch {}
  },
};

export const foto = img => `img/${img}.webp`;
export const diaYMes = fecha => new Date(fecha).toLocaleDateString('es-CO', {day: 'numeric', month: 'long'});

/* Cierra un diálogo al tocar afuera, un [data-cerrar] o, si se indica, otro selector */
export const cerrable = (dialogo, tambien = '[data-cerrar]') =>
  dialogo.addEventListener('click', e => {
    if (e.target === dialogo || e.target.closest(`[data-cerrar], ${tambien}`)) dialogo.close();
  });

export const pesos = valor => (valor ? '$\u00a0' + valor.toLocaleString('es-CO') : 'Consultar precio');

/* Ahorro de datos o poca memoria: sin 3D ni videos que arrancan solos */
export const equipoLiviano = () => !!navigator.connection?.saveData || navigator.deviceMemory <= 2;

/* Animación: llama a pintar(valor) en cada cuadro. Se resuelve al terminar. */
export const sinMovimiento = matchMedia('(prefers-reduced-motion:reduce)');
export const frenar = k => 1 - (1 - k) ** 3;
export const lineal = k => k;
export const animar = (desde, hasta, ms, curva, pintar) =>
  new Promise(listo => {
    const inicio = performance.now();
    const paso = ahora => {
      const k = Math.min(1, Math.max(0, (ahora - inicio) / ms));
      pintar(desde + (hasta - desde) * curva(k));
      k < 1 ? requestAnimationFrame(paso) : listo();
    };
    requestAnimationFrame(paso);
  });
