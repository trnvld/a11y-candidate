# Project context: Championship Day

## Purpose and constraints

This is a self-contained React exercise presenting a one-day alpine skiing competition dashboard. The assignment brief is in `README.md`. The requested audit scope includes view switching, session filtering, alert preferences, session expansion, competition results, keyboard and screen-reader access, low vision, zoom, and narrow-to-desktop layouts.

Preserve the event details, athlete names, available views, mouse interactions, and current application structure. The session filter must remain a single-choice control with exactly one of Live only, All sessions, or Finished selected. Accessibility changes were implemented only after the audit and plans were approved; see the original and follow-up plans and verification reports under `specs/bugs/`.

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

The Vitest suite covers the heading and sessions, mouse and keyboard operation of the single-choice filter, mouse and keyboard view switching (including tab/panel relationships), session expansion, alert-dialog semantics/focus, result text/headers/sorting, the named keyboard-focusable Results scroll region, the banner image alternative, and header action names/states. It does not verify physical keyboard scrolling in a browser or screen-reader output.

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

The run/test preparation scripts invoke `pnpm`, while `pnpm` is not available on the command path in this environment. Panda output was generated directly, Vite was run directly, and the latest targeted Vitest run passed (1 test file, 16 tests). TypeScript and the production build passed. Biome did not complete in earlier attempts and was not run in the latest verification. The test environment is `happy-dom` with Testing Library and `user-event`; these tests simulate keyboard and mouse interactions but are not physical-keyboard or assistive-technology tests.

## Audit limitations

The development and production pages responded successfully, including the final production HTML and CSS (HTTP 200). A local Vite instance at `127.0.0.1:5174` was used for isolated browser checks. All three views were visually inspected in a 320px-wide Chrome app window and at browser-confirmed 200% zoom. Results requires horizontal scrolling at the narrow width; its overflow region is now a named Tab stop with a visible focus outline, but physical arrow-key scrolling remains unverified. Chrome’s remote-debugging interface is disabled by system policy. Windows UI Automation inspected the rendered page accessibility tree in Edge and Chrome, including the view tabs, session-filter radios, Results table, and the focusable scroll region. A temporary axe-core DOM scan found no violations in the tested views/dialog. Narrator was launched, but its spoken output could not be captured or evaluated; the UIA tree check is not a full screen-reader test. Real Chrome Tab focus order was checked; arrow-key tab navigation remains unverified.

At audit start, `.github/` was already untracked; it was left untouched. `pnpm-lock.yaml` and `pnpm-workspace.yaml` appeared untracked later in the session and were not edited. Generated dependencies and Panda/build output are ignored.
