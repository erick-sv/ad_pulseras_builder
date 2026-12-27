# Bracelet Builder — Requerimientos del producto

- Versión: 0.6
- Estado: Alcance confirmado; detalles y criterios pendientes de aprobación
- Alcance: Configurador web de pulseras artesanales

## 1. Visión

Permitir que los clientes diseñen una pulsera personalizada mediante un configurador tridimensional interactivo, inspirado en experiencias como Nike By You. El diseño digital deberá poder reproducirse físicamente por el equipo de fabricación artesanal.

## 2. Objetivos

- Visualizar una pulsera y sus cambios en tiempo real.
- Personalizar individualmente sus componentes.
- Representar materiales y acabados disponibles en el catálogo real.
- Generar una configuración ordenada que permita fabricar la pieza.

## 3. Alcance y prioridades

El MVP será exclusivamente un simulador 3D integrado en el sitio React existente. Admitirá pulseras elásticas de piedras de 8 y 10 mm, con una pulsera generada a partir de las medidas confirmadas, sustitución individual de piedras desde Catálogo y placas con logotipo. Los separadores metálicos se reservan para fases futuras. La mezcla de diámetros depende de reglas de diseño aún pendientes.

Quedan fuera del MVP el cobro real, la persistencia remota de diseños, los pedidos y la integración comercial. La demostración incorpora el carrito local y el cobro simulado descritos en RF-016. No se prescribe un motor 3D ni otras dependencias.

## 4. Actores

- Cliente: diseña y revisa una pulsera.
- Fabricante: interpreta la configuración para elaborar la pieza.
- Administrador de catálogo: actor propuesto para una fase posterior.

## 5. Requerimientos funcionales

El alcance indicado en la sección 3 está confirmado por el usuario. Los criterios de aceptación y funcionalidades adicionales son propuestas pendientes de aprobación, salvo el comportamiento de cámara de RF-002 y el alcance de demostración de RF-006, RF-008, RF-010, RF-013, RF-016, RF-018 y RF-019.

El propietario autorizó para la demo del PR #42 simplificar Resumen a medidas, piezas y precio (RF-010), mostrar $3,500 MXN de base y $500 MXN adicionales por la placa grande (RF-013), y usar placa chica en los diseños iniciales (RF-006 y RF-018).

