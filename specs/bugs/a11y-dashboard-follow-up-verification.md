# Accessibility follow-up verification: Championship Day dashboard

- **Status:** Approved changes verified; the narrow-table focus stop is implemented, with physical arrow-key scrolling unverified
- **Plan:** `specs/bugs/a11y-dashboard-follow-up-fix-plan.md`
- **Audit:** `specs/accessibility-audit.md`, findings A11Y-009 through A11Y-012

## Scope and outcomes

| Finding | Implemented behavior | Verification |
|---|---|---|
| A11Y-009 | The Schedule / Results / Medals switcher now uses horizontal button tabs with roving `tabIndex`, Left/Right Arrow and Home/End navigation, and explicit tab-to-panel relationships. Inactive panels are hidden while their IDs remain available to `aria-controls`. | Regression test covers IDs/labels, selected state, focus movement, ArrowRight wrapping, Home/End, and the visible panel. Existing mouse view-switch tests still pass. |
| A11Y-010 | The alpine skiing banner has alternative text conveying its embedded event and course information. | Regression test asserts the accessible image name. No event, athlete name, or view was changed. |
| A11Y-011 | The document activates the configured light palette, and the page background uses the existing `surface.base` token. | Production HTML and CSS both returned HTTP 200; the HTML includes `class="light"` and the stylesheet includes semantic token definitions. |
| A11Y-012 | Light and dark `border.primary` values were increased to meet 3:1 contrast against the relevant configured surfaces. | Calculated token ratios pass 3:1 for light `#7f8591` against white (3.71:1), base-alt (3.43:1), and subtle (3.25:1); dark `#9ba2b0` against base (6.84:1), base-alt (5.36:1), and subtle (3.91:1). These are token calculations, not browser pixel measurements. |
| A11Y-013 | The horizontal Results scroller is a named, keyboard-focusable region with a visible focus outline. | Regression test passes. In Chrome, Tab focused a UIA Group named Heat results with `IsKeyboardFocusable=true`; the focus outline was visible. Physical arrow-key scrolling remains unverified. |

## Checks performed

- `.\node_modules\.bin\panda.cmd codegen` — passed.
- `.\node_modules\.bin\panda.cmd cssgen --outfile ./.panda/styles.css` — passed.
- `.\node_modules\.bin\vitest.cmd run` — passed; 1 test file, 15 tests.
- `.\node_modules\.bin\vitest.cmd run src/App.test.tsx` — passed after A11Y-013 implementation; 1 test file, 16 tests.
- `.\node_modules\.bin\tsc.cmd --noEmit` — passed after A11Y-013 implementation.
- `.\node_modules\.bin\panda.cmd codegen` and `.\node_modules\.bin\panda.cmd cssgen --outfile ./.panda/styles.css` — passed after adding the focus-visible style.
- `.\node_modules\.bin\vite.cmd build` — passed after A11Y-013 implementation, with the existing non-fatal Rolldown `INVALID_ANNOTATION` warning.
- `.\node_modules\.bin\tsc.cmd --noEmit` — passed.
- `.\node_modules\.bin\vite.cmd build` — passed. Rolldown emitted a non-fatal `INVALID_ANNOTATION` warning for a generated Panda comment.
- `git diff --check` — passed.
- Production preview page and linked CSS — both returned HTTP 200; the page contained the default theme class and the CSS contained the updated primary-border token.
- A temporary axe-core scan of Schedule, Results, Medals, and the alert dialog in `happy-dom` — zero reported violations after matching the document `lang` and `title` metadata from `index.html`. This DOM scan does not measure rendered color contrast.
- A 320px-wide Chrome screenshot of the default Schedule view — captured at 320x900 and visually inspected; visible controls and session cards fit without apparent horizontal clipping.
- Schedule, Results, and Medals were each captured and inspected in a 320px-wide Chrome app window (about 304px page content). Schedule and Medals fit; the Results table has horizontal overflow and its Status column is initially clipped.
- Chrome's UI Automation menu reported `Zoom: 200%`. Schedule, Results, and Medals were each captured at that zoom in a 1280px-wide window and visually inspected. No page-level horizontal clipping was apparent; vertical scrolling remained available.
- Actual Chrome Tab focus order in Results: Sort by Rank → Sort by Bib → Chrome's Tab search control. This is expected for the native table's two sortable headers; static table cells are not Tab stops.
- The narrow Results table is wider than its viewport. Its table node was not keyboard-focusable and exposed no UIA scroll pattern; no separate scroll-region focus stop appeared in the observed Tab sequence. Keyboard scrolling could not be reliably tested with the available input method, so this is recorded as candidate A11Y-013, not a confirmed WCAG failure.
- After A11Y-013 implementation, Chrome UI Automation reported the named Heat results region as a keyboard-focusable Group. Tab from the Results tab reached it, and its focus outline was visible in a narrow screenshot. Repeated injected ArrowRight events did not visibly move the horizontal scroll position; this does not establish physical keyboard behavior.
- Pixel samples from that screenshot — `#7f8591` filter border against `#ffffff` surface measured 3.71:1; selected filter fill `#5329ff` against white text measured 6.71:1. These samples do not cover every text pair, status, focus indicator, or state.
- Biome did not return within 120 seconds on both targeted and full configured checks; the checks were stopped. A direct native CLI version check also hung, so lint status remains unverified.

## Rendered accessibility-tree check

The app was served at `http://127.0.0.1:5174/` and opened in an isolated Edge InPrivate profile. Windows UI Automation exposed the rendered page tree without Chrome remote debugging or Playwright. The tree identified the banner image by its alternative text; exposed the view switcher as a tab group with Schedule, Results, and Medals tabs; exposed the session filter as a group with three named radio buttons and reported All sessions as selected; and exposed Results as a table named Heat results with sortable buttons and textual Qualified/Eliminated cell values. Results was selected through the UI Automation selection pattern to inspect the table, then Schedule was restored.

This confirms the browser's accessibility-tree roles and names for those rendered states. Narrator was launched, but its spoken output was not captured or evaluated. Real Chrome Tab focus was observed for the Results table, but arrow-key tab navigation could not be reliably verified. This is not a complete screen-reader or keyboard test.

## Remaining limitations

- Chrome is installed outside `PATH`; screenshots of all three views were captured and visually inspected at a 320px-wide app window and at browser-confirmed 200% zoom. Chrome remote debugging is disabled by system policy. The rendered accessibility tree was inspected through Windows UI Automation in Edge and Chrome.
- Actual Narrator announcements remain unverified because spoken output was not available to evaluate. Arrow-key view navigation and physical keyboard scrolling of the narrow Results table remain unconfirmed; see A11Y-013 in `specs/accessibility-audit.md`.
- The temporary axe-core DOM scan reported zero violations for Schedule, Results, Medals, and the alert dialog in `happy-dom`; this does not verify rendered contrast or browser/assistive-technology behavior.
- Contrast ratios are calculated from the active Panda token values. They are not pixel sampling or a complete contrast evaluation of every rendered state.
- The test suite uses `happy-dom`; its keyboard tests verify application handlers and DOM state, not a real browser's complete accessibility behavior.

## Verification result

The approved follow-up changes, including the A11Y-013 focus stop, are implemented and covered by passing automated interaction tests, type check, generated styles, production build, and a real Chrome Tab-focus check. The 200% zoom and narrow viewport screenshots are visually inspected. No full WCAG conformance claim is made: actual Narrator speech, real-browser arrow-key tab navigation, physical keyboard scrolling of the narrow table, and comprehensive rendered contrast remain unverified.
