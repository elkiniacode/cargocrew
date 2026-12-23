/* LO QUE CAMBIAS TÚ: precios, WhatsApp y descuentos. Nada más depende de tocar el código.
   Precios en pesos y sin puntos. null = "Consultar precio". */

export const WHATSAPP = '573054500511';

/* Déjalo vacío: el servidor pone solo la dirección de Railway, o la de la variable SITE_URL si tienes dominio propio.
   Lo usan las páginas para buscadores e IA y la vista previa al compartir. */
export const DOMINIO = '';

/* `camion` es el precio de un camión de cualquier color. Los paquetes se cotizan por WhatsApp. */
export const PRECIOS = {
  camion: 30000,
  dron: 250000,
  parlante: 90000,
  cargador: 110000,
  camara: 100000,
  timbre: 250000,
};

/* Ofertas reales: precio rebajado y último día. La etiqueta roja, el tachado y "Finaliza mañana" salen solos,
   y al terminar vuelve el precio normal. Necesita el precio normal de arriba.
   Ejemplo: export const OFERTAS = {dron: {precio: 200000, hasta: '2026-12-31'}}; */
export const OFERTAS = {};

/* Juego: descuento de cada zona (de la más cercana a la más lejana) y días de vigencia */
export const DESCUENTOS = [5, 10, 15];
export const VIGENCIA_DIAS = 7;
