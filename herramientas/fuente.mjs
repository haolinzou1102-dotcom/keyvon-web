// Recorta la fuente Inter a los caracteres que usa la web (más el alfabeto latino básico y el de
// Europa occidental, para que un texto nuevo normal no se quede sin letra).
//
//   node herramientas/fuente.mjs        (después de node herramientas/generar.mjs)
//
// Entrada:  herramientas/fuente-original/InterVariable.woff2 (Inter 4.1 completa, licencia SIL OFL)
// Salida:   recursos/fuentes/Inter-web.woff2 y recursos/fuentes/caracteres.txt (lista de lo que lleva).
// Se mantienen los ejes variables (grosor y tamaño óptico): la web se ve exactamente igual.
// `node herramientas/generar.mjs --comprobar` avisa si las páginas usan algún carácter que no esté.

import subsetFont from 'subset-font';
import { readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
// El aviso legal está en la web o, mientras le falten datos, en su vista previa local.
export const PAGINAS = ['index.html', 'aviso-legal/index.html', 'herramientas/resultados/vista-previa/aviso-legal/index.html'];

// Caracteres que no van en la fuente: emojis y sus modificadores (los pone el sistema).
export const fueraDeLaFuente = (c) => c.codePointAt(0) > 0xFFFF || c === '️' || c === '‍' || c < ' ';

const rango = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => String.fromCodePoint(a + i)).join('');
const BASE = rango(0x20, 0x7E) + rango(0xA0, 0xFF) + '€‘’“”–—…·•«»→←✓✔×';

export async function caracteresDeLasPaginas() {
  let texto = '';
  for (const p of PAGINAS) texto += await readFile(join(raiz, p), 'utf8').catch(() => '');
  // Entidades HTML que se usan (&amp; …) ya están cubiertas por el latino básico.
  return [...new Set(texto)].filter((c) => !fueraDeLaFuente(c));
}

if (fileURLToPath(import.meta.url) === process.argv[1]) {
  const original = await readFile(join(raiz, 'herramientas', 'fuente-original', 'InterVariable.woff2'));
  const usados = await caracteresDeLasPaginas();
  const todos = [...new Set([...BASE, ...usados])].sort((a, b) => a.codePointAt(0) - b.codePointAt(0)).join('');
  const recortada = await subsetFont(original, todos, { targetFormat: 'woff2' });
  await writeFile(join(raiz, 'recursos', 'fuentes', 'Inter-web.woff2'), recortada);
  await writeFile(join(raiz, 'recursos', 'fuentes', 'caracteres.txt'), todos + '\n');
  console.log(`  Inter-web.woff2: ${(recortada.length / 1024).toFixed(0)} KB (antes ${(original.length / 1024).toFixed(0)} KB), ${[...todos].length} caracteres`);
}
