// What Vercel appends on the way back. Every value is checked; anything off shape is dropped, never echoed.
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
  const m = repoUrl?.match(/^https:\/\/github\.com\/([A-Za-z0-9-]{1,39})\/([A-Za-z0-9._-]{1,100}?)(?:\.git)?\/?$/);
  const repo = m ? `${m[1]}/${m[2]}` : null;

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
