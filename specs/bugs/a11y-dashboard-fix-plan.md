# Accessibility fix plan: Championship Day dashboard

- **Status:** Implemented; verification complete
- **Last updated:** 2026-12-04
- **Source audit:** `specs/accessibility-audit.md`
- **Scope:** A11Y-001 through A11Y-008

## 1. Proposed solution

Make the confirmed controls operable and understandable to keyboard and assistive-technology users with native or existing semantic HTML. Keep the event and result data, athlete names, available views, mouse behavior, and responsive layout intact. Do not add dependencies or begin unrelated refactoring.

## 2. Components and responsibilities

1. **Session filter — `src/components/SessionFilters.tsx`:** Replace custom clickable `div` controls with a controlled native radio group. Preserve the three labels and current active-filter behavior; visually style the native group to remain consistent with the existing chip layout.
2. **Results — `src/components/ResultsTable.tsx`:** Render each existing standing as text in its Status cell while retaining color as a secondary cue; add an Athlete column heading; give the Bib sort action a correct accessible name; expose the active column and sort direction with table-header sort state synchronized to the existing row order.
3. **Alert preferences — `src/components/AlertsModal.tsx` and `src/App.tsx`:** Name the dialog from its heading, expose modal semantics, keep keyboard focus within the open dialog, and restore focus to the Manage alerts trigger after dismissal. Preserve the existing checkbox, Close, and Escape interactions.
4. **Header actions — `src/components/SiteHeader.tsx`:** Give the star toggle a descriptive accessible name and exposed toggle state; rename the control currently announced as “Menu” to describe its existing copy-link action.

The view switcher is not included in the initial code-change scope: audit A11Y-001 through A11Y-008 do not establish that it is inaccessible through keyboard, since its anchors remain in the tab sequence. The tab-pattern inconsistency remains an explicit verification item rather than an assumed defect.

## 3. Technology and project structure

Use the existing React/TypeScript components, Panda CSS utilities, fixtures, and Vitest/Testing Library setup. No new packages, data-model changes, routing changes, or view changes are planned.

## 4. State and data flow

- Keep `activeFilter` in `App` as the single source of truth; each native radio’s checked state derives from it and updates it through the current callback.
- Use the existing `row.standing` values for the visible status text; do not alter fixtures.
- Keep the existing sort state and row ordering, adding only programmatically exposed sort state.
- Preserve the existing alert visibility state. Pass or otherwise retain a reference to the Manage alerts trigger so dismissal can return focus to it.
- Keep the star’s existing toggle state and the copy-link confirmation behavior.

## 5. Accessibility and interaction requirements

- Exactly one session radio is selected at any time; all three options are keyboard-operable with native radio keys and remain mouse-operable.
- Status values are understandable without color, and table headers identify every data column.
- Sorting actions have distinct names and the current sorted column/direction is programmatically determinable.
- The alert dialog has an accessible name and modal state, contains keyboard focus while open, closes by Escape and Close, and returns focus to its trigger.
- The star action exposes its name and toggle state; the copy-link action is named for what it does.
- Existing content and responsive styles remain usable; no event information, athlete name, or available view is changed.

## 6. Testing strategy

Extend `src/App.test.tsx` or focused component tests to cover:

- Keyboard selection and exactly-one-checked state for all three session filters, plus unchanged mouse filtering.
- Visible/accessible status text, Athlete header, distinct sort-button names, correct row ordering, and `aria-sort` state changes.
- Dialog accessible name/modal state, focus containment, Escape and Close behavior, and focus restoration.
- Star accessible name/pressed-state changes and copy-link accessible name/confirmation.
- All existing view, schedule, and alert interactions to guard against regressions.

Run the existing Vitest suite, TypeScript check, and Biome check. In a supported real browser, additionally verify keyboard focus and the results table at 320px and 200% zoom, and inspect the changed dialogs/table with a screen reader. Do not treat `happy-dom` assertions as substitutes for those manual checks.

The environment currently lacks `pnpm`; the existing npm scripts for dev/build/test preparation invoke it. During implementation, use the direct Panda/Vite/Vitest/TypeScript/Biome executables where applicable, or use the repository’s documented pnpm commands if pnpm becomes available. Do not add or modify package manifests just to work around that environment.

## 7. Risks and trade-offs

- Native radio semantics can change the visual shape of the filter controls; styling must preserve the existing responsive layout and visible focus.
- Dialog focus containment and restoration need tests for both Escape and button dismissal, without changing the existing mouse workflow.
- Exposing statuses adds text to the table, which is an intentional accessibility improvement; color remains supplementary.
- `aria-sort` must stay synchronized with the current toggle behavior, including repeated activation on the same column and switching columns.
- Screen-reader announcements vary by browser/assistive-technology pairing; DOM tests verify semantics, while manual checks verify actual announcements.

## 8. Decisions requiring approval

The findings and this plan were approved before implementation. The view-switcher tab-pattern question remains open for manual verification and was excluded from the code changes because no keyboard-access failure was confirmed.

## 9. Implementation and verification outcome

The approved changes are implemented in the listed components and `src/App.test.tsx`; see `specs/bugs/a11y-dashboard-verification.md` for requirement traceability, exact checks, and remaining limitations. The existing fixtures retain the event details and athlete names, and all three views remain available.

The view-switcher semantics and theme-token issues later identified in the comprehensive follow-up audit are addressed separately in `specs/bugs/a11y-dashboard-follow-up-fix-plan.md` and `specs/bugs/a11y-dashboard-follow-up-verification.md`.
