---
'@marigold/theme-rui': patch
'@marigold/docs': patch
---

fix(DST-2061): icons inside a `Tabs.Item` are sized to 16px

An icon placed directly in a tab no longer renders at its default 24px. Like in `Button`, the theme now sets the size, so a size you set on the icon yourself is overridden. Remove any `className="size-4"` workaround. Icons inside a nested component, such as a `Badge`, keep their own size.
