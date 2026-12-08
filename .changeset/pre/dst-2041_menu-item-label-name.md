---
'@marigold/components': patch
---

fix(DST-2041): name menu items by their label only

A `Menu.Item` or `CommandPalette.Item` with a plain-text label and a `<Description>` read the description twice to screen readers, once in the item's name and once as its description. The plain-text label is now wrapped in `<TextValue>`, so the name is the label alone. This also works when a render function returns the label and description in a fragment.

Items with a `master` or `admin` variant whose label is a `<TextValue>` lost the hidden "Master" or "Admin" from their accessible name. It is now part of the label again. Nothing to change in your app.
