---
'@marigold/components': minor
---

feat(DST-2041): highlight the match inside `TextValue` labels and add trailing content to CommandPalette rows

The palette now marks the part of the label that matches the query when the label is a `<TextValue>`, not only when it is plain text. Text next to a `<Badge>` inside the `<TextValue>` is marked too.

A row can show trailing content, like a date or a status, at its end: render it as an element without a slot, give it an `id` and pass that as `aria-describedby` to the item, so screen readers read it with the description.

The label's text is now rendered in a span of its own, inside the label. Tests that find a row by its text keep working.
