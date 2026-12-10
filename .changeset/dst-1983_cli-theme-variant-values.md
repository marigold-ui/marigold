---
'@marigold/cli': patch
---

fix(DST-1983): `marigold validate` reads the theme's `variant` and `size` values again

The validator now loads the variant and size values `@marigold/theme-rui` declares, so it keeps checking and suggesting them now that components take those values from the theme.
