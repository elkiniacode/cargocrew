/* Modo oscuro y aviso de temporada. */
import {$, memoria} from './util.js';

export const iniciarAmbiente = (hoy = new Date()) => {
  const html = document.documentElement,
    oscuro = () => html.dataset.mode === 'dark';
  const botones = document.querySelectorAll('[data-modo]'),
    rotular = () => botones.forEach(b => (b.textContent = oscuro() ? 'Modo claro' : 'Modo oscuro'));
  const cambiar = () => {
    html.dataset.mode = oscuro() ? 'light' : 'dark';
    memoria.guardar('ccMode', html.dataset.mode);
    rotular();
  };
  botones.forEach(b => (b.onclick = cambiar));
  rotular();

  const dia = (hoy.getMonth() + 1) * 100 + hoy.getDate();
  if (dia >= 1201 && dia <= 1224) $('aviso').textContent = 'Regalos de Navidad: pregúntanos si alcanza a llegar';
  else if (dia >= 1225 || dia <= 106)
    $('aviso').textContent = 'Regalos de Reyes: pregúntanos por la entrega en tu ciudad';
};
