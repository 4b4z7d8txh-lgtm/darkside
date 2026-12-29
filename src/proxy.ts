import { NextResponse, type NextRequest } from "next/server";
import { lockedOut } from "@/lib/site-lock";

/**
 * Asks for the password when this copy has one, then adds the
 * content security policy with a fresh nonce for every page. Journal entries and results sit
 * in the browser's storage, so nothing but this site's own code may run here.
 */
export function proxy(request: NextRequest) {
  const locked = lockedOut(request.headers.get("authorization"), process.env);
  if (locked) return locked;

  // Links loaded in advance bring data, not a page, so they need no policy.
  const { headers: asked } = request;
  if (asked.has("next-router-prefetch") || asked.get("purpose") === "prefetch") {
    return NextResponse.next();
  }

  const isDev = process.env.NODE_ENV === "development";
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");

  const policy = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${isDev ? " 'unsafe-eval'" : ""}`,
    // The development server adds its own style elements without a nonce.
    `style-src-elem 'self' ${isDev ? "'unsafe-inline'" : `'nonce-${nonce}'`}`,
    // Charts position their parts with style attributes. These can't run code.
    "style-src-attr 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self'",
    `connect-src 'self'${isDev ? " ws:" : ""}`,
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join("; ");

  const headers = new Headers(request.headers);
  headers.set("Content-Security-Policy", policy);
  const response = NextResponse.next({ request: { headers } });
  response.headers.set("Content-Security-Policy", policy);
  return response;
}

export const config = {
  // The 360° mirror's API has its own keys. Everything else, prefetches included, goes through here.
  matcher: ["/((?!api/|_next/static|_next/image|icon.svg|robots.txt).*)"],
};
