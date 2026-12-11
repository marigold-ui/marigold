---
'@marigold/theme-rui': patch
---

fix(DST-2061): icons inside a `Tabs.Item` are sized to 16px

A tab now sizes its icons like `Button` does, so an icon next to the label no longer renders at its default 24px. Remove any `className="size-4"` you added to tab icons as a workaround.
