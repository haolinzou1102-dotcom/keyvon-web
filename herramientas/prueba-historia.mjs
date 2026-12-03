// Prueba automática de la historia de Laura, con el navegador de pruebas de herramientas/navegadores/.
//
//   node herramientas/prueba-historia.mjs [url]
//   p. ej.: node herramientas/prueba-historia.mjs http://127.0.0.1:8790
//
// Comprueba, en ordenador y en móvil:
//   1. Sincronía: en cada posición del scroll, el paso activo es el que tiene su centro más cerca del
//      centro de la pantalla (bajo la cabecera), y el texto, la conversación, el panel (ordenador),
//      el texto bajo el teléfono (móvil), «escribiendo…/en línea» y los ticks son de ese mismo paso.
//   2. Recorrido: cuántos píxeles de scroll dura cada paso con el teléfono fijo (objetivo: ~560).
//   3. Subida rápida: desde el final de la página, un scroll rápido hacia arriba llega arriba del todo
//      sin retrocesos, sin saltos mayores que el gesto y sin que la página cambie de alto.
//   4. Sin JavaScript: los seis pasos se ven completos, uno debajo de otro.
//   5. Nada se sale por los lados, no hay scroll-snap y «reducir movimiento» quita los fundidos.
//
// Escribe el detalle en herramientas/resultados/prueba-historia.json y sale con error si algo falla.

import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { abrirNavegador, cerrarNavegador } from './navegador.mjs';
import { sitio } from '../fuente/contenido.mjs';

const aqui = dirname(fileURLToPath(import.meta.url));
const base = process.argv[2] || 'http://127.0.0.1:8790';

const PANTALLAS = [
  { nombre: 'ordenador 1440', ancho: 1440, alto: 900 },
  { nombre: 'ordenador 1024', ancho: 1024, alto: 768 },
  { nombre: 'móvil 390', ancho: 390, alto: 844 },
  { nombre: 'móvil 360', ancho: 360, alto: 800 },
  { nombre: 'móvil 360 bajo', ancho: 360, alto: 640 },
];
const PASO_SCROLL = 20; // px entre comprobaciones
const RECORRIDO = 560; // px por paso (diseño aprobado)
const TOLERANCIA_RECORRIDO = 80;

const fallos = [];
const informe = [];
const fallo = (pantalla, texto) => fallos.push(`[${pantalla}] ${texto}`);

const esperarFotogramas = (pagina) => pagina.evaluate(() => new Promise((r) =>
  requestAnimationFrame(() => requestAnimationFrame(() => r()))));

// Estado de la historia visto desde la página.
function leerEstado() {
  const cab = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--cabecera')) || 64;
  const centro = (window.innerHeight + cab) / 2;
  const pasos = [...document.querySelectorAll('.paso')];
  let esperado = 1;
  let mejor = Infinity;
  pasos.forEach((p, i) => {
    const r = p.getBoundingClientRect();
    const d = Math.abs(r.top + r.height / 2 - centro);
    if (d < mejor) { mejor = d; esperado = i + 1; }
  });
  const indices = (lista) => lista.map((el, i) => (el.classList.contains('es-activo') || el.classList.contains('es-activa') ? i + 1 : 0)).filter(Boolean);
  const chats = [...document.querySelectorAll('.wa-capas > .paso-chat')];
  const paneles = [...document.querySelectorAll('.panel-capas > .paso-panel')];
  const estado = document.querySelector('.escenario [data-estado]');
  const escenario = document.querySelector('.escenario');
  const er = escenario.getBoundingClientRect();
  const topFijo = parseFloat(getComputedStyle(escenario).top);
  const mcap = document.querySelector('.mcap');
  const movil = mcap && getComputedStyle(mcap).display !== 'none';
  const chatActivo = chats.find((c) => c.classList.contains('es-activa'));
  const pasoEsperado = pasos[esperado - 1];
  const texto = (el, sel) => (el.querySelector(sel)?.textContent || '').trim();
  let mcapOk = null;
  let mcapDentro = null;
  if (movil) {
    mcapOk = texto(mcap, '.mcap-titulo') === texto(pasoEsperado, '.paso-titulo')
      && texto(mcap, '.mcap-etiqueta') === texto(pasoEsperado, '.paso-etiqueta')
      && texto(mcap, '.mcap-texto') === texto(pasoEsperado, '.paso-descripcion');
    const caja = document.querySelector('.escenario-caja').getBoundingClientRect();
    const m = mcap.getBoundingClientRect();
    const tel = document.querySelector('.telefono--historia').getBoundingClientRect();
    mcapDentro = m.top >= tel.bottom - 0.5 && m.bottom <= caja.bottom + 0.5;
  }
  const ticks = chatActivo ? [...chatActivo.querySelectorAll('.wa-ticks')] : [];
  return {
    scrollY: window.scrollY,
    esperado,
    pasosActivos: indices(pasos),
    chatsActivos: indices(chats),
    panelesActivos: indices(paneles),
    atributo: Number(document.querySelector('[data-historia]').getAttribute('data-paso-activo')),
    estado: estado?.textContent.trim(),
    escribiendoAttr: estado?.getAttribute('data-escribiendo'),
    enLineaAttr: estado?.getAttribute('data-en-linea'),
    ticksLeidos: ticks.map((t) => t.classList.contains('wa-ticks--leidos')),
    fijo: Math.abs(er.top - topFijo) < 1,
    escenarioVisible: er.top >= 0 && er.bottom <= window.innerHeight + 1,
    movil,
    mcapOk,
    mcapDentro,
  };
}

