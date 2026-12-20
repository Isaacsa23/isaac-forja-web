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
      "Hola Isaac. Me interesa cotizar el servicio de Diseño de Logotipo (2 propuestas conceptuales y entregables finales). Mi negocio se dedica a: ",
    sistema:
      "Hola Isaac. Me interesa cotizar Identidad Visual / Refrescamiento Visual (propuesta integral con Manual de Marca). Mi negocio se dedica a: ",
    branding:
      "Hola Isaac. Quiero solicitar cotización para un proyecto de Branding Integral / Rebranding. Mi empresa es: ",
    social:
      "Hola Isaac. Me interesa cotizar Estrategia + Sistema Visual para Redes (lote cerrado sin gestión mensual). Quedo atento a tu disponibilidad.",
    web:
      "Hola Isaac. Me interesa cotizar un Activo Web de Conversión (Hub de Enlaces, Landing Page o Catálogo Digital). Mi objetivo es: ",
    sticky:
      "Hola Isaac. Estuve revisando tu portafolio desde el celular y quiero cotizar un proyecto para mi negocio.",
    footer:
      "Hola Isaac. Mi negocio creció y necesito actualizar nuestra imagen con criterio profesional. Me gustaría solicitar una cotización."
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
