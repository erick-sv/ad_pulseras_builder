# Catálogo AD · primera tanda de 10 mm

La lista procede de las dos fotografías enviadas por el propietario para la versión 0.2.1. Las variantes se ofrecen por separado en **Materiales AD · 10 mm**. Las 23 texturas WebP son recreaciones visuales generadas para este catálogo a partir de las descripciones. Sus vetas, colores y poros deben ajustarse con fotografías de las muestras físicas cuando estén disponibles.

| Material | Variantes de 10 mm |
| --- | --- |
| Ágata | Negra mate, amarilla, azul, blanca Dragon Vein, rosa, verde, naranja Dragon Vein, amarillo miel, Mixed y café Dragon Vein |
| Jaspe dálmata | Jaspe dálmata |
| Cornalina | Cornalina |
| Rodonita | Rodonita |
| Hematita | Gris plateada, azul y púrpura |
| Obsidiana | Obsidiana |
| Piedra volcánica | Piedra volcánica |
| Aventurina | Verde oscuro, verde claro, azul marino y café/naranja |
| Perlin Tourmaline | Nombre confirmado por el propietario. Especie mineral y apariencia de la pieza pendientes de verificar con el proveedor |

## Perlin Tourmaline

El propietario confirmó el nombre de catálogo **Perlin Tourmaline** para la pieza de 10 mm. La búsqueda del nombre exacto no aportó una ficha gemológica o comercial verificable. El GIA describe la turmalina como un grupo con varias especies y colores; una textura oscura no permite identificar la especie de esta pieza. El archivo visual actual es una recreación provisional hasta contar con una muestra o ficha de proveedor. [GIA · Tourmaline Description](https://www.gia.edu/tourmaline-description)

## Edición del catálogo

El builder carga [materials.json](../public/catalog/materials.json) al abrirse. En un despliegue que permite sustituir archivos estáticos, se puede actualizar `catalog/materials.json` junto con las texturas en `assets/materials/` sin recompilar el JavaScript. En desarrollo se editan los mismos archivos dentro de `public/` y se recarga la página. Este archivo no representa existencias ni administra ventas.

Cada entrada incluye `name`, `diameterMm` (8 o 10), `color` hexadecimal, `textureUrl` en WebP y `roughness` de 0 a 1. Las combinaciones de nombre y diámetro son únicas. El primer material de cada diámetro se usa para generar el diseño inicial. El ágata negra de 10 mm usa `finish: "matte"`, conforme a la lista confirmada.

El catálogo del cliente usa las 23 variantes de 10 mm de las fotos. La opción de 8 mm se habilita cuando el archivo contiene materiales para ese diámetro; su lista de AD queda pendiente.
