import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useI18n } from "@/lib/i18n";
import { useServerFn } from "@tanstack/react-start";
import { setOwnPassword } from "@/lib/password.functions";

const input = "w-full rounded-lg border bg-card px-3 py-2 text-sm";

/** Lets a signed-in user (including Google-only accounts) set or change an email + password login. */
export function SetPassword() {
  const { lang } = useI18n();
  const fr = lang === "fr";
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const save = useServerFn(setOwnPassword);
  useEffect(() => { supabase.auth.getUser().then(({ data }) => setEmail(data.user?.email ?? "")); }, []);

  return (
    <form className="mt-3 space-y-2 rounded-xl border bg-card p-3" onSubmit={async (e) => {
      e.preventDefault();
      const form = e.currentTarget;
      const f = new FormData(form);
      const pw = String(f.get("pw") ?? ""), pw2 = String(f.get("pw2") ?? "");
      if (pw.length < 8) return setMsg({ ok: false, text: fr ? "Le mot de passe doit avoir au moins 8 caractères." : "Password must be at least 8 characters." });
      if (pw !== pw2) return setMsg({ ok: false, text: fr ? "Les mots de passe ne correspondent pas." : "Passwords don't match." });
      setBusy(true); setMsg(null);
      const r = await save({ data: { password: pw } }).catch(() => ({ ok: false as const, reason: "failed" as const }));
      setBusy(false);
      if (!r.ok) {
        if (r.reason === "weak") return setMsg({ ok: false, text: fr ? "Ce mot de passe est trop faible ou connu. Essayez-en un autre." : "That password is too weak or known to be leaked. Try another." });
        return setMsg({ ok: false, text: fr ? "Impossible d'enregistrer le mot de passe. Réessayez." : "Couldn't save the password. Please try again." });
      }
      form.reset();
      setMsg({ ok: true, text: fr ? `Mot de passe enregistré! Vous pouvez maintenant vous connecter avec ${email} et ce mot de passe.` : `Password saved! You can now sign in with ${email} and this password.` });
    }}>
      <p className="text-xs text-muted-foreground">{fr ? "Identifiant de connexion" : "Login ID"}: <span className="font-semibold text-foreground">{email}</span></p>
      <input name="pw" type="password" autoComplete="new-password" aria-label={fr ? "Nouveau mot de passe" : "New password"} placeholder={fr ? "Nouveau mot de passe (8+ caractères)" : "New password (8+ characters)"} className={input} />
      <input name="pw2" type="password" autoComplete="new-password" aria-label={fr ? "Confirmer le mot de passe" : "Confirm password"} placeholder={fr ? "Confirmer le mot de passe" : "Confirm password"} className={input} />
      {msg && <p className={`text-sm ${msg.ok ? "text-primary font-semibold" : "text-destructive"}`} role="status">{msg.text}</p>}
      <button disabled={busy} className="w-full rounded-lg bg-primary py-2 text-sm font-semibold text-primary-foreground disabled:opacity-60">{fr ? "Enregistrer le mot de passe" : "Save password"}</button>
    </form>
  );
}
