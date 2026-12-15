---
'@marigold/docs': patch
---

docs(DST-2046): Component Principles explains which spacing values a component's styles use

A new section under "Theming" states the rule: relation tokens such as `related` and `group` are for layout and are set through `space` on `Stack` and `Inline`, a component's own padding uses the inset tokens, and everything else uses Tailwind's plain scale. It also says the theme has no typography tokens of its own.
