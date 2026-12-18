---
'@marigold/components': minor
'@marigold/docs': minor
'@marigold/system': minor
'@marigold/theme-rui': minor
---

feat(DSTSUP-351): show `<SelectList>` options as a grid of tiles with `layout="grid"`

Use the grid to pick one or more images, for example from a media library. The tiles wrap into as many columns as fit and stretch to fill each row. Wrap each image in `<Media>`, then add a one-line `<TextValue>` and, if needed, a `<Description>`. The tile always shows the image first, at a 4:3 ratio. Set `bleed` on `<Media>` to run the image to the tile's edges instead of keeping the padding. A check badge in the top corner at the start and a ring around the tile show what is selected, and arrow keys move between tiles in all four directions.

A disabled tile fades its image and keeps its description readable, so it can say why it can't be picked.

A grid always fills row by row, so `orientation` can't be combined with `layout="grid"`: TypeScript reports it as an error. Lists without `layout` look and behave as before. Custom themes can style the image placement through the new optional `media` slot of `SelectList`.
