---
'@marigold/components': patch
---

fix(DST-2054): stop reading the `Panel.CollapsibleHeader` description as part of the heading

Screen readers no longer read the `Panel.CollapsibleHeader` description as part of the heading. It is still announced once, as the trigger's description. Nothing changes visually.
