import { createHash, timingSafeEqual } from "node:crypto";

/** SITE_PASSWORD and SITE_PUBLIC come from the owner. Vercel sets VERCEL by itself. */
export type LockSettings = Partial<Record<string, string>>;

const MIN_LENGTH = 12;

const digest = (text: string) => createHash("sha256").update(text).digest();

/** The password a browser sent after asking for it. The user name can be anything. */
function sentPassword(authorization: string | null): string | null {
  const encoded = /^Basic ([A-Za-z0-9+/]+={0,2})$/i.exec(authorization ?? "")?.[1];
  if (!encoded) return null;
  const text = Buffer.from(encoded, "base64").toString("utf8");
  const colon = text.indexOf(":");
  return colon < 0 ? null : text.slice(colon + 1);
}

function refuse(status: 401 | 503, text: string): Response {
  return new Response(text, {
    status,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
      ...(status === 401
        ? { "WWW-Authenticate": 'Basic realm="Mirror test version", charset="UTF-8"' }
        : {}),
    },
  });
}

/**
 * Keeps a test version private. Returns the answer for someone who may not come in, or null for
 * everyone else. On Vercel the site stays shut until its owner has set a password or said that
 * it's public, because a forgotten setting must not open it to everyone.
 */
export function lockedOut(authorization: string | null, settings: LockSettings): Response | null {
  const password = settings.SITE_PASSWORD;
  if (!password) {
    if (!settings.VERCEL || settings.SITE_PUBLIC === "yes") return null;
    return refuse(503, "This site isn't open yet. Its owner still has to set SITE_PASSWORD.");
  }
  if (password.length < MIN_LENGTH) {
    return refuse(503, `SITE_PASSWORD needs at least ${MIN_LENGTH} characters.`);
  }
  const sent = sentPassword(authorization);
  // Equal lengths and equal time, so the answer gives no hint about the password.
  if (sent !== null && timingSafeEqual(digest(sent), digest(password))) return null;
  return refuse(401, "This is a private test version. You need the password to open it.");
}
