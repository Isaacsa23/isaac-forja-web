/**
 * ISAAC FORJA — Controlador Compartido de Briefs Privados
 * - Abre siempre en blanco para cada cliente nuevo
 * - Validación estricta de obligatoriedad con scroll a la primera pregunta faltante
 * - Lógica condicional (Brief 04 Manual de Marca)
 * - Validación de archivos de imagen (extensión + MIME real JPG/PNG/WEBP, máx. 10 MB c/u, máx. 5 archivos)
 * - Protección anti-spam (honeypot + cooldown de 30s) y renderizado seguro sin innerHTML dinámico
 * - Envío al correo configurado en config.example.js
 */
(function () {
  "use strict";

  var MAX_FILE_BYTES = 10 * 1024 * 1024; // 10 MB
  var MAX_FILES = 5;
  var ALLOWED_EXTS = [".jpg", ".jpeg", ".png", ".webp"];
  var ALLOWED_MIMES = ["image/jpeg", "image/png", "image/webp"];
  var SUBMIT_COOLDOWN_MS = 30000;
  var lastSuccessAt = 0;

  function clearForm(form) {
    if (!form) return;
    form.reset();
    form.querySelectorAll("input, textarea, select").forEach(function (field) {
      if (field.type === "hidden" || field.type === "submit") return;
      if (field.type === "checkbox" || field.type === "radio") {
        field.checked = false;
      } else if (field.type === "file") {
        field.value = "";
      } else if (field.tagName === "SELECT") {
        field.selectedIndex = 0;
      } else {
        field.value = "";
      }
    });
    form.querySelectorAll(".brief-field.has-error").forEach(function (box) {
      box.classList.remove("has-error");
    });
    form.querySelectorAll(".brief-file-list").forEach(function (el) {
      el.textContent = "";
    });
  }

  function isFieldVisible(el) {
    if (!el) return false;
    return !el.closest("[hidden]");
  }

  function setFieldError(fieldBox, message) {
    if (!fieldBox) return;
    fieldBox.classList.add("has-error");
    var errEl = fieldBox.querySelector(".brief-field__error");
    if (errEl && message) {
      errEl.textContent = message;
    }
  }

  function clearFieldError(fieldBox) {
    if (!fieldBox) return;
    fieldBox.classList.remove("has-error");
  }

  function renderStatus(statusBox, isError, titleText, bodyText, actionUrl, actionLabel) {
    if (!statusBox) return;
    statusBox.textContent = "";
    statusBox.classList.add("is-visible");
    statusBox.classList.toggle("is-error", Boolean(isError));

    var strong = document.createElement("strong");
    strong.textContent = titleText;
    statusBox.appendChild(strong);

    var span = document.createElement("span");
    span.textContent = bodyText;
    if (actionUrl && actionLabel) {
      span.appendChild(document.createTextNode(" "));
      var link = document.createElement("a");
      link.className = "btn btn--primary btn--compact";
      link.href = actionUrl;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = actionLabel;
      span.appendChild(link);
    }
    statusBox.appendChild(span);
  }

  function validateFileInput(input) {
    var fieldBox = input.closest(".brief-field");
    var listEl = fieldBox ? fieldBox.querySelector(".brief-file-list") : null;
    var files = input.files ? Array.prototype.slice.call(input.files) : [];

    if (!files.length) {
      if (listEl) listEl.textContent = "";
      clearFieldError(fieldBox);
      return true;
    }

    if (files.length > MAX_FILES) {
      input.value = "";
      if (listEl) listEl.textContent = "";
      setFieldError(fieldBox, "Puedes subir máximo " + MAX_FILES + " imágenes por envío.");
      return false;
    }

    var names = [];
    for (var i = 0; i < files.length; i++) {
      var file = files[i];
      var lower = file.name.toLowerCase();
      var validExt = ALLOWED_EXTS.some(function (ext) {
        return lower.endsWith(ext);
      });
      var validMime = !file.type || ALLOWED_MIMES.indexOf(file.type.toLowerCase()) !== -1;

      if (!validExt || !validMime) {
        input.value = "";
        if (listEl) listEl.textContent = "";
        setFieldError(fieldBox, "Formato no permitido (" + file.name + "). Usa solo JPG, PNG o WEBP.");
        return false;
      }
      if (file.size > MAX_FILE_BYTES) {
        input.value = "";
        if (listEl) listEl.textContent = "";
        setFieldError(
          fieldBox,
          'El archivo "' + file.name + '" supera el límite de 10 MB. Envíalo por WhatsApp.'
        );
        return false;
      }
      names.push(file.name + " (" + (file.size / (1024 * 1024)).toFixed(2) + " MB)");
    }

    clearFieldError(fieldBox);
    if (listEl) {
      listEl.textContent = "Seleccionados: " + names.join(" · ");
    }
    return true;
  }

  function validateForm(form) {
    var firstInvalidBox = null;
    var firstInvalidControl = null;

    var fields = form.querySelectorAll(".brief-field");
    fields.forEach(function (box) {
      if (!isFieldVisible(box)) {
        clearFieldError(box);
        return;
      }

      var fileInput = box.querySelector('input[type="file"]');
      if (fileInput && !validateFileInput(fileInput)) {
        if (!firstInvalidBox) {
          firstInvalidBox = box;
          firstInvalidControl = fileInput;
        }
        return;
      }

      if (box.getAttribute("data-required") !== "true") {
        clearFieldError(box);
        return;
      }

      var groupType = box.getAttribute("data-required-group");
      var isValid = true;
      var targetControl = null;

      if (groupType === "checkbox" || groupType === "radio") {
        var inputs = box.querySelectorAll('input[type="' + groupType + '"]');
        targetControl = inputs[0] || null;
        isValid = Array.prototype.some.call(inputs, function (inp) {
          return inp.checked;
        });
      } else {
        targetControl = box.querySelector("input, textarea, select");
        if (targetControl) {
          isValid = String(targetControl.value || "").trim().length > 0;
        }
      }

      if (!isValid) {
        setFieldError(box, "Esta pregunta es obligatoria.");
        if (!firstInvalidBox) {
          firstInvalidBox = box;
          firstInvalidControl = targetControl;
        }
      } else {
        clearFieldError(box);
      }
    });

    if (firstInvalidBox) {
      firstInvalidBox.scrollIntoView({ behavior: "smooth", block: "center" });
      if (firstInvalidControl && typeof firstInvalidControl.focus === "function") {
        try {
          firstInvalidControl.focus({ preventScroll: true });
        } catch (_) {}
      }
      return false;
    }
    return true;
  }

  function initConditionalLogic(form) {
    var brandManualRadios = form.querySelectorAll('input[name="¿Tu marca ya cuenta con Manual de Marca?"]');
    var conditionalBlock = document.getElementById("redes-conditional-brand");
    if (!brandManualRadios.length || !conditionalBlock) return;

    function syncManualState() {
      var selected = null;
      brandManualRadios.forEach(function (r) {
        if (r.checked) selected = r.value;
      });

      var showQuestions = selected === "No";
      conditionalBlock.hidden = !showQuestions;

      if (!showQuestions) {
        conditionalBlock.querySelectorAll("input, textarea, select").forEach(function (el) {
          el.value = "";
        });
        conditionalBlock.querySelectorAll(".brief-field").forEach(function (b) {
          clearFieldError(b);
        });
      }
    }

    brandManualRadios.forEach(function (radio) {
      radio.addEventListener("change", syncManualState);
    });
    syncManualState();
  }

  function buildPlainSummary(serviceName, formData) {
    var lines = ["BRIEF PRIVADO — " + serviceName, ""];
    formData.forEach(function (value, key) {
      if (key.indexOf("_") === 0 || value instanceof File) return;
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
    initConditionalLogic(form);

    window.addEventListener("pageshow", function () {
      clearForm(form);
      initConditionalLogic(form);
    });

    form.querySelectorAll('input[type="file"]').forEach(function (fileInput) {
      fileInput.addEventListener("change", function () {
        validateFileInput(fileInput);
      });
    });

    form.addEventListener("input", function (ev) {
      var box = ev.target && ev.target.closest ? ev.target.closest(".brief-field") : null;
      if (box && ev.target.type !== "file") clearFieldError(box);
    });
    form.addEventListener("change", function (ev) {
      var box = ev.target && ev.target.closest ? ev.target.closest(".brief-field") : null;
      if (box && ev.target.type !== "file") clearFieldError(box);
    });

    var submitBtn = form.querySelector('button[type="submit"]');
    var statusBox = document.getElementById("brief-status");
    var serviceName = form.getAttribute("data-service-name") || "Servicio ISAAC FORJA";

    form.addEventListener("submit", function (ev) {
      ev.preventDefault();

      if (lastSuccessAt && Date.now() - lastSuccessAt < SUBMIT_COOLDOWN_MS) {
        renderStatus(
          statusBox,
          true,
          "Espera unos segundos.",
          "Por seguridad, espera 30 segundos antes de enviar otro formulario."
        );
        return;
      }

      if (!validateForm(form)) {
        renderStatus(
          statusBox,
          true,
          "Faltan preguntas obligatorias.",
          "Por favor completa los campos marcados en rojo antes de enviar."
        );
        return;
      }

      var config = window.ISAAC_FORJA_CONFIG || {};
      var targetEmail = config.briefEmail || "isaacsantanaparra23@gmail.com";
      var phone = (config.whatsappPhone || "584126479197").replace(/[^\d]/g, "");

      var formData = new FormData();
      formData.append("_subject", "Nuevo Brief Privado: " + serviceName);
      formData.append("_template", "table");
      formData.append("_captcha", "false");
      formData.append("_honey", "");

      form.querySelectorAll(".brief-field").forEach(function (box) {
        if (!isFieldVisible(box)) return;

        var groupType = box.getAttribute("data-required-group");
        if (groupType === "checkbox" || box.querySelectorAll('input[type="checkbox"]').length) {
          var checkedVals = [];
          var cbName = "";
          box.querySelectorAll('input[type="checkbox"]').forEach(function (cb) {
            cbName = cb.name;
            if (cb.checked) checkedVals.push(cb.value);
          });
          if (cbName && checkedVals.length) {
            formData.append(cbName, checkedVals.join(", "));
          }
          return;
        }

        if (groupType === "radio" || box.querySelectorAll('input[type="radio"]').length) {
          box.querySelectorAll('input[type="radio"]').forEach(function (r) {
            if (r.checked) formData.append(r.name, r.value);
          });
          return;
        }

        var fileInp = box.querySelector('input[type="file"]');
        if (fileInp && fileInp.files && fileInp.files.length) {
          for (var i = 0; i < fileInp.files.length; i++) {
            formData.append("attachment", fileInp.files[i], fileInp.files[i].name);
          }
        }

        box.querySelectorAll("input:not([type='file']):not([type='checkbox']):not([type='radio']), textarea, select").forEach(function (ctrl) {
          if (ctrl.name && String(ctrl.value || "").trim()) {
            formData.append(ctrl.name, ctrl.value.trim().slice(0, 4000));
          }
        });
      });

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
          lastSuccessAt = Date.now();
          renderStatus(
            statusBox,
            false,
            "Brief enviado correctamente.",
            "Gracias. Ya recibí tus respuestas para iniciar la siguiente fase de tu proyecto."
          );
          clearForm(form);
          initConditionalLogic(form);
        })
        .catch(function () {
          var summary = buildPlainSummary(serviceName, formData);
          var waUrl = "https://wa.me/" + phone + "?text=" + encodeURIComponent(summary);
          renderStatus(
            statusBox,
            true,
            "No se pudo completar el envío automático por correo en este momento.",
            "Puedes enviarlo directo por WhatsApp haciendo clic aquí:",
            waUrl,
            "Enviar Brief por WhatsApp →"
          );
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
