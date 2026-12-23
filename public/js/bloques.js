/* Los tres bloques de la tienda: qué lleva cada uno y cómo se ve. Para cambiar un bloque, solo se toca este archivo. */
import {articulo, articulos} from './catalogo.js';
import {abre, cuadro} from './tarjetas.js';
import {etiqueta, precio} from './ofertas.js';
import {rutaProducto} from './rutas.js';
import {$} from './util.js';

const mosaico = (a, clase = '') =>
  abre(
    a,
    `mz ${clase}`,
    `${cuadro(a.img)}<span class="nom">${a.corto}</span>${precio(a.clave)}${etiqueta(a.clave, {invita: true})}`,
  );
const pieza = (img, texto) => `<div class="mz pieza">${cuadro(img)}<span class="nom">${texto}</span></div>`;
const delGrupo = grupo =>
  articulos()
    .filter(a => a.grupo === grupo)
    .map(a => mosaico(a))
    .join('');

const bloque = ({
  id,
  titulo,
  enlace,
  claro,
  dentro,
}) => `<article class="blk${claro ? ' claro' : ''}"${id ? ` id="${id}"` : ''}>
  <header><h2>${titulo}</h2>${enlace ? `<a href="${enlace}" aria-label="Ver más: ${titulo}">›</a>` : ''}</header><div class="cuatro">${dentro}</div></article>`;

export const iniciarBloques = () => {
  $('bloques').innerHTML = [
    {titulo: 'Camiones de 33 cm', enlace: rutaProducto('camion-azul'), dentro: delGrupo('camion')},
    {id: 'grandes', titulo: 'Para los grandes de la casa', claro: true, dentro: delGrupo('grandes')},
    {
      id: 'dron',
      titulo: 'Para volar',
      enlace: rutaProducto('dron'),
      dentro:
        mosaico(articulo('dron'), 'gran') +
        pieza('dron-control', 'Control con soporte para celular') +
        pieza('dron-estuche', 'Estuche para guardarlo'),
    },
  ]
    .map(bloque)
    .join('');
};
