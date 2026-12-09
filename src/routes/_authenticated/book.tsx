import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { z } from "zod";
import { AppShell } from "@/components/AppShell";
import { useI18n } from "@/lib/i18n";
import { supabase } from "@/integrations/supabase/client";
import { currentUserId } from "@/lib/db";
import { AddressLookupError, estimatePrice, routeKm } from "@/lib/pricing";

type Facility = { name: string; address: string; dock_hours: string | null; gate_code: string | null; forklift: boolean };

export const Route = createFileRoute("/_authenticated/book")({
  head: () => ({ meta: [
    { title: "Book a Load – 94086063 Québec Inc." },
    { name: "description", content: "Request a pickup, delivery or freight quote." },
    { property: "og:title", content: "Book a Load – 94086063 Québec Inc." },
    { property: "og:description", content: "Request a pickup, delivery or freight quote." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: Book,
});

const schema = z.object({
  origin: z.string().trim().min(1).max(200), destination: z.string().trim().min(1).max(200),
  date: z.string().min(1), from: z.string().max(10), to: z.string().max(10),
  freight: z.string().min(1), weight: z.string().max(10), notes: z.string().max(1000),
});
const input = "mt-1 w-full rounded-lg border bg-card px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-ring";

function Book() {
  const { t } = useI18n();
  const [type, setType] = useState<"booking" | "quote">("booking");
  const [sent, setSent] = useState(false);
  const [err, setErr] = useState(false);
  const [fac, setFac] = useState<Facility[]>([]);
  const [origin, setOrigin] = useState("");
  const [notes, setNotes] = useState("");
  const [dest, setDest] = useState("");
  const [freight, setFreight] = useState("dry");
  const [km, setKm] = useState<number | null>(null);
  const [calc, setCalc] = useState<"idle" | "busy" | "fail" | "pickup" | "dropoff">("idle");
  useEffect(() => {
    if (origin.trim().length < 3 || dest.trim().length < 3) { setKm(null); setCalc("idle"); return; }
    let live = true; setKm(null); setCalc("busy");
    const id = setTimeout(() => {
      routeKm(origin, dest).then((d) => { if (!live) return; setKm(d); setCalc(d == null ? "fail" : "idle"); })
        .catch((error: unknown) => { if (live) { setKm(null); setCalc(error instanceof AddressLookupError ? error.field : "fail"); } });
    }, 800);
    return () => { live = false; clearTimeout(id); };
  }, [origin, dest]);
  const price = km != null ? estimatePrice(km, freight) : null;
  useEffect(() => { supabase.from("facilities").select("name,address,dock_hours,gate_code,forklift").order("created_at").then(({ data }) => setFac(data ?? [])); }, []);
  const pick = (name: string) => {
    const f = fac.find((x) => x.name === name); if (!f) return;
    setOrigin(f.address);
    setNotes(`${f.name} · ${t("dockHours")}: ${f.dock_hours ?? "—"} · ${t("gateCode")}: ${f.gate_code ?? "—"} · ${t("forklift")}: ${f.forklift ? t("yes") : t("no")}`);
  };
  return (
    <AppShell>
      <h1 className="font-display text-2xl font-bold">{t("bookTitle")}</h1>
      <p className="text-sm text-muted-foreground">{t("bookSub")}</p>
      {sent ? (
        <div className="mt-6 rounded-xl bg-accent/20 p-5 font-semibold">{t("sent")}</div>
      ) : (
      <form className="mt-5 space-y-4" onSubmit={async (e) => {
        e.preventDefault();
        const r = schema.safeParse(Object.fromEntries(new FormData(e.currentTarget)));
        setErr(!r.success); if (!r.success) return;
        const d = r.data;
        const { error } = await supabase.from("load_requests").insert({
          user_id: await currentUserId(), request_type: type, origin: d.origin, destination: d.destination, pickup_date: d.date,
          window_from: d.from || null, window_to: d.to || null, freight_type: d.freight,
          weight_lbs: d.weight ? Number(d.weight) : null, dock_notes: d.notes || null,
          estimate: price, distance_km: km,
        });
        if (error) { setErr(true); return; }
        setSent(true);
      }}>
        <div className="grid grid-cols-2 gap-2 rounded-xl bg-muted p-1">
          {(["booking", "quote"] as const).map((k) => (
            <button type="button" key={k} onClick={() => setType(k)}
              className={`rounded-lg py-2 text-sm font-semibold ${type === k ? "bg-card shadow-card" : "text-muted-foreground"}`}>{t(k)}</button>
          ))}
        </div>
        {fac.length > 0 && (
          <label className="block text-sm font-medium">{t("useSaved")}
            <select className={input} defaultValue="" onChange={(e) => pick(e.target.value)}>
              <option value="">—</option>{fac.map((f) => <option key={f.name}>{f.name}</option>)}
            </select>
          </label>
        )}
        <label className="block text-sm font-medium">{t("origin")} *<input name="origin" value={origin} onChange={(e) => setOrigin(e.target.value)} className={input} /></label>
        <label className="block text-sm font-medium">{t("destination")} *<input name="destination" value={dest} onChange={(e) => setDest(e.target.value)} className={input} /></label>
        <label className="block text-sm font-medium">{t("date")} *<input name="date" type="date" className={input} /></label>
        <div className="grid grid-cols-2 gap-3">
          <label className="block text-sm font-medium">{t("windowFrom")}<input name="from" type="time" className={input} /></label>
          <label className="block text-sm font-medium">{t("windowTo")}<input name="to" type="time" className={input} /></label>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <label className="block text-sm font-medium">{t("freightType")} *
            <select name="freight" value={freight} onChange={(e) => setFreight(e.target.value)} className={input}>{(["dry", "reefer", "flatbed", "ltl"] as const).map((k) => <option key={k} value={k}>{t(k)}</option>)}</select>
          </label>
          <label className="block text-sm font-medium">{t("weight")}<input name="weight" type="number" className={input} /></label>
        </div>
        <label className="block text-sm font-medium">{t("dockNotes")}<textarea name="notes" value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={1000} rows={3} className={input} /></label>
        <div className="rounded-xl border-2 border-primary/30 bg-primary/5 p-4" aria-live="polite">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{t("estimate")}</p>
          {calc === "busy" ? <p className="mt-1 text-lg font-semibold">{t("estimating")}</p>
            : price != null ? <>
              <p className="mt-1 font-display text-3xl font-bold text-primary">${price.toLocaleString()} <span className="text-sm font-medium text-muted-foreground">CAD</span></p>
              <p className="text-xs text-muted-foreground">{km} km · {t("estimateNote")}</p>
            </>
            : <p className="mt-1 text-sm text-muted-foreground">{calc === "pickup" ? t("estimatePickupFail") : calc === "dropoff" ? t("estimateDropoffFail") : calc === "fail" ? t("estimateFail") : t("estimateHint")}</p>}
        </div>
        {err && <p className="text-sm text-destructive">{t("required")}</p>}
        <button className="w-full rounded-xl bg-primary py-3.5 font-semibold text-primary-foreground">{t("submit")}</button>
      </form>)}
    </AppShell>
  );
}
