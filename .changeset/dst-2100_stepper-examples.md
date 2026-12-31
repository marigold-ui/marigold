---
'@marigold/docs': patch
---

docs(DST-2100): fix going back in the `Stepper` examples

- **Basic and links examples:** going back no longer marks the step you left as completed, so the line after it stays unfilled.
- **Multi-step form and validation errors examples:** after going back, you can click the step you had already reached. Before, its line was filled but only "Continue" led there.
