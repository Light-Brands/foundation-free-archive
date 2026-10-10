import { describe, it, expect } from "vitest";
import { readyParams, nonceTrusted } from "@/lib/start/ready-params";

describe("readyParams", () => {
  it("reads what Vercel appends", () => {
    const r = readyParams({
      "project-name": "command-center",
      "deployment-url": "command-center-abc.vercel.app",
      "repository-url": "https://github.com/harbor-studio/command-center",
      "project-dashboard-url": "https://vercel.com/harbor/command-center",
    });
    expect(r).toEqual({ projectName: "command-center", siteUrl: "https://command-center-abc.vercel.app", repo: "harbor-studio/command-center", dashboardUrl: "https://vercel.com/harbor/command-center", n: null });
  });
  it("drops a repository that is not on GitHub", () => {
    expect(readyParams({ "repository-url": "https://evil.example/x/y" }).repo).toBeNull();
  });
  it("drops a site address with another scheme or host shape", () => {
    expect(readyParams({ "deployment-url": "javascript:alert(1)" }).siteUrl).toBeNull();
    expect(readyParams({ "deployment-url": "https://evil.example" }).siteUrl).toBeNull();
  });
  it("drops a dashboard address off vercel.com", () => {
    expect(readyParams({ "project-dashboard-url": "https://evil.example/x" }).dashboardUrl).toBeNull();
  });
  it("keeps only a safe project name", () => {
    expect(readyParams({ "project-name": "<script>x</script>" }).projectName).toBeNull();
  });
  it("ignores repeated values", () => {
    expect(readyParams({ "project-name": ["a", "b"] }).projectName).toBeNull();
  });
  it("accepts a .git suffix and a trailing slash", () => {
    expect(readyParams({ "repository-url": "https://github.com/a/b.git/" }).repo).toBe("a/b");
    expect(readyParams({ "repository-url": "https://github.com/a/b/" }).repo).toBe("a/b");
  });
  it("rejects dot names and owners starting with a hyphen", () => {
    expect(readyParams({ "repository-url": "https://github.com/a/." }).repo).toBeNull();
    expect(readyParams({ "repository-url": "https://github.com/a/.." }).repo).toBeNull();
    expect(readyParams({ "repository-url": "https://github.com/-a/b" }).repo).toBeNull();
    expect(readyParams({ "repository-url": "https://github.com/a/.git" }).repo).toBeNull();
  });
});

describe("readyParams nonce", () => {
  it("reads a 32 hex character n and drops anything else", () => {
    expect(readyParams({ n: "0123456789abcdef0123456789abcdef" }).n).toBe("0123456789abcdef0123456789abcdef");
    expect(readyParams({ n: "ABC" }).n).toBeNull();
    expect(readyParams({ n: "0123456789abcdef0123456789abcdeg" }).n).toBeNull();
    expect(readyParams({}).n).toBeNull();
  });
});

describe("nonceTrusted", () => {
  const now = 10_000_000_000;
  const n = "0123456789abcdef0123456789abcdef";
  const stored = (at: number, v = n) => JSON.stringify({ n: v, at });
  it("trusts a matching fresh nonce", () => {
    expect(nonceTrusted(stored(now - 59 * 60_000), n, now)).toBe(true);
  });
  it("does not trust a mismatch, a missing n, or missing or garbled storage", () => {
    expect(nonceTrusted(stored(now - 1000, "f".repeat(32)), n, now)).toBe(false);
    expect(nonceTrusted(stored(now - 1000), null, now)).toBe(false);
    expect(nonceTrusted(null, n, now)).toBe(false);
    expect(nonceTrusted("garbage", n, now)).toBe(false);
    expect(nonceTrusted(JSON.stringify({ n }), n, now)).toBe(false);
  });
  it("does not trust an expired or future nonce", () => {
    expect(nonceTrusted(stored(now - 61 * 60_000), n, now)).toBe(false);
    expect(nonceTrusted(stored(now + 60_000), n, now)).toBe(false);
  });
});
