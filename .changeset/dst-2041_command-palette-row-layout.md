---
'@marigold/theme-rui': minor
---

feat(DST-2041): lay out two-line CommandPalette rows with trailing content

A long label in a CommandPalette row now truncates at the end instead of pushing the row out of the palette. The icon and any trailing content are centred over label and description. Trailing content, any element in a row without a slot, sits at the end of the row. Rows without a description keep their height.
