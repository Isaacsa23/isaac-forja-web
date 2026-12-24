# Prompt Probado 001 — Rediseño Visual: Retícula Suiza Industrial

- **ID:** `PP-001`
- **Tipo de proyecto:** Landing page / Web de conversión de servicios (`[Rubro]`)
- **Modo:** Rediseño **solo visual** (estructura del embudo, orden de secciones, enlaces y copy intactos)
- **Estado:** Aprobado y cerrado
- **Fecha de registro:** 2026-12-24

---

## 1. Origen (Base Capa Zero + Referencias)
- **Diccionario:** `servicio_05_diccionario_web_capa_zero.md` (Capa Zero V1)
- **Repositorios:** `Recursos/repositorios_capa_zero.md` (34 repositorios gratuitos/open source)
- **Referencia de ritmo editorial:** `referencias-web/tinta/` (`DESIGN.md` — alternancia clara/oscura, planos de color puros sin degradados ni sombras blandas, un gesto claro por sección)

---

## 2. Términos del Diccionario, Fórmula Nivel 100 y Reglas Aplicadas

### Módulo 01 (Términos visuales y de layout)
- **Swiss style (66):** Retícula estricta, bordes rectos (`0–2px`), cero adornos, mucho aire.
- **12-column grid (08) / Hairline grid:** Líneas divisorias continuas de `1px` sin huecos (`gap: 0`) para matrices de criterios, servicios y etapas.
- **Split screen (02) + Pinned/Sticky section (58):** En casos de estudio, columna de texto en `position: sticky` mientras se recorre la lámina vertical.
- **Text reveal (60):** Aparición por máscara en `h1` y `h2` al entrar en viewport (usando `@keyframes` en `.is-visible` para no colapsar el bounding box antes de `IntersectionObserver`).
- **Magnetic button (59):** Atracción sutil al cursor solo en CTAs principales (desktop, fine pointer).
- **Hover state (52):** Inversión cromática instantánea y nítida (`[COLOR_OSCURO]` ↔ `[COLOR_CLARO]` ↔ `[COLOR_ACENTO]`).

### Módulo 04 (Fórmula Nivel 100 aplicada)
- `[QUÉ ES]`: Landing / Web de conversión para `[Marca]` (`[Rubro]`)
- `[ESTILO]`: Minimal suizo industrial / planos de color puros (alto contraste)
- `[ESTRUCTURA]`: Alternancia térmica clara/oscura + retícula hairline `1px` + damero `2×2`
- `[PORTADA]`: Split screen con titular display apretado + visor interactivo de casos
- `[MOVIMIENTO]`: Text reveal por máscara + líneas `scaleX` + botón magnético vanilla JS
- `[PANTALLA]`: Escritorio (`1440px` / `1920px`) y móvil (`390px`)

### Módulo 06 (Errores que delatan a una IA corregidos)
- **Error 01 (Contraste):** Cero colores fuera de la paleta cerrada; todo texto define su contraste según el fondo.
- **Error 02 & 07 (Botones peleando / que no parecen botón):** Eliminado cualquier *glassmorphism* o glow; un único patrón plano de alto contraste con `min-height: 48px`.
- **Error 04 (Exceso de tipografías):** Máximo 2 familias (`[FUENTE_DISPLAY]` + `[FUENTE_CUERPO]`).
- **Error 05 (Espacios al azar):** Escala de espaciado estricta en múltiplos de `8px`.
- **Error 06 (Líneas eternas):** Ancho de lectura controlado (`max-width: 60ch–65ch`, `line-height: 1.6`).
- **Error 09 (Ruido automático en loop):** Eliminados loops de *Ken Burns* y *sheen* sobre imágenes de servicios.

---

## 3. Reglas Específicas de Retícula Suiza Industrial (Versión Validada)
1. **Paleta estrictamente cerrada (3 colores + opacidades):**
   - `[COLOR_OSCURO]` (base estructural)
   - `[COLOR_CLARO]` (planos de respiro / contraste térmico)
   - `[COLOR_ACENTO]` (barra de progreso, acentos puntuales y caja final de conversión)
2. **Alternancia térmica entre secciones (cero fatiga oscura):**
   - Hero y respaldo social → `[COLOR_OSCURO]`
   - Manifiesto / Criterio → `[COLOR_CLARO]`
   - Casos de estudio → `[COLOR_OSCURO]` (con columna `sticky` en escritorio)
   - Servicios → `[COLOR_CLARO]` con retícula interna en **damero 2×2**
   - Método / Etapas → `[COLOR_OSCURO]` (4 columnas con borde `1px`)
   - Sobre la marca / Perfil → `[COLOR_CLARO]`
   - FAQ → `[COLOR_OSCURO]` (filas con separador `1px`)
   - Footer CTA final → `[COLOR_ACENTO]` sólido con texto `[COLOR_OSCURO]` y botón invertido `[COLOR_OSCURO]` / texto `[COLOR_ACENTO]`
3. **Damero 2×2 en `#servicios` (equilibrio simétrico sin jerarquía desbalanceada):**
   - **Escritorio (2×2):** `01` claro · `02` oscuro · `03` oscuro · `04` claro.
   - **Móvil (1 columna):** CSS puro alterna `01` claro → `02` oscuro → `03` claro → `04` oscuro sin alterar el orden del HTML.
   - Sin badges protagonistas que desbalanceen una sola tarjeta; bordes `1px` y padding idénticos.
   - CTAs simétricos:
     - Tarjeta clara → botón `[COLOR_OSCURO]` / texto `[COLOR_CLARO]` (hover `[COLOR_ACENTO]` / `[COLOR_OSCURO]`).
     - Tarjeta oscura → botón `[COLOR_CLARO]` / texto `[COLOR_OSCURO]` (hover `[COLOR_ACENTO]` / `[COLOR_OSCURO]`).
