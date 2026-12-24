# DOMAIN_RULES.md

**Proyecto:** Bracelet Builder 3D  
**Versión:** 0.3
**Estado:** Borrador con reglas confirmadas y decisiones pendientes  
**Documento relacionado:** REQUIREMENTS.md v0.2

## 1. Propósito y alcance

Definir las reglas del dominio para personalizar pulseras elásticas de piedras fabricadas artesanalmente. El MVP es un simulador 3D integrado en un sitio React existente. La demostración muestra el precio aprobado en RF-013. Los pedidos, pagos y la persistencia de diseños quedan fuera del alcance.

Las reglas confirmadas son obligatorias. Las decisiones pendientes no constituyen autorización para inventar restricciones o fórmulas de fabricación.

## 2. Glosario

- **Piedra o cuenta:** componente de diámetro nominal de 8 o 10 mm.
- **Separador:** accesorio metálico colocado entre piedras o junto a la placa.
- **Placa:** componente con logotipo, obligatorio y único.
- **Diseño:** secuencia circular ordenada de componentes, medida de muñeca y atributos de materiales.
- **Medida de muñeca:** circunferencia de la muñeca, distinta de la longitud del hilo o de la circunferencia exterior de la pulsera.

## 3. Reglas confirmadas

| ID | Regla | Criterio de validación |
|---|---|---|
| DR-001 | Solo pulseras elásticas de piedras. | No ofrecer otros tipos de pulsera. |
| DR-002 | Medidas de muñeca: 13 a 22 cm en incrementos de 1 cm. | Rechazar medidas fuera del conjunto permitido. |
| DR-003 | Diámetros nominales de piedras: 8 y 10 mm. | No ofrecer otros diámetros. |
| DR-004 | La cantidad de piedras depende de la medida de muñeca y del diámetro. | Calcular y validar según un modelo dimensional aprobado; no utilizar una cantidad fija universal. |
| DR-005 | La combinación de diámetros depende del diseño. | No declarar válida una mezcla sin reglas de compatibilidad aprobadas. |
| DR-006 | Exactamente una placa con logotipo por pulsera. | Todo diseño válido contiene una sola placa; no permitir eliminarla sin reemplazo ni duplicarla. |
| DR-007 | Separadores metálicos entre cualquier par de piedras o alrededor de la placa. | Validar las posiciones respecto a los componentes vecinos, considerando el cierre circular. |
| DR-008 | Agregar, eliminar, sustituir y reordenar piedras respetando la medida. | Una modificación no puede producir un diseño declarado válido si incumple las restricciones dimensionales. |
| DR-009 | Acabado disponible según el material. | Cada variante se ofrece con un solo acabado. Jade conserva su acabado original y el ágata negra de 10 mm se ofrece en mate. Se rechazan acabados alternativos. |
| DR-010 | Patrones uniforme, alternado de dos materiales, alternado de tres materiales, simétrico y aleatorio. | Cada patrón cumple su definición y las demás reglas del dominio. |
| DR-011 | Diseño predeterminado basado en la fotografía de la pulsera real. | La configuración inicial reproduce la referencia una vez confirmados sus componentes y dimensiones. |

## 4. Patrones automáticos

Las siguientes secuencias son ejemplos conceptuales de piedras, no configuraciones completas listas para fabricar.

| Patrón | Ejemplo | Comportamiento esperado |
|---|---|---|
| Uniforme | A-A-A-A | Un único material de piedra. |
| Alternado de dos | A-B-A-B | Repetición ordenada de dos materiales. |
| Alternado de tres | A-B-C-A-B-C | Repetición ordenada de tres materiales. |
| Simétrico | A-B-C-B-A | Distribución reflejada respecto a un eje por definir. |
| Aleatorio | B-A-C-C-A | Distribución variable de los materiales seleccionados. |

La placa obligatoria no se elimina ni duplica al aplicar un patrón. La posición de la placa, la conservación de separadores, el tratamiento de secuencias incompletas y el eje de simetría requieren confirmación. Se propone que los patrones modifiquen inicialmente los materiales de las piedras sin cambiar sus dimensiones; esta propuesta requiere aprobación.

**Alcance aprobado para la demostración.** Se puede aplicar un material uniforme o alternar Jade y Jaspe rojo empezando por Jade en la primera cuenta de la lista. La alternancia avanza solo al encontrar una cuenta y puede terminar tras cualquiera de los dos materiales. La placa conserva posición e identidad y cada cuenta conserva su diámetro. La operación se rechaza si falta la placa única o si algún reemplazo cambiaría un diámetro. La demostración no establece un patrón fabricable.

