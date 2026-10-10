import { describe, it, expect } from "vitest";
import config from "../../playwright.config";

// A developer's .env.local can name the chief of staff, which seeds the profile and changes every prompt the first-win
// spec reads. Each end-to-end server blanks it, so a run reads the same on every machine.
describe("playwright.config.ts", () => {
  it("blanks the chief of staff name for every server it starts", () => {
    const servers = ([] as { env?: Record<string, string> }[]).concat(config.webServer ?? []);
    expect(servers.length).toBeGreaterThan(0);
    for (const s of servers) expect(s.env?.FOUNDATION_CHIEF_NAME).toBe("");
  });
});
