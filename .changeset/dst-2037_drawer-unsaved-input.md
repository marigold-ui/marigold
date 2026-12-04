---
'@marigold/docs': patch
---

docs(DST-2037): one rule for unsaved input on the Drawer page

The Drawer vs Dialog section said a drawer should never keep <kbd>Escape</kbd> from closing it, while the Unsaved changes section tells you to block it while the drawer's form is dirty. The rule now depends on where the input lives. Input kept outside the drawer survives a close, so <kbd>Escape</kbd> still closes the drawer. Input held by the drawer's own form is protected as the Unsaved changes section describes.
