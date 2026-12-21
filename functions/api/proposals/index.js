/**
 * GET /api/proposals   — Lista propuestas almacenadas en KV (protegido).
 * POST /api/proposals  — Crea una nueva propuesta validada en KV (protegido).
 */
import { checkAdminAuth } from "../../_lib/auth.js";
import { jsonResponse } from "../../_lib/html.js";
import { validateProposalPayload, buildProposalMetadata } from "../../_lib/validation.js";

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
  const { request, env } = context;
  const auth = await checkAdminAuth(request, env);
  if (!auth.ok) return ensureAuthResponse(auth);

  const kvError = ensureKv(env);
  if (kvError) return kvError;

  const listResult = await env.PROPOSALS_KV.list({ prefix: KV_PREFIX, limit: 500 });
  const items = [];

  for (const key of listResult.keys) {
    const slug = key.name.slice(KV_PREFIX.length);
    if (key.metadata && typeof key.metadata === "object") {
      items.push({ slug, ...key.metadata });
    } else {
      const record = await env.PROPOSALS_KV.get(key.name, "json");
      if (record) items.push(buildProposalMetadata(record));
    }
  }

  items.sort((a, b) => String(b.updatedAt || "").localeCompare(String(a.updatedAt || "")));

  return jsonResponse({ ok: true, proposals: items });
}

export async function onRequestPost(context) {
  const { request, env } = context;
  const auth = await checkAdminAuth(request, env);
  if (!auth.ok) return ensureAuthResponse(auth);

  const kvError = ensureKv(env);
  if (kvError) return kvError;

  let payload;
  try {
    payload = await request.json();
  } catch {
    return jsonResponse({ ok: false, error: "El cuerpo enviado no es JSON válido." }, 400);
  }

  const validation = validateProposalPayload(payload);
  if (!validation.ok) {
    return jsonResponse({ ok: false, errors: validation.errors }, 400);
  }

  const proposal = validation.data;
  const key = `${KV_PREFIX}${proposal.slug}`;
  const existing = await env.PROPOSALS_KV.get(key);
  if (existing !== null) {
    return jsonResponse(
      {
        ok: false,
        errors: [`Ya existe una propuesta con el slug "${proposal.slug}". Elige otro o edita la existente.`]
      },
      409
    );
  }

  proposal.createdAt = proposal.updatedAt;
  const metadata = buildProposalMetadata(proposal);
  await env.PROPOSALS_KV.put(key, JSON.stringify(proposal), { metadata });

  return jsonResponse({ ok: true, proposal, metadata }, 201);
}
