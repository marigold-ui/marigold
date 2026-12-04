---
'@marigold/docs': patch
---

docs(DST-2013): settings form with a scoped danger zone, auto-save that shows its rollback

The settings form's danger zone keeps only the action that concerns every tab, labels use sentence case and toasts name their panel. The auto-save example fails the first save of a session, so every visitor sees the setting roll back and can try again.
