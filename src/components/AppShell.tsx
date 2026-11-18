import { Link, useNavigate } from "@tanstack/react-router";
import { Home, PackagePlus, FileText, User, Truck, LogOut, ChevronDown } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { useLocation } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useI18n, type Key } from "@/lib/i18n";
import { supabase } from "@/integrations/supabase/client";

const tabs: { to: "/" | "/book" | "/history" | "/account"; icon: typeof Home; label: Key }[] = [
  { to: "/", icon: Home, label: "home" },
  { to: "/book", icon: PackagePlus, label: "book" },
  { to: "/history", icon: FileText, label: "history" },
  { to: "/account", icon: User, label: "account" },
];

export function Brand() {
  return (
    <div className="flex items-center gap-2">
      <Truck className="h-6 w-6 text-accent" />
      <div className="leading-tight">
        <p className="font-display text-sm font-bold tracking-wide">94086063 QUÉBEC INC.</p>
        <p className="text-xs opacity-70">Transport</p>
      </div>
    </div>
  );
}

export function LangToggle() {
  const { lang, setLang } = useI18n();
  return (
    <button onClick={() => setLang(lang === "en" ? "fr" : "en")}
      className="rounded-full border border-primary-foreground/30 px-3 py-1 text-xs font-semibold">{lang === "en" ? "FR" : "EN"}</button>
  );
}

export function SignOutButton() {
  const { t } = useI18n();
  const nav = useNavigate();
  const qc = useQueryClient();
  const signOut = async () => {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    nav({ to: "/auth", replace: true });
  };
  return (
    <button onClick={signOut} aria-label={t("signOut")} title={t("signOut")}
      className="rounded-full border border-primary-foreground/30 p-2">
      <LogOut className="h-4 w-4" />
    </button>
  );
}

export function ViewSwitch() {
  const { lang } = useI18n();
  const nav = useNavigate();
  const [roles, setRoles] = useState({ dispatcher: false, driver: false });
  const path = useLocation({ select: (l) => l.pathname });
  useEffect(() => {
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) return;
      const id = data.user.id;
      const [a, d] = await Promise.all([
        supabase.rpc("has_role", { _user_id: id, _role: "dispatcher" }),
        supabase.rpc("has_role", { _user_id: id, _role: "driver" }),
      ]);
      setRoles({ dispatcher: !!a.data, driver: !!d.data });
    });
  }, []);
  if (!roles.dispatcher && !roles.driver) return null;
  const fr = lang === "fr";
  const opts = [
    { to: "/", label: fr ? "Client" : "Customer", show: true },
    { to: "/dispatch", label: "Admin", show: roles.dispatcher },
    { to: "/driver", label: fr ? "Chauffeur" : "Driver", show: roles.driver || roles.dispatcher },
  ].filter((o) => o.show);
  const current = path.startsWith("/dispatch") ? "/dispatch" : path.startsWith("/driver") ? "/driver" : "/";
  return (
    <label className="relative flex items-center">
    <select aria-label={fr ? "Changer de profil" : "Switch profile"} value={current}
      onChange={(e) => nav({ to: e.target.value as "/" | "/dispatch" | "/driver" })}
      className="appearance-none rounded-full bg-accent py-1.5 pl-3 pr-7 text-xs font-bold text-accent-foreground">
      {opts.map((o) => <option key={o.to} value={o.to}>{o.label}</option>)}
    </select>
    <ChevronDown className="pointer-events-none absolute right-2 h-3.5 w-3.5 text-accent-foreground" />
    </label>
  );
}

export function AppShell({ children, nav = true }: { children: ReactNode; nav?: boolean }) {
  const { t } = useI18n();
  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col bg-background">
      <header className="sticky top-0 z-10 flex items-center justify-between bg-primary px-5 py-4 text-primary-foreground">
        <Brand />
        <div className="flex items-center gap-2"><ViewSwitch /><LangToggle /><SignOutButton /></div>
      </header>
      <main className={`flex-1 px-5 pt-5 ${nav ? "pb-28" : "pb-10"}`}>{children}</main>
      {nav && (
        <nav className="fixed bottom-0 left-1/2 z-10 grid w-full max-w-md -translate-x-1/2 grid-cols-4 border-t bg-card">
          {tabs.map(({ to, icon: Icon, label }) => (
            <Link key={to} to={to} activeOptions={{ exact: true }}
              className="flex flex-col items-center gap-1 py-3 text-xs text-muted-foreground"
              activeProps={{ className: "text-primary font-semibold" }}>
              <Icon className="h-5 w-5" />{t(label)}
            </Link>
          ))}
        </nav>
      )}
    </div>
  );
}
