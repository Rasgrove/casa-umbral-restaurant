# Frontend Skills — Pack nivel Awwwards

Colección **aislada** de las mejores skills de diseño frontend (nivel Awwwards) más las
que ya estaban instaladas. Cada skill vive en su propia carpeta con su `SKILL.md` (y sus
recursos: `assets/`, `library/`, `references/`, `recipes/`, `scripts/`). Puedes copiar
`frontend-skills/` a cualquier proyecto tal cual.

> Las skills de este pack son autocontenidas y no dependen unas de otras. Úsalas de a
> una o combínalas (ver "Guía rápida" al final).

---

## NUEVAS — `frontend-skills/`

### 1. `frontend-design` — Anthropic (oficial)
- **Qué hace:** Guía de dirección visual para crear UI **distintiva e intencional**. Te obliga a hacer un plan de diseño (color, tipografía, layout, principios) y a revisarlo contra el brief antes de escribir código, evitando los "tells" de diseño generado por IA.
- **Tipo de diseño:** Editorial, brutalista, lujo, retro-futurista, maximalista, minimalista… tipografía con personalidad, fondos atmosféricos, un solo momento de motion orquestado. Rechaza Inter/Roboto, gradientes morados, tarjetas genéricas.
- **Ideal para:** cualquier UI nueva donde la identidad importe: landings, dashboards, componentes, cuando el resultado "se ve a plantilla".
- **Fuente:** https://github.com/anthropics/skills/tree/main/skills/frontend-design

### 2. `design-taste-frontend` — taste-skill (leonxlnx)
- **Qué hace:** Skill "anti-slop" que construye sitios de empresa **al nivel de figma.com / x.ai**: copy propio con voz, un sistema, una sección por pantalla, bordes alineados, fotografía y UI de producto reales, una entrada de hero + 1–2 momentos "de reparto", micro-interacciones discretas, y un *checker + finish gate* que valida en navegador real.
- **Tipo de diseño:** Corporativo premium, producto, SaaS/AI, dev-tool, café/hotel/estudio, gaming. Shaders/3D solo en tech/gaming/software. Nada de plantilla.
- **Ideal para:** landing, company/product/shop/cafe/hotel/studio/SaaS/AI/dev-tool/game site; HTML/CSS estático o React/Next/Vue/Svelte/Astro/Tailwind; cuando algo "parece genérico o hecho por IA".
- **Fuente:** https://github.com/leonxlnx/taste-skill

### 3. `ui-ux-pro-max` — nextlevelbuilder
- **Qué hace:** **Base de datos local de inteligencia de diseño** consultable: 80 estilos (51 activos), 194 paletas por tipo de producto, 74 pares de fuentes, 141 guías UX, 105 iconos, 20 presets GSAP, 25 tipos de gráfico y 23 stacks (React, Next, Vue, Svelte, Astro, SwiftUI, React Native, Flutter, Tailwind, shadcn, Three.js, etc.). Da recomendaciones con razonamiento según el producto.
- **Tipo de diseño:** Amplísimo: cualquier estética/producto, con tokens, paleta, tipografía, UX y componentes adaptados al stack.
- **Ideal para:** elegir estilo/paleta/fuente/UX para un tipo de producto concreto; construir o revisar UI en cualquier stack; data-viz.
- **Fuente:** https://github.com/nextlevelbuilder/ui-ux-pro-max-skill

### 4. `impeccable` — pbakaus
- **Qué hace:** Skill integral para **diseñar, rediseñar, criticar, auditar y pulir** interfaces: jerarquía, layout, tipografía, color, motion, UX copy, accesibilidad, responsive, edge cases; documenta design systems (`DESIGN.md`, tokens). Sabe volver lo soso en audaz y lo estridente en sobrio.
- **Tipo de diseño:** Interfaces refinadas y "endurecidas", con sistema de diseño documentado.
- **Ideal para:** mejorar UI existente, review de diseño, documentar tokens, web y apps nativas iOS/Android.
- **Fuente:** https://github.com/pbakaus/impeccable

