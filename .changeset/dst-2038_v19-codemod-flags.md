---
'@marigold/cli': minor
'@marigold/docs': patch
---

feat(DST-2038): `marigold migrate v19` warns on three changes it used to miss

- `keyboardDismissable` on `Tray`, which v19 removed. Use `dismissable`, which also blocks Escape now (DST-2038).
- Props of the old internal `Popover` primitive, such as `open`, `keyboardDismissDisabled` and `matchTriggerWidth`, which the new compound `Popover` doesn't have, and a `Popover` with its own `triggerRef`, the old primitive used without a trigger (DST-2039).
- Test files (`*.test.*`, `*.spec.*`, `*.cy.*`, `__tests__`) that query the removed `drawer-modal` test id or the mobile `Sidebar` as a `complementary` landmark, which is a `dialog` now (DST-2040). These are reported even when the test doesn't import from `@marigold/`.

The run only reports these, it doesn't rewrite them. Each needs a decision, described in the migration guide.
