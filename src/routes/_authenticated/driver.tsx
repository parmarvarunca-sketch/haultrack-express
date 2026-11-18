import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Navigation, Camera, CheckCircle2, Route as RouteIcon, ClipboardCheck, Receipt, Eraser } from "lucide-react";
import { Brand, LangToggle, SignOutButton, ViewSwitch } from "@/components/AppShell";
import { useI18n } from "@/lib/i18n";
import { supabase } from "@/integrations/supabase/client";
import { currentUserId } from "@/lib/db";
import type { Tables } from "@/integrations/supabase/types";

export const Route = createFileRoute("/_authenticated/driver")({
  head: () => ({ meta: [
    { title: "Driver View – 94086063 Québec Inc." },
    { name: "description", content: "Today's route, job status, circle check and expense receipts for drivers." },
    { property: "og:title", content: "Driver View – 94086063 Québec Inc." },
    { property: "og:description", content: "Today's route, job status, circle check and expense receipts for drivers." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex" },
  ] }),
  component: Driver,
});

const STEPS = ["assigned", "started", "at_pickup", "loaded", "at_dropoff", "delivered"] as const;
const TX = {
  en: { route: "Today's Route", pre: "Pre-Trip & Fuel", none: "No loads assigned yet.", nav: "Navigate", pickup: "Pickup", drop: "Drop-off",
    next: { assigned: "Start Trip", started: "Arrived at Pickup", at_pickup: "Loaded", loaded: "Arrived at Drop-off", at_dropoff: "Complete Delivery" } as Record<string, string>,
    done: "Delivered ✓", bolTitle: "Complete delivery", snap: "Snap signed BOL", sign: "Receiver signature", clear: "Clear", finish: "Finish delivery", cancel: "Cancel",
    needBoth: "Photo and signature are required.", dvir: "Daily Circle Check", dvirSub: "Required every 24 h for vehicles 4,500 kg+ (Quebec).",
    items: "Brakes · Tires · Lights · Steering · Mirrors", passAll: "Pass All", defect: "Report defect (photo)", minor: "Minor", major: "Major",
    doneToday: "Circle check done", expense: "Quick Expense Snap", fuel: "Fuel", toll: "Bridge toll", snapReceipt: "Snap receipt", sentOk: "Sent to office ✓",
    notDriver: "Only drivers can see this page.", back: "Dispatch" },
  fr: { route: "Trajet du jour", pre: "Pré-départ et carburant", none: "Aucun chargement assigné.", nav: "Naviguer", pickup: "Cueillette", drop: "Livraison",
    next: { assigned: "Démarrer le trajet", started: "Arrivé à la cueillette", at_pickup: "Chargé", loaded: "Arrivé à la livraison", at_dropoff: "Compléter la livraison" } as Record<string, string>,
    done: "Livré ✓", bolTitle: "Compléter la livraison", snap: "Photo du connaissement signé", sign: "Signature du destinataire", clear: "Effacer", finish: "Terminer la livraison", cancel: "Annuler",
    needBoth: "Photo et signature requises.", dvir: "Ronde de sécurité", dvirSub: "Obligatoire aux 24 h pour véhicules de 4 500 kg+ (Québec).",
    items: "Freins · Pneus · Feux · Direction · Miroirs", passAll: "Tout conforme", defect: "Signaler une défectuosité (photo)", minor: "Mineure", major: "Majeure",
    doneToday: "Ronde de sécurité faite", expense: "Photo de dépense", fuel: "Carburant", toll: "Péage de pont", snapReceipt: "Photo du reçu", sentOk: "Envoyé au bureau ✓",
    notDriver: "Seuls les chauffeurs peuvent voir cette page.", back: "Répartition" },
};

async function upload(folder: string, file: Blob, ext = "jpg") {
  const uid = await currentUserId();
  const path = `${uid}/${folder}/${Date.now()}.${ext}`;
  const { error } = await supabase.storage.from("driver-uploads").upload(path, file);
  if (error) throw error;
  return path;
}

function Driver() {
  const { lang } = useI18n();
  const x = TX[lang];
  const [tab, setTab] = useState<"route" | "pre">("route");
  const [allowed, setAllowed] = useState<boolean | null>(null);
  useEffect(() => {
    (async () => {
      const uid = await currentUserId();
      const [d, a] = await Promise.all([
        supabase.rpc("has_role", { _user_id: uid, _role: "driver" }),
        supabase.rpc("has_role", { _user_id: uid, _role: "dispatcher" }),
      ]);
      setAllowed(!!d.data || !!a.data);
    })();
  }, []);
  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col bg-background">
      <header className="sticky top-0 z-10 flex items-center justify-between bg-primary px-5 py-4 text-primary-foreground">
        <Brand />
        <div className="flex items-center gap-2">
          <ViewSwitch />
          <LangToggle /><SignOutButton />
        </div>
      </header>
      <main className="flex-1 px-4 pb-32 pt-5">
        {allowed === false && <p className="text-sm text-muted-foreground">{x.notDriver}</p>}
        {allowed && (tab === "route" ? <RouteTab /> : <PreTab />)}
      </main>
      <nav className="fixed bottom-0 left-1/2 z-10 grid w-full max-w-md -translate-x-1/2 grid-cols-2 border-t bg-card">
        {([["route", RouteIcon, x.route], ["pre", ClipboardCheck, x.pre]] as const).map(([k, Icon, l]) => (
          <button key={k} onClick={() => setTab(k)}
            className={`flex flex-col items-center gap-1 py-4 text-sm ${tab === k ? "font-bold text-primary" : "text-muted-foreground"}`}>
            <Icon className="h-7 w-7" />{l}
          </button>
        ))}
      </nav>
    </div>
  );
}

