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

## Project rules
- Homepage sections live in `src/components/site/*`; `src/routes/index.tsx` only composes them and owns page-wide GSAP reveals + Lenis — keeps each section self-contained.
- The scroll-morphing dot field is one fixed vanilla three.js canvas (`ParticleField`, dynamically imported); sections opt in with `data-shape`/`data-x`/`data-y`/`data-scale`/`data-opacity`/`data-face` — add a section's shape by attributes, not new canvases.
- Shape geometry and scroll math stay pure in `src/lib/particle-shapes.ts` (no three/React imports) so they can be unit-tested.
- Heading reveals use `<Line>` inside an element with `data-lines`; fades use `data-fade` — GSAP finds them globally, so no per-section reveal code is needed.
