# AGENTS.md — ISAAC FORJA (Sistemas de Identidad Visual & Web Agéntica)

## 1. Directive (Qué construimos y propósito del proyecto)
- **Marca:** ISAAC FORJA
- **Fundador y Director:** Isaac Santana Parra (Diseñador Gráfico Freelancer Experto en Identidad Visual, Branding e IA).
- **Ubicación base:** San Diego, Valencia, Estado Carabobo, Venezuela (servicios remotos nacionales e internacionales).
- **Tagline oficial:** "Identidad visual con estructura y carácter."
- **Tesis de marca:** "El diseño no es una cuestión de gusto; es una decisión comercial de reducción de riesgo."
- **Objetivo del proyecto:** Desarrollar el sitio web comercial de alto rendimiento y las aplicaciones internas/externas de ISAAC FORJA, proyectando autoridad, solidez técnica y conversión directa hacia WhatsApp Business.
- **Tech Stack sugerido:** HTML5 semántico / React / Next.js, Tailwind CSS (o CSS estructurado con variables de diseño), Framer Motion para microinteracciones fluidas y Firebase para persistencia de datos.

---

## 2. Orchestration (Reglas de decisión y criterios de los agentes)
Los agentes autónomos de Antigravity deben ceñirse estrictamente a las siguientes pautas antes de escribir o modificar código:

### A. Tono de Comunicación y Copywriting
- **Voz de la marca:** Asertiva, analítica, directa, profesional y técnica sin pretensiones.
- **Palabras obligatorias / Conceptos clave:** Estructura, oficio, criterio, sistema, escalabilidad, arquitectura visual, infraestructura comercial.
- **Palabras estrictamente prohibidas:** "Loguito", "dibujito", "barato", "rápido", "adorno", "paquete express", o cualquier término que denote informalidad o devalúe el diseño.
- **Mentalidad de diseño:** Cero adornos inútiles. Cada botón, espaciado, animación o contraste tipográfico debe responder a una justificación comercial o de jerarquía visual clara.

### B. Protocolos de Aprobación y Modo de Trabajo
- **Planificación previa:** Generar un plan de implementación (`implementation_plan.md`) antes de alterar estructuras globales o dependencias.
- **Verificación visual con Browser Sub-Agents:** Tras cada despliegue de UI, ejecutar el subagente de navegación para verificar la responsividad (móvil, tablet, escritorio) y corregir enlaces rotos o desbordamientos.
- **Filtro de seguridad:** Ninguna credencial, número privado o clave de API debe ser quemada en el código fuente; usar variables de entorno `.env`.

---

## 3. Execution (Estándares técnicos, tokens de diseño y estructura)

### A. Tokens de Diseño y Sistema Visual
Los agentes deben utilizar las siguientes variables y directrices cromáticas:
- **Colores Oficiales:**
  - `--color-midnight`: `#101820` (Base estructural primaria / Fondos oscuros de alto contraste)
  - `--color-midnight-2`: `#1C2535` (Neutro secundario para contenedores, tarjetas y elevaciones)
  - `--color-lemon`: `#FEE715` (Acento de alta visibilidad / Fuego de la forja / CTAs principales)
  - `--color-parchment`: `#EDE8DC` (Neutro claro / Fondos de manifiesto, editorial y contraste térmico)
- **Tipografía Oficial:**
  - **Display / Titulares (H1, H2, H3):** `Clash Display` — **siempre `font-weight: 600` (SemiBold)** en todos los títulos, hero, secciones, tarjetas, mini-diagnósticos, propuestas, cotizaciones y contratos. Nunca usar pesos Black/ExtraBold (`800`/`900`/`font-black`/`font-extrabold`) ni `700` en titulares de `Clash Display`.
  - **Cuerpo / UI / Párrafos:** `Satoshi` (Regular `400` / Medium `500` / Bold `700` solo para énfasis puntuales, botones y etiquetas).
  - **Detalles técnicos y etiquetas:** `Satoshi` (Mayúsculas con tracking extendido `letter-spacing: +0.2em` a `+0.3em`).
  - **Carga Fontshare obligatoria:** `clash-display@600,700&f[]=satoshi@400,500,700&display=swap` (o mínimo `clash-display@600`).

