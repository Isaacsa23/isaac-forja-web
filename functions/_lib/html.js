/**
 * ISAAC FORJA — Utilidades de renderizado seguro, formato y respuestas HTTP.
 */

export const WHATSAPP_NUMBER = "584126479197";
export const GTM_CONTAINER_ID = "GTM-T7LLQ5XN";

export function escapeHtml(value) {
  if (value === null || value === undefined) return "";
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function formatUsd(amount) {
  const num = Number(amount);
  if (!Number.isFinite(num)) return "$0";
  const hasDecimals = Math.abs(num % 1) > 0.001;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: hasDecimals ? 2 : 0
  }).format(num);
}

export function formatVes(amount) {
  const num = Number(amount);
  if (!Number.isFinite(num)) return "Bs. 0,00";
  return (
    "Bs. " +
    new Intl.NumberFormat("es-VE", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(num)
  );
}

export function formatRate(amount) {
  const num = Number(amount);
  if (!Number.isFinite(num)) return "0,00";
  return new Intl.NumberFormat("es-VE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(num);
}

export function formatDateEs(isoDate) {
  if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return isoDate || "";
  const [year, month, day] = isoDate.split("-").map(Number);
  const months = [
    "enero", "febrero", "marzo", "abril", "mayo", "junio",
    "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"
  ];
  return `${day} de ${months[month - 1] || ""} de ${year}`;
}

export function formatDateShort(isoDate) {
  if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return isoDate || "";
  const [year, month, day] = isoDate.split("-");
  return `${day}/${month}/${year}`;
}

/**
 * Convierte un monto entero/decimal en USD a palabras en español (ej. 300 -> "trescientos").
 */
export function numberToSpanishWords(value) {
  const num = Number(value);
  if (!Number.isFinite(num) || num < 0) return "";
  const integer = Math.floor(num);
  const cents = Math.round((num - integer) * 100);

  const units = ["", "uno", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho", "nueve"];
  const teens = ["diez", "once", "doce", "trece", "catorce", "quince", "dieciséis", "diecisiete", "dieciocho", "diecinueve"];
  const twenties = ["veinte", "veintiuno", "veintidós", "veintitrés", "veinticuatro", "veinticinco", "veintiséis", "veintisiete", "veintiocho", "veintinueve"];
  const tens = ["", "", "", "treinta", "cuarenta", "cincuenta", "sesenta", "setenta", "ochenta", "noventa"];
  const hundreds = ["", "ciento", "doscientos", "trescientos", "cuatrocientos", "quinientos", "seiscientos", "setecientos", "ochocientos", "novecientos"];

  function chunk(n) {
    if (n === 0) return "";
    if (n === 100) return "cien";
    if (n < 10) return units[n];
    if (n < 20) return teens[n - 10];
    if (n < 30) return twenties[n - 20];
    if (n < 100) {
      const t = Math.floor(n / 10);
      const u = n % 10;
      return u === 0 ? tens[t] : `${tens[t]} y ${units[u]}`;
    }
    const h = Math.floor(n / 100);
    const rest = n % 100;
    return rest === 0 ? hundreds[h] : `${hundreds[h]} ${chunk(rest)}`;
  }

  let words = "";
  if (integer === 0) {
    words = "cero";
  } else if (integer < 1000) {
    words = chunk(integer);
  } else if (integer < 1000000) {
    const thousands = Math.floor(integer / 1000);
    const rest = integer % 1000;
    const thWords = thousands === 1 ? "mil" : `${chunk(thousands).replace(/uno$/, "un")} mil`;
    words = rest === 0 ? thWords : `${thWords} ${chunk(rest)}`;
  } else {
    words = String(integer);
  }

  if (cents > 0) {
    return `${words} con ${String(cents).padStart(2, "0")}/100`;
  }
  return words;
}

export function addDaysIso(isoDate, days) {
  if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return "";
  const dt = new Date(`${isoDate}T12:00:00Z`);
  if (Number.isNaN(dt.getTime())) return "";
  dt.setUTCDate(dt.getUTCDate() + Number(days || 0));
  return dt.toISOString().slice(0, 10);
}

export function computePaymentSchedule(paymentPlan) {
  if (paymentPlan === "50/25/25") {
    return [
      { label: "Inicio del proyecto", percent: 50, note: "Reserva de cupo y arranque de diagnóstico" },
      { label: "Aprobación de dirección", percent: 25, note: "Presentación y validación de propuesta conceptual" },
      { label: "Entrega final", percent: 25, note: "Previo al envío de archivos maestros vectoriales" }
    ];
  }
  return [
    { label: "Inicio del proyecto", percent: 50, note: "Reserva de cupo y arranque del sistema" },
    { label: "Entrega final", percent: 50, note: "Previo al envío de archivos maestros vectoriales" }
  ];
}

export function nl2brEscaped(value) {
  return escapeHtml(value).replace(/\n/g, "<br />");
}

export function jsonResponse(body, status = 200, extraHeaders = {}) {
  const headers = {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store, no-cache, must-revalidate, private",
    "X-Content-Type-Options": "nosniff",
    "X-Robots-Tag": "noindex, nofollow",
    ...extraHeaders
  };
  return new Response(JSON.stringify(body), { status, headers });
}

export function htmlResponse(html, status = 200, extraHeaders = {}) {
  const headers = {
    "Content-Type": "text/html; charset=utf-8",
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "no-referrer",
    "X-Robots-Tag": "noindex, nofollow",
    ...extraHeaders
  };
  return new Response(html, { status, headers });
}

export function renderGtmHeadSnippet() {
  return `<!-- Google Tag Manager -->
  <script async src="https://www.googletagmanager.com/gtm.js?id=${GTM_CONTAINER_ID}"></script>
  <script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());
  </script>
  <!-- End Google Tag Manager -->`;
}

export function renderFontHeadSnippet() {
  return `<link rel="preconnect" href="https://api.fontshare.com" crossorigin />
  <link rel="preconnect" href="https://cdn.fontshare.com" crossorigin />
  <link
    href="https://api.fontshare.com/v2/css?f[]=clash-display@600,700&f[]=satoshi@400,500,700&display=swap"
    rel="stylesheet"
  />`;
}
