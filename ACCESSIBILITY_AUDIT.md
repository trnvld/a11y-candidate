# Accessibility audit summary

**Project:** Championship Day  
**Standard:** WCAG 2.1  
**Audit date:** 2026-12-04

The rendered dashboard and its main interactions were audited, including view switching, session filtering, alert preferences, session expansion, and competition results. The findings below describe the issues identified before fixes.

| ID | Finding | WCAG 2.1 | Outcome |
|---|---|---|---|
| A11Y-001 | Session filter was not an accessible single-choice keyboard control | 2.1.1 Keyboard (A); 4.1.2 Name, Role, Value (A) | Fixed with a native radio group |
| A11Y-002 | Result status depended on colour alone | 1.4.1 Use of Color (A) | Fixed by displaying status text |
| A11Y-003 | Results table lacked an Athlete column heading | 1.3.1 Info and Relationships (A) | Fixed |
| A11Y-004 | Bib sort button had the wrong accessible name | 2.5.3 Label in Name (A) | Fixed |
| A11Y-005 | Current sort direction was not exposed | 4.1.2 Name, Role, Value (A) | Fixed |
| A11Y-006 | Alert preferences dialog lacked accessible naming and modal focus handling | 4.1.2 Name, Role, Value (A); 2.4.3 Focus Order (A) | Fixed |
| A11Y-007 | Star toggle had no accessible name or state | 4.1.2 Name, Role, Value (A) | Fixed |
| A11Y-008 | Header action was labelled “Menu” although it copies a link | 2.4.6 Headings and Labels (AA) | Fixed |
| A11Y-009 | View tabs were not connected programmatically to their panels | 1.3.1 Info and Relationships (A) | Fixed |
| A11Y-010 | Event banner omitted meaningful text from assistive technology | 1.1.1 Non-text Content (A) | Fixed |
| A11Y-011 | Theme tokens were not activated at the document root | WCAG impact not confirmed | Configuration corrected; rendered impact was not established |
| A11Y-012 | Interactive control borders had insufficient contrast in the configured light theme | 1.4.11 Non-text Contrast (AA) | Fixed |
| A11Y-013 | Narrow Results table might not be operable by keyboard scrolling | Potential 2.1.1 Keyboard (A) | Named focusable region added; physical arrow-key scrolling is unverified, so no failure is confirmed |

## Verification and limits

All three views were inspected at a narrow viewport and at browser-confirmed 200% zoom. The rendered accessibility tree was inspected with Windows UI Automation, and automated DOM accessibility checks reported no violations in the tested views and dialog. These checks do not replace testing with a screen reader or physical keyboard.

Narrator's spoken output and physical arrow-key scrolling of the narrow Results table remain unverified. Contrast was sampled for representative colors, not comprehensively across every rendered state. **This audit does not claim complete WCAG conformance.**

## Detailed reports

- [Full audit, reproduction steps, evidence, and recommended fixes](specs/accessibility-audit.md)
- [Follow-up verification and remaining limitations](specs/bugs/a11y-dashboard-follow-up-verification.md)
- [Results table keyboard-scroll verification](specs/bugs/a11y-results-table-keyboard-scroll-verification.md)
