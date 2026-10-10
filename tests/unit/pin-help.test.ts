import { describe, it, expect } from "vitest";
import { vercelPinSteps } from "@/lib/setup/pin-help";

describe("vercelPinSteps", () => {
  it("walks Settings, Environment Variables, FOUNDATION_PIN, Redeploy", () => {
    const text = vercelPinSteps(null).map((s) => s.text).join(" ");
    for (const word of ["Settings", "Environment Variables", "FOUNDATION_PIN", "Redeploy", "6 to 12 digits"]) expect(text).toContain(word);
  });
  it("never names a terminal or a command", () => {
    const text = vercelPinSteps(null).map((s) => s.text).join(" ").toLowerCase();
    for (const word of ["terminal", "npm", "command line", "paste"]) expect(text).not.toContain(word);
  });
  it("links the project's settings when the production address is known", () => {
    const steps = vercelPinSteps("harbor-command-center.vercel.app");
    expect(steps.some((s) => s.href === "https://vercel.com/dashboard")).toBe(true);
  });
  it("uses no long or short dashes", () => {
    expect(vercelPinSteps(null).map((s) => s.text).join(" ")).not.toMatch(/[–—]/);
  });
});
