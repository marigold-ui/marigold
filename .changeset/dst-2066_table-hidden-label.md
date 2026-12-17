---
'@marigold/components': patch
---

fix(DST-2066): a hidden column label no longer widens the page around a scrolling `<Table>`

When a `<Table>` is too wide for its container and scrolls sideways, anything absolutely positioned inside a cell now stays inside the table's scroll area. Before, a `<VisuallyHidden>` column label in a column that isn't sticky could sit past the table's edge and make the whole page scroll sideways on narrow screens.
