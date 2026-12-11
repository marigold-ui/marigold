---
'@marigold/cli': minor
---

feat(DST-1828): `marigold migrate v19` reports uses of the removed `disabled-border` token

Every `disabled-border` utility and `var(--color-disabled-border)` is reported with `control-edge-disabled` as its replacement. The run doesn't rewrite them.
