/* Decide qué vista se ve según la dirección: #producto-dron abre el dron; lo demás, la tienda.
   Así cada anuncio puede llevar directo a un producto y el botón "atrás" funciona. */
const PREFIJO = '#producto-';
export const rutaProducto = id => PREFIJO + id;

export const iniciarRutas = ({alProducto, alaTienda}) => {
  const ir = () => {
    const h = location.hash;
    if (h.startsWith(PREFIJO) && alProducto(h.slice(PREFIJO.length))) return scrollTo({top: 0, behavior: 'instant'});
    alaTienda();
    if (h.length > 1) document.getElementById(h.slice(1))?.scrollIntoView({behavior: 'instant'});
  };
  addEventListener('hashchange', ir);
  ir();
};
