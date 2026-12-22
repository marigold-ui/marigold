---
'@marigold/theme-rui': patch
---

chore(DST-2091): build the theme without `shx`

The theme no longer needs `shx` to build. This drops an outdated `cross-spawn` with Windows injection advisories from the build tooling. The published files are unchanged, so there is nothing to do.
