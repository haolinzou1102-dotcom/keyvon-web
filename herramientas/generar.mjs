// Genera las páginas de la web a partir de fuente/ (contenido + plantillas).
//
//   node herramientas/generar.mjs            → escribe los ficheros
//   node herramientas/generar.mjs --comprobar → no escribe; falla si algún fichero
//                                               generado no coincide (alguien lo editó a mano
//                                               o se olvidó regenerar)
//
// No necesita instalar nada: solo Node.

import { readFile, writeFile, mkdir, rm, rmdir, access } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { sitio } from '../fuente/contenido.mjs';
import { avisoLegalListo } from '../fuente/plantillas/comun.mjs';
import { inicio } from '../fuente/plantillas/inicio.mjs';
import { avisoLegal } from '../fuente/plantillas/aviso-legal.mjs';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');

// El aviso legal solo se publica con todos sus datos. Mientras falte alguno, se genera una vista previa
// local (herramientas/resultados/ está ignorado por git: no se sube) y la página de la web no existe.
const AVISO = 'aviso-legal/index.html';
const VISTA_PREVIA = 'herramientas/resultados/vista-previa/aviso-legal/index.html';
const avisoListo = avisoLegalListo();

// Páginas que se publican en el sitemap (la política de privacidad no se genera, pero sí se lista).
const enSitemap = ['/', '/privacidad/', ...(avisoListo ? ['/aviso-legal/'] : [])];

const ficheros = {
  'index.html': inicio(),
  [avisoListo ? AVISO : VISTA_PREVIA]: avisoLegal(),
  'robots.txt': `User-agent: *\nAllow: /\n\nSitemap: ${sitio.url}/sitemap.xml\n`,
  'sitemap.xml': `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${enSitemap.map((r) => `  <url><loc>${sitio.url}${r}</loc></url>`).join('\n')}
</urlset>
`,
};

const comprobar = process.argv.includes('--comprobar');
const distintos = [];

for (const [ruta, contenido] of Object.entries(ficheros)) {
  const destino = join(raiz, ruta);
  if (comprobar && ruta === VISTA_PREVIA) continue;
  if (comprobar) {
    const actual = await readFile(destino, 'utf8').catch(() => null);
    if (actual !== contenido) distintos.push(ruta);
  } else {
    await mkdir(dirname(destino), { recursive: true });
    await writeFile(destino, contenido);
    console.log(`  escrito ${ruta}`);
  }
}

// Aviso legal sin terminar: su página no puede estar en la web.
const avisoEnLaWeb = await access(join(raiz, AVISO)).then(() => true, () => false);
if (!avisoListo && avisoEnLaWeb) {
  if (comprobar) distintos.push(`${AVISO} (no debe existir: al aviso legal le faltan datos)`);
  else { await rm(join(raiz, AVISO)); await rmdir(dirname(join(raiz, AVISO))).catch(() => {}); console.log(`  borrado ${AVISO} (faltan datos; vista previa en ${VISTA_PREVIA})`); }
}

// La fuente recortada debe tener todos los caracteres de las páginas (salvo emojis, que pone el sistema).
const lista = await readFile(join(raiz, 'recursos', 'fuentes', 'caracteres.txt'), 'utf8').catch(() => '');
const enFuente = new Set(lista);
const sinLetra = [...new Set(Object.entries(ficheros).filter(([r]) => r.endsWith('.html')).map(([, c]) => c).join(''))]
  .filter((c) => !(c.codePointAt(0) > 0xFFFF || c === '\uFE0F' || c === '\u200D' || c < ' ') && !enFuente.has(c));
if (sinLetra.length) {
  console.error(`La fuente no tiene estos caracteres: ${sinLetra.join(' ')}\n  Rehaz la fuente: node herramientas/fuente.mjs`);
  process.exitCode = 1;
}

if (comprobar) {
  if (distintos.length) {
    console.error(`Estos ficheros no coinciden con fuente/ (regenera con node herramientas/generar.mjs):\n  ${distintos.join('\n  ')}`);
    process.exit(1);
  }
  console.log('Todo coincide con fuente/.');
}
