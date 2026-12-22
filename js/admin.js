/**
 * ISAAC FORJA — Lógica cliente del panel privado /admin (sin claves ni secretos).
 * Toda validación y autorización ocurre en el servidor (Cloudflare Pages Functions).
 */
(function () {
  "use strict";

  var editingSlug = null;
  var maxTiers = 4;
  var minFindings = 3;
  var maxFindings = 10;

  var SERVICE_GROUPS = [
    { id: "marca", label: "Marca", singleSelect: false },
    { id: "redes", label: "Sistema Visual para Redes (máx. 1)", singleSelect: true },
    { id: "web", label: "Activos Web (máx. 1)", singleSelect: true }
  ];

  var SERVICE_TEMPLATES = [
    {
      id: "logo",
      group: "marca",
      baseLabel: "Diseño de Logotipo",
      priceVe: 120,
      priceIntl: 250,
      isMonthly: false,
      delivery: "2–3 días hábiles",
      deliveryCombo: "2–3 días hábiles (Logotipo)",
      name: "Diseño de Logotipo",
      description: "Desarrollo de logotipo con criterio comercial, listo para operar en soportes digitales e impresos.",
      deliverables: [
        "2 propuestas conceptuales justificadas",
        "Mockups de referencia para visualización real",
        "Entrega en archivo vectorial .EPS",
        "Variantes oficiales (claro, oscuro y una tinta)"
      ]
    },
    {
      id: "identidad",
      group: "marca",
      baseLabel: "Identidad Visual / Refrescamiento",
      priceVe: 300,
      priceIntl: 550,
      isMonthly: false,
      delivery: "5–10 días hábiles",
      deliveryCombo: "5–10 días hábiles (Identidad)",
      name: "Identidad Visual / Refrescamiento",
      description: "Sistema visual coherente y escalable para dejar atrás la imagen improvisada y elevar el valor percibido.",
      deliverables: [
        "Logotipo principal y variantes",
        "Paleta de colores oficial y tipografías",
        "Marcos fotográficos y patrones gráficos",
        "Manual de Marca Base",
        "1 aplicación gráfica incluida sin costo a elegir (papelería corporativa, uniforme, valla/fachada, volantes o equivalente)"
      ]
    },
    {
      id: "branding",
      group: "marca",
      baseLabel: "Branding Integral / Rebranding",
      priceVe: 600,
      priceIntl: 1100,
      isMonthly: false,
      delivery: "3–5 semanas",
      deliveryCombo: "3–5 semanas (Branding)",
      name: "Branding Integral / Rebranding",
      description: "Reestructuración estratégica completa de la marca para posicionamiento sólido y escalabilidad comercial.",
      deliverables: [
        "Diagnóstico estratégico y plataforma de marca",
        "Identidad verbal (tono, voz y mensajes clave)",
        "Dirección visual completa y sistema gráfico",
        "Manual de marca integral",
        "Prompts Maestros / Brand OS"
      ]
    },
    {
      id: "redes-base",
      group: "redes",
      baseLabel: "Plan Base",
      priceVe: 180,
      priceIntl: 320,
      isMonthly: true,
      delivery: "2–3 días hábiles (estrategia y aprobación) + 4–5 días hábiles (producción del lote)",
      deliveryCombo: "2–3 días hábiles (estrategia y aprobación) + 4–5 días hábiles (producción del lote)",
      name: "Redes — Plan Base (Lote mensual)",
      description: "Entrega del lote mensual de piezas listo para publicar, con estrategia puntual, cronograma básico y activación inicial en Meta Ads.",
      deliverables: [
        "Estrategia puntual (1 pág.: 3 pilares, ángulo y CTA)",
        "Cronograma básico con días sugeridos para publicar",
        "9 piezas totales (hasta 2 carruseles máx. 5 láminas, hasta 2 Reels ed. básica + portada, 5 estáticos)",
        "Activación de 1 campaña en Meta Ads (3 puntos de control: lanzamiento, mitad y cierre)",
        "Reporte final de resultados"
      ]
    },
    {
      id: "redes-estandar",
      group: "redes",
      baseLabel: "Plan Estándar",
      priceVe: 240,
      priceIntl: 420,
      isMonthly: true,
      delivery: "3–4 días hábiles (estrategia y aprobación) + 5–7 días hábiles (producción del lote)",
      deliveryCombo: "3–4 días hábiles (estrategia y aprobación) + 5–7 días hábiles (producción del lote)",
      name: "Redes — Plan Estándar (Lote mensual)",
      description: "Entrega del lote mensual de piezas listo para publicar, con estrategia intermedia, revisión de competidores y pauta en Meta Ads.",
      deliverables: [
        "Estrategia intermedia (pilares + revisión breve de 2–3 competidores y ajuste por formato)",
        "Cronograma con días y fechas sugeridas por formato",
        "12 piezas totales (hasta 3 carruseles máx. 5–6 láminas, hasta 3 Reels ed. básica + portada, 6 estáticos)",
        "Activación de hasta 2 campañas en Meta Ads (3 puntos de control: lanzamiento, mitad y cierre)",
        "Reporte final de resultados"
      ]
    },
    {
      id: "redes-crecimiento",
      group: "redes",
      baseLabel: "Plan Crecimiento",
      priceVe: 300,
      priceIntl: 520,
      isMonthly: true,
      delivery: "4–5 días hábiles (estrategia y aprobación) + 7–9 días hábiles (producción del lote)",
      deliveryCombo: "4–5 días hábiles (estrategia y aprobación) + 7–9 días hábiles (producción del lote)",
      name: "Redes — Plan Crecimiento (Lote mensual)",
      description: "Entrega del lote mensual de piezas listo para publicar, con enfoque de conversión, embudo simple, ganchos por objeción y pruebas A/B.",
      deliverables: [
        "Estrategia de conversión (embudo simple, ganchos por objeción y pruebas A/B)",
        "Calendario con fechas y franjas horarias sugeridas",
        "15 piezas totales (hasta 4 carruseles máx. 5–6 láminas, hasta 4 Reels ed. básica + portada, 7 estáticos)",
        "Activación de hasta 3 campañas en Meta Ads (3 puntos de control: lanzamiento, mitad y cierre)",
        "Reporte final de resultados"
      ]
    },
    {
      id: "redes-presencia",
      group: "redes",
      baseLabel: "Plan Presencia Total",
      priceVe: 380,
      priceIntl: 650,
      isMonthly: true,
      delivery: "5–7 días hábiles (estrategia y aprobación) + 9–12 días hábiles (producción del lote)",
      deliveryCombo: "5–7 días hábiles (estrategia y aprobación) + 9–12 días hábiles (producción del lote)",
      name: "Redes — Plan Presencia Total (Lote mensual)",
      description: "Entrega del lote mensual de piezas listo para publicar, con estrategia integral, benchmarking, mapa de objeciones y hoja de ruta.",
      deliverables: [
        "Estrategia integral mensual (diagnóstico, benchmarking, tono y voz aplicado, mapa de objeciones y hoja de ruta)",
        "Calendario detallado con fechas, horas y secuencia de publicación",
        "20 piezas totales (hasta 5 carruseles máx. 6 láminas, hasta 5 Reels ed. básica + portada, 10 estáticos)",
        "Activación de hasta 4 campañas en Meta Ads (3 puntos de control: lanzamiento, mitad y cierre)",
        "Reporte final de resultados"
      ]
    },
    {
      id: "web-landing",
      group: "web",
      baseLabel: "Landing Page de Conversión",
      priceVe: 220,
      priceIntl: 400,
      isMonthly: false,
      delivery: "1 semana",
      deliveryCombo: "1 semana (Landing)",
      name: "Web — Landing Page de Conversión",
      description: "Página de aterrizaje optimizada para convertir tráfico de redes y anuncios en contactos directos por WhatsApp.",
      deliverables: [
        "Diseño a medida Mobile-First y responsive",
        "CTA directo a WhatsApp",
        "SEO base on-page",
        "Analítica instalada (GTM / GA4)",
        "Configuración técnica DNS"
      ]
    },
    {
      id: "web-corporativo",
      group: "web",
      baseLabel: "Sitio Corporativo / Catálogo",
      priceVe: 450,
      priceIntl: 850,
      isMonthly: false,
      delivery: "1–2 semanas",
      deliveryCombo: "1–2 semanas (Web)",
      name: "Web — Sitio Corporativo / Catálogo",
      description: "Infraestructura web completa para presentar portafolio, productos o propiedades con captura de leads.",
      deliverables: [
        "Múltiples secciones o catálogo con filtros",
        "Fichas de productos / propiedades",
        "Captura de leads directa a WhatsApp",
        "Analítica instalada (GTM / GA4)",
        "Configuración técnica DNS"
      ]
    }
  ];

  var CLAUSE_PRESETS = [
    {
      id: "respaldo-anual",
      label: "Respaldo Anual ($30/año)",
      group: "Add-on",
      text: "Opcional — Respaldo Anual de Archivos en la Nube: $30 USD pago único anual (custodia de editables, vectores y activos finales durante 12 meses)."
    },
    {
      id: "prompts-maestros",
      label: "Prompts Maestros ($50–$80)",
      group: "Add-on",
      text: "Opcional — Módulo de Prompts Maestros de IA para la marca: inversión adicional entre $50 y $80 USD según alcance."
    },
    {
      id: "aplicacion-extra",
      label: "Aplicación Extra ($35–$50)",
      group: "Add-on",
      text: "Opcional — Aplicaciones gráficas adicionales de identidad visual (fuera de la 1 incluida): desde $35 a $50 USD c/u según complejidad."
    },
    {
      id: "meta-ads",
      label: "Cláusula Meta Ads",
      group: "Cláusula",
      text: "Meta Ads: incluye configuración, segmentación y activación hasta el límite del plan, con 3 puntos de control (lanzamiento, mitad y cierre). No incluye monitoreo diario ni respuesta de DMs. El presupuesto de pauta corre por cuenta del cliente directamente en Meta."
    },
    {
      id: "alcance-resultados",
      label: "Alcance de resultados",
      group: "Cláusula",
      text: "Enfoque y alcance: el servicio se orienta a mejorar la percepción de marca y atraer consultas calificadas. Los resultados de ventas finales dependen de factores externos del cliente (precio, disponibilidad y atención comercial)."
    },
    {
      id: "no-cm-redes",
      label: "Alcance del sistema de redes (No-CM)",
      group: "Cláusula",
      text: "Alcance del sistema de redes: se entrega el paquete completo de piezas, copies y cronograma listo para publicar. No incluye publicación manual en cuentas, programación diaria ni respuesta de comentarios o mensajes (DMs)."
    },
    {
      id: "reels-carruseles",
      label: "Cláusula Reels y Carruseles",
      group: "Cláusula",
      text: "Reels y Carruseles: los Reels incluidos son de edición básica (hasta 45–60 s, cortes, subtítulos, música y portada; el cliente suministra las tomas). Carruseles con tope de 5–6 láminas. Ambos cuentan dentro del total de piezas del mes."
    },
    {
      id: "dominio-web",
      label: "Cláusula Dominio Web",
      group: "Cláusula",
      text: "Dominio Web: el dominio (.com o similar) corre por cuenta del cliente (aprox. $12–$15/año). La configuración técnica y vinculación DNS están incluidas."
    },
    {
      id: "nota-inicio",
      label: "Nota de inicio estándar",
      group: "Cláusula",
      text: "El proyecto inicia con el pago del anticipo acordado y la entrega del brief. Las condiciones detalladas de propiedad intelectual, revisiones y plazos se formalizan en el Contrato de Prestación de Servicios tras aprobar esta cotización."
    }
  ];

  var form = document.getElementById("proposal-form");
  var listEl = document.getElementById("proposals-list");
  var statusEl = document.getElementById("admin-status");
  var slugInput = document.getElementById("slug");
  var slugPreview = document.getElementById("slug-preview");
  var marketSelect = document.getElementById("market-select");
  var bcvRateGroup = document.getElementById("bcv-rate-group");
  var dateInput = document.getElementById("proposal-date");
  var findingsContainer = document.getElementById("findings-container");
  var addFindingBtn = document.getElementById("btn-add-finding");
  var tiersContainer = document.getElementById("tiers-container");
  var clausesContainer = document.getElementById("clauses-checkboxes");
  var conditionsInput = document.getElementById("quote-conditions");
  var addTierBtn = document.getElementById("btn-add-tier");
  var saveBtn = document.getElementById("btn-save-proposal");
  var resetBtn = document.getElementById("btn-reset-form");
  var newBtn = document.getElementById("btn-new-proposal");
  var refreshBtn = document.getElementById("btn-refresh-list");
  var logoutBtn = document.getElementById("btn-logout");
  var editorModeLabel = document.getElementById("editor-mode-label");
  var editorHeading = document.getElementById("editor-heading");
  var editorQuickLinks = document.getElementById("editor-quick-links");
  var editorOpenLink = document.getElementById("editor-open-link");
  var editorOpenContractLink = document.getElementById("editor-open-contract-link");
  var editorCopyWaBtn = document.getElementById("editor-copy-wa-btn");
  var editorCopyContractBtn = document.getElementById("editor-copy-contract-btn");
  var contractApprovedInput = document.getElementById("contract-approved");
  var contractTierSelect = document.getElementById("contract-tier-index");
  var contractSlugPreview = document.getElementById("contract-slug-preview");
  var contractJurisdictionInput = document.getElementById("contract-jurisdiction");
  var contractDocInput = document.getElementById("contract-doc");
  var contractLocationInput = document.getElementById("contract-location");
  var contractDateInput = document.getElementById("contract-date");
  var contractEmailInput = document.getElementById("contract-email");
  var contractPhoneInput = document.getElementById("contract-phone");
  var contractPaymentMethodInput = document.getElementById("contract-payment-method");

  function todayIso() {
    var now = new Date();
    var y = now.getFullYear();
    var m = String(now.getMonth() + 1).padStart(2, "0");
    var d = String(now.getDate()).padStart(2, "0");
    return y + "-" + m + "-" + d;
  }

  function normalizeSlug(raw) {
    return String(raw || "")
      .trim()
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9-]+/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "");
  }

  function escapeText(value) {
    var div = document.createElement("div");
    div.textContent = value == null ? "" : String(value);
    return div.innerHTML;
  }

  function showStatus(message, type) {
    statusEl.hidden = false;
    statusEl.className = "form-alert " + (type === "error" ? "form-alert--error" : "form-alert--success");
    statusEl.textContent = message;
    statusEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  function clearStatus() {
    statusEl.hidden = true;
    statusEl.textContent = "";
  }

  function buildShortUrl(slug) {
    return window.location.origin + "/p/" + slug;
  }

  function copyText(text, okMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        function () {
          showStatus(okMsg, "success");
        },
        function () {
          window.prompt("Copia este enlace:", text);
        }
      );
    } else {
      window.prompt("Copia este enlace:", text);
    }
  }

  function updateSlugPreview() {
    var clean = normalizeSlug(slugInput.value);
    slugPreview.textContent = "/p/" + (clean || "tu-slug");
    if (contractSlugPreview) {
      contractSlugPreview.textContent = "/c/" + (clean || "tu-slug");
    }
  }

  function refreshContractTierOptions(preferredIndex) {
    if (!contractTierSelect) return;
    var currentIdx =
      typeof preferredIndex === "number"
        ? preferredIndex
        : Number(contractTierSelect.value || 0);
    var cards = tiersContainer.querySelectorAll(".tier-editor-card");
    contractTierSelect.innerHTML = "";
    for (var i = 0; i < cards.length; i += 1) {
      var nameVal = cards[i].querySelector(".js-tier-name")?.value.trim() || "Nivel " + (i + 1);
      var priceVal = cards[i].querySelector(".js-tier-price")?.value.trim() || "";
      var opt = document.createElement("option");
      opt.value = String(i);
      opt.textContent = "Nivel " + (i + 1) + ": " + nameVal + (priceVal ? " ($" + priceVal + " USD)" : "");
      contractTierSelect.appendChild(opt);
    }
    if (currentIdx >= 0 && currentIdx < cards.length) {
      contractTierSelect.value = String(currentIdx);
    } else if (cards.length > 0) {
      contractTierSelect.value = "0";
    }
  }

  function updateContractQuickLinks(slug, isApproved) {
    var showContract = Boolean(slug) && Boolean(isApproved);
    if (editorOpenContractLink) {
      editorOpenContractLink.hidden = !showContract;
      if (showContract) editorOpenContractLink.href = "/c/" + slug;
    }
    if (editorCopyContractBtn) {
      editorCopyContractBtn.hidden = !showContract;
    }
  }

  function compressImageToWebP(file) {
    return new Promise(function (resolve, reject) {
      var validTypes = ["image/png", "image/jpeg", "image/webp"];
      if (!file || validTypes.indexOf(file.type) === -1) {
        reject(new Error("Selecciona una imagen válida (.png, .jpg, .jpeg o .webp)."));
        return;
      }
      var objectUrl = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () {
        URL.revokeObjectURL(objectUrl);
        var maxWidth = 1280;
        var targetW = img.naturalWidth || img.width;
        var targetH = img.naturalHeight || img.height;
        if (targetW > maxWidth) {
          targetH = Math.round((targetH * maxWidth) / targetW);
          targetW = maxWidth;
        }
        var canvas = document.createElement("canvas");
        canvas.width = Math.max(1, targetW);
        canvas.height = Math.max(1, targetH);
        var ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("No se pudo inicializar la compresión de imagen."));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        canvas.toBlob(
          function (blob) {
            if (!blob) {
              reject(new Error("No se pudo comprimir la imagen."));
              return;
            }
            resolve(blob);
          },
          "image/webp",
          0.8
        );
      };
      img.onerror = function () {
        URL.revokeObjectURL(objectUrl);
        reject(new Error("No se pudo leer el archivo de imagen."));
      };
      img.src = objectUrl;
    });
  }

  async function uploadEvidenceBlob(blob, statusNode) {
    var rawSlug = normalizeSlug(editingSlug || slugInput.value) || "borrador";
    var formData = new FormData();
    formData.append("slug", rawSlug);
    var ext = blob.type === "image/png" ? "png" : blob.type === "image/jpeg" ? "jpg" : "webp";
    formData.append("file", blob, "evidencia." + ext);

    if (statusNode) {
      statusNode.textContent = "Subiendo captura (" + Math.max(1, Math.round(blob.size / 1024)) + " KB)...";
      statusNode.className = "evidence-upload-status";
    }

    var res = await fetch("/api/evidence", { method: "POST", body: formData });
    if (res.status === 401) {
      window.location.reload();
      throw new Error("Sesión expirada.");
    }
    var data = await res.json().catch(function () { return {}; });
    if (!res.ok || !data.ok || !data.url) {
      throw new Error(data.error || "No se pudo subir la imagen al servidor.");
    }
    return data;
  }

  function createFindingCard(finding, index) {
    var card = document.createElement("div");
    card.className = "tier-editor-card finding-editor-card";
    var f = finding && typeof finding === "object" ? finding : {};
    var priority = f.priority || "Alta";
    var evImg = f.evidenceImage && typeof f.evidenceImage === "object" && f.evidenceImage.url
      ? { url: f.evidenceImage.url, caption: f.evidenceImage.caption || "" }
      : null;

    card.innerHTML =
      '<div class="tier-editor-card__head">' +
        '<h3 class="js-finding-title">Hallazgo ' + String(index + 1).padStart(2, "0") + "</h3>" +
        '<button type="button" class="mini-btn mini-btn--danger js-remove-finding">Quitar</button>' +
      "</div>" +
      '<div class="form-row form-row--3">' +
        '<div class="field-group">' +
          '<label class="field-label">Título del hallazgo</label>' +
          '<input type="text" class="field-input js-finding-heading" placeholder="Ej. Identidad visual fragmentada" value="' + escapeText(f.title || "") + '" />' +
        "</div>" +
        '<div class="field-group">' +
          '<label class="field-label">Categoría</label>' +
          '<input type="text" list="finding-categories-list" class="field-input js-finding-category" placeholder="Identidad, Redes, Web..." value="' + escapeText(f.category || "") + '" />' +
        "</div>" +
        '<div class="field-group">' +
          '<label class="field-label">Prioridad</label>' +
          '<select class="field-input js-finding-priority">' +
            '<option value="Alta"' + (priority === "Alta" ? " selected" : "") + ">Alta</option>" +
            '<option value="Media"' + (priority === "Media" ? " selected" : "") + ">Media</option>" +
            '<option value="Baja"' + (priority === "Baja" ? " selected" : "") + ">Baja</option>" +
          "</select>" +
        "</div>" +
      "</div>" +
      '<div class="form-row form-row--2">' +
        '<div class="field-group">' +
          '<label class="field-label">Diagnóstico detallado / problema *</label>' +
          '<textarea rows="3" class="field-textarea js-finding-problem" placeholder="Describe con rigor qué está fallando." required>' + escapeText(f.problem || "") + "</textarea>" +
        "</div>" +
        '<div class="field-group">' +
          '<label class="field-label">Evidencia observada</label>' +
          '<textarea rows="3" class="field-textarea js-finding-evidence" placeholder="Ej. Inconsistencia entre logotipo en Instagram y empaques físicos.">' + escapeText(f.evidence || "") + "</textarea>" +
        "</div>" +
      "</div>" +
      '<div class="evidence-uploader-box">' +
        '<div class="evidence-uploader-head">' +
          '<span class="field-label">Captura / Evidencia visual (opcional)</span>' +
          '<span class="field-hint">PNG, JPG o WebP · Se comprime a WebP (máx. 1280px)</span>' +
        "</div>" +
        '<input type="hidden" class="js-evidence-url" value="' + escapeText(evImg ? evImg.url : "") + '" />' +
        '<div class="evidence-dropzone js-evidence-dropzone" tabindex="0">' +
          '<input type="file" accept="image/png,image/jpeg,image/webp" class="js-evidence-file" hidden />' +
          '<div class="evidence-dropzone__empty js-evidence-empty"' + (evImg ? " hidden" : "") + ">" +
            '<p>Arrastra una imagen aquí, pega con <strong>Ctrl + V</strong> o</p>' +
            '<button type="button" class="mini-btn js-evidence-pick">Seleccionar captura</button>' +
          "</div>" +
          '<div class="evidence-preview js-evidence-preview"' + (evImg ? "" : " hidden") + ">" +
            '<img class="evidence-preview__img js-evidence-img" src="' + escapeText(evImg ? evImg.url : "") + '" alt="Vista previa de evidencia visual" />' +
            '<div class="evidence-preview__actions">' +
              '<button type="button" class="mini-btn js-evidence-replace">Reemplazar</button>' +
              '<button type="button" class="mini-btn mini-btn--danger js-evidence-clear">Eliminar</button>' +
            "</div>" +
          "</div>" +
        "</div>" +
        '<span class="evidence-upload-status js-evidence-status"></span>' +
        '<div class="field-group">' +
          '<label class="field-label">Pie de foto / Qué señalar (opcional)</label>' +
          '<input type="text" class="field-input js-evidence-caption" maxlength="240" placeholder="Ej. Falta de contraste en el CTA principal de la biografía." value="' + escapeText(evImg ? evImg.caption : "") + '" />' +
        "</div>" +
      "</div>" +
      '<div class="form-row form-row--2">' +
        '<div class="field-group">' +
          '<label class="field-label">Impacto comercial *</label>' +
          '<textarea rows="2" class="field-textarea js-finding-impact" placeholder="Cómo afecta confianza, percepción de valor o ventas." required>' + escapeText(f.impact || "") + "</textarea>" +
        "</div>" +
        '<div class="field-group">' +
          '<label class="field-label">Solución recomendada *</label>' +
          '<textarea rows="2" class="field-textarea js-finding-solution" placeholder="Intervención técnica concreta propuesta." required>' + escapeText(f.solution || "") + "</textarea>" +
        "</div>" +
      "</div>";

    var urlInput = card.querySelector(".js-evidence-url");
    var fileInput = card.querySelector(".js-evidence-file");
    var dropzone = card.querySelector(".js-evidence-dropzone");
    var emptyState = card.querySelector(".js-evidence-empty");
    var previewState = card.querySelector(".js-evidence-preview");
    var previewImg = card.querySelector(".js-evidence-img");
    var statusNode = card.querySelector(".js-evidence-status");
    var pickBtn = card.querySelector(".js-evidence-pick");
    var replaceBtn = card.querySelector(".js-evidence-replace");
    var clearBtn = card.querySelector(".js-evidence-clear");
    var captionInput = card.querySelector(".js-evidence-caption");

    function setPreviewUrl(url) {
      urlInput.value = url || "";
      if (url) {
        previewImg.src = url;
        previewState.hidden = false;
        emptyState.hidden = true;
      } else {
        previewImg.removeAttribute("src");
        previewState.hidden = true;
        emptyState.hidden = false;
        captionInput.value = "";
      }
    }

    async function handleImageFile(file) {
      if (!file) return;
      try {
        statusNode.textContent = "Comprimiendo imagen a WebP...";
        statusNode.className = "evidence-upload-status";
        var compressed = await compressImageToWebP(file);
        var uploaded = await uploadEvidenceBlob(compressed, statusNode);
        setPreviewUrl(uploaded.url);
        statusNode.textContent = "Captura lista (" + Math.max(1, Math.round(uploaded.size / 1024)) + " KB · WebP). Recuerda guardar la propuesta.";
        statusNode.className = "evidence-upload-status is-ok";
      } catch (err) {
        statusNode.textContent = err.message || "Error al procesar la captura.";
        statusNode.className = "evidence-upload-status is-error";
      } finally {
        fileInput.value = "";
      }
    }

    pickBtn.addEventListener("click", function () { fileInput.click(); });
    replaceBtn.addEventListener("click", function () { fileInput.click(); });
    clearBtn.addEventListener("click", function () {
      setPreviewUrl("");
      statusNode.textContent = "";
      statusNode.className = "evidence-upload-status";
    });
    fileInput.addEventListener("change", function () {
      if (fileInput.files && fileInput.files[0]) handleImageFile(fileInput.files[0]);
    });

    dropzone.addEventListener("dragover", function (e) {
      e.preventDefault();
      dropzone.classList.add("is-dragover");
    });
    dropzone.addEventListener("dragleave", function () {
      dropzone.classList.remove("is-dragover");
    });
    dropzone.addEventListener("drop", function (e) {
      e.preventDefault();
      dropzone.classList.remove("is-dragover");
      if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) {
        handleImageFile(e.dataTransfer.files[0]);
      }
    });
    dropzone.addEventListener("paste", function (e) {
      var items = e.clipboardData && e.clipboardData.items ? e.clipboardData.items : [];
      for (var i = 0; i < items.length; i += 1) {
        if (items[i].type && items[i].type.indexOf("image/") === 0) {
          var pastedFile = items[i].getAsFile();
          if (pastedFile) {
            e.preventDefault();
            handleImageFile(pastedFile);
            break;
          }
        }
      }
    });

    var removeBtn = card.querySelector(".js-remove-finding");
    removeBtn.addEventListener("click", function () {
      if (findingsContainer.children.length <= minFindings) {
        showStatus("El diagnóstico requiere mínimo 3 hallazgos.", "error");
        return;
      }
      card.remove();
      refreshFindingTitles();
    });

    return card;
  }

  function refreshFindingTitles() {
    var cards = findingsContainer.querySelectorAll(".finding-editor-card");
    for (var i = 0; i < cards.length; i += 1) {
      var titleEl = cards[i].querySelector(".js-finding-title");
      if (titleEl) titleEl.textContent = "Hallazgo " + String(i + 1).padStart(2, "0");
      var removeBtn = cards[i].querySelector(".js-remove-finding");
      if (removeBtn) removeBtn.disabled = cards.length <= minFindings;
    }
    addFindingBtn.disabled = cards.length >= maxFindings;
  }

  function renderFindings(findings) {
    findingsContainer.innerHTML = "";
    var list = Array.isArray(findings) ? findings.slice(0, maxFindings) : [];
    while (list.length < minFindings) {
      list.push({});
    }
    for (var i = 0; i < list.length; i += 1) {
      findingsContainer.appendChild(createFindingCard(list[i], i));
    }
    refreshFindingTitles();
  }

  function collectFindings() {
    var cards = findingsContainer.querySelectorAll(".finding-editor-card");
    var result = [];
    for (var i = 0; i < cards.length; i += 1) {
      var card = cards[i];
      var evUrl = card.querySelector(".js-evidence-url").value.trim();
      var evCaption = card.querySelector(".js-evidence-caption").value.trim();
      result.push({
        title: card.querySelector(".js-finding-heading").value.trim(),
        category: card.querySelector(".js-finding-category").value.trim(),
        priority: card.querySelector(".js-finding-priority").value,
        problem: card.querySelector(".js-finding-problem").value.trim(),
        evidence: card.querySelector(".js-finding-evidence").value.trim(),
        evidenceImage: evUrl ? { url: evUrl, caption: evCaption } : null,
        impact: card.querySelector(".js-finding-impact").value.trim(),
        solution: card.querySelector(".js-finding-solution").value.trim()
      });
    }
    return result;
  }

  function findTemplateById(id) {
    for (var i = 0; i < SERVICE_TEMPLATES.length; i += 1) {
      if (SERVICE_TEMPLATES[i].id === id) return SERVICE_TEMPLATES[i];
    }
    return null;
  }

  function syncClauseCheckboxes() {
    if (!clausesContainer || !conditionsInput) return;
    var current = conditionsInput.value || "";
    var boxes = clausesContainer.querySelectorAll(".js-clause-checkbox");
    for (var i = 0; i < boxes.length; i += 1) {
      var text = boxes[i].getAttribute("data-clause-text") || "";
      boxes[i].checked = Boolean(text) && current.indexOf(text) !== -1;
    }
  }

  function toggleClauseText(text, shouldInclude) {
    if (!conditionsInput || !text) return;
    var lines = (conditionsInput.value || "")
      .replace(/\r\n/g, "\n")
      .split("\n")
      .map(function (line) { return line.trim(); })
      .filter(Boolean);

    var existingIdx = lines.indexOf(text);
    if (shouldInclude) {
      if (existingIdx === -1) lines.push(text);
    } else if (existingIdx !== -1) {
      lines.splice(existingIdx, 1);
    }
    conditionsInput.value = lines.join("\n");
  }

  function renderClauseCheckboxes() {
    if (!clausesContainer) return;
    clausesContainer.innerHTML = "";
    for (var i = 0; i < CLAUSE_PRESETS.length; i += 1) {
      (function (preset) {
        var label = document.createElement("label");
        label.className = "clause-check-item";
        label.innerHTML =
          '<input type="checkbox" class="js-clause-checkbox" data-clause-text="' + escapeText(preset.text) + '" />' +
          '<span class="clause-check-copy">' +
            '<strong>' + escapeText(preset.label) + "</strong>" +
            '<span class="clause-tag">' + escapeText(preset.group) + "</span>" +
          "</span>";
        var cb = label.querySelector(".js-clause-checkbox");
        cb.addEventListener("change", function () {
          toggleClauseText(preset.text, cb.checked);
        });
        clausesContainer.appendChild(label);
      })(CLAUSE_PRESETS[i]);
    }
    syncClauseCheckboxes();
  }

  function getCurrentMarket() {
    return marketSelect && marketSelect.value === "INTL" ? "INTL" : "VE";
  }

  function getTemplatePrice(tpl, market) {
    return (market || getCurrentMarket()) === "INTL" ? tpl.priceIntl : tpl.priceVe;
  }

  function formatTemplateChipLabel(tpl, market) {
    var price = getTemplatePrice(tpl, market);
    var formattedPrice = price >= 1000 ? "$" + price.toLocaleString("es-VE") : "$" + price;
    return tpl.baseLabel + " (" + formattedPrice + (tpl.isMonthly ? "/mes)" : ")");
  }

  function computeBundleDelivery(selectedTemplates) {
    if (!selectedTemplates || !selectedTemplates.length) return "";
    if (selectedTemplates.length === 1) {
      return selectedTemplates[0].delivery || "";
    }
    var parts = [];
    var order = { marca: 1, web: 2, redes: 3 };
    var sorted = selectedTemplates.slice().sort(function (a, b) {
      return (order[a.group] || 9) - (order[b.group] || 9);
    });
    for (var i = 0; i < sorted.length; i += 1) {
      var label = sorted[i].deliveryCombo || sorted[i].delivery;
      if (label) parts.push(label);
    }
    return parts.join(" + ");
  }

  function autoCheckRedesClauseIfNeeded() {
    var allBoxes = tiersContainer.querySelectorAll(".js-bundle-service");
    var hasRedes = false;
    for (var i = 0; i < allBoxes.length; i += 1) {
      if (allBoxes[i].checked && allBoxes[i].getAttribute("data-group") === "redes") {
        hasRedes = true;
        break;
      }
    }
    if (!hasRedes) return;
    var preset = null;
    for (var p = 0; p < CLAUSE_PRESETS.length; p += 1) {
      if (CLAUSE_PRESETS[p].id === "no-cm-redes") {
        preset = CLAUSE_PRESETS[p];
        break;
      }
    }
    if (preset) {
      toggleClauseText(preset.text, true);
      syncClauseCheckboxes();
    }
  }

  function syncMarketUi(recalculatePrices) {
    var market = getCurrentMarket();
    if (bcvRateGroup) {
      bcvRateGroup.hidden = market === "INTL";
    }
    var cards = tiersContainer.querySelectorAll(".tier-editor-card");
    for (var i = 0; i < cards.length; i += 1) {
      var boxes = cards[i].querySelectorAll(".js-bundle-service");
      for (var b = 0; b < boxes.length; b += 1) {
        var tpl = findTemplateById(boxes[b].value);
        if (!tpl) continue;
        var labelSpan = boxes[b].parentElement.querySelector(".js-bundle-label");
        if (labelSpan) labelSpan.textContent = formatTemplateChipLabel(tpl, market);
      }
      if (recalculatePrices && typeof cards[i]._recalcBundle === "function") {
        cards[i]._recalcBundle(false);
      }
    }
  }

  function buildBundleBuilderHtml(selectedIds) {
    var chosen = Array.isArray(selectedIds) ? selectedIds : [];
    var market = getCurrentMarket();
    var html = "";
    for (var g = 0; g < SERVICE_GROUPS.length; g += 1) {
      var group = SERVICE_GROUPS[g];
      html += '<div class="bundle-group">';
      html += '<span class="bundle-group__title">' + escapeText(group.label) + "</span>";
      html += '<div class="bundle-group__items">';
      for (var i = 0; i < SERVICE_TEMPLATES.length; i += 1) {
        var tpl = SERVICE_TEMPLATES[i];
        if (tpl.group !== group.id) continue;
        var checkedAttr = chosen.indexOf(tpl.id) !== -1 ? " checked" : "";
        html +=
          '<label class="bundle-chip">' +
            '<input type="checkbox" class="js-bundle-service" value="' + escapeText(tpl.id) + '" data-group="' + escapeText(group.id) + '"' + checkedAttr + " />" +
            '<span class="js-bundle-label">' + escapeText(formatTemplateChipLabel(tpl, market)) + "</span>" +
          "</label>";
      }
      html += "</div></div>";
    }
    return html;
  }

  function formatPctLabel(pct) {
    return String(pct).replace(".", ",") + "%";
  }

  function createTierCard(tier, index) {
    var card = document.createElement("div");
    card.className = "tier-editor-card";
    var deliverablesText = Array.isArray(tier.deliverables) ? tier.deliverables.join("\n") : "";
    var savedServiceIds = Array.isArray(tier.bundleServiceIds) ? tier.bundleServiceIds : [];
    var savedDiscount = Number(tier.discountPercent || 0);
    var savedSubtotal = Number(tier.subtotalUsd || 0);
    var discountOptions = [0, 5, 10, 12, 15];
    var discountOptionsHtml = discountOptions
      .map(function (pct) {
        return '<option value="' + pct + '"' + (savedDiscount === pct ? " selected" : "") + ">" +
          (pct === 0 ? "0% (sin descuento)" : pct + "% de ahorro por paquete") +
          "</option>";
      })
      .join("");

    card.innerHTML =
      '<div class="tier-editor-card__head">' +
        '<h3 class="js-tier-title">Nivel ' + (index + 1) + "</h3>" +
        '<div style="display:flex;align-items:center;gap:0.75rem;">' +
          '<label class="checkbox-inline">' +
            '<input type="checkbox" class="js-tier-rec"' + (tier.recommended ? " checked" : "") + " />" +
            " Recomendado" +
          "</label>" +
          '<button type="button" class="mini-btn mini-btn--danger js-remove-tier">Quitar</button>' +
        "</div>" +
      "</div>" +
      '<div class="bundle-builder-box">' +
        '<div class="bundle-builder-head">' +
          '<span class="field-label">Combinar servicios en este nivel</span>' +
          '<div class="bundle-discount-wrap">' +
            '<label class="bundle-discount-label">Ahorro por paquete</label>' +
            '<select class="field-input bundle-discount-select js-tier-discount">' + discountOptionsHtml + "</select>" +
          "</div>" +
        "</div>" +
        buildBundleBuilderHtml(savedServiceIds) +
        '<div class="bundle-summary js-bundle-summary" hidden></div>' +
      "</div>" +
      '<input type="hidden" class="js-tier-subtotal" value="' + (savedSubtotal > 0 ? escapeText(savedSubtotal) : "") + '" />' +
      '<div class="form-row form-row--3">' +
        '<div class="field-group">' +
          '<label class="field-label">Nombre del nivel *</label>' +
          '<input type="text" class="field-input js-tier-name" placeholder="Ej. Sistema Esencial" required value="' + escapeText(tier.name || "") + '" />' +
        "</div>" +
        '<div class="field-group">' +
          '<label class="field-label">Precio final (USD) *</label>' +
          '<input type="number" step="0.01" min="1" class="field-input js-tier-price" placeholder="Ej. 450" required value="' + escapeText(tier.priceUsd || "") + '" />' +
        "</div>" +
        '<div class="field-group">' +
          '<label class="field-label">Tiempo estimado de entrega</label>' +
          '<input type="text" class="field-input js-tier-delivery" placeholder="Ej. 5–10 días hábiles" value="' + escapeText(tier.deliveryEstimate || "") + '" />' +
        "</div>" +
      "</div>" +
      '<div class="field-group">' +
        '<label class="field-label">Descripción breve *</label>' +
        '<textarea rows="2" class="field-textarea js-tier-desc" placeholder="Enfoque y objetivo comercial de esta opción." required>' + escapeText(tier.description || "") + "</textarea>" +
      "</div>" +
      '<div class="field-group">' +
        '<label class="field-label">Entregables (uno por línea) *</label>' +
        '<textarea rows="4" class="field-textarea js-tier-deliverables" placeholder="Logotipo principal + variantes&#10;Paleta cromática y tipografías&#10;Archivos vectoriales editables" required>' + escapeText(deliverablesText) + "</textarea>" +
      "</div>";

    var serviceBoxes = card.querySelectorAll(".js-bundle-service");
    var discountSelect = card.querySelector(".js-tier-discount");
    var subtotalInput = card.querySelector(".js-tier-subtotal");
    var bundleSummary = card.querySelector(".js-bundle-summary");
    var nameInput = card.querySelector(".js-tier-name");
    var priceInput = card.querySelector(".js-tier-price");
    var deliveryInput = card.querySelector(".js-tier-delivery");
    var descInput = card.querySelector(".js-tier-desc");
    var deliverablesInput = card.querySelector(".js-tier-deliverables");

    function getSelectedTemplates() {
      var list = [];
      for (var i = 0; i < serviceBoxes.length; i += 1) {
        if (serviceBoxes[i].checked) {
          var tpl = findTemplateById(serviceBoxes[i].value);
          if (tpl) list.push(tpl);
        }
      }
      return list;
    }

    function updateBundleSummaryLine(subtotal, finalPrice, discountPct) {
      if (!subtotal || subtotal <= finalPrice || discountPct <= 0) {
        if (subtotal > 0) {
          bundleSummary.hidden = false;
          bundleSummary.textContent = "Subtotal: $" + subtotal + " USD · Sin descuento aplicado · Final: $" + finalPrice + " USD";
        } else {
          bundleSummary.hidden = true;
          bundleSummary.textContent = "";
        }
        return;
      }
      var savings = Math.round((subtotal - finalPrice) * 100) / 100;
      bundleSummary.hidden = false;
      bundleSummary.textContent =
        "Subtotal: $" + subtotal +
        " · Ahorro por paquete (" + formatPctLabel(discountPct) + "): -$" + savings +
        " · Final: $" + finalPrice + " USD";
    }

    function applyBundleSelection(updateTextFields) {
      var selected = getSelectedTemplates();
      var discountPct = Number(discountSelect.value || 0);

      if (selected.length === 0) {
        subtotalInput.value = "";
        bundleSummary.hidden = true;
        bundleSummary.textContent = "";
        refreshContractTierOptions();
        return;
      }

      var market = getCurrentMarket();
      var subtotal = 0;
      for (var i = 0; i < selected.length; i += 1) {
        subtotal += getTemplatePrice(selected[i], market);
      }
      var finalPrice = discountPct > 0
        ? Math.round(subtotal * (1 - discountPct / 100))
        : subtotal;

      subtotalInput.value = discountPct > 0 ? String(subtotal) : "";
      priceInput.value = String(finalPrice);
      updateBundleSummaryLine(subtotal, finalPrice, discountPct);

      if (updateTextFields) {
        if (deliveryInput) {
          deliveryInput.value = computeBundleDelivery(selected);
        }
        if (selected.length === 1) {
          nameInput.value = selected[0].name;
          descInput.value = selected[0].description;
          deliverablesInput.value = selected[0].deliverables.join("\n");
        } else {
          var names = selected.map(function (t) { return t.name; });
          nameInput.value = "Paquete: " + names.slice(0, 2).join(" + ") + (names.length > 2 ? " + " + (names.length - 2) + " más" : "");
          descInput.value = "Solución integrada que combina: " + names.join(", ") + ". Diseñada para operar como un sistema cohesivo con mayor retorno comercial.";
          var merged = [];
          for (var s = 0; s < selected.length; s += 1) {
            for (var d = 0; d < selected[s].deliverables.length; d += 1) {
              merged.push(selected[s].name + ": " + selected[s].deliverables[d]);
            }
          }
          deliverablesInput.value = merged.join("\n");
        }
      }

      refreshContractTierOptions();
    }

    card._recalcBundle = applyBundleSelection;

    for (var b = 0; b < serviceBoxes.length; b += 1) {
      serviceBoxes[b].addEventListener("change", function () {
        var box = this;
        var groupId = box.getAttribute("data-group");
        var isSingle = groupId === "redes" || groupId === "web";
        if (box.checked && isSingle) {
          for (var o = 0; o < serviceBoxes.length; o += 1) {
            if (serviceBoxes[o] !== box && serviceBoxes[o].getAttribute("data-group") === groupId) {
              serviceBoxes[o].checked = false;
            }
          }
        }
        applyBundleSelection(true);
        autoCheckRedesClauseIfNeeded();
      });
    }

    discountSelect.addEventListener("change", function () {
      var selected = getSelectedTemplates();
      if (selected.length > 0) {
        applyBundleSelection(false);
      } else {
        // Si no hay servicios marcados, aplica sobre subtotal guardado o precio actual
        var base = Number(subtotalInput.value || priceInput.value || 0);
        var pct = Number(discountSelect.value || 0);
        if (base > 0) {
          var finalP = pct > 0 ? Math.round(base * (1 - pct / 100)) : base;
          subtotalInput.value = pct > 0 ? String(base) : "";
          priceInput.value = String(finalP);
          updateBundleSummaryLine(base, finalP, pct);
          refreshContractTierOptions();
        }
      }
    });

    nameInput.addEventListener("input", function () {
      refreshContractTierOptions();
    });
    priceInput.addEventListener("input", function () {
      refreshContractTierOptions();
    });

    // Mostrar resumen inicial si la propuesta guardada ya traía ahorro por paquete
    if (savedSubtotal > Number(tier.priceUsd || 0) && savedDiscount > 0) {
      updateBundleSummaryLine(savedSubtotal, Number(tier.priceUsd || 0), savedDiscount);
    }

    var removeBtn = card.querySelector(".js-remove-tier");
    removeBtn.addEventListener("click", function () {
      if (tiersContainer.children.length <= 1) {
        showStatus("La cotización debe tener al menos 1 nivel de inversión.", "error");
        return;
      }
      card.remove();
      refreshTierTitles();
    });

    return card;
  }

  function refreshTierTitles() {
    var cards = tiersContainer.querySelectorAll(".tier-editor-card");
    for (var i = 0; i < cards.length; i += 1) {
      var title = cards[i].querySelector(".js-tier-title");
      if (title) title.textContent = "Nivel " + (i + 1);
    }
    addTierBtn.disabled = cards.length >= maxTiers;
    refreshContractTierOptions();
  }

  function renderTiers(tiers) {
    tiersContainer.innerHTML = "";
    var list = Array.isArray(tiers) && tiers.length ? tiers.slice(0, maxTiers) : [{}];
    for (var i = 0; i < list.length; i += 1) {
      tiersContainer.appendChild(createTierCard(list[i], i));
    }
    refreshTierTitles();
  }

  function collectTiers() {
    var cards = tiersContainer.querySelectorAll(".tier-editor-card");
    var result = [];
    for (var i = 0; i < cards.length; i += 1) {
      var card = cards[i];
      var deliverablesRaw = card.querySelector(".js-tier-deliverables").value || "";
      var subtotalRaw = Number(card.querySelector(".js-tier-subtotal")?.value || 0);
      var discountPct = Number(card.querySelector(".js-tier-discount")?.value || 0);
      var priceUsd = Number(card.querySelector(".js-tier-price").value);
      var selectedIds = [];
      var serviceBoxes = card.querySelectorAll(".js-bundle-service");
      for (var s = 0; s < serviceBoxes.length; s += 1) {
        if (serviceBoxes[s].checked) selectedIds.push(serviceBoxes[s].value);
      }
      result.push({
        name: card.querySelector(".js-tier-name").value.trim(),
        priceUsd: priceUsd,
        deliveryEstimate: (card.querySelector(".js-tier-delivery")?.value || "").trim(),
        description: card.querySelector(".js-tier-desc").value.trim(),
        deliverables: deliverablesRaw
          .split("\n")
          .map(function (line) { return line.trim(); })
          .filter(Boolean),
        recommended: card.querySelector(".js-tier-rec").checked,
        subtotalUsd: subtotalRaw > priceUsd ? subtotalRaw : null,
        discountPercent: subtotalRaw > priceUsd ? discountPct : 0,
        bundleServiceIds: selectedIds
      });
    }
    return result;
  }

  function setEditingMode(slug, company, isContractApproved) {
    editingSlug = slug || null;
    if (editingSlug) {
      editorModeLabel.textContent = "EDITANDO · " + editingSlug.toUpperCase();
      editorHeading.textContent = company ? "Editar: " + company : "Editar Propuesta";
      slugInput.value = editingSlug;
      slugInput.readOnly = true;
      editorQuickLinks.hidden = false;
      editorOpenLink.href = "/p/" + editingSlug;
      saveBtn.textContent = "Actualizar Propuesta";
      updateContractQuickLinks(editingSlug, isContractApproved);
    } else {
      editorModeLabel.textContent = "NUEVA PROPUESTA";
      editorHeading.textContent = "Crear Propuesta Comercial";
      slugInput.readOnly = false;
      editorQuickLinks.hidden = true;
      saveBtn.textContent = "Guardar Propuesta";
      updateContractQuickLinks(null, false);
    }
    updateSlugPreview();
  }

  function resetForm() {
    form.reset();
    clearStatus();
    dateInput.value = todayIso();
    document.getElementById("validity-days").value = "5";
    document.getElementById("payment-plan").value = "50/50";
    if (marketSelect) marketSelect.value = "VE";
    document.getElementById("diag-maturity").value = "";
    document.getElementById("diag-conclusion").value = "";
    renderFindings([{}, {}, {}]);
    renderTiers([
      { name: "Nivel 1 — Base", description: "", deliverables: [], priceUsd: "", recommended: false },
      { name: "Nivel 2 — Recomendado", description: "", deliverables: [], priceUsd: "", recommended: true },
      { name: "Nivel 3 — Integral", description: "", deliverables: [], priceUsd: "", recommended: false }
    ]);
    syncMarketUi(false);
    if (contractApprovedInput) contractApprovedInput.checked = false;
    if (contractJurisdictionInput) contractJurisdictionInput.value = "VE";
    if (contractDocInput) contractDocInput.value = "";
    if (contractLocationInput) contractLocationInput.value = "";
    if (contractDateInput) contractDateInput.value = "";
    if (contractEmailInput) contractEmailInput.value = "";
    if (contractPhoneInput) contractPhoneInput.value = "";
    if (contractPaymentMethodInput) contractPaymentMethodInput.value = "";
    refreshContractTierOptions(0);
    setEditingMode(null, null, false);
    highlightActiveListItem(null);
    syncClauseCheckboxes();
  }

  function highlightActiveListItem(slug) {
    var items = listEl.querySelectorAll(".proposal-list-item");
    for (var i = 0; i < items.length; i += 1) {
      items[i].classList.toggle("is-active", Boolean(slug) && items[i].getAttribute("data-slug") === slug);
    }
  }

  async function apiFetch(url, options) {
    var res = await fetch(url, options || {});
    if (res.status === 401) {
      window.location.reload();
      throw new Error("Sesión expirada.");
    }
    var data = await res.json().catch(function () { return {}; });
    return { res: res, data: data };
  }

  function fillForm(proposal) {
    document.getElementById("client-name").value = proposal.client?.name || "";
    document.getElementById("client-company").value = proposal.client?.company || "";
    document.getElementById("proposal-date").value = proposal.client?.date || todayIso();
    document.getElementById("validity-days").value = proposal.client?.validityDays || 15;

    document.getElementById("diag-title").value = proposal.diagnosis?.title || "";
    document.getElementById("diag-maturity").value = proposal.diagnosis?.maturityLevel || "";
    document.getElementById("diag-summary").value = proposal.diagnosis?.executiveSummary || "";
    document.getElementById("diag-conclusion").value = proposal.diagnosis?.conclusion || "";
    renderFindings(proposal.diagnosis?.findings || []);

    if (marketSelect) marketSelect.value = (proposal.quote && proposal.quote.market) || "VE";
    renderTiers(proposal.quote?.tiers || [{}]);
    syncMarketUi(false);
    document.getElementById("payment-plan").value = proposal.quote?.paymentPlan || "50/50";
    document.getElementById("bcv-rate").value = proposal.quote?.bcvRate || "";
    document.getElementById("delivery-estimate").value = proposal.quote?.deliveryEstimate || "";
    document.getElementById("quote-conditions").value = proposal.quote?.conditions || "";
    syncClauseCheckboxes();

    var contract = proposal.contract && typeof proposal.contract === "object" ? proposal.contract : {};
    if (contractApprovedInput) contractApprovedInput.checked = Boolean(contract.approved);
    if (contractJurisdictionInput) contractJurisdictionInput.value = contract.jurisdiction || "VE";
    if (contractDocInput) contractDocInput.value = contract.clientDocument || "";
    if (contractLocationInput) contractLocationInput.value = contract.clientLocation || "";
    if (contractDateInput) contractDateInput.value = contract.contractDate || "";
    if (contractEmailInput) contractEmailInput.value = contract.clientEmail || "";
    if (contractPhoneInput) contractPhoneInput.value = contract.clientPhone || "";
    if (contractPaymentMethodInput) contractPaymentMethodInput.value = contract.paymentMethod || "";
    refreshContractTierOptions(Number(contract.selectedTierIndex || 0));

    setEditingMode(proposal.slug, proposal.client?.company, Boolean(contract.approved));
    highlightActiveListItem(proposal.slug);
    clearStatus();
  }

  function renderProposalsList(items) {
    listEl.innerHTML = "";
    if (!items || !items.length) {
      listEl.innerHTML = '<p class="muted-note">Aún no hay propuestas guardadas. Completa el formulario para crear la primera.</p>';
      return;
    }

    for (var i = 0; i < items.length; i += 1) {
      (function (item) {
        var el = document.createElement("article");
        el.className = "proposal-list-item" + (editingSlug === item.slug ? " is-active" : "");
        el.setAttribute("data-slug", item.slug);

        var priceInfo = "";
        if (item.minPrice != null && item.maxPrice != null) {
          priceInfo = item.minPrice === item.maxPrice
            ? "$" + item.minPrice + " USD"
            : "$" + item.minPrice + " – $" + item.maxPrice + " USD";
        }

        var contractBadge = item.contractApproved
          ? '<span class="contract-status-badge">Contrato activo</span>'
          : "";
        var contractLinkBtn = item.contractApproved
          ? '<a class="mini-btn" href="/c/' + encodeURIComponent(item.slug) + '" target="_blank" rel="noopener noreferrer">Contrato ↗</a>'
          : "";

        el.innerHTML =
          '<div class="proposal-list-item__head">' +
            '<div class="proposal-list-item__title">' + escapeText(item.company || item.slug) + "</div>" +
            contractBadge +
          "</div>" +
          '<div class="proposal-list-item__meta">' +
            '<span class="proposal-list-item__slug">/p/' + escapeText(item.slug) + "</span>" +
            "<span>" + escapeText(item.clientName || "") + " · " + escapeText(item.date || "") + "</span>" +
            (priceInfo ? "<span>" + escapeText(priceInfo) + "</span>" : "") +
          "</div>" +
          '<div class="proposal-list-item__actions">' +
            '<button type="button" class="mini-btn js-edit">Editar</button>' +
            '<a class="mini-btn" href="/p/' + encodeURIComponent(item.slug) + '" target="_blank" rel="noopener noreferrer">Ver ↗</a>' +
            contractLinkBtn +
            '<button type="button" class="mini-btn js-copy">Copiar</button>' +
            '<button type="button" class="mini-btn mini-btn--danger js-delete">Eliminar</button>' +
          "</div>";

        el.querySelector(".js-edit").addEventListener("click", function () {
          loadProposal(item.slug);
        });

        el.querySelector(".js-copy").addEventListener("click", function () {
          var url = buildShortUrl(item.slug);
          var waText =
            "Hola " + (item.clientName || "") +
            ", te comparto el diagnóstico y la cotización formal preparada para " +
            (item.company || "tu marca") + ": " + url;
          copyText(waText, "Mensaje con enlace copiado para WhatsApp: " + url);
        });

        el.querySelector(".js-delete").addEventListener("click", function () {
          deleteProposal(item.slug, item.company);
        });

        listEl.appendChild(el);
      })(items[i]);
    }
  }

  async function loadList() {
    listEl.innerHTML = '<p class="muted-note">Cargando propuestas...</p>';
    try {
      var result = await apiFetch("/api/proposals");
      if (!result.res.ok || !result.data.ok) {
        listEl.innerHTML = '<p class="muted-note">' + escapeText(result.data.error || "Error al cargar la lista.") + "</p>";
        return;
      }
      renderProposalsList(result.data.proposals || []);
    } catch (err) {
      listEl.innerHTML = '<p class="muted-note">No se pudo conectar con el servidor.</p>';
    }
  }

  async function loadProposal(slug) {
    try {
      var result = await apiFetch("/api/proposals/" + encodeURIComponent(slug));
      if (!result.res.ok || !result.data.ok) {
        showStatus(result.data.error || "No se pudo abrir la propuesta.", "error");
        return;
      }
      fillForm(result.data.proposal);
    } catch (err) {
      showStatus("Error al consultar la propuesta.", "error");
    }
  }

  async function deleteProposal(slug, company) {
    var ok = window.confirm('¿Eliminar permanentemente la propuesta "' + (company || slug) + '" (/p/' + slug + ")?");
    if (!ok) return;

    try {
      var result = await apiFetch("/api/proposals/" + encodeURIComponent(slug), { method: "DELETE" });
      if (!result.res.ok || !result.data.ok) {
        showStatus(result.data.error || "No se pudo eliminar la propuesta.", "error");
        return;
      }
      if (editingSlug === slug) resetForm();
      showStatus('Propuesta "/p/' + slug + '" eliminada.', "success");
      loadList();
    } catch (err) {
      showStatus("Error al eliminar la propuesta.", "error");
    }
  }

  function buildPayload() {
    var slug = normalizeSlug(slugInput.value);
    return {
      slug: slug,
      client: {
        name: document.getElementById("client-name").value.trim(),
        company: document.getElementById("client-company").value.trim(),
        date: document.getElementById("proposal-date").value,
        validityDays: Number(document.getElementById("validity-days").value)
      },
      diagnosis: {
        title: document.getElementById("diag-title").value.trim(),
        maturityLevel: document.getElementById("diag-maturity").value,
        executiveSummary: document.getElementById("diag-summary").value.trim(),
        findings: collectFindings(),
        conclusion: document.getElementById("diag-conclusion").value.trim()
      },
      quote: {
        market: getCurrentMarket(),
        tiers: collectTiers(),
        paymentPlan: document.getElementById("payment-plan").value,
        bcvRate: document.getElementById("bcv-rate").value.trim() ? Number(document.getElementById("bcv-rate").value) : null,
        deliveryEstimate: document.getElementById("delivery-estimate").value.trim(),
        conditions: document.getElementById("quote-conditions").value.trim()
      },
      contract: {
        approved: Boolean(contractApprovedInput && contractApprovedInput.checked),
        selectedTierIndex: Number(contractTierSelect ? contractTierSelect.value : 0),
        jurisdiction: contractJurisdictionInput ? contractJurisdictionInput.value : "VE",
        clientDocument: contractDocInput ? contractDocInput.value.trim() : "",
        clientLocation: contractLocationInput ? contractLocationInput.value.trim() : "",
        contractDate: contractDateInput ? contractDateInput.value : "",
        clientEmail: contractEmailInput ? contractEmailInput.value.trim() : "",
        clientPhone: contractPhoneInput ? contractPhoneInput.value.trim() : "",
        paymentMethod: contractPaymentMethodInput ? contractPaymentMethodInput.value.trim() : ""
      }
    };
  }

  form.addEventListener("submit", async function (e) {
    e.preventDefault();
    clearStatus();

    var payload = buildPayload();
    var isEdit = Boolean(editingSlug);
    var url = isEdit ? "/api/proposals/" + encodeURIComponent(editingSlug) : "/api/proposals";
    var method = isEdit ? "PUT" : "POST";

    saveBtn.disabled = true;
    saveBtn.textContent = isEdit ? "Actualizando..." : "Guardando...";

    try {
      var result = await apiFetch(url, {
        method: method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (!result.res.ok || !result.data.ok) {
        var msg = Array.isArray(result.data.errors)
          ? result.data.errors.join(" ")
          : result.data.error || "No se pudo guardar la propuesta.";
        showStatus(msg, "error");
        return;
      }

      var saved = result.data.proposal;
      var approved = Boolean(saved.contract && saved.contract.approved);
      setEditingMode(saved.slug, saved.client?.company, approved);
      showStatus(
        approved
          ? "Propuesta guardada y contrato habilitado: " + window.location.origin + "/c/" + saved.slug
          : "Propuesta guardada correctamente. Enlace listo: " + buildShortUrl(saved.slug),
        "success"
      );
      loadList();
    } catch (err) {
      showStatus("Error de conexión al guardar la propuesta.", "error");
    } finally {
      saveBtn.disabled = false;
      saveBtn.textContent = editingSlug ? "Actualizar Propuesta" : "Guardar Propuesta";
    }
  });

  slugInput.addEventListener("input", updateSlugPreview);
  if (marketSelect) {
    marketSelect.addEventListener("change", function () {
      var market = getCurrentMarket();
      if (contractJurisdictionInput) {
        contractJurisdictionInput.value = market;
      }
      syncMarketUi(true);
    });
  }
  addFindingBtn.addEventListener("click", function () {
    if (findingsContainer.children.length >= maxFindings) return;
    findingsContainer.appendChild(createFindingCard({}, findingsContainer.children.length));
    refreshFindingTitles();
  });
  addTierBtn.addEventListener("click", function () {
    if (tiersContainer.children.length >= maxTiers) return;
    tiersContainer.appendChild(createTierCard({}, tiersContainer.children.length));
    refreshTierTitles();
  });
  resetBtn.addEventListener("click", resetForm);
  newBtn.addEventListener("click", resetForm);
  refreshBtn.addEventListener("click", loadList);

  editorCopyWaBtn.addEventListener("click", function () {
    if (!editingSlug) return;
    var clientName = document.getElementById("client-name").value.trim();
    var company = document.getElementById("client-company").value.trim();
    var url = buildShortUrl(editingSlug);
    var waText =
      "Hola " + clientName +
      ", te comparto el diagnóstico y la cotización formal preparada para " +
      (company || "tu marca") + ": " + url;
    copyText(waText, "Enlace y mensaje copiados para WhatsApp.");
  });

  if (editorCopyContractBtn) {
    editorCopyContractBtn.addEventListener("click", function () {
      if (!editingSlug) return;
      var clientName = document.getElementById("client-name").value.trim();
      var company = document.getElementById("client-company").value.trim();
      var url = window.location.origin + "/c/" + editingSlug;
      var waText =
        "Hola " + clientName +
        ", con la propuesta aprobada te comparto el Contrato de Prestación de Servicios para " +
        (company || "tu marca") + ": " + url;
      copyText(waText, "Enlace del contrato copiado para WhatsApp: " + url);
    });
  }

  logoutBtn.addEventListener("click", async function () {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.reload();
  });

  // Inicialización
  renderClauseCheckboxes();
  if (conditionsInput) {
    conditionsInput.addEventListener("input", syncClauseCheckboxes);
  }
  resetForm();
  loadList();
})();
