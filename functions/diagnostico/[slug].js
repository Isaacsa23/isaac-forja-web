/**
 * GET /diagnostico/:slug
 * Renderiza el Mini-Diagnóstico Visual por Cliente leyendo `/diagnostico/data/<slug>.json`
 * desde env.ASSETS (cero llenado manual, reutilizable sin borrar clientes previos).
 * Incluye <meta name="robots" content="noindex, nofollow"> y X-Robots-Tag.
 */
import { escapeHtml, htmlResponse, WHATSAPP_NUMBER, renderGtmHeadSnippet } from "../_lib/html.js";

const SLUG_RE = /^[a-z0-9](?:[a-z0-9-]{1,60})$/;

function safeUrl(value) {
  if (typeof value !== "string") return "#";
  const trimmed = value.trim();
  if (trimmed.startsWith("https://") || trimmed.startsWith("http://") || trimmed.startsWith("/")) {
    return trimmed;
  }
  return "#";
}

function renderNotFound() {
  const waHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent("Hola Isaac, no pude abrir mi diagnóstico visual rápido.")}`;
  return htmlResponse(
    `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="robots" content="noindex, nofollow" />
  <title>Diagnóstico no encontrado | ISAAC FORJA</title>
  <meta name="theme-color" content="#101820" />
  ${renderGtmHeadSnippet()}
  <link rel="preconnect" href="https://api.fontshare.com" crossorigin />
  <link rel="preconnect" href="https://cdn.fontshare.com" crossorigin />
  <link href="https://api.fontshare.com/v2/css?f[]=clash-display@600,700&f[]=satoshi@400,500,700&display=swap" rel="stylesheet" />
  <link rel="icon" type="image/png" href="/assets/img/favicon.png" />
  <link rel="stylesheet" href="/css/diagnostico.css?v=4" />
</head>
<body class="diag-mini-body">
  <main class="md-shell">
    <section class="md-state">
      <span class="md-bridge__eyebrow">ERROR 404 · ISAAC FORJA</span>
      <h1>Diagnóstico no encontrado</h1>
      <p>Este enlace no existe o ya no se encuentra disponible.</p>
      <a class="md-cta-btn" href="${waHref}" target="_blank" rel="noopener noreferrer">Solicitar propuesta de corrección</a>
    </section>
  </main>
