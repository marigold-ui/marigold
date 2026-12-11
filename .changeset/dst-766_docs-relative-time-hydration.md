---
'@marigold/docs': patch
---

fix(DST-766): the "Last update" line no longer breaks hydration on recently edited docs pages

The line shows the date until the page has loaded and then switches to the relative time, so the prerendered page and the browser agree on the first render.
