// Prepara las fotos de la web: descarga el original de Pexels (si falta), recorta y guarda versiones
// ligeras en recursos/img/fotos/ (WebP + JPG de respaldo).
//
//   node herramientas/fotos.mjs
//
// Licencia y autor de cada foto: CREDITOS.md. Qué foto usa cada persona o inmueble: fuente/contenido.mjs.
// Los originales se guardan en herramientas/resultados/fotos-originales/ (no se suben).

import sharp from 'sharp';
import { mkdir, writeFile, access } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const aqui = dirname(fileURLToPath(import.meta.url));
const originales = join(aqui, 'resultados', 'fotos-originales');
const destino = join(aqui, '..', 'recursos', 'img', 'fotos');

// recorte: centro (x, y) en fracciones del ancho y alto; lado del cuadrado en fracción del lado menor.
const FOTOS = [
  { nombre: 'laura', pexels: 6954210, tipo: 'cara', recorte: { x: 0.58, y: 0.36, lado: 0.74 } },
  { nombre: 'marc', pexels: 11357069, tipo: 'cara', recorte: { x: 0.485, y: 0.45, lado: 0.46 } },
  { nombre: 'jordi', pexels: 9092308, tipo: 'cara', recorte: { x: 0.47, y: 0.33, lado: 0.74 } },
  { nombre: 'sara', pexels: 15486158, tipo: 'cara', recorte: { x: 0.45, y: 0.42, lado: 0.95 } },
  { nombre: 'anna', pexels: 7550900, tipo: 'cara', recorte: { x: 0.48, y: 0.44, lado: 0.5 } },
  { nombre: 'fachada', pexels: 19866593, tipo: 'franja', foco: 0.45 },
  { nombre: 'interior', pexels: 18428085, tipo: 'franja', foco: 0.62 },
];

const CARA = 96; // px: los avatares se ven a 16–38 px; 96 cubre pantallas de alta densidad
const FRANJA = { ancho: 480, alto: 200 }; // cada mitad de la franja de la ficha (84 px de alto en pantalla)

const existe = (r) => access(r).then(() => true, () => false);

async function original(f) {
  const ruta = join(originales, `${f.pexels}.jpg`);
  if (!(await existe(ruta))) {
    const url = `https://images.pexels.com/photos/${f.pexels}/pexels-photo-${f.pexels}.jpeg?auto=compress&cs=tinysrgb&w=1200`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`No se pudo descargar ${url}: ${res.status}`);
    await writeFile(ruta, Buffer.from(await res.arrayBuffer()));
    console.log(`  descargada ${f.pexels}`);
  }
  return ruta;
}

await mkdir(originales, { recursive: true });
await mkdir(destino, { recursive: true });

for (const f of FOTOS) {
  const ruta = await original(f);
  const img = sharp(ruta).rotate();
  const { width: w, height: h } = await img.metadata();
  let base;
  if (f.tipo === 'cara') {
    const lado = Math.round(Math.min(w, h) * f.recorte.lado);
    const left = Math.min(Math.max(0, Math.round(w * f.recorte.x - lado / 2)), w - lado);
    const top = Math.min(Math.max(0, Math.round(h * f.recorte.y - lado / 2)), h - lado);
    base = img.extract({ left, top, width: lado, height: lado }).resize(CARA, CARA);
  } else {
    // Franja horizontal: ancho completo y una banda centrada en `foco` (fracción del alto).
    const altoBanda = Math.round(w * FRANJA.alto / FRANJA.ancho);
    const top = Math.min(Math.max(0, Math.round(h * f.foco - altoBanda / 2)), h - altoBanda);
    base = img.extract({ left: 0, top, width: w, height: altoBanda }).resize(FRANJA.ancho, FRANJA.alto);
  }
  // Sin metadatos (EXIF, GPS…): sharp no los copia salvo que se pida.
  await base.clone().webp({ quality: 72, effort: 6 }).toFile(join(destino, `${f.nombre}.webp`));
  await base.clone().jpeg({ quality: 74, mozjpeg: true }).toFile(join(destino, `${f.nombre}.jpg`));
  console.log(`  ${f.nombre}: webp y jpg listos`);
}