function RouteTab() {
  const { lang } = useI18n();
  const x = TX[lang];
  const [jobs, setJobs] = useState<Tables<"load_requests">[]>([]);
  const [completing, setCompleting] = useState<string | null>(null);
  const load = async () => {
    const uid = await currentUserId();
    const { data } = await supabase.from("load_requests").select("*").eq("driver_id", uid)
      .order("pickup_date").order("window_from");
    setJobs(data ?? []);
  };
  useEffect(() => { load(); }, []);
  const advance = async (j: Tables<"load_requests">) => {
    const i = STEPS.indexOf(j.job_status as (typeof STEPS)[number]);
    if (j.job_status === "at_dropoff") return setCompleting(j.id);
    await supabase.from("load_requests").update({ job_status: STEPS[i + 1] ?? "delivered" }).eq("id", j.id);
    load();
  };
  const navUrl = (a: string) => `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(a)}&travelmode=driving`;
  const open = jobs.filter((j) => j.job_status !== "delivered");
  const stops = open.flatMap((j) => {
    const toPick = ["assigned", "started", "at_pickup"].includes(j.job_status);
    return toPick ? [{ a: j.origin, k: "P", ref: j.ref, time: j.window_from }, { a: j.destination, k: "D", ref: j.ref, time: null }] : [{ a: j.destination, k: "D", ref: j.ref, time: null }];
  });
  const fullRoute = stops.length
    ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(stops[stops.length - 1]!.a)}&waypoints=${stops.slice(0, -1).map((s) => encodeURIComponent(s.a)).join("|")}&travelmode=driving`
    : "";
  const fr = lang === "fr";
  return (
    <div className="space-y-4">
      <h1 className="font-display text-2xl font-bold">{x.route}</h1>
      {jobs.length > 0 && (
        <div className="grid grid-cols-3 gap-2 text-center">
          {[[jobs.length, fr ? "Chargements" : "Loads"], [stops.length, fr ? "Arrêts restants" : "Stops left"], [jobs.length - open.length, fr ? "Livrés" : "Delivered"]].map(([n, l]) => (
            <div key={l as string} className="rounded-xl border bg-card p-3"><p className="font-display text-2xl font-bold">{n}</p><p className="text-xs text-muted-foreground">{l}</p></div>
          ))}
        </div>
      )}
      {stops.length > 0 && (
        <section className="rounded-2xl border bg-card p-4 shadow-card">
          <h2 className="font-display text-lg font-bold">{fr ? "Arrêts dans l'ordre" : "Stops in order"}</h2>
          <ol className="mt-3 space-y-0">
            {stops.map((s, i) => (
              <li key={i} className="flex gap-3">
                <div className="flex flex-col items-center">
                  <span className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${s.k === "P" ? "bg-primary text-primary-foreground" : "bg-accent text-accent-foreground"}`}>{i + 1}</span>
                  {i < stops.length - 1 && <span className="w-0.5 flex-1 bg-border" />}
                </div>
                <div className="pb-4">
                  <p className="text-xs text-muted-foreground">{s.k === "P" ? x.pickup : x.drop} · {s.ref}{s.time ? ` · ${s.time}` : ""}</p>
                  <p className="text-sm font-semibold">{s.a}</p>
                </div>
              </li>
            ))}
          </ol>
          <a href={fullRoute} target="_blank" rel="noreferrer"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-4 text-lg font-bold text-primary-foreground">
            <RouteIcon className="h-6 w-6" />{fr ? "Naviguer le trajet complet" : "Navigate full route"}
          </a>
        </section>
      )}
      {jobs.length === 0 && <p className="text-sm text-muted-foreground">{x.none}</p>}
      {jobs.map((j, idx) => {
        const delivered = j.job_status === "delivered";
        const goingToDrop = ["loaded", "at_dropoff", "delivered"].includes(j.job_status);
        const target = goingToDrop ? j.destination : j.origin;
        return (
          <div key={j.id} className={`rounded-2xl border bg-card p-4 shadow-card ${delivered ? "opacity-60" : ""}`}>
            <div className="flex justify-between text-xs font-semibold">
              <span>#{idx + 1} · {j.ref}</span><span>{j.truck}</span>
            </div>
            <p className="mt-2 text-xs text-muted-foreground">{x.pickup}</p>
            <p className="font-semibold">{j.origin}</p>
            <p className="mt-1 text-xs text-muted-foreground">{x.drop}</p>
            <p className="font-semibold">{j.destination}</p>
            <p className="mt-1 text-xs text-muted-foreground">{j.pickup_date} {j.window_from ?? ""}–{j.window_to ?? ""}</p>
            {j.dock_notes && <p className="mt-1 text-xs">{j.dock_notes}</p>}
            <div className="mt-3 flex gap-1">
              {STEPS.slice(1).map((st, si) => (
                <span key={st} className={`h-2 flex-1 rounded-full ${STEPS.indexOf(j.job_status as (typeof STEPS)[number]) > si ? "bg-success" : "bg-muted"}`} />
              ))}
            </div>
            {!delivered && (
              <div className="mt-4 space-y-3">
                <a href={navUrl(target)} target="_blank" rel="noreferrer"
                  className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-primary py-4 text-lg font-bold text-primary">
                  <Navigation className="h-6 w-6" />{x.nav}
                </a>
                <button onClick={() => advance(j)}
                  className="w-full rounded-xl bg-accent py-6 text-xl font-bold text-accent-foreground">{x.next[j.job_status]}</button>
              </div>
            )}
            {delivered && <p className="mt-3 text-center font-bold text-success">{x.done}</p>}
          </div>
        );
      })}
      {completing && <CompleteDialog id={completing} onClose={() => setCompleting(null)} onDone={() => { setCompleting(null); load(); }} />}
    </div>
  );
}

