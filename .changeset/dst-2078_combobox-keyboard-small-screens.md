---
'@marigold/components': patch
---

fix(DST-2078): reach `ComboBox` and `Autocomplete` by keyboard on small screens

On small screens, `<ComboBox>` and `<Autocomplete>` show a button that opens a tray. Tab now reaches that button, and the arrow keys open the tray like Enter and Space do. Its accessible name is the selected value (or the placeholder) followed by the label, as in `<Select>`, and it is linked to the description and the error message.

The name no longer contains "Show suggestions". Tests that look for the button by that text on small screens need the value or the label instead.
