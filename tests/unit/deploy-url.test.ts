import { describe, it, expect } from "vitest";
import { deployUrl } from "@/lib/start/deploy-url";

describe("deployUrl", () => {
  const u = new URL(deployUrl());
  it("clones the public Foundation into a repo and project named command-center", () => {
    expect(u.origin + u.pathname).toBe("https://vercel.com/new/clone");
    expect(u.searchParams.get("repository-url")).toBe("https://github.com/Light-Brands/foundation");
    expect(u.searchParams.get("project-name")).toBe("command-center");
    expect(u.searchParams.get("repository-name")).toBe("command-center");
  });
  it("asks for exactly the PIN and the business name", () => {
    expect(u.searchParams.get("env")).toBe("FOUNDATION_PIN,FOUNDATION_BUSINESS_NAME");
    expect(u.searchParams.get("envDescription")).toMatch(/6 to 12 digits/);
  });
  it("adds Neon through the Vercel Marketplace", () => {
    expect(JSON.parse(u.searchParams.get("stores")!)).toEqual([{ type: "integration", integrationSlug: "neon", productSlug: "neon", protocol: "storage" }]);
  });
  it("returns to the ready page", () => {
    expect(u.searchParams.get("redirect-url")).toBe("https://foundation.lightbrands.ai/start/ready");
  });
  it("keeps a nonce inside the redirect address exactly", () => {
    const r = new URL(deployUrl({ redirect: "https://foundation.lightbrands.ai/start/ready?n=abc" }));
    expect(r.searchParams.get("redirect-url")).toBe("https://foundation.lightbrands.ai/start/ready?n=abc");
  });
});
