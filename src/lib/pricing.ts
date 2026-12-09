// Starter rates for the customer-facing estimate (CAD, before GST/QST).
export const RATES = {
  base: 150,
  perKm: 2.75,
  minimum: 250,
  freight: { dry: 1, reefer: 1.25, flatbed: 1.15, ltl: 1 } as Record<string, number>,
};

export function estimatePrice(km: number, freight: string): number {
  const mult = RATES.freight[freight] ?? 1;
  const raw = (RATES.base + RATES.perKm * km) * mult;
  return Math.max(RATES.minimum, Math.round(raw / 5) * 5);
}

type Pt = { lat: number; lon: number };
export class AddressLookupError extends Error {
  constructor(public readonly field: "pickup" | "dropoff") {
    super(`${field} address not found`);
    this.name = "AddressLookupError";
  }
}
async function geocode(q: string): Promise<Pt | null> {
  const r = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=ca,us&q=${encodeURIComponent(q.trim())}`, { signal: AbortSignal.timeout(8000) });
  if (!r.ok) throw new Error("Address service unavailable");
  const j = (await r.json()) as { lat: string; lon: string }[];
  const f = j[0];
  if (!f) return null;
  const lat = Number(f.lat), lon = Number(f.lon);
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) throw new Error("Invalid map coordinates");
  return { lat, lon };
}

/** Driving distance in km between two addresses, or null if not found. */
export async function routeKm(from: string, to: string): Promise<number | null> {
  const [a, b] = await Promise.all([geocode(from), geocode(to)]);
  if (!a) throw new AddressLookupError("pickup");
  if (!b) throw new AddressLookupError("dropoff");
  try {
    const r = await fetch(`https://router.project-osrm.org/route/v1/driving/${a.lon},${a.lat};${b.lon},${b.lat}?overview=false`, { signal: AbortSignal.timeout(8000) });
    if (!r.ok) throw new Error("Routing service unavailable");
    const j = (await r.json()) as { routes?: { distance: number }[] };
    const d = j.routes?.[0]?.distance;
    if (d != null && Number.isFinite(d) && d >= 0) return Math.round(d / 1000);
  } catch { /* fall back to straight line */ }
  const R = 6371, rad = Math.PI / 180;
  const h = Math.sin(((b.lat - a.lat) * rad) / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(((b.lon - a.lon) * rad) / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(h)) * 1.25);
}
