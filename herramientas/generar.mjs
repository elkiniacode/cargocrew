/* Genera lo que leen los buscadores y las IA, que casi nunca ejecutan JavaScript:
   productos/*.html, la lista de precios y los datos estructurados de index.html, robots.txt y sitemap.xml.
   Corre solo con `npm run dev` y en cada despliegue de Railway. A mano:   npm run generar
   {{SITE_URL}} lo reemplaza server.js por la dirección pública. */
import {mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {articulos, preguntasDe} from '../public/js/catalogo.js';
import {CHATGPT_ADS, DOMINIO, GOOGLE_ADS, WHATSAPP} from '../public/js/config.js';

const raiz = new URL('../public/', import.meta.url);
const escribir = (ruta, texto) => writeFileSync(new URL(ruta, raiz), texto);
const pesos = n => '$ ' + n.toLocaleString('es-CO');
const atributo = t => t.replaceAll('&', '&amp;').replaceAll('"', '&quot;');
const url = ruta => `${DOMINIO || '{{SITE_URL}}'}/${ruta}`;
const datos = o => `<script type="application/ld+json">${JSON.stringify({'@context': 'https://schema.org', ...o}).replaceAll('<', '\\u003c')}</script>`;
const chat = texto => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}`;

/* La de Google va en el HTML y no desde un módulo, para que la encuentre al revisar la página */
const etiquetas = base => [
  (GOOGLE_ADS.id || CHATGPT_ADS.id) && `<script src="${base}js/etiquetas.js" data-google="${GOOGLE_ADS.id}" data-chatgpt="${CHATGPT_ADS.id}"></script>`,
  GOOGLE_ADS.id && `<script async src="https://www.googletagmanager.com/gtag/js?id=${GOOGLE_ADS.id}"></script>`,
].filter(Boolean).join('\n');

/* Una página por producto; los cuatro camiones comparten la suya */
const paginas = articulos()
  .filter((a, i, todos) => todos.findIndex(b => b.grupo === 'camion' && a.grupo === 'camion') === i || a.grupo !== 'camion')
  .map(a => ({...a, archivo: a.color ? 'camion' : a.clave, titulo: a.detalle.titulo, normal: a.antes ?? a.precio}));

const TIENDA = {'@type': 'OnlineStore', name: 'Cargo Crew', url: url(''), logo: url('img/logo.webp'), telephone: `+${WHATSAPP}`, address: {'@type': 'PostalAddress', addressLocality: 'Bogotá', addressCountry: 'CO'}};
const faq = pares => ({'@type': 'FAQPage', mainEntity: pares.map(([q, r]) => ({'@type': 'Question', name: q, acceptedAnswer: {'@type': 'Answer', text: r}}))});
const ficha = p => ({
  '@type': 'Product',
  name: p.titulo,
  description: `${p.detalle.sub} ${p.resumen}`,
  brand: p.detalle.marca && {'@type': 'Brand', name: p.detalle.marca.split(',')[0]},
  image: url(`img/${p.img}.webp`),
  color: p.color ? 'Azul, rojo, negro y gris, amarillo' : p.detalle.color,
  offers: p.normal ? {'@type': 'Offer', price: p.normal, priceCurrency: 'COP', url: url(`productos/${p.archivo}.html`), seller: {'@type': 'OnlineStore', name: 'Cargo Crew'}} : undefined,
});

const pagina = p => {
  const d = p.detalle, preguntas = preguntasDe(p), notas = d.antes?.lista ?? [];
  const resumen = `${d.sub} ${p.normal ? `Cuesta ${pesos(p.normal)} más envío.` : ''}`.trim();
  return `<!DOCTYPE html>
