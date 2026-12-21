/**
 * GET /api/proposals/:slug     — Obtiene una propuesta completa (protegido).
 * PUT /api/proposals/:slug     — Actualiza o guarda una propuesta (protegido).
 * DELETE /api/proposals/:slug  — Elimina una propuesta (protegido).
 */
import { checkAdminAuth } from "../../_lib/auth.js";
import { jsonResponse } from "../../_lib/html.js";
import {
  normalizeSlug,
  isValidSlug,
  validateProposalPayload,
  buildProposalMetadata
} from "../../_lib/validation.js";

const KV_PREFIX = "proposal:";

function ensureAuthResponse(auth) {
  if (auth.reason === "missing_env") {
    return jsonResponse(
      { ok: false, error: "ADMIN_SECRET no está configurado en Cloudflare." },
      503
    );
  }
  return jsonResponse({ ok: false, error: "No autorizado." }, 401);
}

function ensureKv(env) {
  if (!env || !env.PROPOSALS_KV) {
    return jsonResponse(
      { ok: false, error: "El binding KV PROPOSALS_KV no está configurado en Cloudflare." },
      503
    );
  }
  return null;
}

export async function onRequestGet(context) {
  const { request, env, params } = context;
  const auth = await checkAdminAuth(request, env);
  if (!auth.ok) return ensureAuthResponse(auth);

  const kvError = ensureKv(env);
  if (kvError) return kvError;

  const slug = normalizeSlug(String(params.slug || ""));
  if (!isValidSlug(slug)) {
    return jsonResponse({ ok: false, error: "Slug inválido." }, 400);
  }

  const proposal = await env.PROPOSALS_KV.get(`${KV_PREFIX}${slug}`, "json");
  if (!proposal) {
    return jsonResponse({ ok: false, error: "Propuesta no encontrada." }, 404);
  }

  return jsonResponse({ ok: true, proposal });
}

export async function onRequestPut(context) {
  const { request, env, params } = context;
  const auth = await checkAdminAuth(request, env);
  if (!auth.ok) return ensureAuthResponse(auth);

  const kvError = ensureKv(env);
  if (kvError) return kvError;

  const slug = normalizeSlug(String(params.slug || ""));
  if (!isValidSlug(slug)) {
    return jsonResponse({ ok: false, error: "Slug inválido." }, 400);
  }

  let payload;
  try {
    payload = await request.json();
  } catch {
    return jsonResponse({ ok: false, error: "El cuerpo enviado no es JSON válido." }, 400);
  }

  const validation = validateProposalPayload(payload, slug);
  if (!validation.ok) {
    return jsonResponse({ ok: false, errors: validation.errors }, 400);
  }

  const key = `${KV_PREFIX}${slug}`;
  const existing = await env.PROPOSALS_KV.get(key, "json");
  const proposal = validation.data;
  proposal.createdAt = existing?.createdAt || proposal.updatedAt;

  const metadata = buildProposalMetadata(proposal);
  await env.PROPOSALS_KV.put(key, JSON.stringify(proposal), { metadata });

  return jsonResponse({ ok: true, proposal, metadata });
}

export async function onRequestDelete(context) {
  const { request, env, params } = context;
  const auth = await checkAdminAuth(request, env);
  if (!auth.ok) return ensureAuthResponse(auth);

  const kvError = ensureKv(env);
  if (kvError) return kvError;

  const slug = normalizeSlug(String(params.slug || ""));
  if (!isValidSlug(slug)) {
    return jsonResponse({ ok: false, error: "Slug inválido." }, 400);
  }

  await env.PROPOSALS_KV.delete(`${KV_PREFIX}${slug}`);
  return jsonResponse({ ok: true, deleted: slug });
}
