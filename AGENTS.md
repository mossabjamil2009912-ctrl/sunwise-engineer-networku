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

## Imported application architecture
- Keep the target TanStack Start bootstrap and pinned framework versions; imported application screens use file-based routes.
- Keep CRM calls behind server functions and a server-only bridge; never expose privileged provider credentials to the browser.
- Use project-owned asset pointers for imported media; this avoids depending on the source repository for image delivery.
- Keep the existing CRM bridge during migration until schema, records, and any identities are supplied and verified in Cloud; do not silently cut off existing production callers.
- Register the existing offline worker only through its guarded registrar; development and previews must remain uncontrolled.
- Native wrappers are external packaging targets, not a replacement for the deployed web runtime.
- Keep reference customer-flow calculations and reports isolated under customer-flow; residential/commercial use that engine while industrial/agricultural retain their existing engine.
- Customer sizing uses the dedicated server-only main-project bridge for public live prices and optional validated formulas/flow settings; never expose private CRM settings or silently substitute sample engineers.
- Normalize customer quote lines against the current catalog before calculations and final output; skip absent legacy accessories but reject missing essential equipment to avoid phantom prices or incomplete systems.
- Customer wizard navigation restores prior answer snapshots; deriving later options from those answers prevents stale equipment after backtracking.
- All document previews share proportional ReportWindow and DocumentToolbar; keep tools outside the scroll area so navigation and zoom remain accessible.
- Scope dense choice styles to opt-in form pages and ChoiceCard's compact prop; use dedicated compact/tool button sizes rather than shrinking shared defaults.
- Adapt HTML previews independently of exports; initially fit complete quote tables to the window width and retain manual zoom with horizontal scrolling on phones, because reflowing columns changes the document's presentation.
- Keep document transforms and pinch handlers on the inner document surface only; fixed window controls and surrounding UI must not scale with document content.
- PDF previews render only the selected page with bounded canvas resolution; preserve client-only loading to protect SSR and phone memory.
