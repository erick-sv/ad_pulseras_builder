# Design System — Bracelet Builder

- Versión: 0.7
- Estado: dirección visual, layouts, paleta, tokens y componentes iniciales aprobados; detalles pendientes.

## DS-001 — Dirección visual

El propietario aprueba el estilo Nike By You como referencia para una experiencia moderna, funcional y centrada en la personalización del producto. La referencia no implica adoptar la identidad de marca de Nike.

## DS-002 — Tema visual

El modo claro es el inicial. El interruptor «Modo oscuro» cambia la interfaz y el fondo del visor sin reiniciar la pulsera. Los botones de navegación y acciones mantienen la misma forma redondeada y los tamaños tipográficos son iguales en ambos temas. Se recuerda la elección en el navegador cuando el almacenamiento está disponible.

## DS-003 — Tipografía

Inter para los controles. Cormorant Garamond Medium para «Make it real» en la introducción, el título y la firma de fondo del catálogo.

## DS-004 — Distribución de escritorio

Visor 3D en la parte superior y menú de edición debajo. El menú ofrece seis pestañas: Cuentas, Catálogo, Talla y diámetro, Placa, Patrones y Resumen. Cuentas abre por defecto y se muestra un panel a la vez.

## DS-005 — Plataforma

Configurador 3D para web, accesible desde navegadores en desktop, mobile y tablet.

## DS-006 — Prioridad de dispositivos

Desktop, mobile y tablet tienen igual prioridad. Distribución adaptativa, controles táctiles y breakpoints aprobados en DS-008 a DS-010. Criterios de validación pendientes.

## DS-007 — Paleta aprobada

Modo claro — fondo y superficies blancos, controles #F4F4F4, texto y selección #111111, bordes #DDDDDD y visor #ECECEA.

Modo oscuro — visor #49515B y la siguiente paleta.

| Token | HEX |
|---|---|
| Background | #101010 |
| Surface | #1C1C1C |
| Surface elevated | #292929 |
| Primary | #C6A66B |
| Primary hover | #E3C48C |
| Text primary | #F5F5F5 |
| Text secondary | #A3A3A3 |
| Border | #383838 |

## DS-008 — Distribución responsive

- Celular y tablet vertical: visor superior con encabezado integrado y materiales justo debajo al abrir Catálogo. La vista inicial omite la leyenda de ejemplo. Los controles alternativos de selección aparecen al navegar con teclado o si el visor no puede usar WebGL.
- Tablet horizontal de 768 a 1199 px: visor a la izquierda del catálogo. En escritorio amplio se mantiene el visor superior.
- En móvil, tablet y escritorio, en ambas orientaciones, el catálogo presenta los materiales en una sola fila. Si no caben, el carrusel se desplaza horizontalmente dentro del panel. Al recorrer las muestras con el teclado, el botón enfocado permanece visible.
- Cada botón reúne una textura cuadrada de esquinas redondeadas y muestra el nombre solo al seleccionar el material, centrado en una cápsula debajo (11–12 px en pantallas de menos de 1200 px). El área táctil mínima es de 44 × 44 px. Un borde, una marca de verificación y la cápsula indican la selección en negro para el modo claro y dorado para el oscuro.
- En dispositivos táctiles se gira arrastrando sobre el visor y el fondo se cambia desde la barra superior, junto al carrito, igual que con ratón. El visor aprovecha el espacio de «Centrar pulsera» y recupera el encuadre según RF-002. En pantallas compactas con ratón, los ángulos siguen disponibles en Vistas. Después de elegir las medidas, la pestaña de talla muestra la combinación actual y permite volver a cambiarla.
- En pantallas compactas, las pestañas mantienen un área táctil mínima de 44 px. El catálogo conserva las muestras de color y textura en móvil y los nombres en español. El aviso de ajuste permanece en Talla y diámetro. Las pestañas usan subrayado y, al apilarse, dejan 10 px entre el visor y la zona táctil. Solo en Catálogo, «Generar diseño aleatorio» muestra flechas cruzadas sin fondo en la esquina inferior derecha del visor con un área táctil de 44 × 44 px. El globo del material seleccionado aparece en 180 ms, sin animación si se solicita movimiento reducido. «Aplicar a todas las piedras» permanece oculto. Desde la vista inicial, el interruptor muestra un sol blanco sobre negro en modo claro y una luna grafito sobre dorado en modo oscuro. Los selectores de talla y diámetro conservan sus etiquetas sin encabezado adicional.
- La barra superior permanece visible al desplazarse. Integra en una sola fila el monograma AD, el título del configurador y el contador del carrito, que pulsa cuando aumenta la cantidad total, tanto desde el builder como desde el carrito, si el usuario permite movimiento.
- Las pestañas se distribuyen según el ancho disponible. Cambiar de pestaña conserva el diseño, la selección, el historial y la cámara.

## DS-009 — Breakpoints

- Mobile: 0–767 px.
- Tablet: 768–1023 px.
- Desktop: desde 1024 px.

## DS-010 — Controles táctiles

Rotación, zoom y selección de piedras mediante controles táctiles.

## DS-011 — Espaciado

Escala aprobada: 4, 8, 12, 16, 24, 32, 48 y 64 px.

## DS-012 — Border radius

Escala aprobada: 4, 8, 12 y 16 px.

## DS-013 — Escala tipográfica

Fuente: Inter.

| Token | Tamaño | Peso |
|---|---|---|
| Heading 1 | 32 px | 700 |
| Heading 2 | 24 px | 600 |
| Heading 3 | 20 px | 600 |
| Body | 16 px | 400 |
| Label | 14 px | 500 |
| Caption | 12 px | 400 |

## DS-014 — Componentes reutilizables

- Button: variantes primaria y secundaria.
- SizeSelector: selector de tamaño de muñeca.
- DiameterSelector: selector de diámetro.
- MaterialCard: tarjeta de material.
- PatternSelector: selector de patrones.

Las selecciones y materiales ilustrativos de los ejemplos no son valores predeterminados aprobados.

## DS-015 — Área táctil

Mínimo 44 × 44 px.

## DS-016 — Animaciones

Duración de animaciones de interfaz: 150–250 ms.

## DS-017 — Accesibilidad

Objetivo: WCAG 2.2 nivel AA.

## Identidad de AD

El monograma AD se reproduce a partir de la referencia visual del propietario. Aparece brevemente al abrir el builder y queda visible en el encabezado. La animación se omite con la preferencia de movimiento reducido.

## Decisiones pendientes

- Dimensiones exactas de paneles, asignación específica de tokens y contratos de componentes.
- Detalles de gestos e interacciones.
- Presentación gráfica de piedras y accesorios.
- Criterios y procedimientos de validación responsive y accesibilidad.

## Política obligatoria

Aplicar POL-001 de REQUIREMENTS.md. No convertir referencias, ejemplos o propuestas visuales en especificaciones aprobadas sin consultar al propietario.
