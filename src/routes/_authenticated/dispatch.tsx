import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useI18n, type Key } from "@/lib/i18n";
import { supabase } from "@/integrations/supabase/client";
import { currentUserId } from "@/lib/db";
import type { Tables } from "@/integrations/supabase/types";

export const Route = createFileRoute("/_authenticated/dispatch")({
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
  const [allowed, setAllowed] = useState<boolean | null>(null);
  const [reqs, setReqs] = useState<Tables<"load_requests">[]>([]);
  const load = () => supabase.from("load_requests").select("*").order("created_at", { ascending: false }).then(({ data }) => setReqs(data ?? []));
  useEffect(() => {
    (async () => {
      const { data } = await supabase.rpc("has_role", { _user_id: await currentUserId(), _role: "dispatcher" });
      setAllowed(!!data); if (data) load();
    })();
  }, []);
  const approve = async (id: string) => {
    await supabase.from("load_requests").update({ status: "approved", approved_at: new Date().toISOString() }).eq("id", id);
    load();
  };
  const { lang } = useI18n();
  const assign = async (id: string, truck: string) => {
    await supabase.from("load_requests").update({ driver_id: await currentUserId(), truck, job_status: "assigned" }).eq("id", id);
    load();
  };
  return (
    <AppShell>
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-bold">{t("queue")}</h1>
        {allowed && <Link to="/driver" className="rounded-full bg-accent px-3 py-1 text-xs font-semibold text-accent-foreground">{lang === "fr" ? "Vue chauffeur" : "Driver view"}</Link>}
      </div>
      {allowed === false && <p className="mt-4 text-sm text-muted-foreground">{t("notDispatcher")}</p>}
      <div className="mt-5 space-y-3">
        {allowed && reqs.length === 0 && <p className="text-sm text-muted-foreground">{t("noRequests")}</p>}
        {reqs.map((r) => (
          <div key={r.id} className="rounded-xl border bg-card p-4 shadow-card">
            <div className="flex justify-between text-xs">
              <span className="font-mono font-semibold">{r.ref} · {t(r.request_type as Key)}</span>
              <span className={r.status === "approved" ? "font-semibold text-success" : "text-muted-foreground"}>{t(r.status as Key)}</span>
            </div>
            <p className="mt-1 text-sm font-semibold">{r.origin} → {r.destination}</p>
            <p className="text-xs text-muted-foreground">{r.pickup_date} {r.window_from ?? ""}–{r.window_to ?? ""} · {t(r.freight_type as Key)}{r.weight_lbs ? ` · ${r.weight_lbs} lb` : ""}</p>
            {r.dock_notes && <p className="mt-1 text-xs">{r.dock_notes}</p>}
            {r.status === "pending" && (
              <button onClick={() => approve(r.id)} className="mt-3 flex w-full items-center justify-center gap-1 rounded-lg bg-primary py-2 text-sm font-semibold text-primary-foreground">
                <Check className="h-4 w-4" />{t("approve")}
              </button>
            )}
            {r.status === "approved" && (r.driver_id
              ? <p className="mt-2 text-xs font-semibold">{r.truck} · {r.job_status}</p>
              : <div className="mt-3 grid grid-cols-2 gap-2">{["Truck 1", "Truck 2"].map((tr) => (
                  <button key={tr} onClick={() => assign(r.id, tr)} className="rounded-lg border py-2 text-xs font-semibold">{lang === "fr" ? "M'assigner" : "Assign me"} · {tr}</button>))}</div>)}
          </div>
        ))}
      </div>
    </AppShell>
  );
}
