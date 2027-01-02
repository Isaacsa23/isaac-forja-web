/**
 * GET /c/:slug
 * Contrato formal de prestación de servicios prellenado desde la propuesta en KV.
 * Solo es accesible públicamente cuando proposal.contract.approved === true.
 * Siempre incluye <meta name="robots" content="noindex, nofollow">.
 */
import {
  WHATSAPP_NUMBER,
  escapeHtml,
  formatUsd,
  formatDateShort,
  numberToSpanishWords,
  htmlResponse,
  renderGtmHeadSnippet,
  renderFontHeadSnippet
} from "../_lib/html.js";
import { normalizeSlug, isValidSlug } from "../_lib/validation.js";

const KV_PREFIX = "proposal:";
const ISSUER_EMAIL = "isaacsantanaparra23@gmail.com";

function renderNoticePage({ title, label, heading, message, status, slug }) {
  const waText = encodeURIComponent(
    `Hola Isaac, consulto por el estado de habilitación de mi contrato (ref: ${slug || "propuesta"}).`
  );
  return htmlResponse(
    `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="robots" content="noindex, nofollow" />
  <title>${escapeHtml(title)} | ISAAC FORJA</title>
  <meta name="theme-color" content="#101820" />
  ${renderGtmHeadSnippet()}
  ${renderFontHeadSnippet()}
  <link rel="icon" type="image/png" href="/assets/img/favicon.png" />
  <link rel="stylesheet" href="/css/tokens.css?v=3" />
  <link rel="stylesheet" href="/css/base.css?v=4" />
  <link rel="stylesheet" href="/css/proposals.css?v=6" />
</head>
<body class="proposal-body">
  <main class="notfound-shell">
    <div class="notfound-card">
      <a href="/" aria-label="ISAAC FORJA — Inicio">
        <img src="/assets/img/logo-horizontal-dark.png" alt="ISAAC FORJA" class="auth-logo" width="166" height="36" />
      </a>
      <span class="tech-label">${escapeHtml(label)}</span>
      <h1>${escapeHtml(heading)}</h1>
      <p>${message}</p>
      <div class="notfound-actions">
        <a
          class="btn btn--primary"
          href="https://wa.me/${WHATSAPP_NUMBER}?text=${waText}"
          target="_blank"
          rel="noopener noreferrer"
        >
          Contactar por WhatsApp →
        </a>
        <a class="btn btn--outline" href="/">Ir al sitio principal</a>
      </div>
    </div>
  </main>
</body>
</html>`,
    status,
    { "Cache-Control": "no-store" }
  );
}

function fieldOrLine(value, fallback = "___________________________") {
  const clean = typeof value === "string" ? value.trim() : "";
  return clean ? `<strong>${escapeHtml(clean)}</strong>` : `<span class="contract-blank">${fallback}</span>`;
}

