---
'@marigold/components': minor
'@marigold/system': minor
'@marigold/theme-rui': minor
'@marigold/docs': patch
---

feat(DST-2051): `<Scrollable>` fades edges with more content

`<Scrollable>` now fades its content out towards every edge that has more behind it, vertically and horizontally. The fade is visible before anyone scrolls, disappears when that end is reached and never shows when everything fits. An edge with a sticky table header, footer or column, or with an action bar, stays solid, and so does a scrollbar that takes up space. The fade is decorative: screen readers ignore it and content under it stays clickable. A focused item that is scrolled into view now stops clear of the edge.

There is nothing to turn on, so every `<Scrollable>` with overflowing content looks slightly different after the update. Check visual regression baselines. Browsers without scroll-driven animations keep showing only the scrollbar.

The fade is the new `ui-scroll-mask` utility in `@marigold/theme-rui`. `<Scrollable>` sets `--scrollbar-width` and `--scrollbar-height` on its element so the fade can leave the scrollbars out. A custom theme gets a fade once it defines styles for the new `Scrollable` component. Without them, `<Scrollable>` looks as before.
