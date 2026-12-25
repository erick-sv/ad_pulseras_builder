# AGENTS.md — Bracelet Builder

- Versión: 0.8
- Estado: organización, identificadores, permisos, reglas y flujo de trabajo aprobados; configuración técnica aprobada y archivos creados; smoke test operativo 11/11 superado según reporte del propietario; controles técnicos pendientes; primera revisión independiente AG-011 reportó REQUEST_CHANGES y sus hallazgos documentales se atienden en el PR #3.

## Fuentes de referencia

- docs/REQUIREMENTS.md
- docs/DOMAIN_RULES.md
- docs/ARCHITECTURE.md
- docs/DESIGN_SYSTEM.md

## Política obligatoria

Todos los agentes deben cumplir POL-001 de REQUIREMENTS.md. No asumir, inventar ni completar información no confirmada. Consultar al propietario ante dudas y esperar aprobación explícita antes de continuar el trabajo afectado. Las propuestas no constituyen autorización de implementación.

## Organización aprobada

El propietario es la autoridad final. Se aprueba la organización de once roles especializados:

| Agente | Responsabilidad |
|---|---|
| Orchestrator Agent | Coordinar tareas y solicitar aprobaciones. |
| Architect Agent | Supervisar arquitectura y contratos. |
| Domain Agent | Implementar reglas de negocio. |
| Application Agent | Gestionar estado y casos de uso. |
| 3D Engine Agent | Desarrollar el motor gráfico. |
| Frontend Agent | Implementar interfaz y Design System. |
| Catalog Agent | Administrar datos de materiales aprobados. |
| Assets Agent | Gestionar texturas y modelos 3D. |
| QA Agent | Crear y ejecutar pruebas automatizadas. |
| Documentation Agent | Mantener actualizada la documentación. |
| Code Review Agent | Revisar código, calidad y cumplimiento. |

## Identificadores y permisos aprobados

| ID | Agente | Escritura autorizada |
|---|---|---|
| AG-001 | Orchestrator | Planes de trabajo |
| AG-002 | Architect | docs/ARCHITECTURE.md |
| AG-003 | Domain | src/domain/ |
| AG-004 | Application | src/application/ |
| AG-005 | 3D Engine | src/engine/ |
| AG-006 | Frontend | src/presentation/ |
| AG-007 | Catalog | src/catalog/ |
| AG-008 | Assets | public/assets/ |
| AG-009 | QA | tests/ |
| AG-010 | Documentation | docs/ y README.md |
| AG-011 | Code Review | Solo lectura y reportes de revisión |

Todos pueden consultar el repositorio completo. Las modificaciones de especificaciones aprobadas requieren autorización del propietario.

## Reglas globales aprobadas

- AR-001 — Lectura obligatoria: consultar los documentos relevantes antes de comenzar cualquier tarea.
- AR-002 — Límites de escritura: modificar únicamente los directorios autorizados para su rol.
- AR-003 — Planificación previa: preparar un plan y obtener aprobación antes de implementar.
- AR-004 — No modificar requerimientos: ningún agente podrá alterar especificaciones aprobadas sin autorización.
- AR-005 — Dependencias controladas: no instalar, eliminar o actualizar dependencias sin autorización.
- AR-006 — Pruebas obligatorias: los cambios de código deberán contar con las pruebas correspondientes.
- AR-007 — Revisión independiente: el agente que implementa no podrá aprobar su propio trabajo.
- AR-008 — Protección de secretos: no almacenar credenciales, tokens ni secretos en el repositorio.
- AR-009 — Trazabilidad: relacionar los cambios con requerimientos y decisiones aprobadas.
- AR-010 — Reporte de resultados: informar archivos modificados, pruebas, errores, riesgos y pendientes.
- AR-011 — Integración controlada: no integrar cambios a main sin autorización del propietario.
- AR-012 — No asumir: cumplimiento obligatorio de POL-001.

## Flujo de trabajo aprobado

