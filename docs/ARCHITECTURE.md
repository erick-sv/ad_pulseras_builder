# Architecture — Bracelet Builder

- Versión: 0.1
- Estado: decisiones tecnológicas aprobadas; diseño interno pendiente.
- Referencias: REQUIREMENTS.md, DOMAIN_RULES.md.

## ADR-001 — Aplicación independiente

Aprobado por el propietario: desarrollar el simulador como aplicación independiente para su posterior integración con el sitio React existente. El mecanismo de integración queda pendiente.

## ADR-002 — Stack tecnológico aprobado

| Responsabilidad | Tecnología |
|---|---|
| Framework | React |
| Lenguaje | TypeScript |
| Build tool | Vite |
| Motor 3D | Three.js |
| Integración 3D | React Three Fiber |
| Utilidades 3D | Drei |
| Estado global | Zustand |
| Estilos | SCSS Modules |
| Drag and drop | dnd-kit |
| Unit testing | Vitest |
| Component testing | React Testing Library |
| E2E testing | Playwright |
| Linter | ESLint |
| Formatter | Prettier |
| Package manager | npm |
| Backend | Sin backend para el MVP |

## Decisiones pendientes

- Separación interna de responsabilidades y dependencias entre módulos.
- Estructura de directorios y contratos de datos.
- Versiones de Node.js y dependencias.
- Gestión del catálogo, modelos y texturas.
- Estrategia de integración futura y despliegue.
- Configuración de pruebas, automatización y criterios de rendimiento.

## Política obligatoria

Aplicar POL-001 de REQUIREMENTS.md: consultar al propietario ante cualquier duda y esperar aprobación explícita antes de implementar decisiones no confirmadas. La aprobación del stack no implica aprobación de versiones, estructura interna ni instalación de dependencias.
