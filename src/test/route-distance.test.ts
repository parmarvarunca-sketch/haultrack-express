import { afterEach, describe, expect, it, vi } from "vitest";
import { AddressLookupError, routeKm } from "@/lib/pricing";

afterEach(() => vi.unstubAllGlobals());
const point = [{ lat: "45.4766335", lon: "-73.7770368" }];
const response = (data: unknown) => new Response(JSON.stringify(data), { status: 200 });

describe("booking address lookup", () => {
  it("identifies an unrecognized drop-off rather than inventing a price", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValueOnce(response(point)).mockResolvedValueOnce(response([])));
    await expect(routeKm("2000 chemin saint francois, montreal", "Ln S Gerrard E George, Toronto, ON M5A 2N2"))
      .rejects.toMatchObject({ name: "AddressLookupError", field: "dropoff" });
  });
  it("identifies an unrecognized pickup", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValueOnce(response([])).mockResolvedValueOnce(response(point)));
    await expect(routeKm("unknown pickup", "Toronto")).rejects.toMatchObject({ field: "pickup" });
  });
  it("does not blame the address when the service is unavailable", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("Unavailable", { status: 503 })));
    await expect(routeKm("Montreal", "Toronto")).rejects.not.toBeInstanceOf(AddressLookupError);
  });
  it("uses the returned road distance for matched addresses", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValueOnce(response(point)).mockResolvedValueOnce(response(point))
      .mockResolvedValueOnce(response({ routes: [{ distance: 542000 }] })));
    await expect(routeKm("Montreal", "Toronto")).resolves.toBe(542);
  });
});