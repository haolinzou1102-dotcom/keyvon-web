// Plantilla de la portada (index.html). Solo estructura: los textos vienen de contenido.mjs.

import { sitio, portada, ejemplo } from '../contenido.mjs';
import {
  esc, iconos, avatar, foto, burbujas, cabeceraChat, barraMensaje, head, cabecera, pie, pagina, mailtoDemo,
} from './comun.mjs';

const { hero, historia, comparacion, funciones, confianza, aTuManera, demo } = portada;
const persona = (clave) => ejemplo.personas[clave].nombre;

// Contadores de la Bandeja (te necesitan, esperan, se enfrían, al día).
function contadores(lista, clase = '') {
  return `<div class="contadores ${clase}">
${lista.map((c) => `<div class="contador contador--${c.tono}"><strong>${esc(c.numero)}</strong><span>${esc(c.texto)}</span></div>`).join('\n')}
</div>`;
}

// Teléfono con WhatsApp. `contenido` es lo que va en la zona de mensajes.
function telefono({ clase, estado, escribiendo = false, dinamico = false, contenido }) {
  return `<div class="telefono ${clase}">
<div class="telefono-pantalla wa-fondo">
<span class="telefono-isla"></span>
${cabeceraChat(estado, { escribiendo, acciones: dinamico, dinamico })}
${contenido}
${barraMensaje()}
</div>
</div>`;
}

// ---------------------------------------------------------------------------
// Portada
// ---------------------------------------------------------------------------

function ventaja(v) {
  let icono;
  if (v.icono === 'calendario') {
    icono = `<span class="ventaja-icono ventaja-icono--calendario"><span>${esc(v.calendario.dia)}</span><strong>${esc(v.calendario.numero)}</strong></span>`;
  } else {
    icono = `<span class="ventaja-icono ventaja-icono--${v.icono}">${iconos[v.icono]()}</span>`;
  }
  return `<li class="ventaja">${icono}${esc(v.texto)}</li>`;
}

function seccionHero() {
  const b = hero.bandeja;
  return `<section id="top" class="wrap hero" aria-labelledby="hero-titulo">
<div class="hero-texto">
<span class="etiqueta-pildora">${esc(hero.etiqueta)}</span>
<h1 id="hero-titulo" class="h1">${hero.titulo.map(esc).join('<br>')}</h1>
<p class="hero-entradilla">${esc(hero.texto)}</p>
<ul class="ventajas">
${hero.ventajas.map(ventaja).join('\n')}
</ul>
<div class="hero-botones">
<a class="boton boton--grande" href="${mailtoDemo()}">${esc(sitio.demo.texto)}</a>
<a class="boton boton--secundario" href="${hero.botonSecundario.ancla}">${esc(hero.botonSecundario.texto)}</a>
</div>
<p class="hero-confianza">${esc(hero.confianza)}</p>
</div>
<figure class="hero-arte">
<div class="hero-bandeja" aria-hidden="true">
<div class="ventana">
<div class="ventana-barra"><span></span><span></span><span></span><em>${esc(b.titulo)}</em></div>
<div class="hero-bandeja-cuerpo">
${contadores(b.contadores, 'contadores--hero')}
${b.clientes.map((c) => `<div class="fila-cliente">${avatar(c.persona, 28)}<div><strong>${esc(persona(c.persona))}</strong><span class="tono-${c.tono}">${esc(c.estado)}</span></div></div>`).join('\n')}
</div>
</div>
<p class="hero-aviso hero-aviso--respuesta"><span class="punto-verde"></span>${esc(hero.avisoRespuesta)}</p>
</div>
${telefono({
    clase: 'telefono--hero',
    estado: sitio.whatsapp.enLinea,
    contenido: `<div class="wa-chat">\n${burbujas(hero.mensajes, { leidos: true, hoy: true })}\n</div>`,
  })}
<p class="hero-aviso hero-aviso--visita" aria-hidden="true">${iconos.calendarioLinea()}${esc(hero.avisoVisita)}</p>
<figcaption class="aviso-ejemplo"><span>${esc(sitio.avisoEjemplo)}.</span> <span>${esc(sitio.avisoFiccion)}</span></figcaption>
</figure>
</section>`;
}

