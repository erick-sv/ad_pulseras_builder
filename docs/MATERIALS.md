# Catálogo AD

## Piedras de 8 mm

La lista manuscrita del propietario aporta **32 variantes**. Se excluyó el renglón tachado. La hematita plateada inicia los diseños de 8 mm por ser la primera en la lista.

| Familia | Variantes de 8 mm |
| --- | --- |
| Hematita | Plateada, dorada y arcoíris |
| Ágata | Pavo real (Peacock), blanca |
| Ojo de gato (Cat’s Eye) | Azul, rosa y blanco |
| Jade | Limón, verde oscuro, serpentino, azul, azul cielo, carmesí, blanco y rosa, verde y rosa (persa) |
| Jaspe | Sedimento marino, beige (Tan Jasper), cebra |
| Cuarzo | Ahumado, rojo |
| Aurora Glass | Azul y amarillo |
| Otras | Piedra volcánica, peridoto, sugilita morada, unakita, prehnita, labradorita gris, cornalina, Brush Lemon Jade y piedra fosforescente |

Las 32 variantes de 8 mm tienen texturas WebP propias generadas de forma procedural. La piedra volcánica usa además un mapa de relieve para los poros. Los reflejos y colores son orientativos. La piedra fosforescente se representa bajo luz normal. Falta contrastar las texturas con muestras físicas.

## Piedras de 10 mm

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
| Perlin Tourmaline | Turmalina natural multicolor en pieza redonda, según la ficha comercial compartida por el propietario |

## Perlin Tourmaline

El propietario identificó **Perlin Tourmaline** como una hebra comercial de piezas redondas de turmalina natural multicolor para joyería. Para **10 mm**, las fichas de Amazon compartidas indican **24 piezas por hebra** y una **perforación aproximada de 1.4 mm**. Estos datos describen la presentación del proveedor. La cantidad de piezas por pulsera se calcula con la tabla de tallas del builder. [Amazon Bélgica](https://www.amazon.com.be/-/en/Perlin-Tourmaline-Precious-Necklace-Bracelet/dp/B07HCHB8VW) · [Amazon EE. UU.](https://www.amazon.com/-/he/Perlin-Tourmaline-Set/dp/B07HCJC97T)

La textura del visor es una recreación multicolor. Las otras presentaciones indicadas son 4 mm (50 piezas, orificio de 0.9 mm), 6 mm (40 piezas, orificio de 1 mm) y 8 mm (30 piezas, orificio de 1.1 mm). Son datos de referencia del proveedor; el catálogo de AD mantiene esta variante en 10 mm.

## Edición del catálogo

El builder carga [materials.json](../public/catalog/materials.json) al abrirse. En un despliegue que permite sustituir archivos estáticos, se puede actualizar `catalog/materials.json` junto con las texturas en `assets/materials/` sin recompilar el JavaScript. En desarrollo se editan los mismos archivos dentro de `public/` y se recarga la página. Este archivo no representa existencias ni administra ventas.

Cada entrada incluye `name`, `diameterMm` (8 o 10), `color` hexadecimal, `textureUrl` en WebP y `roughness` de 0 a 1. Los campos opcionales `metalness` y `clearcoat` van de 0 a 1 y ajustan los reflejos. `bumpUrl` apunta a un WebP en escala de grises para simular relieve, como los poros de la piedra volcánica. Las combinaciones de nombre y diámetro son únicas. El primer material de cada diámetro se usa para generar el diseño inicial. El ágata negra de 10 mm usa `finish: "matte"`, conforme a la lista confirmada.

El catálogo contiene 55 variantes. Al elegir un diámetro se muestran únicamente las 32 de 8 mm o las 23 de 10 mm correspondientes.
