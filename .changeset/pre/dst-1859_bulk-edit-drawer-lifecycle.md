---
'@marigold/docs': patch
---

docs(DST-1859): bulk edit covers many fields, clearing a value and the edit drawer's lifecycle

The Bulk Actions pattern now covers records with many editable fields, using a field picker and a "Changes (n)" list, and how to clear a value on purpose. It also describes how the edit drawer behaves while the user works. The drawer sits next to the action bar instead of inside it, and the bar hides while it is open. Unsaved edits survive selection changes, and an empty selection is reported on save. The submit button stays enabled and checks the input when pressed. Closing a drawer keeps unsaved input, and only an explicit discard asks for confirmation. The Drawer, ActionBar and Destructive Actions pages give the same advice.
