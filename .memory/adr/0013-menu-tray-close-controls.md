---
id: ADR-0013
status: accepted # accepted | superseded-by ADR-NNNN
date: 2026-12-15
applies_to:
  - 'packages/components/src/Menu/MenuTray.tsx'
  - 'packages/components/src/Tray/Tray.tsx'
  - 'packages/components/src/Overlay/Sheet.tsx'
---

# 0013. The menu tray shows no visible close by default, an opt-in X in the header, and a footer only for multiple selection

## Context

On small screens `<Menu>` and `<ActionMenu>` open as a `<Tray>`. Up to v18 that tray always rendered a "Close" button in its own footer. On a short menu the footer was about as tall as the list, and a product review in the Portal customer account (Team Kolibri, KOLI-386) found it looked unfinished ([DSTSUP-344](https://reservix.atlassian.net/browse/DSTSUP-344)). `<Dialog>` and `<Drawer>` already have a `closeButton` prop; the menu tray had no way to change its close control.

Research for the request: Material 3 and Apple close short sheets by tapping outside, swiping and picking an item, iOS 26 dropped Cancel from action sheets, and React Spectrum's mobile menu tray, built on the same React Aria, shows no visible close and renders hidden dismiss buttons at both ends. Nielsen Norman Group (2023) recommends a visible Close on every bottom sheet, SAP Fiori requires a Cancel on phones, and GitHub Primer makes the X mandatory on dialogs. A visible close still matters in three cases: long menus leave little backdrop to tap, icon-only triggers give the tray no visible title (DSTSUP-326), and a multiple selection menu stays open after each pick. Practitioner reports say VoiceOver's escape gesture and TalkBack's Back do not reliably close web dialogs, so screen reader users need a real control.

## Decision

- `<Menu>` and `<ActionMenu>` take `closeButton?: boolean`, default `false`, the same prop as on `<Dialog>` and `<Drawer>`. It only affects the small-screen tray.
- `closeButton` set: an X in the tray's title row, no footer.
- Otherwise, when a pick does not close the menu (`selectionMode="multiple"`, or `shouldCloseOnSelect={false}` on the menu, with React Aria's default `shouldCloseOnSelect ?? selectionMode !== 'multiple'`, or `shouldCloseOnSelect={false}` on any item): the footer "Close" button stays.
- Otherwise: no visible close. The tray closes when an item is picked, on a press outside, a swipe or Escape.
- Every `<Tray>` gets a second hidden dismiss button after the dialog whenever it can be dismissed. React Aria's modal renders only one, before the dialog, and VoiceOver on iOS moves through the tray by swiping, so screen reader users can now leave from either end. The internal `<Sheet>` renders it through `dismissButtonAfter`, which only `<Tray>` sets. `<Drawer>` and the mobile `<Sidebar>` always show a visible close and keep a single hidden one.
- The second button sits outside the dialog, like React Aria's. In German React Aria labels it "Schließen", the same as a visible close button, so inside the dialog it would make a query such as `within(dialog).getByRole('button', { name: 'Schließen' })` ambiguous.
- The X uses the same "Close" label as the footer button, so a consumer test that finds the button by that name keeps working after turning `closeButton` on.
- The docs tell teams when to turn `closeButton` on (long menus, icon-only triggers, audiences that need a visible control) and say that this departs from the Nielsen Norman Group recommendation.

## Alternatives rejected

- **Keep the footer.** It is the look the request is about, and no current system puts a lone close button below a short list.
- **A three-value prop (`footer` | `header` | `none`).** It exposes a layout choice the system should own and lets teams pick a footer where it does not help. The footer survives only where it has a job: multiple selection.
- **A footer that consumers can configure** (label, slot). Same problem, more API, and it pulls the menu tray toward a general dialog.
- **An X that appears above a number of items.** The right threshold depends on item height, descriptions and screen size, so any number would be wrong somewhere, and the tray would change shape when items are added. Teams turn `closeButton` on themselves, guided by the docs.
- **A visible close everywhere, as Nielsen Norman Group, SAP Fiori and Primer suggest.** For a short menu every item is already an exit, and the review that started this asked for less chrome, not more.

## Consequences

- Breaking for v19: menus without multiple selection lose their footer. Consumer tests that click "Close" in a menu tray fail, and a codemod can't fix them. They can close the tray another way, or set `closeButton`.
- There is no header slot for a title or custom content. That was part of the request and stays out of scope.
- The tray can't read item props, so a `Menu.Item` with `shouldCloseOnSelect={false}` reports itself to the tray through an internal context (`MenuTrayContext`), before paint. This only works for Marigold's own `Menu.Item`, which every menu uses.
- The other trays (Select, ComboBox, DatePicker and the rest) keep their footers. They get the second hidden dismiss button only.
- A query over the whole page for the hidden button by name (`screen.getByRole('button', { name: 'Dismiss' })`) now finds two in an open tray.
- No study measures whether users find tap-outside or swipe-to-close. If product research shows people get stuck, the default is the thing to revisit.
