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

test("after pressing Deploy, the ready page opens the member's site and repository in the Claude door", async ({ page }) => {
  await page.route("https://vercel.com/**", (route) => route.abort());
  await page.goto(`${BASE}/start`);
  await page.getByRole("link", { name: /deploy/i }).click().catch(() => {});
  await page.goto(GOOD, { referer: "https://vercel.com/" });
  await expect(page.getByRole("link", { name: "Open my command center" })).toHaveAttribute("href", "https://command-center-abc.vercel.app");
  await expect(page.getByText("Check this is yours.")).toBeVisible();
  const claude = await page.getByRole("link", { name: "Open in Claude" }).getAttribute("href");
  expect(new URL(claude!).searchParams.get("repositories")).toBe("harbor-studio/command-center");
});

test("a fresh Deploy click without a Vercel referrer stays untrusted", async ({ page }) => {
  await page.route("https://vercel.com/**", (route) => route.abort());
  await page.goto(`${BASE}/start`);
  await page.getByRole("link", { name: /deploy/i }).click().catch(() => {});
  await page.goto(GOOD);
  await expect(page.getByRole("heading", { name: "Find your command center" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Open my command center" })).toHaveCount(0);
});

test("the Deploy click counts once", async ({ page }) => {
  await page.route("https://vercel.com/**", (route) => route.abort());
  await page.goto(`${BASE}/start`);
  await page.getByRole("link", { name: /deploy/i }).click().catch(() => {});
  await page.goto(GOOD, { referer: "https://vercel.com/" });
  await expect(page.getByRole("link", { name: "Open my command center" })).toBeVisible();
  await page.goto(PHISH, { referer: "https://vercel.com/" });
  await expect(page.getByRole("heading", { name: "Find your command center" })).toBeVisible();
  await expect(page.locator("a[href*='phish.vercel.app']")).toHaveCount(0);
});

test("a Deploy click older than 60 minutes is untrusted", async ({ browser }) => {
  const ctx = await browser.newContext();
  await ctx.addInitScript((t) => { try { window.localStorage.setItem("foundation.start.deployClickedAt", String(t)); } catch {} }, Date.now() - 61 * 60_000);
  const page = await ctx.newPage();
  await page.goto(GOOD);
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
