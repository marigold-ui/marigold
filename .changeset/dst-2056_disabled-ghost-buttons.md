---
'@marigold/theme-rui': patch
---

fix(DST-2056): stop disabled ghost buttons from showing a grey box

A ghost button has no background, but when it was disabled or pending it got the grey fill of every other disabled button. A column of disabled row menus turned into a stack of grey squares. Disabled and pending ghost buttons now stay without a background and only dim their label and icon. This covers the ghost and destructive-ghost `Button` and `LinkButton`, the `ActionMenu` and ghost `Menu` triggers, the link `Button` and `LinkButton`, the month buttons of the `Calendar`, and the unusable Previous/Next and placeholder page buttons of `Pagination`. The other variants keep their disabled fill.
