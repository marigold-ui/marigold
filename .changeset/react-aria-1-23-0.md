---
'@marigold/components': patch
'@marigold/docs': patch
---

chore(deps): update React Aria to 1.23.0.

**What changed:**

- `react-aria-components` 1.22.1 → 1.23.0, which pins `react-aria` 3.54.0 and `react-stately` 3.52.0.
- The `react-aria-components` floor moves to `^1.23.0`.
- `@react-types/shared` → `^3.37.1`, matching what RAC 1.23.0 declares.
- The individual `@react-aria/*` and `@react-stately/*` packages had no new release. Their floors stay as they are, and the lockfile resolves them to the same single `react-aria` and `react-stately` copy.

**Impact:**

- `Select` and `TagField` no longer accept `excludeFromTabOrder` in their types. React Aria 1.23 removed it because it never had an effect, and no app uses it. If your code passes it, delete the prop. Nothing changes at runtime.
- New optional props, passed through to React Aria:
  - `ListView.Item`, `SelectList.Option` and `Table.Row`: `onFocus`, `onBlur` and `onFocusChange`.
  - `Tabs`: `shouldFocusWrap`.
  - The internal `Popover`, `Modal` and `Underlay`: `restoreFocus`.
- A read-only `ComboBox` no longer commits its input value on blur.
- A `Form` inside another `Form` no longer inherits the outer form's props, such as `validationBehavior`.