// ---------------------------------------------------------------------------
// Historia de Laura
// ---------------------------------------------------------------------------

function panel(p) {
  const titulo = `<span class="panel-titulo">${esc(p.titulo)}</span>`;
  switch (p.tipo) {
    case 'nuevo':
      return `${titulo}
<div class="tarjeta-panel tarjeta-cliente">${avatar(p.persona)}<div><strong>${esc(p.linea1)}</strong><span>${esc(p.linea2)}</span></div></div>
<p class="panel-nota panel-nota--morada">${esc(p.nota)}</p>`;
    case 'gestionado':
      return `${titulo}
<div class="tarjeta-panel tarjeta-cliente">${avatar(p.persona)}<div><strong>${esc(p.linea1)}</strong><span>${esc(p.linea2)}</span></div><em class="insignia">${esc(p.insignia)}</em></div>
<p class="panel-ok">${iconos.check()}${esc(p.nota)}</p>`;
    case 'ficha':
      return `${titulo}
<div class="tarjeta-panel ficha">
<div class="ficha-imagen">${dibujoFinca()}${ejemplo.inmueble.fotos.map((r) => foto(r, { ancho: 240, alto: 100, clase: 'ficha-foto' })).join('')}</div>
<div class="ficha-datos">
<div class="ficha-cabecera"><strong>${esc(p.cabecera)}</strong><strong class="ficha-precio">${esc(p.precio)}</strong></div>
${p.filas.map((f) => `<div class="ficha-fila ficha-fila--${f.tono}"><span>${esc(f.etiqueta)}</span><strong>${esc(f.valor)}</strong></div>`).join('\n')}
</div>
</div>`;
    case 'oferta':
      return `${titulo}
<div class="tarjeta-panel tarjeta-grupo">
<div class="grupo-cabecera">${esc(p.grupo)}</div>
<div class="tarjeta-cliente">${avatar(p.persona)}<div><strong>${esc(p.linea1)}</strong><span class="tono-rojo">${esc(p.linea2)}</span><small>${esc(p.linea3)}</small></div></div>
</div>
<p class="panel-nota">${esc(p.nota)}</p>`;
    case 'agenda':
      return `${titulo}
<div class="tarjeta-panel agenda">
${p.filas.map((f) => `<div class="agenda-fila"><span class="agenda-hora">${esc(f.hora)}</span><div class="bloque bloque--${f.tipo}">${f.detalle ? `<strong>${esc(f.texto)}</strong><br>${esc(f.detalle)}` : esc(f.texto)}</div></div>`).join('\n')}
</div>
<p class="panel-nota">${esc(p.nota)}</p>`;
    case 'resumen':
      return `${titulo}
${contadores(p.contadores, 'contadores--panel')}
<div class="tarjeta-panel resumen"><span class="resumen-titulo">${esc(p.resumenTitulo)}</span><p>${esc(p.resumen)}</p></div>
<p class="boton-falso">${iconos.check()}${esc(p.boton)}</p>`;
    default:
      throw new Error(`Panel desconocido: ${p.tipo}`);
  }
}

// Dibujo de la finca: queda debajo de las fotos y se ve si no hay fotos o si fallan.
function dibujoFinca() {
  const ventanas = [58, 98, 138, 178, 218];
  return `<svg class="finca-dibujo" viewBox="0 0 300 84" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><rect width="300" height="84" fill="#CFE3F2"/><rect x="40" y="10" width="220" height="74" fill="#E7D7C1"/><g fill="#7A8CA0">${[20, 50].map((y) => ventanas.map((x) => `<rect x="${x}" y="${y}" width="22" height="16"/>`).join('')).join('')}</g><g stroke="#3D4250" stroke-width="2"><path d="${[38, 68].map((y) => ventanas.map((x) => `M${x - 4} ${y}h30`).join('')).join('')}"/></g></svg>`;
}

