// Plantilla del aviso legal. Los datos del titular llegan desde contenido.mjs;
// mientras falte alguno, se muestra «Pendiente», la página no se indexa y no se publica (ver generar.mjs).

import { avisoLegal as a } from '../contenido.mjs';
import { esc, head, cabecera, pie, pagina, avisoLegalListo } from './comun.mjs';

const valor = (v) => (v
  ? esc(v)
  : `<span class="pendiente">${esc(a.textoPendiente)}</span>`);

export function avisoLegal() {
  const listo = avisoLegalListo();
  return pagina({
    head: head({ titulo: a.tituloPagina, descripcion: a.descripcion, ruta: '/aviso-legal/', indexar: listo }),
    cuerpo: `${cabecera({ conNavegacion: false })}
<main id="contenido" class="wrap legal">
<h1 class="h2">${esc(a.titulo)}</h1>
${!listo ? `<p class="legal-nota">${esc(a.notaPendiente)}</p>` : ''}
<h2>${esc(a.titular.titulo)}</h2>
<dl class="legal-datos">
${a.titular.campos.map((c) => `<dt>${esc(c.etiqueta)}</dt><dd>${valor(c.valor)}</dd>`).join('\n')}
</dl>
${a.apartados.map((ap) => `<h2>${esc(ap.titulo)}</h2>
<p>${valor(ap.texto)}</p>${ap.enlace ? `\n<p><a href="${esc(ap.enlace.url)}">${esc(ap.enlace.texto)}</a></p>` : ''}`).join('\n')}
<p class="legal-volver"><a href="/">${esc(a.volver)}</a></p>
</main>
${pie()}`,
  });
}
