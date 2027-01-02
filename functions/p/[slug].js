/**
 * GET /p/:slug
 * Vista pública por enlace único con <meta name="robots" content="noindex, nofollow">.
 * Renderiza:
 *   1. Diagnóstico de Puntos de Fuga (solo web, oculto al imprimir)
 *   2. Cotización Formal (única sección exportada en @media print PDF)
 * Si no existe el slug, responde HTTP 404 con identidad visual de ISAAC FORJA.
 */
import {
  WHATSAPP_NUMBER,
  escapeHtml,
  nl2brEscaped,
  formatUsd,
  formatVes,
  formatRate,
  formatDateEs,
  addDaysIso,
  computePaymentSchedule,
  htmlResponse,
  renderGtmHeadSnippet,
  renderFontHeadSnippet
} from "../_lib/html.js";
import { normalizeSlug, isValidSlug } from "../_lib/validation.js";

const KV_PREFIX = "proposal:";

function renderNotFoundPage(slug) {
  const safeSlug = escapeHtml(slug || "");
  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="robots" content="noindex, nofollow" />
  <title>Propuesta no encontrada | ISAAC FORJA</title>
  <meta name="theme-color" content="#101820" />
  ${renderGtmHeadSnippet()}
  ${renderFontHeadSnippet()}
  <link rel="icon" type="image/png" href="/assets/img/favicon.png" />
  <link rel="stylesheet" href="/css/tokens.css?v=3" />
  <link rel="stylesheet" href="/css/base.css?v=4" />
  <link rel="stylesheet" href="/css/proposals.css?v=7" />
</head>
<body class="proposal-body">
  <main class="notfound-shell">
    <div class="notfound-card">
      <a href="/" aria-label="ISAAC FORJA — Inicio">
        <img src="/assets/img/logo-horizontal-dark.png" alt="ISAAC FORJA" class="auth-logo" width="166" height="36" />
      </a>
      <span class="tech-label">ERROR 404 · ENLACE NO DISPONIBLE</span>
      <h1>No encontramos esta propuesta</h1>
      <p>
        El enlace <code>/p/${safeSlug || "propuesta"}</code> no existe, fue actualizado o ya no se encuentra activo.
        Verifica la dirección o escríbenos directamente para enviarte el acceso vigente.
      </p>
      <div class="notfound-actions">
        <a
          class="btn btn--primary"
          href="https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent("Hola Isaac, no pude abrir mi enlace de propuesta y necesito el acceso actualizado.")}"
          target="_blank"
          rel="noopener noreferrer"
        >
          Solicitar enlace por WhatsApp →
        </a>
        <a class="btn btn--outline" href="/">Ir al sitio principal</a>
      </div>
    </div>
  </main>
</body>
</html>`;
}

function renderKvUnavailablePage() {
  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="robots" content="noindex, nofollow" />
  <title>Servicio temporalmente no disponible | ISAAC FORJA</title>
  <meta name="theme-color" content="#101820" />
  ${renderFontHeadSnippet()}
  <link rel="icon" type="image/png" href="/assets/img/favicon.png" />
  <link rel="stylesheet" href="/css/tokens.css?v=3" />
  <link rel="stylesheet" href="/css/base.css?v=4" />
  <link rel="stylesheet" href="/css/proposals.css?v=7" />
</head>
<body class="proposal-body">
  <main class="notfound-shell">
    <div class="notfound-card">
      <img src="/assets/img/logo-horizontal-dark.png" alt="ISAAC FORJA" class="auth-logo" width="166" height="36" />
      <span class="tech-label">SERVICIO NO CONFIGURADO</span>
      <h1>Almacenamiento de propuestas pendiente</h1>
      <p>El binding KV <code>PROPOSALS_KV</code> aún no está conectado en Cloudflare Pages.</p>
      <a class="btn btn--outline" href="/">Volver al inicio</a>
    </div>
  </main>
</body>
</html>`;
}

