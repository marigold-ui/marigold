---
'@marigold/components': patch
---

fix(DST-2081): show the text of `ComboBox` and `Autocomplete` on small screens

On small screens, `<ComboBox>` and `<Autocomplete>` show a button that opens a tray. That button only showed the text of a selected option. Text that was typed, or set with `value` or `defaultValue`, was replaced by the placeholder. The button now shows the current text, like the input does on large screens.

Closing the tray now counts as leaving the field, as it does on large screens. A `<ComboBox>` without `allowsCustomValue` goes back to the selected option, or is cleared, when the typed text matches no option.
