---
'@marigold/theme-rui': minor
'@marigold/docs': patch
---

feat(DST-2051): fade content next to sticky `<Table>` columns

Content that scrolls under a sticky `<Table>` column now fades out next to it, in the color of its row, in addition to the thin line. Sticky columns themselves stay solid in a table that scrolls on its own, where the edge fade used to cover them. A focused cell that is scrolled into view stops clear of the fade.

There is nothing to turn on, so tables with sticky columns look slightly different after the update. Check visual regression baselines.