function CompleteDialog({ id, onClose, onDone }: { id: string; onClose: () => void; onDone: () => void }) {
  const { lang } = useI18n();
  const x = TX[lang];
  const fileRef = useRef<HTMLInputElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [photo, setPhoto] = useState<File | null>(null);
  const [signed, setSigned] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  useEffect(() => { fileRef.current?.click(); }, []);
  const pos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return [(e.clientX - r.left) * (e.currentTarget.width / r.width), (e.clientY - r.top) * (e.currentTarget.height / r.height)] as const;
  };
  const down = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const c = e.currentTarget.getContext("2d")!; c.lineWidth = 3; c.lineCap = "round";
    c.beginPath(); c.moveTo(...pos(e)); e.currentTarget.setPointerCapture(e.pointerId);
  };
  const move = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!e.buttons) return; const c = e.currentTarget.getContext("2d")!; c.lineTo(...pos(e)); c.stroke(); setSigned(true);
  };
  const clear = () => { const c = canvas.current!; c.getContext("2d")!.clearRect(0, 0, c.width, c.height); setSigned(false); };
  const finish = async () => {
    if (!photo || !signed) return setErr(x.needBoth);
    setBusy(true);
    try {
      const sig = await new Promise<Blob>((res) => canvas.current!.toBlob((b) => res(b!), "image/png"));
      const bol_path = await upload(`bol/${id}`, photo);
      const signature_path = await upload(`sig/${id}`, sig, "png");
      await supabase.from("load_requests").update({ job_status: "delivered", bol_path, signature_path, delivered_at: new Date().toISOString() }).eq("id", id);
      onDone();
    } catch (e) { setErr((e as Error).message); setBusy(false); }
  };
  return (
    <div className="fixed inset-0 z-20 flex items-end justify-center bg-foreground/50">
      <div className="w-full max-w-md space-y-4 rounded-t-2xl bg-card p-5">
        <h2 className="font-display text-xl font-bold">{x.bolTitle}</h2>
        <input ref={fileRef} type="file" accept="image/*" capture="environment" className="hidden"
          onChange={(e) => setPhoto(e.target.files?.[0] ?? null)} />
        <button onClick={() => fileRef.current?.click()}
          className="flex w-full items-center justify-center gap-2 rounded-xl border-2 py-4 font-bold">
          {photo ? <CheckCircle2 className="h-6 w-6 text-success" /> : <Camera className="h-6 w-6" />}{x.snap}
        </button>
        <div>
          <div className="mb-1 flex justify-between text-sm font-semibold">{x.sign}
            <button onClick={clear} className="flex items-center gap-1 text-xs text-muted-foreground"><Eraser className="h-4 w-4" />{x.clear}</button></div>
          <canvas ref={canvas} width={600} height={220} onPointerDown={down} onPointerMove={move}
            className="h-40 w-full touch-none rounded-xl border-2 border-dashed bg-background" />
        </div>
        {err && <p className="text-sm text-destructive">{err}</p>}
        <div className="grid grid-cols-2 gap-3">
          <button onClick={onClose} className="rounded-xl border py-4 font-semibold">{x.cancel}</button>
          <button disabled={busy} onClick={finish} className="rounded-xl bg-accent py-4 font-bold text-accent-foreground disabled:opacity-50">{x.finish}</button>
        </div>
      </div>
    </div>
  );
}

