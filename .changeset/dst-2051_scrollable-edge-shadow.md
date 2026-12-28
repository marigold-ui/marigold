---
'@marigold/components': minor
'@marigold/system': minor
'@marigold/theme-rui': minor
'@marigold/docs': patch
---

feat(DST-2051): `<Scrollable>` shows a shadow on edges with more content

`<Scrollable>` now marks every edge that has more content behind it with a soft shadow, vertically and horizontally. The shadow is visible before anyone scrolls, disappears when that end is reached and never shows when everything fits. It is decorative: screen readers ignore it, it takes no focus and content under it stays clickable. In forced colors mode a thin line replaces it. A focused item that is scrolled into view now stops clear of the edge.

There is nothing to turn on, so every `<Scrollable>` with overflowing content looks slightly different after the update. Check visual regression baselines. Browsers without scroll-driven animations keep showing only the scrollbar.

The color comes from the new `--color-scroll-shadow` token in `@marigold/theme-rui`. A custom theme gets the shadow once it defines styles for the new `Scrollable` component, with the slots `container` and `edge`. Without them, `<Scrollable>` looks as before.
