# Accessibility audit: Championship Day

- **Audit date:** 2026-12-04
- **Status:** Findings A11Y-001 through A11Y-012 implemented; A11Y-013's focus stop is implemented, with physical keyboard scrolling still unverified
- **Standard:** WCAG 2.1, with conformance levels shown for each finding
- **Scope:** Rendered dashboard interactions and the relevant UI/data implementation, including keyboard access, screen-reader semantics, status communication, text contrast, and responsive layout

## Method and verification boundaries

I read the complete assignment brief in `README.md`, inspected the application components, styles, data, configuration, and tests, and ran the app with Vite. Chrome remote debugging is disallowed by system policy, so Playwright/CDP-based browser automation was not used. Windows UI Automation inspected the rendered accessibility tree in isolated Edge and Chrome windows. A 320px-wide browser window was used to inspect all three views; Chrome's UI confirmed 200% zoom and screenshots of all three views were inspected at that setting. Real Chrome Tab navigation reaches the newly named Results scroll region. Narrator was launched, but its spoken output could not be captured; physical arrow-key scrolling of the narrow table remains unverified.

`npx vitest run` passed: **1 test file, 8 tests**. Those `happy-dom`/Testing Library tests confirm existing mouse-driven view switching, session filtering, expansion, alert-dialog open/close, and the share confirmation. They do not verify keyboard behavior, screen-reader output, zoom, or responsive visual behavior.

The findings below are supported by source inspection and, where noted, the rendered accessibility tree. Where a step was not successfully exercised in a browser or with assistive-technology output, that is called out rather than presented as a completed test.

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

- **Configured light-theme text contrast (token calculation only):** Ratios calculated from Panda's configured light-theme token values are 5.84:1 for secondary text on white, 17.54:1 for primary text on white, 14.70:1 and 14.37:1 for primary text on the two result-status backgrounds, and 6.71:1 for white text on the brand purple. These sampled token pairs meet WCAG 2.1 AA text-contrast thresholds, but they are not rendered-page measurements. See the follow-up theme-token finding below before drawing conclusions about the actual page.
- **Responsive layout and zoom:** All three views were visually inspected in a 320px-wide Chrome app window (about 304px of page content). Schedule and Medals fit; Results preserves its table layout in a horizontal scroller, with the rightmost Status column initially clipped. The scroll region is now a named Tab stop. All three views were also visually inspected at browser-confirmed 200% zoom in a 1280px-wide window; no page-level horizontal clipping was apparent. Physical arrow-key scrolling of the narrow table remains unverified; see A11Y-013. No general reflow failure is asserted.
- **Results table Tab order:** Before the A11Y-013 change, a real Chrome Tab sequence moved from Sort by Rank to Sort by Bib, then to Chrome's Tab search control. After the change, Tab from the Results tab focuses the named Heat results region. Athlete, NOC, Status, and data cells remain static table content, not individual Tab stops. This preserves the expected native data-table interaction model; screen-reader users navigate cells with table-navigation commands.
- **Theme token activation and rendered contrast:** The follow-up fix now applies `.light` at the document root and uses the configured `surface.base` page-background token. In the 320px screenshot, sampled pixels showed `border.primary` `#7f8591` against `#ffffff` at 3.71:1 and selected-filter fill `#5329ff` against white text at 6.71:1. These are two sampled rendered pairs only; other text, result statuses, focus indicators, and states have not been comprehensively measured.
- **Screen-reader and keyboard confirmation:** Windows UI Automation exposed the rendered roles and names described above, but actual Narrator speech was not evaluated. Real Chrome Tab focus reaches the named scroll region, but injected arrow keys did not produce reliable horizontal scrolling; physical keyboard behavior remains unverified.

## Follow-up audit: before follow-up changes

The original eight findings describe the pre-fix state and are recorded above for traceability. A second source-and-DOM review was performed after those fixes and before the follow-up changes below. At that point, the app was served by Vite at `http://127.0.0.1:5175/` and returned HTTP 200; `.\node_modules\.bin\vitest.cmd run` passed (1 file, 13 tests). Those tests exercised simulated DOM interactions, not a real browser. The later check confirmed that the user's dev server had been reachable at `http://localhost:5174/` on IPv6 `::1`; during this follow-up, Vite was started locally at `http://127.0.0.1:5174/` for isolated browser checks. A 1280px desktop screenshot and a 320px screenshot of the default Schedule view were captured and visually inspected. Chrome remote debugging remains disabled. Windows UI Automation was used to inspect the rendered page's accessibility tree in Edge, but it does not verify spoken screen-reader output. Real-browser keyboard operation and 200% zoom remain unverified. A temporary axe-core DOM scan is documented in the follow-up verification report; computed contrast remains only partially sampled from rendered pixels.

