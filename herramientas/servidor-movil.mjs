// Servidor para probar la web desde un móvil de la misma wifi.
//
//   node herramientas/servidor-movil.mjs            → escucha en la wifi, puerto 8791
//
// - Solo sirve los ficheros de la web que están en git (páginas, CSS, JS, fuentes, imágenes).
//   Nunca keyvon-web-referencia/, herramientas/, documentos internos ni nada fuera de la lista.
// - Solo responde a direcciones de la red de casa (192.168.x.x, 10.x.x.x, 172.16–31.x.x) y del propio Mac.
// - Se apaga solo a las 2 horas, por si se olvida encendido. Para apagarlo antes: Ctrl+C.

import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { networkInterfaces } from 'node:os';
import { dirname, extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ficherosPublicables } from './publicacion.mjs';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const PUERTO = Number(process.env.PUERTO) || 8791;
const APAGADO_MS = 2 * 60 * 60 * 1000;

// Lista blanca: los mismos ficheros que se publican en keyvon.es (herramientas/publicacion.mjs).
const permitidos = new Set(ficherosPublicables());
// Ficheros nuevos de recursos/ que aún no están en git (p. ej. fotos de la fase 3) no se sirven hasta añadirlos.

const TIPOS = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp',
  '.avif': 'image/avif', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml',
  '.ico': 'image/x-icon', '.webmanifest': 'application/manifest+json',
};

const redLocal = (ip) => /^(::ffff:)?(127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(ip) || ip === '::1';

const ipWifi = Object.values(networkInterfaces()).flat()
  .find((i) => i && i.family === 'IPv4' && !i.internal && /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(i.address))?.address;
if (!ipWifi) {
  console.error('No encuentro la conexión a la wifi de casa.');
  process.exit(1);
}

const servidor = createServer();
// Cada conexión que llega se apunta, aunque luego no pida nada (sirve para saber si el móvil llega al Mac).
servidor.on('connection', (s) => console.log(`  conexión desde ${(s.remoteAddress || '?').replace('::ffff:', '')}`));
servidor.on('request', async (pet, res) => {
  const ip = pet.socket.remoteAddress || '';
  if (!redLocal(ip)) { res.writeHead(403).end(); console.log(`  rechazado (fuera de la red de casa): ${ip}`); return; }
  let ruta = decodeURIComponent(new URL(pet.url, 'http://x').pathname).replace(/^\/+/, '');
  if (ruta === '' || ruta.endsWith('/')) ruta += 'index.html';
  if (!permitidos.has(ruta) && permitidos.has(ruta + '/index.html')) {
    res.writeHead(301, { Location: '/' + ruta + '/' }).end();
    return;
  }
  if (!permitidos.has(ruta)) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('No encontrado');
    console.log(`  404 ${ruta}`);
    return;
  }
  try {
    const datos = await readFile(join(raiz, ruta));
    res.writeHead(200, { 'Content-Type': TIPOS[extname(ruta)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(datos);
    console.log(`  ${ip.replace('::ffff:', '')} → /${ruta}`);
  } catch {
    res.writeHead(404).end();
  }
});

servidor.listen(PUERTO, ipWifi, () => {
  console.log(`Encendido. En el móvil, abre: http://${ipWifi}:${PUERTO}`);
  console.log(`Sirve ${permitidos.size} ficheros de la web. Se apaga solo en 2 horas.`);
});
setTimeout(() => { console.log('Apagado automático (2 horas).'); process.exit(0); }, APAGADO_MS);
