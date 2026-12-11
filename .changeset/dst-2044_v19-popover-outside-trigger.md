---
'@marigold/cli': minor
---

feat(DST-2044): `marigold migrate v19` warns on a `Popover` outside a `Popover.Trigger`

In v19 `<Popover>` only works inside a `Popover.Trigger`. The run now reports, with its line, every `<Popover>` from `@marigold/components` that has no `Popover.Trigger` around it in the same file. That is most likely the old internal primitive, which still compiles but renders differently. A `<Popover>` that ends up inside a trigger some other way, through another component or a variable, is reported too, since the run only reads JSX ancestors.
