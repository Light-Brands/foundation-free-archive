import { describe, it, expect } from "vitest";
import { readyParams } from "@/lib/start/ready-params";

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
});
