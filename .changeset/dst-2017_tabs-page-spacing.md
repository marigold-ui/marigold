---
'@marigold/theme-rui': patch
---

style(DST-2017): remove stray space below the `Tabs` panel and between wrapped `Page` heading lines

The `Tabs` panel keeps its top padding but no longer adds 16px below itself, so the gap to the next block is the one the surrounding layout sets. The `Page` title and description use a line height above 1, so their lines no longer touch when they wrap. A single-line page header grows by about 4px.
