# Pendientes del builder

- Confirmar la lista de materiales, variantes y acabados de 8 mm para habilitar ese diámetro.
- Comparar los 23 materiales de 10 mm con fotografías de las piedras reales y ajustar las texturas de referencia.
- Validar físicamente las cantidades estimadas por talla y el ajuste con ambas placas.
- Conectar el diseño exportado con pedidos reales, incluido el folio, la persistencia del pedido y la confirmación al cliente.
- Elegir la pasarela e implementar y verificar cobros reales.

El builder ya permite agregar diseños a un carrito local con miniaturas, editar cantidades y completar un cobro simulado con código de prueba. La implementación del carrito y la vida útil de las imágenes están descritas en [Arquitectura](ARCHITECTURE.md#carrito-y-miniaturas-de-demostración).

## Personalización y espacio del builder

- Agregar en Catálogo una opción para aplicar un material a todas las piedras de la pulsera de una sola vez.
- Incorporar los patrones simétricos de Heriberto. Usar la placa como referencia y reflejar la secuencia de una mitad en la otra, de manera que las piezas a igual distancia de la placa coincidan. Las fotos compartidas muestran dos referencias visuales, una en tonos negros y dorados y otra en morado, blanco y azul. Confirmar los nombres de los materiales antes de asignarlos a variantes del catálogo.
- En móvil y tableta, quitar el botón de ángulos y permitir que el usuario gire la pulsera libremente con los dedos.
- Al seleccionar una piedra, enfocar con el visor la piedra seleccionada.
- Retirar el menú «Piezas de la pulsera».
- Ampliar la variedad de patrones con los materiales disponibles, más allá de repetir bloques de tres piedras.
- Retirar de la vista inicial la leyenda «Pulsera de ejemplo» y el conteo de piedras que la acompaña.
- Unificar el encabezado «Configurador de pulseras» con el bloque del visor y retirar el título «Visor 3D».
- Dar al builder más espacio en pantalla.
- Agregar en Catálogo una acción para generar un diseño aleatorio mientras el cliente personaliza su pulsera.

## Patrones de color para la vista inicial

- Continuar la investigación de paletas y secuencias para la pulsera aleatoria de inicio. Probar materiales del catálogo por diámetro y considerar el tono de fondo, el acabado mate, los reflejos metálicos y las vetas o motas de cada textura.
- Probar la selección aleatoria de una paleta y un patrón compatibles. Variar entre mitades en espejo, bloques de distinto tamaño, transiciones de claro a oscuro y bases con acentos a distancias iguales de la placa. Conservar el mínimo acordado de 20 piedras en la vista inicial.
- Comparar las propuestas con el visor en fondo claro y oscuro. Verificar que se distingan las piezas y la placa y que las texturas más llamativas conserven protagonismo. Usar los colores del catálogo como referencia inicial y contrastar con las muestras físicas cuando estén disponibles.

Primeras propuestas con materiales AD de 10 mm:

| Paleta | Materiales | Patrón para probar |
| --- | --- | --- |
| Negro y miel | Ágata negra mate, ágata amarillo miel y hematita gris plateada | Base negra con tramos miel en espejo y acentos metálicos junto a la placa. |
| Azul y blanco | Aventurina azul marino, ágata azul y ágata blanca Dragon Vein | Transición azul oscuro a claro hacia el extremo opuesto de la placa. |
| Verde en contraste suave | Aventurina verde oscuro, aventurina verde claro y ágata blanca Dragon Vein | Dos bloques verdes por lado y un tramo blanco como punto focal. |
| Azul con acentos cálidos | Hematita azul, cornalina y ágata blanca Dragon Vein | Base azul con acentos cálidos en espejo, separados por blanco. |
| Turmalina y rodonita | Ágata negra mate, rodonita y Perlin Tourmaline | Base oscura con bloques cortos de rodonita y turmalina multicolor en posiciones destacadas. |

Las propuestas trasladan las armonías análogas y complementarias de la teoría del color al catálogo AD. La turmalina se trata como acento multicolor por su variación de tonos. [Teoría del color de IxDF](https://ixdf.org/literature/topics/color-theory) · [Turmalina en GIA](https://www.gia.edu/tourmaline) · [Catálogo AD](MATERIALS.md)

## Garantía en la confirmación de demostración

El propietario pidió expresamente incluir el mensaje «de que tiene garantia de por vida» en la pantalla de agradecimiento. La demostración muestra esa mención. Queda pendiente confirmar las condiciones, la cobertura y el canal de atención antes de habilitar compras reales.
