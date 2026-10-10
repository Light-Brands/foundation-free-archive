import { describe, it, expect } from "vitest";
import { DOORS, doorById, FIRST_MESSAGE, COST_LESSON } from "@/lib/assistants/doors";

describe("assistant doors", () => {
  it("puts Claude on top and ChatGPT second", () => {
    expect(DOORS[0].id).toBe("claude");
    expect(DOORS[0].placement).toBe("top");
    expect(DOORS[1].id).toBe("codex");
    expect(DOORS[1].placement).toBe("strong");
  });
  it("gives every door a plan, a price, a pricing page and a checked date", () => {
    for (const d of DOORS) {
      expect(d.plan.length).toBeGreaterThan(2);
      expect(d.monthly).toMatch(/\$/);
      expect(d.pricingUrl).toMatch(/^https:\/\//);
      expect(d.priceChecked).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(d.connect.length).toBeGreaterThan(0);
    }
  });
  it("opens Claude on the member's repository with the first message", () => {
    const { href, prefilled } = doorById("claude")!.open("harbor-studio/command-center", FIRST_MESSAGE);
    expect(prefilled).toBe(true);
    const u = new URL(href);
    expect(u.origin).toBe("https://claude.ai");
    expect(u.searchParams.get("repositories")).toBe("harbor-studio/command-center");
    expect(u.searchParams.get("prompt")).toBe(FIRST_MESSAGE);
  });
  it("opens every door to an https page even when the repository is unknown", () => {
    for (const d of DOORS) {
      const { href } = d.open(null, FIRST_MESSAGE);
      expect(new URL(href).protocol).toBe("https:");
    }
  });
  it("never puts an invalid repository into a link, and keeps a valid one exactly", () => {
    const claude = doorById("claude")!;
    for (const bad of ["bad repo/<script>", "a/..", "a/.", ""]) {
      expect(new URL(claude.open(bad, FIRST_MESSAGE).href).searchParams.get("repositories")).toBeNull();
    }
    const ok = new URL(claude.open("harbor-studio/command-center", FIRST_MESSAGE).href);
    expect(ok.searchParams.get("repositories")).toBe("harbor-studio/command-center");
  });
  it("first message points at AGENTS.md", () => {
    expect(FIRST_MESSAGE).toBe("Read AGENTS.md, then walk me through my first session.");
  });
  it("teaches the one ongoing cost in plain words", () => {
    expect(COST_LESSON.join(" ")).toMatch(/tokens/);
    expect(COST_LESSON.join(" ")).not.toMatch(/[–—]|cheap/i);
  });
});
