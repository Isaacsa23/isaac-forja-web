/**
 * ISAAC FORJA — Lógica cliente del panel privado /admin (sin claves ni secretos).
 * Toda validación y autorización ocurre en el servidor (Cloudflare Pages Functions).
 */
(function () {
  "use strict";

  var editingSlug = null;
  var maxTiers = 3;
  var minFindings = 3;
  var maxFindings = 10;

  var form = document.getElementById("proposal-form");
  var listEl = document.getElementById("proposals-list");
  var statusEl = document.getElementById("admin-status");
  var slugInput = document.getElementById("slug");
  var slugPreview = document.getElementById("slug-preview");
  var dateInput = document.getElementById("proposal-date");
  var findingsContainer = document.getElementById("findings-container");
  var addFindingBtn = document.getElementById("btn-add-finding");
  var tiersContainer = document.getElementById("tiers-container");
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
  var editorCopyWaBtn = document.getElementById("editor-copy-wa-btn");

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
  }

  function createFindingCard(finding, index) {
    var card = document.createElement("div");
    card.className = "tier-editor-card finding-editor-card";
    var f = finding && typeof finding === "object" ? finding : {};
    var priority = f.priority || "Alta";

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
      result.push({
        title: card.querySelector(".js-finding-heading").value.trim(),
        category: card.querySelector(".js-finding-category").value.trim(),
        priority: card.querySelector(".js-finding-priority").value,
        problem: card.querySelector(".js-finding-problem").value.trim(),
        evidence: card.querySelector(".js-finding-evidence").value.trim(),
        impact: card.querySelector(".js-finding-impact").value.trim(),
        solution: card.querySelector(".js-finding-solution").value.trim()
      });
    }
    return result;
  }

  function createTierCard(tier, index) {
    var card = document.createElement("div");
    card.className = "tier-editor-card";
    var deliverablesText = Array.isArray(tier.deliverables) ? tier.deliverables.join("\n") : "";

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
      '<div class="form-row form-row--2">' +
        '<div class="field-group">' +
          '<label class="field-label">Nombre del nivel *</label>' +
          '<input type="text" class="field-input js-tier-name" placeholder="Ej. Sistema Esencial" required value="' + escapeText(tier.name || "") + '" />' +
        "</div>" +
        '<div class="field-group">' +
          '<label class="field-label">Precio (USD) *</label>' +
          '<input type="number" step="0.01" min="1" class="field-input js-tier-price" placeholder="Ej. 450" required value="' + escapeText(tier.priceUsd || "") + '" />' +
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
      result.push({
        name: card.querySelector(".js-tier-name").value.trim(),
        priceUsd: Number(card.querySelector(".js-tier-price").value),
        description: card.querySelector(".js-tier-desc").value.trim(),
        deliverables: deliverablesRaw
          .split("\n")
          .map(function (line) { return line.trim(); })
          .filter(Boolean),
        recommended: card.querySelector(".js-tier-rec").checked
      });
    }
    return result;
  }

  function setEditingMode(slug, company) {
    editingSlug = slug || null;
    if (editingSlug) {
      editorModeLabel.textContent = "EDITANDO · " + editingSlug.toUpperCase();
      editorHeading.textContent = company ? "Editar: " + company : "Editar Propuesta";
      slugInput.value = editingSlug;
      slugInput.readOnly = true;
      editorQuickLinks.hidden = false;
      editorOpenLink.href = "/p/" + editingSlug;
      saveBtn.textContent = "Actualizar Propuesta";
    } else {
      editorModeLabel.textContent = "NUEVA PROPUESTA";
      editorHeading.textContent = "Crear Propuesta Comercial";
      slugInput.readOnly = false;
      editorQuickLinks.hidden = true;
      saveBtn.textContent = "Guardar Propuesta";
    }
    updateSlugPreview();
  }

  function resetForm() {
    form.reset();
    clearStatus();
    dateInput.value = todayIso();
    document.getElementById("validity-days").value = "15";
    document.getElementById("payment-plan").value = "50/50";
    document.getElementById("diag-maturity").value = "";
    document.getElementById("diag-conclusion").value = "";
    renderFindings([{}, {}, {}]);
    renderTiers([
      { name: "Opción Esencial", description: "", deliverables: [], priceUsd: "", recommended: false },
      { name: "Sistema Completo", description: "", deliverables: [], priceUsd: "", recommended: true }
    ]);
    setEditingMode(null, null);
    highlightActiveListItem(null);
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

    renderTiers(proposal.quote?.tiers || [{}]);
    document.getElementById("payment-plan").value = proposal.quote?.paymentPlan || "50/50";
    document.getElementById("bcv-rate").value = proposal.quote?.bcvRate || "";
    document.getElementById("delivery-estimate").value = proposal.quote?.deliveryEstimate || "";
    document.getElementById("quote-conditions").value = proposal.quote?.conditions || "";

    setEditingMode(proposal.slug, proposal.client?.company);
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

        el.innerHTML =
          '<div class="proposal-list-item__title">' + escapeText(item.company || item.slug) + "</div>" +
          '<div class="proposal-list-item__meta">' +
            '<span class="proposal-list-item__slug">/p/' + escapeText(item.slug) + "</span>" +
            "<span>" + escapeText(item.clientName || "") + " · " + escapeText(item.date || "") + "</span>" +
            (priceInfo ? "<span>" + escapeText(priceInfo) + "</span>" : "") +
          "</div>" +
          '<div class="proposal-list-item__actions">' +
            '<button type="button" class="mini-btn js-edit">Editar</button>' +
            '<a class="mini-btn" href="/p/' + encodeURIComponent(item.slug) + '" target="_blank" rel="noopener noreferrer">Ver ↗</a>' +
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
        tiers: collectTiers(),
        paymentPlan: document.getElementById("payment-plan").value,
        bcvRate: Number(document.getElementById("bcv-rate").value),
        deliveryEstimate: document.getElementById("delivery-estimate").value.trim(),
        conditions: document.getElementById("quote-conditions").value.trim()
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
      setEditingMode(saved.slug, saved.client?.company);
      showStatus(
        "Propuesta guardada correctamente. Enlace listo: " + buildShortUrl(saved.slug),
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

  logoutBtn.addEventListener("click", async function () {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.reload();
  });

  // Inicialización
  resetForm();
  loadList();
})();