| ID | Requerimiento | Criterio de aceptación | Fase |
|---|---|---|---|
| RF-001 | Visualizar una pulsera en 3D. | Se muestra una pulsera compuesta por piezas diferenciables. | MVP |
| RF-002 | Inspeccionar la pulsera con giro táctil o vistas diagonales predefinidas y zoom limitado. | Los botones Frente, Atrás, Izquierda, Derecha, Arriba y Abajo cambian el ángulo con una transición suave y pausada y marcan la vista activa. Los ángulos aparecen a la derecha del visor en pantallas amplias y dentro de un control desplegable de Vistas sobre el visor en pantallas compactas. El encuadre inicial muestra la pulsera completa en las seis vistas. La rueda o el pellizco permiten acercar dentro de sus límites y pueden recortar la pulsera para ver detalles. Cambiar de ángulo conserva el acercamiento. En dispositivos cuyo puntero principal es táctil, el giro se controla arrastrando y se oculta el selector de ángulos. El interruptor «Modo oscuro», disponible junto al carrito desde la vista inicial antes de elegir talla o diámetro, cambia el tema del editor y el fondo del visor sin perder la configuración. El modo claro es el inicial y se recuerda la preferencia si el navegador lo permite. Un toque selecciona la pieza. Al seleccionar una piedra, el visor centra la mirada en ella y permite volver al encuadre completo tocando el espacio vacío del visor o pulsando Escape. Se conserva la selección. Si Vistas está abierto, Escape cierra primero ese menú. El paneo permanece desactivado. Cambiar de vista o de zoom conserva la configuración. Reemplazar la placa conserva el ángulo seleccionado. | MVP |
| RF-003 | Consultar el catálogo de piedras. | Catálogo muestra las piezas del diseño y los materiales habilitados para sustituir la piedra seleccionada. La sustitución conserva la cantidad, el diámetro y la posición. | MVP |
| RF-004 | Seleccionar una cuenta individual. | La cuenta seleccionada queda identificada visualmente. | MVP |
| RF-005 | Sustituir el material de una piedra o de todas. | En modo individual cambia únicamente la posición seleccionada. El propietario mantiene oculta la aplicación a todas las piedras. La opción «Aplicar a todas las piedras» habilita elegir un material del diámetro actual para todas las piedras en una sola operación, conservando la placa, la talla y el orden de las posiciones. «Generar diseño aleatorio» aparece solo en Catálogo como icono de mezcla sin fondo en la esquina inferior derecha del visor y cambia la distribución de materiales dentro del mismo diámetro sin cambiar talla, placa ni cantidad. | MVP |
| RF-006 | Editar accesorios metálicos y piezas centrales. | La pulsera inicial incluye Plata .925 8mm. El carrusel ofrece Plata .925, Oro 14k Amarillo y Oro 14k Blanco en tamaños comerciales 8mm y 16mm conservando el índice de la placa, las cuentas, la talla y la vista. Los separadores quedan para una fase futura. | MVP |
| RF-007 | Respetar el acabado disponible para el material seleccionado. | Cada variante tiene un solo acabado, incluido el mate del ágata negra de 10 mm. Jade conserva su acabado original. El catálogo no muestra un selector de acabado y el dominio rechaza los acabados alternativos. | MVP |
| RF-008 | Seleccionar el tamaño de muñeca. | El builder pide al inicio la circunferencia de muñeca de 13 a 22 cm y el tamaño de piedra. Las tallas de 13 a 22 cm se pueden combinar con cuentas de 8 o 10 mm según la tabla de cantidades iniciales aprobada en DOMAIN_RULES.md. Al elegir una combinación disponible distinta, el builder vuelve a generar la pulsera con sus piedras iniciales. Una combinación no disponible conserva el diseño actual y muestra un aviso. | MVP |
| RF-009 | Consultar el orden de componentes. | Se muestra una secuencia que corresponde al diseño 3D. | MVP |
| RF-010 | Validar la configuración. | El dominio conserva sus comprobaciones de composición y referencia. Resumen muestra las medidas, las piezas y el desglose del precio. | MVP |
| RF-011 | Obtener el resumen de fabricación. | El resumen identifica componentes, cantidades, orden, medidas y acabados aplicables. | Posterior / por confirmar |
| RF-012 | Deshacer y rehacer inserciones y eliminaciones de cuentas durante la sesión. | Función retirada del alcance actual del builder. | Fuera de alcance |
| RF-013 | Mostrar el precio de la pulsera. | Para 8mm y 16mm respectivamente, los totales por pulsera son $3,500 y $4,000 MXN en Plata .925 y $14,000 y $19,000 MXN en Oro 14k Amarillo o Blanco. | Demostración |
| RF-014 | Guardar y recuperar diseños. | Se recupera una configuración previamente guardada sin alterar su composición. | Posterior |
| RF-015 | Compartir diseños. | El destinatario puede consultar la configuración compartida. | Posterior |
| RF-016 | Agregar diseños al carrito de demostración. | El carrito guarda talla, piezas en orden, acabados y placa en el mismo navegador. Muestra una miniatura del diseño, agrupa configuraciones idénticas, permite ajustar cantidades o quitar artículos y muestra el total de unidades en el encabezado. Comprar abre el cobro simulado con el subtotal del carrito. Al confirmar se muestra el código de prueba y se eliminan los artículos y sus miniaturas del almacenamiento local. | Demostración |
| RF-017 | Reordenar componentes mediante drag and drop. | Función retirada del alcance actual del builder. | Fuera de alcance |
| RF-018 | Generar la pulsera inicial según las medidas. | El builder usa la tabla aprobada de DOMAIN_RULES.md y comienza con placa chica. Identifica como estimadas las combinaciones pendientes de prueba física. Mientras se eligen las medidas, el visor muestra una pulsera aleatoria de ejemplo con al menos 20 piezas de piedra y una placa, que gira salvo con movimiento reducido. Al elegir talla y diámetro, el builder carga la pulsera y abre Catálogo en la misma pantalla. | MVP |
| RF-019 | Seleccionar piedras de 8 o 10 mm. | La selección de piedra pequeña de 8 mm o grande de 10 mm se combina con la talla. Al completar una combinación confirmada, la pulsera se genera automáticamente a partir de la tabla de cantidades iniciales de demostración. La mezcla de diámetros requiere reglas aprobadas. | MVP |
| RF-020 | Aplicar patrones automáticos. | Función retirada del alcance actual del builder. | Fuera de alcance |
| RF-021 | Integrar el simulador en el sitio React existente. | El configurador puede utilizarse dentro del sitio sin afectar sus funcionalidades existentes. | MVP |

## 6. Requerimientos no funcionales

