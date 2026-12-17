---
'@marigold/system': patch
'@marigold/docs': patch
---

fix(DST-2055): keep formatted numbers and dates on one line

`NumericFormat` and `DateFormat` no longer break their value across lines, so numbers like `1.250.000` stay whole in narrow table columns. This also applies to values with spaces in them, which used to wrap at those spaces: long dates such as `dateStyle="full"`, ranges from an array `value`, and `currencyDisplay="name"`. A value wider than its column now runs past the cell edge, so give such columns enough width.