function paso(p, i) {
  const n = i + 1;
  const w = p.whatsapp;
  return `<li class="paso" id="paso-${n}" data-paso="${n}">
<div class="paso-texto">
<span class="paso-etiqueta">${esc(p.etiqueta)}</span>
<h3 class="paso-titulo">${esc(p.titulo)}</h3>
<p class="paso-descripcion">${esc(p.texto)}</p>
<ul class="paso-puntos">
${p.puntos.map((pt) => `<li>${iconos.check()}${esc(pt)}</li>`).join('\n')}
</ul>
</div>
<div class="paso-chat wa-fondo" data-capa="chat" data-escribiendo="${w.escribiendo}">
<span class="paso-chat-etiqueta">${esc(sitio.avisoEjemplo)}</span>
<div class="wa-chat">
${burbujas(w.mensajes, { leidos: w.ticksLeidos, hoy: w.separadorHoy })}
</div>
</div>
<div class="paso-panel" data-capa="panel">
${panel(p.panel)}
</div>
</li>`;
}

function seccionHistoria() {
  return `<section id="como" class="seccion seccion--blanca seccion--historia" aria-labelledby="como-titulo">
<div class="wrap">
<header class="seccion-intro">
<span class="seccion-etiqueta">${esc(historia.etiqueta)}</span>
<h2 id="como-titulo" class="h2">${esc(historia.titulo)}</h2>
<p class="aviso-ficcion">${esc(sitio.avisoFiccion)}</p>
</header>
<div class="historia" data-historia>
<ol class="pasos">
${historia.pasos.map(paso).join('\n')}
</ol>
<div class="escenario" hidden>
<div class="escenario-caja">
<span class="escenario-ejemplo">${esc(sitio.avisoEjemplo)}</span>
${telefono({
    clase: 'telefono--historia',
    estado: sitio.whatsapp.enLinea,
    dinamico: true,
    contenido: '<div class="wa-capas"></div>',
  })}
<div class="mcap" aria-hidden="true"><span class="mcap-etiqueta"></span><strong class="mcap-titulo"></strong><span class="mcap-texto"></span></div>
<div class="panel-capas"></div>
</div>
</div>
</div>
</div>
</section>`;
}

// ---------------------------------------------------------------------------
// Resto de secciones
// ---------------------------------------------------------------------------

function seccionComparacion() {
  return `<section class="wrap seccion" aria-labelledby="comparacion-titulo">
<h2 id="comparacion-titulo" class="h2 h2--centrado">${comparacion.titulo.map(esc).join('<br>')}</h2>
<div class="g2 comparacion">
<div class="comparacion-caja comparacion-caja--malo">
<h3>${esc(comparacion.malo.titulo)}</h3>
<ul>${comparacion.malo.puntos.map((m) => `<li>${iconos.cruz()}${esc(m)}</li>`).join('')}</ul>
</div>
<div class="comparacion-caja comparacion-caja--bueno">
<h3>${esc(comparacion.bueno.titulo)}</h3>
<ul>${comparacion.bueno.puntos.map((b) => `<li>${iconos.check()}${esc(b)}</li>`).join('')}</ul>
</div>
</div>
</section>`;
}

