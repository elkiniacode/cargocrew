/* Buscador del encabezado: filtra el catálogo mientras se escribe. Avisa con alElegir(producto). */
import {articulos} from './catalogo.js';
import {pedido} from './pedido.js';
import {$, foto, pesos} from './util.js';

const llano = t =>
  t
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
const cosas = articulos().map(p => ({...p, texto: llano([p.nombre, p.resumen, p.claves].filter(Boolean).join(' '))}));

const buscar = (texto, tipo = '') => {
  /* Quita plural y género: “mulas rojas” encuentra “camión rojo” */
  const palabras = llano(texto)
    .split(/\s+/)
    .filter(Boolean)
    .map(w => (w.length > 3 ? w.replace(/(es|as|os|s|a|o)$/, '') : w));
  return cosas.filter(p => (!tipo || p.grupo === tipo) && palabras.every(w => p.texto.includes(w)));
};

export const iniciarBuscador = ({alElegir}) => {
  const campo = $('b-texto'),
    tipo = $('b-tipo'),
    panel = $('b-panel'),
    lista = $('b-lista'),
    nada = $('b-nada');
  let hallados = [],
    activo = 0;

  const cerrar = () => {
    panel.hidden = true;
    campo.setAttribute('aria-expanded', 'false');
    campo.removeAttribute('aria-activedescendant');
  };
  const marcar = i => {
    activo = (i + hallados.length) % hallados.length;
    [...lista.children].forEach((li, n) => li.setAttribute('aria-selected', n === activo));
    campo.setAttribute('aria-activedescendant', 'b-' + activo);
    lista.children[activo].scrollIntoView({block: 'nearest'});
  };
  const abrir = () => {
    hallados = buscar(campo.value, tipo.value);
    lista.innerHTML = hallados
      .map(
        (p, i) =>
          `<li role="option" id="b-${i}" data-i="${i}"><img src="${foto(p.img)}" alt=""><b>${p.nombre}</b><span>${pesos(p.precio)}</span></li>`,
      )
      .join('');
    nada.hidden = hallados.length > 0;
    if (!hallados.length) {
      nada.textContent = `No tenemos “${campo.value.trim()}” en la página. `;
      const a = document.createElement('a');
      a.href = pedido.enlacePregunta(campo.value.trim());
      a.textContent = 'Pregúntanos por WhatsApp';
      nada.append(a);
    }
    panel.hidden = false;
    campo.setAttribute('aria-expanded', 'true');
    if (hallados.length) marcar(0);
  };
  const elegir = i => {
    const p = hallados[i];
    if (!p) return;
    cerrar();
    campo.value = '';
    campo.blur();
    alElegir(p);
  };

  campo.oninput = campo.onfocus = abrir;
  tipo.onchange = () => {
    campo.focus();
    abrir();
  };
  campo.onkeydown = e => {
    if (e.key === 'Escape') {
      cerrar();
      return;
    }
    const d = {ArrowDown: 1, ArrowUp: -1}[e.key];
    if (!d) return;
    e.preventDefault();
    panel.hidden ? abrir() : hallados.length && marcar(activo + d);
  };
  $('busca').onsubmit = e => {
    e.preventDefault();
    if (panel.hidden) {
      campo.focus();
      abrir();
    } else elegir(activo);
  };
  lista.onpointerdown = e => e.preventDefault(); /* que el campo no pierda el foco antes del clic */
  lista.onclick = e => {
    const li = e.target.closest('li');
    if (li) elegir(+li.dataset.i);
  };
  document.addEventListener('pointerdown', e => {
    if (!e.target.closest('#busca')) cerrar();
  });
  $('busca').addEventListener('focusout', e => {
    if (e.relatedTarget && !$('busca').contains(e.relatedTarget)) cerrar();
  });
};
