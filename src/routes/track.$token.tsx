import { createFileRoute, notFound } from "@tanstack/react-router";
import { Brand, LangToggle } from "@/components/AppShell";
import { LiveMap, Milestones } from "@/components/Tracking";
import { useI18n } from "@/lib/i18n";
import { shipments } from "@/lib/data";

export const Route = createFileRoute("/track/$token")({
  loader: ({ params }) => {
    const s = shipments.find((x) => x.token === params.token);
    if (!s) throw notFound();
    return s;
  },
  head: () => ({ meta: [
    { title: "Shipment tracking – 94086063 Québec Inc." },
    { name: "description", content: "Follow this delivery live: truck location, ETA and status." },
    { property: "og:title", content: "Shipment tracking – 94086063 Québec Inc." },
    { property: "og:description", content: "Follow this delivery live: truck location, ETA and status." },
    { name: "robots", content: "noindex" },
  ] }),
  component: Track,
});

function Track() {
  const s = Route.useLoaderData();
  const { t } = useI18n();
  return (
    <div className="mx-auto min-h-screen max-w-md bg-background">
      <header className="flex items-center justify-between bg-primary px-5 py-4 text-primary-foreground"><Brand /><LangToggle /></header>
      <main className="space-y-4 px-5 py-5">
        <div>
          <p className="text-xs text-muted-foreground">{t("readOnly")}</p>
          <h1 className="font-display text-2xl font-bold">{t("trackTitle")}</h1>
          <p className="font-mono text-sm">{s.id}</p>
        </div>
        <LiveMap s={s} />
        <Milestones s={s} />
      </main>
    </div>
  );
}
