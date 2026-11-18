export const MILESTONES = ["confirmed", "toPickup", "loaded", "inTransit", "delivered"] as const;
export type Shipment = {
  id: string; token: string; from: string; to: string; status: number; progress: number;
  etaMin: number; driver: string; truck: string; delay?: { en: string; fr: string };
};
export const shipments: Shipment[] = [
  { id: "QC-24817", token: "trk-7f3a9c", from: "Montréal, QC", to: "Toronto, ON", status: 3, progress: 0.62, etaMin: 205, driver: "Marc L.", truck: "#12",
    delay: { en: "Slowdown on Champlain Bridge (+15 min)", fr: "Ralentissement au pont Champlain (+15 min)" } },
  { id: "QC-24822", token: "trk-2b81de", from: "Laval, QC", to: "Ottawa, ON", status: 1, progress: 0.08, etaMin: 340, driver: "Sophie T.", truck: "#07" },
];
export const scheduledPickups = [
  { id: "QC-24830", place: "Entrepôt Saint-Laurent", date: "Nov 19 · 08:00" },
  { id: "QC-24834", place: "Port de Montréal – Dock 4", date: "Nov 20 · 13:30" },
];
export const pastShipments = [
  { id: "QC-24790", from: "Québec, QC", to: "Montréal, QC", date: "2026-11-14", signedBy: "J. Tremblay", amount: 1240 },
  { id: "QC-24771", from: "Montréal, QC", to: "Kingston, ON", date: "2026-11-10", signedBy: "R. Patel", amount: 1875 },
  { id: "QC-24755", from: "Sherbrooke, QC", to: "Laval, QC", date: "2026-11-03", signedBy: "M. Gagnon", amount: 860 },
];
export type Facility = { name: string; address: string; hours: string; gate: string; forklift: boolean };
export const defaultFacilities: Facility[] = [
  { name: "Entrepôt Saint-Laurent", address: "2500 Boul. Thimens, Saint-Laurent, QC", hours: "07:00–16:00", gate: "4821#", forklift: true },
  { name: "Port de Montréal – Dock 4", address: "2100 Av. Pierre-Dupuy, Montréal, QC", hours: "06:00–22:00", gate: "—", forklift: true },
];
export type LoadRequest = { id: string; type: string; origin: string; destination: string; date: string; window: string; freight: string; weight: string; notes: string; status: "pending" | "approved" };

function load<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch { return fallback; }
}
export const store = {
  facilities: () => load<Facility[]>("facilities", defaultFacilities),
  setFacilities: (f: Facility[]) => localStorage.setItem("facilities", JSON.stringify(f)),
  requests: () => load<LoadRequest[]>("requests", []),
  setRequests: (r: LoadRequest[]) => localStorage.setItem("requests", JSON.stringify(r)),
};
export const fmtEta = (min: number) => `${Math.floor(min / 60)}h ${String(min % 60).padStart(2, "0")}m`;
