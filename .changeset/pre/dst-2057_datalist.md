---
'@marigold/components': minor
'@marigold/system': minor
'@marigold/theme-rui': minor
'@marigold/docs': minor
---

feat(DST-2057): add `DataList` for label and value pairs

`DataList` shows facts about one record, such as a plan, a date or an amount, as real `<dl>`, `<dt>` and `<dd>` elements, so screen readers announce each label with its value. Write each pair as a `DataList.Item` holding a `DataList.Label` and one or more `DataList.Value`s. By default the label sits beside the value and values are pushed to the end of the row. `orientation="vertical"` puts the label above the value and lays the items out in columns, and `alignValue="left"` starts values right after the label column. The label column sizes itself to the widest label, up to a maximum, and longer labels wrap. Wrap several lists in `DataList.Group` to line up their label columns, and end a breakdown with `variant="total"` on its last item to set the total apart. `size="large"` turns values into key figures, for example a row of KPIs in a vertical list with a line between the columns. The component has no surface of its own, so put it in a `Panel` or another container. It needs this version of `@marigold/theme-rui`, so update both packages together.

`Text` gets two new variants, `positive` and `negative`, for a change that is good or bad, such as "+9.4%" next to a key figure. They color an icon inside, such as an arrow for the direction, with the existing success and destructive accent colors, and leave the text itself readable. Render them with `as="span"`, because they are made to sit inside a line of text. Add "improvement" or "decline" for screen readers with `VisuallyHidden`, because color alone doesn't say which it is.
