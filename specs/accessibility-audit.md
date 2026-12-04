# Accessibility audit: Championship Day

- **Audit date:** 2026-12-04
- **Status:** Findings documented; fixes implemented after approval
- **Standard:** WCAG 2.1, with conformance levels shown for each finding
- **Scope:** Rendered dashboard interactions and the relevant UI/data implementation, including keyboard access, screen-reader semantics, status communication, text contrast, and responsive layout

## Method and verification boundaries

I read the complete assignment brief in `README.md`, inspected the application components, styles, data, configuration, and existing tests, and started the app with Vite. The page returned HTTP 200. Chrome headless was launched, but the environment explicitly disallows Chrome remote debugging, so I could not operate the running page for a complete browser-level keyboard audit or inspect its accessibility tree. I did not use a screen reader or claim to have tested one.

`npx vitest run` passed: **1 test file, 8 tests**. Those `happy-dom`/Testing Library tests confirm existing mouse-driven view switching, session filtering, expansion, alert-dialog open/close, and the share confirmation. They do not verify keyboard behavior, screen-reader output, zoom, or responsive visual behavior.

The findings below are supported by the rendered UI structure implied by the React markup and its data flow. Where a step was not exercised in a browser, that is called out rather than presented as a completed test.

## Findings

These findings describe the audited pre-fix state. Evidence line numbers refer to the source as inspected before implementation. The implementation and verification status are recorded in `specs/bugs/a11y-dashboard-fix-plan.md` and `specs/bugs/a11y-dashboard-verification.md`.

### A11Y-001 — Session filter is not keyboard-operable or exposed as a single choice

- **Affected element:** Schedule session filter (`src/components/SessionFilters.tsx`).
- **Priority:** High.
- **Reproduction:** Open Schedule and focus the filter group. The implementation makes only the first `div[role=button]` tabbable; its only activation handler is `onClick`. Pressing Enter or Space on it will not call the filter handler, and the other two choices are not in the Tab sequence. This keyboard reproduction is inferred from the markup and was not manually exercised in Chrome.
- **User impact:** Keyboard users cannot reliably select a filter. Assistive technology receives button roles but no pressed/checked state, so it cannot identify which of Live only, All sessions, or Finished is selected. The visual selection does not meet the requirement that the single selected option be programmatically determinable.
- **WCAG 2.1:** 2.1.1 Keyboard (A); 4.1.2 Name, Role, Value (A).
- **Evidence:** `SessionFilters.tsx:37-60` uses `role: 'button'`, assigns `tabIndex` 0 only to index 0, and supplies only `onClick`. The selected state changes styling via `selectedChipClass` but is not exposed as state. The existing mouse-only test is `App.test.tsx:22-29`.
- **Recommended fix:** Prefer a native radio group (`fieldset`/`legend` and labelled radio inputs) controlled by `activeFilter`, preserving the existing labels and layout. Native radio semantics provide keyboard operation and a single checked value.
- **Suggested regression test:** Use `user-event` keyboard navigation to select each option; assert that exactly one radio is checked, the filter result changes, and mouse selection continues to work.

### A11Y-002 — Result status meaning is conveyed by background colour alone

- **Affected element:** Status cells in the Results table (`src/components/ResultsTable.tsx`).
- **Priority:** High.
- **Reproduction:** Open Results and compare the Status cells. The source renders the same em dash for every athlete while applying different success/error background colors for Qualified and Eliminated. A user who cannot distinguish or perceive those colors gets no meaningful status text; a screen reader receives the dash rather than the standing.
- **User impact:** Users with color-vision deficiencies or monochrome displays cannot determine qualification status, and screen-reader users are not given the status values.
- **WCAG 2.1:** 1.4.1 Use of Color (A).
- **Evidence:** `ResultsTable.tsx:65-68, 132-138` maps `row.standing` only to a background class and renders `copy.statusMark` in each status cell. `fixtures.ts:53, 93-96` defines the em dash and the distinct Qualified/Eliminated standings. The visually hidden table at `ResultsTable.tsx:144-149` repeats the dash, not the status.
- **Recommended fix:** Render the actual standing text in each status cell, retaining color as a supplementary cue. Do not change any athlete names or result data.
- **Suggested regression test:** Assert that each athlete row exposes Qualified or Eliminated as text and that status remains understandable when background colors are ignored.

