---
'@marigold/components': patch
'@marigold/docs': patch
---

fix(DST-2026): show the Control key in the shortcut hint as the locale labels it

On Windows and Linux, the shortcut hint on `CommandPalette.Button` and in the tooltip of `Sidebar.Toggle` now names the Control key as the locale labels it, so German apps show "Strg+K" and "Strg+B" instead of "Ctrl+K" and "Ctrl+B". Apple devices keep "⌘K", and `aria-keyshortcuts` keeps the key names from the spec. Nothing to change in your app.
