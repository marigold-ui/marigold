---
'@marigold/components': minor
'@marigold/docs': patch
---

feat(DST-1936): the ActionBar keeps keyboard focus clear of itself

While an `<ActionBar>` is pinned over a collection, it now scrolls the focused row or control clear of itself, so keyboard navigation never parks focus underneath the bar. This works for a `<ListView>`, a card grid or any other collection the bar sits beside, on a scrolling page and inside a `Scrollable`. If you set `scroll-padding-bottom` on a list's scroll container to keep rows clear of the bar, you can remove it.
