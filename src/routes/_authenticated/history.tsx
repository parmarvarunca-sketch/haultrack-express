import { createFileRoute } from "@tanstack/react-router";
import { Download, CheckCircle2 } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useI18n } from "@/lib/i18n";
import { pastShipments } from "@/lib/data";
import { makeDocPdf, downloadBlob } from "@/lib/pdf";

export const Route = createFileRoute("/_authenticated/history")({
  head: () => ({ meta: [
    { title: "POD & Invoice Vault – 94086063 Québec Inc." },
    { name: "description", content: "Download signed POD, BOL and invoices for past deliveries." },
    { property: "og:title", content: "POD & Invoice Vault – 94086063 Québec Inc." },
    { property: "og:description", content: "Download signed POD, BOL and invoices for past deliveries." },
  ] }),
  component: History,
});

function History() {
  const { t, lang } = useI18n();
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
              {(["pod", "bol", "invoice"] as const).map((d) => (
                <button key={d} onClick={async () => downloadBlob(await makeDocPdf(s, d, lang), `${s.id}-${d}-${lang}.pdf`)}
                  className="flex items-center justify-center gap-1 rounded-lg bg-secondary px-1 py-2 text-xs font-semibold text-secondary-foreground">
                  <Download className="h-3 w-3 shrink-0" />{t(d)}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </AppShell>
  );
}
