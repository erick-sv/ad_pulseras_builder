# Registro de cambios

## En desarrollo

- RF-013 · El visor interactivo muestra las piezas largas de plata y oro a 17 × 8 × 6.5 mm. Se mantienen las dimensiones físicas, el estudio y las miniaturas del carrito.

- RF-013 · El carrusel muestra seis tarjetas de igual altura con el total por pulsera alineado. Plata .925 de 8mm muestra «$3,500 MXN en total» y la de 16mm «$4,000 MXN en total». Se conserva el desglose en Resumen.

- RF-013 · Solo en el visor interactivo, las piezas largas de plata y oro se muestran con 7 mm de ancho y el monograma AD en ambas caras, con la misma orientación vertical. Se conservan las medidas físicas de 17 × 9 × 8 mm, las miniaturas, el render de estudio y las piezas chicas.

- Tarea 02 (PR #82) · RF-002, RF-005 y DS-008. El propietario solicitó habilitar el modo oscuro antes de elegir medidas y mostrar «Generar diseño aleatorio» solo en Catálogo, con flechas sin fondo en la esquina inferior derecha del visor. Se adoptan pestañas subrayadas y una separación vertical de 10 px. Se mantienen la talla, el diámetro, la cantidad de piedras y la pieza con logotipo. El interruptor usa sol y luna. Se retira el título de medidas y se anima el nombre del material seleccionado.

- Tarea 16 · Ampliación aprobada por el propietario (RF-002, DS-002, DS-003 y DS-007). El configurador inicia en modo claro y recuerda el tema elegido desde la barra superior. «Make it real» aparece en la introducción, el título y el fondo del catálogo. Se conserva el visor gris y la paleta dorada en modo oscuro.
- RF-013 y DS-008. El propietario aprobó 17 × 9 × 8 mm para las tres piezas largas, con el mismo nombre comercial y precio. El visor y el resumen usan las nuevas medidas. Los nombres de las piedras se muestran solo al seleccionarlas y siguen disponibles para lectores de pantalla.

- Tarea 16 (PR #80). La introducción conserva el monograma AD y muestra «Make it real» durante una secuencia de dos segundos. La campaña se limita a la introducción. Se mantienen el arranque en paralelo del visor y la preferencia de movimiento reducido.

- Tarea 09 (RF-018, PR #79). El propietario indicó que las fotos ya no están disponibles y autorizó trabajar con los datos conservados. Las dos composiciones son interpretaciones de los colores y la simetría descritos en el historial. La selección de materiales, el diámetro y las secuencias son propuestas para el visor. Ambas muestras usan la placa chica y 20 piedras de 8 mm, con la misma secuencia a cada lado de la placa.
  - Negro y dorado. Desde la placa, una hematita dorada, tres piedras volcánicas, una hematita dorada y cinco volcánicas.
  - Morado, blanco y azul. Desde la placa, dos sugilitas moradas, un ágata blanca, tres jades azules, un ágata blanca y tres sugilitas moradas.

- Tarea 08 (RF-018, PR #78). La muestra de 20 piedras conserva los tres materiales de cada paleta. El generador elige al azar entre cuatro tipos de distribución. El espejo y el degradado se reflejan alrededor de la placa. El degradado ordena los tonos según la luminosidad del color de catálogo. En el patrón de acentos, el material con mayor metalicidad flanquea la placa. Si todos tienen la misma metalicidad se usa el tercer material. Los bloques asimétricos comienzan y terminan con la misma piedra base.

- Tarea 07 (RF-018, PR #77). Se conservan las cinco paletas originales de 10 mm y se añaden Noche violeta, Arena y lava y Rosa y plata. Las de 8 mm son Grafito y oro, Azul glaciar, Bosque, Rosa humo y Tierra. La muestra inicial elige una combinación completa de un solo diámetro. Con alternativas disponibles, el generador evita la combinación actual. Al recargar la misma pestaña, recuerda la última paleta mediante sessionStorage si el navegador lo permite. Las muestras con piedra volcánica también descargan su mapa de relieve.

- Tarea 03 (RF-002, DS-008, PR #76). Se conservó la cámara actual tras validar el encuadre en Chromium sobre `1a24fcb`. La suite de encuadre pasó las seis vistas en tres configuraciones y tres anchos (320, 900 y 1280 px), incluido el zoom intencional. En seis tamaños emulados, la vista inicial y el editor de 20 cm con piedras de 10 mm dejaron al menos 20 px entre la pulsera y el borde del lienzo. Se comprobó por separado que la barra superior no tapara el visor al inicio. La tarea 02 queda pospuesta hasta definir la navegación.

- Tarea 01 (DS-008, PR #75). Los carruseles de materiales y placas vuelven a mostrar la opción seleccionada al reabrir el catálogo o cambiar el ancho disponible. Se ajustan el manejo táctil y el espacio para nombres y precios.

- Se formalizó el uso eficiente de tokens en todo el proyecto. El propietario ejecuta cada auditoría con Codex local mediante un solo comando preparado por AG-001.

- Se registró el [orden de trabajo aprobado](PENDIENTES.md#prioridades-vigentes), incluida la campaña Make it Real. AG-001 retoma la siguiente tarea sin volver a pedir la prioridad. Al cerrar cada tarea, la retira de los pendientes y registra aquí el resultado y el PR correspondiente.

- El visor inicia con las texturas de la pulsera de muestra. La compilación incorpora el catálogo validado por la aplicación y evita solicitar su JSON al abrir GitHub Pages.

- RF-006 y RF-013. Se añaden las dos piezas de Oro 14k Blanco. El propietario confirmó que 8mm y 16mm son nombres comerciales. Se conservan las medidas físicas y los precios. Los diseños anteriores de oro conservan el acabado amarillo.

- RF-005 y DS-008. El catálogo conserva las muestras móviles con nombres en español y oculta temporalmente las acciones de grupo y generación. Se retiran los avisos redundantes del catálogo. Las placas de plata indican .925. El carrusel añade Oro 14 chica y Oro 14 con los tamaños de las placas de plata y totales respectivos de $14,000 y $19,000 MXN por pulsera (RF-006 y RF-013).

- RF-002 y DS-008. El visor gana altura. El interruptor de fondo pasa junto al carrito. Para recuperar el encuadre completo, toca el fondo del visor o pulsa Escape.

- PR #70 · DS-008. El catálogo muestra las texturas en un carrusel horizontal con nombres y selección dorada. Las acciones de edición pasan debajo de las muestras y los botones se redondean.

- El builder permite agregar diseños al carrito, ajustar cantidades, eliminar artículos y pasar a un cobro simulado con confirmación de prueba.
- La vista inicial aleatoria usa 20 piedras y una placa. El carrito muestra una imagen JPEG del diseño, se conserva en el mismo navegador y elimina la miniatura junto con su artículo.

## 0.2.1

- Primera tanda del catálogo AD de 10 mm, con 23 variantes procedentes de las dos listas del propietario. Consulta [Materiales AD](MATERIALS.md).
- El catálogo carga desde un archivo JSON editable y sustituye a los materiales de demostración. Las 23 variantes usan texturas WebP de referencia. El ágata negra de 10 mm se muestra en mate.

## 0.2.0

- El configurador AD abre con una pulsera animada y genera un diseño al elegir una talla y un diámetro disponibles.
- Catálogo permite sustituir las piedras y la placa desde la lista de piezas o el visor 3D.
- El visor y el render de estudio incorporan texturas de piedra renovadas, fondo gris y placas de plata con los grabados de AD.
- Resumen muestra un precio base de $3,500 MXN con placa chica y un cargo de $500 MXN al elegir la placa grande.

- Se incluyen tallas estimadas de 13 a 22 cm, ángulos renovados, fondo alternable y un render sobre un exhibidor de lino.
- El resumen permite descargar la configuración ordenada en JSON y probar un flujo de compra con código y confirmación simulados.
- Jade se ofrece en un solo acabado en el catálogo del builder.
- La placa chica muestra la A al frente y la D al reverso, con grabados oscuros y una textura fina de plata. El modelo coloca las piedras juntas alrededor del aro.
- Se documentan el nombre, el monograma y los archivos de marca en [Identidad de AD Jewelry Store](BRAND.md).

Base del configurador integrada en el [PR #42](https://github.com/erick-sv/ad_pulseras_builder/pull/42).
