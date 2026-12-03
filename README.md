# keyvon-web

Web pública de KEYVON, publicada con GitHub Pages en <https://keyvon.es>.

| Página | Fichero | URL |
| --- | --- | --- |
| Portada | `index.html` (generado) | https://keyvon.es/ |
| Aviso legal | `aviso-legal/index.html` (generado cuando está completo) | https://keyvon.es/aviso-legal/ |
| Política de privacidad | `privacidad/index.html` (escrito a mano, no se genera) | https://keyvon.es/privacidad/ |

Este repositorio es **público**. No contiene secretos ni datos personales aparte de los que la web publica a
propósito, y una comprobación automática lo vigila (ver abajo).

## Cómo está hecha

- `fuente/contenido.mjs`: **el único sitio** con los textos de la web y los datos del ejemplo. Para cambiar un
  texto, se cambia aquí y se ejecuta `node herramientas/generar.mjs`. Los ficheros generados no se editan a mano
  (`node herramientas/generar.mjs --comprobar` falla si alguien lo hizo).
- `fuente/plantillas/`: la estructura de cada página (sin textos).
- `recursos/`: diseño (`css/web.css`, con colores, fuentes, espacios y radios en variables al principio),
  el JavaScript de la historia, la fuente, las imágenes y los iconos.
- `herramientas/`: generador, pruebas y mediciones. Sus dependencias y su navegador de pruebas se instalan solo
  dentro de esa carpeta y no se suben.

## Reglas de la web

- Estática: HTML, CSS y JavaScript sin frameworks. La página se lee entera aunque falle el JavaScript.
- **Cero servicios de terceros**: ni Google Fonts, ni analítica, ni píxeles, ni scripts de CDN, ni cookies.
  Si algún día se añade uno, hay que actualizar antes la política de privacidad.
- Accesible y legible en móvil.
- Créditos de fotos y fuentes: `CREDITOS.md`.

## Publicación

Solo se publica una lista cerrada de ficheros (las páginas y sus recursos), definida en
`herramientas/publicacion.mjs`. La publica el flujo `.github/workflows/publicar.yml` cada vez que cambia `main`
(en Settings → Pages, Source = «GitHub Actions»). El resto del repositorio no se publica.

Para ver en local qué se publicaría: `node herramientas/publicacion.mjs <carpeta>`.

## Comprobación de seguridad

`herramientas/vigilancia.mjs` bloquea claves, tokens, datos personales, archivos internos y autores sin el correo
anónimo de GitHub. Se ejecuta:

1. antes de cada commit y con cada mensaje de commit;
2. antes de cada subida a GitHub;
3. en GitHub, antes de publicar.

Los ganchos 1 y 2 se activan una vez en cada copia del repositorio:

```
git config core.hooksPath herramientas/ganchos
```

Necesita además una lista local, `VIGILANCIA-LOCAL.txt`, que no se sube; sin ella, bloquea.
`node herramientas/prueba-vigilancia.mjs` comprueba que bloquea datos inventados y deja pasar lo correcto.

## Política de privacidad

La fuente oficial es `privacidad/index.html`. Para cambiarla:

1. Edita **solo** `privacidad/index.html`.
2. Actualiza la fecha de la línea «Última actualización» (al final del fichero).
3. Haz un commit propio, solo con ese cambio, cuyo mensaje **empiece por `privacidad:`**.

Su dirección y sus anclas no cambian nunca (otras plataformas enlazan a ellas), en especial
`https://keyvon.es/privacidad/#eliminacion-de-datos`.
