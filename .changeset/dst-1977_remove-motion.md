---
'@marigold/components': major
'@marigold/theme-rui': major
---

refactor(DST-1977): remove the `motion` dependency

`@marigold/components` no longer installs `motion`. The `ActionBar`, the `Tabs` indicator, the caret and the `Sidebar` toggle animate as before, now with CSS and React Aria, and stay still under reduced motion. With theme-rui you have nothing to change, unless your app imports `motion` without listing it in its own `package.json`. In that case, add it there.

The outline of the current `Stepper` step no longer glides to the new step, it switches there directly. The line still fills and the colours still fade.

With a custom theme, the glide of the `Tabs` indicator now comes from the theme. Without a transition the indicator jumps to its new place.

- **`Tabs.tabIndicator`**: replace `inset-x-0` with `left-0 w-full` and add `transition-[translate,width] duration-250 ease-[cubic-bezier(0.165,0.84,0.44,1)] motion-reduce:transition-none`.

The `Tabs` indicator now renders a `<div>` instead of a `<span>`, so check custom CSS and tests that select it by tag.