function renderProposalPage(proposal) {
  const { slug, client, diagnosis, quote } = proposal;
  const safeSlug = escapeHtml(slug);
  const safeClientName = escapeHtml(client.name);
  const safeCompany = escapeHtml(client.company);
  const formattedDate = formatDateEs(client.date);
  const validUntilIso = addDaysIso(client.date, client.validityDays);
  const formattedValidUntil = validUntilIso ? formatDateEs(validUntilIso) : "";
  const isIntl = (quote.market || "VE") === "INTL";
  const schedule = computePaymentSchedule(quote.paymentPlan);

  const waMessage = `Hola Isaac, revisé la propuesta "${diagnosis.title}" para ${client.company} (ref: ${slug}) preparada para ${client.name}. Me gustaría avanzar o aclarar algunos detalles.`;
  const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(waMessage)}`;

  const maturityLevel = diagnosis.maturityLevel ? String(diagnosis.maturityLevel).trim() : "";
  const maturityClass =
    maturityLevel === "Crítico"
      ? "maturity-badge--critical"
      : maturityLevel === "Intermedio"
        ? "maturity-badge--mid"
        : "maturity-badge--basic";

  const maturityCardHtml = maturityLevel
    ? `<div class="bento-card bento-card--maturity">
        <span class="strip-label">Nivel de madurez visual / comercial</span>
        <div class="maturity-badge ${maturityClass}">${escapeHtml(maturityLevel)}</div>
        <p class="bento-note">Evaluación inicial basada en coherencia gráfica, claridad de oferta y fricción percibida.</p>
      </div>`
    : `<div class="bento-card bento-card--maturity">
        <span class="strip-label">Alcance del diagnóstico</span>
        <div class="bento-kpi">${(diagnosis.findings || []).length}</div>
        <p class="bento-note">Puntos de fuga analizados con impacto comercial y ruta de corrección.</p>
      </div>`;

  const findingsHtml = (diagnosis.findings || [])
    .map((f, idx) => {
      const heading = f.title && f.title.trim() ? f.title.trim() : `Hallazgo 0${idx + 1}`;
      const category = f.category && f.category.trim() ? f.category.trim() : "";
      const priority = f.priority && f.priority.trim() ? f.priority.trim() : "";
      const priorityClass =
        priority === "Alta"
          ? "prio-badge--high"
          : priority === "Media"
            ? "prio-badge--mid"
            : "prio-badge--low";
      const hasEvidenceText = Boolean(f.evidence && f.evidence.trim());
      const evImg =
        f.evidenceImage && typeof f.evidenceImage === "object" && f.evidenceImage.url
          ? f.evidenceImage
          : null;
      const evidenceImgHtml = evImg
        ? `<figure class="finding-evidence-figure no-print">
            <button
              type="button"
              class="finding-evidence-zoom js-evidence-zoom"
              data-zoom-src="${escapeHtml(evImg.url)}"
              data-zoom-caption="${escapeHtml(evImg.caption || "")}"
              aria-label="Ampliar captura de evidencia${evImg.caption ? `: ${escapeHtml(evImg.caption)}` : ""}"
            >
              <img
                src="${escapeHtml(evImg.url)}"
                alt="${escapeHtml(evImg.caption || `Captura de evidencia del hallazgo 0${idx + 1}`)}"
                loading="lazy"
              />
              <span class="finding-evidence-zoom__hint">Ampliar captura</span>
            </button>
            ${evImg.caption ? `<figcaption>${escapeHtml(evImg.caption)}</figcaption>` : ""}
          </figure>`
        : "";
      const evidenceBlock =
        hasEvidenceText || evidenceImgHtml
          ? `<div class="finding-bento-cell finding-bento-cell--evidence">
              <h4>Evidencia observada</h4>
              ${hasEvidenceText ? `<p>${nl2brEscaped(f.evidence)}</p>` : ""}
              ${evidenceImgHtml}
            </div>`
          : "";

      return `
      <article class="bento-finding">
        <div class="bento-finding__header">
          <div class="bento-finding__title-wrap">
            <span class="finding-num">0${idx + 1}</span>
            <h3>${escapeHtml(heading)}</h3>
          </div>
          <div class="bento-finding__badges">
            ${category ? `<span class="meta-chip">${escapeHtml(category)}</span>` : ""}
            ${priority ? `<span class="prio-badge ${priorityClass}">Prioridad ${escapeHtml(priority)}</span>` : ""}
          </div>
        </div>

        <div class="bento-finding__grid ${evidenceBlock ? "has-evidence" : ""}">
          <div class="finding-bento-cell">
            <h4>Diagnóstico detallado</h4>
            <p>${nl2brEscaped(f.problem)}</p>
          </div>
          ${evidenceBlock}
          <div class="finding-bento-cell finding-bento-cell--impact">
            <h4>Impacto comercial</h4>
            <p>${nl2brEscaped(f.impact)}</p>
          </div>
          <div class="finding-bento-cell finding-bento-cell--solution">
            <h4>Solución recomendada</h4>
            <p>${nl2brEscaped(f.solution)}</p>
          </div>
        </div>
      </article>`;
    })
    .join("\n");

  const conclusionHtml =
    diagnosis.conclusion && diagnosis.conclusion.trim()
      ? `<article class="bento-card bento-card--conclusion">
          <span class="tech-label">CONCLUSIÓN ESTRATÉGICA · HOJA DE RUTA</span>
          <h2>Cierre del diagnóstico</h2>
          <p>${nl2brEscaped(diagnosis.conclusion)}</p>
        </article>`
      : "";

  const tierCount = (quote.tiers || []).length;
  const tiersGridClass =
    tierCount === 1
      ? "tiers-grid tiers-grid--1"
      : tierCount === 2
        ? "tiers-grid tiers-grid--2"
        : tierCount >= 4
          ? "tiers-grid tiers-grid--4"
          : "tiers-grid tiers-grid--3";

  const hasAnyBundleSavings = (quote.tiers || []).some((t) => Number(t.subtotalUsd) > Number(t.priceUsd));

  const tiersHtml = (quote.tiers || [])
    .map((tier, idx) => {
      const priceUsd = Number(tier.priceUsd) || 0;
      const subtotalUsd = Number(tier.subtotalUsd) || 0;
      const hasSavings = subtotalUsd > priceUsd;
      const savingsUsd = hasSavings ? Math.round((subtotalUsd - priceUsd) * 100) / 100 : 0;
      const rawPct = hasSavings
        ? Number(tier.discountPercent) || Math.round(((subtotalUsd - priceUsd) / subtotalUsd) * 1000) / 10
        : 0;
      const pctLabel = String(rawPct).replace(".", ",");
      const tierDelivery = (tier.deliveryEstimate && tier.deliveryEstimate.trim()) || quote.deliveryEstimate || "";
      const deliverablesList = (tier.deliverables || [])
        .map((item) => `<li>${escapeHtml(item)}</li>`)
        .join("");
      const badge = tier.recommended
        ? `<span class="tier-badge">OPCIÓN RECOMENDADA</span>`
        : `<span class="tier-option">OPCIÓN 0${idx + 1}</span>`;
      const savingsHtml = hasSavings
        ? `<div class="tier-savings-row">
            <span class="tier-subtotal-strike">Subtotal: ${escapeHtml(formatUsd(subtotalUsd))}</span>
            <span class="tier-savings-badge">Ahorro por paquete (-${escapeHtml(pctLabel)}%): -${escapeHtml(formatUsd(savingsUsd))}</span>
          </div>`
        : "";
      const deliveryRowHtml = tierDelivery
        ? `<div class="tier-delivery-row">
            <span class="tier-delivery-label">Tiempo estimado de entrega:</span>
            <strong>${escapeHtml(tierDelivery)}</strong>
          </div>`
        : "";

      return `
      <article class="tier-card ${tier.recommended ? "tier-card--recommended" : ""}">
        <div class="tier-card__head">
          ${badge}
          <h3>${escapeHtml(tier.name)}</h3>
          <p class="tier-desc">${nl2brEscaped(tier.description)}</p>
        </div>

        <div class="tier-card__price">
          ${savingsHtml}
          <div class="tier-price-usd">${escapeHtml(formatUsd(priceUsd))} <span>USD</span></div>
          ${isIntl ? `<div class="tier-price-ves">Mercado Internacional · USD</div>` : ""}
        </div>

        ${deliveryRowHtml}

        <div class="tier-card__deliverables">
          <h4>Entregables incluidos</h4>
          <ul>${deliverablesList}</ul>
        </div>
      </article>`;
    })
    .join("\n");

  const bundleSavingsNoteHtml = hasAnyBundleSavings
    ? `<p class="bundle-validity-note">El ahorro por paquete aplica contratando dentro de los ${escapeHtml(String(client.validityDays))} días de vigencia de esta cotización.</p>`
    : "";

  const summaryRowsHtml = (quote.tiers || [])
    .map((tier) => {
      const priceUsd = Number(tier.priceUsd) || 0;
      const tierDelivery = (tier.deliveryEstimate && tier.deliveryEstimate.trim()) || quote.deliveryEstimate || "";
      const milestoneCells = schedule
        .map((m) => {
          const amt = (priceUsd * m.percent) / 100;
          return `<td>${m.percent}% · <strong>${escapeHtml(formatUsd(amt))}</strong></td>`;
        })
        .join("");
      return `
      <tr>
        <td>
          <strong>${escapeHtml(tier.name)}</strong>
          ${tier.recommended ? `<span class="table-rec-tag">Recomendada</span>` : ""}
        </td>
        <td class="num-col"><strong>${escapeHtml(formatUsd(priceUsd))} USD</strong></td>
        <td>${escapeHtml(tierDelivery)}</td>
        ${milestoneCells}
      </tr>`;
    })
    .join("\n");

  const scheduleHeadersHtml = schedule
    .map((m) => `<th>${escapeHtml(m.label)}</th>`)
    .join("");

  const scheduleCardsHtml = schedule
    .map(
      (m) => `
      <div class="schedule-step">
        <span class="schedule-pct">${m.percent}%</span>
        <strong>${escapeHtml(m.label)}</strong>
        <p>${escapeHtml(m.note)}</p>
      </div>`
    )
    .join("\n");

  const conditionsHtml = quote.conditions && quote.conditions.trim()
    ? `<div class="quote-conditions">
        <h3>Condiciones comerciales</h3>
        <p>${nl2brEscaped(quote.conditions)}</p>
      </div>`
    : "";

  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="robots" content="noindex, nofollow" />
  <title>Propuesta — ${safeCompany} | ISAAC FORJA</title>
  <meta name="description" content="Propuesta comercial privada preparada por ISAAC FORJA para ${safeCompany}." />
  <meta name="theme-color" content="#101820" />
  ${renderGtmHeadSnippet()}
  ${renderFontHeadSnippet()}
  <link rel="icon" type="image/png" href="/assets/img/favicon.png" />
  <link rel="stylesheet" href="/css/tokens.css?v=3" />
  <link rel="stylesheet" href="/css/base.css?v=4" />
  <link rel="stylesheet" href="/css/proposals.css?v=7" />
</head>
<body class="proposal-body" data-proposal-slug="${safeSlug}" data-stage="diagnosis">
  <!-- Barra fija de progreso de lectura (0% a 100%, oculta en PDF) -->
  <div id="reading-progress-track" class="reading-progress no-print" aria-hidden="true">
    <div id="reading-progress-bar" class="reading-progress__bar"></div>
  </div>

  <!-- Barra superior solo web (oculta al imprimir PDF) -->
  <header class="proposal-topbar no-print" role="banner">
    <div class="container proposal-topbar__inner">
      <a class="proposal-brand" href="/" aria-label="ISAAC FORJA">
        <img src="/assets/img/logo-horizontal-dark.png" alt="ISAAC FORJA" width="150" height="32" />
      </a>

      <div class="proposal-stage-status" aria-live="polite">
        <span id="stage-indicator" class="stage-pill">ETAPA 01 · DIAGNÓSTICO</span>
        <span id="reading-progress-label" class="reading-pct-label">0% leído</span>
      </div>

      <div class="proposal-topbar__cta">
        <button type="button" class="btn btn--outline btn--compact js-download-pdf">
          Descargar Cotización (PDF)
        </button>
      </div>
    </div>
  </header>

  <main class="proposal-main">
    <!-- =====================================================================
         ETAPA 1: DIAGNÓSTICO DE PUNTOS DE FUGA (BENTO GRID — OCULTA EN PDF)
         ===================================================================== -->
    <section id="diagnostico" class="diag-section no-print" aria-labelledby="diag-heading">
      <div class="container">
        <aside class="proposal-reading-note" aria-label="Nota de lectura">
          <p><em>Antes de revisar la inversión, te recomiendo leer el breve análisis de abajo: resume las fugas detectadas y el alcance exacto que respalda esta propuesta.</em></p>
        </aside>

        <header class="bento-hero">
          <div class="bento-card bento-card--hero">
            <div class="diag-meta-row">
              <span class="tech-label">ETAPA 01 · DIAGNÓSTICO DE PUNTOS DE FUGA</span>
              <span class="proposal-ref">REF: ${safeSlug.toUpperCase()}</span>
            </div>
            <h1 id="diag-heading">${escapeHtml(diagnosis.title)}</h1>
            <p class="bento-hero__lead">
              Análisis técnico y comercial preparado para <strong>${safeClientName}</strong> (${safeCompany}).
              Revisa cada hallazgo antes de pasar a la propuesta de inversión.
            </p>
          </div>

          ${maturityCardHtml}

          <div class="bento-card bento-card--meta">
            <div class="diag-client-strip">
              <div>
                <span class="strip-label">Preparado para</span>
                <strong>${safeClientName}</strong>
              </div>
              <div>
                <span class="strip-label">Marca / Empresa</span>
                <strong>${safeCompany}</strong>
              </div>
              <div>
                <span class="strip-label">Fecha de emisión</span>
                <strong>${escapeHtml(formattedDate)}</strong>
              </div>
              <div>
                <span class="strip-label">Vigencia</span>
                <strong>${escapeHtml(String(client.validityDays))} días${formattedValidUntil ? ` (hasta ${escapeHtml(formattedValidUntil)})` : ""}</strong>
              </div>
            </div>
          </div>

          <div class="bento-card bento-card--summary">
            <span class="strip-label">Resumen ejecutivo</span>
            <p>${nl2brEscaped(diagnosis.executiveSummary)}</p>
          </div>
        </header>

        <div class="bento-findings-stack">
          ${findingsHtml}
        </div>

        ${conclusionHtml}

        <!-- Marcador de fin de lectura observado por IntersectionObserver -->
        <div id="diag-end-sentinel" class="diag-sentinel" aria-hidden="true"></div>

        <div id="diag-unlock-gate" class="bento-card diag-unlock-bar" data-unlocked="false">
          <div class="diag-unlock-bar__copy">
            <span id="diag-unlock-status" class="strip-label">VERIFICACIÓN DE LECTURA</span>
            <p id="diag-unlock-hint">Desliza para leer el diagnóstico completo y desbloquear la cotización</p>
          </div>
          <button
            id="btn-go-to-quote"
            type="button"
            class="btn btn--quote-gate"
            disabled
            aria-disabled="true"
          >
            Ver inversión y alcances →
          </button>
        </div>
      </div>
    </section>

    <!-- =====================================================================
         ETAPA 2: COTIZACIÓN FORMAL (OCULTA AL INICIO · ÚNICA SECCIÓN EN PDF)
         ===================================================================== -->
    <section id="cotizacion-formal" class="quote-section is-stage-hidden" hidden aria-labelledby="quote-heading">
      <div class="container">
        <div class="stage-back-bar no-print">
          <button id="btn-back-to-diagnosis" type="button" class="btn btn--dark-outline btn--compact">
            ← Volver al diagnóstico
          </button>
          <span class="stage-back-label">ETAPA 02 · COTIZACIÓN FORMAL</span>
        </div>

        <div class="quote-sheet">
          <!-- Membrete oficial limpio (visible en web y PDF) -->
          <header class="quote-header">
            <div class="quote-header__brand">
              <img
                src="/assets/img/logo-horizontal-light.png"
                alt="ISAAC FORJA"
                class="quote-logo"
                width="172"
                height="37"
              />
              <p class="quote-tagline">Identidad visual con estructura y carácter.</p>
              <dl class="quote-issuer-info">
                <div>
                  <dt>Prestador del servicio</dt>
                  <dd>Isaac Santana Parra</dd>
                </div>
                <div>
                  <dt>RIF</dt>
                  <dd>V-18178885-9 (Persona Natural)</dd>
                </div>
                <div>
                  <dt>Ubicación</dt>
                  <dd>San Diego, Valencia, Edo. Carabobo, Venezuela</dd>
                </div>
                <div>
                  <dt>Contacto</dt>
                  <dd>+58 412-6479197 · <a href="https://isaacforja.pages.dev" target="_blank" rel="noopener noreferrer">https://isaacforja.pages.dev</a></dd>
                </div>
              </dl>
            </div>
            <div class="quote-header__meta">
              <span class="tech-label tech-label--dark">SECCIÓN 02 · COTIZACIÓN FORMAL</span>
              <h2 id="quote-heading">Propuesta de Inversión</h2>
              <dl class="quote-meta-grid">
                <div>
                  <dt>Cliente</dt>
                  <dd>${safeClientName}</dd>
                </div>
                <div>
                  <dt>Marca / Empresa</dt>
                  <dd>${safeCompany}</dd>
                </div>
                <div>
                  <dt>Fecha</dt>
                  <dd>${escapeHtml(formattedDate)}</dd>
                </div>
                <div>
                  <dt>Validez</dt>
                  <dd>${escapeHtml(String(client.validityDays))} días${formattedValidUntil ? ` (${escapeHtml(formattedValidUntil)})` : ""}</dd>
                </div>
                <div>
                  <dt>Referencia</dt>
                  <dd><code>${safeSlug}</code></dd>
                </div>
                <div>
                  <dt>Mercado / Moneda</dt>
                  <dd>${isIntl ? "Internacional (USD)" : "Nacional (Venezuela)"}</dd>
                </div>
              </dl>
            </div>
          </header>

          <!-- Tarjetas de niveles de inversión -->
          <div class="${tiersGridClass}">
            ${tiersHtml}
          </div>
          ${bundleSavingsNoteHtml}

          <!-- Tabla resumen de inversión y desglose por hitos -->
          <div class="quote-summary-wrap">
            <h3>Resumen de inversión y esquema de pago (${escapeHtml(quote.paymentPlan)})</h3>
            <div class="table-scroll">
              <table class="quote-table">
                <thead>
                  <tr>
                    <th>Nivel de inversión</th>
                    <th class="num-col">Total USD</th>
                    <th>Entrega estimada</th>
                    ${scheduleHeadersHtml}
                  </tr>
                </thead>
                <tbody>
                  ${summaryRowsHtml}
                </tbody>
              </table>
            </div>
          </div>

          <!-- Detalles operativos -->
          <div class="quote-details-grid">
            <div class="quote-detail-box">
              <h3>Esquema de pago: ${escapeHtml(quote.paymentPlan)}</h3>
              <div class="schedule-grid">
                ${scheduleCardsHtml}
              </div>
            </div>
            <div class="quote-detail-box">
              <h3>${isIntl ? "Plazo estimado y moneda de pago" : "Plazo estimado y referencia de cambio"}</h3>
              <p><strong>Plazo estimado general:</strong> ${escapeHtml(quote.deliveryEstimate)}</p>
              <p class="quote-note-small">Los plazos de cada fase dependen de la aprobación oportuna del cliente (incluye hasta 2 rondas de ajustes en la propuesta estratégica antes de iniciar la producción del lote).</p>
              ${
                isIntl
                  ? `<p><strong>Moneda de pago:</strong> Todos los montos se expresan y liquidan en dólares estadounidenses (USD) mediante el método internacional acordado.</p>`
                  : `<p class="bcv-dynamic-note"><strong>Referencia de cambio:</strong> los pagos en moneda local (Bs.) se calcularán obligatoriamente a la tasa oficial BCV vigente el día en que se realice el pago.</p>`
              }
            </div>
          </div>

          ${conditionsHtml}

          <!-- Pie institucional para impresión PDF -->
          <footer class="quote-print-footer">
            <div class="quote-print-footer__top">
              <div>
                <strong>ISAAC FORJA</strong> · Isaac Santana Parra · RIF: V-18178885-9 (Persona Natural)
              </div>
              <div>
                +58 412-6479197 · https://isaacforja.pages.dev · Propuesta <strong>${safeSlug}</strong>
              </div>
            </div>
            <p class="quote-fiscal-disclaimer">
              Documento comercial de presupuesto; no constituye factura fiscal.
            </p>
          </footer>

          <!-- Acciones web (ocultas al imprimir PDF) -->
          <div class="quote-actions no-print">
            <a
              class="btn btn--primary"
              href="${waUrl}"
              target="_blank"
              rel="noopener noreferrer"
            >
              Aprobar o consultar por WhatsApp →
            </a>
            <button type="button" class="btn btn--dark-outline js-download-pdf">
              Descargar Cotización (PDF)
            </button>
          </div>
        </div>
      </div>
    </section>
  </main>

  <footer class="proposal-web-footer no-print">
    <div class="container">
      <p>Documento privado generado por <strong>ISAAC FORJA</strong> para ${safeCompany}. Prohibida su indexación y distribución a terceros.</p>
    </div>
  </footer>

  <!-- Lightbox de evidencia visual (solo web, oculto en PDF) -->
  <div id="evidence-lightbox" class="evidence-lightbox no-print" hidden role="dialog" aria-modal="true" aria-label="Vista ampliada de captura de evidencia">
    <div class="evidence-lightbox__backdrop js-lightbox-close"></div>
    <div class="evidence-lightbox__dialog">
      <button type="button" class="evidence-lightbox__close js-lightbox-close" aria-label="Cerrar vista ampliada">×</button>
      <img id="evidence-lightbox-img" src="" alt="" />
      <p id="evidence-lightbox-caption" class="evidence-lightbox__caption" hidden></p>
    </div>
  </div>

  <script src="/js/proposal.js?v=2" defer></script>
</body>
</html>`;
}