## 5. Modelo dimensional

La medida de muñeca no equivale directamente a la longitud total de componentes. El cálculo deberá considerar diámetros de piedras, dimensiones de accesorios en la dirección del hilo, geometría circular y holgura de ajuste. La elasticidad y la tolerancia de fabricación deberán confirmarse si afectan el cálculo.

Usar milímetros como unidad interna es una convención propuesta: 130 a 220 mm en incrementos de 10 mm para las medidas de muñeca. Mostrar centímetros al usuario para la muñeca y milímetros para las piedras.

No existe todavía una fórmula aprobada ni una tabla de cantidades por talla. No utilizar `circunferencia / diámetro` como regla definitiva. Se requieren mediciones físicas de referencia. Un prototipo puede utilizar datos de prueba claramente identificados, sin afirmar que sus resultados son fabricables.

### Referencias físicas confirmadas

| Muñeca | Cantidad y diámetro de cuentas | Placa | Comodidad observada al probarla |
|---|---|---|---|
| 15 cm | 21 cuentas de 8 mm | Chica | Cómoda |
| 20 cm | 19 cuentas de 10 mm | Grande | Cómoda |

El propietario confirmó la comodidad de ambas muestras físicas. La observación se limita a las piezas probadas. Por decisión del propietario, los resultados de estas comparaciones se conservan como datos del dominio y quedan fuera de Resumen, cuyo contenido se describe en RF-010.

| Placa | Largo en la dirección del hilo | Ancho | Alto |
|---|---|---|---|
| Chica, de forma más cuadrada | 9 mm | 7.25 mm | 5.25 mm |
| Grande, de forma más rectangular | 17 mm | 7 mm | 6 mm |

Las dos referencias de plata se muestran como Placa chica .925 y Placa grande .925. El propietario aprobó Oro 14 chica con las dimensiones de la chica (9 × 7.25 × 5.25 mm) por $14,000 MXN y Oro 14 con las dimensiones de la grande (17 × 7 × 6 mm) y un precio total de $19,000 MXN por pulsera. La referencia de la placa chica lleva un grabado en V y la de la grande lleva el monograma AD.

Ambas muestras llevan cuentas y una placa, sin separadores. Los separadores se reservan para fases futuras. El builder solicita talla y diámetro al inicio. Cada diseño inicial usa placa chica y la cantidad inicial aprobada en la tabla siguiente. La muestra física de 20 cm con 19 cuentas de 10 mm se probó con placa grande. El diseño de 20 cm con 20 cuentas de 10 mm y placa chica sigue pendiente de prueba física.

### Cantidades iniciales de demostración con placa chica

| Muñeca (cm) | Cuentas de 8 mm | Cuentas de 10 mm |
|---|---:|---:|
| 13 | 19 | 13 |
| 14 | 20 | 14 |
| 15 | 21 (muestra física) | 15 |
| 16 | 22 | 16 |
| 17 | 24 | 17 |
| 18 | 25 | 18 |
| 19 | 26 | 19 |
| 20 | 27 | 20 |
| 21 | 29 | 21 |
| 22 | 30 | 22 |

El propietario aprobó estas cantidades como punto de partida. Salvo la referencia de 15 cm con 8 mm y placa chica, son estimaciones pendientes de validar. La capacidad máxima y la fabricación requieren comprobación física. Elegir otra combinación de la tabla regenera el diseño con sus piedras iniciales y placa chica. La indicación sobre la coincidencia con una muestra se calcula sobre el diseño actual, incluida la placa seleccionada, y se distingue de la composición inicial.

**Edición de piedras.** Catálogo permite seleccionar una pieza y cambiar su material. Cada material conserva su único acabado disponible en la demostración. La cantidad, el diámetro y la posición se conservan durante la sustitución.

## 6. Diseño predeterminado

Referencia: fotografía IMG_9802.jpg de la pulsera artesanal proporcionada por el propietario del producto.

Características visibles: cuentas esféricas negras con distintos niveles de brillo, cuentas moteadas verde-marrón y una placa metálica rectangular con logotipo. No se confirma la identidad mineral, diámetro, talla, composición del metal, cantidad exacta ni secuencia completa a partir de la imagen.

