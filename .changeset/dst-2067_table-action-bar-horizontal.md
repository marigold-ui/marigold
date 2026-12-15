---
'@marigold/components': patch
'@marigold/theme-rui': patch
---

fix(DST-2067): centre a Table's action bar in the visible width while the table scrolls sideways

The bar used to centre on the full table, so on a narrow screen it started partly out of view and moved with the columns. It now sits in the middle of what the reader can see and stays there while the columns scroll. A bar wider than that space scrolls its own actions.
