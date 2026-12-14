// Piezas comunes de las plantillas: estructura y dibujo, sin textos.
// Los textos llegan siempre desde fuente/contenido.mjs.

import { sitio, ejemplo, conversacion, avisoLegal } from '../contenido.mjs';

// Escapa texto para meterlo en HTML.
export const esc = (s) => String(s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// El aviso legal se publica (y se enlaza) solo cuando tiene todos los datos del titular y todos los textos.
export const avisoLegalListo = () =>
  avisoLegal.titular.campos.every((c) => c.valor) && avisoLegal.apartados.every((ap) => ap.texto);

export const mailtoDemo = () =>
  `mailto:${sitio.demo.correo}?subject=${encodeURIComponent(sitio.demo.asunto)}`;

// ---------------------------------------------------------------------------
// Iconos (dibujos propios de la maqueta). Todos decorativos: aria-hidden.
// ---------------------------------------------------------------------------

const svg = (attrs, cuerpo) => `<svg ${attrs} aria-hidden="true" focusable="false">${cuerpo}</svg>`;

export const iconos = {
  whatsapp: () => svg('width="18" height="18" viewBox="0 0 24 24"', '<path d="M12 3C7 3 3 6.6 3 11c0 2.4 1.2 4.5 3.1 6L5 21l4.3-2.1c.9.2 1.8.3 2.7.3 5 0 9-3.6 9-8.1S17 3 12 3z" fill="#fff"/><circle cx="8.3" cy="11" r="1.3" fill="var(--wa-verde)"/><circle cx="12" cy="11" r="1.3" fill="var(--wa-verde)"/><circle cx="15.7" cy="11" r="1.3" fill="var(--wa-verde)"/>'),
  casa: () => svg('width="17" height="17" viewBox="0 0 24 24"', '<path d="M12 3.2L3 10.6V20a1 1 0 0 0 1 1h5.5v-6h5v6H20a1 1 0 0 0 1-1v-9.4z" fill="#fff"/>'),
  atras: () => svg('class="wa-atras" width="10" height="16" viewBox="0 0 10 16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"', '<path d="M8 2L2 8l6 6"/>'),
  agencia: () => svg('width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"', '<path d="M3 11l9-7 9 7"/><path d="M6 10v9h12v-9"/>'),
  video: () => svg('class="wa-accion" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"', '<rect x="2" y="6" width="14" height="12" rx="2"/><path d="M16 10l6-3v10l-6-3"/>'),
  llamada: () => svg('class="wa-accion" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"', '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/>'),
  microfono: () => svg('width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"', '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>'),
  check: (clase = '') => svg(`class="icono-check ${clase}" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"`, '<path d="M20 6L9 17l-5-5"/>'),
  cruz: () => svg('class="icono-cruz" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"', '<path d="M6 6l12 12M18 6L6 18"/>'),
  calendarioLinea: () => svg('width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"', '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>'),
  euro: () => svg('width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"', '<path d="M17 7a6 6 0 1 0 0 10M4 10h9M4 14h9"/>'),
  servidor: () => svg('width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"', '<rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="13" width="18" height="7" rx="2"/><path d="M7 7.5h.01M7 16.5h.01M11 7.5h6M11 16.5h6"/>'),
  escudo: () => svg('width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"', '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>'),
  mensaje: () => svg('width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"', '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-5A8 8 0 1 1 21 12z"/>'),
  persona: () => svg('width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"', '<path d="M4 21v-2a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v2"/><circle cx="12" cy="7" r="4"/>'),
  conversacion: () => svg('width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"', '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>'),
  actualizar: () => svg('width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"', '<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>'),
};

// ---------------------------------------------------------------------------
// Fotos: WebP con JPG de respaldo. `ruta` va sin extensión. Son ilustrativas (alt vacío): el texto
// de al lado ya dice quién es o qué es.
// ---------------------------------------------------------------------------

export function foto(ruta, { ancho, alto, clase = '' }) {
  return `<picture${clase ? ` class="${clase}"` : ''}><source srcset="${esc(ruta)}.webp" type="image/webp"><img src="${esc(ruta)}.jpg" alt="" width="${ancho}" height="${alto}" loading="lazy" decoding="async"></picture>`;
}

// ---------------------------------------------------------------------------
// Personas: foto si la hay; debajo, la silueta dibujada (se ve si no hay foto o si falla).
// ---------------------------------------------------------------------------

export function avatar(clave, tamano = 38) {
  const p = ejemplo.personas[clave];
  const silueta = svg(`class="avatar-silueta" width="${tamano}" height="${tamano}" viewBox="0 0 40 40"`,
    '<circle cx="20" cy="20" r="20" class="avatar-fondo"/><circle cx="20" cy="16" r="7" class="avatar-figura"/><path d="M6 36c2-8 8-11 14-11s12 3 14 11" class="avatar-figura"/>');
  const imagen = p.foto ? foto(p.foto, { ancho: tamano, alto: tamano }) : '';
  return `<span class="avatar avatar--${clave}" style="--avatar:${tamano}px">${silueta}${imagen}</span>`;
}

// ---------------------------------------------------------------------------
// WhatsApp
// ---------------------------------------------------------------------------

// Burbujas de una lista de mensajes. `leidos` decide el color de los ticks del cliente.
export function burbujas(ids, { leidos = true, hoy = false } = {}) {
  const partes = [];
  if (hoy) partes.push(`<span class="wa-dia">${esc(sitio.whatsapp.hoy)}</span>`);
  for (const id of ids) {
    const m = conversacion[id];
    if (!m) throw new Error(`Mensaje inexistente: ${id}`);
    const lado = m.de === 'cliente' ? 'wa-msg--cliente' : 'wa-msg--agencia';
    const ticks = m.de === 'cliente'
      ? ` <span class="wa-ticks${leidos ? ' wa-ticks--leidos' : ''}">✓✓</span>`
      : '';
    partes.push(`<p class="wa-msg ${lado}">${esc(m.texto)}<span class="wa-hora">${esc(m.hora)}${ticks}</span></p>`);
  }
  return partes.join('\n');
}

// Cabecera del chat con el nombre de la agencia y su estado.
// `dinamico`: el estado lo cambia historia.js («escribiendo…» / «en línea»); los dos textos viajan en data-*.
export function cabeceraChat(estado, { escribiendo = false, acciones = false, dinamico = false } = {}) {
  const datos = dinamico
    ? ` data-estado data-escribiendo="${esc(sitio.whatsapp.escribiendo)}" data-en-linea="${esc(sitio.whatsapp.enLinea)}"`
    : '';
  return `<div class="wa-cabecera">
${iconos.atras()}
<span class="wa-logo">${iconos.agencia()}</span>
<span class="wa-nombre"><strong>${esc(ejemplo.agencia)}</strong><span class="wa-estado${escribiendo ? ' wa-estado--escribiendo' : ''}"${datos}>${esc(estado)}</span></span>
${acciones ? iconos.video() + iconos.llamada() : ''}
</div>`;
}

export function barraMensaje() {
  return `<div class="wa-barra"><span class="wa-campo">${esc(sitio.whatsapp.mensaje)}</span><span class="wa-micro">${iconos.microfono()}</span></div>`;
}

// ---------------------------------------------------------------------------
// Estructura común: <head>, cabecera y pie
// ---------------------------------------------------------------------------

export function head({ titulo, descripcion, ruta, indexar = true }) {
  const url = sitio.url + ruta;
  return `<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(titulo)}</title>
<meta name="description" content="${esc(descripcion)}">
${indexar ? '' : '<meta name="robots" content="noindex">\n'}<link rel="canonical" href="${esc(url)}">
<meta property="og:type" content="website">
<meta property="og:locale" content="es_ES">
<meta property="og:site_name" content="${esc(sitio.nombre)}">
<meta property="og:title" content="${esc(titulo)}">
<meta property="og:description" content="${esc(descripcion)}">
<meta property="og:url" content="${esc(url)}">
<meta property="og:image" content="${esc(sitio.url + sitio.compartir.imagen)}">
<meta property="og:image:width" content="${sitio.compartir.ancho}">
<meta property="og:image:height" content="${sitio.compartir.alto}">
<meta property="og:image:alt" content="${esc(sitio.compartir.alt)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#F7F6F2">
<link rel="icon" href="/recursos/img/icono.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/recursos/img/icono-apple.png">
<link rel="preload" href="/recursos/fuentes/Inter-web.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/recursos/css/web.css">
</head>`;
}

export function marca(clase = '') {
  return `<span class="marca-k ${clase}" aria-hidden="true">K</span>`;
}

export function cabecera({ conNavegacion = true } = {}) {
  const nav = conNavegacion
    ? `<nav class="cabecera-nav" aria-label="Secciones">
${sitio.navegacion.map((n) => `<a href="${n.ancla}">${esc(n.texto)}</a>`).join('\n')}
</nav>`
    : '';
  return `<a class="saltar" href="#contenido">${esc(sitio.saltar)}</a>
<header class="cabecera">
<div class="wrap cabecera-fila">
<a class="logo" href="/">${marca()}${esc(sitio.nombre)}</a>
${nav}
<div class="cabecera-acciones">
${sitio.acceso.url ? `<a class="cabecera-acceso" href="${esc(sitio.acceso.url)}">${esc(sitio.acceso.texto)}<span class="solo-ancho"> ${esc(sitio.acceso.complemento)}</span></a>\n` : ''}<a class="boton boton--pequeno" href="${mailtoDemo()}">${esc(sitio.demo.texto)}</a>
</div>
</div>
</header>`;
}

export function pie() {
  return `<footer class="pie">
<div class="wrap pie-fila">
<div class="pie-marca">${marca('marca-k--pie')}<span><strong>${esc(sitio.nombre)}</strong> · ${esc(sitio.lema)}</span></div>
<nav class="pie-enlaces" aria-label="Enlaces del pie">
${sitio.acceso.url ? `<a href="${esc(sitio.acceso.url)}">${esc(`${sitio.acceso.texto} ${sitio.acceso.complemento}`)}</a>\n` : ''}${avisoLegalListo() ? `<a href="${esc(sitio.avisoLegal.url)}">${esc(sitio.avisoLegal.texto)}</a>\n` : ''}<a href="${esc(sitio.privacidad.url)}">${esc(sitio.privacidad.texto)}</a>
<a href="mailto:${esc(sitio.correo)}">${esc(sitio.correo)}</a>
</nav>
<span>${esc(sitio.pie.copyright)}</span>
</div>
</footer>`;
}

export function pagina({ head: h, cuerpo, scripts = '' }) {
  return `<!doctype html>
<html lang="${sitio.idioma}">
${h}
<body>
${cuerpo}
${scripts}
</body>
</html>
`;
}
