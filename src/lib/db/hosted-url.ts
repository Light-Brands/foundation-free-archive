// Neon gives its address with sslmode=require, which encrypts but does not check the certificate, so the
// Foundation would refuse it. Neon's certificates are signed by a public authority, so the same address with
// sslmode=verify-full is strictly safer. channel_binding is dropped: postgres.js does not read it.
const NEON_HOST = /(^|\.)neon\.tech$/i;
const WEAK = new Set(["require", "prefer", "allow"]);

export function normalizeHostedUrl(url: string): string {
  let u: URL;
  try { u = new URL(url); } catch { return url; }
  if (!NEON_HOST.test(u.hostname)) return url;
  const mode = (u.searchParams.get("sslmode") ?? "").toLowerCase();
  if (!WEAK.has(mode) && !u.searchParams.has("channel_binding")) return url;
  if (WEAK.has(mode)) u.searchParams.set("sslmode", "verify-full");
  u.searchParams.delete("channel_binding");
  return u.toString();
}
