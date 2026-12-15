---
'@marigold/components': patch
---

fix(DST-2020): submit on the first click after fixing a field error

A field error clears when the field loses focus. Clicking a button below the field takes the focus, so the error disappeared mid-click and the button moved out from under the pointer. The click was lost and users had to click again. The space of a cleared error now stays until the click lands, for mouse and touch, so the first click counts. Keyboard behaves as before.
