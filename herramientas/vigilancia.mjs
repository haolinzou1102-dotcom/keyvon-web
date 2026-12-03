// Comprobación de seguridad: bloquea lo que no debe llegar nunca a este repositorio (que es público).
//
//   node herramientas/vigilancia.mjs --commit             gancho pre-commit: lo que entra en el commit
//   node herramientas/vigilancia.mjs --mensaje <archivo>  gancho commit-msg: el mensaje del commit
//   node herramientas/vigilancia.mjs --subida             gancho pre-push: cada commit nuevo que se sube
//   node herramientas/vigilancia.mjs --repositorio        todos los archivos de git (lo usa la publicación)
//
// Los ganchos están en herramientas/ganchos/ y se activan una vez con:
//   git config core.hooksPath herramientas/ganchos
//
// Busca claves y tokens, DNI/NIE/CIF, teléfonos, IBAN, direcciones con número, correos que no sean de
// keyvon.es, archivos internos, autores de commits sin el correo anónimo de GitHub y las expresiones de la
// lista local VIGILANCIA-LOCAL.txt (ignorada por git). Si esa lista falta, bloquea; solo --repositorio (en
// GitHub, donde no existe) sigue adelante con las comprobaciones generales.
// Los datos del titular que publica la web (fuente/contenido.mjs) están permitidos.
// Nunca escribe el dato encontrado completo: así no lo copia en ningún registro.

import { readFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { sitio, avisoLegal } from '../fuente/contenido.mjs';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const git = (...args) => execFileSync('git', args, { cwd: raiz, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
const gitBuffer = (...args) => execFileSync('git', args, { cwd: raiz, maxBuffer: 64 * 1024 * 1024 });

// ---------------------------------------------------------------------------
// Reglas generales (públicas)
// ---------------------------------------------------------------------------

const SECRETOS = [
  ['clave privada', /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
  ['token de GitHub', /\b(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{40,})/],
  ['clave de AWS', /\bAKIA[0-9A-Z]{16}\b/],
  ['clave de Google', /\bAIza[0-9A-Za-z_-]{35}\b/],
  ['clave de API (sk-…)', /\bsk-(?:ant-|proj-)?[A-Za-z0-9_-]{20,}/],
  ['clave de pagos', /\b[rsp]k_(?:live|test)_[A-Za-z0-9]{16,}/],
  ['token de Slack', /\bxox[abprs]-[A-Za-z0-9-]{10,}/],
  ['token de Meta', /\bEAA[A-Za-z0-9]{30,}/],
  ['token JWT', /\beyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\./],
  ['contraseña dentro de una dirección', /\b[a-z][a-z0-9+.-]*:\/\/[^\s/:@'"]+:[^\s/@'"]+@/i],
  ['secreto asignado a una variable', /\b(?:api[_-]?key|secret|token|passw(?:or)?d|contraseña|clave)\s*[:=]\s*['"][^'"\s]{8,}['"]/i],
];

const LETRAS_DNI = 'TRWAGMYFPDXBNJZSQVHLCKE';
const dniValido = (num, letra) => LETRAS_DNI[Number(num) % 23] === letra;

const DATOS = [
  ['DNI', /\b(\d{8})[- ]?([A-Z])\b/g, (m) => dniValido(m[1], m[2])],
  ['NIE', /\b([XYZ])[- ]?(\d{7})[- ]?([A-Z])\b/g, (m) => dniValido('XYZ'.indexOf(m[1]) + m[2], m[3])],
  ['CIF', /\b[ABCDEFGHJNPQRSUVW][- ]?\d{7}[- ]?[0-9A-J]\b/g],
  ['teléfono', /(?:\+34|\b0034)[\s.-]?[6789]\d{2}[\s.-]?\d{2,3}[\s.-]?\d{2,3}(?:[\s.-]?\d{2,3})?|\b[67]\d{8}\b|\btel:\+?\d/g],
  ['IBAN', /\b[A-Z]{2}\d{2}(?:[ ]?[A-Z0-9]{4}){4,7}\b/g],
  ['dirección con número', /(?:\b[Cc]alle|\bC\/|\b[Cc]arrer|\b[Aa]venida|\b[Aa]vinguda|\bAvda\.?|\bAv\.|\b[Pp]laza|\b[Pp]laça|\b[Pp]aseo|\b[Pp]asseig|\b[Rr]onda|\b[Tt]ravessera)\s+(?:[^\s,.;:<>"=]+\s+){0,5}?[^\s,.;:<>"=]*,?\s*(?:n[º°o]\.?\s*)?\d{1,4}\b/gu],
];

const CORREO = /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}/g;
const correoPermitido = (c) => /@keyvon\.es$/i.test(c) || /@users\.noreply\.github\.com$/i.test(c)
  || ['noreply@github.com', 'noreply@anthropic.com', 'git@github.com'].includes(c.toLowerCase());

// Archivos que nunca se suben.
const RUTAS = [
  /(^|\/)(CLAUDE|CONTEXT)\.md$/, /(^|\/)NOTAS-LOCALES\.md$/, /(^|\/)VIGILANCIA-LOCAL\.txt$/, /^\.notas\.git\//,
  /^keyvon-web-referencia/, /\.zip$/i, /(^|\/)\.env/, /\.(pem|key|p12|pfx|keystore)$/i, /(^|\/)id_(rsa|ed25519|ecdsa)/,
  /(^|\/)\.npmrc$/, /(^|\/)node_modules\//,
];

// Autores y responsables de commits: solo el correo anónimo de GitHub.
const autorPermitido = (correo) => /@users\.noreply\.github\.com$/i.test(correo) || correo === 'noreply@github.com';

// Lo que publica la web a propósito (una sola verdad: fuente/contenido.mjs).
const PERMITIDOS_WEB = [sitio.correo, ...avisoLegal.titular.campos.map((c) => c.valor)].filter(Boolean);

// ---------------------------------------------------------------------------
// Lista local (VIGILANCIA-LOCAL.txt, ignorada por git)
// ---------------------------------------------------------------------------

function leerListaLocal(obligatoria) {
  const ruta = join(raiz, 'VIGILANCIA-LOCAL.txt');
  if (!existsSync(ruta)) {
    if (obligatoria) {
      console.error('BLOQUEADO: falta VIGILANCIA-LOCAL.txt (la lista local de la comprobación de seguridad).');
      process.exit(1);
    }
    return { prohibidos: [], permitidos: [] };
  }
  const prohibidos = [];
  const permitidos = [];
  let seccion = '';
  for (const linea of readFileSync(ruta, 'utf8').split('\n')) {
    const l = linea.trim();
    if (!l || l.startsWith('#')) continue;
    if (/^\[(prohibido|permitido)\]$/.test(l)) { seccion = l; continue; }
    if (seccion === '[prohibido]') {
      const sensible = l.startsWith('(?-i)');
      prohibidos.push(new RegExp(sensible ? l.slice(5) : l, sensible ? 'u' : 'iu'));
    } else if (seccion === '[permitido]') permitidos.push(l);
  }
  return { prohibidos, permitidos };
}

// ---------------------------------------------------------------------------
// Revisión de un texto
// ---------------------------------------------------------------------------

const tapar = (s) => (s.length <= 4 ? '****' : `${s.slice(0, 2)}${'*'.repeat(Math.min(8, s.length - 2))}`);
const linea = (texto, indice) => texto.slice(0, indice).split('\n').length;

function revisarTexto(texto, donde, lista, hallazgos) {
  let t = texto;
  for (const p of [...PERMITIDOS_WEB, ...lista.permitidos]) t = t.split(p).join(' '.repeat(p.length));
  const apuntar = (tipo, indice, valor) => hallazgos.push(`${donde}:${linea(t, indice)}  ${tipo} (${tapar(valor)})`);

  for (const [tipo, re] of SECRETOS) {
    const m = re.exec(t);
    if (m) apuntar(tipo, m.index, m[0]);
  }
  for (const [tipo, re, valido] of DATOS) {
    for (const m of t.matchAll(re)) if (!valido || valido(m)) apuntar(tipo, m.index, m[0]);
  }
  for (const m of t.matchAll(CORREO)) if (!correoPermitido(m[0])) apuntar('correo', m.index, m[0]);
  for (const re of lista.prohibidos) {
    const m = re.exec(t);
    if (m) apuntar('palabra prohibida (lista local)', m.index, m[0]);
  }
}

const esBinario = (buf) => buf.subarray(0, 8000).includes(0);

function revisarArchivo(ruta, contenido, donde, lista, hallazgos) {
  if (RUTAS.some((re) => re.test(ruta))) { hallazgos.push(`${donde}  archivo que nunca se sube`); return; }
  if (esBinario(contenido)) return;
  revisarTexto(contenido.toString('utf8'), donde, lista, hallazgos);
}

// ---------------------------------------------------------------------------
// Modos
// ---------------------------------------------------------------------------

const modo = process.argv[2];
const hallazgos = [];

if (modo === '--commit') {
  const lista = leerListaLocal(true);
  const autor = git('var', 'GIT_AUTHOR_IDENT').match(/<([^>]*)>/)?.[1] || '';
  if (!autorPermitido(autor)) hallazgos.push(`autor del commit: correo que no es el anónimo de GitHub (${tapar(autor)})`);
  const rutas = git('diff', '--cached', '--name-only', '--diff-filter=ACMR', '-z').split('\0').filter(Boolean);
  for (const r of rutas) revisarArchivo(r, gitBuffer('show', `:${r}`), r, lista, hallazgos);
} else if (modo === '--mensaje') {
  const lista = leerListaLocal(true);
  const texto = readFileSync(process.argv[3], 'utf8').split('\n').filter((l) => !l.startsWith('#')).join('\n');
  revisarTexto(texto, 'mensaje del commit', lista, hallazgos);
} else if (modo === '--subida') {
  const lista = leerListaLocal(true);
  const entrada = readFileSync(0, 'utf8').trim();
  for (const l of entrada ? entrada.split('\n') : []) {
    const [, localSha] = l.split(' ');
    if (!localSha || /^0+$/.test(localSha)) continue; // borrar una rama no sube nada
    const commits = git('rev-list', localSha, '--not', '--remotes').split('\n').filter(Boolean);
    for (const c of commits) {
      const corto = c.slice(0, 7);
      const [ae, ce] = git('log', '-1', '--format=%ae%n%ce', c).trim().split('\n');
      if (!autorPermitido(ae)) hallazgos.push(`commit ${corto}: autor con correo que no es el anónimo de GitHub (${tapar(ae)})`);
      if (!autorPermitido(ce)) hallazgos.push(`commit ${corto}: responsable con correo que no es el anónimo de GitHub (${tapar(ce)})`);
      revisarTexto(git('log', '-1', '--format=%B', c), `commit ${corto} (mensaje)`, lista, hallazgos);
      const cambios = git('diff-tree', '-r', '--root', '--no-commit-id', '--name-status', '--no-renames', '-z', c).split('\0').filter(Boolean);
      for (let i = 0; i < cambios.length; i += 2) {
        const [estado, ruta] = [cambios[i], cambios[i + 1]];
        if (estado === 'D') continue;
        revisarArchivo(ruta, gitBuffer('show', `${c}:${ruta}`), `commit ${corto} ${ruta}`, lista, hallazgos);
      }
    }
  }
} else if (modo === '--repositorio') {
  const lista = leerListaLocal(false);
  for (const r of git('ls-files', '-z').split('\0').filter(Boolean)) {
    revisarArchivo(r, readFileSync(join(raiz, r)), r, lista, hallazgos);
  }
} else {
  console.error('Uso: node herramientas/vigilancia.mjs --commit | --mensaje <archivo> | --subida | --repositorio');
  process.exit(2);
}

if (hallazgos.length) {
  console.error(`\nBLOQUEADO por la comprobación de seguridad (${hallazgos.length}):\n  ${hallazgos.join('\n  ')}`);
  console.error('\nCorrige el problema. No se salta nunca con --no-verify: si crees que es un error, para y avisa.\n');
  process.exit(1);
}
console.log(`Comprobación de seguridad: correcto (${modo.slice(2)}).`);