### A11Y-003 — Athlete column has no header

- **Affected element:** Third column of the Results table (`src/components/ResultsTable.tsx`).
- **Priority:** Medium.
- **Reproduction:** Navigate the results table by column with a screen reader. The third header cell is empty, although the cells below it contain athlete names.
- **User impact:** Users navigating by table headers cannot reliably identify the athlete-name column or associate its values with a meaningful heading.
- **WCAG 2.1:** 1.3.1 Info and Relationships (A).
- **Evidence:** `ResultsTable.tsx:104-126` renders an empty third `<th>`, while `ResultsTable.tsx:132-135` places each athlete name in the third `<td>`.
- **Recommended fix:** Give the third column a visible, concise Athlete header and use column-header semantics consistently.
- **Suggested regression test:** Assert that the table has an Athlete column header and that each athlete cell is associated with that header.

### A11Y-004 — Bib sort control has the wrong accessible name

- **Affected element:** Bib sort button (`src/components/ResultsTable.tsx`).
- **Priority:** Medium.
- **Reproduction:** Open Results and inspect or announce the two sort buttons. The Rank and Bib buttons both expose the accessible name “Sort by rank,” because the Bib button’s `aria-label` repeats the Rank label.
- **User impact:** A screen-reader user cannot distinguish the Bib sort action from the Rank sort action. The button’s accessible name also omits its visible “Bib” label.
- **WCAG 2.1:** 2.5.3 Label in Name (A).
- **Evidence:** `ResultsTable.tsx:104-121` assigns `aria-label="Sort by rank"` to both buttons, while their visible text is Rank and Bib.
- **Recommended fix:** Make the Bib button’s accessible name identify Bib (and retain the visible label in the accessible name).
- **Suggested regression test:** Assert that the accessible names distinguish Rank from Bib and contain their respective visible labels.

### A11Y-005 — Sort direction is not programmatically exposed

- **Affected element:** Rank and Bib sort controls/table headers (`src/components/ResultsTable.tsx`).
- **Priority:** Medium.
- **Reproduction:** Activate Rank or Bib sorting and inspect the table header state. The row order changes and the direction state toggles, but the headers do not expose which column is sorted or whether the direction is ascending or descending.
- **User impact:** Screen-reader users can trigger sorting but cannot determine the current sort column or direction from the control/table state.
- **WCAG 2.1:** 4.1.2 Name, Role, Value (A).
- **Evidence:** `ResultsTable.tsx:68-85` stores and toggles sort directions; `ResultsTable.tsx:104-126` renders the column headers without `aria-sort` or another exposed sort state.
- **Recommended fix:** Expose the active sort direction on the active column header (for example with `aria-sort`) and keep it synchronized with row ordering.
- **Suggested regression test:** After each sort activation, assert both the expected row order and the matching accessible sort state, including direction changes on repeated activation.

### A11Y-006 — Alert preferences dialog lacks a programmatic name and modal focus context

- **Affected element:** Alert preferences overlay/dialog (`src/components/AlertsModal.tsx`).
- **Priority:** High.
- **Reproduction:** Open Manage alerts and inspect the dialog with assistive technology. The dialog role is not associated with its “Alert preferences” heading and does not expose modal state. As a keyboard user, continue tabbing past Close: focus management does not constrain focus to the visible dialog, and closing removes the focused dialog control without code returning focus to Manage alerts. These latter behaviors are inferred from the component and were not manually exercised in Chrome.
- **User impact:** Screen-reader users may not be told the dialog’s title or that it is modal. Keyboard users can move into content visually behind the scrim and may lose their position when the dialog closes.
- **WCAG 2.1:** 4.1.2 Name, Role, Value (A); 2.4.3 Focus Order (A).
- **Evidence:** `AlertsModal.tsx:53-62` focuses the first checkbox and handles Escape; `AlertsModal.tsx:76-109` gives a `div` the dialog role but does not connect the heading with `aria-labelledby`, expose `aria-modal`, contain focus, or restore focus. The dialog heading is at lines 95-97 and its trigger is in `SiteHeader.tsx:131-133`.
- **Recommended fix:** Give the dialog an accessible name and modal semantics; keep keyboard focus within it while open and return focus to the Manage alerts trigger on dismissal. A native modal `<dialog>` is an option if it preserves the current interaction and layout.
- **Suggested regression test:** Assert the dialog has the “Alert preferences” accessible name and modal state; test Tab/Shift+Tab containment, Escape and Close dismissal, and focus restoration to the trigger.

