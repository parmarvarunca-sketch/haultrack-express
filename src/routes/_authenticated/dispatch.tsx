import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { LayoutGrid, Receipt, Wrench, Check, FileDown, Image as ImageIcon, AlertTriangle } from "lucide-react";
import { Brand, LangToggle, SignOutButton, ViewSwitch } from "@/components/AppShell";
import { useI18n } from "@/lib/i18n";
import { supabase } from "@/integrations/supabase/client";
import { currentUserId } from "@/lib/db";
import { makeDocPdf, downloadBlob } from "@/lib/pdf";
import type { Tables } from "@/integrations/supabase/types";

export const Route = createFileRoute("/_authenticated/dispatch")({
  head: () => ({ meta: [
    { title: "Admin Dispatch – 94086063 Québec Inc." },
    { name: "description", content: "Dispatch board, loads and billing, fleet and compliance for both trucks." },
    { property: "og:title", content: "Admin Dispatch – 94086063 Québec Inc." },
    { property: "og:description", content: "Dispatch board, loads and billing, fleet and compliance for both trucks." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex" },
  ] }),
  component: Admin,
});

type Load = Tables<"load_requests">;
const TRUCKS = ["Truck 1", "Truck 2"];
const STATUS: Record<string, [string, string]> = {
  assigned: ["Assigned", "Assigné"], started: ["Trip started", "Trajet démarré"], at_pickup: ["At pickup", "À la cueillette"],
  loaded: ["Loaded", "Chargé"], at_dropoff: ["At drop-off", "À la livraison"], delivered: ["Delivered", "Livré"],
};

async function openFile(path: string) {
  const { data } = await supabase.storage.from("driver-uploads").createSignedUrl(path, 600);
  if (data) window.open(data.signedUrl, "_blank");
}

function Admin() {
  const { t, lang } = useI18n();
  const fr = lang === "fr";
  const [tab, setTab] = useState<"board" | "billing" | "fleet">("board");
  const [allowed, setAllowed] = useState<boolean | null>(null);
  const [loads, setLoads] = useState<Load[]>([]);
  const [drivers, setDrivers] = useState<{ id: string; name: string }[]>([]);
  const load = () => supabase.from("load_requests").select("*").order("pickup_date").then(({ data }) => setLoads(data ?? []));
  useEffect(() => {
    (async () => {
      const { data } = await supabase.rpc("has_role", { _user_id: await currentUserId(), _role: "dispatcher" });
      setAllowed(!!data);
      if (data) { load(); supabase.rpc("list_drivers").then(({ data: d }) => setDrivers(d ?? [])); }
    })();
  }, []);
  const tabs = [
    ["board", LayoutGrid, fr ? "Répartition" : "Dispatch Board"],
    ["billing", Receipt, fr ? "Chargements et facturation" : "Loads & Billing"],
    ["fleet", Wrench, fr ? "Flotte et conformité" : "Fleet & Compliance"],
  ] as const;
  return (
    <div className="mx-auto flex min-h-screen max-w-3xl flex-col bg-background">
      <header className="sticky top-0 z-10 flex items-center justify-between bg-primary px-5 py-4 text-primary-foreground">
        <Brand />
        <div className="flex items-center gap-2"><ViewSwitch /><LangToggle /><SignOutButton /></div>
      </header>
      <main className="flex-1 px-4 pb-28 pt-5">
        {allowed === false && <p className="text-sm text-muted-foreground">{t("notDispatcher")}</p>}
        {allowed && tab === "board" && <Board loads={loads} drivers={drivers} reload={load} />}
        {allowed && tab === "billing" && <Billing loads={loads} reload={load} />}
        {allowed && tab === "fleet" && <Fleet />}
      </main>
      <nav className="fixed bottom-0 left-1/2 z-10 grid w-full max-w-3xl -translate-x-1/2 grid-cols-3 border-t bg-card">
        {tabs.map(([k, Icon, l]) => (
          <button key={k} onClick={() => setTab(k)}
            className={`flex flex-col items-center gap-1 py-3 text-xs ${tab === k ? "font-bold text-primary" : "text-muted-foreground"}`}>
            <Icon className="h-6 w-6" />{l}
          </button>
        ))}
      </nav>
    </div>
  );
}

function Board({ loads, drivers, reload }: { loads: Load[]; drivers: { id: string; name: string }[]; reload: () => void }) {
  const { t, lang } = useI18n();
  const fr = lang === "fr";
  const [pick, setPick] = useState<Record<string, string>>({});
  const incoming = loads.filter((l) => !l.driver_id && l.status !== "declined");
  const driverName = (id: string | null) => drivers.find((d) => d.id === id)?.name ?? "—";
  const defaultDriver = drivers[0]?.id ?? "";
  const assign = async (l: Load, truck: string) => {
    const driver_id = pick[l.id] || defaultDriver;
    if (!driver_id) return;
    await supabase.from("load_requests").update({
      truck, driver_id, job_status: "assigned", status: "approved", approved_at: l.approved_at ?? new Date().toISOString(),
    }).eq("id", l.id);
    reload();
  };
  return (
    <div className="space-y-6">
      <section>
        <h2 className="font-display text-lg font-bold">{fr ? "Demandes entrantes" : "Incoming requests"} ({incoming.length})</h2>
        {incoming.length === 0 && <p className="mt-2 text-sm text-muted-foreground">{t("noRequests")}</p>}
        <div className="mt-3 space-y-3">
          {incoming.map((l) => (
            <div key={l.id} className="rounded-xl border bg-card p-4 shadow-card">
              <div className="flex justify-between text-xs">
                <span className="font-mono font-semibold">{l.ref} · {l.request_type === "quote" ? t("quote") : t("booking")}</span>
                <span className="text-muted-foreground">{l.pickup_date} {l.window_from ?? ""}</span>
              </div>
              <p className="mt-1 text-sm font-semibold">{l.origin} → {l.destination}</p>
              <p className="text-xs text-muted-foreground">{l.freight_type}{l.weight_lbs ? ` · ${l.weight_lbs} lb` : ""}{l.dock_notes ? ` · ${l.dock_notes}` : ""}</p>
              {l.estimate != null && <p className="mt-1 text-sm font-semibold text-primary">{t("estimate")}: ${Number(l.estimate).toLocaleString()}{l.distance_km ? ` · ${l.distance_km} km` : ""}</p>}
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <select value={pick[l.id] ?? defaultDriver} onChange={(e) => setPick({ ...pick, [l.id]: e.target.value })}
                  aria-label={t("driver")} className="rounded-lg border bg-background px-2 py-2 text-sm">
                  {drivers.length === 0 && <option value="">{fr ? "Aucun chauffeur" : "No drivers"}</option>}
                  {drivers.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
                <select value="" onChange={(e) => e.target.value && assign(l, e.target.value)}
                  className="flex-1 rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground">
                  <option value="">{fr ? "Assigner au camion…" : "Assign to truck…"}</option>
                  {TRUCKS.map((tr) => <option key={tr} value={tr}>{tr}</option>)}
                </select>
              </div>
            </div>
          ))}
        </div>
      </section>
      <section className="grid gap-4 sm:grid-cols-2">
        {TRUCKS.map((tr) => {
          const mine = loads.filter((l) => l.truck === tr && l.driver_id && l.job_status !== "delivered");
          return (
            <div key={tr} className="rounded-2xl border bg-card p-4 shadow-card">
              <h3 className="font-display text-xl font-bold">{tr}</h3>
              <p className="text-xs text-muted-foreground">{t("driver")}: {mine[0] ? driverName(mine[0].driver_id) : "—"}</p>
              <div className="mt-3 space-y-2">
                {mine.length === 0 && <p className="text-sm text-muted-foreground">{fr ? "Disponible" : "Available"}</p>}
                {mine.map((l) => (
                  <div key={l.id} className="rounded-lg bg-muted p-3">
                    <div className="flex justify-between text-xs font-semibold"><span>{l.ref}</span>
                      <span className="text-primary">{STATUS[l.job_status]?.[fr ? 1 : 0]}</span></div>
                    <p className="text-sm">{l.origin} → {l.destination}</p>
                    <p className="text-xs text-muted-foreground">{driverName(l.driver_id)} · {l.pickup_date}</p>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
}

function Billing({ loads, reload }: { loads: Load[]; reload: () => void }) {
  const { lang } = useI18n();
  const fr = lang === "fr";
  const [amt, setAmt] = useState<Record<string, string>>({});
  const assigned = loads.filter((l) => l.driver_id);
  const active = assigned.filter((l) => l.job_status !== "delivered");
  const done = assigned.filter((l) => l.job_status === "delivered");
  const invoice = async (l: Load) => {
    const amount = Number(amt[l.id] ?? l.amount ?? l.estimate ?? 0);
    if (!amount) return alert(fr ? "Entrez le montant." : "Enter the amount.");
    const blob = await makeDocPdf({
      id: l.ref, from: l.origin, to: l.destination, date: (l.delivered_at ?? l.pickup_date).slice(0, 10), amount, signedBy: "",
    } as Parameters<typeof makeDocPdf>[0], "invoice", lang);
    downloadBlob(blob, `${fr ? "facture" : "invoice"}-${l.ref}.pdf`);
    await supabase.from("load_requests").update({ amount, invoiced_at: new Date().toISOString() }).eq("id", l.id);
    reload();
  };
  const Row = ({ l }: { l: Load }) => {
    const hasPod = !!l.bol_path;
    return (
      <div className="rounded-xl border bg-card p-4 shadow-card">
        <div className="flex justify-between text-xs font-semibold"><span className="font-mono">{l.ref} · {l.truck}</span>
          <span>{STATUS[l.job_status]?.[fr ? 1 : 0]}</span></div>
        <p className="mt-1 text-sm font-semibold">{l.origin} → {l.destination}</p>
        {hasPod && (
          <div className="mt-2 flex gap-2 text-xs">
            <button onClick={() => openFile(l.bol_path!)} className="flex items-center gap-1 rounded border px-2 py-1"><ImageIcon className="h-3 w-3" />POD/BOL</button>
            {l.signature_path && <button onClick={() => openFile(l.signature_path!)} className="flex items-center gap-1 rounded border px-2 py-1"><ImageIcon className="h-3 w-3" />{fr ? "Signature" : "Signature"}</button>}
          </div>
        )}
        <div className="mt-3 flex gap-2">
          <input inputMode="decimal" placeholder={fr ? "Montant $" : "Amount $"} defaultValue={l.amount ?? l.estimate ?? ""}
            onChange={(e) => setAmt({ ...amt, [l.id]: e.target.value })} className="w-28 rounded-lg border bg-background px-2 py-2 text-sm" />
          <button disabled={!hasPod} onClick={() => invoice(l)}
            className={`flex flex-1 items-center justify-center gap-1 rounded-lg py-2 text-sm font-semibold ${hasPod ? "bg-success text-primary-foreground" : "bg-muted text-muted-foreground"}`}>
            <FileDown className="h-4 w-4" />{l.invoiced_at ? (fr ? "Facturé ✓ — retélécharger" : "Invoiced ✓ — download again") : (fr ? "Générer la facture" : "Generate Invoice")}
          </button>
        </div>
      </div>
    );
  };
  return (
    <div className="space-y-6">
      <section><h2 className="font-display text-lg font-bold">{fr ? "Actifs" : "Active"} ({active.length})</h2>
        <div className="mt-3 space-y-3">{active.map((l) => <Row key={l.id} l={l} />)}</div></section>
      <section><h2 className="font-display text-lg font-bold">{fr ? "Complétés" : "Completed"} ({done.length})</h2>
        <div className="mt-3 space-y-3">{done.map((l) => <Row key={l.id} l={l} />)}</div></section>
    </div>
  );
}

function daysUntil(d: string | null) {
  if (!d) return null;
  return Math.ceil((new Date(d).getTime() - Date.now()) / 86400000);
}
function addMonths(d: string, m: number) { const x = new Date(d); x.setMonth(x.getMonth() + m); return x.toISOString().slice(0, 10); }

function Fleet() {
  const { lang } = useI18n();
  const fr = lang === "fr";
  const [trucks, setTrucks] = useState<Tables<"trucks">[]>([]);
  const [checks, setChecks] = useState<Tables<"circle_checks">[]>([]);
  const [exps, setExps] = useState<Tables<"expenses">[]>([]);
  const load = () => {
    supabase.from("trucks").select("*").order("name").then(({ data }) => setTrucks(data ?? []));
    supabase.from("circle_checks").select("*").order("created_at", { ascending: false }).limit(30).then(({ data }) => setChecks(data ?? []));
    supabase.from("expenses").select("*").order("created_at", { ascending: false }).limit(30).then(({ data }) => setExps(data ?? []));
  };
  useEffect(load, []);
  const save = async (name: string, patch: Partial<Tables<"trucks">>) => {
    await supabase.from("trucks").update({ ...patch, updated_at: new Date().toISOString() }).eq("name", name);
    load();
  };
  const Badge = ({ days }: { days: number | null }) => days === null ? null : (
    <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${days < 0 ? "bg-destructive text-destructive-foreground" : days <= 30 ? "bg-accent text-accent-foreground" : "bg-muted"}`}>
      {days < 0 ? (fr ? "En retard" : "Overdue") : `${days} ${fr ? "j" : "d"}`}
    </span>
  );
  const defects = checks.filter((c) => !c.passed);
  const fmtDate = (s: string) => new Date(s).toLocaleString(fr ? "fr-CA" : "en-CA", { dateStyle: "medium", timeStyle: "short" });
  return (
    <div className="space-y-6">
      <section className="grid gap-4 sm:grid-cols-2">
        {trucks.map((tr) => {
          const nextMaint = tr.last_maintenance ? addMonths(tr.last_maintenance, 6) : null;
          const lastCheck = checks.find((c) => c.truck === tr.name);
          const checkOk = lastCheck && Date.now() - new Date(lastCheck.created_at).getTime() < 86400000;
          return (
            <div key={tr.name} className="space-y-3 rounded-2xl border bg-card p-4 shadow-card">
              <h3 className="font-display text-xl font-bold">{tr.name}</h3>
              <label className="block text-xs font-semibold">{fr ? "Plaque" : "Plate"}
                <input defaultValue={tr.plate ?? ""} onBlur={(e) => save(tr.name, { plate: e.target.value || null })} className="mt-1 w-full rounded-lg border bg-background px-2 py-2 text-sm font-normal" /></label>
              <label className="block text-xs font-semibold"><span className="flex justify-between">{fr ? "Vignette d'inspection SAAQ — expiration" : "SAAQ inspection sticker expiry"}<Badge days={daysUntil(tr.saaq_expiry)} /></span>
                <input type="date" defaultValue={tr.saaq_expiry ?? ""} onChange={(e) => save(tr.name, { saaq_expiry: e.target.value || null })} className="mt-1 w-full rounded-lg border bg-background px-2 py-2 text-sm font-normal" /></label>
              <label className="block text-xs font-semibold">{fr ? "Dernier entretien (aux 6 mois)" : "Last maintenance (every 6 months)"}
                <input type="date" defaultValue={tr.last_maintenance ?? ""} onChange={(e) => save(tr.name, { last_maintenance: e.target.value || null })} className="mt-1 w-full rounded-lg border bg-background px-2 py-2 text-sm font-normal" /></label>
              {nextMaint && <p className="flex items-center justify-between text-xs">{fr ? "Prochain entretien" : "Next maintenance"}: {nextMaint} <Badge days={daysUntil(nextMaint)} /></p>}
              <p className={`text-xs font-semibold ${checkOk ? "text-success" : "text-destructive"}`}>
                {checkOk ? (fr ? "Ronde de sécurité faite (24 h) ✓" : "Circle check done (24 h) ✓") : (fr ? "Aucune ronde de sécurité dans les 24 h" : "No circle check in last 24 h")}
              </p>
            </div>
          );
        })}
      </section>
      <section>
        <h2 className="flex items-center gap-2 font-display text-lg font-bold"><AlertTriangle className="h-5 w-5 text-destructive" />{fr ? "Défectuosités signalées" : "Defect alerts"} ({defects.length})</h2>
        {defects.length === 0 && <p className="mt-2 text-sm text-muted-foreground">{fr ? "Aucune défectuosité." : "No defects reported."}</p>}
        <div className="mt-2 space-y-2">{defects.map((c) => (
          <div key={c.id} className="flex items-center justify-between rounded-lg border bg-card p-3 text-sm">
            <span><b className={c.defect_level === "major" ? "text-destructive" : ""}>{c.defect_level === "major" ? (fr ? "Majeure" : "Major") : (fr ? "Mineure" : "Minor")}</b> · {c.truck} · {fmtDate(c.created_at)}</span>
            {c.photo_path && <button onClick={() => openFile(c.photo_path!)} className="rounded border px-2 py-1 text-xs">{fr ? "Photo" : "Photo"}</button>}
          </div>))}</div>
      </section>
      <section>
        <h2 className="font-display text-lg font-bold">{fr ? "Reçus de carburant et péages" : "Fuel & toll receipts"} ({exps.length})</h2>
        <div className="mt-2 space-y-2">{exps.map((e) => (
          <div key={e.id} className="flex items-center justify-between rounded-lg border bg-card p-3 text-sm">
            <span>{e.kind === "toll" ? (fr ? "Péage" : "Toll") : (fr ? "Carburant" : "Fuel")} · {e.truck} · {fmtDate(e.created_at)}</span>
            <button onClick={() => openFile(e.photo_path)} className="flex items-center gap-1 rounded border px-2 py-1 text-xs"><Check className="h-3 w-3" />{fr ? "Voir" : "View"}</button>
          </div>))}</div>
      </section>
    </div>
  );
}
