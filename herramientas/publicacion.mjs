// Qué se publica en keyvon.es: SOLO las páginas de la web y sus recursos. Nada más.
//
//   node herramientas/publicacion.mjs <carpeta>
//
// Copia a <carpeta> los ficheros de git que están en la lista blanca WEB (y solo esos). Lo usa el flujo de
// GitHub (.github/workflows/publicar.yml) para subir la web; también sirve para ver en local qué se publicaría.
// Antes comprueba que las páginas generadas coinciden con fuente/ y pasa la comprobación de seguridad
// (herramientas/vigilancia.mjs) sobre todo el repositorio. Si algo falla, no publica nada.
// El servidor de prueba del móvil (servidor-movil.mjs) usa esta misma lista.

import { cp, mkdir, rm } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');

// Lista blanca. Documentos internos (CLAUDE.md, CONTEXT.md, CREDITOS.md, README.md), fuente/, herramientas/,
// CNAME, .gitignore… quedan fuera. La política (privacidad/index.html y estilos.css) sigue en su dirección.
// La licencia de la fuente (recursos/fuentes/LICENCIA-Inter.txt) se publica junto a la fuente, como pide la OFL.
export const WEB = /^(index\.html|robots\.txt|sitemap\.xml|estilos\.css|aviso-legal\/index\.html|privacidad\/index\.html|recursos\/(?!fuentes\/caracteres\.txt$).+)$/;

export function ficherosPublicables() {
  return execFileSync('git', ['ls-files'], { cwd: raiz, encoding: 'utf8' }).split('\n').filter((f) => WEB.test(f));
}

if (fileURLToPath(import.meta.url) === process.argv[1]) {
  const destino = process.argv[2] && resolve(process.argv[2]);
  if (!destino || destino === raiz) {
    console.error('Uso: node herramientas/publicacion.mjs <carpeta de salida>');
    process.exit(1);
  }
  execFileSync(process.execPath, [join(raiz, 'herramientas', 'generar.mjs'), '--comprobar'], { stdio: 'inherit' });
  execFileSync(process.execPath, [join(raiz, 'herramientas', 'vigilancia.mjs'), '--repositorio'], { stdio: 'inherit' });
  const lista = ficherosPublicables();
  await rm(destino, { recursive: true, force: true });
  for (const f of lista) {
    await mkdir(dirname(join(destino, f)), { recursive: true });
    await cp(join(raiz, f), join(destino, f));
  }
  console.log(`Se publican ${lista.length} ficheros:\n  ${lista.join('\n  ')}`);
}
