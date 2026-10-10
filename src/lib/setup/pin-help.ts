// What a deployed command center with no PIN shows: the fix in Vercel's own words, with no terminal anywhere.
export type PinStep = { text: string; href?: string };

export function vercelPinSteps(projectUrl: string | null): PinStep[] {
  return [
    { text: "Open your project on Vercel.", href: "https://vercel.com/dashboard" },
    { text: "Go to Settings, then Environment Variables." },
    { text: "Add FOUNDATION_PIN with a PIN of 6 to 12 digits, for all environments." },
    { text: "Open Deployments, choose the latest one, and press Redeploy. Your PIN works in about a minute." },
    ...(projectUrl ? [{ text: `Then come back to ${projectUrl}.` }] : []),
  ];
}
