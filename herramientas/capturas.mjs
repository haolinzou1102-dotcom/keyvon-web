// Capturas de la web en varios anchos, con el navegador de pruebas de herramientas/navegadores/.
//
//   node herramientas/capturas.mjs [url] [anchos]
//   p. ej.: node herramientas/capturas.mjs http://localhost:8790 1440,1024
//
// Guarda en herramientas/resultados/capturas/ (no se sube a git):
//   - la página entera en cada ancho,
//   - la pantalla en cada paso de la historia de Laura,
//   - la página sin JavaScript.

import { abrirNavegador, cerrarNavegador } from './navegador.mjs';
import { mkdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const aqui = dirname(fileURLToPath(import.meta.url));
const base = process.argv[2] || 'http://localhost:8790';
const anchos = (process.argv[3] || '1440,1024').split(',').map(Number);
const salida = join(aqui, 'resultados', 'capturas');
await mkdir(salida, { recursive: true });

const navegador = await abrirNavegador();

for (const ancho of anchos) {
  const alto = ancho >= 1024 ? 900 : 800;
  const movil = ancho < 860;
  const contexto = await navegador.newContext({
    viewport: { width: ancho, height: alto },
    deviceScaleFactor: movil ? 2 : 1,
    isMobile: movil,
    hasTouch: movil,
  });
  const pagina = await contexto.newPage();
  await pagina.goto(base + '/', { waitUntil: 'networkidle' });
  await pagina.evaluate(() => document.fonts.ready);

  await pagina.screenshot({ path: join(salida, `${ancho}-portada.png`) });
  await pagina.screenshot({ path: join(salida, `${ancho}-pagina.png`), fullPage: true });

  // Cada sección por separado (salvo la historia, que se captura paso a paso).
  // La cabecera fija se suelta mientras tanto, para que no tape el principio de cada sección en la foto.
  const soltar = await pagina.addStyleTag({ content: '.cabecera{position:absolute!important;width:100%}' });
  const secciones = await pagina.$$('main > section:not(#como), footer');
  for (let i = 0; i < secciones.length; i++) {
    await secciones[i].screenshot({ path: join(salida, `${ancho}-seccion-${i + 1}.png`) });
  }
  await soltar.evaluate((el) => el.remove());

  // Cada paso de la historia: se coloca su centro en el centro de la pantalla (bajo la cabecera).
  const pasos = await pagina.$$('.paso');
  for (let i = 0; i < pasos.length; i++) {
    await pagina.evaluate((n) => {
      const paso = document.querySelectorAll('.paso')[n];
      const r = paso.getBoundingClientRect();
      const centro = (window.innerHeight + 64) / 2;
      window.scrollBy(0, r.top + r.height / 2 - centro);
    }, i);
    await pagina.waitForTimeout(600);
    await pagina.screenshot({ path: join(salida, `${ancho}-paso-${i + 1}.png`) });
  }
  await contexto.close();

  const sinJs = await navegador.newContext({ viewport: { width: ancho, height: alto }, javaScriptEnabled: false });
  const p2 = await sinJs.newPage();
  await p2.goto(base + '/', { waitUntil: 'networkidle' });
  await p2.screenshot({ path: join(salida, `${ancho}-sin-js.png`), fullPage: true });
  await sinJs.close();

  console.log(`  capturas de ${ancho} px listas`);
}

console.log(`Guardadas en ${salida}`);
await cerrarNavegador(navegador);
process.exit(0);
