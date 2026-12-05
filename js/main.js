/**
 * ISAAC FORJA — Inicializador Principal
 */
(function () {
  "use strict";

  function bootstrap() {
    if (!window.ISAAC_FORJA) return;
    if (typeof window.ISAAC_FORJA.initWhatsAppLinks === "function") {
      window.ISAAC_FORJA.initWhatsAppLinks();
    }
    if (typeof window.ISAAC_FORJA.initUI === "function") {
      window.ISAAC_FORJA.initUI();
    }
    if (typeof window.ISAAC_FORJA.initSnow === "function") {
      window.ISAAC_FORJA.initSnow();
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootstrap);
  } else {
    bootstrap();
  }
})();
