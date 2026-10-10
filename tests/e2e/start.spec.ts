import { test, expect } from "@playwright/test";
const BASE = "http://localhost:3101";

test("the start page shows three steps and a Deploy button that carries Neon", async ({ page }) => {
  await page.goto(`${BASE}/start`);
  await expect(page.getByRole("heading", { name: "Your command center, in three steps" })).toBeVisible();
  const href = await page.getByRole("link", { name: /deploy/i }).getAttribute("href");
  expect(href).toContain("vercel.com/new/clone");
  expect(decodeURIComponent(href!)).toContain('"integrationSlug":"neon"');
});

const GOOD = `${BASE}/start/ready?deployment-url=command-center-abc.vercel.app&repository-url=${encodeURIComponent("https://github.com/harbor-studio/command-center")}`;
const PHISH = `${BASE}/start/ready?deployment-url=phish.vercel.app&repository-url=${encodeURIComponent("https://github.com/attacker/evil")}`;

test("a crafted link with no Deploy click shows no site link and no attacker repository", async ({ page }) => {
  await page.goto(PHISH);
  await expect(page.getByRole("heading", { name: "Find your command center" })).toBeVisible();
  await expect(page.locator("a[href*='phish.vercel.app']")).toHaveCount(0);
  const hrefs = await page.locator("a").evaluateAll((as) => as.map((a) => a.getAttribute("href") ?? ""));
  expect(hrefs.some((h) => decodeURIComponent(h).includes("attacker/evil"))).toBe(false);
  await expect(page.getByRole("link", { name: "Find your command center on Vercel" })).toHaveAttribute("href", "https://vercel.com/dashboard");
});

// Press Deploy with the Vercel navigation intercepted, and return the address Vercel would send the member back to,
// pointed at the local server, with the params Vercel appends.
async function pressDeploy(page: import("@playwright/test").Page): Promise<string> {
  let redirect = "";
  await page.route("https://vercel.com/**", (route) => {
    redirect = new URL(route.request().url()).searchParams.get("redirect-url") ?? "";
    return route.abort();
  });
  await page.goto(`${BASE}/start`);
  await page.getByRole("link", { name: /deploy/i }).click().catch(() => {});
  await expect.poll(() => redirect).not.toBe("");
  const u = new URL(redirect);
  expect(u.searchParams.get("n")).toMatch(/^[0-9a-f]{32}$/);
  const back = new URL(`${BASE}${u.pathname}${u.search}`);
  back.searchParams.set("deployment-url", "command-center-abc.vercel.app");
  back.searchParams.set("repository-url", "https://github.com/harbor-studio/command-center");
  return back.toString();
}

test("the genuine return opens the member's site and repository in the Claude door, once", async ({ page }) => {
  const back = await pressDeploy(page);
  await page.goto(back);
  await expect(page.getByRole("link", { name: "Open my command center" })).toHaveAttribute("href", "https://command-center-abc.vercel.app");
  await expect(page.getByText("Check this is yours.")).toBeVisible();
  const claude = await page.getByRole("link", { name: "Open in Claude" }).getAttribute("href");
  expect(new URL(claude!).searchParams.get("repositories")).toBe("harbor-studio/command-center");
  await page.goto(back);
  await expect(page.getByRole("heading", { name: "Find your command center" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Open my command center" })).toHaveCount(0);
});

test("after a real Deploy click, a crafted link with a wrong or missing n is untrusted", async ({ page }) => {
  await pressDeploy(page);
  for (const url of [PHISH, `${PHISH}&n=${"a".repeat(32)}`]) {
    await page.goto(url);
    await expect(page.getByRole("heading", { name: "Find your command center" })).toBeVisible();
    await expect(page.locator("a[href*='phish.vercel.app']")).toHaveCount(0);
    const hrefs = await page.locator("a").evaluateAll((as) => as.map((a) => a.getAttribute("href") ?? ""));
    expect(hrefs.some((h) => decodeURIComponent(h).includes("attacker/evil"))).toBe(false);
  }
});

test("a nonce older than 60 minutes is untrusted", async ({ browser }) => {
  const n = "0123456789abcdef0123456789abcdef";
  const ctx = await browser.newContext();
  await ctx.addInitScript(([k, v]) => { try { window.localStorage.setItem(k, v); } catch {} }, ["foundation.start.deployNonce", JSON.stringify({ n, at: Date.now() - 61 * 60_000 })]);
  const page = await ctx.newPage();
  await page.goto(`${GOOD}&n=${n}`);
  await expect(page.getByRole("heading", { name: "Find your command center" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Open my command center" })).toHaveCount(0);
  await ctx.close();
});

test("a hostile return renders nothing unsafe", async ({ page }) => {
  await page.goto(`${BASE}/start/ready?deployment-url=javascript:alert(1)&project-name=%3Cscript%3E`);
  await expect(page.locator("a[href^='javascript:']")).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Open my command center" })).toHaveCount(0);
});

test("the start page works with storage blocked", async ({ browser }) => {
  const ctx = await browser.newContext();
  await ctx.addInitScript(() => { Object.defineProperty(window, "localStorage", { get() { throw new Error("blocked"); } }); });
  const page = await ctx.newPage();
  await page.goto(`${BASE}/start`);
  await expect(page.getByRole("heading", { name: "Your command center, in three steps" })).toBeVisible();
  await ctx.close();
});

test("the start page is not found where it is switched off", async ({ page }) => {
  const res = await page.goto("http://localhost:3100/start");
  expect(res?.status()).toBe(404);
});

test("ticking the accounts step lights it now and after a reload", async ({ page }) => {
  await page.goto(`${BASE}/start`);
  const light = page.locator("li").first().locator("span[aria-hidden]");
  await expect(light).not.toHaveClass(/bg-highlight/);
  await page.getByRole("button", { name: /ready/i }).click();
  await expect(light).toHaveClass(/bg-highlight/);
  await page.reload();
  await expect(light).toHaveClass(/bg-highlight/);
});
