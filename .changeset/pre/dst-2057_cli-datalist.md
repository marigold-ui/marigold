---
'@marigold/cli': patch
---

fix(DST-2057): teach `marigold migrate` the `DataList` theme slots

The v18 migration manifest now lists `DataList` and its slots, so theme checks no longer report it as an unknown component.
