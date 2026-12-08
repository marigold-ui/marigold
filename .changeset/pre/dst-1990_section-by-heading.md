---
'@marigold/cli': minor
---

feat(DST-1990): `marigold docs --section` takes the text of any heading on the page

`marigold docs Table --section "Selecting rows"` returns that heading and everything under it, code examples included: 3 KB instead of Table's whole 104 KB page. Case, inline code marks and heading anchors don't matter. When the heading is not on the page, the command exits `1` and lists the headings it has, so an agent can retry with the right one. `props`, `usage`, `examples` and `all` work as before, and the default output is unchanged.
