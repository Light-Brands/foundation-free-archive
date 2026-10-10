import { describe, it, expect } from "vitest";
import { normalizeHostedUrl } from "@/lib/db/hosted-url";

const NEON = "postgresql://u:p@ep-cool-river-123456-pooler.us-east-2.aws.neon.tech/neondb?sslmode=require&channel_binding=require";

describe("normalizeHostedUrl", () => {
  it("upgrades a Neon address to full certificate checks and drops channel_binding", () => {
    const out = new URL(normalizeHostedUrl(NEON));
    expect(out.searchParams.get("sslmode")).toBe("verify-full");
    expect(out.searchParams.has("channel_binding")).toBe(false);
    expect(out.hostname).toBe("ep-cool-river-123456-pooler.us-east-2.aws.neon.tech");
  });
  it("leaves other hosts exactly as they are", () => {
    const other = "postgresql://u:p@db.example.com/app?sslmode=require";
    expect(normalizeHostedUrl(other)).toBe(other);
  });
  it("leaves a Neon address that already verifies alone", () => {
    const ok = "postgresql://u:p@ep-x.neon.tech/neondb?sslmode=verify-full";
    expect(normalizeHostedUrl(ok)).toBe(ok);
  });
  it("returns a malformed address unchanged so the existing checks report it", () => {
    expect(normalizeHostedUrl("not a url")).toBe("not a url");
  });
  it("never upgrades a look alike host", () => {
    const fake = "postgresql://u:p@neon.tech.evil.example/app?sslmode=require";
    expect(normalizeHostedUrl(fake)).toBe(fake);
  });
});
