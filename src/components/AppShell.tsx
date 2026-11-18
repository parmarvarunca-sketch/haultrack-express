import { Link } from "@tanstack/react-router";
import { Home, PackagePlus, FileText, User, Truck } from "lucide-react";
import type { ReactNode } from "react";
import { useI18n, type Key } from "@/lib/i18n";

const tabs: { to: "/" | "/book" | "/history" | "/account"; icon: typeof Home; label: Key }[] = [
  { to: "/", icon: Home, label: "home" },
  { to: "/book", icon: PackagePlus, label: "book" },
  { to: "/history", icon: FileText, label: "history" },
  { to: "/account", icon: User, label: "account" },
];

export function AppShell({ children }: { children: ReactNode }) {
  const { t, lang, setLang } = useI18n();
  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col bg-background">
      <header className="sticky top-0 z-10 flex items-center justify-between bg-primary px-5 py-4 text-primary-foreground">
        <div className="flex items-center gap-2">
          <Truck className="h-6 w-6 text-accent" />
          <div className="leading-tight">
            <p className="font-display text-sm font-bold tracking-wide">94086063 QUÉBEC INC.</p>
            <p className="text-xs opacity-70">Transport</p>
          </div>
        </div>
        <button onClick={() => setLang(lang === "en" ? "fr" : "en")}
          className="rounded-full border border-primary-foreground/30 px-3 py-1 text-xs font-semibold">
          {lang === "en" ? "FR" : "EN"}
        </button>
      </header>
      <main className="flex-1 px-5 pb-28 pt-5">{children}</main>
      <nav className="fixed bottom-0 left-1/2 z-10 grid w-full max-w-md -translate-x-1/2 grid-cols-4 border-t bg-card">
        {tabs.map(({ to, icon: Icon, label }) => (
          <Link key={to} to={to} activeOptions={{ exact: true }}
            className="flex flex-col items-center gap-1 py-3 text-xs text-muted-foreground"
            activeProps={{ className: "text-primary font-semibold" }}>
            <Icon className="h-5 w-5" />{t(label)}
          </Link>
        ))}
      </nav>
    </div>
  );
}
