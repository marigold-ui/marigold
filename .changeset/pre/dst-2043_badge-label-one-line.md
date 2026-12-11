---
'@marigold/theme-rui': patch
'@marigold/docs': patch
---

fix(DST-2043): keep a Badge label on one line

A Badge with a label of more than one word no longer wraps onto a second line inside the pill when its container is narrow. The label now stays on one line, so a Badge wider than its container overflows the container instead of growing taller.
