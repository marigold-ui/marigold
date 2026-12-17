---
'@marigold/components': patch
---

fix(DST-2070): show the action bar when selected keys are passed as an array

A `Table` with an `actionBar` accepts `selectedKeys` and `defaultSelectedKeys` as any iterable, but the bar only appeared for a `Set`. With an array the rows were selected and the bar stayed hidden. It now appears with the right count for an array too, and the `actionBar` callback always gets a `Set` or `'all'`.

`useActionBar` now also accepts any iterable for `selectedKeys` and `defaultSelectedKeys`, so its prop types are wider. What it returns and what the callback receives are unchanged.