4. **Lección técnica crítica (`[data-text-reveal]`):**
   - **Nunca** poner `clip-path: inset(0 0 100% 0)` en el estado inicial previo a `IntersectionObserver`, porque colapsa el área visible a `0px` y el observer nunca dispara `.is-visible`.
   - Aplicar `clip-path` únicamente dentro del `@keyframes` que se ejecuta al añadir `.is-visible`, y revelar el Hero (`above the fold`) de inmediato en la primera pintura.

---

## 4. Repositorios y Librerías Combinadas (Enfoque Peso Mínimo)
- **CSS puro + `IntersectionObserver`** (inspirado en `xanimations`): `0 KB` de dependencias externas.
- **Patrón vanilla JS de `codrops/MagneticButtons`**: ~20 líneas sin librería para atraer ligeramente los 2 CTAs principales.
- **Criterios de `pbakaus/impeccable` y `kylezantos/design-motion-principles`**: curva `cubic-bezier(0.23, 1, 0.32, 1)`, respeto estricto a `prefers-reduced-motion: reduce`.
- **Descartados intencionalmente:** GSAP, React Bits, Magic UI y Paper Shaders (innecesarios para HTML/CSS/JS estático; se prioriza velocidad y cero dependencia de CDN).

---

## 5. Prompt Final Limpio y Reutilizable

```text
Actúa como director de diseño UI y desarrollador frontend senior.
Necesito un REDISEÑO SOLO VISUAL en estilo "Retícula Suiza Industrial" para el sitio web de [Marca] ([Rubro]).

REGLAS INQUEBRANTABLES:
1. NO modifiques la estructura del embudo, el orden de las secciones, los enlaces/CTAs ni el copy actual.
2. Crea primero una copia de respaldo completa (carpeta de backup + tag de git) antes de editar nada.
3. Paleta estrictamente cerrada (cero colores nuevos; solo estos 3 valores hex y sus opacidades rgba):
   - Oscuro base: [COLOR_OSCURO]
   - Claro térmico: [COLOR_CLARO]
   - Acento / cierre: [COLOR_ACENTO]
4. Tipografías estrictamente cerradas:
   - Títulos: [FUENTE_DISPLAY] (escala monumental fluida, tracking negativo -0.028em, line-height 1.02–1.08)
   - Cuerpo y etiquetas: [FUENTE_CUERPO] (16–17px, max-width 65ch, tabular-nums en índices técnicos)
5. Geometría y estilo:
   - Bordes rectos (0–2px), líneas divisorias continuas de 1px (hairline grid, gap: 0).
   - Cero sombras difusas, cero degradados decorativos, cero glassmorphism, cero loops tipo Ken Burns o sheen.
   - Espaciado en múltiplos de 8px.

RITMO DE CONTRASTE Y SECCIONES:
- Hero y logo cloud: [COLOR_OSCURO]
- Criterio / Manifiesto: [COLOR_CLARO]
- Casos de estudio: [COLOR_OSCURO] con columna de texto sticky (position: sticky; top: header + 24px) junto a la lámina vertical en escritorio.
- Servicios (damero 2×2 equilibrado, sin tarjeta protagonista desbalanceada):
  - Escritorio (2×2): 01 claro, 02 oscuro, 03 oscuro, 04 claro.
  - Móvil (1 columna, solo CSS sin reordenar HTML): 01 claro, 02 oscuro, 03 claro, 04 oscuro.
  - Mismo borde de 1px, mismo padding y misma jerarquía en las 4 tarjetas.
  - Botones simétricos: en clara = fondo [COLOR_OSCURO] / texto [COLOR_CLARO]; en oscura = fondo [COLOR_CLARO] / texto [COLOR_OSCURO]; hover en ambos = fondo [COLOR_ACENTO] / texto [COLOR_OSCURO].
- Método / Etapas: [COLOR_OSCURO] (retícula de 4 columnas 1px).
- Perfil / Sobre la marca: [COLOR_CLARO].
- FAQ: [COLOR_OSCURO] (filas separadas por líneas de 1px).
- Footer CTA final: caja sólida [COLOR_ACENTO] con texto [COLOR_OSCURO] y botón invertido ([COLOR_OSCURO] / texto [COLOR_ACENTO]).

MOVIMIENTO (PESO MÍNIMO — 0 LIBRERÍAS EXTERNAS):
- CSS + IntersectionObserver para:
  1) Scroll reveal sutil ([data-reveal]).
  2) Text reveal por máscara en h1/h2 ([data-text-reveal]) aplicando clip-path SOLO dentro de @keyframes al añadir .is-visible (y revelando el Hero en la primera pintura).
  3) Líneas divisorias scaleX ([data-rule-reveal]).
- ~20 líneas de vanilla JS para botón magnético sutil (máx. 8px) solo en los CTAs principales (hover: hover y pointer: fine).
- Respeta prefers-reduced-motion: reduce.

VERIFICACIÓN FINAL:
- Audita que no exista ningún color hex ni rgba fuera de los 3 colores oficiales.
- Verifica en navegador en 1440×900 y 390×844 que todos los titulares sean visibles (opacity: 1), no haya desbordamiento horizontal, los contrastes sean altos y la alternancia del damero 2×2 / 1 columna se cumpla exactamente.
```
