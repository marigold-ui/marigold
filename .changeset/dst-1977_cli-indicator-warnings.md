---
'@marigold/cli': minor
---

feat(DST-1977): `marigold migrate v19` reports the indicator transition in custom themes

For a theme that styles `Tabs` or `Stepper`, the report now says which transition to add, so the indicator keeps gliding instead of jumping. The run doesn't rewrite the styles.
