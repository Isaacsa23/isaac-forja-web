/**
 * GET /admin
 * Zona privada protegida estrictamente en el servidor contra env.ADMIN_SECRET.
 * Sin cookie/cabecera válida solo devuelve la pantalla de acceso (cero datos ni UI privada).
 */
import { checkAdminAuth } from "../_lib/auth.js";
import {
  htmlResponse,
  renderFontHeadSnippet
} from "../_lib/html.js";

function renderConfigErrorPage() {
  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="robots" content="noindex, nofollow" />
  <title>ISAAC FORJA | Configuración requerida</title>
  ${renderFontHeadSnippet()}
  <link rel="icon" type="image/png" href="/assets/img/favicon.png" />
  <link rel="stylesheet" href="/css/tokens.css?v=3" />
  <link rel="stylesheet" href="/css/base.css?v=4" />
  <link rel="stylesheet" href="/css/proposals.css?v=6" />
</head>
<body class="admin-body">
  <main class="auth-gate">
    <div class="auth-card">
      <img src="/assets/img/logo-horizontal-dark.png" alt="ISAAC FORJA" class="auth-logo" width="160" height="34" />
      <span class="tech-label">CONFIGURACIÓN DE SERVIDOR</span>
      <h1>Variable <code>ADMIN_SECRET</code> pendiente</h1>
      <p>
        Por seguridad, el panel <strong>/admin</strong> permanece bloqueado hasta que configures
        la variable de entorno secreta <code>ADMIN_SECRET</code> y el binding KV
        <code>PROPOSALS_KV</code> en Cloudflare Pages.
      </p>
      <a class="btn btn--outline" href="/">Volver al sitio principal</a>
    </div>
  </main>
</body>
</html>`;
}

function renderLoginPage() {
  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="robots" content="noindex, nofollow" />
  <title>ISAAC FORJA | Acceso Privado</title>
  <meta name="theme-color" content="#101820" />
  ${renderFontHeadSnippet()}
  <link rel="icon" type="image/png" href="/assets/img/favicon.png" />
  <link rel="stylesheet" href="/css/tokens.css?v=3" />
  <link rel="stylesheet" href="/css/base.css?v=4" />
  <link rel="stylesheet" href="/css/proposals.css?v=6" />
</head>
<body class="admin-body">
  <main class="auth-gate">
    <div class="auth-card">
      <img src="/assets/img/logo-horizontal-dark.png" alt="ISAAC FORJA" class="auth-logo" width="160" height="34" />
      <span class="tech-label">ZONA PRIVADA · SERVIDOR</span>
      <h1>Gestión de Propuestas</h1>
      <p>Ingresa la clave administrativa validada por el servidor para acceder al panel de cotizaciones.</p>

      <form id="admin-login-form" class="auth-form" autocomplete="off">
        <label class="field-label" for="admin-secret-input">Clave de acceso</label>
        <input
          id="admin-secret-input"
          name="secret"
          type="password"
          class="field-input"
          placeholder="••••••••••••"
          required
          autocomplete="current-password"
        />
        <div id="auth-error" class="form-alert form-alert--error" hidden role="alert"></div>
        <button id="auth-submit-btn" type="submit" class="btn btn--primary btn--full">
          Ingresar al panel →
        </button>
      </form>
    </div>
  </main>

  <script>
    (function () {
      var form = document.getElementById("admin-login-form");
      var input = document.getElementById("admin-secret-input");
      var errorBox = document.getElementById("auth-error");
      var btn = document.getElementById("auth-submit-btn");

      form.addEventListener("submit", async function (e) {
        e.preventDefault();
        errorBox.hidden = true;
        errorBox.textContent = "";
        btn.disabled = true;
        btn.textContent = "Verificando...";

        try {
          var res = await fetch("/api/auth/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ secret: input.value })
          });
          var data = await res.json().catch(function () { return {}; });
          if (!res.ok || !data.ok) {
            errorBox.textContent = data.error || "No se pudo iniciar sesión.";
            errorBox.hidden = false;
            input.focus();
            input.select();
            return;
          }
          window.location.reload();
        } catch (err) {
          errorBox.textContent = "Error de conexión con el servidor.";
          errorBox.hidden = false;
        } finally {
          btn.disabled = false;
          btn.textContent = "Ingresar al panel →";
        }
      });
    })();
  </script>
</body>
</html>`;
}

