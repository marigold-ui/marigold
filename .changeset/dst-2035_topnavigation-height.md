---
'@marigold/theme-rui': patch
---

fix(DST-2035): TopNavigation draws its bottom line inside the bar, so the bar stays `--spacing-topbar` tall

The line was a `border-b`, which added 1px on top of full-height content. With a `SidebarRail`, whose height is the viewport minus `--spacing-topbar`, the page then scrolled by 1px and the rail sat 1px under the line. The line looks the same as before.
