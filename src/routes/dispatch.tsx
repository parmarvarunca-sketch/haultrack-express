import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useI18n, type Key } from "@/lib/i18n";
import { store, type LoadRequest } from "@/lib/data";

export const Route = createFileRoute("/dispatch")({
  head: () => ({ meta: [
    { title: "Dispatch Queue – 94086063 Québec Inc." },
    { name: "description", content: "Review and approve incoming load and quote requests." },
    { property: "og:title", content: "Dispatch Queue – 94086063 Québec Inc." },
    { property: "og:description", content: "Review and approve incoming load and quote requests." },
    { name: "robots", content: "noindex" },
  ] }),
  component: Dispatch,
});

function Dispatch() {
  const { t } = useI18n();
  const [reqs, setReqs] = useState<LoadRequest[]>([]);
  useEffect(() => setReqs(store.requests()), []);
  const approve = (id: string) => {
    const next = reqs.map((r) => (r.id === id ? { ...r, status: "approved" as const } : r));
    setReqs(next); store.setRequests(next);
  };
  return (
    <AppShell nav={false}>
      <h1 className="font-display text-2xl font-bold">{t("queue")}</h1>
      <div className="mt-5 space-y-3">
        {reqs.length === 0 && <p className="text-sm text-muted-foreground">{t("noRequests")}</p>}
        {reqs.map((r) => (
          <div key={r.id} className="rounded-xl border bg-card p-4 shadow-card">
            <div className="flex justify-between text-xs">
              <span className="font-mono font-semibold">{r.id} · {t(r.type as Key)}</span>
              <span className={r.status === "approved" ? "font-semibold text-success" : "text-muted-foreground"}>{t(r.status)}</span>
            </div>
            <p className="mt-1 text-sm font-semibold">{r.origin} → {r.destination}</p>
            <p className="text-xs text-muted-foreground">{r.date} {r.window} · {t(r.freight as Key)}{r.weight && ` · ${r.weight} lb`}</p>
            {r.notes && <p className="mt-1 text-xs">{r.notes}</p>}
            {r.status === "pending" && (
              <button onClick={() => approve(r.id)} className="mt-3 flex w-full items-center justify-center gap-1 rounded-lg bg-primary py-2 text-sm font-semibold text-primary-foreground">
                <Check className="h-4 w-4" />{t("approve")}
              </button>
            )}
          </div>
        ))}
      </div>
    </AppShell>
  );
}
