import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowLeft, Share2 } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { LiveMap, Milestones } from "@/components/Tracking";
import { useI18n } from "@/lib/i18n";
import { shipments } from "@/lib/data";

export const Route = createFileRoute("/_authenticated/shipment/$id")({
  loader: ({ params }) => {
    const s = shipments.find((x) => x.id === params.id);
    if (!s) throw notFound();
    return s;
  },
  head: ({ params }) => ({ meta: [
    { title: `Shipment ${params.id} – 94086063 Québec Inc.` },
    { name: "description", content: "Live truck location, ETA and delivery milestones." },
    { property: "og:title", content: `Shipment ${params.id} – 94086063 Québec Inc.` },
    { property: "og:description", content: "Live truck location, ETA and delivery milestones." },
  ] }),
  component: Detail,
});

function Detail() {
  const s = Route.useLoaderData();
  const { t } = useI18n();
  const [copied, setCopied] = useState(false);
  const share = async () => {
    const url = `${window.location.origin}/track/${s.token}`;
    if (navigator.share) { try { await navigator.share({ title: s.id, url }); return; } catch { /* fall through */ } }
    await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 2000);
  };
  return (
    <AppShell>
      <Link to="/" className="mb-3 inline-flex items-center gap-1 text-sm text-muted-foreground"><ArrowLeft className="h-4 w-4" />{t("home")}</Link>
      <h1 className="mb-1 font-mono text-xl font-bold">{s.id}</h1>
      <p className="mb-4 text-sm text-muted-foreground">{t("driver")}: {s.driver} · {t("truck")} {s.truck}</p>
      <div className="space-y-4">
        <LiveMap s={s} />
        <Milestones s={s} />
        <button onClick={share} className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3.5 font-semibold text-primary-foreground">
          <Share2 className="h-4 w-4" />{copied ? t("copied") : t("shareLink")}
        </button>
      </div>
    </AppShell>
  );
}
