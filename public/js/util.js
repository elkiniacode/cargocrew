/* Herramientas pequeñas que comparten los demás módulos. No conoce la tienda. */

export const $ = id => document.getElementById(id);

/* Guarda y lee en este navegador; si está bloqueado, la tienda sigue funcionando. */
export const memoria = {
  leer(clave, porDefecto = null) { try { return JSON.parse(localStorage[clave]) ?? porDefecto; } catch { return porDefecto; } },
  guardar(clave, valor) { try { localStorage[clave] = JSON.stringify(valor); } catch {} },
};

export const pesos = valor => valor ? '$ ' + valor.toLocaleString('es-CO') : 'Precio por WhatsApp';

/* Animación: llama a pintar(valor) en cada cuadro. Se resuelve al terminar. */
export const sinMovimiento = matchMedia('(prefers-reduced-motion:reduce)');
export const frenar = k => 1 - (1 - k) ** 3;
export const acelerar = k => k * k;
export const lineal = k => k;
export const animar = (desde, hasta, ms, curva, pintar) => new Promise(listo => {
  const inicio = performance.now();
  const paso = ahora => {
    const k = Math.min(1, Math.max(0, (ahora - inicio) / ms));
    pintar(desde + (hasta - desde) * curva(k));
    k < 1 ? requestAnimationFrame(paso) : listo();
  };
  requestAnimationFrame(paso);
});
