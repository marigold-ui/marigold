---
'@marigold/theme-rui': minor
---

feat(DST-1983): importing the theme makes its `variant` and `size` values show up as suggestions

`@marigold/theme-rui` now declares its values for the `variant` and `size` props of `@marigold/components`. They load automatically when you import the theme or `@marigold/theme-rui/appearances`. `Table`, for example, now suggests `admin` and `master` too, and `ButtonGroup`, `Link`, `List` and `Switch` suggest values where they took any string before.
