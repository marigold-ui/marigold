---
'@marigold/cli': patch
---

fix(DST-2051): teach `marigold migrate` the `Scrollable` theme entry

The v18 migration manifest now lists `Scrollable`, so theme checks do not report it as an unknown component.
