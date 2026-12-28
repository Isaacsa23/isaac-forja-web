/**
 * ISAAC FORJA — Mini-Diagnóstico Visual por Cliente (reutilizable vía JSON)
 * Soporta /diagnostico/?c=<slug> y el lightbox en /diagnostico/<slug> (SSR).
 */
(function () {
  "use strict";

  var WHATSAPP_NUMBER = "584126479197";

  function escapeText(value) {
    var div = document.createElement("div");
    div.textContent = value == null ? "" : String(value);
    return div.innerHTML;
  }

  function safeUrl(value) {
    if (typeof value !== "string") return "#";
    var trimmed = value.trim();
    if (
      trimmed.indexOf("https://") === 0 ||
      trimmed.indexOf("http://") === 0 ||
      trimmed.indexOf("/") === 0
    ) {
      return trimmed;
    }
    return "#";
  }

  function initLightbox() {
    var box = document.getElementById("md-lightbox");
    var img = document.getElementById("md-lightbox-img");
    if (!box || !img) return;

    function openBox(src, alt) {
      if (!src) return;
      img.src = src;
      img.alt = alt || "Evidencia visual ampliada";
      box.hidden = false;
      document.body.style.overflow = "hidden";
    }

    function closeBox() {
      if (box.hidden) return;
      box.hidden = true;
      img.removeAttribute("src");
      document.body.style.overflow = "";
    }

    document.addEventListener("click", function (e) {
      var shotBtn = e.target.closest(".js-md-zoom");
      if (shotBtn) {
        openBox(
          shotBtn.getAttribute("data-zoom-src") || "",
          shotBtn.getAttribute("data-zoom-alt") || ""
        );
        return;
      }
      if (e.target.closest(".js-md-close")) {
        closeBox();
      }
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeBox();
    });
  }

  function renderNotFound(root, msg) {
    root.innerHTML =
      '<section class="md-state">' +
        '<span class="md-bridge__eyebrow">ERROR 404 · ISAAC FORJA</span>' +
        "<h1>Diagnóstico no encontrado</h1>" +
        "<p>" + escapeText(msg || "Este enlace no existe o ya no se encuentra disponible.") + "</p>" +
        '<a class="md-cta-btn" href="https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent("Hola Isaac, no pude abrir mi diagnóstico visual rápido.") + '" target="_blank" rel="noopener noreferrer">Solicitar propuesta de corrección</a>' +
      "</section>";
  }

  function renderDiagnosis(root, data) {
    var brand = data.brand || "Cliente";
    var date = data.date || "";
    var summary = data.summary || "3 puntos de fricción detectados en su recorrido móvil actual.";
    var items = Array.isArray(data.items) ? data.items.slice(0, 3) : [];
    var bridge = data.bridgeCase || {};
    var waMessage =
      data.whatsappMessage ||
      "Hola Isaac, revisé el diagnóstico visual rápido de " + brand + " y quiero solicitar una propuesta de corrección.";
    var waHref = "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(waMessage);

    document.title = "Diagnóstico visual rápido — " + brand + " | ISAAC FORJA";

    var cardsHtml = items
      .map(function (item, idx) {
        var num = "0" + (idx + 1);
        var src = safeUrl(item.image);
        var alt = item.imageAlt || "Captura de evidencia " + num + " de " + brand;
        var phaseBadge = item.phase
          ? '<span class="md-phase-tag">' + escapeText(item.phase) + "</span>"
          : "";
        return (
          '<article class="md-card">' +
            '<div class="md-card__head">' +
              '<span class="md-card__num">' + num + "</span>" +
              '<div class="md-card__meta">' +
                phaseBadge +
                '<span class="md-card__label">' + escapeText(item.label || "Punto de fricción") + "</span>" +
              "</div>" +
            "</div>" +
            '<button type="button" class="md-shot-btn js-md-zoom" data-zoom-src="' + escapeText(src) + '" data-zoom-alt="' + escapeText(alt) + '" aria-label="Ampliar captura ' + num + '">' +
              '<img src="' + escapeText(src) + '" alt="' + escapeText(alt) + '" loading="' + (idx === 0 ? "eager" : "lazy") + '" decoding="async" />' +
              '<span class="md-shot-hint">Tocar para ampliar</span>' +
            "</button>" +
            '<div class="md-card__rows">' +
              '<div class="md-row">' +
                '<span class="md-row__key">Qué ocurre</span>' +
                '<p class="md-row__text">' + escapeText(item.whatHappens || "") + "</p>" +
              "</div>" +
              '<div class="md-row">' +
                '<span class="md-row__key">Impacto comercial</span>' +
                '<p class="md-row__text">' + escapeText(item.impact || "") + "</p>" +
              "</div>" +
            "</div>" +
          "</article>"
        );
      })
      .join("");

    var bridgeHtml = bridge.name
      ? '<section class="md-bridge" aria-label="Caso de respaldo">' +
          '<span class="md-bridge__eyebrow">Caso puente de respaldo</span>' +
          '<a class="md-bridge__card" href="' + escapeText(safeUrl(bridge.url || "/#casos-de-estudio")) + '" target="_blank" rel="noopener noreferrer">' +
            "<div>" +
              '<span class="md-bridge__name">' + escapeText(bridge.name) + "</span>" +
              '<span class="md-bridge__note">' + escapeText(bridge.note || "Ver referencia de identidad y sistema visual.") + "</span>" +
            "</div>" +
            '<span class="md-bridge__arrow" aria-hidden="true">↗</span>' +
          "</a>" +
        "</section>"
      : "";

    root.innerHTML =
      '<header class="md-header">' +
        '<div class="md-header__top">' +
          '<img class="md-logo" src="/assets/img/logo-horizontal-light.png" alt="ISAAC FORJA" width="112" height="24" />' +
          '<span class="md-date">' + escapeText(date) + "</span>" +
        "</div>" +
        '<span class="md-eyebrow">Diagnóstico visual rápido</span>' +
        '<h1 class="md-title">Diagnóstico visual rápido — ' + escapeText(brand) + "</h1>" +
        '<p class="md-byline">Preparado por Isaac Santana · ISAAC FORJA</p>' +
        '<p class="md-summary-line">' + escapeText(summary) + "</p>" +
      "</header>" +
      '<aside class="md-scope-note" aria-label="Alcance del mini-diagnóstico">' +
        "<p><strong>Mini-diagnóstico inicial:</strong> Esta vista resume 3 puntos de fricción detectados en un recorrido rápido. Al avanzar a la fase de propuesta y cotización, cada punto se amplía a fondo con el plan de corrección, alcances y tiempos.</p>" +
      "</aside>" +
      '<section class="md-cards" aria-label="Puntos de fricción detectados">' +
        cardsHtml +
      "</section>" +
      bridgeHtml +
      '<section class="md-cta-block">' +
        '<a class="md-cta-btn" href="' + escapeText(waHref) + '" target="_blank" rel="noopener noreferrer">Solicitar propuesta de corrección</a>' +
        '<p class="md-footer-note">Documento privado no indexado · ISAAC FORJA</p>' +
      "</section>";
  }

  initLightbox();

  var root = document.getElementById("diag-root");
  if (!root || root.getAttribute("data-ssr") === "true") return;

  var params = new URLSearchParams(window.location.search);
  var rawSlug = (params.get("c") || "").trim().toLowerCase();
  if (!/^[a-z0-9][a-z0-9-]{1,60}$/.test(rawSlug)) {
    renderNotFound(root, "Falta el identificador del cliente en la URL.");
    return;
  }

  fetch("/diagnostico/data/" + encodeURIComponent(rawSlug) + ".json", { cache: "no-store" })
    .then(function (res) {
      if (!res.ok) throw new Error("not_found");
      return res.json();
    })
    .then(function (data) {
      renderDiagnosis(root, data);
    })
    .catch(function () {
      renderNotFound(root, "No se encontró el diagnóstico solicitado.");
    });
})();
