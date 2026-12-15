---
'@marigold/components': patch
---

fix(DST-2029): mark the preset you picked when two presets cover the same dates

On a Sunday in `en-US`, "This week" and "Next 7 days" are the same range, and picking "Next 7 days" marked "This week" as selected. The calendar keeps the preset you picked marked, and in `DatePicker` and `DateRangePicker` it stays marked after the picker closes and reopens. When the range was set another way, the first matching preset is marked as before.
