---
'@marigold/components': patch
'@marigold/theme-rui': patch
---

fix(DST-2067): centre a Table's action bar in the visible width while the table scrolls sideways

The bar used to centre on the full table, so on a narrow screen it started partly out of view and moved with the columns. It now sits in the middle of what the reader can see and stays there while the columns scroll. A bar wider than that space scrolls its own actions. It sits closer together while the table scrolls, so more of the actions show.

In any `<ActionBar>` too narrow for its actions, you can now scroll to all of them. The first ones used to be cut off.
