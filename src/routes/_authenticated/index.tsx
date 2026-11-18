import { createFileRoute, Link } from "@tanstack/react-router";
import { MapPin, Calendar, ArrowRight, ChevronRight } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useI18n } from "@/lib/i18n";
import { shipments, scheduledPickups, MILESTONES, fmtEta } from "@/lib/data";

export const Route = createFileRoute("/_authenticated/")({
  head: () => ({ meta: [
    { title: "Dashboard – 94086063 Québec Inc. Transport" },
    { name: "description", content: "Track active shipments and scheduled pickups." },
    { property: "og:title", content: "Dashboard – 94086063 Québec Inc. Transport" },
    { property: "og:description", content: "Track active shipments and scheduled pickups." },
  ] }),
  component: Dashboard,
});

function Dashboard() {
  const { t } = useI18n();
  return (
    <AppShell>
      <h1 className="font-display text-2xl font-bold">{t("hello")} 👋</h1>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <Link to="/book" className="rounded-xl bg-accent p-4 font-semibold text-accent-foreground shadow-card">{t("newLoad")}</Link>
        <Link to="/book" className="rounded-xl border bg-card p-4 font-semibold shadow-card">{t("getQuote")}</Link>
      </div>
      <h2 className="mt-7 mb-3 font-display text-lg font-bold">{t("active")}</h2>
      <div className="space-y-3">
        {shipments.map((s) => (
          <Link key={s.id} to="/shipment/$id" params={{ id: s.id }} className="block rounded-xl border bg-card p-4 shadow-card">
            <div className="flex justify-between text-xs">
              <span className="font-mono font-semibold">{s.id}</span>
              <span className="rounded-full bg-accent/20 px-2 py-0.5 font-semibold text-accent-foreground">{t(MILESTONES[s.status] ?? "confirmed")}</span>
            </div>
            <p className="mt-2 flex items-center gap-2 font-semibold">{s.from} <ArrowRight className="h-4 w-4" /> {s.to}</p>
            <div className="mt-3 flex gap-1">
              {MILESTONES.map((m, i) => <span key={m} className={`h-1.5 flex-1 rounded-full ${i <= s.status ? "bg-accent" : "bg-muted"}`} />)}
            </div>
            <p className="mt-2 flex items-center justify-between text-xs text-muted-foreground">{t("eta")}: {fmtEta(s.etaMin)} <ChevronRight className="h-4 w-4" /></p>
          </Link>
        ))}
      </div>
      <h2 className="mt-7 mb-3 font-display text-lg font-bold">{t("scheduled")}</h2>
      <div className="space-y-2">
        {scheduledPickups.map((p) => (
          <div key={p.id} className="flex items-center gap-3 rounded-xl border bg-card p-3">
            <MapPin className="h-5 w-5 text-primary" />
            <div className="flex-1"><p className="text-sm font-semibold">{p.place}</p><p className="font-mono text-xs text-muted-foreground">{p.id}</p></div>
            <span className="flex items-center gap-1 text-xs text-muted-foreground"><Calendar className="h-3 w-3" />{p.date}</span>
          </div>
        ))}
      </div>
    </AppShell>
  );
}
