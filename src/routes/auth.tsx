import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { z } from "zod";
import { LovableMark } from "@lovable.dev/cloud-auth-js/react";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { Brand, LangToggle } from "@/components/AppShell";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/auth")({
  head: () => ({ meta: [
    { title: "Sign in – 94086063 Québec Inc. Transport" },
    { name: "description", content: "Customer sign in to book loads and track shipments." },
    { property: "og:title", content: "Sign in – 94086063 Québec Inc. Transport" },
    { property: "og:description", content: "Customer sign in to book loads and track shipments." },
  ] }),
  component: AuthPage,
});

const input = "mt-1 w-full rounded-lg border bg-card px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-ring";
const schema = z.object({ email: z.string().trim().email().max(255), password: z.string().min(8).max(72) });

const GoogleG = () => (
  <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/></svg>
);

function AuthPage() {
  const { t } = useI18n();
  const nav = useNavigate();
  const [mode, setMode] = useState<"in" | "up">("in");
  const [who, setWho] = useState<"customer" | "employee">("customer");
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) return;
      const intent = sessionStorage.getItem("authWho");
      sessionStorage.removeItem("authWho");
      if (intent === "employee") {
        const { data: ok } = await supabase.rpc("has_role", { _user_id: data.user.id, _role: "dispatcher" });
        if (!ok) { await supabase.auth.signOut(); setMsg(t("notEmployee")); return; }
        nav({ to: "/dispatch" });
      } else nav({ to: "/" });
    });
  }, [nav, t]);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault(); setMsg(null);
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const r = schema.safeParse(f);
    if (!r.success) { setMsg(t("authInvalid")); return; }
    setBusy(true);
    if (mode === "in") {
      const { data, error } = await supabase.auth.signInWithPassword(r.data);
      setBusy(false);
      if (error || !data.user) { setMsg(error?.message ?? t("authInvalid")); return; }
      if (who === "employee") {
        const { data: ok } = await supabase.rpc("has_role", { _user_id: data.user.id, _role: "dispatcher" });
        if (!ok) { await supabase.auth.signOut(); setMsg(t("notEmployee")); return; }
        nav({ to: "/dispatch" });
      } else nav({ to: "/" });
    } else {
      const { error } = await supabase.auth.signUp({ ...r.data, options: {
        emailRedirectTo: window.location.origin,
        data: { company_name: (f["company"] ?? "").slice(0, 120), contact_name: (f["contact"] ?? "").slice(0, 120) },
      } });
      setBusy(false);
      setMsg(error ? error.message : t("checkEmail"));
    }
  };
  const social = async (p: "google" | "lovable") => {
    if (who === "employee") sessionStorage.setItem("authWho", "employee");
    const res = await lovable.auth.signInWithOAuth(p, { redirect_uri: window.location.origin });
    if (res.error) setMsg(res.error.message);
  };

  return (
    <div className="mx-auto min-h-screen max-w-md bg-background">
      <header className="flex items-center justify-between bg-primary px-5 py-4 text-primary-foreground"><Brand /><LangToggle /></header>
      <div className="px-5 pt-5">
        <div role="tablist" className="grid grid-cols-2 gap-1 rounded-xl bg-muted p-1">
          {(["customer", "employee"] as const).map((w) => (
            <button key={w} role="tab" aria-selected={who === w} onClick={() => { setWho(w); setMode("in"); setMsg(null); }}
              className={`rounded-lg py-2 text-sm font-semibold ${who === w ? "bg-card shadow-card" : "text-muted-foreground"}`}>
              {t(w === "customer" ? "asCustomer" : "asEmployee")}
            </button>
          ))}
        </div>
      </div>
      <main className="px-5 py-6">
        <h1 className="font-display text-2xl font-bold">{mode === "in" ? t("signIn") : t("createAccount")}</h1>
        <p className="text-sm text-muted-foreground">{t(who === "employee" ? "employeeSub" : "authSub")}</p>
        <div className="mt-6 space-y-2">
          <button onClick={() => social("google")} className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-google-border bg-google py-3 text-sm font-medium text-google-foreground"><GoogleG />{t("withGoogle")}</button>
          <button onClick={() => social("lovable")} className="flex w-full items-center justify-center gap-2.5 rounded-xl border bg-card py-3 text-sm font-medium"><LovableMark className="h-[18px] w-[18px]" />{t("withLovable")}</button>
        </div>
        <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground"><span className="h-px flex-1 bg-border" />{t("or")}<span className="h-px flex-1 bg-border" /></div>
        <form onSubmit={submit} className="space-y-3">
          {mode === "up" && (<>
            <label className="block text-sm font-medium">{t("company")}<input name="company" maxLength={120} className={input} /></label>
            <label className="block text-sm font-medium">{t("contactName")}<input name="contact" maxLength={120} className={input} /></label>
          </>)}
          <label className="block text-sm font-medium">{t("email")}<input name="email" type="email" autoComplete="email" className={input} /></label>
          <label className="block text-sm font-medium">{t("password")}<input name="password" type="password" autoComplete={mode === "in" ? "current-password" : "new-password"} className={input} /></label>
          {msg && <p className="text-sm text-muted-foreground">{msg}</p>}
          <button disabled={busy} className="w-full rounded-xl bg-primary py-3.5 font-semibold text-primary-foreground disabled:opacity-60">{mode === "in" ? t("signIn") : t("createAccount")}</button>
        </form>
        {who === "customer" && <button onClick={() => { setMode(mode === "in" ? "up" : "in"); setMsg(null); }} className="mt-4 w-full text-center text-sm font-semibold text-primary">
          {mode === "in" ? t("noAccount") : t("haveAccount")}
        </button>}
      </main>
    </div>
  );
}
