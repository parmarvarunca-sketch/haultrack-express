import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { AppShell } from "@/components/AppShell";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/book")({
  head: () => ({ meta: [
    { title: "Book a Load – 94086063 Québec Inc." },
    { name: "description", content: "Request a pickup, delivery or freight quote." },
    { property: "og:title", content: "Book a Load – 94086063 Québec Inc." },
    { property: "og:description", content: "Request a pickup, delivery or freight quote." },
  ] }),
  component: Book,
});

const schema = z.object({
  origin: z.string().trim().min(1).max(200), destination: z.string().trim().min(1).max(200),
  date: z.string().min(1), freight: z.string().trim().min(1).max(300),
});

const input = "mt-1 w-full rounded-lg border bg-card px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-ring";

function Book() {
  const { t } = useI18n();
  const [type, setType] = useState<"booking" | "quote">("booking");
  const [sent, setSent] = useState(false);
  const [err, setErr] = useState(false);
  return (
    <AppShell>
      <h1 className="font-display text-2xl font-bold">{t("bookTitle")}</h1>
      <p className="text-sm text-muted-foreground">{t("bookSub")}</p>
      {sent ? (
        <div className="mt-6 rounded-xl bg-accent/20 p-5 font-semibold">{t("sent")}</div>
      ) : (
      <form className="mt-5 space-y-4" onSubmit={(e) => {
        e.preventDefault();
        const ok = schema.safeParse(Object.fromEntries(new FormData(e.currentTarget))).success;
        setErr(!ok); if (ok) setSent(true);
      }}>
        <div className="grid grid-cols-2 gap-2 rounded-xl bg-muted p-1">
          {(["booking", "quote"] as const).map((k) => (
            <button type="button" key={k} onClick={() => setType(k)}
              className={`rounded-lg py-2 text-sm font-semibold ${type === k ? "bg-card shadow-card" : "text-muted-foreground"}`}>{t(k)}</button>
          ))}
        </div>
        <label className="block text-sm font-medium">{t("origin")}<input name="origin" className={input} /></label>
        <label className="block text-sm font-medium">{t("destination")}<input name="destination" className={input} /></label>
        <label className="block text-sm font-medium">{t("date")}<input name="date" type="date" className={input} /></label>
        <label className="block text-sm font-medium">{t("freight")}<input name="freight" className={input} /></label>
        <div className="grid grid-cols-2 gap-3">
          <label className="block text-sm font-medium">{t("weight")}<input name="weight" type="number" className={input} /></label>
          <label className="block text-sm font-medium">{t("pallets")}<input name="pallets" type="number" className={input} /></label>
        </div>
        <label className="block text-sm font-medium">{t("notes")}<textarea name="notes" maxLength={1000} rows={3} className={input} /></label>
        {err && <p className="text-sm text-destructive">{t("required")}</p>}
        <button className="w-full rounded-xl bg-primary py-3.5 font-semibold text-primary-foreground">{t("submit")}</button>
      </form>)}
    </AppShell>
  );
}