export async function onRequestGet(context) {
  const { request, env, params } = context;
  const rawSlug = String(params.slug || "");
  const slug = normalizeSlug(rawSlug);

  // Rescate de enlace truncado histórico (/p/soler-venezuel -> /p/soler-venezuela)
  if (slug === "soler-venezuel") {
    const targetUrl = new URL("/p/soler-venezuela", request.url);
    return Response.redirect(targetUrl.toString(), 301);
  }

  if (isValidSlug(slug) && env && env.ASSETS) {
    const staticUrl = new URL(`/p/${slug}/page.html`, request.url);
    const staticRes = await env.ASSETS.fetch(new Request(staticUrl.toString(), { method: "GET" }));
    if (staticRes.ok) {
      const html = await staticRes.text();
      if (html.includes('name="robots" content="noindex, nofollow"')) {
        const trackedHtml =
          !html.includes("GTM-T7LLQ5XN") && html.includes("</head>")
            ? html.replace("</head>", `${renderGtmHeadSnippet()}\n</head>`)
            : html;
        return htmlResponse(trackedHtml, 200, {
          "Cache-Control": "private, max-age=300"
        });
      }
    }
  }

  if (!env || !env.PROPOSALS_KV) {
    return htmlResponse(renderKvUnavailablePage(), 503, {
      "Cache-Control": "no-store"
    });
  }

  if (!isValidSlug(slug)) {
    return htmlResponse(renderNotFoundPage(rawSlug), 404, {
      "Cache-Control": "no-store"
    });
  }

  const proposal = await env.PROPOSALS_KV.get(`${KV_PREFIX}${slug}`, "json");
  if (!proposal) {
    return htmlResponse(renderNotFoundPage(slug), 404, {
      "Cache-Control": "no-store"
    });
  }

  return htmlResponse(renderProposalPage(proposal), 200, {
    "Cache-Control": "private, max-age=0, must-revalidate"
  });
}
