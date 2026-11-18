import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { MapPin, Plus } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useI18n } from "@/lib/i18n";
import { savedLocations } from "@/lib/data";

export const Route = createFileRoute("/account")({
  head: () => ({ meta: [
    { title: "Locations & Account – 94086063 Québec Inc." },
    { name: "description", content: "Manage saved docks, contact preferences and language." },
    { property: "og:title", content: "Locations & Account – 94086063 Québec Inc." },
    { property: "og:description", content: "Manage saved docks, contact preferences and language." },
  ] }),
  component: Account,
});

function Account() {
  const { t, lang, setLang } = useI18n();
  const [locs, setLocs] = useState(savedLocations);
  const [adding, setAdding] = useState(false);
  const [prefs, setPrefs] = useState({ email: true, sms: true, phone: false });
  return (
    <AppShell>
      <h2 className="font-display text-lg font-bold">{t("locations")}</h2>
      <div className="mt-3 space-y-2">
        {locs.map((l) => (
          <div key={l.name} className="flex gap-3 rounded-xl border bg-card p-3">
            <MapPin className="h-5 w-5 shrink-0 text-primary" />
            <div><p className="text-sm font-semibold">{l.name}</p><p className="text-xs text-muted-foreground">{l.address}</p></div>
          </div>
        ))}
        {adding ? (
          <form className="space-y-2 rounded-xl border bg-card p-3" onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            const name = String(f.get("name")).trim().slice(0, 100), address = String(f.get("address")).trim().slice(0, 200);
            if (name && address) { setLocs([...locs, { name, address }]); setAdding(false); }
          }}>
            <input name="name" placeholder={t("name")} className="w-full rounded-lg border px-3 py-2 text-sm" />
            <input name="address" placeholder={t("address")} className="w-full rounded-lg border px-3 py-2 text-sm" />
            <button className="w-full rounded-lg bg-primary py-2 text-sm font-semibold text-primary-foreground">{t("save")}</button>
          </form>
        ) : (
          <button onClick={() => setAdding(true)} className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed py-3 text-sm font-semibold text-primary">
            <Plus className="h-4 w-4" />{t("addLocation")}
          </button>
        )}
      </div>
      <h2 className="mt-7 font-display text-lg font-bold">{t("prefs")}</h2>
      <div className="mt-3 divide-y rounded-xl border bg-card">
        {(["email", "sms", "phone"] as const).map((k) => (
          <label key={k} className="flex items-center justify-between p-3 text-sm">
            {t(k)}
            <input type="checkbox" checked={prefs[k]} onChange={(e) => setPrefs({ ...prefs, [k]: e.target.checked })} className="h-5 w-5 accent-primary" />
          </label>
        ))}
      </div>
      <h2 className="mt-7 font-display text-lg font-bold">{t("language")}</h2>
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