### A11Y-007 — Star toggle is an unnamed, state-silent button

- **Affected element:** Star icon button in the site header (`src/components/SiteHeader.tsx`).
- **Priority:** Medium.
- **Reproduction:** Navigate the header controls with a screen reader. The first icon button has no text or accessible label because its only child is an `aria-hidden` SVG. Activate it: the star fill changes, but no pressed/favorite state is exposed.
- **User impact:** Screen-reader users cannot identify the control or learn its purpose/state, even though it is keyboard-focusable and clickable.
- **WCAG 2.1:** 4.1.2 Name, Role, Value (A).
- **Evidence:** `SiteHeader.tsx:82-96` has no accessible name or state attribute on the button; its SVG is `aria-hidden="true"` and the click handler only toggles `isStarFilled`.
- **Recommended fix:** Provide a concise action name and expose the toggle state (for example, an appropriate label plus `aria-pressed`).
- **Suggested regression test:** Assert the button has an accessible name and that activation updates its exposed pressed state without losing mouse operation.

### A11Y-008 — Header “Menu” control does not describe its action

- **Affected element:** Second icon button in the site header (`src/components/SiteHeader.tsx`).
- **Priority:** Low.
- **Reproduction:** Focus the control announced as “Menu” and activate it. The resulting status message says “Link copied”; no menu is opened.
- **User impact:** The accessible label leads screen-reader and keyboard users to expect a menu rather than the copy-link action, making the control’s purpose unclear before activation.
- **WCAG 2.1:** 2.4.6 Headings and Labels (AA).
- **Evidence:** `SiteHeader.tsx:97-101` names the button “Menu” but sets `hasCopiedLink`; `SiteHeader.tsx:136-138` presents the “Link copied” status.
- **Recommended fix:** Give the control a name that describes its existing action, such as “Copy link” or “Share link,” without changing the action.
- **Suggested regression test:** Assert the button’s accessible name describes copying/sharing and that activation still announces the existing confirmation.

## Checks with no confirmed finding

- **Default-theme text contrast:** Ratios calculated from the Panda light-theme token values are 5.84:1 for secondary text on white, 17.54:1 for primary text on white, 14.70:1 and 14.37:1 for primary text on the two result-status backgrounds, and 6.71:1 for white text on the brand purple. These sampled pairs meet WCAG 2.1 AA text contrast thresholds. This is a token-value calculation, not pixel sampling of every state.
- **Responsive layout and zoom:** The source has base/mobile column layouts and a horizontally scrollable results table, which is appropriate for a data table, but 320px rendering and 200% zoom were not verified in a browser. No reflow or text-resizing finding is asserted.
- **View switcher:** It uses `tablist`/`tab` semantics but has no arrow-key handling or explicit tab-to-panel relationship (`ViewSwitcher.tsx:38-62`). The existing test activates views by mouse. Because the anchors remain sequentially focusable and use click activation, I have not counted this as a confirmed WCAG failure without a browser keyboard/assistive-technology check. Confirm whether to implement a complete tab pattern or use simpler native controls during the approved implementation planning stage.
- **Screen-reader and keyboard confirmation:** The described semantic and keyboard effects follow from the inspected markup, but NVDA/JAWS/VoiceOver output and real-browser keyboard behavior remain unverified in this environment.

## Approval gate

The findings were reviewed and approved before planning. The approved fixes have since been implemented; the verification report records completed checks and remaining browser/assistive-technology limitations.
