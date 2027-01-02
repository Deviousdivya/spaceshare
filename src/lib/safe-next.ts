/** Only allow redirects to paths on this site after signing in. */
export function safeNext(next: unknown, fallback = "/dashboard") {
  // Browsers read "\\" as "/", so "/\\host" would leave the site just like "//host".
  if (typeof next !== "string" || !next.startsWith("/") || /^\/[\/\\]/.test(next) || /[\u0000-\u001f]/.test(next)) return fallback;
  return next;
}
