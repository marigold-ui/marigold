---
'@marigold/components': patch
---

fix(DST-2050): stop the desktop sidebar from squeezing the page on small screens before hydration

On a small screen, a server-rendered app with a `Sidebar` or `Sidebar.Rail` first painted the desktop sidebar beside the page, about 350px wide, until hydration swapped in the drawer. That squeezed the page to a sliver and widened it sideways for that moment. The desktop sidebar is now hidden below the `sm` breakpoint in the server-rendered HTML, so a small screen paints the page at its own width from the first frame. Large screens are unchanged.
