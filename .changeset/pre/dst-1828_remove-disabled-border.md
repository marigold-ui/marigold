---
'@marigold/theme-rui': major
'@marigold/docs': patch
---

refactor(DST-1828): remove the `disabled-border` token

`--color-disabled-border` and its utilities (`border-disabled-border`, `bg-disabled-border` and the rest) are removed. Use `control-edge-disabled` instead.

The token was an opaque charcoal-300, the same step as the `selected` fill, so an edge drawn with it disappeared on a picked row (1.00:1) and was weak on the page ground (1.38:1). Nothing in Marigold read it any more. `control-edge-disabled` holds 1.53:1 to 1.57:1 on surface, page and `selected`.
