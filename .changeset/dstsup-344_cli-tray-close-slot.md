---
'@marigold/cli': patch
---

fix(DSTSUP-344): `marigold migrate` knows the new optional `Tray.closeButton` style

The v19 migration now lists `closeButton` among the `Tray` styles, so a custom theme gets a stub for it and the report no longer misses it. The style is optional, so themes without it keep working.
