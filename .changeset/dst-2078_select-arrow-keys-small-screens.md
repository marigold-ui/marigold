---
'@marigold/components': patch
---

fix(DST-2078): keep the `Select` button and its tray in sync on small screens

On small screens, pressing an arrow key on a `<Select>` marked its button as expanded, but the tray stayed closed. The arrow keys now open the tray, like Enter and Space do. Closing the tray without picking an option now also marks the button as collapsed again and calls `onOpenChange`.
