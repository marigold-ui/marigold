---
'@marigold/components': patch
---

fix(DST-2032): wrap help text inside a fixed-width field instead of widening it

A field with a fixed `width` now stays that wide when its description or error message is longer. The text wraps under the field, so a field next to it in an `Inline` no longer shifts sideways.