async function pruebaSincronia(pagina, p, res) {
  const { inicio, fin } = await pagina.evaluate(() => {
    const h = document.querySelector('[data-historia]').getBoundingClientRect();
    return { inicio: Math.max(0, h.top + scrollY - innerHeight), fin: h.bottom + scrollY };
  });
  const errores = new Set();
  const tramos = {}; // paso → px de scroll con el teléfono fijo
  const tramosVisibles = {}; // paso → px de scroll con el teléfono entero en pantalla (fijo o no)
  let anterior = null;
  let comprobadas = 0;
  for (let y = inicio; y <= fin; y += PASO_SCROLL) {
    await pagina.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), y);
    await esperarFotogramas(pagina);
    const e = await pagina.evaluate(leerEstado);
    comprobadas++;
    const n = e.esperado;
    const una = (lista) => lista.length === 1 && lista[0] === n;
    if (!una(e.pasosActivos)) errores.add(`texto activo ${e.pasosActivos} en vez de ${n} (scroll ${e.scrollY})`);
    if (!una(e.chatsActivos)) errores.add(`conversación ${e.chatsActivos} en vez de ${n} (scroll ${e.scrollY})`);
    if (!e.movil && !una(e.panelesActivos)) errores.add(`panel ${e.panelesActivos} en vez de ${n} (scroll ${e.scrollY})`);
    if (e.atributo !== n) errores.add(`data-paso-activo ${e.atributo} en vez de ${n}`);
    const debeEscribir = n === 1;
    if (e.estado !== (debeEscribir ? e.escribiendoAttr : e.enLineaAttr)) errores.add(`estado «${e.estado}» en el paso ${n}`);
    if (e.ticksLeidos.some((l) => l !== (n > 1))) errores.add(`ticks de color equivocado en el paso ${n}`);
    if (e.movil && !e.mcapOk) errores.add(`texto bajo el teléfono no es el del paso ${n} (scroll ${e.scrollY})`);
    if (e.movil && e.fijo && !e.mcapDentro) errores.add(`texto bajo el teléfono se sale de la zona fija en el paso ${n}`);
    if (e.fijo) {
      if (!e.escenarioVisible) errores.add(`zona fija no cabe en la pantalla en el paso ${n}`);
      if (anterior && anterior.fijo) tramos[n] = (tramos[n] || 0) + (e.scrollY - anterior.scrollY);
    }
    if (e.escenarioVisible && anterior && anterior.escenarioVisible) {
      tramosVisibles[n] = (tramosVisibles[n] || 0) + (e.scrollY - anterior.scrollY);
    }
    anterior = e;
  }
  res.sincronia = { posicionesComprobadas: comprobadas, errores: [...errores] };
  res.recorridoPorPaso = tramos;
  res.recorridoVisiblePorPaso = tramosVisibles;
  for (const err of errores) fallo(p.nombre, err);
  // En móvil el teléfono está fijo todo el recorrido: cada paso debe durar ~560 px.
  // En ordenador el texto se ve al lado y el teléfono entra ya con el paso 1: se mide el tiempo con el
  // teléfono entero en pantalla, aunque aún no esté fijo.
  const movil = p.ancho < 860;
  for (let n = 1; n <= 6; n++) {
    const px = tramos[n] || 0;
    if (movil && Math.abs(px - RECORRIDO) > TOLERANCIA_RECORRIDO) fallo(p.nombre, `el paso ${n} dura ${px} px de scroll (objetivo ~${RECORRIDO})`);
    const visible = tramosVisibles[n] || 0;
    if (visible < 250) fallo(p.nombre, `el paso ${n} apenas se ve con el teléfono en pantalla (${visible} px)`);
  }
}