Pendiente: registrar la composición real ordenada, medidas, materiales, acabados y dimensiones de la placa. No sustituir la referencia por una imagen conceptual generada ni tratar los materiales ilustrativos como inventario real.

## 7. Operaciones y validación

| Operación | Restricciones |
|---|---|
| Cambiar talla | DR-002, DR-004, DR-005 y DR-008. |
| Sustituir piedra | DR-003, DR-005, DR-008 y DR-009. |
| Agregar o eliminar piedra | DR-004, DR-005 y DR-008. |
| Reordenar mediante drag and drop | DR-006, DR-007 y DR-008. |
| Agregar separador | DR-007 y DR-008. |
| Reemplazar placa | DR-006 y DR-008. |
| Aplicar patrón | DR-003 a DR-010, según corresponda. |

Propuesta para aprobación: validar cada operación antes de confirmar el cambio; conservar el último diseño válido si la operación es rechazada y explicar el motivo. La estrategia para ajustar automáticamente la cantidad de piedras o permitir estados temporales incompletos está pendiente.

## 8. Casos de aceptación del dominio

| ID | Escenario | Resultado esperado |
|---|---|---|
| DT-001 | Seleccionar 13, 15 o 22 cm. | Medida admitida. |
| DT-002 | Seleccionar 12, 23 o 18.5 cm. | Medida no admitida. |
| DT-003 | Seleccionar piedra de 8 o 10 mm. | Diámetro admitido; sujeto a compatibilidad del diseño. |
| DT-004 | Seleccionar piedra de 12 mm. | Diámetro no admitido. |
| DT-005 | Diseño sin placa o con dos placas. | Diseño inválido. |
| DT-006 | Diseño con una placa. | Cumple DR-006; otras reglas se validan independientemente. |
| DT-007 | Seleccionar acabado no disponible para el material. | Combinación no admitida. |
| DT-008 | Aplicar patrón uniforme o alternado. | Secuencia conforme al patrón aprobado, sin duplicar ni eliminar la placa. |
| DT-009 | Mezclar diámetros sin regla aprobada. | Compatibilidad no confirmada; no declarar fabricable. |
| DT-010 | Agregar piedras superando la capacidad aprobada. | Diseño inválido; prueba bloqueada hasta aprobar el modelo dimensional. |
| DT-011 | Colocar separador entre dos piedras o junto a la placa. | Posición admitida, sujeta a las demás reglas. |

## 9. Decisiones pendientes

| ID | Decisión | Impacto |
|---|---|---|
| DP-001 | Tabla real de cantidades por talla y diámetro. | Motor dimensional y pruebas. |
| DP-002 | Holgura, tolerancias y elasticidad. | Validación de ajuste. |
| DP-003 | Combinaciones de 8 y 10 mm permitidas. | Edición individual y patrones. |
| DP-004 | Dimensiones y dirección del hilo confirmadas para ambas placas; medidas de separadores pendientes. | Geometría y capacidad. |
| DP-005 | Catálogo de materiales y acabados disponibles. | Selección de piedras. |
| DP-006 | Composición y talla de la pulsera predeterminada. | Configuración inicial. |
| DP-007 | Límite de separadores y posibilidad de separadores consecutivos. | Validación de accesorios. |
| DP-008 | Eje de simetría, cierre de patrones y comportamiento de accesorios al aplicarlos. | Motor de patrones. |
| DP-009 | Comportamiento al cambiar talla o diámetro y ante diseños incompletos. | Experiencia de edición. |

## 10. Contrato para los agentes

- El propietario del producto aprueba las reglas de fabricación.
- El Domain Agent identifica ambigüedades y mantiene trazabilidad entre reglas, requisitos y pruebas.
- El 3D Engine Agent representa el diseño; la apariencia visual no constituye validación dimensional.
- El Frontend Agent no debe duplicar ni contradecir las reglas del dominio.
- El QA Agent distingue pruebas confirmadas, propuestas y bloqueadas.
- Ningún agente debe inventar inventario, dimensiones, tolerancias o reglas de compatibilidad.
- Si falta una decisión, registrar su ID y solicitar aprobación antes de implementar la lógica afectada como definitiva.
- Los datos simulados deben identificarse explícitamente como tales.

## 11. Historial

- v0.1: reglas iniciales confirmadas por el propietario; modelo dimensional y catálogo pendientes de calibración.
