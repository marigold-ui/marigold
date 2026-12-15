---
'@marigold/components': minor
---

feat(DST-1985): accept `disabled`, `readOnly` and `required` where only React Aria's names worked

`Tabs.Item`, `Menu.Item`, `ActionMenu.Item`, `Table.Row` and `ListBox.Item` (and with it `Select.Option`, `ComboBox.Option`, `Autocomplete.Option` and `TagField.Option`) now take `disabled`. `IconButton` takes `disabled` and `loading`. `Switch` takes `required`. `RadioGroup`'s existing `readOnly` now wins over `isReadOnly`.

If you pass both `readOnly` and `isReadOnly` to a `RadioGroup` with different values, `readOnly` now decides. Before, `isReadOnly` did, even when it was `undefined`.

The React Aria names `isDisabled`, `isPending`, `isRequired` and `isReadOnly` on these components keep working but are deprecated. When both are passed, the Marigold name wins.