// Comprobación a fondo en el centro de cada paso, cuando ya terminó el fundido.
async function pruebaCentros(pagina, p, res) {
  res.centros = [];
  for (let i = 0; i < 6; i++) {
    await pagina.evaluate((n) => {
      const paso = document.querySelectorAll('.paso')[n];
      const r = paso.getBoundingClientRect();
      const cab = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--cabecera')) || 64;
      window.scrollBy({ top: r.top + r.height / 2 - (innerHeight + cab) / 2, behavior: 'instant' });
    }, i);
    await pagina.waitForTimeout(700);
    const v = await pagina.evaluate((n) => {
      const vis = (el) => { const s = getComputedStyle(el); return s.visibility === 'visible' && parseFloat(s.opacity) > 0.99; };
      const chats = [...document.querySelectorAll('.wa-capas > .paso-chat')];
      const paneles = [...document.querySelectorAll('.panel-capas > .paso-panel')];
      const panelesVisibles = getComputedStyle(document.querySelector('.panel-capas')).display !== 'none';
      return {
        paso: n + 1,
        chatVisible: chats.map(vis).indexOf(true) + 1,
        chatsVisibles: chats.filter(vis).length,
        panelVisible: panelesVisibles ? paneles.map(vis).indexOf(true) + 1 : null,
        panelesVisibles: panelesVisibles ? paneles.filter(vis).length : null,
      };
    }, i);
    res.centros.push(v);
    if (v.chatVisible !== i + 1 || v.chatsVisibles !== 1) fallo(p.nombre, `en el centro del paso ${i + 1} se ve la conversación ${v.chatVisible}`);
    if (v.panelVisible !== null && (v.panelVisible !== i + 1 || v.panelesVisibles !== 1)) fallo(p.nombre, `en el centro del paso ${i + 1} se ve el panel ${v.panelVisible}`);
  }
}

// Subida rápida desde el final de la página.
async function pruebaSubida(pagina, p, res, contexto) {
  const movil = p.ancho < 860;
  const subida = { gesto: movil ? 'deslizar rápido con el dedo (lanzamientos de 1500 px)' : 'rueda del ratón rápida (1200 px cada 16 ms)' };
  await pagina.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
  await pagina.waitForTimeout(300);
  subida.desde = await pagina.evaluate(() => window.scrollY);
  subida.altoPagina = await pagina.evaluate(() => document.documentElement.scrollHeight);
  // Registro en la propia página: posición en cada fotograma.
  await pagina.evaluate(() => {
    window.__registro = [];
    const tomar = () => { window.__registro.push([performance.now(), window.scrollY, document.documentElement.scrollHeight]); window.__raf = requestAnimationFrame(tomar); };
    tomar();
  });
  const t0 = Date.now();
  if (movil) {
    const cdp = await contexto.newCDPSession(pagina);
    // Cada gesto debe mover la página lo mismo que el dedo (salvo el último, que topa arriba):
    // si algo frenara o «enganchara» un paso, se movería menos.
    subida.frenos = 0;
    for (let i = 0; i < 40; i++) {
      const antes = await pagina.evaluate(() => window.scrollY);
      if (antes <= 0) break;
      await cdp.send('Input.synthesizeScrollGesture', {
        x: Math.round(p.ancho / 2), y: Math.round(p.alto * 0.3), yDistance: 1500, speed: 6000,
        gestureSourceType: 'touch', repeatCount: 1,
      });
      const despues = await pagina.evaluate(() => window.scrollY);
      if (despues > 0 && antes - despues < 1500 - 30) subida.frenos++;
    }
  } else {
    await pagina.mouse.move(p.ancho / 2, p.alto / 2);
    for (let i = 0; i < 400; i++) {
      await pagina.mouse.wheel(0, -1200);
      await pagina.waitForTimeout(16);
      if (i % 10 === 9 && (await pagina.evaluate(() => window.scrollY)) <= 0) break;
    }
  }
  await pagina.waitForTimeout(400);
  const registro = await pagina.evaluate(() => { cancelAnimationFrame(window.__raf); return window.__registro; });
  subida.segundos = Number(((Date.now() - t0) / 1000).toFixed(2));
  subida.llegaArriba = registro[registro.length - 1][1] === 0;
  let retrocesos = 0;
  let saltoMayor = 0;
  let cambiosAlto = 0;
  for (let i = 1; i < registro.length; i++) {
    const d = registro[i][1] - registro[i - 1][1];
    if (d > 1) retrocesos++;
    saltoMayor = Math.max(saltoMayor, -d);
    if (registro[i][2] !== registro[i - 1][2]) cambiosAlto++;
  }
  subida.fotogramas = registro.length;
  subida.retrocesosHaciaAbajo = retrocesos;
  subida.mayorDesplazamientoEnUnFotograma = Math.round(saltoMayor);
  subida.cambiosDeAltoDePagina = cambiosAlto;
  // Tras la subida, la historia vuelve a estar coherente (paso 1).
  subida.pasoActivoArriba = await pagina.evaluate(() => Number(document.querySelector('[data-historia]').getAttribute('data-paso-activo')));
  res.subidaRapida = subida;
  if (subida.frenos) fallo(p.nombre, `${subida.frenos} gestos de subida se movieron menos que el dedo`);
  if (!subida.llegaArriba) fallo(p.nombre, 'la subida rápida no llega arriba del todo');
  if (retrocesos) fallo(p.nombre, `la subida rápida retrocede hacia abajo ${retrocesos} veces`);
  if (cambiosAlto) fallo(p.nombre, `la página cambia de alto ${cambiosAlto} veces durante la subida`);
  if (subida.pasoActivoArriba !== 1) fallo(p.nombre, `arriba del todo el paso activo es ${subida.pasoActivoArriba}`);
  // Un salto «raro» sería moverse de golpe mucho más que el gesto (p. ej. un ajuste a un paso).
  const limite = movil ? 1500 : 1200 * 3;
  if (saltoMayor > limite) fallo(p.nombre, `salto de ${Math.round(saltoMayor)} px en un fotograma`);
}

