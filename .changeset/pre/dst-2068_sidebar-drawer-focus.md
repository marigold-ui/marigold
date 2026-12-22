---
'@marigold/components': patch
'@marigold/docs': patch
---

fix(DST-2068): opening the mobile `<Sidebar>` drawer moves focus into it

On small screens, focus stayed on the page behind the drawer, so Escape did nothing until you pressed Tab. Focus now moves to the current item, or to the branch that holds it when the item itself is out of view. When no item is current, it moves to the close button. Content with `autoFocus` keeps focus. Clicking an empty spot in the drawer no longer stops Escape from working. This also applies to `<Sidebar.Rail>`.