function renderContractPage(proposal) {
  const { slug, client, quote } = proposal;
  const contract = proposal.contract && typeof proposal.contract === "object" ? proposal.contract : {};
  const tiers = Array.isArray(quote?.tiers) ? quote.tiers : [];
  const tierIdx =
    Number.isInteger(contract.selectedTierIndex) && contract.selectedTierIndex >= 0 && contract.selectedTierIndex < tiers.length
      ? contract.selectedTierIndex
      : 0;
  const selectedTier = tiers[tierIdx] || { name: "Servicio acordado", priceUsd: 0 };
  const amountUsd = Number(selectedTier.priceUsd) || 0;
  const amountWords = numberToSpanishWords(amountUsd);

  const proposalDateShort = formatDateShort(client.date);
  const contractDateIso = contract.contractDate && /^\d{4}-\d{2}-\d{2}$/.test(contract.contractDate)
    ? contract.contractDate
    : client.date;
  const contractDateShort = formatDateShort(contractDateIso);

  const isPlan5050 = quote.paymentPlan === "50/50";
  const isPlan502525 = quote.paymentPlan === "50/25/25";
  const isIntl = contract.jurisdiction === "INTL";

  const clientDisplayName =
    client.company && client.name && client.company.toLowerCase() !== client.name.toLowerCase()
      ? `${client.name} / ${client.company}`
      : client.name || client.company;

  const closingBlockHtml = isIntl
    ? `<div class="contract-closing-box">
        <h3>Cláusula de cierre — Clientes Internacionales</h3>
        <p>
          Todos los montos se expresan y liquidan en dólares estadounidenses (USD) a través del método acordado
          (${fieldOrLine(contract.paymentMethod, "Zelle / transferencia / plataforma internacional")}).
          Para clientes en Estados Unidos, EL PRESTADOR suministrará el formulario fiscal W-8BEN en caso de ser requerido,
          certificando que el servicio es prestado íntegramente desde fuera de EE. UU.
          El presente documento se formaliza mediante firma digital o aceptación expresa por correo electrónico/mensajería oficial y emite soporte administrativo tipo Invoice.
        </p>
      </div>`
    : `<div class="contract-closing-box">
        <h3>Cláusula de cierre — Clientes en Venezuela</h3>
        <p>
          Para pagos en Bolívares, el monto de referencia se calcula a la tasa oficial publicada por el Banco Central de Venezuela (BCV) vigente al momento efectivo de cada abono.
          ${contract.paymentMethod ? `Método de pago acordado: <strong>${escapeHtml(contract.paymentMethod)}</strong>. ` : ""}
          El comprobante emitido por EL PRESTADOR constituye soporte administrativo de pago y entrega (el estatus fiscal se regirá por la normativa vigente aplicable a Personas Naturales ante el SENIAT).
        </p>
      </div>`;

  const safeSlug = escapeHtml(slug);
  const safeClientDisplay = escapeHtml(clientDisplayName);
  const safeTierName = escapeHtml(selectedTier.name || "Servicio acordado");

  return htmlResponse(
    `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="robots" content="noindex, nofollow" />
  <title>Contrato — ${escapeHtml(client.company || slug)} | ISAAC FORJA</title>
  <meta name="theme-color" content="#EDE8DC" />
  ${renderGtmHeadSnippet()}
  ${renderFontHeadSnippet()}
  <link rel="icon" type="image/png" href="/assets/img/favicon.png" />
  <link rel="stylesheet" href="/css/tokens.css?v=3" />
  <link rel="stylesheet" href="/css/base.css?v=4" />
  <link rel="stylesheet" href="/css/proposals.css?v=6" />
</head>
<body class="contract-body">
  <!-- Barra superior solo web (oculta en PDF) -->
  <header class="contract-topbar no-print" role="banner">
    <div class="container contract-topbar__inner">
      <div class="contract-topbar__brand">
        <img src="/assets/img/logo-horizontal-dark.png" alt="ISAAC FORJA" width="142" height="30" />
        <span class="contract-ref-pill">CONTRATO · REF ${safeSlug.toUpperCase()}</span>
      </div>
      <div class="contract-topbar__actions">
        <a class="btn btn--outline btn--compact" href="/p/${safeSlug}">Ver propuesta</a>
        <button id="btn-print-contract" type="button" class="btn btn--primary btn--compact">
          Descargar Contrato (PDF)
        </button>
      </div>
    </div>
  </header>

  <main class="contract-main">
    <article class="contract-sheet">
      <header class="contract-header">
        <div class="contract-header__left">
          <img src="/assets/img/logo-horizontal-light.png" alt="ISAAC FORJA" class="contract-logo" width="156" height="34" />
          <p class="contract-header__sub">San Diego, Valencia, Edo. Carabobo, Venezuela · +58 412-6479197 · ${ISSUER_EMAIL}</p>
        </div>
        <div class="contract-header__right">
          <span class="contract-doc-label">DOCUMENTO FORMAL</span>
          <p><strong>Ref. Propuesta:</strong> ${safeSlug}</p>
          <p><strong>Fecha:</strong> ${escapeHtml(contractDateShort)}</p>
        </div>
      </header>

      <h1 class="contract-title">Contrato de Prestación de Servicios de Diseño, Branding y Estrategia Digital</h1>

      <section class="contract-section contract-parties">
        <p class="contract-intro">Entre:</p>
        <ol class="contract-parties-list">
          <li>
            <strong>EL PRESTADOR:</strong> Isaac Santana Parra, titular de la cédula de identidad N.º <strong>V-18.178.885</strong> y RIF <strong>V-18178885-9</strong> (Persona Natural), actuando bajo la marca comercial <strong>ISAAC FORJA</strong>, domiciliado en San Diego, Valencia, Estado Carabobo, Venezuela, teléfono <strong>+58 412-6479197</strong>, correo <strong>${ISSUER_EMAIL}</strong>, en lo adelante denominado <strong>"EL PRESTADOR"</strong>.
          </li>
          <li>
            <strong>EL CLIENTE:</strong> ${fieldOrLine(clientDisplayName)}, identificado con ${fieldOrLine(contract.clientDocument, "C.I. / RIF / ID fiscal")}, domiciliado en ${fieldOrLine(contract.clientLocation, "Ciudad, País")}, teléfono ${fieldOrLine(contract.clientPhone, "Teléfono")}, correo ${fieldOrLine(contract.clientEmail, "Correo electrónico")}, en lo adelante denominado <strong>"EL CLIENTE"</strong>.
          </li>
        </ol>
        <p class="contract-intro">Ambas partes acuerdan celebrar el presente Contrato de Prestación de Servicios bajo las siguientes cláusulas:</p>
      </section>

      <section class="contract-clause">
        <h2>PRIMERA — OBJETO Y ALCANCE</h2>
        <p>
          EL PRESTADOR ejecutará los servicios correspondientes al nivel <strong>${safeTierName}</strong>, descritos en la Cotización / Propuesta N.º <strong>${safeSlug}</strong>, de fecha <strong>${escapeHtml(proposalDateShort)}</strong>, la cual forma parte integrante de este contrato.
        </p>
        <p>
          Cualquier pieza, ajuste, página, sección, módulo o entregable que no esté expresamente listado en dicha propuesta será considerado trabajo adicional y se cotizará por separado previa aprobación escrita de EL CLIENTE.
        </p>
      </section>

      <section class="contract-clause">
        <h2>SEGUNDA — HONORARIOS, MONEDA Y ESQUEMA DE PAGO</h2>
        <p>
          El valor total del proyecto es de <strong>USD ${escapeHtml(formatUsd(amountUsd))}</strong>
          (${escapeHtml(amountWords)} dólares estadounidenses), pagadero bajo el esquema acordado:
        </p>
        <ul class="contract-check-list">
          <li class="${isPlan5050 ? "is-checked" : ""}">
            <span class="check-box" aria-hidden="true">${isPlan5050 ? "☑" : "☐"}</span>
            <span>50% de anticipo al momento de firmar este contrato y 50% contra aprobación final, previo a la entrega de archivos finales / publicación.</span>
          </li>
          <li class="${isPlan502525 ? "is-checked" : ""}">
            <span class="check-box" aria-hidden="true">${isPlan502525 ? "☑" : "☐"}</span>
            <span>50% de anticipo al firmar, 25% al entregar la primera etapa/propuesta intermedia y 25% previo a la entrega final.</span>
          </li>
        </ul>
        <p>
          El anticipo inicial reserva la agenda de trabajo de EL PRESTADOR y cubre la fase de diagnóstico, investigación y planificación estratégica; por lo tanto, no es reembolsable una vez iniciado el proyecto.
        </p>
      </section>

      <section class="contract-clause">
        <h2>TERCERA — PLAZOS Y ENTREGA DE MATERIALES</h2>
        <p>
          El plazo estimado de ejecución es de <strong>${escapeHtml(quote.deliveryEstimate || "")}</strong> contados a partir de la fecha en que se cumplan AMBAS condiciones: (a) verificación del pago del anticipo, y (b) entrega completa del brief y materiales requeridos por parte de EL CLIENTE.
        </p>
        <p>
          Los retrasos en la entrega de información, videos, accesos o aprobaciones por parte de EL CLIENTE desplazarán automáticamente la fecha de entrega final.
        </p>
      </section>

      <section class="contract-clause">
        <h2>CUARTA — REVISIONES Y APROBACIONES</h2>
        <p>
          El servicio incluye hasta dos (2) rondas de revisiones menores por etapa o entregable (ajustes de color, tipografía, jerarquía, textos o detalles de composición dentro de la línea aprobada).
        </p>
        <p>
          No se consideran revisiones menores los cambios de concepto, reestructuraciones totales o nuevas propuestas fuera del brief inicial. Las rondas adicionales o cambios de rumbo se cotizarán según la tarifa vigente.
        </p>
      </section>

      <section class="contract-clause">
        <h2>QUINTA — REGLAS ESPECÍFICAS SEGÚN EL SERVICIO CONTRATADO</h2>
        <p class="contract-clause-note">(Aplican únicamente las que correspondan al alcance de la propuesta aprobada)</p>
        <ul class="contract-bullet-list">
          <li><strong>Identidad Visual:</strong> incluye la(s) aplicación(es) expresamente listada(s) en la cotización. Aplicaciones adicionales se cotizan aparte.</li>
          <li><strong>Redes Sociales (Carruseles y Reels):</strong> tanto carruseles como Reels forman parte del total de piezas del plan mensual. Los carruseles tienen un tope de 5 a 6 láminas (portada, desarrollo y cierre). Los Reels incluidos corresponden exclusivamente a edición básica (videos verticales de hasta 45–60 segundos con cortes, subtítulos limpios, música de fondo y portada). EL CLIENTE suministra las tomas en buena calidad; no incluye grabación presencial, guion actoral complejo ni motion graphics avanzados.</li>
          <li><strong>Meta Ads:</strong> EL PRESTADOR realizará la configuración, segmentación y activación hasta el límite de campañas indicado en el plan. El presupuesto publicitario no está incluido y será aprobado y pagado directamente por EL CLIENTE en su cuenta de Meta.</li>
          <li><strong>Activos Web y Dominio:</strong> el costo anual del dominio (.com o similar) corre por cuenta de EL CLIENTE. La configuración técnica y vinculación DNS están incluidas en el proyecto.</li>
        </ul>
      </section>

      <section class="contract-clause">
        <h2>SEXTA — OBLIGACIÓN DE MEDIOS Y NO DE RESULTADOS</h2>
        <p>
          EL PRESTADOR se compromete a ejecutar el servicio con criterio técnico, profesionalismo y buenas prácticas de diseño y estrategia digital. Sin embargo, los resultados comerciales finales (ventas, mensajes, cierres o retorno exacto de inversión) dependen de variables ajenas a EL PRESTADOR —como precio del producto, inventario, atención al cliente, reputación previa y presupuesto de pauta—, por lo que este contrato establece una obligación de medios y no una garantía de ventas específicas.
        </p>
      </section>

      <section class="contract-clause">
        <h2>SÉPTIMA — PROPIEDAD INTELECTUAL Y ARCHIVOS EDITABLES</h2>
        <p>
          Los derechos de uso comercial y los archivos finales/editables (vectores .EPS, fuentes/enlaces, código fuente o accesos administrativos) se transfieren a EL CLIENTE únicamente cuando haya sido pagado el 100% del monto acordado.
        </p>
        <p>
          Las propuestas conceptuales no seleccionadas, bocetos descartados y recursos internos de trabajo continúan siendo propiedad de EL PRESTADOR.
        </p>
        <p>
          Si EL CLIENTE no contrata el servicio opcional de Respaldo Anual de Archivos ($30 USD/año), EL PRESTADOR mantendrá una copia de cortesía durante treinta (30) días calendario posteriores a la entrega final; vencido ese plazo, el resguardo es responsabilidad exclusiva de EL CLIENTE.
        </p>
      </section>

      <section class="contract-clause">
        <h2>OCTAVA — PAUSA Y ABANDONO DEL PROYECTO</h2>
        <p>
          Si EL CLIENTE no envía los materiales requeridos, feedback o aprobaciones durante quince (15) días continuos sin previo aviso, el proyecto pasará a estado de "Pausa". Para reactivarlo se reprogramará según disponibilidad de agenda. Transcurridos cuarenta y cinco (45) días continuos de inactividad, el proyecto se considerará cerrado sin obligación de reembolso del anticipo, y su reanudación requerirá una nueva cotización.
        </p>
      </section>

      <section class="contract-clause">
        <h2>NOVENA — DERECHO DE PORTAFOLIO Y CONFIDENCIALIDAD</h2>
        <p>
          Ambas partes se comprometen a mantener confidencialidad sobre datos sensibles, accesos y estrategias internas. Salvo pacto expreso de confidencialidad en contrario, EL CLIENTE autoriza a EL PRESTADOR a exhibir el resultado final del proyecto en su portafolio web (<strong>isaacforja.pages.dev</strong>), redes sociales y presentaciones comerciales una vez que el proyecto sea publicado o entregado.
        </p>
      </section>

      <section class="contract-clause">
        <h2>DÉCIMA — RESOLUCIÓN Y CONTROVERSIAS</h2>
        <p>
          Cualquier desacuerdo relacionado con la interpretación o ejecución de este contrato se intentará resolver en primera instancia de mutuo acuerdo por escrito en un plazo de diez (10) días hábiles.
        </p>
      </section>

      ${closingBlockHtml}

      <section class="contract-signatures">
        <p class="contract-signatures__lead">
          En señal de conformidad, ambas partes aceptan los términos en la fecha indicada.
        </p>

        <div class="signature-grid">
          <div class="signature-box">
            <div class="signature-line"></div>
            <p class="signature-role">Firma / Aceptación EL PRESTADOR</p>
            <p><strong>Isaac Santana Parra — ISAAC FORJA</strong></p>
            <p>C.I. V-18.178.885 · RIF V-18178885-9</p>
            <p>Fecha: ${escapeHtml(contractDateShort)}</p>
          </div>
          <div class="signature-box">
            <div class="signature-line"></div>
            <p class="signature-role">Firma / Aceptación EL CLIENTE</p>
            <p><strong>${safeClientDisplay}</strong></p>
            <p>Documento / ID: ${fieldOrLine(contract.clientDocument, "____________________")}</p>
            <p>Fecha: ${escapeHtml(contractDateShort)}</p>
          </div>
        </div>
      </section>
    </article>
  </main>

  <script>
    (function () {
      var btn = document.getElementById("btn-print-contract");
      if (btn) {
        btn.addEventListener("click", function () {
          window.print();
        });
      }
    })();
  </script>
</body>
</html>`,
    200,
    { "Cache-Control": "private, max-age=0, must-revalidate" }
  );
}

