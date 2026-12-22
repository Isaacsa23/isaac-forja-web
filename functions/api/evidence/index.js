/**
 * POST /api/evidence
 * Sube una captura de evidencia visual (PNG/JPEG/WEBP) a PROPOSALS_KV.
 * Protegido con checkAdminAuth (env.ADMIN_SECRET).
 * Valida MIME real mediante magic bytes y tamaño máximo (2 MB).
 * Almacena bajo clave `ev:<slug>:<evId>` con metadata `{ contentType, slug, size, uploadedAt }`.
 */
import { checkAdminAuth } from "../../_lib/auth.js";
import { jsonResponse } from "../../_lib/html.js";
import { normalizeSlug, isValidSlug } from "../../_lib/validation.js";

const MAX_BYTES = 2 * 1024 * 1024; // 2 MB
const ALLOWED_MIME = new Set(["image/png", "image/jpeg", "image/webp"]);

function ensureAuthResponse(auth) {
  if (auth.reason === "missing_env") {
    return jsonResponse(
      { ok: false, error: "ADMIN_SECRET no está configurado en Cloudflare." },
      503
    );
  }
  return jsonResponse({ ok: false, error: "No autorizado." }, 401);
}

/**
 * Detecta el tipo MIME real del archivo mediante sus primeros bytes (magic bytes).
 */
export function sniffImageMime(bytes) {
  if (!bytes || bytes.length < 12) return null;

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return "image/png";
  }

  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "image/jpeg";
  }

  // WEBP: "RIFF" ???? "WEBP"
  if (
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return "image/webp";
  }

  return null;
}

function generateEvidenceId() {
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  let hex = "";
  for (let i = 0; i < bytes.length; i += 1) {
    hex += bytes[i].toString(16).padStart(2, "0");
  }
  return hex;
}

export async function onRequestPost(context) {
  const { request, env } = context;
  const auth = await checkAdminAuth(request, env);
  if (!auth.ok) return ensureAuthResponse(auth);

  if (!env || !env.PROPOSALS_KV) {
    return jsonResponse(
      { ok: false, error: "El binding KV PROPOSALS_KV no está configurado en Cloudflare." },
      503
    );
  }

  const contentTypeHeader = request.headers.get("Content-Type") || "";
  if (!contentTypeHeader.toLowerCase().includes("multipart/form-data")) {
    return jsonResponse(
      { ok: false, error: "Envía la imagen usando multipart/form-data." },
      400
    );
  }

  let formData;
  try {
    formData = await request.formData();
  } catch {
    return jsonResponse({ ok: false, error: "No se pudo procesar el archivo subido." }, 400);
  }

  const file = formData.get("file");
  if (!file || typeof file.arrayBuffer !== "function") {
    return jsonResponse({ ok: false, error: "Falta el archivo de imagen ('file')." }, 400);
  }

  if (file.size <= 0) {
    return jsonResponse({ ok: false, error: "El archivo está vacío." }, 400);
  }

  if (file.size > MAX_BYTES) {
    return jsonResponse(
      { ok: false, error: "La imagen excede el tamaño máximo permitido (2 MB)." },
      413
    );
  }

  const rawSlug = typeof formData.get("slug") === "string" ? formData.get("slug") : "";
  const normalized = normalizeSlug(rawSlug);
  const slug = isValidSlug(normalized) ? normalized : "borrador";

  const arrayBuffer = await file.arrayBuffer();
  const bytes = new Uint8Array(arrayBuffer);
  if (bytes.byteLength > MAX_BYTES) {
    return jsonResponse(
      { ok: false, error: "La imagen excede el tamaño máximo permitido (2 MB)." },
      413
    );
  }

  const realMime = sniffImageMime(bytes);
  if (!realMime || !ALLOWED_MIME.has(realMime)) {
    return jsonResponse(
      { ok: false, error: "Formato no permitido. Usa únicamente PNG, JPG/JPEG o WebP reales." },
      415
    );
  }

  const evId = generateEvidenceId();
  const kvKey = `ev:${slug}:${evId}`;
  const publicId = `${slug}__${evId}`;
  const metadata = {
    contentType: realMime,
    slug,
    size: bytes.byteLength,
    uploadedAt: new Date().toISOString()
  };

  await env.PROPOSALS_KV.put(kvKey, arrayBuffer, { metadata });

  return jsonResponse(
    {
      ok: true,
      id: publicId,
      key: kvKey,
      url: `/api/evidence/${publicId}`,
      contentType: realMime,
      size: bytes.byteLength
    },
    201
  );
}
