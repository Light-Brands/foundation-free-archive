import { describe, it, expect } from "vitest";
import fs from "node:fs";

const agents = fs.readFileSync("AGENTS.md", "utf8");
const claude = fs.readFileSync("CLAUDE.md", "utf8");

describe("one guide for every assistant", () => {
  it("AGENTS.md holds the rules", () => {
    expect(agents).toContain("src/proxy.ts");
    expect(agents).toContain("getDb()");
    expect(agents.length).toBeGreaterThan(4000);
  });
  it("CLAUDE.md imports AGENTS.md and stays short", () => {
    expect(claude.split("\n").some((l) => l.trim() === "@AGENTS.md")).toBe(true);
    expect(claude.length).toBeLessThan(2500);
  });
  it("the guide has no long or short dashes", () => {
    expect(agents + claude).not.toMatch(/[–—]/);
  });
});
