import { describe, expect, it } from "vitest";
import { estimatePrice } from "@/lib/pricing";

describe("estimatePrice", () => {
  it("dry van is $150 base + $2.75/km", () => { expect(estimatePrice(100, "dry")).toBe(425); });
  it("reefer adds 25%", () => { expect(estimatePrice(100, "reefer")).toBe(530); });
  it("flatbed adds 15%", () => { expect(estimatePrice(100, "flatbed")).toBe(490); });
  it("never below the $250 minimum", () => { expect(estimatePrice(10, "dry")).toBe(250); });
});
