import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Warehouse, Plus, Clock, KeyRound, Forklift, Trash2, LogOut } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { SetPassword } from "@/components/SetPassword";
import { useI18n, type Key } from "@/lib/i18n";
import { supabase } from "@/integrations/supabase/client";
import { currentUserId } from "@/lib/db";
import type { Tables } from "@/integrations/supabase/types";

export const Route = createFileRoute("/_authenticated/account")({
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
  const nav = useNavigate();
  const qc = useQueryClient();
  const [locs, setLocs] = useState<Tables<"facilities">[]>([]);
  const [adding, setAdding] = useState(false);
  const [profile, setProfile] = useState<Tables<"profiles"> | null>(null);
  const [savedMsg, setSavedMsg] = useState(false);
  const alerts = (profile?.alert_prefs ?? {}) as Record<string, boolean>;

  const loadLocs = () => supabase.from("facilities").select("*").order("created_at").then(({ data }) => setLocs(data ?? []));
  useEffect(() => {
    loadLocs();
    currentUserId().then((id) => supabase.from("profiles").select("*").eq("id", id).maybeSingle().then(({ data }) => setProfile(data)));
  }, []);

  const toggle = async (k: string) => {
    if (!profile) return;
    const next = { ...alerts, [k]: !alerts[k] };
    setProfile({ ...profile, alert_prefs: next });
    await supabase.from("profiles").update({ alert_prefs: next }).eq("id", profile.id);
  };
  const signOut = async () => {
    await qc.cancelQueries(); qc.clear();
    await supabase.auth.signOut();
    nav({ to: "/auth", replace: true });
  };

  return (
    <AppShell>
      <h2 className="font-display text-lg font-bold">{t("profile")}</h2>
      {profile && (
        <form className="mt-3 space-y-2 rounded-xl border bg-card p-3" onSubmit={async (e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget); const g = (k: string) => String(f.get(k) ?? "").trim().slice(0, 120) || null;
          await supabase.from("profiles").update({ company_name: g("company"), contact_name: g("contact"), phone: g("phone") }).eq("id", profile.id);
          setSavedMsg(true); setTimeout(() => setSavedMsg(false), 2000);
        }}>
          <input name="company" defaultValue={profile.company_name ?? ""} placeholder={t("company")} className={input} />
          <input name="contact" defaultValue={profile.contact_name ?? ""} placeholder={t("contactName")} className={input} />
          <input name="phone" type="tel" defaultValue={profile.phone ?? ""} placeholder={t("phoneNum")} className={input} />
          <button className="w-full rounded-lg bg-primary py-2 text-sm font-semibold text-primary-foreground">{savedMsg ? t("saved") : t("save")}</button>
        </form>
      )}

      <h2 className="mt-7 font-display text-lg font-bold">{lang === "fr" ? "Connexion par mot de passe" : "Password login"}</h2>
      <p className="text-xs text-muted-foreground">{lang === "fr" ? "Créez un mot de passe pour vous connecter avec votre courriel, sans Google." : "Set a password to sign in with your email directly, without Google."}</p>
      <SetPassword />

      <h2 className="mt-7 font-display text-lg font-bold">{t("facilities")}</h2>
      <div className="mt-3 space-y-2">
        {locs.map((l) => (
          <div key={l.id} className="rounded-xl border bg-card p-3">
            <div className="flex gap-3"><Warehouse className="h-5 w-5 shrink-0 text-primary" />
              <div className="flex-1"><p className="text-sm font-semibold">{l.name}</p><p className="text-xs text-muted-foreground">{l.address}</p></div>
              <button aria-label="Delete" onClick={async () => { await supabase.from("facilities").delete().eq("id", l.id); loadLocs(); }}><Trash2 className="h-4 w-4 text-muted-foreground" /></button>
            </div>
            <div className="mt-2 flex flex-wrap gap-2 text-xs">
              <span className="flex items-center gap-1 rounded-full bg-muted px-2 py-0.5"><Clock className="h-3 w-3" />{l.dock_hours || "—"}</span>
              <span className="flex items-center gap-1 rounded-full bg-muted px-2 py-0.5"><KeyRound className="h-3 w-3" />{l.gate_code || "—"}</span>
              <span className="flex items-center gap-1 rounded-full bg-muted px-2 py-0.5"><Forklift className="h-3 w-3" />{l.forklift ? t("yes") : t("no")}</span>
            </div>
          </div>
        ))}
        {adding ? (
          <form className="space-y-2 rounded-xl border bg-card p-3" onSubmit={async (e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget); const g = (k: string, n = 200) => String(f.get(k) ?? "").trim().slice(0, n);
            if (!g("name") || !g("address")) return;
            await supabase.from("facilities").insert({ user_id: await currentUserId(), name: g("name", 100), address: g("address"),
              dock_hours: g("hours", 60) || null, gate_code: g("gate", 40) || null, forklift: f.get("forklift") === "on" });
            setAdding(false); loadLocs();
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

      <button onClick={signOut} className="mt-8 flex w-full items-center justify-center gap-2 rounded-xl border py-3 text-sm font-semibold text-destructive">
        <LogOut className="h-4 w-4" />{t("signOut")}
      </button>
    </AppShell>
  );
}
