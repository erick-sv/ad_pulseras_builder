# AGENTS.md — Bracelet Builder

- Versión: 0.2
- Estado: organización, identificadores, permisos, reglas y flujo de trabajo aprobados; configuración técnica pendiente.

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

## Pendientes de aprobación

- Configuración técnica de agentes en Codex y archivos individuales.
- Estrategia de ramas, commits y pull requests.
- Responsabilidad sobre archivos raíz de configuración y ubicación exacta de planes y reportes.
- Mecanismos técnicos de aplicación de permisos y revisión independiente.

Este documento registra instrucciones y roles aprobados; no configura ni activa agentes ejecutables.
