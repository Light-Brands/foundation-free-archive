import { describe, it, expect } from "vitest";
import { liveLights } from "@/lib/setup/live";

const base = { onVercel: true, productionUrl: "harbor.vercel.app", businessName: "Harbor Studio", database: "ok" as const, aiRoute: true, repo: "harbor-studio/command-center" };

describe("liveLights", () => {
  it("is all green on a healthy fresh deploy", () => {
    expect(liveLights(base).every((l) => l.state === "done")).toBe(true);
  });
  it("names each light in order", () => {
    expect(liveLights(base).map((l) => l.id)).toEqual(["site", "database", "ai", "code"]);
  });
  it("turns the database light to next in preview with the reason", () => {
    const db = liveLights({ ...base, database: "preview" }).find((l) => l.id === "database")!;
    expect(db.state).toBe("next");
    expect(db.detail).toMatch(/not saving/i);
  });
  it("turns the AI light to next off Vercel's AI route", () => {
    expect(liveLights({ ...base, aiRoute: false }).find((l) => l.id === "ai")!.state).toBe("next");
  });
  it("turns the code light to next with no repository", () => {
    expect(liveLights({ ...base, repo: null }).find((l) => l.id === "code")!.state).toBe("next");
  });
  it("uses no long or short dashes", () => {
    expect(JSON.stringify(liveLights({ ...base, database: "error", aiRoute: false, repo: null }))).not.toMatch(/[–—]/);
  });
});
