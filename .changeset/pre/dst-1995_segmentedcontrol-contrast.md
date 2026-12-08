---
'@marigold/theme-rui': patch
---

style(DST-1995): unselected `SegmentedControl` options meet WCAG AA contrast

Unselected options on the default track now use `text-secondary-bold`, so their labels reach at least 4.7:1 on every page background instead of 3.1–3.9:1. The ghost variant has no track and keeps `text-secondary`.
