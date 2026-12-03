// Navegador de pruebas: «Chrome for Testing», descargado dentro de herramientas/navegadores/
// (ignorado por git). No se usa nunca el Chrome instalado en el ordenador: al abrirlo, su
// actualizador intenta modificar la aplicación y macOS pide permiso para «actualizar o eliminar
// otras aplicaciones». Este navegador no tiene actualizador y no toca nada fuera de esta carpeta.
//
// Instalarlo (una vez):  npm run instalar-navegador   (desde herramientas/)

import { chromium } from 'playwright-core';
import { readdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const carpeta = join(dirname(fileURLToPath(import.meta.url)), 'navegadores', 'chrome');

export async function rutaNavegador() {
  const versiones = existsSync(carpeta) ? (await readdir(carpeta)).sort() : [];
  for (const version of versiones.reverse()) {
    for (const plataforma of ['chrome-mac-x64', 'chrome-mac-arm64']) {
      const ruta = join(carpeta, version, plataforma,
        'Google Chrome for Testing.app', 'Contents', 'MacOS', 'Google Chrome for Testing');
      if (existsSync(ruta)) return ruta;
    }
    const linux = join(carpeta, version, 'chrome-linux64', 'chrome');
    if (existsSync(linux)) return linux;
  }
  throw new Error('Falta el navegador de pruebas. Desde herramientas/: npm run instalar-navegador');
}

export async function abrirNavegador() {
  return chromium.launch({ executablePath: await rutaNavegador() });
}

// Con algunos Chrome, close() a veces no vuelve: se cierra con un margen.
export async function cerrarNavegador(navegador) {
  await Promise.race([navegador.close(), new Promise((r) => setTimeout(r, 3000))]);
}