export async function onRequestGet(context) {
  const { env, params } = context;

  if (!env || !env.PROPOSALS_KV) {
    return renderNoticePage({
      title: "Servicio no disponible",
      label: "SERVICIO NO CONFIGURADO",
      heading: "Almacenamiento de propuestas pendiente",
      message: "El binding KV <code>PROPOSALS_KV</code> aún no está conectado en Cloudflare Pages.",
      status: 503,
      slug: ""
    });
  }

  const rawSlug = String(params.slug || "");
  const slug = normalizeSlug(rawSlug);
  if (!isValidSlug(slug)) {
    return renderNoticePage({
      title: "Contrato no encontrado",
      label: "ERROR 404 · ENLACE NO DISPONIBLE",
      heading: "No encontramos este contrato",
      message: `El enlace <code>/c/${escapeHtml(rawSlug || "contrato")}</code> no existe o no es válido.`,
      status: 404,
      slug: rawSlug
    });
  }

  const proposal = await env.PROPOSALS_KV.get(`${KV_PREFIX}${slug}`, "json");
  if (!proposal) {
    return renderNoticePage({
      title: "Contrato no encontrado",
      label: "ERROR 404 · ENLACE NO DISPONIBLE",
      heading: "No encontramos este contrato",
      message: `No existe una propuesta registrada bajo la referencia <code>${escapeHtml(slug)}</code>.`,
      status: 404,
      slug
    });
  }

  if (!proposal.contract || proposal.contract.approved !== true) {
    return renderNoticePage({
      title: "Contrato aún no habilitado",
      label: "DOCUMENTO PENDIENTE DE APROBACIÓN",
      heading: "Este contrato aún no está habilitado",
      message: `La propuesta <code>${escapeHtml(slug)}</code> todavía no ha sido marcada como aprobada para emitir el contrato formal. Si ya aprobaste tu cotización, escríbenos por WhatsApp para activarlo.`,
      status: 403,
      slug
    });
  }

  return renderContractPage(proposal);
}