function ilustracion(f) {
  switch (f.ilustracion) {
    case 'bandeja':
      return contadores(f.contadores, 'contadores--mini');
    case 'control':
      return `<div class="mini mini--centrado"><span class="boton-falso boton-falso--azul">${esc(f.botones[0])}</span><span class="intercambio">⇄</span><span class="boton-falso boton-falso--borde">${esc(f.botones[1])}</span></div>`;
    case 'resumen':
      return `<div class="mini resumen"><span class="resumen-titulo">${esc(f.resumenTitulo)}</span><p>${esc(f.resumen)}</p></div>`;
    case 'cartera':
      return `<div class="mini cartera"><span class="cartera-enlace">${esc(f.enlace)}</span><span class="cartera-ok">✓ ${esc(f.resultado)}</span></div>`;
    case 'agenda':
      return `<div class="mini agenda-equipo">
<div class="agenda-equipo-rejilla agenda-equipo-cabecera"><span>${esc(f.dia)}</span>${f.comerciales.map((c) => `<span class="agenda-equipo-persona">${avatar(c, 16)}${esc(persona(c))}</span>`).join('')}</div>
<div class="agenda-equipo-rejilla">
${f.filas.map((fila) => `<span class="agenda-hora">${esc(fila.hora)}</span>${fila.celdas.map((c) => `<span class="bloque bloque--${c.tipo}">${esc(c.texto)}</span>`).join('')}`).join('\n')}
</div>
<div class="leyenda">${f.leyenda.map((l) => `<span><i class="leyenda-muestra bloque--${l.tipo}"></i>${esc(l.texto)}</span>`).join('')}</div>
</div>`;
    case 'pausa':
      return `<div class="mini pausa"><span><span class="punto-verde punto-verde--oscuro"></span>${esc(f.estado)}</span><span class="boton-falso boton-falso--borde">${esc(f.boton)}</span></div>`;
    default:
      throw new Error(`Ilustración desconocida: ${f.ilustracion}`);
  }
}

function seccionFunciones() {
  return `<section id="funciones" class="seccion seccion--blanca" aria-labelledby="funciones-titulo">
<div class="wrap">
<header class="seccion-intro">
<h2 id="funciones-titulo" class="h2">${esc(funciones.titulo)}</h2>
<p class="seccion-entradilla">${esc(funciones.texto)}</p>
</header>
<div class="g3">
${funciones.tarjetas.map((f) => `<article class="funcion">
<div class="funcion-ilustracion" aria-hidden="true">${ilustracion(f)}</div>
<h3>${esc(f.titulo)}</h3>
<p>${esc(f.texto)}</p>
</article>`).join('\n')}
</div>
</div>
</section>`;
}

function seccionConfianza() {
  return `<section id="confianza" class="wrap seccion" aria-labelledby="confianza-titulo">
<h2 id="confianza-titulo" class="h2">${esc(confianza.titulo)}</h2>
<div class="g4">
${confianza.tarjetas.map((c) => `<article class="garantia"><span class="garantia-icono">${iconos[c.icono]()}</span><h3>${esc(c.titulo)}</h3><p>${esc(c.texto)}</p></article>`).join('\n')}
</div>
</section>`;
}

function seccionATuManera() {
  return `<section class="seccion seccion--oscura" aria-labelledby="manera-titulo">
<div class="wrap">
<h2 id="manera-titulo" class="h2">${esc(aTuManera.titulo)}</h2>
<p class="seccion-entradilla">${esc(aTuManera.texto)}</p>
<div class="g3">
${aTuManera.tarjetas.map((c) => `<article class="manera">${iconos[c.icono]()}<h3>${esc(c.titulo)}</h3><p>${esc(c.texto)}</p></article>`).join('\n')}
</div>
</div>
</section>`;
}

function seccionDemo() {
  return `<section class="wrap seccion demo" aria-labelledby="demo-titulo">
<h2 id="demo-titulo" class="h2">${esc(demo.titulo)}</h2>
<p>${esc(demo.texto)}</p>
<a class="boton boton--enorme" href="${mailtoDemo()}">${esc(sitio.demo.texto)}</a>
<p class="demo-nota">${esc(demo.nota)}</p>
</section>`;
}

export function inicio() {
  return pagina({
    head: head({ titulo: portada.titulo, descripcion: sitio.descripcion, ruta: '/' }),
    cuerpo: `${cabecera()}
<main id="contenido">
${seccionHero()}
${seccionHistoria()}
${seccionComparacion()}
${seccionFunciones()}
${seccionConfianza()}
${seccionATuManera()}
${seccionDemo()}
</main>
${pie()}`,
    scripts: '<script src="/recursos/js/historia.js" defer></script>',
  });
}
