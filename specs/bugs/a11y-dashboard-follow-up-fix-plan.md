# Accessibility follow-up fix plan: Championship Day dashboard

- **Status:** Approved and implemented
- **Source audit:** `specs/accessibility-audit.md`, findings A11Y-009 through A11Y-012
- **Scope:** Complete the view switcher semantics, provide the banner's text alternative, activate semantic color tokens, and meet non-text contrast thresholds

## 1. Implemented solution

Address the four follow-up findings. Keep the existing event details, athlete names, view labels, available views, mouse interactions, and responsive usability. No dependencies were added.

## 2. Components and responsibilities

1. **View switcher — `src/components/ViewSwitcher.tsx` and `src/App.tsx`:** Complete the existing tabs pattern with button tabs, selected-tab roving focus, Left/Right Arrow and Home/End navigation, and explicit `aria-controls` / `tabpanel` / `aria-labelledby` relationships. Keep a panel element for each view so every tab reference remains valid while rendering only the selected view's content; preserve the existing content and mouse activation.
2. **Banner alternative — `src/components/SiteHeader.tsx`:** Replace the empty alternative on the meaningful image with text conveying the SVG's embedded event and course information.
3. **Theme tokens and contrast — `index.html`, `src/styles.css`, and `panda.config.ts`:** Activate the intended default theme at the document root, replace the undefined page-background token with the configured `surface.base` token, and ensure the primary control-boundary token meets 3:1 against adjacent surfaces. Re-evaluate text contrast and focus visibility; token arithmetic alone is not sufficient evidence.

## 3. Accessibility and interaction requirements

- A selected view tab is programmatically associated with its corresponding visible panel.
- Keyboard users can move among tabs with the horizontal tab pattern's Arrow keys and Home/End, activate views with the keyboard, and retain the current mouse behavior.
- Every existing view and its content remains available; inactive panels do not expose hidden content to assistive technology.
- The banner alternative conveys the text embedded in the SVG without changing the displayed event information.
- Primary interactive-control boundaries meet the 3:1 non-text contrast threshold against their adjacent light and dark surfaces.
- The generated semantic colors are active in the default rendering, and the actual rendered text, controls, boundaries, and focus indicators are checked against WCAG 2.1 AA thresholds where applicable.

## 4. Testing and verification

- Extend `src/App.test.tsx` to test tab-to-panel relationships, selected state, arrow-key navigation, Home/End, focus movement, and mouse switching across Schedule, Results, and Medals.
- Add an assertion for the banner image's meaningful accessible name.
- Verify the configured light and dark primary-border contrast against their adjacent surfaces.
- Run the existing Vitest suite, TypeScript check, Panda generation, production build, and `git diff --check`.
- Verify that the served document activates the default theme. If a browser becomes available, inspect computed colors and focus indicators and check the page at 320px and 200% zoom. Continue to distinguish these browser checks from `happy-dom` tests; do not claim screen-reader verification unless one is actually used.

## 5. Risks and alternatives

- The prior switcher was visually vertical on narrow screens and horizontal on wide screens. The new tab list wraps horizontally at all widths to keep the keyboard orientation consistent; browser testing at narrow widths remains outstanding.
- A simpler alternative is to replace tab roles with native navigation links. This avoids tab-key expectations but is less aligned with the current in-place view replacement. The proposed full tabs pattern better communicates the existing interaction.
- Activating the configured light palette corrected previously unresolved colors. The default light palette is inferred from the configured `_light` token values; there is no user-selectable theme in the current app. Computed colors and focus visibility remain unverified in a browser.
- No browser executable or screen reader was available during this audit. DOM tests and the Vite HTTP response cannot substitute for computed-style, visual, or assistive-technology verification.

## 6. Approval and implementation outcome

The user approved this scope before application code was changed. The view switcher, banner alternative, and theme-token corrections are implemented. Verification results and remaining limitations are recorded in `specs/bugs/a11y-dashboard-follow-up-verification.md`.
