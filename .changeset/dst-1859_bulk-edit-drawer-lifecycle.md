---
'@marigold/docs': patch
---

docs(DST-1859): bulk edit covers many fields, clearing a value and the edit drawer's lifecycle

The Bulk Actions pattern now describes a field picker with a "Changes (n)" list for records with many editable fields, how to clear a value on purpose, and how the edit drawer behaves while the user works: it sits next to the action bar instead of inside it, the bar hides while it is open, staged edits survive selection changes, and an empty selection is reported on save. Closing a drawer that holds unsaved input keeps the input, and only an explicit discard asks for confirmation. The Drawer, ActionBar and Destructive Actions pages say the same. The commit button stays enabled and validates on press. The bulk-actions example and the ActionBar and Drawer demos follow these rules.
