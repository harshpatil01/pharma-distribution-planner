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

- Planner logic lives in `src/lib/planner/`: synthetic data and presets in `data.ts`, every calculation as pure functions in `model.ts`, qualitative copy in `content.ts`; components only render results. Why: keeps every calculation transparent, testable and in one auditable place.
- One `StudioState` in `Planner.tsx` feeds every module through `computeStudio()`; presets replace `params` only, never demand, routes or warehouse choices. Why: modules and the scorecard must always agree.
- The open studio module is the `?module=` search param, read with a hand-written `validateSearch`. Why: shareable views; the zod adapter does not support the project's zod 4.
- Market labels are neutral codes (N1, W2...) on invented schematic coordinates. Why: no place names or positions from the coursework sources.
- The demo uses only synthetic, invented data and a schematic hand-built SVG map with no map tiles or external APIs. Why: the portfolio must never reproduce coursework data or depend on outside services.
- Distances are Euclidean on the schematic coordinates and must be labelled straight-line estimates. Why: avoids implying road routing accuracy.
- Hub colours use the `--hub-1..4` tokens via the literal class map in `src/components/planner/tones.ts`. Why: Tailwind only generates classes it can see literally.
- Every monetary value uses the `c.u.` (illustrative currency units) label. Why: no figure should read as a real currency amount.
- Decorative or illustrative motion (e.g. the header route pulse in `ModelPulse.tsx`) is drawn only from `computeStudio()` output, is labelled illustrative/synthetic, offers a pause control and is off under `prefers-reduced-motion`. Why: motion must never imply a live business feed and must stay accessible.
- Disclaimers appear once: the top banner in `Intro.tsx` and the "Formulas and limitations" section in `Method.tsx`; modules carry no repeated hedges or synthetic tags. Why: the user asked for one banner plus one limitations section so recruiters can scan quickly.
- Saved Scenario A/B are full `StudioState` copies held in `Planner.tsx` (session only, not persisted); comparison figures come from `scenarioMetrics()` / `scenarioDelta()` in `model.ts`. Why: tabs unmount, and the comparison must use the same formulas as the studio.
- CSV content is built by pure functions in `src/lib/planner/export.ts` (`toCsv`), and the download is triggered by `src/lib/download.ts` from a click handler. Why: export content stays testable and the browser-only part stays out of render.