async function pruebaGeneral(pagina, p, res) {
  const g = await pagina.evaluate(() => {
    const raiz = document.documentElement;
    const snap = [raiz, document.body, ...document.querySelectorAll('*')].some((el) => {
      const s = getComputedStyle(el);
      return (s.scrollSnapType && s.scrollSnapType !== 'none') || (s.scrollSnapAlign && s.scrollSnapAlign !== 'none');
    });
    const cab = document.querySelector('.cabecera');
    const visibles = [...cab.querySelectorAll('a')].filter((a) => {
      const r = a.getBoundingClientRect();
      return r.width > 0 && r.height > 0 && getComputedStyle(a).visibility !== 'hidden';
    }).filter((a) => !a.classList.contains('saltar'))
      .map((a) => (a.classList.contains('logo') ? 'logo' : a.innerText.replace(/\s+/g, ' ').trim()));
    const fuera = [...cab.querySelectorAll('a')].some((a) => { const r = a.getBoundingClientRect(); return r.width && (r.right > innerWidth + 0.5 || r.left < -0.5); });
    return {
      anchoPagina: raiz.scrollWidth,
      anchoPantalla: innerWidth,
      scrollSnap: snap,
      cabecera: visibles,
      cabeceraSeSale: fuera,
      ejemploVisible: (() => { const e = document.querySelector('.escenario-ejemplo'); const r = e.getBoundingClientRect(); return r.width > 0 && getComputedStyle(e).display !== 'none'; })(),
    };
  });
  res.general = g;
  if (g.anchoPagina > g.anchoPantalla) fallo(p.nombre, `la página se sale por los lados (${g.anchoPagina} > ${g.anchoPantalla})`);
  if (g.scrollSnap) fallo(p.nombre, 'hay scroll-snap');
  if (g.cabeceraSeSale) fallo(p.nombre, 'algo de la cabecera se sale de la pantalla');
  if (!g.ejemploVisible) fallo(p.nombre, '«Conversación de ejemplo» no se ve en la historia');
  if (p.ancho < 860) {
    // «Acceso» solo aparece si tiene dirección en contenido.mjs.
    const esperada = ['logo', ...(sitio.acceso.url ? [sitio.acceso.texto] : []), sitio.demo.texto];
    if (JSON.stringify(g.cabecera) !== JSON.stringify(esperada)) fallo(p.nombre, `cabecera en móvil: ${g.cabecera.join(' | ')}`);
  }
}

async function pruebaSinJs(navegador, p, res) {
  const ctx = await navegador.newContext({ viewport: { width: p.ancho, height: p.alto }, javaScriptEnabled: false });
  const pg = await ctx.newPage();
  await pg.goto(base + '/', { waitUntil: 'load' });
  const v = await pg.evaluate(() => {
    const vis = (el) => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return r.width > 0 && r.height > 0 && s.visibility === 'visible' && parseFloat(s.opacity) > 0.99; };
    const pasos = [...document.querySelectorAll('.paso')];
    const tops = pasos.map((p) => p.getBoundingClientRect().top);
    return {
      pasos: pasos.length,
      completos: pasos.filter((p) => vis(p.querySelector('.paso-titulo')) && vis(p.querySelector('.paso-chat')) && vis(p.querySelector('.paso-panel'))).length,
      enOrden: tops.every((t, i) => i === 0 || t > tops[i - 1]),
      escenarioOculto: document.querySelector('.escenario').hidden,
      anchoPagina: document.documentElement.scrollWidth,
    };
  });
  await ctx.close();
  res.sinJavaScript = v;
  if (v.pasos !== 6 || v.completos !== 6 || !v.enOrden || !v.escenarioOculto) fallo(p.nombre, `sin JavaScript: ${JSON.stringify(v)}`);
  if (v.anchoPagina > p.ancho) fallo(p.nombre, `sin JavaScript la página se sale por los lados (${v.anchoPagina})`);
}

