/**
 * ISAAC FORJA — Flujo en 2 etapas, barra de progreso, verificación de scroll,
 * tracking GTM (dataLayer) y exportación limpia PDF para /p/:slug
 */
(function () {
  "use strict";

  var body = document.body;
  var slug = body ? body.getAttribute("data-proposal-slug") || "" : "";

  var diagSection = document.getElementById("diagnostico");
  var quoteSection = document.getElementById("cotizacion-formal");
  var sentinel = document.getElementById("diag-end-sentinel");
  var unlockGate = document.getElementById("diag-unlock-gate");
  var unlockStatus = document.getElementById("diag-unlock-status");
  var unlockHint = document.getElementById("diag-unlock-hint");
  var goToQuoteBtn = document.getElementById("btn-go-to-quote");
  var backToDiagBtn = document.getElementById("btn-back-to-diagnosis");
  var progressBar = document.getElementById("reading-progress-bar");
  var progressLabel = document.getElementById("reading-progress-label");
  var stageIndicator = document.getElementById("stage-indicator");

  var diagnosisCompleted = false;
  var currentStage = "diagnosis";

  window.dataLayer = window.dataLayer || [];

  function pushEvent(eventName) {
    if (!slug) return;
    window.dataLayer.push({
      event: eventName,
      proposal_slug: slug
    });
  }

  // 1. Evento inicial al abrir /p/:slug
  pushEvent("view_proposal");

  function unlockQuoteGate() {
    if (diagnosisCompleted) return;
    diagnosisCompleted = true;

    if (unlockGate) {
      unlockGate.setAttribute("data-unlocked", "true");
    }
    if (unlockStatus) {
      unlockStatus.textContent = "LECTURA VERIFICADA";
    }
    if (unlockHint) {
      unlockHint.textContent = "Has revisado el diagnóstico completo. Ya puedes pasar a la cotización formal.";
    }
    if (goToQuoteBtn) {
      goToQuoteBtn.disabled = false;
      goToQuoteBtn.setAttribute("aria-disabled", "false");
      goToQuoteBtn.classList.add("is-unlocked");
    }

    if (progressBar) progressBar.style.width = "100%";
    if (progressLabel) progressLabel.textContent = "100% leído";

    pushEvent("diagnosis_completed");
  }

  function updateReadingProgress() {
    if (currentStage !== "diagnosis" || !diagSection) return;

    var doc = document.documentElement;
    var scrollTop = window.scrollY || doc.scrollTop || 0;
    var maxScroll = Math.max(0, diagSection.offsetTop + diagSection.offsetHeight - window.innerHeight);
    var pct = 100;

    if (maxScroll > 20) {
      pct = Math.min(100, Math.max(0, Math.round((scrollTop / maxScroll) * 100)));
    }

    var displayedPct = diagnosisCompleted ? 100 : pct;
    if (progressBar) progressBar.style.width = displayedPct + "%";
    if (progressLabel) progressLabel.textContent = displayedPct + "% leído";

    // Respaldo por porcentaje de scroll (>= 96%)
    if (!diagnosisCompleted && pct >= 96) {
      unlockQuoteGate();
    }
  }

  // 2. IntersectionObserver sobre el marcador de fin de diagnóstico
  if (sentinel && "IntersectionObserver" in window) {
    var observer = new IntersectionObserver(
      function (entries) {
        for (var i = 0; i < entries.length; i += 1) {
          if (entries[i].isIntersecting) {
            unlockQuoteGate();
            observer.disconnect();
            break;
          }
        }
      },
      { root: null, threshold: 0.1 }
    );
    observer.observe(sentinel);
  }

  window.addEventListener("scroll", updateReadingProgress, { passive: true });
  window.addEventListener("resize", updateReadingProgress, { passive: true });
  updateReadingProgress();

  // 3. Cambio de etapa: Diagnóstico <-> Cotización
  function showQuoteStage() {
    if (!diagnosisCompleted) return;
    currentStage = "quote";
    if (body) body.setAttribute("data-stage", "quote");
    if (diagSection) {
      diagSection.classList.add("is-stage-hidden");
      diagSection.hidden = true;
    }
    if (quoteSection) {
      quoteSection.classList.remove("is-stage-hidden");
      quoteSection.hidden = false;
    }
    if (stageIndicator) stageIndicator.textContent = "ETAPA 02 · COTIZACIÓN";
    if (progressBar) progressBar.style.width = "100%";
    if (progressLabel) progressLabel.textContent = "100% leído";

    pushEvent("view_quote");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function showDiagnosisStage() {
    currentStage = "diagnosis";
    if (body) body.setAttribute("data-stage", "diagnosis");
    if (quoteSection) {
      quoteSection.classList.add("is-stage-hidden");
      quoteSection.hidden = true;
    }
    if (diagSection) {
      diagSection.classList.remove("is-stage-hidden");
      diagSection.hidden = false;
    }
    if (stageIndicator) stageIndicator.textContent = "ETAPA 01 · DIAGNÓSTICO";
    updateReadingProgress();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  if (goToQuoteBtn) {
    goToQuoteBtn.addEventListener("click", showQuoteStage);
  }
  if (backToDiagBtn) {
    backToDiagBtn.addEventListener("click", showDiagnosisStage);
  }

  // 4. Descarga de Cotización PDF (solo Etapa 2 vía @media print)
  var printButtons = document.querySelectorAll(".js-download-pdf");
  for (var i = 0; i < printButtons.length; i += 1) {
    printButtons[i].addEventListener("click", function () {
      pushEvent("download_quote_pdf");
      window.print();
    });
  }

  // 5. Lightbox / zoom para capturas de evidencia visual (solo Etapa 1)
  var lightbox = document.getElementById("evidence-lightbox");
  var lightboxImg = document.getElementById("evidence-lightbox-img");
  var lightboxCaption = document.getElementById("evidence-lightbox-caption");
  var zoomButtons = document.querySelectorAll(".js-evidence-zoom");
  var closeTargets = document.querySelectorAll(".js-lightbox-close");
  var lastFocusedEl = null;

  function openLightbox(src, caption, triggerEl) {
    if (!lightbox || !lightboxImg || !src) return;
    lastFocusedEl = triggerEl || document.activeElement;
    lightboxImg.src = src;
    lightboxImg.alt = caption || "Captura de evidencia visual ampliada";
    if (lightboxCaption) {
      if (caption) {
        lightboxCaption.textContent = caption;
        lightboxCaption.hidden = false;
      } else {
        lightboxCaption.textContent = "";
        lightboxCaption.hidden = true;
      }
    }
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    var closeBtn = lightbox.querySelector(".evidence-lightbox__close");
    if (closeBtn) closeBtn.focus();
  }

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    if (lightboxImg) lightboxImg.removeAttribute("src");
    document.body.style.overflow = "";
    if (lastFocusedEl && typeof lastFocusedEl.focus === "function") {
      lastFocusedEl.focus();
    }
  }

  for (var j = 0; j < zoomButtons.length; j += 1) {
    zoomButtons[j].addEventListener("click", function () {
      openLightbox(
        this.getAttribute("data-zoom-src") || "",
        this.getAttribute("data-zoom-caption") || "",
        this
      );
    });
  }

  for (var k = 0; k < closeTargets.length; k += 1) {
    closeTargets[k].addEventListener("click", closeLightbox);
  }

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && lightbox && !lightbox.hidden) {
      closeLightbox();
    }
  });
})();
