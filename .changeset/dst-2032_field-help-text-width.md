---
'@marigold/components': patch
---

fix(DST-2032): wrap help text inside a fixed-width field instead of widening it

A field with a fixed `width` now stays that wide when its description or error message is longer. The text wraps under the field, so a field next to it in an `Inline` no longer shifts sideways.

This deliberately reverses part of the v17 change from DST-974, which let help text grow wider than a fixed-width field. In a row of fields that made the neighbours move whenever a description or error appeared. Labels keep the v17 behaviour and can still be wider than the field, since a wrapped label is harder to scan.
