import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Warehouse, Plus, Clock, KeyRound, Forklift } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useI18n, type Key } from "@/lib/i18n";
import { store, type Facility } from "@/lib/data";

export const Route = createFileRoute("/account")({
  head: () => ({ meta: [
    { title: "Facilities & Account – 94086063 Québec Inc." },
    { name: "description", content: "Saved docks, alert preferences and language." },
    { property: "og:title", content: "Facilities & Account – 94086063 Québec Inc." },
    { property: "og:description", content: "Saved docks, alert preferences and language." },
  ] }),
  component: Account,
});

const EVENTS: Key[] = ["arrivedPickup", "departed", "majorDelay", "completed"];
const input = "w-full rounded-lg border bg-card px-3 py-2 text-sm";

function Account() {
  const { t, lang, setLang } = useI18n();
  const [locs, setLocs] = useState<Facility[]>([]);
  const [adding, setAdding] = useState(false);
  const [alerts, setAlerts] = useState<Record<string, boolean>>({});
  useEffect(() => {
    setLocs(store.facilities());
    setAlerts(JSON.parse(localStorage.getItem("alerts") || "{}"));
  }, []);
  const toggle = (k: string) => { const n = { ...alerts, [k]: !alerts[k] }; setAlerts(n); localStorage.setItem("alerts", JSON.stringify(n)); };
  return (
    <AppShell>
      <h2 className="font-display text-lg font-bold">{t("facilities")}</h2>
      <div className="mt-3 space-y-2">
        {locs.map((l) => (
          <div key={l.name} className="rounded-xl border bg-card p-3">
            <div className="flex gap-3"><Warehouse className="h-5 w-5 shrink-0 text-primary" />
              <div><p className="text-sm font-semibold">{l.name}</p><p className="text-xs text-muted-foreground">{l.address}</p></div></div>
            <div className="mt-2 flex flex-wrap gap-2 text-xs">
              <span className="flex items-center gap-1 rounded-full bg-muted px-2 py-0.5"><Clock className="h-3 w-3" />{l.hours}</span>
              <span className="flex items-center gap-1 rounded-full bg-muted px-2 py-0.5"><KeyRound className="h-3 w-3" />{l.gate}</span>
              <span className="flex items-center gap-1 rounded-full bg-muted px-2 py-0.5"><Forklift className="h-3 w-3" />{l.forklift ? t("yes") : t("no")}</span>
            </div>
          </div>
        ))}
        {adding ? (
          <form className="space-y-2 rounded-xl border bg-card p-3" onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget); const g = (k: string) => String(f.get(k) ?? "").trim().slice(0, 200);
            if (!g("name") || !g("address")) return;
            const next = [...locs, { name: g("name"), address: g("address"), hours: g("hours") || "—", gate: g("gate") || "—", forklift: f.get("forklift") === "on" }];
            setLocs(next); store.setFacilities(next); setAdding(false);
          }}>
            <input name="name" placeholder={`${t("name")} *`} className={input} />
            <input name="address" placeholder={`${t("address")} *`} className={input} />
            <div className="grid grid-cols-2 gap-2">
              <input name="hours" placeholder={t("dockHours")} className={input} />
              <input name="gate" placeholder={t("gateCode")} className={input} />
            </div>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="forklift" className="h-4 w-4 accent-primary" />{t("forklift")}</label>
            <button className="w-full rounded-lg bg-primary py-2 text-sm font-semibold text-primary-foreground">{t("save")}</button>
          </form>
        ) : (
          <button onClick={() => setAdding(true)} className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed py-3 text-sm font-semibold text-primary">
            <Plus className="h-4 w-4" />{t("addFacility")}
          </button>
        )}
      </div>

      <h2 className="mt-7 font-display text-lg font-bold">{t("alerts")}</h2>
      <div className="mt-3 rounded-xl border bg-card">
        <div className="grid grid-cols-[1fr_3.5rem_3.5rem] border-b p-3 text-xs font-semibold text-muted-foreground">
          <span /><span className="text-center">{t("sms")}</span><span className="text-center">{t("email")}</span>
        </div>
        {EVENTS.map((ev) => (
          <div key={ev} className="grid grid-cols-[1fr_3.5rem_3.5rem] items-center border-b p-3 text-sm last:border-0">
            <span>{t(ev)}</span>
            {["sms", "email"].map((ch) => (
              <input key={ch} type="checkbox" aria-label={`${t(ev)} ${ch}`} checked={!!alerts[`${ev}-${ch}`]} onChange={() => toggle(`${ev}-${ch}`)} className="mx-auto h-5 w-5 accent-primary" />
            ))}
          </div>
        ))}
      </div>

      <h2 className="mt-7 font-display text-lg font-bold">{t("language")}</h2>
      <p className="text-xs text-muted-foreground">{t("langNote")}</p>
      <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl bg-muted p-1">
        {(["fr", "en"] as const).map((l) => (
          <button key={l} onClick={() => setLang(l)}
            className={`rounded-lg py-2 text-sm font-semibold ${lang === l ? "bg-card shadow-card" : "text-muted-foreground"}`}>
            {l === "fr" ? "Français" : "English"}
          </button>
        ))}
      </div>
    </AppShell>
  );
}
