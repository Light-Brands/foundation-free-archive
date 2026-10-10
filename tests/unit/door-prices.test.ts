import { describe, it, expect } from "vitest";
import { staleDoors } from "../../scripts/check-door-prices.mjs";

describe("staleDoors", () => {
  it("names doors checked more than 100 days ago", () => {
    const today = new Date("2027-01-20T00:00:00Z");
    expect(staleDoors([{ id: "a", priceChecked: "2026-10-10" }, { id: "b", priceChecked: "2027-01-01" }], today)).toEqual(["a"]);
  });
  it("treats an unreadable date as stale", () => {
    expect(staleDoors([{ id: "a", priceChecked: "soon" }], new Date())).toEqual(["a"]);
  });
});
