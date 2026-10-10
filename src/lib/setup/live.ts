export type LiveFacts = { onVercel: boolean; productionUrl: string | null; businessName: string; database: "ok" | "preview" | "error"; aiRoute: boolean; repo: string | null };
export type LiveLight = { id: "site" | "database" | "ai" | "code"; label: string; state: "done" | "next"; detail: string };

export function liveLights(f: LiveFacts): LiveLight[] {
  return [
    { id: "site", label: "Your site", state: f.onVercel ? "done" : "next",
      detail: f.onVercel ? `${f.businessName} is live${f.productionUrl ? ` at ${f.productionUrl}` : ""}.` : "Running on this computer." },
    { id: "database", label: "Your database",
      state: f.database === "ok" ? "done" : "next",
      detail: f.database === "ok" ? "Saving everything you add." : f.database === "preview" ? "Not saving yet: connect a database in your Vercel project, then redeploy." : "Your database did not answer. Check it in your Vercel project, then redeploy." },
    { id: "ai", label: "Your AI", state: f.aiRoute ? "done" : "next",
      detail: f.aiRoute ? "Your Chief of Staff can reach models through your Vercel account." : "Your AI connects once this runs on Vercel." },
    { id: "code", label: "Your code", state: f.repo ? "done" : "next",
      detail: f.repo ? `Your code lives at github.com/${f.repo}.` : "Your GitHub repository is not known yet. Connect GitHub to this Vercel project." },
  ];
}
