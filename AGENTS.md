# AGENTS.md — Bracelet Builder

- Versión: 0.1
- Estado: organización de 11 agentes especializados aprobada; configuración operativa pendiente.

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

## Pendientes de aprobación

- Identificadores formales de roles.
- Permisos, límites de escritura y responsabilidades detalladas.
- Flujo de delegación, revisión y aprobación.
- Configuración técnica de agentes en Codex y archivos individuales.
- Estrategia de ramas, commits y pull requests.

Este documento registra roles aprobados; no configura ni activa agentes ejecutables.
