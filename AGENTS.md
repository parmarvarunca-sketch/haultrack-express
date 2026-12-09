<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

- Customer screens live under `src/routes/_authenticated/` (client-only gate redirecting to `/auth`); `/track/$token` stays public. Why: tracking links must work without login.
- Dispatcher access is the `dispatcher` row in `public.user_roles`, checked via `has_role`; never from client storage. Why: prevents privilege escalation.
- Password set/change goes through the `setOwnPassword` server function (admin update for the caller only), not `supabase.auth.updateUser`. Why: client-side password updates return 500 on this backend, and Google-only users have no current password.
- Booking estimates distinguish an unmatched pickup/drop-off from a map-service failure; clear old distance while addresses change. Why: customers must know what to correct and never save a price for the previous route.
