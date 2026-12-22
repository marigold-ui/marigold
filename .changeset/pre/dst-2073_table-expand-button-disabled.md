---
'@marigold/theme-rui': patch
---

fix(DST-2073): disabled tree rows no longer give their expand button a grey box

A `Table` row that is disabled with `disabledBehavior="all"` disables its expand button as well. That button has no background, and disabled it now keeps none: the caret only fades, like a disabled ghost `Button`.
