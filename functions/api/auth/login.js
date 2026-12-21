/**
 * POST /api/auth/login
 * Valida la clave contra env.ADMIN_SECRET y emite una cookie HttpOnly firmada.
 */
import {
  getAdminSecret,
  verifySecretCandidate,
  createSessionToken,
  buildSessionCookie
} from "../../_lib/auth.js";
import { jsonResponse } from "../../_lib/html.js";

export async function onRequestPost(context) {
  const { request, env } = context;
  const adminSecret = getAdminSecret(env);

  if (!adminSecret) {
    return jsonResponse(
      { ok: false, error: "ADMIN_SECRET no está configurado en el servidor de Cloudflare." },
      503
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ ok: false, error: "Solicitud inválida." }, 400);
  }

  const candidate = typeof body?.secret === "string" ? body.secret : "";
  if (!verifySecretCandidate(candidate, adminSecret)) {
    return jsonResponse({ ok: false, error: "Clave de acceso incorrecta." }, 401);
  }

  const url = new URL(request.url);
  const isHttps = url.protocol === "https:";
  const token = await createSessionToken(adminSecret);

  return jsonResponse(
    { ok: true },
    200,
    { "Set-Cookie": buildSessionCookie(token, isHttps) }
  );
}
