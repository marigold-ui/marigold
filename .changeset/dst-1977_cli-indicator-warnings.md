---
'@marigold/cli': minor
---

feat(DST-1977): `marigold migrate v19` reports the indicator transition in custom themes

For a theme that styles `Tabs` or `Stepper`, the report now says that the indicator needs a transition, so it keeps gliding instead of jumping. For `Tabs` it names the classes to add. The run doesn't rewrite the styles.
