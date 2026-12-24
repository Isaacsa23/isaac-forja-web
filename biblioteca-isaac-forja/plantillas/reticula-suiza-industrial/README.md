# Plantilla Limpia — Retícula Suiza Industrial

Versión reutilizable y **sin marca ni datos de cliente** extraída del patrón visual validado.

## Archivos incluidos
- `tokens.css` — Variables de paleta cerrada de 3 colores, escala tipográfica fluida, espaciado en múltiplos de `8px`, bordes rectos `0–2px` y curva `cubic-bezier(0.23, 1, 0.32, 1)`.
- `base.css` — Reset mínimo, botones planos de alto contraste, `[data-reveal]`, `[data-text-reveal]` (con `clip-path` seguro dentro de `@keyframes`), `[data-rule-reveal]` (`scaleX`) y `prefers-reduced-motion`.
- `grid-damero.css` — Patrón de retícula `1px` para servicios en **damero 2×2 en escritorio** (`01` claro · `02` oscuro · `03` oscuro · `04` claro) y **alternancia limpia en móvil** (`01` claro → `02` oscuro → `03` claro → `04` oscuro), con CTAs simétricos y `sticky` para casos de estudio.
- `motion.js` — `IntersectionObserver` + botón magnético vanilla JS (~20 líneas), **0 dependencias externas**.

## Cómo reutilizar en un proyecto nuevo
1. Reemplaza los 3 valores hex y sus `rgba(...)` equivalentes en `tokens.css` (`--color-dark`, `--color-light`, `--color-accent`).
2. Carga únicamente 2 familias tipográficas (`--font-display` y `--font-body`).
3. Incluye `tokens.css`, `base.css`, `grid-damero.css` y `motion.js` con `defer`.
4. Verifica en `1440×900` y `390×844` que todos los titulares tengan `opacity: 1` y que no exista desbordamiento horizontal.
