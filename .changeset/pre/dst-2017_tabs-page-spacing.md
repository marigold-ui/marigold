---
'@marigold/theme-rui': patch
---

style(DST-2017): remove stray space below the `Tabs` panel and between wrapped `Page` heading lines

The `Tabs` panel keeps its top padding but no longer adds 16px below itself, so the gap to the next block is the one the surrounding layout sets. The `Page` title and description use a line height above 1, so their lines no longer touch when they wrap. The gap between a single-line title and its description stays 4px, as before. The header grows by 3px above the title and 3px below the description.
