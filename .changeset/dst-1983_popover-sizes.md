---
'@marigold/components': patch
'@marigold/theme-rui': patch
---

fix(DST-1983): `<Popover>` suggests the `size` values of the theme you use

`size` on `<Popover>` no longer carries a fixed list of values. It is typed from the new `PopoverSizes` interface, which `@marigold/theme-rui` fills with `small`, `medium`, `large` and `fit`. Declare your own values on `PopoverSizes` to get suggestions for them. Any other string still typechecks.
