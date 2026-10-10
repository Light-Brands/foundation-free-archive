// What Vercel appends on the way back. Every value is checked; anything off shape is dropped, never echoed.
// The host checks here are shape checks only: anyone can craft a link with a valid looking address. Trust comes
// from the Deploy click marker (deployTrusted), which the ready page requires before it uses these values.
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
  return { projectName, siteUrl, repo, dashboardUrl };
}

export function startEnabled(env: Record<string, string | undefined> = process.env): boolean {
  return env.FOUNDATION_START_PAGE === "1";
}

export const DEPLOY_MARK = "foundation.start.deployClickedAt";
export const DEPLOY_TRUST_MS = 60 * 60_000;

/** True only when this browser pressed Deploy on /start less than 60 minutes ago. */
export function deployTrusted(raw: string | null, now: number = Date.now()): boolean {
  if (!raw || !/^\d{1,15}$/.test(raw)) return false;
  const age = now - Number(raw);
  return age >= 0 && age < DEPLOY_TRUST_MS;
}

/** True when the page we came from is vercel.com or a subdomain, over https. A missing referrer is false. */
export function fromVercel(referrer: string): boolean {
  try {
    const u = new URL(referrer);
    return u.protocol === "https:" && (u.hostname === "vercel.com" || u.hostname.endsWith(".vercel.com"));
  } catch { return false; }
}
