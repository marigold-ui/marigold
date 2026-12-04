---
'@marigold/components': minor
'@marigold/theme-rui': minor
'@marigold/docs': patch
---

feat(DST-1864): let a Divider run edge to edge in surface content

A horizontal `Divider` placed between sections of `Dialog.Content`, `Drawer.Content`, `Tray.Content`, `Card.Content`, `Panel.Content` or `Panel.CollapsibleContent` now reaches the edges of the surface. This works when the divider is a direct child of the content, or of a `Stack` that is a direct child of it, also when both sit inside a full-width or `unstyled` form. Dividers nested deeper, in a `Stack` aligned left, center or right, in a form with a `maxWidth` other than `full`, or in bled content look the same as before.

Existing dividers pick up the new look without code changes. There is no prop to opt out. To keep a divider inset, wrap it in its own element, for example a `div`. If you removed a divider because it stopped short of the edges, you can put it back.
