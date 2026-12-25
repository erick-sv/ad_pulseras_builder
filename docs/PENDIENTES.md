# Pendientes del builder

## Prioridades vigentes

El propietario fijó este orden. Los identificadores se conservan aunque cambie la prioridad. Las demás tareas siguen pendientes sin prioridad asignada. Las secciones posteriores detallan el trabajo de referencia.

Al completar una tarea, elimina su fila, actualiza la columna Orden sin cambiar los ID y señala la siguiente prioridad si queda alguna. El historial de cierres se conserva en el [registro de cambios](CHANGELOG.md).

| Orden | ID | Tarea | Estado |
| --- | --- | --- | --- |
| 1 | 01 | Validar y refinar los carruseles de materiales y placas. | Siguiente |
| 2 | 02 | Revisar botones, espaciados y altura de pestañas. | Pendiente |
| 3 | 03 | Optimizar el encuadre 3D en móvil, tablet y escritorio. | Pendiente |
| 4 | 04 | Validar la apariencia con fondos claro y oscuro. | Pendiente |
| 5 | 07 | Mejorar las combinaciones automáticas de colores. | Pendiente |
| 6 | 08 | Perfeccionar los patrones aleatorios de la pulsera inicial. | Pendiente |
| 7 | 09 | Reproducir las dos referencias de Heriberto. | Faltan los materiales exactos |
| 8 | 16 | Integrar la campaña Make it Real. | Alcance por definir |
| 9 | 19 | Actualizar la documentación y cerrar el incidente de carga móvil del PR #73. | El propietario confirmó la solución en su dispositivo. Falta el cierre documental |

## Otros pendientes del producto

- Contrastar las 32 variantes de 8 mm con muestras físicas para ajustar color, vetas y brillo.
- Comparar los 23 materiales de 10 mm con fotografías de las piedras reales y ajustar las texturas de referencia.
- Validar físicamente las cantidades estimadas por talla y el ajuste con ambas placas.
- Conectar el diseño exportado con pedidos reales, incluido el folio, la persistencia del pedido y la confirmación al cliente.
- Elegir la pasarela e implementar y verificar cobros reales.

