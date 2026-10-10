// Every AI assistant that can work on a GitHub repository in the cloud. Adding or changing one is an edit here.
// Prices and plans were read from each vendor's own pages on the priceChecked date. Only Claude documents an address
// that accepts a repository and a prompt (code.claude.com/docs/en/web-quickstart, "Pre-fill sessions"); every other
// door opens its start page and the member picks the repository there.
export type DoorId = "claude" | "codex" | "copilot" | "jules" | "cursor";
export type Door = {
  id: DoorId; name: string; company: string; placement: "top" | "strong" | "more";
  plan: string; monthly: string; free: string | null; pricingUrl: string; priceChecked: string;
  connect: string[];
  open(repo: string | null, prompt: string): { href: string; prefilled: boolean };
};

export const FIRST_MESSAGE = "Read AGENTS.md, then walk me through my first session.";

export const COST_LESSON = [
  "Your AI assistant is the one ongoing cost.",
  "An assistant runs on computing power, and every message uses tokens. That cost exists whichever company you choose.",
  "Choose a plan the way you would a phone plan: by how much you will use it. You can change plans any time.",
];

const REPO = /^[A-Za-z0-9-]{1,39}\/[A-Za-z0-9._-]{1,100}$/;
const safeRepo = (repo: string | null) => (repo && REPO.test(repo) && !/\/\.+$/.test(repo) ? repo : null);
const q = (pairs: Record<string, string>) => new URLSearchParams(pairs).toString().replace(/\+/g, "%20");
const startPage = (href: string) => () => ({ href, prefilled: false });
const CHECKED = "2026-10-10";

export const DOORS: Door[] = [
  {
    id: "claude", name: "Claude", company: "Anthropic", placement: "top",
    plan: "Claude Pro", monthly: "$20 a month, or Max from $100 a month", free: null,
    pricingUrl: "https://claude.com/pricing", priceChecked: CHECKED,
    connect: ["Sign in to Claude.", "When Claude asks, press Connect GitHub and allow your command-center repository."],
    open(repo, prompt) {
      const r = safeRepo(repo);
      return r
        ? { href: `https://claude.ai/code?${q({ prompt, repositories: r })}`, prefilled: true }
        : { href: `https://claude.ai/code?${q({ prompt })}`, prefilled: true };
    },
  },
  {
    id: "codex", name: "ChatGPT Codex", company: "OpenAI", placement: "strong",
    plan: "ChatGPT Plus", monthly: "$20 a month, or Pro from $100 a month", free: "Included on the Free plan, with limits",
    pricingUrl: "https://developers.openai.com/codex/pricing", priceChecked: CHECKED,
    connect: ["Sign in to ChatGPT and open Codex.", "Choose Work in Cloud, press Connect GitHub and allow your command-center repository."],
    open: startPage("https://chatgpt.com/codex"),
  },
  {
    id: "copilot", name: "GitHub Copilot", company: "GitHub", placement: "more",
    plan: "Copilot Pro", monthly: "$10 a month, or Pro+ at $39 a month", free: null,
    pricingUrl: "https://github.com/features/copilot/plans", priceChecked: CHECKED,
    connect: ["Sign in to GitHub with the account that owns your command-center repository.", "Open the Agents panel and pick the repository."],
    open: startPage("https://github.com/copilot/agents"),
  },
  {
    id: "jules", name: "Jules", company: "Google", placement: "more",
    plan: "Jules free plan", monthly: "$0, or Google AI Pro at $19.99 a month", free: "15 tasks a day",
    pricingUrl: "https://one.google.com/about/google-ai-plans/", priceChecked: CHECKED,
    connect: ["Sign in with your Google account.", "Press Connect to GitHub account and allow your command-center repository."],
    open: startPage("https://jules.google.com"),
  },
  {
    id: "cursor", name: "Cursor", company: "Anysphere", placement: "more",
    plan: "Cursor Pro", monthly: "$20 a month, plus usage at model prices", free: null,
    pricingUrl: "https://cursor.com/pricing", priceChecked: CHECKED,
    connect: ["Sign in to Cursor.", "Connect GitHub when asked, set a spend limit, and choose your command-center repository."],
    open: startPage("https://cursor.com/agents"),
  },
];

export function doorById(id: string): Door | undefined {
  return DOORS.find((d) => d.id === id);
}