async function pruebaMovimientoReducido(navegador, p, res) {
  const ctx = await navegador.newContext({ viewport: { width: p.ancho, height: p.alto }, reducedMotion: 'reduce' });
  const pg = await ctx.newPage();
  await pg.goto(base + '/', { waitUntil: 'load' });
  const d = await pg.evaluate(() => {
    const els = [...document.querySelectorAll('.paso, .wa-capas > .paso-chat, .panel-capas > .paso-panel')];
    return els.every((el) => getComputedStyle(el).transitionDuration.split(',').every((t) => parseFloat(t) === 0));
  });
  await ctx.close();
  res.movimientoReducidoSinFundidos = d;
  if (!d) fallo(p.nombre, 'con «reducir movimiento» sigue habiendo fundidos');
}

const navegador = await abrirNavegador();
for (const p of PANTALLAS) {
  const movil = p.ancho < 860;
  const res = { pantalla: p.nombre, ancho: p.ancho, alto: p.alto };
  const contexto = await navegador.newContext({
    viewport: { width: p.ancho, height: p.alto },
    deviceScaleFactor: movil ? 2 : 1,
    isMobile: movil,
    hasTouch: movil,
  });
  const pagina = await contexto.newPage();
  const erroresConsola = [];
  pagina.on('pageerror', (e) => erroresConsola.push(String(e)));
  pagina.on('console', (m) => { if (m.type() === 'error') erroresConsola.push(m.text()); });
  await pagina.goto(base + '/', { waitUntil: 'load' });
  await pagina.evaluate(() => document.fonts.ready);

  await pruebaGeneral(pagina, p, res);
  await pruebaSincronia(pagina, p, res);
  await pruebaCentros(pagina, p, res);
  await pruebaSubida(pagina, p, res, contexto);
  res.erroresConsola = erroresConsola;
  for (const e of erroresConsola) fallo(p.nombre, `error en la consola: ${e}`);
  await contexto.close();

  await pruebaSinJs(navegador, p, res);
  await pruebaMovimientoReducido(navegador, p, res);
  informe.push(res);

  const s = res.subidaRapida;
  console.log(`\n${p.nombre} (${p.ancho}×${p.alto})`);
  console.log(`  sincronía: ${res.sincronia.posicionesComprobadas} posiciones, ${res.sincronia.errores.length} errores`);
  const porPaso = (t) => [1, 2, 3, 4, 5, 6].map((n) => t[n] || 0).join(' · ');
  console.log(`  px de scroll por paso, con el teléfono fijo: ${porPaso(res.recorridoPorPaso)}; con el teléfono en pantalla: ${porPaso(res.recorridoVisiblePorPaso)}`);
  console.log(`  subida rápida: ${s.desde} px → ${s.llegaArriba ? 'arriba' : 'NO llega'} en ${s.segundos} s; retrocesos ${s.retrocesosHaciaAbajo};${s.frenos === undefined ? '' : ` gestos frenados ${s.frenos};`} cambios de alto ${s.cambiosDeAltoDePagina}; mayor salto ${s.mayorDesplazamientoEnUnFotograma} px/fotograma`);
  console.log(`  sin JavaScript: ${res.sinJavaScript.completos}/6 pasos completos; reducir movimiento: ${res.movimientoReducidoSinFundidos ? 'sin fundidos' : 'CON fundidos'}`);
  if (movil) console.log(`  cabecera: ${res.general.cabecera.join(' | ')}`);
}
await cerrarNavegador(navegador);

const salida = join(aqui, 'resultados');
await mkdir(salida, { recursive: true });
await writeFile(join(salida, 'prueba-historia.json'), JSON.stringify({ fecha: new Date().toISOString(), base, fallos, informe }, null, 2));

console.log(fallos.length ? `\nFALLOS (${fallos.length}):\n  ${fallos.join('\n  ')}` : '\nTodo correcto.');
process.exit(fallos.length ? 1 : 0);
