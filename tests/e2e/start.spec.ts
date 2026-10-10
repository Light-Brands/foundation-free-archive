import { test, expect } from "@playwright/test";
const BASE = "http://localhost:3101";

test("the start page shows three steps and a Deploy button that carries Neon", async ({ page }) => {
  await page.goto(`${BASE}/start`);
  await expect(page.getByRole("heading", { name: "Your command center, in three steps" })).toBeVisible();
  const href = await page.getByRole("link", { name: /deploy/i }).getAttribute("href");
  expect(href).toContain("vercel.com/new/clone");
  expect(decodeURIComponent(href!)).toContain('"integrationSlug":"neon"');
});

test("the ready page opens the member's site and their repository in the Claude door", async ({ page }) => {
  await page.goto(`${BASE}/start/ready?deployment-url=command-center-abc.vercel.app&repository-url=${encodeURIComponent("https://github.com/harbor-studio/command-center")}`);
  await expect(page.getByRole("link", { name: "Open my command center" })).toHaveAttribute("href", "https://command-center-abc.vercel.app");
  const claude = await page.getByRole("link", { name: "Open in Claude" }).getAttribute("href");
  expect(new URL(claude!).searchParams.get("repositories")).toBe("harbor-studio/command-center");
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
