/**
 * ISAAC FORJA — Validación estricta server-side para propuestas y cotizaciones.
 */

const SLUG_REGEX = /^[a-z0-9](?:[a-z0-9-]{1,46}[a-z0-9])?$/;
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const ALLOWED_PAYMENT_PLANS = new Set(["50/50", "50/25/25"]);
const ALLOWED_MATURITY_LEVELS = new Set(["", "Básico", "Intermedio", "Crítico"]);
const ALLOWED_PRIORITIES = new Set(["Alta", "Media", "Baja"]);
const ALLOWED_JURISDICTIONS = new Set(["VE", "INTL"]);
const EVIDENCE_URL_REGEX = /^\/api\/evidence\/[a-z0-9](?:[a-z0-9-]{1,46}[a-z0-9])?__[0-9a-f]{8,32}$/;
const MIN_FINDINGS = 3;
const MAX_FINDINGS = 10;

function cleanString(value, maxLen) {
  if (typeof value !== "string") return "";
  return value.replace(/\r\n/g, "\n").trim().slice(0, maxLen);
}

function cleanSingleLine(value, maxLen) {
  return cleanString(value, maxLen).replace(/\s+/g, " ");
}

export function normalizeSlug(raw) {
  if (typeof raw !== "string") return "";
  return raw
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function isValidSlug(slug) {
  return typeof slug === "string" && SLUG_REGEX.test(slug) && slug.length >= 2 && slug.length <= 48;
}

function parseDeliverables(input) {
  if (Array.isArray(input)) {
    return input
      .map((item) => cleanSingleLine(String(item || ""), 220))
      .filter(Boolean)
      .slice(0, 28);
  }
  if (typeof input === "string") {
    return input
      .replace(/\r\n/g, "\n")
      .split("\n")
      .map((line) => cleanSingleLine(line.replace(/^[-*•]\s*/, ""), 220))
      .filter(Boolean)
      .slice(0, 28);
  }
  return [];
}

function parsePositiveNumber(value) {
  if (typeof value === "number" && Number.isFinite(value) && value > 0) {
    return Math.round(value * 100) / 100;
  }
  if (typeof value === "string") {
    const normalized = value.trim().replace(/\s+/g, "").replace(",", ".");
    if (!normalized) return null;
    const parsed = Number(normalized);
    if (Number.isFinite(parsed) && parsed > 0) {
      return Math.round(parsed * 100) / 100;
    }
  }
  return null;
}

/**
 * Valida y normaliza un objeto de propuesta recibido desde el panel /admin o API.
 */
export function validateProposalPayload(payload, forcedSlug) {
  const errors = [];
  if (!payload || typeof payload !== "object") {
    return { ok: false, errors: ["El cuerpo de la solicitud no es un JSON válido."] };
  }

  const slug = forcedSlug ? normalizeSlug(forcedSlug) : normalizeSlug(payload.slug);
  if (!isValidSlug(slug)) {
    errors.push(
      "El slug debe tener entre 2 y 48 caracteres y contener solo letras minúsculas, números y guiones (ej. grupo-shekina o gs-2026)."
    );
  }

  const client = payload.client && typeof payload.client === "object" ? payload.client : payload;
  const clientName = cleanSingleLine(client.name ?? payload.clientName, 120);
  const company = cleanSingleLine(client.company ?? payload.company, 140);
  const date = cleanSingleLine(client.date ?? payload.date, 10);
  const validityRaw = Number(client.validityDays ?? payload.validityDays);

  if (!clientName) errors.push("El nombre del cliente es obligatorio.");
  if (!company) errors.push("La marca o empresa del cliente es obligatoria.");
  if (!DATE_REGEX.test(date)) {
    errors.push("La fecha debe tener formato válido AAAA-MM-DD.");
  } else {
    const parsedDate = new Date(`${date}T12:00:00Z`);
    if (Number.isNaN(parsedDate.getTime())) {
      errors.push("La fecha ingresada no es válida.");
    }
  }
  if (!Number.isInteger(validityRaw) || validityRaw < 1 || validityRaw > 180) {
    errors.push("La validez de la propuesta debe ser un número entero entre 1 y 180 días.");
  }

  // Diagnóstico de Puntos de Fuga (compatible con formato anterior y extendido)
  const diagnosisInput = payload.diagnosis && typeof payload.diagnosis === "object" ? payload.diagnosis : {};
  const diagTitle = cleanSingleLine(diagnosisInput.title, 180);
  const executiveSummary = cleanString(diagnosisInput.executiveSummary, 2000);
  const maturityLevelRaw = cleanSingleLine(diagnosisInput.maturityLevel, 30);
  const conclusion = cleanString(diagnosisInput.conclusion, 2000);
  const rawFindings = Array.isArray(diagnosisInput.findings) ? diagnosisInput.findings : [];

  if (!diagTitle) errors.push("El título del Diagnóstico de Puntos de Fuga es obligatorio.");
  if (!executiveSummary) errors.push("El resumen ejecutivo del diagnóstico es obligatorio.");
  if (!ALLOWED_MATURITY_LEVELS.has(maturityLevelRaw)) {
    errors.push("El nivel de madurez debe ser 'Básico', 'Intermedio', 'Crítico' o dejarse vacío.");
  }
  if (rawFindings.length < MIN_FINDINGS || rawFindings.length > MAX_FINDINGS) {
    errors.push(`El diagnóstico debe incluir entre ${MIN_FINDINGS} y ${MAX_FINDINGS} hallazgos.`);
  }

  const findings = [];
  for (let i = 0; i < Math.min(rawFindings.length, MAX_FINDINGS); i += 1) {
    const f = rawFindings[i] && typeof rawFindings[i] === "object" ? rawFindings[i] : {};
    const title = cleanSingleLine(f.title, 140);
    const category = cleanSingleLine(f.category, 60);
    const priorityRaw = cleanSingleLine(f.priority, 20);
    const problem = cleanString(f.problem, 1200);
    const evidence = cleanString(f.evidence, 900);
    const impact = cleanString(f.impact, 900);
    const solution = cleanString(f.solution, 900);

    if (priorityRaw && !ALLOWED_PRIORITIES.has(priorityRaw)) {
      errors.push(`La prioridad del hallazgo ${i + 1} debe ser 'Alta', 'Media' o 'Baja'.`);
    }
    if (!problem || !impact || !solution) {
      errors.push(
        `El hallazgo ${i + 1} debe completar diagnóstico detallado (problema), impacto comercial y solución recomendada.`
      );
    }

    let evidenceImage = null;
    if (f.evidenceImage && typeof f.evidenceImage === "object") {
      const imgUrl = cleanSingleLine(f.evidenceImage.url, 160);
      const imgCaption = cleanSingleLine(f.evidenceImage.caption, 260);
      if (imgUrl) {
        if (!EVIDENCE_URL_REGEX.test(imgUrl)) {
          errors.push(`La URL de captura visual del hallazgo ${i + 1} no es válida.`);
        } else {
          evidenceImage = {
            url: imgUrl,
            caption: imgCaption
          };
        }
      }
    }

    findings.push({
      title,
      category,
      priority: priorityRaw,
      problem,
      evidence,
      evidenceImage,
      impact,
      solution
    });
  }

  // Cotización Formal
  const quoteInput = payload.quote && typeof payload.quote === "object" ? payload.quote : {};
  const rawTiers = Array.isArray(quoteInput.tiers) ? quoteInput.tiers : [];
  if (rawTiers.length < 1 || rawTiers.length > 4) {
    errors.push("La cotización debe incluir entre 1 y 4 niveles de inversión.");
  }

  const tiers = [];
  for (let i = 0; i < Math.min(rawTiers.length, 4); i += 1) {
    const t = rawTiers[i] && typeof rawTiers[i] === "object" ? rawTiers[i] : {};
    const name = cleanSingleLine(t.name, 100);
    const description = cleanString(t.description, 600);
    const deliverables = parseDeliverables(t.deliverables);
    const priceUsd = parsePositiveNumber(t.priceUsd);
    const recommended = Boolean(t.recommended);
    const deliveryEstimate = cleanSingleLine(t.deliveryEstimate, 140);
    const rawSubtotal = parsePositiveNumber(t.subtotalUsd);
    const rawDiscount = Number(t.discountPercent);
    const discountPercent =
      Number.isFinite(rawDiscount) && rawDiscount >= 0 && rawDiscount <= 50
        ? Math.round(rawDiscount * 100) / 100
        : 0;
    const subtotalUsd =
      rawSubtotal !== null && priceUsd !== null && rawSubtotal > priceUsd
        ? rawSubtotal
        : null;
    const bundleServiceIds = Array.isArray(t.bundleServiceIds)
      ? t.bundleServiceIds
          .map((id) => cleanSingleLine(String(id || ""), 40))
          .filter(Boolean)
          .slice(0, 10)
      : [];

    if (!name) errors.push(`El nivel ${i + 1} debe tener un nombre.`);
    if (!description) errors.push(`El nivel ${i + 1} debe incluir una descripción.`);
    if (deliverables.length < 1) {
      errors.push(`El nivel ${i + 1} debe incluir al menos 1 entregable.`);
    }
    if (priceUsd === null || priceUsd > 500000) {
      errors.push(`El nivel ${i + 1} debe tener un precio válido en USD mayor a 0.`);
    }

    tiers.push({
      name,
      description,
      deliverables,
      priceUsd: priceUsd ?? 0,
      recommended,
      deliveryEstimate,
      subtotalUsd,
      discountPercent: subtotalUsd ? discountPercent : 0,
      bundleServiceIds
    });
  }

  const marketRaw = cleanSingleLine(quoteInput.market ?? payload.market, 10).toUpperCase();
  const market = ALLOWED_JURISDICTIONS.has(marketRaw) ? marketRaw : "VE";

  const paymentPlan = cleanSingleLine(quoteInput.paymentPlan, 20);
  if (!ALLOWED_PAYMENT_PLANS.has(paymentPlan)) {
    errors.push("El esquema de pago debe ser '50/50' o '50/25/25'.");
  }

  // Tasa BCV opcional (sin monto fijo obligatorio; en Nacional se muestra referencia dinámica)
  const rawBcv = quoteInput.bcvRate;
  const bcvRate = parsePositiveNumber(rawBcv);
  if (bcvRate !== null && bcvRate > 1000000) {
    errors.push("La tasa BCV de referencia no es válida.");
  }

  const deliveryEstimate = cleanSingleLine(quoteInput.deliveryEstimate, 160);
  if (!deliveryEstimate) {
    errors.push("El plazo estimado de entrega es obligatorio.");
  }

  const conditions = cleanString(quoteInput.conditions, 1800);

  // Contrato y estado de aprobación (opcional — retrocompatible con propuestas existentes)
  const contractInput = payload.contract && typeof payload.contract === "object" ? payload.contract : {};
  const contractApproved = Boolean(contractInput.approved);
  const selectedTierRaw = Number(contractInput.selectedTierIndex);
  const maxTierIndex = Math.max(0, tiers.length - 1);
  const selectedTierIndex =
    Number.isInteger(selectedTierRaw) && selectedTierRaw >= 0 && selectedTierRaw <= maxTierIndex
      ? selectedTierRaw
      : 0;
  const clientDocument = cleanSingleLine(contractInput.clientDocument, 80);
  const clientLocation = cleanSingleLine(contractInput.clientLocation, 140);
  const clientEmail = cleanSingleLine(contractInput.clientEmail, 160);
  const clientPhone = cleanSingleLine(contractInput.clientPhone, 60);
  const paymentMethod = cleanSingleLine(contractInput.paymentMethod, 140);
  const jurisdictionRaw = cleanSingleLine(contractInput.jurisdiction, 10).toUpperCase();
  const jurisdiction = ALLOWED_JURISDICTIONS.has(jurisdictionRaw) ? jurisdictionRaw : "VE";
  const contractDateRaw = cleanSingleLine(contractInput.contractDate, 10);
  const contractDate = DATE_REGEX.test(contractDateRaw) ? contractDateRaw : "";

  if (clientEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clientEmail)) {
    errors.push("El correo electrónico del cliente para el contrato no tiene un formato válido.");
  }

  if (errors.length > 0) {
    return { ok: false, errors };
  }

  const nowIso = new Date().toISOString();
  const data = {
    slug,
    client: {
      name: clientName,
      company,
      date,
      validityDays: validityRaw
    },
    diagnosis: {
      title: diagTitle,
      executiveSummary,
      maturityLevel: maturityLevelRaw,
      findings,
      conclusion
    },
    quote: {
      market,
      tiers,
      paymentPlan,
      bcvRate: bcvRate ?? null,
      deliveryEstimate,
      conditions
    },
    contract: {
      approved: contractApproved,
      selectedTierIndex,
      clientDocument,
      clientLocation,
      clientEmail,
      clientPhone,
      paymentMethod,
      jurisdiction,
      contractDate
    },
    updatedAt: nowIso
  };

  return { ok: true, data };
}

export function buildProposalMetadata(proposal) {
  const prices = proposal.quote.tiers.map((t) => Number(t.priceUsd)).filter((n) => Number.isFinite(n));
  const minPrice = prices.length ? Math.min(...prices) : 0;
  const maxPrice = prices.length ? Math.max(...prices) : 0;

  return {
    slug: proposal.slug,
    clientName: proposal.client.name.slice(0, 80),
    company: proposal.client.company.slice(0, 80),
    date: proposal.client.date,
    validityDays: proposal.client.validityDays,
    tierCount: proposal.quote.tiers.length,
    minPrice,
    maxPrice,
    market: (proposal.quote && proposal.quote.market) || "VE",
    contractApproved: Boolean(proposal.contract && proposal.contract.approved),
    updatedAt: proposal.updatedAt
  };
}
