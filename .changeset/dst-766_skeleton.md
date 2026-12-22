---
'@marigold/components': minor
'@marigold/theme-rui': minor
'@marigold/system': patch
'@marigold/docs': patch
---

feat(DST-766): add a `<Skeleton>` placeholder for content that is still loading

`<Skeleton>` draws a pulsing shape where content will appear, so a page keeps its layout during the first load. Pick what it stands in for with `variant`: `text` (the default), `label`, `description`, `title`, `field`, `button`, `badge` or `tag`. Each variant takes that component's size from the theme, and `size="small"` or `size="large"` matches the button sizes. `width` (a spacing-scale value, a fraction or `"full"`) and `height` override the size, and `variant="rounded"` draws round images. Arrange several to mirror the content they stand in for, for example a card or a form. A table draws its own skeleton rows, so use `skeletonRowCount` on `<Table.Body>` instead.

A skeleton is always hidden from screen readers. Announce the load once for the whole region instead: `loading` on a `<Table>` does this already, elsewhere add one status message. All skeletons on a page pulse in step, also ones that appear later, and the pulse stops when reduced motion is requested.

If your app has its own skeleton component, you can replace it with this one. The docs page covers when to use a skeleton instead of a `<Loader>`, and the Loading States pattern now includes skeletons.
