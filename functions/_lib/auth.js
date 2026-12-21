/**
 * ISAAC FORJA — Utilidades de autenticación server-side para Cloudflare Pages Functions.
 * Nunca exponer ADMIN_SECRET al cliente. Falla cerrado si ADMIN_SECRET no está definido.
 */

const SESSION_COOKIE_NAME = "if_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24; // 24 horas

const encoder = new TextEncoder();

function toHex(buffer) {
  const bytes = new Uint8Array(buffer);
  let hex = "";
  for (let i = 0; i < bytes.length; i += 1) {
    hex += bytes[i].toString(16).padStart(2, "0");
  }
  return hex;
}

/**
 * Comparación en tiempo constante para evitar ataques de temporización.
 */
function timingSafeEqualStr(a, b) {
  if (typeof a !== "string" || typeof b !== "string") return false;
  const aBytes = encoder.encode(a);
  const bBytes = encoder.encode(b);
  const maxLen = Math.max(aBytes.length, bBytes.length);
  let diff = aBytes.length ^ bBytes.length;
  for (let i = 0; i < maxLen; i += 1) {
    const x = i < aBytes.length ? aBytes[i] : 0;
    const y = i < bBytes.length ? bBytes[i] : 0;
    diff |= x ^ y;
  }
  return diff === 0;
}

async function hmacSha256Hex(secret, message) {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(message));
  return toHex(signature);
}

function parseCookies(cookieHeader) {
  const result = {};
  if (!cookieHeader || typeof cookieHeader !== "string") return result;
  const pairs = cookieHeader.split(";");
  for (let i = 0; i < pairs.length; i += 1) {
    const idx = pairs[i].indexOf("=");
    if (idx === -1) continue;
    const name = pairs[i].slice(0, idx).trim();
    const val = pairs[i].slice(idx + 1).trim();
    if (name) {
      result[name] = decodeURIComponent(val);
    }
  }
  return result;
}

export function getAdminSecret(env) {
  const secret = env && typeof env.ADMIN_SECRET === "string" ? env.ADMIN_SECRET.trim() : "";
  return secret.length > 0 ? secret : null;
}

export function verifySecretCandidate(candidate, adminSecret) {
  if (!adminSecret || typeof candidate !== "string") return false;
  return timingSafeEqualStr(candidate.trim(), adminSecret);
}

export async function createSessionToken(adminSecret) {
  const expiresAt = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  const payload = `if-admin:${expiresAt}`;
  const sig = await hmacSha256Hex(adminSecret, payload);
  return `${expiresAt}.${sig}`;
}

export async function verifySessionToken(token, adminSecret) {
  if (!token || !adminSecret || typeof token !== "string") return false;
  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const expRaw = parts[0];
  const sigRaw = parts[1];
  if (!/^\d+$/.test(expRaw) || !/^[0-9a-f]{64}$/i.test(sigRaw)) return false;

  const expiresAt = Number(expRaw);
  const now = Math.floor(Date.now() / 1000);
  if (!Number.isFinite(expiresAt) || expiresAt <= now) return false;

  const expectedSig = await hmacSha256Hex(adminSecret, `if-admin:${expRaw}`);
  return timingSafeEqualStr(sigRaw.toLowerCase(), expectedSig.toLowerCase());
}

export function buildSessionCookie(token, isHttps) {
  const parts = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    "Path=/",
    `Max-Age=${SESSION_TTL_SECONDS}`,
    "HttpOnly",
    "SameSite=Strict"
  ];
  if (isHttps) parts.push("Secure");
  return parts.join("; ");
}

export function buildClearSessionCookie(isHttps) {
  const parts = [
    `${SESSION_COOKIE_NAME}=`,
    "Path=/",
    "Max-Age=0",
    "HttpOnly",
    "SameSite=Strict"
  ];
  if (isHttps) parts.push("Secure");
  return parts.join("; ");
}

/**
 * Verifica si la petición está autenticada mediante:
 * 1) Cabecera Authorization: Bearer <ADMIN_SECRET>
 * 2) Cabecera X-Admin-Secret: <ADMIN_SECRET>
 * 3) Cookie HttpOnly firmada `if_admin_session`
 */
export async function checkAdminAuth(request, env) {
  const adminSecret = getAdminSecret(env);
  if (!adminSecret) {
    return { ok: false, reason: "missing_env" };
  }

  const authHeader = request.headers.get("Authorization") || "";
  if (authHeader.toLowerCase().startsWith("bearer ")) {
    const bearerToken = authHeader.slice(7).trim();
    if (verifySecretCandidate(bearerToken, adminSecret)) {
      return { ok: true, method: "bearer" };
    }
  }

  const headerSecret = request.headers.get("X-Admin-Secret");
  if (headerSecret && verifySecretCandidate(headerSecret, adminSecret)) {
    return { ok: true, method: "header" };
  }

  const cookies = parseCookies(request.headers.get("Cookie"));
  const sessionToken = cookies[SESSION_COOKIE_NAME];
  if (sessionToken && (await verifySessionToken(sessionToken, adminSecret))) {
    return { ok: true, method: "cookie" };
  }

  return { ok: false, reason: "unauthorized" };
}
