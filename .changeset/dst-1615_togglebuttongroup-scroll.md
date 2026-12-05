---
'@marigold/components': patch
'@marigold/theme-rui': patch
'@marigold/docs': patch
---

fix(DST-1615): scroll a `ToggleButton.Group` instead of overflowing narrow screens

When the buttons of a `ToggleButton.Group` don't fit, the group stays as wide as its container and the buttons scroll horizontally inside it, with a fade at the edge that has more buttons. Moving focus with the arrow keys scrolls the focused button into view, and a vertical mouse wheel scrolls the row. Groups that fit look the same as before.

The keyboard focus ring of a button inside a group is now drawn inside the button, as on `Tabs`, so the scrolling group can't cut it off. A standalone `ToggleButton` keeps its current focus ring. Nothing changes in the component API or the rendered markup.