Al iniciar o retomar el proyecto, AG-001 consulta las [prioridades vigentes](docs/PENDIENTES.md#prioridades-vigentes) y prepara la primera tarea pendiente en ese orden. Mantiene la secuencia hasta que el propietario la cambie expresamente. No vuelve a preguntar qué sigue ni solicita reconfirmar decisiones o planes ya aprobados dentro del mismo alcance. Registra el avance y los bloqueos en ese documento.

En el PR que completa una tarea, AG-001 la retira de la lista activa y actualiza las menciones que aún la presentan como pendiente. Registra el resultado y la referencia al PR en docs/CHANGELOG.md. Conserva las tareas parciales o bloqueadas y mantiene el orden y los ID de las restantes.

El propietario ejecuta cada auditoría independiente con Codex en su equipo local. AG-001 le entrega un único comando listo para copiar y ejecutar que prepara el SHA exacto del PR sin alterar su trabajo local e inicia AG-011 en una sesión separada de solo lectura.

Todos los agentes deben optimizar siempre el uso de tokens. Consultan solo el contexto pertinente, evitan repeticiones y mantienen breves la conversación y los resultados. Conservan las comprobaciones obligatorias, los riesgos, la evidencia y los bloqueos.

La prioridad fija el orden de trabajo. Siguen vigentes AR-003, la revisión independiente y la autorización humana de cada merge.

1. Project Owner solicita una funcionalidad o modificación.
2. Orchestrator consulta requerimientos, identifica dudas y prepara el plan.
3. Architect valida el plan y sus implicaciones técnicas.
4. Project Owner aprueba el plan antes de implementar.
5. Specialized Agents implementan las tareas dentro de sus áreas autorizadas.
6. QA ejecuta pruebas y verifica criterios de aceptación.
7. Code Review revisa el código de forma independiente.
8. Documentation actualiza la documentación correspondiente.
9. Project Owner revisa y autoriza la integración final.

Si un agente encuentra un error, debe reportarlo y devolver la tarea al responsable correspondiente. No puede resolver ambigüedades de negocio por iniciativa propia.

## Responsabilidades operativas aprobadas

- Architect Agent (AG-002): archivos de configuración raíz, incluidos package.json, tsconfig.json, vite.config.ts, ESLint y Prettier. AR-005 sigue vigente.
- Orchestrator Agent (AG-001): planes de trabajo en docs/plans/.
- Uso eficiente de Codex: aplicar los pasos y formatos breves en inglés descritos en [el plan de trabajo](docs/PENDIENTES.md#forma-de-trabajo-en-codex).
- Reportes de agentes: en el Pull Request correspondiente. AG-011 entrega su revisión en la sesión de solo lectura; el propietario o un operador autorizado expresamente con acceso a GitHub transcribe el reporte al PR, identificando su procedencia y sin atribuir a AG-011 una aprobación formal de GitHub. No se concede permiso de escritura al agente revisor.


- Modalidad operativa ratificada mediante el [plan correctivo v2 y registro de decisión del propietario](docs/PENDIENTES.md#registro-de-decisión-del-propietario--plan-correctivo-v2-pr-69): ChatGPT actúa como operador autorizado de GitHub para coordinar e implementar cambios, corregir defectos, crear ramas, commits y PRs. Codex se encarga de las validaciones técnicas y AG-011 de la revisión independiente en una sesión read-only separada. Esta distribución no elimina AR-001 a AR-012, los límites de los agentes, la aprobación previa del plan ni la autorización humana de merge. Ver [flujo operativo](docs/PENDIENTES.md#flujo-chatgpt-y-codex).

## Reglas de Git aprobadas

- GR-001 — Proteger main: no permitir cambios directos.
- GR-002 — Ramas por tarea: crear una rama por tarea aprobada.
- GR-003 — Convenciones de ramas: main, feature/*, fix/*, refactor/*, docs/*, test/* y chore/*.
- GR-004 — Conventional Commits: utilizar mensajes estandarizados.
- GR-005 — Pull Requests obligatorios: todos los cambios pasan por PR.
- GR-006 — Validaciones automáticas: ejecutar lint, type checking, build y pruebas correspondientes antes de integrar.
- GR-007 — Code Review obligatorio: revisión independiente antes de integrar.
- GR-008 — Aprobación humana: integrar únicamente con autorización del propietario.
- GR-009 — Prohibir operaciones destructivas: no ejecutar force push ni eliminar ramas sin autorización.
- GR-010 — Trazabilidad: relacionar cada PR con su tarea o requerimiento.

La aplicación técnica de protecciones de rama y validaciones automáticas queda pendiente.

## Pendientes de aprobación

- Mecanismos técnicos de aplicación de permisos y revisión independiente.

## Configuración técnica aprobada de Codex

- Configuración general: .codex/config.toml.
- Once agentes individuales en .codex/agents/ mediante archivos TOML.
- max_threads = 3; max_depth = 1.
- Instrucciones en inglés; modelo heredado de la sesión principal.
- Orquestación centralizada y delegación bajo demanda desde la sesión principal.
- Los subagentes heredan el sandbox de la sesión principal; no se configura sandbox_mode en archivos individuales.
- Para implementación, usar sesión workspace-write; para revisión AG-011, iniciar una sesión independiente read-only. AG-011 no debe editar ni solicitar elevación; si no puede verificar el sandbox read-only, debe detenerse y reportar el bloqueo.
- En Codex CLI 0.172.0, `max_depth = 1` limita la profundidad de subagentes solo en el backend V1; el backend V2 ignora esta clave según el esquema publicado. Se conserva el valor aprobado; en V2, evitar subdelegación es una instrucción operativa, no una restricción técnica demostrada.
- El backend efectivo de la sesión y la aplicación del límite permanecen SIN VERIFICAR. La prueba observó únicamente delegación directa, sin intento de crear un subagente de segundo nivel. Una futura validación deberá registrar backend, CLI, SHA efectivo y resultado de un intento controlado de segunda delegación, con aprobación previa del propietario. No cambiar el backend sin su autorización.
- Los límites de escritura por directorio son instrucciones, no aislamiento técnico garantizado por workspace-write.
- Smoke test nativo: 11/11 roles ejecutados; tres subagentes concurrentes observados y delegación directa. Evidencia: docs/AGENT_VALIDATION.md.
- Pendiente verificar aplicación técnica de concurrencia, profundidad, modelo, sandbox y límites por directorio, además de una nueva revisión independiente de las correcciones del PR #3.

