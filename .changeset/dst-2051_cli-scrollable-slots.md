---
'@marigold/cli': patch
---

fix(DST-2051): teach `marigold migrate` the `Scrollable` theme slots

The v18 migration manifest now lists `Scrollable` and its slots, so theme checks do not report it as an unknown component.
