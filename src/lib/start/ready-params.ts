// What Vercel appends on the way back. Every value is checked; anything off shape is dropped, never echoed.
// The host checks here are shape checks only: anyone can craft a link with a valid looking address. Trust comes
// from the one-time nonce set at the Deploy click (nonceTrusted), which the ready page requires before it uses these values.
type Q = Record<string, string | string[] | undefined>;
const one = (q: Q, k: string) => (typeof q[k] === "string" ? (q[k] as string).trim() : null);

export function readyParams(q: Q) {
  const name = one(q, "project-name");
  const projectName = name && /^[a-z0-9][a-z0-9._-]{0,99}$/i.test(name) ? name : null;

  const dep = one(q, "deployment-url");
  let siteUrl: string | null = null;
  if (dep) {
    try {
      const u = new URL(/^https?:\/\//.test(dep) ? dep : `https://${dep}`);
      if (u.protocol === "https:" && u.hostname.endsWith(".vercel.app")) siteUrl = `https://${u.hostname}`;
    } catch { /* dropped */ }
  }

  const repoUrl = one(q, "repository-url");
  const m = repoUrl?.match(/^https:\/\/github\.com\/([A-Za-z0-9][A-Za-z0-9-]{0,38})\/([A-Za-z0-9._-]{1,100}?)(?:\.git)?\/?$/);
  const repo = m && ![".", "..", ".git"].includes(m[2]) ? `${m[1]}/${m[2]}` : null;

  const dash = one(q, "project-dashboard-url");
  let dashboardUrl: string | null = null;
  if (dash) {
    try { const u = new URL(dash); if (u.protocol === "https:" && u.hostname === "vercel.com") dashboardUrl = u.toString(); } catch { /* dropped */ }
  }
  const nn = one(q, "n");
  const n = nn && /^[0-9a-f]{32}$/.test(nn) ? nn : null;
  return { projectName, siteUrl, repo, dashboardUrl, n };
}

export function startEnabled(env: Record<string, string | undefined> = process.env): boolean {
  return env.FOUNDATION_START_PAGE === "1";
}

export const DEPLOY_NONCE = "foundation.start.deployNonce";
export const DEPLOY_TRUST_MS = 60 * 60_000;

/** True only when the nonce in the return address is the one this browser stored at the Deploy click, under an hour ago. */
export function nonceTrusted(stored: string | null, n: string | null, now: number = Date.now()): boolean {
  if (!stored || !n) return false;
  try {
    const v = JSON.parse(stored) as { n?: unknown; at?: unknown };
    if (typeof v.n !== "string" || typeof v.at !== "number" || v.n !== n) return false;
    const age = now - v.at;
    return age >= 0 && age < DEPLOY_TRUST_MS;
  } catch { return false; }
}
