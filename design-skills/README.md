# Design Skills — Pack aislado

Colección autocontenida de las mejores skills de diseño (autor: **elayadesign**, MIT).
Está aislada del resto del proyecto: cada skill vive en su propia carpeta con un único
`SKILL.md`, sin dependencias externas. Puedes copiar `design-skills/` a cualquier otro
proyecto tal cual.

## Lista de skills

| # | Skill | Para qué sirve | Cuándo usarla |
|---|-------|----------------|---------------|
| 1 | `landing-page-design` | Construir una **landing page desde cero**: preguntas de intake, estructura de página, selección de layout, copy orientado a conversión, SEO y un sistema visual estricto (tipografía, espaciado, radius, fondos, hero, iconos, motion). | Cuando creas una landing, marketing site, sección, componente o prototipo nuevo. |
| 2 | `redesign-existing-projects` | **Auditar y mejorar un sitio/app que ya existe**: detecta patrones genéricos de "diseño IA", estados faltantes y código flojo, y aplica arreglos puntuales sin reescribir ni romper funcionalidad. | Cuando algo se ve barato, genérico o "hecho por IA" y quieres pulirlo/rediseñarlo. |
| 3 | `figma-designer` | **Diseñar dentro de Figma** con estructura real: variables (spacing/radius/color en 2 capas), estilos de texto con nombre, auto layout, componentes con todos sus estados y un frame "Foundations" que se actualiza con los tokens. Vía Figma MCP. | Cuando diseñas pantallas, componentes o design systems en un archivo de Figma. |

## Detalle

### 1. `landing-page-design`
Sistema completo de dos mitades: **Parte A** decide qué dice la página y cómo se
estructura (oferta → audiencia → una sola acción), y **Parte B** es el sistema visual no
negociable. Incluye reglas de copywriting de conversión, SEO, y valores concretos de
tipografía, espaciado, radios, sombras y motion.

### 2. `redesign-existing-projects`
Diagnóstico antes de tocar nada: revisa tipografía, color, espaciado, radius (regla
`inner = outer − gap`), layout, motion, copy, estados (hover/active/focus/loading/empty/
error) y detalles de "ship" (404, meta tags, alt text, etc.). Luego arregla en orden de
prioridad: fuentes → color → estados → layout → motion.

### 3. `figma-designer`
Diseña como un profesional dentro de Figma: tokens reales, text styles, auto layout,
componentes con estados y un frame de Foundations sincronizado con los tokens. Pensada
para usarse con el MCP de Figma antes de escribir código `use_figma`.

## Cómo usarlas
- **OpenCode / Codex / Cursor**: copia cada carpeta a `.agents/skills/`.
- **Claude Code**: copia cada carpeta a `.claude/skills/`.
- **Otros**: pega el contenido del `SKILL.md` en las reglas del proyecto (`AGENTS.md`,
  `.windsurfrules`, `.clinerules`, etc.).

## Origen
- `landing-page-design` y `figma-designer`: https://github.com/elayadesign/ai-design-skills
- `redesign-existing-projects`: https://github.com/elayadesign/redesign-skill
- Licencia: MIT.
