// Imagen para compartir en redes (1200×630) e icono para iPhone (180×180), sacados del diseño de la web.
//
//   node herramientas/imagenes.mjs [url]     (con la web servida en local, p. ej. http://127.0.0.1:8790)
//
// - compartir.png: la portada tal cual (logo, titular, texto y teléfono con la conversación de ejemplo y su
//   aviso), sin menú ni botones, encuadrada a 1200×630. Así siempre coincide con la web.
// - icono-apple.png: el mismo icono de recursos/img/icono.svg, a sangre (iPhone redondea las esquinas).

import sharp from 'sharp';
import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { abrirNavegador, cerrarNavegador } from './navegador.mjs';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const img = join(raiz, 'recursos', 'img');
const base = process.argv[2] || 'http://127.0.0.1:8790';

// Icono para iPhone: sin esquinas redondeadas (las pone el sistema).
const svg = (await readFile(join(img, 'icono.svg'), 'utf8')).replace(/ rx="[\d.]+"/, '');
await sharp(Buffer.from(svg), { density: 300 }).resize(180, 180).png({ compressionLevel: 9 }).toFile(join(img, 'icono-apple.png'));
console.log('  icono-apple.png listo');

// Imagen para compartir.
const navegador = await abrirNavegador();
const pagina = await navegador.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
await pagina.goto(base + '/', { waitUntil: 'networkidle' });
await pagina.addStyleTag({
  content: `
    .saltar, .cabecera-nav, .cabecera-acciones, .hero-botones, .hero-confianza { display: none !important; }
    .cabecera { position: static !important; border-bottom: 0 !important; background: none !important; }
    main > section:not(#top), .pie { display: none !important; }
    #top { padding-top: 6px !important; padding-bottom: 60px !important; }
    .hero-texto { gap: 24px !important; }
    body { zoom: var(--zoom, 1); }
  `,
});
await pagina.evaluate(() => document.fonts.ready);
await pagina.waitForTimeout(300);
// Todo (logo, titular, teléfono y el aviso «Conversación de ejemplo») tiene que caber en 630 px:
// si no cabe, se reduce la escala de la página.
const altoNatural = await pagina.evaluate(() => document.body.getBoundingClientRect().height);
const zoom = Math.min(1, 620 / altoNatural);
await pagina.evaluate((z) => document.body.style.setProperty('--zoom', z), zoom);
await pagina.waitForTimeout(200);
const alto = await pagina.evaluate(() => document.documentElement.scrollHeight);
const top = Math.max(0, Math.round((alto - 630) / 2));
await pagina.screenshot({ path: join(img, 'compartir.png'), clip: { x: 0, y: top, width: 1200, height: 630 } });
console.log(`  (escala ${zoom.toFixed(2)}; alto ${alto} px)`);
const optimizada = await sharp(join(img, 'compartir.png')).png({ palette: true, quality: 90, compressionLevel: 9 }).toBuffer();
await sharp(optimizada).toFile(join(img, 'compartir.png'));
console.log('  compartir.png listo');
await cerrarNavegador(navegador);
process.exit(0);
