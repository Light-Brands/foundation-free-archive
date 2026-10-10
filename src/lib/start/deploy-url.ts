// The one Deploy button: the member's own GitHub copy, Vercel project and Neon database, then back to us.
// Parameters per vercel.com/docs/deploy-button/source and /callback (checked October 10, 2026).
export const START_ORIGIN = "https://foundation.lightbrands.ai";

export function deployUrl(opts: { redirect?: string } = {}): string {
  const p = new URLSearchParams({
    "repository-url": "https://github.com/Light-Brands/foundation",
    "project-name": "command-center",
    "repository-name": "command-center",
    env: "FOUNDATION_PIN,FOUNDATION_BUSINESS_NAME",
    envDescription: "Choose a PIN of 6 to 12 digits to open your command center, and type your business name as you want it shown.",
    stores: JSON.stringify([{ type: "integration", integrationSlug: "neon", productSlug: "neon", protocol: "storage" }]),
    "redirect-url": opts.redirect ?? `${START_ORIGIN}/start/ready`,
  });
  return `https://vercel.com/new/clone?${p.toString()}`;
}
