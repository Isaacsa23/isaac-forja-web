/**
 * PLANTILLA REUTILIZABLE — Motion Ligero (Vanilla JS, 0 dependencias)
 * - IntersectionObserver para [data-reveal], [data-text-reveal] y [data-rule-reveal]
 * - Botón magnético sutil en CTAs principales
 */
(function () {
  "use strict";

  function initReveal() {
    document.querySelectorAll("main h1, main section:not(#inicio) h2, footer h2").forEach(function (h) {
      if (!h.hasAttribute("data-text-reveal")) h.setAttribute("data-text-reveal", "");
    });
    document.querySelectorAll(".section-header").forEach(function (r) {
      if (!r.hasAttribute("data-rule-reveal")) r.setAttribute("data-rule-reveal", "");
    });

    var els = document.querySelectorAll("[data-reveal], [data-text-reveal], [data-rule-reveal]");
    if (!els.length) return;

    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || !("IntersectionObserver" in window)) {
      els.forEach(function (el) { el.classList.add("is-visible"); });
      return;
    }

    document.querySelectorAll("#inicio [data-text-reveal], #inicio [data-reveal]").forEach(function (el) {
      el.classList.add("is-visible");
    });

    var io = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -4% 0px", threshold: 0.02 });

    els.forEach(function (el) {
      if (!el.classList.contains("is-visible")) io.observe(el);
    });
  }

  function initMagneticButtons(selector) {
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var fine = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (reduced || !fine) return;

    document.querySelectorAll(selector || ".hero-actions .btn--primary, .cta-band .btn--primary").forEach(function (btn) {
      btn.addEventListener("mousemove", function (ev) {
        var r = btn.getBoundingClientRect();
        var dx = Math.max(-8, Math.min(8, (ev.clientX - (r.left + r.width / 2)) * 0.16));
        var dy = Math.max(-6, Math.min(6, (ev.clientY - (r.top + r.height / 2)) * 0.18));
        btn.style.transform = "translate3d(" + dx.toFixed(1) + "px, " + dy.toFixed(1) + "px, 0)";
      });
      btn.addEventListener("mouseleave", function () {
        btn.style.transform = "";
      });
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () { initReveal(); initMagneticButtons(); });
  } else {
    initReveal();
    initMagneticButtons();
  }
})();
