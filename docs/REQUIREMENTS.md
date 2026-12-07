# Bracelet Builder — Requerimientos del producto

- Versión: 0.5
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

El MVP será exclusivamente un simulador 3D integrado en el sitio React existente. Admitirá pulseras elásticas de piedras de 8 y 10 mm, con una pulsera predeterminada como estado inicial, edición individual, patrones automáticos, arrastrar y soltar y placas con logotipo. Los separadores metálicos se reservan para fases futuras. La mezcla de diámetros depende de reglas de diseño aún pendientes.

Quedan fuera del MVP los precios, persistencia de diseños, pedidos, pagos, carrito e integración comercial. No se prescribe un motor 3D ni otras dependencias.

## 4. Actores

- Cliente: diseña y revisa una pulsera.
- Fabricante: interpreta la configuración para elaborar la pieza.
- Administrador de catálogo: actor propuesto para una fase posterior.

## 5. Requerimientos funcionales

El alcance indicado en la sección 3 está confirmado por el usuario. Los criterios de aceptación y funcionalidades adicionales son propuestas pendientes de aprobación, salvo el comportamiento de cámara de RF-002 y el alcance de demostración de RF-006, RF-008, RF-010, RF-012 y RF-019.

| ID | Requerimiento | Criterio de aceptación | Fase |
|---|---|---|---|
| RF-001 | Visualizar una pulsera en 3D. | Se muestra una pulsera compuesta por piezas diferenciables. | MVP |
| RF-002 | Inspeccionar la pulsera desde seis vistas diagonales predefinidas con zoom limitado. | Los botones Frente, Atrás, Izquierda, Derecha, Arriba y Abajo cambian el ángulo con una transición suave y pausada y marcan la vista activa. Los botones se muestran a la derecha del visor en escritorio y debajo en pantallas estrechas. El encuadre inicial muestra la pulsera completa en las seis vistas. La rueda o el pellizco permiten acercar dentro de sus límites y pueden recortar la pulsera para ver detalles. Cambiar de ángulo conserva el acercamiento. El visor desactiva el giro libre y el paneo. Cambiar de vista o de zoom conserva la configuración. Reemplazar la placa conserva el ángulo seleccionado. | MVP |
| RF-003 | Consultar el catálogo de piedras. | Se muestran los materiales habilitados con nombre y representación visual. | MVP |
| RF-004 | Seleccionar una cuenta individual. | La cuenta seleccionada queda identificada visualmente. | MVP |
| RF-005 | Sustituir una cuenta. | El material de la posición seleccionada cambia sin modificar las demás posiciones. | MVP |
| RF-006 | Editar accesorios metálicos y piezas centrales. | El builder inicia con la placa chica. En cualquier diseño editable, incluidas las muestras, se puede cambiar entre placa chica y grande conservando el índice de la placa, las cuentas, la talla y la vista. El visor y el resumen reflejan el cambio y el ajuste de fabricación sigue pendiente. Los separadores quedan para una fase futura. | MVP |
| RF-007 | Elegir el acabado. | Se muestran y aplican únicamente los acabados disponibles para el material seleccionado. | MVP |
| RF-008 | Seleccionar el tamaño de muñeca. | La demostración inicia sin talla y permite elegir de 13 a 22 cm en incrementos de 1 cm. Muestra las referencias físicas registradas para 15 y 20 cm. Elegir la talla conserva las piezas y la vista. La acción Cargar muestra usa las cuentas y la placa de esa referencia e indica que el ajuste está pendiente. La actualización o solicitud de ajustes según criterios de fabricación queda sujeta al modelo dimensional aprobado. | MVP |
| RF-009 | Consultar el orden de componentes. | Se muestra una secuencia que corresponde al diseño 3D. | MVP |
| RF-010 | Validar la configuración. | En la demostración, Resumen comprueba que haya una placa y un solo diámetro permitido entre las cuentas. Compara cantidad, diámetro y placa con la muestra de 15 o 20 cm cuando exista. Identifica los casos sin talla, sin muestra o sin cuentas para comparar diámetro. El ajuste de fabricación sigue pendiente aunque coincida la muestra. | MVP |
| RF-011 | Obtener el resumen de fabricación. | El resumen identifica componentes, cantidades, orden, medidas y acabados aplicables. | Posterior / por confirmar |
| RF-012 | Deshacer y rehacer inserciones y eliminaciones de cuentas durante la sesión. | El menú recupera las piezas, su orden y la selección de esas operaciones. La cámara y la talla se conservan. Editar material, placa, orden o patrón reinicia este historial si cambia la configuración, al igual que cargar una muestra o confirmar un cambio efectivo de diámetro. Cancelar o confirmar el diámetro actual conserva el historial. El historial de otras operaciones se reserva para una fase posterior. | Demostración |
| RF-013 | Calcular el precio. | El total se actualiza conforme a las reglas de precios aprobadas. | Posterior |
| RF-014 | Guardar y recuperar diseños. | Se recupera una configuración previamente guardada sin alterar su composición. | Posterior |
| RF-015 | Compartir diseños. | El destinatario puede consultar la configuración compartida. | Posterior |
| RF-016 | Integrar el diseño con el carrito. | El carrito conserva la configuración exacta de la pieza seleccionada. | Posterior |
| RF-017 | Reordenar componentes mediante drag and drop. | La secuencia y escena se actualizan conforme a las restricciones físicas. En la demostración, el menú permite insertar cuentas del diámetro actual antes o después de la seleccionada, o al final, y quitar la cuenta seleccionada. La lista, el visor y el resumen reflejan el cambio. El ajuste de fabricación queda pendiente. | MVP |
| RF-018 | Cargar una pulsera predeterminada. | Al abrir el simulador aparece una configuración inicial aprobada y editable. | MVP |
| RF-019 | Seleccionar piedras de 8 o 10 mm. | En la demostración, confirmar 8 o 10 mm aplica un único diámetro a todas las cuentas y conserva cantidad, materiales, orden, placa, talla, selección y vista. Con solo placa, el diámetro se aplica a las siguientes inserciones. El ajuste de fabricación permanece pendiente y la mezcla requiere reglas aprobadas. | MVP |
| RF-020 | Aplicar patrones automáticos. | El patrón seleccionado modifica la secuencia y la escena de forma consistente, sin infringir reglas aprobadas. Los patrones concretos están pendientes. | MVP |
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
- DP-005: Mezcla de diámetros condicionada al diseño; reglas exactas pendientes. Reordenamiento por drag and drop confirmado; agregar y retirar piezas pendiente.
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
