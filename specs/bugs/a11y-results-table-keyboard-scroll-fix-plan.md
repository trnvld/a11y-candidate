# Accessibility fix plan: Results table keyboard scrolling

- **Status:** Approved and implemented; physical arrow-key verification pending
- **Source audit:** `specs/accessibility-audit.md`, candidate A11Y-013
- **Specification:** `specs/bugs/a11y-results-table-keyboard-scroll-specification.md`
- **Scope:** Ensure keyboard users can scroll the horizontally overflowing Results table at narrow widths, if the concern is confirmed

## 1. Proposed solution

The observed Chrome Tab order had no separate stop for the horizontal overflow region, and its table node was not keyboard-focusable. Make the existing overflow wrapper a named keyboard-focusable region and style its focus visibly. Keep the native table and existing sort buttons; do not make static table cells tabbable or change the table to a grid. Physical arrow-key scrolling still needs confirmation.

## 2. Components and responsibilities

1. **Results table — `src/components/ResultsTable.tsx`:** Add a keyboard focus stop and accessible name to the existing `overflowX="auto"` wrapper. Use the existing caption text for the region name where practical. Add a visible focus indicator consistent with the project's focus tokens.
2. **Tests — `src/App.test.tsx`:** Assert the region's accessible name and keyboard focusability while preserving the existing table, status text, sort controls, and sort behavior.
3. **Documentation — `specs/accessibility-audit.md` and this verification record:** Update A11Y-013 from candidate to confirmed/fixed only if the physical test and follow-up verification support that conclusion.

## 3. Accessibility and interaction requirements

- Keyboard users can focus the horizontal scroll region and reveal off-screen columns using standard keyboard scrolling.
- The region has a useful accessible name and a visible focus indicator.
- Focusing and scrolling the region does not activate or alter table sorting.
- The native table caption, headers, rows, textual status values, and existing sort buttons remain available.
- Existing mouse and touch scrolling, event information, athlete names, result data, and all views remain unchanged.

## 4. Testing and verification

- Add a focused regression assertion for the named, focusable scroll region and preserve existing table interaction tests.
- Run the relevant Vitest tests and TypeScript check; run the production build if component styling or generated CSS changes.
- In a real browser at a narrow width, use Tab to focus the region and use physical arrow keys to reveal the Status column; verify focus visibility and ensure sorting is unchanged.
- Recheck horizontal mouse/touch scrolling and inspect the rendered accessibility tree. Do not claim Narrator speech verification unless spoken output can be evaluated.
- Do not run Biome; the user reported it hangs.

## 5. Risks and alternatives

- An additional Tab stop may make the table easier to scroll but can add verbosity; the region should have a concise name and should not duplicate the table's column navigation.
- A named region and focus outline should be limited to the overflow wrapper, not every cell.
- If physical testing shows browser-native keyboard scrolling already works, no source change is needed; update the audit to close the candidate instead.
- No dependencies or data changes are expected.

## 6. Approval and implementation

The user approved this plan. The named focus region and regression test are implemented. The user-visible Tab focus stop was verified in Chrome; physical arrow-key scrolling remains unverified.
