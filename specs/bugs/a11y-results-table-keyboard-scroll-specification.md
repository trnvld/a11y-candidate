# Bug Specification

- **ID:** BUG-A11Y-013
- **Title:** Make the narrow Results table keyboard-scrollable
- **Status:** Implemented; physical scrolling verification pending
- **Reported on:** 2026-12-04

## Summary

At narrow viewport widths, the Results table overflows horizontally. Before the fix, the visible table node was not keyboard-focusable, and the observed Tab order moved from its two sort buttons to browser chrome. A named, keyboard-focusable region has since been added; physical arrow-key scrolling still needs confirmation.

## Impact

If the overflow region cannot be operated by keyboard, keyboard-only users may be unable to reveal right-hand columns, including result statuses, at narrow widths.

## Expected behavior

At narrow viewport widths, keyboard users can reach and horizontally scroll the Results table region to read every column. Scrolling does not activate sorting, mouse and touch scrolling continue to work, and the table retains its native table semantics.

## Actual behavior

Before the fix, in the observed 320px-wide Chrome app window, the page content was about 304px wide. The Status column was initially clipped. Tab focus reached Sort by Rank and Sort by Bib, then moved to Chrome's Tab search control. The table node was not keyboard-focusable and did not expose a UI Automation scroll pattern. The wrapper now appears as a focusable group named Heat results, and Tab reaches it. Horizontal scrolling by physical keyboard remains unverified.

## Reproduction steps

1. Open the dashboard in Chrome at a 320px-wide app window.
2. Select Results and observe the horizontal overflow and initially clipped Status column.
3. Tab through Sort by Rank and Sort by Bib; observe that focus moves to browser chrome.
4. Confirm with a physical keyboard whether the overflow region can be focused and scrolled without using a pointer.

## Environment

- Application/version: Local React/Vite dashboard at `http://127.0.0.1:5174/`
- Browser/device/runtime: Chrome on Windows, isolated app window, 320px outer window width
- Relevant configuration: Chrome remote debugging is disabled by system policy; Windows UI Automation was used for the rendered tree and focus sequence

## Evidence

- `src/components/ResultsTable.tsx` wraps the native table in a `Box` with `overflowX="auto"`; the wrapper has no `tabIndex` or accessible region name.
- The narrow screenshot shows horizontal overflow and clipped Status text.
- Real Chrome Tab focus moved from Sort by Rank to Sort by Bib, then to Chrome's Tab search control.
- The table node was not keyboard-focusable and exposed no UI Automation scroll pattern.
- Arrow-key scrolling could not be reliably exercised with the available input method.

## Affected areas

- `src/components/ResultsTable.tsx`
- `src/App.test.tsx`
- `specs/accessibility-audit.md`

## Root cause

- **Status:** Confirmed for the missing focus stop; physical scroll behavior remains unverified
- **Evidence:** Before the change, the overflow wrapper was unnamed and not focusable, and the observed Tab sequence had no scroll-region stop. After the change, Chrome UI Automation exposes a focusable group named Heat results.

## Acceptance criteria

- [x] AC-1: The horizontal table region receives keyboard focus and has a useful accessible name.
- [ ] AC-2: Keyboard users can horizontally reveal the Status column without sorting rows; physical arrow-key verification remains pending.
- [ ] AC-3: Existing table semantics, sort controls, data, mouse/touch interactions, and narrow-screen layout remain intact; semantics, sorting, and layout were checked, but mouse/touch scrolling was not manually re-tested.

## Regression scenarios

- At a narrow viewport, Tab to the table scroll region and use arrow keys to reveal the right-hand columns.
- Continue tabbing to each sort button and confirm their existing activation and sorting state.
- Verify the table remains available to screen readers with its caption, column headers, and textual statuses.
- Confirm mouse and touch horizontal scrolling still work.

## Open questions

- Does a physical keyboard scroll the overflow region in the supported Chrome/browser configuration despite the region not appearing as a Tab stop?
- What exact announcement does Narrator provide for the table and any named scroll region? Spoken output was not available to evaluate.

## Assumptions

- The table is read-only apart from its existing sort buttons; static cells should not be added as individual Tab stops.
- Event details, athlete names, available views, and result data must remain unchanged.

## Implementation status

The approved focus-region change is implemented in `src/components/ResultsTable.tsx` and covered by a regression test. The browser Tab focus stop and visible focus outline were verified. Physical arrow-key scrolling remains unverified.