</body>
</html>`,
    404,
    { "Cache-Control": "no-store" }
  );
}

function renderMiniDiagnosisHtml(data) {
  const brand = String(data.brand || "Cliente");
  const date = String(data.date || "");
  const summary = String(data.summary || "3 puntos de fricción detectados en su recorrido móvil actual.");
  const items = Array.isArray(data.items) ? data.items.slice(0, 3) : [];
  const bridge = data.bridgeCase && typeof data.bridgeCase === "object" ? data.bridgeCase : {};
  const waMessage =
    typeof data.whatsappMessage === "string" && data.whatsappMessage.trim()
      ? data.whatsappMessage.trim()
      : `Hola Isaac, revisé el diagnóstico visual rápido de ${brand} y quiero solicitar una propuesta de corrección.`;
  const waHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(waMessage)}`;

  const cardsHtml = items
    .map((item, idx) => {
      const num = `0${idx + 1}`;
      const src = escapeHtml(safeUrl(item.image));
      const alt = escapeHtml(item.imageAlt || `Captura de evidencia ${num} de ${brand}`);
      const phaseBadge = item.phase
        ? `<span class="md-phase-tag">${escapeHtml(item.phase)}</span>`
        : "";
      return `
      <article class="md-card">
        <div class="md-card__head">
          <span class="md-card__num">${num}</span>
          <div class="md-card__meta">
            ${phaseBadge}
            <span class="md-card__label">${escapeHtml(item.label || "Punto de fricción")}</span>
          </div>
        </div>
        <button type="button" class="md-shot-btn js-md-zoom" data-zoom-src="${src}" data-zoom-alt="${alt}" aria-label="Ampliar captura ${num}">
          <img src="${src}" alt="${alt}" loading="${idx === 0 ? "eager" : "lazy"}" decoding="async" />
          <span class="md-shot-hint">Tocar para ampliar</span>
        </button>
        <div class="md-card__rows">
          <div class="md-row">
            <span class="md-row__key">Qué ocurre</span>
            <p class="md-row__text">${escapeHtml(item.whatHappens || "")}</p>
          </div>
          <div class="md-row">
            <span class="md-row__key">Impacto comercial</span>
            <p class="md-row__text">${escapeHtml(item.impact || "")}</p>
          </div>
        </div>
      </article>`;
    })
    .join("\n");

  const bridgeHtml = bridge.name
    ? `
    <section class="md-bridge" aria-label="Caso de respaldo">
      <span class="md-bridge__eyebrow">Caso puente de respaldo</span>
      <a class="md-bridge__card" href="${escapeHtml(safeUrl(bridge.url || "/#casos-de-estudio"))}" target="_blank" rel="noopener noreferrer">
        <div>
          <span class="md-bridge__name">${escapeHtml(bridge.name)}</span>
          <span class="md-bridge__note">${escapeHtml(bridge.note || "Ver referencia de identidad y sistema visual.")}</span>
        </div>
        <span class="md-bridge__arrow" aria-hidden="true">↗</span>
      </a>
    </section>`
    : "";

  return htmlResponse(
    `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="robots" content="noindex, nofollow" />
  <title>Diagnóstico visual rápido — ${escapeHtml(brand)} | ISAAC FORJA</title>
  <meta name="theme-color" content="#101820" />
  ${renderGtmHeadSnippet()}
  <link rel="preconnect" href="https://api.fontshare.com" crossorigin />
  <link rel="preconnect" href="https://cdn.fontshare.com" crossorigin />
  <link href="https://api.fontshare.com/v2/css?f[]=clash-display@600,700&f[]=satoshi@400,500,700&display=swap" rel="stylesheet" />
  <link rel="icon" type="image/png" href="/assets/img/favicon.png" />
  <link rel="stylesheet" href="/css/diagnostico.css?v=4" />
</head>
<body class="diag-mini-body">
  <main id="diag-root" class="md-shell" data-ssr="true">
    <header class="md-header">
      <div class="md-header__top">
        <img class="md-logo" src="/assets/img/logo-horizontal-light.png" alt="ISAAC FORJA" width="112" height="24" />
        <span class="md-date">${escapeHtml(date)}</span>
      </div>
      <span class="md-eyebrow">Diagnóstico visual rápido</span>
      <h1 class="md-title">Diagnóstico visual rápido — ${escapeHtml(brand)}</h1>
      <p class="md-byline">Preparado por Isaac Santana · ISAAC FORJA</p>
      <p class="md-summary-line">${escapeHtml(summary)}</p>
    </header>

    <aside class="md-scope-note" aria-label="Alcance del mini-diagnóstico">
      <p><strong>Mini-diagnóstico inicial:</strong> Esta vista resume 3 puntos de fricción detectados en un recorrido rápido. Al avanzar a la fase de propuesta y cotización, cada punto se amplía a fondo con el plan de corrección, alcances y tiempos.</p>
    </aside>

    <section class="md-cards" aria-label="Puntos de fricción detectados">
      ${cardsHtml}
    </section>

    ${bridgeHtml}

    <section class="md-cta-block">
      <a class="md-cta-btn" href="${escapeHtml(waHref)}" target="_blank" rel="noopener noreferrer">Solicitar propuesta de corrección</a>
      <p class="md-footer-note">Documento privado no indexado · ISAAC FORJA</p>
    </section>
  </main>

  <div id="md-lightbox" class="md-lightbox" hidden role="dialog" aria-modal="true" aria-label="Captura ampliada">
    <div class="md-lightbox__backdrop js-md-close"></div>
    <div class="md-lightbox__dialog">
      <button type="button" class="md-lightbox__close js-md-close">Cerrar ×</button>
      <img id="md-lightbox-img" src="" alt="" />
    </div>
  </div>

  <script src="/js/diagnostico.js?v=3" defer></script>
</body>
</html>`,
    200,
    { "Cache-Control": "private, max-age=300" }
  );
}

export async function onRequestGet(context) {
  const { request, env, params } = context;
  const rawSlug = String(params.slug || "").trim().toLowerCase();

  // Ignorar rutas internas de assets/data para que Cloudflare las sirva directo
  if (rawSlug === "data" || rawSlug === "assets") {
    return env.ASSETS.fetch(request);
  }

  if (!SLUG_RE.test(rawSlug)) {
    return renderNotFound();
  }

  const assetUrl = new URL(`/diagnostico/data/${rawSlug}.json`, request.url);
  const res = await env.ASSETS.fetch(new Request(assetUrl.toString(), { method: "GET" }));
  if (!res.ok) {
    return renderNotFound();
  }

  let data;
  try {
    data = await res.json();
  } catch {
    return renderNotFound();
  }

  return renderMiniDiagnosisHtml(data);
}
