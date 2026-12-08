---
'@marigold/components': minor
'@marigold/theme-rui': minor
---

feat(DST-1801): `Accordion` takes `space`, `p`, `px` and `py` for the spacing of every item

Set spacing once on the root instead of wrapping each panel's children in `Inset` or `Stack`. `space` sets the gap between the children of each `Accordion.Content`, `py` the content's vertical padding, and `px` the horizontal padding of header and content together, so the title stays aligned with the content. `p` takes an inset token and cannot be combined with `px` or `py`. An explicit `px` wins over the inset of a bled container. Without the props, Accordions render as before. The props need this version of `@marigold/theme-rui`, so update both packages together.

`AccordionProps` is now a type alias instead of an interface, as `CardProps` is, because `p` and `px`/`py` are mutually exclusive. Using it as a type, or spreading it into `<Accordion>`, works as before. Code that declares `interface MyProps extends AccordionProps` needs `type MyProps = AccordionProps & { … }` instead.
