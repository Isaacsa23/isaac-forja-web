/**
 * POST /api/auth/logout
 * Limpia la cookie de sesión del panel /admin.
 */
import { buildClearSessionCookie } from "../../_lib/auth.js";
import { jsonResponse } from "../../_lib/html.js";

export async function onRequestPost(context) {
  const url = new URL(context.request.url);
  const isHttps = url.protocol === "https:";

  return jsonResponse(
    { ok: true },
    200,
    { "Set-Cookie": buildClearSessionCookie(isHttps) }
  );
}
