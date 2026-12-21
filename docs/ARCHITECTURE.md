# Architecture — Bracelet Builder

- Versión: 0.4
- Estado: decisiones tecnológicas y arquitectura modular por capas y estructura de directorios y principios arquitectónicos aprobados; detalles internos pendientes.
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

Los principios arquitectónicos aprobados se registran en ADR-005.

## ADR-004 — Estructura de directorios

Aprobada por el propietario:

```text
ad_pulseras_builder/
├── docs/
├── public/
│   └── assets/
├── src/
│   ├── domain/
│   ├── application/
│   ├── engine/
│   ├── presentation/
│   └── catalog/
├── tests/
│   ├── unit/
│   ├── integration/
│   └── e2e/
├── AGENTS.md
├── README.md
├── .gitignore
├── package.json
├── package-lock.json
├── tsconfig.json
└── vite.config.ts
```

- docs/: documentación.
- src/domain/: motor de negocio.
- src/application/: estado y casos de uso.
- src/engine/: motor 3D.
- src/presentation/: interfaz organizada por funcionalidades.
- src/catalog/: catálogo local en TypeScript.
- public/assets/: recursos gráficos.
- tests/: pruebas centralizadas (unitarias con Vitest, integración y componentes con Vitest y React Testing Library, E2E con Playwright).
- Archivos raíz: AGENTS.md y archivos de configuración conforme a la propuesta revisada.

Los nombres de archivos internos, subdirectorios adicionales, distribución de agentes y momento de creación de carpetas quedan pendientes de aprobación específica.

## ADR-005 — Principios arquitectónicos

Aprobados por el propietario:

- AP-001 — Separación de responsabilidades: cada capa y módulo tendrá una responsabilidad claramente delimitada.
- AP-002 — Dominio independiente: el dominio no dependerá de React, Zustand ni Three.js.
- AP-003 — Single Source of Truth: Zustand será la única fuente de verdad de la configuración activa de la pulsera.
- AP-004 — Motor 3D independiente del negocio: el motor gráfico representa la configuración, pero no determina su validez comercial o física.
- AP-005 — Interfaz sin lógica de negocio: los componentes visuales delegarán las reglas de fabricación al dominio.
- AP-006 — TypeScript estricto: utilizar strict mode.
- AP-007 — Domain Testing: todas las reglas de negocio deberán contar con pruebas unitarias.
- AP-008 — Buenas prácticas de ingeniería: aplicar SOLID, DRY, KISS y YAGNI, evitando abstracciones innecesarias.
- AP-009 — Trazabilidad arquitectónica: documentar las decisiones arquitectónicas mediante ADRs.
- AP-010 — No asumir: cumplimiento obligatorio de POL-001 por todos los agentes.

## Carrito y miniaturas de demostración

- La aplicación conserva talla, orden de piezas, acabados, placa y cantidad en `localStorage` del mismo navegador. Comprueba la identidad con la configuración completa, incluida la secuencia, antes de sumar unidades.
- El visor toma una sola imagen JPEG de 224 × 224 px por diseño al agregarlo al carrito. Usa un encuadre fijo de la pulsera completa y omite el resaltado de selección. El carrito muestra la imagen guardada y el visor se pausa mientras el builder esté oculto o el render de estudio esté abierto.
- El JPEG se guarda dentro del registro del artículo. Al eliminarlo desaparece también su imagen. Al quitar el último artículo o confirmar la compra simulada se elimina la clave del carrito. Si el navegador rechaza esa eliminación, se conserva el carrito y puede reintentarse la operación. El código de compra solo se muestra después de limpiar el almacenamiento. Si el navegador elimina los datos del sitio, la próxima apertura inicia con el carrito vacío. Cerrar o recargar la página conserva los datos del carrito en el mismo navegador.
- Los artículos guardados antes de esta función o agregados con WebGL no disponible o con texturas necesarias pendientes o fallidas pueden mantenerse sin miniatura. Agregar otra vez el mismo diseño con el visor y las texturas del diseño disponibles permite capturarla.

## Decisiones pendientes

- Detalles de responsabilidades y dependencias entre módulos.
- Detalle de subdirectorios internos y contratos de datos.
- Versiones de Node.js y dependencias.
- Gestión del catálogo, modelos y texturas.
- Estrategia de integración futura y despliegue.
- Configuración de pruebas, automatización y criterios de rendimiento.

## Política obligatoria

Aplicar POL-001 de REQUIREMENTS.md: consultar al propietario ante cualquier duda y esperar aprobación explícita antes de implementar decisiones no confirmadas. La aprobación del stack no implica aprobación de versiones, estructura interna ni instalación de dependencias.
