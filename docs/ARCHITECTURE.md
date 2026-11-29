# Architecture — Bracelet Builder

- Versión: 0.2
- Estado: decisiones tecnológicas y arquitectura modular por capas aprobadas; detalles internos pendientes.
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

## ADR-003 — Arquitectura modular por capas

Aprobada por el propietario. La aplicación se organiza en Presentation Layer (interfaz React, SCSS Modules y drag and drop), Application Layer (estado y operaciones con Zustand), Domain Engine (reglas, dimensiones, validaciones y patrones en TypeScript), 3D Engine (geometría, materiales, iluminación y renderizado con Three.js, React Three Fiber y Drei), y Assets & Catalog (texturas, modelos y datos de materiales). El dominio se puede desarrollar y probar independientemente de la representación gráfica.

La estructura de carpetas y los diez principios arquitectónicos propuestos (AP-001 a AP-010) no han sido aprobados como conjunto. POL-001 sigue siendo obligatoria por su aprobación previa en REQUIREMENTS.md.

## Decisiones pendientes

- Detalles de responsabilidades y dependencias entre módulos.
- Aprobación de la estructura de carpetas y de los principios arquitectónicos propuestos.
- Estructura de directorios y contratos de datos.
- Versiones de Node.js y dependencias.
- Gestión del catálogo, modelos y texturas.
- Estrategia de integración futura y despliegue.
- Configuración de pruebas, automatización y criterios de rendimiento.

## Política obligatoria

Aplicar POL-001 de REQUIREMENTS.md: consultar al propietario ante cualquier duda y esperar aprobación explícita antes de implementar decisiones no confirmadas. La aprobación del stack no implica aprobación de versiones, estructura interna ni instalación de dependencias.
