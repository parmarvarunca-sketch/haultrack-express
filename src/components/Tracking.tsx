import { useEffect, useState } from "react";
import { Check, Truck, AlertTriangle } from "lucide-react";
import { MILESTONES, fmtEta, type Shipment } from "@/lib/data";
import { useI18n } from "@/lib/i18n";

// Stylized live route; truck nudges forward to simulate live GPS updates.
export function LiveMap({ s }: { s: Shipment }) {
  const { t } = useI18n();
  const [p, setP] = useState(s.progress);
  const [eta, setEta] = useState(s.etaMin);
  useEffect(() => {
    if (s.status >= 4) return;
    const id = setInterval(() => { setP((v) => Math.min(v + 0.002, 0.98)); setEta((e) => Math.max(e - 1, 1)); }, 3000);
    return () => clearInterval(id);
  }, [s.status]);
  const pt = (q: number) => { const x = 30 + q * 260, y = 150 - Math.sin(q * Math.PI) * 90 + q * -20; return { x, y }; };
  const path = Array.from({ length: 41 }, (_, i) => pt(i / 40)).map((c, i) => `${i ? "L" : "M"}${c.x},${c.y}`).join(" ");
  const truck = pt(p);
  return (
    <div className="overflow-hidden rounded-xl border bg-card shadow-card">
      <div className="relative bg-map">
        <svg viewBox="0 0 320 180" className="w-full">
          <defs><pattern id="g" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" className="fill-none stroke-border" /></pattern></defs>
          <rect width="320" height="180" fill="url(#g)" />
          <path d={path} className="fill-none stroke-muted-foreground/40" strokeWidth="4" strokeDasharray="6 6" />
          <path d={path} className="fill-none stroke-primary" strokeWidth="4" pathLength={1} strokeDasharray={`${p} 1`} />
          <circle cx={pt(0).x} cy={pt(0).y} r="6" className="fill-primary" />
          <circle cx={pt(1).x} cy={pt(1).y} r="6" className="fill-accent stroke-primary" strokeWidth="2" />
          <g transform={`translate(${truck.x - 12},${truck.y - 12})`}>
            <circle cx="12" cy="12" r="14" className="fill-accent/30 animate-ping origin-center" />
            <circle cx="12" cy="12" r="11" className="fill-accent stroke-card" strokeWidth="2" />
          </g>
        </svg>
        <Truck className="pointer-events-none absolute h-3.5 w-3.5 text-accent-foreground" style={{ left: `${(truck.x / 320) * 100}%`, top: `${(truck.y / 180) * 100}%`, transform: "translate(-50%,-50%)" }} />
        <span className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-card px-2 py-0.5 text-xs font-semibold">
          <span className="h-2 w-2 animate-pulse rounded-full bg-success" />{t("live")}
        </span>
      </div>
      <div className="flex items-center justify-between p-4">
        <div><p className="text-xs text-muted-foreground">{s.from}</p><p className="text-xs text-muted-foreground">→ {s.to}</p></div>
        <div className="text-right"><p className="text-xs text-muted-foreground">{t("eta")}</p><p className="font-display text-xl font-bold">{s.status >= 4 ? "—" : fmtEta(eta)}</p></div>
      </div>
    </div>
  );
}

export function Milestones({ s }: { s: Shipment }) {
  const { t, lang } = useI18n();
  return (
    <div className="rounded-xl border bg-card p-4 shadow-card">
      {s.delay && (
        <div className="mb-4 flex gap-2 rounded-lg bg-warning/15 p-3 text-sm"><AlertTriangle className="h-4 w-4 shrink-0 text-warning" />{s.delay[lang]}</div>
      )}
      <ol className="space-y-0">
        {MILESTONES.map((m, i) => {
          const done = i < s.status, cur = i === s.status;
          return (
            <li key={m} className="flex gap-3">
              <div className="flex flex-col items-center">
                <span className={`flex h-6 w-6 items-center justify-center rounded-full border-2 ${done ? "border-primary bg-primary text-primary-foreground" : cur ? "border-accent bg-accent" : "border-border bg-card"}`}>
                  {done && <Check className="h-3 w-3" />}
                </span>
                {i < MILESTONES.length - 1 && <span className={`h-6 w-0.5 ${done ? "bg-primary" : "bg-border"}`} />}
              </div>
              <span className={`pt-0.5 text-sm ${cur ? "font-bold" : done ? "" : "text-muted-foreground"}`}>{t(m)}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
