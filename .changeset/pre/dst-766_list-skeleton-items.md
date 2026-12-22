---
'@marigold/components': minor
'@marigold/docs': patch
---

feat(DST-766): render skeleton items in a loading SelectList and ListView

`<SelectList>` and `<ListView>` take `loading`, which marks the list as busy and announces the load to screen readers. The list doesn't announce when the data arrives, so pair it with a status message that announces the result. For the first load, add `skeletonOptionCount` to a `<SelectList>` or `skeletonItemCount` to a `<ListView>`. While the list is `loading` and has no items yet, it shows that many skeleton items instead of its empty state. Nobody can select or open a skeleton item, and "select all" is disabled until the data has arrived. Before the first load, an item shows one bar for its label. After that, skeleton items take the average height of the real items and add a description bar if most items had one. Lists without these props behave as before. If you put skeletons into `emptyState` to show a loading list, replace them with the new props.