### 5. `emil-design-eng` — emilkowalski
- **Qué hace:** Filosofía de *design engineering* de Emil Kowalski (creador de Sonner/Vaul): el detalle invisible que hace que el software se sienta bien — estados press/hover, origen de popovers, timing de tooltips, transitions vs keyframes, `clip-path`, detalles de drag.
- **Tipo de diseño:** Componentes pulidos y táctiles, con micro-interacciones de calidad de estudio.
- **Ideal para:** pulir interacciones/animaciones de componentes concretos; decisiones de motion; cuando ninguna skill más específica encaja.
- **Fuente:** https://github.com/emilkowalski/skills

### 6. `web-design-guidelines` — Vercel Labs
- **Qué hace:** Revisa el código de UI contra las **Web Interface Guidelines**: accesibilidad, UX y buenas prácticas. Devuelve hallazgos y arreglos.
- **Tipo de diseño:** No diseña; **audita** y corrige calidad/UX.
- **Ideal para:** "revisa mi UI", "audita accesibilidad/UX", "¿cumple buenas prácticas?".
- **Fuente:** https://github.com/vercel-labs/agent-skills/tree/main/skills/web-design-guidelines

### 7. `awwwards` — juliobsz
- **Qué hace:** Convierte un prompt de una línea ("hazme un portafolio, me llamo Ana") en un sitio **nivel Site of the Day**: concepto, dirección de arte, tipografía, coreografía de motion, WebGL, transiciones de página, contenido real, SEO, accesibilidad, performance y QA visual en navegador. Next.js por defecto, Astro para showcases estáticos pesados de animación, o el stack del proyecto.
- **Tipo de diseño:** Portafolios, estudios/agencias, personal, lanzamientos de producto/marca, landings inmersivas/creativas/"insanas".
- **Ideal para:** sitios que deben impresionar y ganar premios; experiencias inmersivas.
- **Fuente:** https://github.com/juliobsz/skills (carpeta `awwwards/`)

### 8. `jury` — juliobsz
- **Qué hace:** **Puntúa cualquier web como un jurado de Awwwards**, solo con evidencia: capturas de cada tipo de página en desktop, móvil con throttling y reduced-motion; mide LCP, CLS, FPS, axe, foco de teclado y hover; audita SEO/metadata; un crítico "fresco" puntúa Diseño, Usabilidad, Creatividad, Contenido + 6 áreas de dev, con lista de arreglos priorizada.
- **Tipo de diseño:** No construye; **evalúa y da scorecard** + fixes.
- **Ideal para:** revisar/criticar/puntuar un sitio, saber si es "Awwwards-worthy", QA de diseño de una URL o build local.
- **Fuente:** https://github.com/juliobsz/skills (carpeta `jury/`)

### 9. `awwwards-web-design` — owenisas
- **Qué hace:** Skill **basada en evidencia** para sitios nivel Awwwards: corpus de **732 ganadores**, 51 teardowns auditados, censo de fuentes de 554 sitios y 7 informes de investigación. Define dirección, "signature idea", tipografía, color, layout, motion, imagen y 3D. Incluye recetas probadas (Lenis + GSAP ScrollTrigger, View Transitions, botones magnéticos, hover WebGL, hero three.js) y una suite Playwright (no-JS, reduced-motion, no-WebGL, CDN bloqueada).
- **Tipo de diseño:** Landing/portafolio/producto/launch/marca/campaña/e-commerce, sitios inmersivos 3D o de scroll-storytelling, con métricas reales de ganadores.
- **Ideal para:** construir o auditar contra estándares de premio; WebGL/3D y scroll storytelling.
- **Fuente:** https://github.com/owenisas/awwwards-web-design
- **Nota:** repo nuevo (pocas estrellas) pero contenido muy sólido y verificable.

### 10. `award-winning-web-design` — FasTuber
- **Qué hace:** Biblioteca de referencia destilada de ganadores (Awwwards SOTD/SOTY, FWA, CSSDA, Webby): galería de **79 sitios reales** + recetas de motion, WebGL/shaders, tipografía, layout, color/textura, interacción y "piso" de craft/performance; capa anti-slop con *validation gates* (ship/fix/redesign). También cubre hacer un sitio estático **editable por el cliente** (edición inline, panel admin, formulario de reservas, sin CMS).
- **Tipo de diseño:** Sitios modernos, fluidos e interactivos de nivel premio; portafolios, landings, marketing.
- **Ideal para:** elegir dirección estética; scroll choreography, transiciones, 3D, cursores custom, tipografía kinética; auditar/rediseñar; sitios editables por el dueño.
- **Fuente:** https://github.com/FasTuber/award-winning-web-design

