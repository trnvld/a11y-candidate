# Project context: Championship Day

## Purpose and constraints

This is a self-contained React exercise presenting a one-day alpine skiing competition dashboard. The assignment brief is in `README.md`. The requested audit scope includes view switching, session filtering, alert preferences, session expansion, competition results, keyboard and screen-reader access, low vision, zoom, and narrow-to-desktop layouts.

Preserve the event details, athlete names, available views, mouse interactions, and current application structure. The session filter must remain a single-choice control with exactly one of Live only, All sessions, or Finished selected. Accessibility changes were implemented only after the audit and plan were approved; see `specs/bugs/a11y-dashboard-fix-plan.md` and `specs/bugs/a11y-dashboard-verification.md`.

## Technology and architecture

- React 19 with TypeScript, rendered from `src/main.tsx` into `#root`.
- Vite serves and builds the application; Panda CSS provides generated utilities, tokens, responsive styles, and CSS in `.panda/`.
- `src/App.tsx` owns the current view, filter, and alert-dialog visibility, then renders the corresponding components.
- `src/data/fixtures.ts` is the source for view labels, filter choices, event/session content, athlete results, and display copy. There is no backend or persistence layer.
- `src/components/` contains the header, view switcher, session filters/list, alert preferences dialog, and sortable results table.
- Responsive styles use base/mobile values and a `64rem` `md` breakpoint. The results table is placed in a horizontally scrollable container.

## Existing interactions

- Header: toggle the Favorite star, activate Copy link (which displays “Link copied”), and open alert preferences.
- Views: switch among Schedule, Results, and Medals.
- Schedule: select one of three session filters and expand/collapse session details.
- Alert preferences: toggle two checkboxes and close with the Close button or Escape.
- Results: sort by Rank or Bib and read athlete, NOC, and status columns.

The Vitest suite covers the heading and sessions, mouse selection and keyboard operation of the filter, mouse view changes, session expansion, alert-dialog semantics/focus, result text/headers/sorting, and header action names/states. It does not verify actual browser rendering at narrow widths or screen-reader output.

## Scripts and verification environment

`package.json` defines:

| Script | Purpose |
|---|---|
| `dev` | Generate Panda output and start Vite |
| `build` | Generate Panda output and build with Vite |
| `check` | TypeScript check |
| `lint` | Biome check |
| `test` | Vitest run |
| `test:coverage` | Vitest with coverage |

The run/test preparation scripts invoke `pnpm`, while `pnpm` is not available on the command path in this environment. Panda output was generated directly, Vite was started directly, and the final direct Vitest run passed (1 test file, 13 tests). The test environment is `happy-dom` with Testing Library and `user-event`; these tests are useful interaction checks but are not browser or assistive-technology tests.

## Audit limitations

The Vite page responded successfully. Chrome’s remote-debugging interface is disabled by system policy, preventing interactive browser automation and a complete keyboard-only rendered-page pass. No screen reader was available or used. The existing tests exercise mouse-driven DOM interactions, not actual keyboard, screen-reader, 200% zoom, or 320px viewport behavior. Findings below distinguish direct markup/data evidence from behavior still needing manual verification.

At audit start, `.github/` was already untracked; it was left untouched. `pnpm-lock.yaml` and `pnpm-workspace.yaml` appeared untracked later in the session and were not edited. Generated dependencies and Panda/build output are ignored.