| ID | Requerimiento | Validación propuesta |
|---|---|---|
| RNF-001 | Experiencia responsive. | Probar los tamaños de pantalla y dispositivos que se acuerden. |
| RNF-002 | Rendimiento interactivo. | Medir FPS, tiempos de carga y respuesta; umbrales y dispositivos pendientes. |
| RNF-003 | Fidelidad visual. | Comparar materiales, dimensiones y acabados con muestras físicas aprobadas. Las variaciones naturales no se garantizan idénticas. |
| RNF-004 | Usabilidad y accesibilidad. | Ofrecer controles alternativos a la selección 3D y verificar navegación por teclado y etiquetas accesibles. |
| RNF-005 | Compatibilidad. | Validar los navegadores acordados y ofrecer un mensaje útil cuando no se pueda renderizar la escena. |
| RNF-006 | Consistencia. | La escena, la secuencia y el resumen deben representar la misma configuración. |
| RNF-007 | Seguridad. | Validar entradas y, cuando exista integración comercial, verificar precios y disponibilidad en una fuente confiable del servidor. |
| RNF-008 | Mantenibilidad y trazabilidad. | Vincular los cambios y pruebas a identificadores de requerimientos aprobados. |

## 7. Datos conceptuales

- Componente: identificador, tipo, material, dimensiones físicas, acabado y referencia visual.
- Configuración: tamaño de muñeca, secuencia ordenada de componentes y parámetros de personalización.
- Catálogo: componentes disponibles y compatibilidades.
- Resumen de fabricación: configuración y cantidades necesarias.

Estos conceptos no constituyen un esquema de base de datos ni una decisión de arquitectura.

## 8. Decisiones pendientes

- DP-001: Resuelta: únicamente pulseras elásticas de piedras.
- DP-002: Diámetros confirmados: 8 y 10 mm. Catálogo real y acabados pendientes.
- DP-003: Medidas de muñeca, holgura y reglas para determinar cantidad de cuentas.
- DP-004: Resuelta parcialmente: inicio con pulsera predeterminada; composición exacta pendiente.
- DP-005: Mezcla de diámetros condicionada al diseño; reglas exactas pendientes. Catálogo permite sustituir piedras en sus posiciones fijas.
- DP-006: Placas chica y grande confirmadas para la demostración. Las restricciones dimensionales de fabricación quedan pendientes y los separadores se reservan para fases futuras.
- DP-007: Precios, inventario y disponibilidad comercial diferidos.
- DP-008: React confirmado; detalles de integración técnica pendientes. Comercio electrónico fuera del MVP.
- DP-009: Dispositivos objetivo y métricas de rendimiento.
- DP-010: Tolerancias físicas y necesidad de resumen de fabricación en el MVP.
- DP-011: Patrones automáticos disponibles y comportamiento ante configuraciones incompatibles.
- DP-012: En la demostración, cambiar el diámetro conserva la cantidad de cuentas. La redistribución o el ajuste de talla para fabricación siguen pendientes.

## 9. Control de cambios y trabajo de agentes

### Prioridad del configurador y uso de tokens

Priorizar los incrementos que entregan funciones usables del configurador de pulseras. Limitar el trabajo en skills y herramientas internas a lo necesario para entregar o verificar esos incrementos.

Consultar solo los archivos y fragmentos pertinentes, reutilizar evidencia vigente para el mismo alcance y agrupar comprobaciones repetitivas. Resumir resultados sin duplicar registros. Mantener las pruebas, aprobaciones y revisiones exigidas por el proyecto.

### Política obligatoria de no asumir (POL-001)

- Ningún agente ni asistente podrá asumir, inventar o completar información no confirmada por el propietario del proyecto.
- Ante cualquier duda, ambigüedad, contradicción, dato faltante o decisión no aprobada, deberá preguntar directamente al propietario y esperar su respuesta antes de ejecutar el trabajo afectado.
- Esta política aplica a requerimientos, negocio, arquitectura, diseño, tecnologías, código, pruebas, documentación y cambios en GitHub.
- Las alternativas pueden presentarse como propuestas explícitas, pero no implementarse ni tratarse como aprobadas sin autorización expresa.
- Registrar las decisiones confirmadas y mantener las pendientes identificadas. No utilizar valores por defecto ni criterios implícitos para resolver dudas.
- Esta política prevalece sobre cualquier instrucción anterior que limite las aclaraciones únicamente a decisiones bloqueantes.


- No tratar propuestas o decisiones pendientes como requerimientos aprobados.
- No inventar materiales, precios, inventario ni reglas de fabricación.
- Solicitar aclaración ante cualquier duda, conforme a POL-001.
- Relacionar cada tarea y prueba con los identificadores correspondientes.
- Proponer modificaciones a este documento para aprobación humana antes de ampliar el alcance.

## 10. Criterio de éxito del MVP propuesto

Un cliente puede abrir el simulador en el sitio React, editar la pulsera predeterminada individualmente, mediante patrones y drag and drop, personalizar accesorios e inspeccionar el resultado en 3D. La configuración debe respetar las reglas físicas aprobadas. La validación con muestras reales es una propuesta para comprobar fidelidad. No se requiere compra, persistencia ni exportación para completar el MVP.