### B. Arquitectura de Secciones del Sitio Web
1. **Header / Navbar fijo:** Logotipo en positivo sobre `#101820`, enlaces de navegación (Servicios, Casos de Estudio, Criterio, Sobre Mí) y botón CTA Lemon (`#FEE715` con texto Midnight): "Iniciar Proyecto" hacia WhatsApp.
2. **Hero Section:**
   - Etiqueta: `DISEÑO DE IDENTIDAD VISUAL & BRANDING ESTRATÉGICO`.
   - Titular H1 (único en la página): *"Forjo la identidad visual que hace que tu negocio se reconozca y se respete."*
   - Bajada H2: *"Ayudo a dueños de PYMEs en crecimiento a dejar atrás la imagen improvisada y las plantillas genéricas. Construyo sistemas gráficos a medida que reducen la desconfianza del comprador y respaldan el verdadero valor de tu empresa."*
   - CTAs: Botón Primario en Lemon *"Cotizar mi Proyecto por WhatsApp →"* y Secundario Outline *"Explorar Casos de Estudio ↓"*.
   - Micro-copy de confianza: *"✓ Diagnóstico de negocio real · ✓ Cero plantillas masivas · ✓ Archivos vectoriales listos para operar."*
3. **Servicios (Cards sobre `#1C2535` con micro-CTAs):**
   - *Diseño de Logotipo* (2 propuestas conceptuales justificadas, formatos vectorial digital/impreso).
   - *Sistema de Identidad Visual a Medida (Servicio Estrella)* (Sistema completo: retículas, patrones, paleta, aplicaciones reales; manual cotizado aparte).
   - *Branding Estratégico* (Mapeo de mercado, plataforma de marca y aplicaciones a medida).
   - *Social Media Estratégico* (Auditoría, dirección de arte y piezas comerciales).
4. **Casos de Estudio (Portafolio):** Formato modular estructurado en: *Reto Comercial*, *Solución Forjada* y *Resultados Aplicados* (ejemplos: TRAMA Mercado Diario y Rebranding Grupo Shekina).
5. **Manifiesto y Criterio (Quiebre térmico en Parchment `#EDE8DC` a ancho completo):**
   - H2: *"El diseño no es una cuestión de gusto. Es una decisión comercial de reducción de riesgo."*
   - Tres filtros: Cero adornos, trato directo de freelancer experto y rigor técnico vectorial.
6. **Sobre Mí:** Presentación de Isaac Santana, base operativa en Valencia, Carabobo, enfoque de cupos limitados y atención sin intermediarios.
7. **Footer / Conversión:**
   - Titular H2: *"¿Tu negocio creció pero tu imagen se quedó atrás?"*
   - Botón maestro Lemon hacia el API de WhatsApp con mensaje parametrizado.
   - Enlaces a redes (Instagram, Behance, LinkedIn) y créditos de derechos reservados.

### C. Rendimiento y SEO On-Page
- **Title Tag:** `ISAAC FORJA | Identidad Visual y Branding Estratégico para PYMEs`.
- **Meta Description:** `Diseñador freelance especializado en identidad visual, branding y sistemas gráficos para PYMEs. Cero plantillas. Forjamos marcas sólidas y rentables.`
- **Imágenes:** Formato `.webp` optimizado con atributos `alt` semánticos (ej: `diseno-identidad-visual-trama-minimarket.webp`).
- **Enlaces WhatsApp:** Formato `https://wa.me/<NUMERO>?text=<MENSAJE_CODIFICADO>` con saludo precargado solicitando cotización.

---

### D. Regla Operativa sobre el "Cerebro Compartido" (Google Drive)
Regla estricta sobre el documento **"Cerebro Compartido - ISAAC FORJA (Branding y Estrategia de Contenido)"** y su base de conocimiento asociada:
1. **Uso exclusivo de escritura (ISAAC FORJA):** Este documento pertenece únicamente a la marca personal **ISAAC FORJA**. Solo puede modificarse o actualizarse al trabajar directamente en la marca personal o bajo indicación explícita del fundador para alimentarlo con nuevos frameworks, aprendizajes o mejoras estratégicas.
2. **Modo solo lectura para clientes externos:** En proyectos, diagnósticos, desarrollos, automatizaciones o revisiones de clientes terceros (ej. Detal Tech, Grupo Shekina u otros), el Cerebro Compartido y su base de conocimiento pueden **consultarse únicamente** como referencia metodológica. Queda estrictamente prohibido escribir, registrar bitácoras o mezclar información de clientes externos dentro del Cerebro Compartido; toda documentación de terceros va exclusivamente en sus propias carpetas o fichas técnicas.