El builder ya permite agregar diseños a un carrito local con miniaturas, editar cantidades y completar un cobro simulado con código de prueba. La implementación del carrito y la vida útil de las imágenes están descritas en [Arquitectura](ARCHITECTURE.md#carrito-y-miniaturas-de-demostración).

## Personalización y espacio del builder

- PR #70 · DS-008. Tras la revisión de AG-011 sobre `7624582`, el propietario aprobó el plan correctivo (AR-004) para sustituir la cuadrícula por un carrusel horizontal en móvil, tablet y escritorio y conservar el rediseño. Validar visualmente la distancia al visor, las acciones bajo las muestras y la altura de las pestañas. La aprobación del plan no autoriza el merge.

- RF-002 y DS-008. El propietario aprobó mover el interruptor de fondo junto al carrito, ampliar el visor y sustituir «Centrar pulsera» por un toque en el fondo o Escape. Validar el encuadre y la barra superior en móvil, tablet y escritorio.

- Confirmar los materiales de las dos referencias de Heriberto para reproducir sus combinaciones exactas. El generador inicial ya puede reflejar una mitad en la otra tomando la placa como referencia.

## Patrones de color para la vista inicial

- Continuar la investigación de paletas y secuencias para la pulsera aleatoria de inicio. Probar materiales del catálogo por diámetro y considerar el tono de fondo, el acabado mate, los reflejos metálicos y las vetas o motas de cada textura.
- La vista inicial ya elige una paleta compatible y una secuencia de 20 piedras. Puede mostrar un patrón en espejo, una transición o una distribución por bloques con acentos. Las longitudes de los bloques varían y «Generar otro diseño» garantiza un cambio respecto al actual si hay otro material compatible. Queda pendiente ajustar la distribución de cada variante con muestras físicas.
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

## Forma de trabajo en Codex

- Abrir cada tarea con el resultado esperado, el PR o rama y el alcance. Usar el repositorio como fuente de contexto. Indicar el SHA y el archivo o sección relevante en vez de pegar historiales completos.
- Revisar solo los archivos y el diff afectados. En una segunda revisión, usar el último SHA aprobado como base del delta y comprobar las interacciones que cambien. Conservar los identificadores de hallazgos abiertos.
- Ejecutar durante el desarrollo la prueba más pequeña que cubra el cambio. Si falla CI, leer primero el paso fallido y reproducir esa prueba antes de repetir la suite. Ejecutar una sola vez los chequeos completos por SHA listo para integrar, salvo fallos o resultados inconclusos. Mantener las validaciones de GR-006.
- Hacer en la misma sesión los cambios relacionados. Al cambiar de tema o retomar una sesión larga, usar un resumen corto con objetivo, rama, SHA, resultado y bloqueo. Compartir enlaces a PR y CI en lugar de copiar logs.
- Optimizar siempre el uso de tokens. Resumir novedades, validaciones y bloqueos en español para el propietario. Mantener los informes técnicos breves en inglés y enlazar la evidencia en lugar de copiar registros completos.
- Para cada auditoría, AG-001 envía un solo comando listo para ejecutar desde el repositorio. El propietario lo ejecuta localmente con Codex. El comando prepara una copia de trabajo aislada en el SHA exacto del PR e inicia AG-011 en modo de solo lectura con la base y el alcance de revisión. Para otras comprobaciones, pedir ejecución local solo cuando el entorno disponible sea insuficiente.

### Formatos de reporte

**Review (AG-011)**
```text
Review PR #N @ SHA against BASE. Scope: <changed behavior>.
Confirm read-only or stop. Report SHA and blockers briefly.
Return: APPROVE | REQUEST_CHANGES | BLOCKED.
Findings only: ID | severity | file:line | impact | fix.
Checks: passed / failed / not run. Link evidence. No GitHub writes.
```

**Implementation or recheck**
```text
PR #N @ SHA | <one-line result>
Checks: <passed / failed / not run> | Blocker: <none or specific>
```

Una revisión técnica sigue siendo independiente y el dictamen se vincula al SHA revisado. Los formatos breves conservan los bloqueos, las pruebas pendientes y las reglas de integración de AGENTS.md.

## Flujo ChatGPT y Codex

- ChatGPT: consultar el repositorio, preparar el plan, obtener validación arquitectónica y aprobación del propietario, implementar dentro del alcance autorizado, documentar trazabilidad y publicar commits y PRs en ramas independientes. No atribuir trabajo a agentes que no se hayan ejecutado.
- Codex: validar el SHA publicado con Node 24, lint, typecheck, build, pruebas unitarias y E2E según GR-006. Reportar evidencia, fallos y bloqueos; devolver defectos a ChatGPT para su corrección.
- AG-011: revisión independiente en sesión read-only separada, vinculada al SHA exacto; no escribir ni aprobar formalmente en GitHub. El operador autorizado transcribe el reporte con su procedencia.
- Propietario: aprobar planes y autorizar explícitamente cada merge. POL-001 y las reglas de AGENTS.md permanecen vigentes.
- No sobrescribir cambios locales no publicados; sincronizarlos de forma segura antes de continuar. No considerar aprobadas pruebas no ejecutadas. Revalidar los cambios posteriores a un SHA revisado.
- Pendiente: configurar el check obligatorio Validate builder en main y verificar las restricciones administrativas restantes.

### Registro de decisión del propietario — plan correctivo v2 (PR #69)

- Fecha: 2026-12-23 (Mazatlán; 2026-12-24 UTC).
- Procedencia: autorización explícita del propietario en la conversación de ChatGPT, transcrita por el operador autorizado. No constituye una aprobación formal de GitHub.
- Declaración: «Apruebo el plan correctivo v2 y autorizo documentar el alcance operativo de ChatGPT y Codex, corregir F-001, actualizar el PR #69 y solicitar una nueva auditoría independiente, sin modificar POL-001 ni realizar el merge.»
- Alcance aprobado: distribución operativa descrita arriba y en AGENTS.md; ChatGPT implementa y publica cambios autorizados, Codex valida, AG-011 revisa independientemente y el propietario conserva la aprobación de planes y merges. Esta decisión no autoriza futuras tareas sin sus respectivas aprobaciones.
- Incidencia histórica: [F-001](https://github.com/erick-sv/ad_pulseras_builder/pull/69#issuecomment-8014235388), revisión REQUEST_CHANGES sobre c26bd0c46ed6eeb609d37ee8f4a8f6a025ac4ce4 contra cb4c60703f9ffa4748c41fb75211303542f017b6. La aprobación previa del plan original no quedó demostrada; esta autorización correctiva es posterior y no se retrofecha.
- Estado: corrección documental presentada; cierre de F-001 sujeto a nueva auditoría independiente sobre el SHA actualizado. Validaciones GR-006 pendientes de evidencia; merge no autorizado.