<html lang="es-CO">
<head>
<meta charset="utf-8">
${etiquetas('../')}
<title>${p.titulo} | Cargo Crew</title>
<meta name="description" content="${atributo(resumen)}">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta property="og:type" content="product"><meta property="og:locale" content="es_CO"><meta property="og:title" content="${atributo(p.titulo)}"><meta property="og:description" content="${atributo(resumen)}">
<meta property="og:image" content="${url(`img/${p.img}.webp`)}"><link rel="canonical" href="${url(`productos/${p.archivo}.html`)}">
<link rel="icon" href="../favicon.png" type="image/png">
${['ds/tokens/colors', 'css/fuentes', 'css/base', 'css/oferta', 'css/tienda', 'css/producto'].map(c => `<link rel="stylesheet" href="../${c}.css">`).join('\n')}
<script src="../js/modo-inicial.js"></script>
${datos(ficha(p))}
${datos(faq(preguntas))}
</head>
<body>
<header class="barra"><div class="w"><a href="../index.html"><img src="../img/logo.webp" alt="Cargo Crew, inicio" width="94" height="52"></a></div></header>
<main id="producto" class="w">
  <nav class="migas" aria-label="Ruta"><a href="../index.html">← Ir a la tienda</a><span>${p.titulo}</span></nav>
  <div class="ficha una">
    <div class="foto"><img src="../img/${p.img}.webp" alt="${atributo(d.fotos[0].alt)}"></div>
    <div class="datos">
      <h1>${p.titulo}</h1><p class="sub">${d.sub}</p>${d.marca ? `<p class="marca">Marca: ${d.marca}</p>` : ''}
      <div class="precio">${p.normal ? `<span class="pr">${pesos(p.normal)}</span>` : ''}</div>
      <div class="compra"><a class="b rojo" href="../index.html#producto-${p.clave}">Comprar en la tienda</a><a class="b wa" href="${chat(`Hola, Cargo Crew. Quiero saber más sobre: ${p.titulo}.`)}">Preguntar por WhatsApp</a></div>
      <table><tbody>${d.ficha.filter(([k]) => !(p.color && k === 'Color')).map(([k, v]) => `<tr><th scope="row">${k}</th><td>${v}</td></tr>`).join('')}${p.color ? '<tr><th scope="row">Colores</th><td>Azul, rojo, negro y gris, amarillo</td></tr>' : ''}</tbody></table>
      <h2>Sobre este producto</h2><ul class="lista">${d.sobre.map(t => `<li>${t}</li>`).join('')}</ul>
    </div>
  </div>
  <section class="mas"><h2>Preguntas frecuentes</h2><div class="dudas">${preguntas.map(([q, r]) => `<div><h3>${q}</h3><p>${r}</p></div>`).join('')}</div></section>
  ${notas.length ? `<section class="mas antes"><h2>${d.antes.titulo}</h2><ul>${notas.map(([t, x]) => `<li><b>${t}</b>${x}</li>`).join('')}</ul></section>` : ''}
  <section class="mas"><h2>Otros productos</h2><ul class="lista">${paginas.filter(o => o !== p).map(o => `<li><a href="${o.archivo}.html">${o.titulo}</a>${o.normal ? `, ${pesos(o.normal)}` : ''}</li>`).join('')}</ul></section>
</main>
<script type="module" src="../js/pagina.js"></script>
</body>
</html>
`;
};

mkdirSync(new URL('productos/', raiz), {recursive: true});
paginas.forEach(p => escribir(`productos/${p.archivo}.html`, pagina(p)));

/* index.html: solo cambia lo que está entre las marcas GENERADO */
const TRAMOS = [['Regalos de menos de $ 50.000', 0, 5e4], ['Regalos de $ 50.000 a $ 150.000', 5e4, 15e4], ['Regalos de más de $ 150.000', 15e4, Infinity]];
const ideas = `<section class="ideas" id="ideas"><div class="w"><h2>Qué regalar según tu presupuesto</h2><div class="tres">${TRAMOS.map(([titulo, min, max]) => {
  const lista = paginas.filter(p => p.normal >= min && p.normal < max);
  return lista.length ? `
  <div><h3>${titulo}</h3><ul>${lista.map(p => `<li><a href="productos/${p.archivo}.html" data-producto="${p.clave}"><b>${p.titulo}</b><span>${pesos(p.normal)}</span><small>${p.resumen}</small></a></li>`).join('')}</ul></div>` : '';
}).join('')}
</div></div></section>`;
let index = readFileSync(new URL('index.html', raiz), 'utf8');
const generales = [...index.matchAll(/<div><h3>(¿.*?)<\/h3><p>(.*?)<\/p><\/div>/g)].map(m => [m[1], m[2]]);
const frase = 'Tienda en Bogotá de camiones de juguete y regalos para grandes: dron, parlante, cargador solar, cámara y timbre con video. Pides por WhatsApp.';
const cabeza = [
  `<meta name="description" content="${frase}">`,
  `<meta property="og:type" content="website"><meta property="og:locale" content="es_CO"><meta property="og:title" content="Cargo Crew juguetes y regalos"><meta property="og:description" content="${frase}">`,
  `<meta property="og:url" content="${url('')}"><meta property="og:image" content="${url('img/compartir.jpg')}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image"><link rel="canonical" href="${url('')}">`,
  datos({...TIENDA, description: frase}),
  datos({'@type': 'ItemList', name: 'Productos de Cargo Crew', itemListElement: paginas.map((p, i) => ({'@type': 'ListItem', position: i + 1, item: ficha(p)}))}),
  datos(faq(generales)),
].join('\n');
const poner = (marca, texto) => {
  const zona = new RegExp(`(<!-- GENERADO:${marca} -->\\n)[\\s\\S]*?(<!-- /GENERADO:${marca} -->)`);
  if (!zona.test(index)) throw new Error(`Falta la marca GENERADO:${marca} en index.html`);
  index = index.replace(zona, (_, a, b) => `${a}${texto}\n${b}`);
};
poner('ideas', ideas);
poner('cabeza', cabeza);
poner('etiquetas', etiquetas(''));
escribir('index.html', index);

/* Buscadores e IA pueden leer toda la tienda */
const BOTS = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'PerplexityBot', 'Perplexity-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'Google-Extended', 'Googlebot', 'Bingbot'];
escribir('robots.txt', `${[...BOTS, '*'].map(b => `User-agent: ${b}`).join('\n')}\nAllow: /\n\nSitemap: ${url('sitemap.xml')}\n`);
escribir('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['', ...paginas.map(p => `productos/${p.archivo}.html`)].map(r => `  <url><loc>${url(r)}</loc></url>`).join('\n')}\n</urlset>\n`);
console.log(`${paginas.length} páginas de producto, ${generales.length} preguntas generales.`);
