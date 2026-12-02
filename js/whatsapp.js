/**
 * ISAAC FORJA — Motor de Enlaces Parametrizados para WhatsApp Business
 * Genera URLs https://wa.me/584126479197?text=<MENSAJE_CODIFICADO> según intención comercial.
 */
(function () {
  "use strict";

  var DEFAULT_WHATSAPP_PHONE = "584126479197";

  var MESSAGES = {
    header:
      "Hola Isaac. Visité el sitio web de ISAAC FORJA y quiero iniciar un proyecto de identidad visual para mi empresa. ¿Podemos agendar una evaluación inicial?",
    hero:
      "Hola Isaac. Quiero cotizar un proyecto de identidad visual a medida para mi empresa y dejar atrás la imagen improvisada. ¿Qué datos necesitas para el diagnóstico?",
    logotipo:
      "Hola Isaac. Me interesa cotizar el servicio de Diseño de Logotipo (propuestas conceptuales justificadas y entregables vectoriales). Mi negocio se dedica a: ",
    sistema:
      "Hola Isaac. Me interesa cotizar el Sistema de Identidad Visual a Medida (Servicio Estrella) para estructurar la imagen comercial de mi empresa. Mi rubro es: ",
    branding:
      "Hola Isaac. Quiero solicitar cotización para un proyecto de Branding Estratégico (mapeo de mercado, plataforma de marca y sistema aplicado). Mi empresa es: ",
    social:
      "Hola Isaac. Me interesa cotizar el servicio de Social Media Estratégico (auditoría, dirección de arte y piezas comerciales). Quedo atento a tu disponibilidad.",
    footer:
      "Hola Isaac. Mi negocio creció y necesito actualizar nuestra infraestructura visual con criterio profesional. Me gustaría solicitar una cotización."
  };

  function sanitizePhone(rawPhone) {
    if (!rawPhone || typeof rawPhone !== "string") return "";
    return rawPhone.replace(/[^\d]/g, "");
  }

  function buildWhatsAppUrl(intentKey) {
    var config = window.ISAAC_FORJA_CONFIG || {};
    var phone = sanitizePhone(config.whatsappPhone) || DEFAULT_WHATSAPP_PHONE;
    var message = MESSAGES[intentKey] || MESSAGES.hero;
    var encoded = encodeURIComponent(message);
    return "https://wa.me/" + phone + "?text=" + encoded;
  }

  function initWhatsAppLinks() {
    var triggers = document.querySelectorAll("[data-wa-intent]");
    triggers.forEach(function (link) {
      var intent = link.getAttribute("data-wa-intent") || "hero";
      link.setAttribute("href", buildWhatsAppUrl(intent));
      link.setAttribute("target", "_blank");
      link.setAttribute("rel", "noopener noreferrer");
    });

    var config = window.ISAAC_FORJA_CONFIG || {};
    var socialMap = {
      instagram: config.instagramUrl,
      behance: config.behanceUrl,
      linkedin: config.linkedinUrl
    };

    Object.keys(socialMap).forEach(function (network) {
      var url = socialMap[network];
      if (!url) return;
      document.querySelectorAll('[data-social="' + network + '"]').forEach(function (el) {
        el.setAttribute("href", url);
        if (url !== "#") {
          el.setAttribute("target", "_blank");
          el.setAttribute("rel", "noopener noreferrer");
        } else {
          el.removeAttribute("target");
          el.removeAttribute("rel");
          el.addEventListener("click", function (ev) {
            ev.preventDefault();
          });
        }
      });
    });
  }

  window.ISAAC_FORJA = window.ISAAC_FORJA || {};
  window.ISAAC_FORJA.initWhatsAppLinks = initWhatsAppLinks;
})();
