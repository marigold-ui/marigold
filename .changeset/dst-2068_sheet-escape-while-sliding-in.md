---
'@marigold/components': patch
'@marigold/docs': patch
---

fix(DST-2068): Escape closes a tray, drawer or mobile sidebar while it slides in

On small screens, Escape did nothing during the short slide-in of a tray, a `<Drawer>` or the `<Sidebar>` drawer, so it had to be pressed again. It now closes them right away and focus stays on the trigger. A press outside is still ignored while they slide in.