---

## ANTERIORES — `design-skills/`

### 11. `landing-page-design` — elayadesign
- **Qué hace:** Sistema completo para **landing de conversión desde cero**: preguntas de intake, estructura de página, selección de layout, copy de conversión, SEO y sistema visual estricto (tipografía, espaciado, radius, fondos, hero, iconos, motion).
- **Tipo de diseño:** Landing disciplinada y orientada a conversión: *una oferta → una audiencia → una acción*.
- **Ideal para:** landing/marketing page nueva con objetivo claro de conversión.
- **Fuente:** https://github.com/elayadesign/ai-design-skills

### 12. `redesign-existing-projects` — elayadesign
- **Qué hace:** **Audita y mejora** un sitio/app existente: detecta patrones genéricos de "diseño IA", estados faltantes y código flojo; aplica arreglos puntuales sin reescribir ni romper funcionalidad. Prioriza fuentes → color → estados → layout → motion.
- **Tipo de diseño:** Upgrade a "premium" de un sitio que ya existe.
- **Ideal para:** cuando algo se ve barato/genérico/IA y quieres pulirlo sin rehacerlo.
- **Fuente:** https://github.com/elayadesign/redesign-skill

### 13. `figma-designer` — elayadesign
- **Qué hace:** **Diseña dentro de Figma** (vía Figma MCP) con estructura real: variables de spacing/radius/color en 2 capas, estilos de texto con nombre, auto layout, componentes con todos sus estados y un frame "Foundations" sincronizado con los tokens.
- **Tipo de diseño:** Archivos de Figma profesionales: pantallas, componentes, mockups, design systems.
- **Ideal para:** diseñar en Figma antes de codear; construir un design system en Figma.
- **Fuente:** https://github.com/elayadesign/ai-design-skills

---

## Guía rápida — ¿cuál uso?

| Situación | Skill recomendada |
|-----------|-------------------|
| Landing nueva enfocada a conversión | `landing-page-design` |
| Landing/sitio premium que debe impresionar (nivel Awwwards) | `awwwards` · `awwwards-web-design` · `award-winning-web-design` · `design-taste-frontend` |
| Portafolio / estudio / agencia / personal | `awwwards` · `design-taste-frontend` |
| Elegir estilo, paleta, fuente y UX para un tipo de producto | `ui-ux-pro-max` |
| Rediseñar/mejorar un sitio existente | `redesign-existing-projects` + `impeccable` |
| Documentar design system / tokens (DESIGN.md) | `impeccable` · `figma-designer` |
| Pulir interacciones y animaciones de componentes | `emil-design-eng` |
| Auditar accesibilidad / UX / buenas prácticas | `web-design-guidelines` |
| Puntuar un sitio como jurado Awwwards | `jury` |
| WebGL / 3D / scroll storytelling / transiciones | `awwwards-web-design` · `award-winning-web-design` |
| Diseñar en Figma | `figma-designer` |
| Sitio estático editable por el cliente (sin CMS) | `award-winning-web-design` |

**Combinaciones que funcionan bien**
- Dirección visual + craft: `frontend-design` → `emil-design-eng` → `web-design-guidelines`.
- Awwwards de punta a punta: `awwwards` (construir) → `jury` (puntuar) → `impeccable` (pulir).
- Producto con identidad: `ui-ux-pro-max` (elegir sistema) → `design-taste-frontend` (construir) → `web-design-guidelines` (auditar).

---

## Cómo usarlas
- **OpenCode / Codex / Cursor:** copia la carpeta de la skill a `.agents/skills/`.
- **Claude Code:** copia la carpeta a `.claude/skills/`.
- **Otros:** pega el `SKILL.md` en las reglas del proyecto (`AGENTS.md`, `.windsurfrules`, `.clinerules`).

> Nota: para que OpenCode las cargue automáticamente deben estar en `.agents/skills/`.
> Este pack está aislado a propósito; cópialo allí (o a otro proyecto) cuando quieras usarlo.

## Créditos / licencias
Todas las skills pertenecen a sus autores originales y se distribuyen bajo licencias
permisivas (MIT o equivalentes) según cada repo. Consulta el `LICENSE`/`SKILL.md` de cada
una para los términos exactos.
