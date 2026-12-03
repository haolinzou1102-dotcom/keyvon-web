// Copia de seguridad de las notas internas en un repositorio PRIVADO aparte.
//
//   node herramientas/copia-notas.mjs
//
// Las notas internas viven solo en este ordenador (ignoradas por git en este repositorio público):
// CLAUDE.md, CONTEXT.md, NOTAS-LOCALES.md y VIGILANCIA-LOCAL.txt. Este script las guarda en el repositorio
// privado de notas, cuyo git está en la carpeta .notas.git/ (también ignorada). Si hay cambios, hace un commit
// con la fecha y lo sube. Antes de subir comprueba en GitHub que ese repositorio sigue siendo PRIVADO; si no lo
// es, no sube nada.

import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const gitNotas = join(raiz, '.notas.git');
const NOTAS = ['CLAUDE.md', 'CONTEXT.md', 'NOTAS-LOCALES.md', 'VIGILANCIA-LOCAL.txt'];

if (!existsSync(gitNotas)) {
  console.error('No encuentro .notas.git/ (el git del repositorio privado de notas). No se ha copiado nada.');
  process.exit(1);
}
const g = (...args) => execFileSync('git', ['--git-dir', gitNotas, '--work-tree', raiz, ...args], { cwd: raiz, encoding: 'utf8' }).trim();

// El repositorio de notas tiene que ser privado.
const remoto = g('remote', 'get-url', 'origin');
const nombre = remoto.match(/github\.com[/:]([^/]+\/[^/.]+)(\.git)?$/)?.[1];
let privado = 'desconocido';
try {
  privado = execFileSync('gh', ['api', `repos/${nombre}`, '--jq', '.private'], { encoding: 'utf8' }).trim();
} catch { /* sin gh o sin conexión */ }
if (privado !== 'true') {
  console.error('No he podido confirmar que el repositorio de notas es PRIVADO. No se ha subido nada.');
  process.exit(1);
}

const presentes = NOTAS.filter((n) => existsSync(join(raiz, n)));
g('add', '-f', '--', ...presentes); // -f: en esta carpeta están ignoradas a propósito
if (!g('status', '--porcelain', '--', ...presentes)) {
  console.log('Notas: sin cambios desde la última copia.');
} else {
  g('commit', '-q', '-m', `Copia de las notas (${new Date().toISOString().slice(0, 16).replace('T', ' ')})`);
  console.log(`Notas: nueva copia de ${presentes.join(', ')}.`);
}
execFileSync('git', ['--git-dir', gitNotas, '--work-tree', raiz, 'push', '-q', 'origin', 'HEAD:main'], { cwd: raiz, stdio: 'inherit' });
console.log('Notas: copia subida al repositorio privado.');
