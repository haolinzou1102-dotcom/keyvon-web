// Lighthouse en móvil y en ordenador, con el navegador de pruebas de herramientas/navegadores/.
//
//   node herramientas/lighthouse.mjs [url] [ruta…]
//   p. ej.: node herramientas/lighthouse.mjs http://127.0.0.1:8790 / /aviso-legal/
//
// Guarda los informes (HTML y JSON) en herramientas/resultados/lighthouse/ y enseña las puntuaciones y
// las comprobaciones que no pasan. Sale con error si alguna categoría baja de 95.

import lighthouse from 'lighthouse';
import * as chromeLauncher from 'chrome-launcher';
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { rutaNavegador } from './navegador.mjs';

const aqui = dirname(fileURLToPath(import.meta.url));
const base = process.argv[2] || 'http://127.0.0.1:8790';
const rutas = process.argv.slice(3).length ? process.argv.slice(3) : ['/'];
const salida = join(aqui, 'resultados', 'lighthouse');
await mkdir(salida, { recursive: true });

const OBJETIVO = 95;
const CATEGORIAS = { performance: 'Rendimiento', accessibility: 'Accesibilidad', 'best-practices': 'Buenas prácticas', seo: 'SEO' };
const MODOS = {
  móvil: { extends: 'lighthouse:default', settings: { formFactor: 'mobile' } },
  ordenador: {
    extends: 'lighthouse:default',
    settings: {
      formFactor: 'desktop',
      screenEmulation: { mobile: false, width: 1350, height: 940, deviceScaleFactor: 1, disabled: false },
      throttling: { rttMs: 40, throughputKbps: 10240, cpuSlowdownMultiplier: 1, requestLatencyMs: 0, downloadThroughputKbps: 0, uploadThroughputKbps: 0 },
    },
  },
};

const chrome = await chromeLauncher.launch({
  chromePath: await rutaNavegador(),
  chromeFlags: ['--headless=new', '--no-first-run', '--no-default-browser-check'],
});
let bajo = false;
const resumen = [];
try {
  for (const ruta of rutas) {
    for (const [modo, config] of Object.entries(MODOS)) {
      const res = await lighthouse(base + ruta, { port: chrome.port, output: ['html', 'json'], logLevel: 'error' }, config);
      const lhr = res.lhr;
      const nombre = `${ruta.replace(/\W+/g, '-').replace(/^-|-$/g, '') || 'portada'}-${modo === 'móvil' ? 'movil' : 'ordenador'}`;
      await writeFile(join(salida, `${nombre}.html`), res.report[0]);
      await writeFile(join(salida, `${nombre}.json`), res.report[1]);
      const notas = Object.fromEntries(Object.entries(CATEGORIAS).map(([id, txt]) => [txt, Math.round(lhr.categories[id].score * 100)]));
      resumen.push({ ruta, modo, ...notas });
      console.log(`\n${ruta} · ${modo}: ${Object.entries(notas).map(([k, v]) => `${k} ${v}`).join(' · ')}`);
      const m = lhr.audits;
      console.log(`  FCP ${m['first-contentful-paint'].displayValue} · LCP ${m['largest-contentful-paint'].displayValue} · TBT ${m['total-blocking-time'].displayValue} · CLS ${m['cumulative-layout-shift'].displayValue} · peso ${m['total-byte-weight'].displayValue}`);
      for (const [id, txt] of Object.entries(CATEGORIAS)) {
        if (notas[txt] < OBJETIVO) bajo = true;
        const fallos = lhr.categories[id].auditRefs
          .map((r) => m[r.id])
          .filter((a) => a && a.score !== null && a.score < 0.9 && a.scoreDisplayMode !== 'informative' && a.scoreDisplayMode !== 'notApplicable' && a.scoreDisplayMode !== 'manual');
        for (const a of fallos) console.log(`  [${txt}] ${a.title}${a.displayValue ? ` (${a.displayValue})` : ''}`);
      }
    }
  }
} finally {
  await chrome.kill();
}
await writeFile(join(salida, 'resumen.json'), JSON.stringify({ fecha: new Date().toISOString(), base, resumen }, null, 2));
console.log(bajo ? `\nAlguna categoría está por debajo de ${OBJETIVO}.` : `\nTodo en ${OBJETIVO} o más.`);
process.exit(bajo ? 1 : 0);