function renderAdminDashboard(hasKvBinding) {
  const kvWarning = hasKvBinding
    ? ""
    : `<div class="admin-banner admin-banner--warning" role="alert">
        <strong>Atención:</strong> El binding KV <code>PROPOSALS_KV</code> no está conectado en este entorno.
        Configúralo en Cloudflare Pages antes de guardar propuestas.
      </div>`;

  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="robots" content="noindex, nofollow" />
  <title>ISAAC FORJA | Panel de Propuestas y Cotizaciones</title>
  <meta name="theme-color" content="#101820" />
  ${renderFontHeadSnippet()}
  <link rel="icon" type="image/png" href="/assets/img/favicon.png" />
  <link rel="stylesheet" href="/css/tokens.css?v=3" />
  <link rel="stylesheet" href="/css/base.css?v=4" />
  <link rel="stylesheet" href="/css/proposals.css?v=6" />
</head>
<body class="admin-body">
  <header class="admin-header">
    <div class="container admin-header__inner">
      <div class="admin-header__brand">
        <a href="/" aria-label="Ir al sitio principal de ISAAC FORJA">
          <img src="/assets/img/logo-horizontal-dark.png" alt="ISAAC FORJA" width="150" height="32" />
        </a>
        <span class="admin-badge">ADMIN · PROPUESTAS</span>
      </div>
      <div class="admin-header__actions">
        <button id="btn-new-proposal" type="button" class="btn btn--outline btn--compact">+ Nueva propuesta</button>
        <button id="btn-logout" type="button" class="btn btn--outline btn--compact">Cerrar sesión</button>
      </div>
    </div>
  </header>

  <main class="container admin-main">
    ${kvWarning}

    <div class="admin-grid">
      <!-- Columna lateral: listado de propuestas -->
      <aside class="admin-sidebar" aria-label="Propuestas guardadas">
        <div class="admin-panel-head">
          <div>
            <span class="tech-label">REGISTRO</span>
            <h2>Propuestas guardadas</h2>
          </div>
          <button id="btn-refresh-list" type="button" class="icon-btn" title="Actualizar lista" aria-label="Actualizar lista">↻</button>
        </div>

        <div id="proposals-list" class="proposals-list">
          <p class="muted-note">Cargando propuestas...</p>
        </div>
      </aside>

      <!-- Columna principal: editor -->
      <section class="admin-editor" aria-label="Formulario de propuesta">
        <div class="admin-panel-head">
          <div>
            <span id="editor-mode-label" class="tech-label">NUEVA PROPUESTA</span>
            <h1 id="editor-heading" class="admin-editor__title">Crear Propuesta Comercial</h1>
          </div>
          <div id="editor-quick-links" class="editor-quick-links" hidden>
            <a id="editor-open-link" class="btn btn--outline btn--compact" href="#" target="_blank" rel="noopener noreferrer">Ver /p/slug ↗</a>
            <a id="editor-open-contract-link" class="btn btn--outline btn--compact" href="#" target="_blank" rel="noopener noreferrer" hidden>Ver /c/slug ↗</a>
            <button id="editor-copy-wa-btn" type="button" class="btn btn--outline btn--compact">Copiar para WhatsApp</button>
            <button id="editor-copy-contract-btn" type="button" class="btn btn--outline btn--compact" hidden>Copiar contrato WA</button>
          </div>
        </div>

        <div id="admin-status" class="form-alert" hidden role="status"></div>

        <form id="proposal-form" class="proposal-form" novalidate>
          <!-- Bloque 1: Datos generales y cliente -->
          <fieldset class="form-card">
            <legend>1. Identificación y Cliente</legend>
            <div class="form-row form-row--3">
              <div class="field-group">
                <label class="field-label" for="slug">Slug / código único *</label>
                <input id="slug" name="slug" type="text" class="field-input" placeholder="grupo-shekina o gs-2026" required />
                <span class="field-hint">URL pública: <strong id="slug-preview">/p/tu-slug</strong></span>
              </div>
              <div class="field-group">
                <label class="field-label" for="client-name">Nombre del cliente *</label>
                <input id="client-name" name="clientName" type="text" class="field-input" placeholder="Ej. Carlos Pérez" required />
              </div>
              <div class="field-group">
                <label class="field-label" for="market-select">Mercado / Lista de precios *</label>
                <select id="market-select" name="market" class="field-input">
                  <option value="VE">Nacional (Venezuela)</option>
                  <option value="INTL">Internacional (USD)</option>
                </select>
              </div>
            </div>

            <div class="form-row form-row--3">
              <div class="field-group">
                <label class="field-label" for="client-company">Marca / Empresa *</label>
                <input id="client-company" name="company" type="text" class="field-input" placeholder="Ej. Grupo Shekina" required />
              </div>
              <div class="field-group">
                <label class="field-label" for="proposal-date">Fecha *</label>
                <input id="proposal-date" name="date" type="date" class="field-input" required />
              </div>
              <div class="field-group">
                <label class="field-label" for="validity-days">Validez (días) *</label>
                <input id="validity-days" name="validityDays" type="number" min="1" max="180" value="5" class="field-input" required />
              </div>
            </div>
          </fieldset>

          <!-- Bloque 2: Diagnóstico de Puntos de Fuga -->
          <fieldset class="form-card">
            <legend>2. Diagnóstico de Puntos de Fuga (Etapa 1 — No se imprime)</legend>

            <div class="form-row form-row--2">
              <div class="field-group">
                <label class="field-label" for="diag-title">Título del diagnóstico *</label>
                <input id="diag-title" name="diagTitle" type="text" class="field-input" placeholder="Ej. Diagnóstico Visual y Comercial — Grupo Shekina" required />
              </div>
              <div class="field-group">
                <label class="field-label" for="diag-maturity">Nivel de madurez visual/comercial (opcional)</label>
                <select id="diag-maturity" name="maturityLevel" class="field-input">
                  <option value="">Sin especificar</option>
                  <option value="Crítico">Crítico</option>
                  <option value="Básico">Básico</option>
                  <option value="Intermedio">Intermedio</option>
                </select>
              </div>
            </div>

            <div class="field-group">
              <label class="field-label" for="diag-summary">Resumen ejecutivo *</label>
              <textarea id="diag-summary" name="executiveSummary" rows="3" class="field-textarea" placeholder="Síntesis directa de la situación actual de la marca y el objetivo de la intervención." required></textarea>
            </div>

            <div class="tier-controls">
              <p class="field-hint">Mínimo 3 hallazgos (hasta 10). Puedes añadir los puntos de fuga que necesites.</p>
              <button id="btn-add-finding" type="button" class="btn btn--outline btn--compact">+ Añadir hallazgo</button>
            </div>

            <datalist id="finding-categories-list">
              <option value="Identidad"></option>
              <option value="Redes"></option>
              <option value="Conversión"></option>
              <option value="Web"></option>
              <option value="Estrategia"></option>
              <option value="Empaque"></option>
            </datalist>

            <div id="findings-container" class="findings-editor-list"></div>

            <div class="field-group">
              <label class="field-label" for="diag-conclusion">Conclusión estratégica / hoja de ruta breve (opcional)</label>
              <textarea id="diag-conclusion" name="conclusion" rows="3" class="field-textarea" placeholder="Cierre analítico y próximos pasos recomendados antes de pasar a la inversión."></textarea>
            </div>
          </fieldset>

          <!-- Bloque 3: Cotización Formal -->
          <fieldset class="form-card">
            <legend>3. Cotización Formal (Sección 2 — Exportable a PDF)</legend>

            <div class="tier-controls">
              <p class="field-hint">Puedes definir de 1 a 4 niveles de inversión (arranca con 3 por defecto).</p>
              <button id="btn-add-tier" type="button" class="btn btn--outline btn--compact">+ Agregar nivel</button>
            </div>

            <div id="tiers-container" class="tiers-editor"></div>

            <div class="form-row form-row--3">
              <div class="field-group">
                <label class="field-label" for="payment-plan">Esquema de pago *</label>
                <select id="payment-plan" name="paymentPlan" class="field-input" required>
                  <option value="50/50">50/50 (50% inicio · 50% entrega)</option>
                  <option value="50/25/25">50/25/25 (50% inicio · 25% aprobación · 25% entrega)</option>
                </select>
              </div>
              <div class="field-group" id="bcv-rate-group">
                <label class="field-label" for="bcv-rate">Tasa BCV de referencia (opcional)</label>
                <input id="bcv-rate" name="bcvRate" type="number" step="0.01" min="0.01" class="field-input" placeholder="Opcional (nota dinámica)" />
                <span class="field-hint">En Nacional se muestra automáticamente la referencia dinámica BCV.</span>
              </div>
              <div class="field-group">
                <label class="field-label" for="delivery-estimate">Plazo estimado de entrega *</label>
                <input id="delivery-estimate" name="deliveryEstimate" type="text" class="field-input" placeholder="Ej. 3 a 4 semanas hábiles" required />
              </div>
            </div>

            <div class="field-group">
              <div class="clauses-panel">
                <div class="clauses-panel__head">
                  <span class="field-label">Opcionales / Add-ons y cláusulas rápidas</span>
                  <span class="field-hint">Marca o desmarca para insertar/retirar cada línea sin borrar tu texto personalizado.</span>
                </div>
                <div id="clauses-checkboxes" class="clauses-grid"></div>
              </div>

              <label class="field-label" for="quote-conditions">Condiciones comerciales</label>
              <textarea id="quote-conditions" name="conditions" rows="5" class="field-textarea" placeholder="Ej. Los montos expresados en bolívares son referenciales según tasa oficial BCV del día de pago. No incluye impresión ni costos de terceros."></textarea>
            </div>
          </fieldset>

          <!-- Bloque 4: Aprobación y Contrato Formal (/c/:slug) -->
          <fieldset class="form-card form-card--contract">
            <legend>4. Aprobación y Contrato Formal (/c/:slug)</legend>

            <div class="approval-toggle-card">
              <label class="approval-switch" for="contract-approved">
                <input id="contract-approved" name="contractApproved" type="checkbox" />
                <span class="approval-switch__track" aria-hidden="true"></span>
                <span class="approval-switch__label">
                  <strong>Cliente aprobó presupuesto</strong>
                  <span>Al activar y guardar, se habilita la vista pública y descarga PDF en <strong id="contract-slug-preview">/c/tu-slug</strong>.</span>
                </span>
              </label>
            </div>

            <div class="form-row form-row--2">
              <div class="field-group">
                <label class="field-label" for="contract-tier-index">Nivel de inversión aprobado</label>
                <select id="contract-tier-index" name="selectedTierIndex" class="field-input"></select>
              </div>
              <div class="field-group">
                <label class="field-label" for="contract-jurisdiction">Bloque de cierre del contrato</label>
                <select id="contract-jurisdiction" name="jurisdiction" class="field-input">
                  <option value="VE">Bloque A — Clientes en Venezuela (BCV / SENIAT)</option>
                  <option value="INTL">Bloque B — Clientes Internacionales (USD / W-8BEN / Invoice)</option>
                </select>
              </div>
            </div>

            <div class="form-row form-row--3">
              <div class="field-group">
                <label class="field-label" for="contract-doc">C.I. / RIF / ID fiscal o pasaporte (opcional)</label>
                <input id="contract-doc" name="clientDocument" type="text" class="field-input" placeholder="Ej. J-12345678-9 o V-12.345.678" />
              </div>
              <div class="field-group">
                <label class="field-label" for="contract-location">Ciudad, País (opcional)</label>
                <input id="contract-location" name="clientLocation" type="text" class="field-input" placeholder="Ej. Valencia, Venezuela" />
              </div>
              <div class="field-group">
                <label class="field-label" for="contract-date">Fecha del contrato (opcional)</label>
                <input id="contract-date" name="contractDate" type="date" class="field-input" />
              </div>
            </div>

            <div class="form-row form-row--3">
              <div class="field-group">
                <label class="field-label" for="contract-email">Correo del cliente (opcional)</label>
                <input id="contract-email" name="clientEmail" type="email" class="field-input" placeholder="cliente@empresa.com" />
              </div>
              <div class="field-group">
                <label class="field-label" for="contract-phone">Teléfono del cliente (opcional)</label>
                <input id="contract-phone" name="clientPhone" type="text" class="field-input" placeholder="Ej. +58 412-0000000" />
              </div>
              <div class="field-group">
                <label class="field-label" for="contract-payment-method">Método de pago (opcional)</label>
                <input id="contract-payment-method" name="paymentMethod" type="text" class="field-input" placeholder="Ej. Zelle / Pago Móvil / Transferencia" />
              </div>
            </div>
          </fieldset>

          <div class="form-actions">
            <button id="btn-save-proposal" type="submit" class="btn btn--primary">
              Guardar Propuesta
            </button>
            <button id="btn-reset-form" type="button" class="btn btn--outline">
              Limpiar formulario
            </button>
          </div>
        </form>
      </section>
    </div>
  </main>

  <script src="/js/admin.js?v=7" defer></script>
</body>
</html>`;
}

export async function onRequestGet(context) {
  const { request, env } = context;
  const auth = await checkAdminAuth(request, env);

  if (!auth.ok && auth.reason === "missing_env") {
    return htmlResponse(renderConfigErrorPage(), 503, {
      "Cache-Control": "no-store, no-cache, must-revalidate, private"
    });
  }

  if (!auth.ok) {
    return htmlResponse(renderLoginPage(), 401, {
      "Cache-Control": "no-store, no-cache, must-revalidate, private"
    });
  }

  const hasKvBinding = Boolean(env && env.PROPOSALS_KV);
  return htmlResponse(renderAdminDashboard(hasKvBinding), 200, {
    "Cache-Control": "no-store, no-cache, must-revalidate, private"
  });
}
