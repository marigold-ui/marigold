---
'@marigold/components': minor
'@marigold/docs': patch
---

feat(DST-2023): hide content by breakpoint with `hideBelow` and `hideAbove` on layout components

`Stack`, `Inline`, `Columns`, `Tiles`, `Inset`, `Center`, `Aside`, `Container`, `Grid` and `Scrollable` accept `hideBelow` and `hideAbove`, set to `sm`, `md`, `lg`, `xl` or `2xl`. `hideBelow="sm"` hides the component below 640px, and `hideAbove="sm"` hides it from 640px up. Both props are plain CSS, so the page is correct on the first paint, also when rendered on the server. Until now, hiding content by screen size meant `useSmallScreen`, which flashes before hydration, or a raw Tailwind class.

Hidden content stays mounted and is hidden from screen readers too. The new "Hiding by breakpoint" section in Foundations › Responsive explains when to use the props and when to use the hooks.
