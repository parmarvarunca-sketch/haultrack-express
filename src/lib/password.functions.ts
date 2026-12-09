import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

/** Sets an email + password login for the signed-in user only (works for Google-only accounts too). */
export const setOwnPassword = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ password: z.string().min(8).max(72) }).parse(d))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.auth.admin.updateUserById(context.userId, { password: data.password });
    if (!error) return { ok: true as const };
    console.error("setOwnPassword failed", error.message);
    const weak = /weak|pwned|leaked|character/i.test(error.message);
    return { ok: false as const, reason: weak ? ("weak" as const) : ("failed" as const) };
  });
