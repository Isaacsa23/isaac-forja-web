/**
 * GET /api/evidence/:id
 * Sirve públicamente (solo lectura) una captura de evidencia almacenada en PROPOSALS_KV.
 * El :id tiene formato `<slug>__<hex>`, mapeado directamente a la clave `ev:<slug>:<hex>`.
 */
const EVIDENCE_ID_REGEX = /^([a-z0-9](?:[a-z0-9-]{1,46}[a-z0-9])?)__([0-9a-f]{8,32})$/;
const ALLOWED_MIME = new Set(["image/png", "image/jpeg", "image/webp"]);

export async function onRequestGet(context) {
  const { env, params } = context;

  if (!env || !env.PROPOSALS_KV) {
    return new Response("Almacenamiento no configurado.", {
      status: 503,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "X-Robots-Tag": "noindex, nofollow"
      }
    });
  }

  const rawId = String(params.id || "").trim();
  const match = rawId.match(EVIDENCE_ID_REGEX);
  if (!match) {
    return new Response("Evidencia no encontrada.", {
      status: 404,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "X-Robots-Tag": "noindex, nofollow"
      }
    });
  }

  const slug = match[1];
  const evId = match[2];
  const kvKey = `ev:${slug}:${evId}`;

  const result = await env.PROPOSALS_KV.getWithMetadata(kvKey, "arrayBuffer");
  if (!result || !result.value) {
    return new Response("Evidencia no encontrada.", {
      status: 404,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "X-Robots-Tag": "noindex, nofollow"
      }
    });
  }

  const metaMime = result.metadata && typeof result.metadata.contentType === "string"
    ? result.metadata.contentType
    : "image/webp";
  const contentType = ALLOWED_MIME.has(metaMime) ? metaMime : "image/webp";

  return new Response(result.value, {
    status: 200,
    headers: {
      "Content-Type": contentType,
      "Cache-Control": "public, max-age=86400",
      "X-Robots-Tag": "noindex, nofollow",
      "X-Content-Type-Options": "nosniff"
    }
  });
}
