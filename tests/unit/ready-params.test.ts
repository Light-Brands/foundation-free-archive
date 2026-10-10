import { describe, it, expect } from "vitest";
import { readyParams, deployTrusted, fromVercel } from "@/lib/start/ready-params";

describe("readyParams", () => {
  it("reads what Vercel appends", () => {
    const r = readyParams({
      "project-name": "command-center",
      "deployment-url": "command-center-abc.vercel.app",
      "repository-url": "https://github.com/harbor-studio/command-center",
      "project-dashboard-url": "https://vercel.com/harbor/command-center",
    });
    expect(r).toEqual({ projectName: "command-center", siteUrl: "https://command-center-abc.vercel.app", repo: "harbor-studio/command-center", dashboardUrl: "https://vercel.com/harbor/command-center" });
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

describe("deployTrusted", () => {
  const now = 10_000_000_000;
  it("trusts a Deploy click under 60 minutes old", () => {
    expect(deployTrusted(String(now - 59 * 60_000), now)).toBe(true);
  });
  it("does not trust a missing, old, future or garbled marker", () => {
    expect(deployTrusted(null, now)).toBe(false);
    expect(deployTrusted(String(now - 61 * 60_000), now)).toBe(false);
    expect(deployTrusted(String(now + 60_000), now)).toBe(false);
    expect(deployTrusted("abc", now)).toBe(false);
  });
});

describe("fromVercel", () => {
  it("accepts https vercel.com and its subdomains", () => {
    expect(fromVercel("https://vercel.com/new/clone?x=1")).toBe(true);
    expect(fromVercel("https://www.vercel.com/")).toBe(true);
  });
  it("rejects everything else", () => {
    for (const r of ["", "https://evil.vercel.app/", "https://vercel.com.evil.example/", "http://vercel.com/", "garbage", "https://notvercel.com/"]) {
      expect(fromVercel(r)).toBe(false);
    }
  });
});
