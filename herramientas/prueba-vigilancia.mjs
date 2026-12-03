// Prueba de la comprobación de seguridad (herramientas/vigilancia.mjs), con DATOS INVENTADOS.
//
//   node herramientas/prueba-vigilancia.mjs
//
// Monta un repositorio de prueba en una carpeta temporal (con los mismos ganchos y la lista local) y un
// «GitHub» de mentira (otro repositorio en esa carpeta). Intenta commits y subidas que deben bloquearse y
// otros que deben pasar. No toca este repositorio ni GitHub. Los datos inventados se montan por partes para
// que este archivo no los contenga enteros (si no, la comprobación lo bloquearía a él).

import { mkdtemp, mkdir, cp, writeFile, rm } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const tmp = await mkdtemp(join(tmpdir(), 'prueba-vigilancia-'));
const repo = join(tmp, 'repo');
const remoto = join(tmp, 'remoto.git');
const ANONIMO = 'prueba@users.noreply.github.com';

const run = (cmd, args, opciones = {}) => spawnSync(cmd, args, { cwd: repo, encoding: 'utf8', ...opciones });
const g = (...args) => run('git', args);

// Datos inventados (por partes).
const INVENTADO = {
  dni: '1234' + '5678' + 'Z',
  token: 'gh' + 'p_' + 'A1b2C3d4'.repeat(5),
  telefono: '+3' + '4 6' + '12 345 678',
  correo: 'ana.ejemplo' + '@' + 'correo-inventado.com',
  direccion: ['Avin', 'guda Inventada 99, Ciudad Ficticia'].join(''),
  iban: 'E' + 'S91 2100 0418 4502 0005 1332',
  palabraLocal: 'keyvon-' + 'proto' + 'type',
};

// Repositorio de prueba con lo necesario para la comprobación.
await mkdir(repo, { recursive: true });
for (const r of ['herramientas/vigilancia.mjs', 'herramientas/ganchos', 'fuente', 'VIGILANCIA-LOCAL.txt']) {
  await cp(join(raiz, r), join(repo, r), { recursive: true });
}
await writeFile(join(repo, '.gitignore'), 'VIGILANCIA-LOCAL.txt\n');
run('git', ['init', '-q', '--bare', remoto], { cwd: tmp });
g('init', '-q', '-b', 'main');
g('config', 'user.name', 'Prueba');
g('config', 'user.email', ANONIMO);
g('config', 'core.hooksPath', 'herramientas/ganchos');
g('remote', 'add', 'origin', remoto);

const resultados = [];
async function caso(nombre, esperado, preparar, accion) {
  await preparar?.();
  const r = accion();
  const bloqueado = r.status !== 0;
  const ok = (esperado === 'bloquea') === bloqueado;
  const motivo = (r.stderr.match(/^\s{2}(.+)$/m) || [])[1] || '';
  resultados.push({ ok, nombre, esperado, obtenido: bloqueado ? 'bloquea' : 'pasa', motivo });
  // Deja el repositorio limpio para el siguiente caso.
  g('reset', '-q', '--hard');
  g('clean', '-qfd', '-e', 'VIGILANCIA-LOCAL.txt');
}
const escribir = (ruta, texto) => writeFile(join(repo, ruta), texto);
const commit = (mensaje = 'Cambio de prueba') => (g('add', '-A'), g('commit', '-q', '-m', mensaje));

// Lo correcto pasa.
await caso('Commit normal (texto de la web)', 'pasa', () => escribir('pagina.html', '<p>Contesta al instante. Escríbenos a soporte@keyvon.es</p>\n'), () => commit('Primera versión'));
await caso('Subida normal (a un GitHub de prueba)', 'pasa', null, () => g('push', '-q', 'origin', 'main'));

// Lo prohibido se bloquea al hacer el commit.
await caso('DNI inventado en un archivo', 'bloquea', () => escribir('a.txt', `NIF: ${INVENTADO.dni}\n`), () => commit());
await caso('Token de GitHub inventado', 'bloquea', () => escribir('a.txt', `const t = "${INVENTADO.token}";\n`), () => commit());
await caso('Teléfono inventado', 'bloquea', () => escribir('a.txt', `Llámame al ${INVENTADO.telefono}\n`), () => commit());
await caso('Correo personal inventado', 'bloquea', () => escribir('a.txt', `${INVENTADO.correo}\n`), () => commit());
await caso('Dirección inventada', 'bloquea', () => escribir('a.txt', `${INVENTADO.direccion}\n`), () => commit());
await caso('Palabra de la lista local', 'bloquea', () => escribir('a.txt', `Ver ${INVENTADO.palabraLocal}\n`), () => commit());
await caso('Archivo interno (CONTEXT.md)', 'bloquea', () => escribir('CONTEXT.md', 'notas\n'), () => (g('add', '-f', 'CONTEXT.md'), g('commit', '-q', '-m', 'notas')));
await caso('Dato inventado en el mensaje del commit', 'bloquea', () => escribir('b.txt', 'hola\n'), () => commit(`Cambio para ${INVENTADO.dni}`));
await caso('Autor con correo personal inventado', 'bloquea', () => escribir('b.txt', 'hola\n'), () => (g('add', '-A'), g('-c', `user.email=${INVENTADO.correo}`, 'commit', '-q', '-m', 'Cambio')));

// Lo que se salta el commit (--no-verify) lo para la subida.
await caso('Subida de un commit hecho saltándose la comprobación (IBAN inventado)', 'bloquea',
  async () => { await escribir('c.txt', `Cuenta ${INVENTADO.iban}\n`); g('add', '-A'); g('commit', '-q', '--no-verify', '-m', 'Cambio'); },
  () => g('push', '-q', 'origin', 'main'));
g('reset', '-q', '--hard', 'origin/main');

// Sin la lista local, bloquea.
await caso('Falta la lista local VIGILANCIA-LOCAL.txt', 'bloquea',
  async () => { await rm(join(repo, 'VIGILANCIA-LOCAL.txt')); await escribir('d.txt', 'hola\n'); },
  () => commit());

await rm(tmp, { recursive: true, force: true });

let fallos = 0;
for (const r of resultados) {
  if (!r.ok) fallos += 1;
  console.log(`${r.ok ? '✔' : '✘'} ${r.nombre}: ${r.obtenido}${r.ok ? '' : ` (se esperaba: ${r.esperado})`}${r.obtenido === 'bloquea' && r.motivo ? `  → ${r.motivo}` : ''}`);
}
console.log(fallos ? `\n${fallos} caso(s) fallan.` : `\nLos ${resultados.length} casos salen como deben.`);
process.exit(fallos ? 1 : 0);