### A11Y-009 — View tabs were not programmatically connected to their content

- **Status:** Fixed after approval.
- **Affected element:** Schedule / Results / Medals view switcher and its content (`src/components/ViewSwitcher.tsx`, `src/App.tsx`).
- **Priority:** Medium; source-supported semantic relationship issue.
- **Pre-fix reproduction:** Focus one of the view controls and activate Results. The selected state changes and the Results content replaces Schedule, but the tab has no `aria-controls`, and the corresponding section has no `tabpanel` role or `aria-labelledby`. The DOM tests confirmed that view activation worked by mouse; keyboard and screen-reader reproduction were not manually exercised.
- **User impact:** Assistive technology is told that the controls are tabs and which one is selected, but is not given a programmatic relationship from the selected tab to the content it controls. Users may not know which content belongs to the selected tab.
- **WCAG 2.1:** 1.3.1 Info and Relationships (A). The missing arrow-key behavior is an ARIA tabs-pattern inconsistency; it is **not** reported as a 2.1.1 Keyboard failure because the anchors remain focusable and Enter activates them.
- **Pre-fix evidence:** `ViewSwitcher.tsx:43-60` defined a `tablist` and `tab` elements with `aria-selected`, but no `aria-controls`; `App.tsx:53-67` conditionally rendered plain sections without tab-panel semantics. The pre-fix test changed views with `user.click`.
- **Recommended fix:** Complete the existing tabs pattern: provide a labelled `tabpanel` for each view, connect tabs and panels with stable IDs, and implement tab-key navigation with arrow keys (plus Home/End). Preserve the current labels, views, responsive usability, and mouse activation.
- **Regression coverage:** `src/App.test.tsx` now asserts the tab/panel ID relationships, selected state, roving `tabIndex`, focus movement, Arrow-key wrapping, Home/End, and the visible Medals panel. The existing view tests retain mouse activation coverage.

### A11Y-010 — The event banner image hid meaningful text from assistive technology

- **Status:** Fixed after approval.
- **Affected element:** Alpine skiing banner (`src/components/SiteHeader.tsx`).
- **Priority:** Medium.
- **Pre-fix reproduction:** Inspect the header with a screen reader or accessibility tree. The banner was exposed as an image with an empty alternative, so its embedded “Alpine skiing” and “Course: 58 gates, 180 m vertical drop” text was omitted. Screen-reader behavior was not manually tested.
- **User impact:** Users who cannot see the image miss the course information; the event type is only partly repeated elsewhere, and the course details are not repeated in the adjacent header text.
- **WCAG 2.1:** 1.1.1 Non-text Content (A).
- **Pre-fix evidence:** `SiteHeader.tsx:67-70` rendered the SVG with `alt=""`; `src/assets/alpine-skiing.svg` contains the two text strings. `fixtures.ts:37-40` repeats the event type and date, but not the course details.
- **Recommended fix:** Give the image an alternative that conveys its meaningful text, such as “Alpine skiing. Course: 58 gates, 180 m vertical drop.”
- **Regression coverage:** `src/App.test.tsx` asserts the banner image's accessible name includes the embedded event and course information.

### A11Y-011 — Semantic color tokens were not activated in the document

- **Status:** Configuration mismatch corrected; rendered WCAG impact remains unverified.
- **Affected element:** Global page and component colors (`index.html`, `src/styles.css`, generated `.panda/styles.css`).
- **Priority:** Rendering/configuration defect; WCAG impact remains unconfirmed.
- **Pre-fix evidence:** Source inspection found no `.light` or `.dark` class on the document, while generated semantic color variables were scoped beneath those classes. The global stylesheet requested the undefined `--colors-background-base` variable. The resulting computed colors were not inspected in a browser.
- **User impact:** The configured text, surface, border, and focus colors may not be applied as intended. The contrast calculations above therefore do not establish the contrast of the current rendered page.
- **WCAG 2.1:** No failure is claimed yet. Recheck 1.4.3 Contrast (Minimum) (AA) and 1.4.11 Non-text Contrast (AA) after applying the intended theme and inspecting rendered states.
- **Pre-fix evidence:** `index.html:2-8` had no theme class; `panda.config.ts:15-17` defines `surface.base`, not `background.base`; `src/styles.css:11` used `--colors-background-base`; generated `.panda/styles.css` scopes semantic variables beneath `.light` and `.dark`.
- **Implementation:** `index.html` now applies the configured light theme and `src/styles.css` uses `--colors-surface-base`. The production page and stylesheet returned HTTP 200 and included the theme class and token definitions.
- **Verification limitation:** Token calculations are recorded below; computed styles and pixels were not inspected in a browser.

