/**
 * ISAAC FORJA — Controlador Compartido de Briefs Privados
 * Garantiza que cada formulario abra siempre en blanco y envíe las respuestas al correo del estudio.
 */
(function () {
  "use strict";

  function clearForm(form) {
    if (!form) return;
    form.reset();
    form.querySelectorAll("input, textarea, select").forEach(function (field) {
      if (field.type === "hidden" || field.type === "submit") return;
      if (field.tagName === "SELECT") {
        field.selectedIndex = 0;
      } else {
        field.value = "";
      }
    });
  }

  function buildPlainSummary(serviceName, formData) {
    var lines = ["BRIEF PRIVADO — " + serviceName, ""];
    formData.forEach(function (value, key) {
      if (key.indexOf("_") === 0) return;
      var text = String(value || "").trim();
      if (text) {
        lines.push(key + ": " + text);
      }
    });
    return lines.join("\n");
  }

  function initBriefForm() {
    var form = document.querySelector("[data-brief-form]");
    if (!form) return;

    clearForm(form);
    window.addEventListener("pageshow", function () {
      clearForm(form);
    });

    var submitBtn = form.querySelector('button[type="submit"]');
    var statusBox = document.getElementById("brief-status");
    var serviceName = form.getAttribute("data-service-name") || "Servicio ISAAC FORJA";

    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      var config = window.ISAAC_FORJA_CONFIG || {};
      var targetEmail = config.briefEmail || "isaacsantanaparra23@gmail.com";
      var phone = (config.whatsappPhone || "584126479197").replace(/[^\d]/g, "");
      var formData = new FormData(form);
      formData.append("_subject", "Nuevo Brief Privado: " + serviceName);
      formData.append("_template", "table");
      formData.append("_captcha", "false");

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Enviando Brief...";
      }

      fetch("https://formsubmit.co/ajax/" + encodeURIComponent(targetEmail), {
        method: "POST",
        headers: { Accept: "application/json" },
        body: formData
      })
        .then(function (res) {
          if (!res.ok) throw new Error("HTTP " + res.status);
          return res.json();
        })
        .then(function () {
          if (statusBox) {
            statusBox.classList.remove("is-error");
            statusBox.classList.add("is-visible");
            statusBox.innerHTML =
              "<strong>Brief enviado correctamente.</strong><span>Gracias. Ya recibí tus respuestas para iniciar la siguiente fase de tu proyecto.</span>";
          }
          clearForm(form);
        })
        .catch(function () {
          var summary = buildPlainSummary(serviceName, formData);
          var waUrl = "https://wa.me/" + phone + "?text=" + encodeURIComponent(summary);
          if (statusBox) {
            statusBox.classList.add("is-visible", "is-error");
            statusBox.innerHTML =
              "<strong>No se pudo completar el envío automático por correo en este momento.</strong>" +
              '<span>Puedes enviarlo directo por WhatsApp haciendo clic aquí: <a class="btn btn--primary btn--compact" href="' +
              waUrl +
              '" target="_blank" rel="noopener noreferrer">Enviar Brief por WhatsApp →</a></span>';
          }
        })
        .finally(function () {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = "Enviar Brief al Estudio →";
          }
        });
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initBriefForm);
  } else {
    initBriefForm();
  }
})();
