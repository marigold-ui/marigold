---
'@marigold/components': minor
'@marigold/system': minor
'@marigold/theme-rui': minor
'@marigold/docs': minor
---

feat(DST-2057): add `DataList` for label and value pairs

`DataList` shows facts about one record, such as a plan, a date or an amount, as real `<dl>`, `<dt>` and `<dd>` elements, so screen readers announce each label with its value. Write each pair as a `DataList.Item` holding a `DataList.Label` and one or more `DataList.Value`s. By default the label sits beside the value and values are pushed to the end of the row. `orientation="vertical"` puts the label above the value and lays the items out in columns, and `alignValue="left"` starts values right after the label column. The label column sizes itself to the widest label, up to a maximum, and longer labels wrap. Wrap several lists in `DataList.Group` to line up their label columns, and end a breakdown with `variant="total"` on its last item to set the total apart. The component has no surface of its own, so put it in a `Panel` or another container. It needs this version of `@marigold/theme-rui`, so update both packages together.