### A11Y-012 — Light-theme control boundaries had insufficient non-text contrast

- **Status:** Corrected after contrast analysis and included in the approved theme-token verification scope.
- **Affected element:** Outlines around filter chips, icon buttons, Details buttons, and the alert dialog Close button.
- **Priority:** Medium.
- **Pre-fix reproduction:** In the configured light palette, compare an unchecked control's `border.primary` against its adjacent surface. The configured border was `#d7d9de` against white (`#ffffff`) or the light surface (`#f5f6f9`).
- **User impact:** Users with low vision may have difficulty identifying the boundary of these interactive controls.
- **WCAG 2.1:** 1.4.11 Non-text Contrast (AA); required component-boundary information needs at least 3:1 contrast against adjacent colors.
- **Evidence:** `panda.config.ts` used `#d7d9de` for light `border.primary`, a calculated contrast of 1.41:1 against white and 1.31:1 against `surface.base_alt`. The token is used on the controls in `SessionFilters.tsx`, `SiteHeader.tsx`, `ScheduleList.tsx`, and `AlertsModal.tsx`.
- **Fix:** The light `border.primary` token is now `#7f8591`; the dark token is `#9ba2b0`. Calculated light-token contrast is 3.71:1 against white, 3.43:1 against `surface.base_alt`, and 3.25:1 against `surface.subtle`. The corresponding dark-token ratios are 6.84:1 against `surface.base`, 5.36:1 against `surface.base_alt`, and 3.91:1 against `surface.subtle`.
- **Suggested regression test:** Recalculate configured border-to-surface ratios whenever either theme's `border.primary` or adjacent surface values change; confirm representative control boundaries in a real browser.

### A11Y-013 — Narrow results table may not be keyboard-scrollable

- **Status:** A named, keyboard-focusable region is implemented; physical arrow-key scrolling remains unverified, so no WCAG failure is confirmed.
- **Affected element:** The horizontal overflow wrapper around the Results table (`src/components/ResultsTable.tsx`).
- **Pre-fix reproduction:** At a 320px-wide Chrome app window, open Results. The table is wider than its viewport and the Status column is initially clipped. Tab through the table controls: focus reached Sort by Rank and Sort by Bib, then left the page for Chrome's Tab search control. The table node was not keyboard-focusable and exposed no UI Automation scroll pattern; no separate wrapper focus stop appeared in the Tab sequence.
- **User impact:** Keyboard-only users may not be able to reveal or read the off-screen right-hand table columns, including result statuses, if the browser does not scroll the region from the keyboard.
- **WCAG 2.1:** Potential 2.1.1 Keyboard (A) issue if horizontal scrolling cannot be operated by keyboard. The data table's two-dimensional layout can qualify for the 1.4.10 Reflow (AA) exception; no 1.4.10 failure is claimed.
- **Evidence and uncertainty:** The narrow screenshot shows horizontal overflow and clipped Status text. The wrapper now has `role="region"`, the accessible name “Heat results,” `tabIndex={0}`, and a visible focus outline. In Chrome, Tab from Results focused a UIA `Group` named Heat results with `IsKeyboardFocusable=true`; a screenshot showed its focus outline. Repeated injected ArrowRight events did not visibly scroll the table, but this input method was not reliable for arrow-key interaction. A physical keyboard check is still needed to verify the final scroll behavior.
- **Fix implemented:** The existing overflow wrapper is now a named, keyboard-focusable region with a visible focus indicator. Table semantics, sort controls, data, and mouse/touch behavior are unchanged.
- **Regression coverage:** `src/App.test.tsx` asserts the region name, focusability, table relationship, and Tab focus. Physical keyboard scrolling remains a manual verification item.

## Approval gate

Findings A11Y-001 through A11Y-008 were reviewed and approved before the original fixes. Findings A11Y-009 through A11Y-011 were approved and implemented; A11Y-012 was identified during approved contrast verification and corrected within that scope. The user approved the A11Y-013 fix plan, and its focusable-region change is implemented. Physical arrow-key scrolling remains unverified; see `specs/bugs/a11y-results-table-keyboard-scroll-verification.md`.