function TruckPick({ truck, setTruck }: { truck: string; setTruck: (t: string) => void }) {
  return (
    <div className="grid grid-cols-2 gap-2">
      {["Truck 1", "Truck 2"].map((t) => (
        <button key={t} onClick={() => setTruck(t)}
          className={`rounded-xl border-2 py-3 font-bold ${truck === t ? "border-primary bg-primary text-primary-foreground" : ""}`}>{t}</button>
      ))}
    </div>
  );
}

function PreTab() {
  const { lang } = useI18n();
  const x = TX[lang];
  const [truck, setTruck] = useState("Truck 1");
  const [checkMsg, setCheckMsg] = useState("");
  const [level, setLevel] = useState<"minor" | "major">("minor");
  const [expKind, setExpKind] = useState<"fuel" | "toll">("fuel");
  const [expMsg, setExpMsg] = useState("");
  const defectRef = useRef<HTMLInputElement>(null);
  const expRef = useRef<HTMLInputElement>(null);
  const passAll = async () => {
    const { error } = await supabase.from("circle_checks").insert({ driver_id: await currentUserId(), truck, passed: true });
    setCheckMsg(error ? error.message : `${x.doneToday} · ${truck}`);
  };
  const defect = async (f?: File) => {
    if (!f) return;
    try {
      const photo_path = await upload("defects", f);
      const { error } = await supabase.from("circle_checks").insert({ driver_id: await currentUserId(), truck, passed: false, defect_level: level, photo_path });
      setCheckMsg(error ? error.message : x.sentOk);
    } catch (e) { setCheckMsg((e as Error).message); }
  };
  const expense = async (f?: File) => {
    if (!f) return;
    try {
      const photo_path = await upload("expenses", f);
      const { error } = await supabase.from("expenses").insert({ driver_id: await currentUserId(), truck, kind: expKind, photo_path });
      setExpMsg(error ? error.message : x.sentOk);
    } catch (e) { setExpMsg((e as Error).message); }
  };
  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold">{x.pre}</h1>
      <TruckPick truck={truck} setTruck={setTruck} />
      <section className="space-y-3 rounded-2xl border bg-card p-4 shadow-card">
        <h2 className="font-display text-lg font-bold">{x.dvir}</h2>
        <p className="text-xs text-muted-foreground">{x.dvirSub}</p>
        <p className="text-sm font-semibold">{x.items}</p>
        <button onClick={passAll} className="flex w-full items-center justify-center gap-2 rounded-xl bg-success py-6 text-xl font-bold text-primary-foreground">
          <CheckCircle2 className="h-7 w-7" />{x.passAll}
        </button>
        <div className="grid grid-cols-2 gap-2">
          {(["minor", "major"] as const).map((l) => (
            <button key={l} onClick={() => setLevel(l)}
              className={`rounded-lg border-2 py-2 text-sm font-semibold ${level === l ? (l === "major" ? "border-destructive text-destructive" : "border-primary text-primary") : ""}`}>{x[l]}</button>
          ))}
        </div>
        <input ref={defectRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => defect(e.target.files?.[0])} />
        <button onClick={() => defectRef.current?.click()} className="flex w-full items-center justify-center gap-2 rounded-xl border-2 py-4 font-bold">
          <Camera className="h-6 w-6" />{x.defect}
        </button>
        {checkMsg && <p className="text-center text-sm font-semibold">{checkMsg}</p>}
      </section>
      <section className="space-y-3 rounded-2xl border bg-card p-4 shadow-card">
        <h2 className="font-display text-lg font-bold">{x.expense}</h2>
        <div className="grid grid-cols-2 gap-2">
          {(["fuel", "toll"] as const).map((k) => (
            <button key={k} onClick={() => setExpKind(k)}
              className={`rounded-lg border-2 py-2 text-sm font-semibold ${expKind === k ? "border-primary text-primary" : ""}`}>{x[k]}</button>
          ))}
        </div>
        <input ref={expRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => expense(e.target.files?.[0])} />
        <button onClick={() => expRef.current?.click()} className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-6 text-xl font-bold text-primary-foreground">
          <Receipt className="h-7 w-7" />{x.snapReceipt} · {truck}
        </button>
        {expMsg && <p className="text-center text-sm font-semibold">{expMsg}</p>}
      </section>
    </div>
  );
}
