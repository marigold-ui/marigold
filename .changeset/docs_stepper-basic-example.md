---
'@marigold/docs': patch
---

docs: stop the basic `Stepper` example from completing a step when you go back

Going back to an earlier step marked the step you left as completed and filled the line after it. The example now lists the steps the user can reach in `selectableKeys` and leaves `completedKeys` alone.
