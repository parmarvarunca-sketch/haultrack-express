import { createFileRoute } from "@tanstack/react-router";
import { Download, CheckCircle2 } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useI18n } from "@/lib/i18n";
import { pastShipments } from "@/lib/data";

export const Route = createFileRoute("/history")({
  head: () => ({ meta: [
    { title: "Shipment History & Docs – 94086063 Québec Inc." },
    { name: "description", content: "Download POD, BOL and invoices for past deliveries." },
    { property: "og:title", content: "Shipment History & Docs – 94086063 Québec Inc." },
    { property: "og:description", content: "Download POD, BOL and invoices for past deliveries." },
  ] }),
  component: History,
});

function download(id: string, doc: string) {
  const blob = new Blob([`94086063 Québec Inc.\n${doc} — ${id}\n(sample document)`], { type: "text/plain" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a"); a.href = url; a.download = `${id}-${doc}.txt`;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}

function History() {
  const { t } = useI18n();
  return (
    <AppShell>
      <h1 className="font-display text-2xl font-bold">{t("historyTitle")}</h1>
      <div className="mt-5 space-y-3">
        {pastShipments.map((s) => (
          <div key={s.id} className="rounded-xl border bg-card p-4 shadow-card">
            <div className="flex justify-between text-xs">
              <span className="font-mono font-semibold">{s.id}</span>
              <span className="flex items-center gap-1 text-success"><CheckCircle2 className="h-3 w-3" />{t("delivered")}</span>
            </div>
            <p className="mt-1 font-semibold">{s.from} → {s.to}</p>
            <p className="text-xs text-muted-foreground">{s.date}</p>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {["POD", "BOL", "Invoice"].map((d) => (
                <button key={d} onClick={() => download(s.id, d)}
                  className="flex items-center justify-center gap-1 rounded-lg bg-secondary py-2 text-xs font-semibold text-secondary-foreground">
                  <Download className="h-3 w-3" />{d}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </AppShell>
  );
}
