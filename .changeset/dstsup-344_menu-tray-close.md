---
'@marigold/components': major
'@marigold/system': minor
'@marigold/theme-rui': minor
'@marigold/docs': patch
---

feat(DSTSUP-344): menu trays on small screens drop the Close footer, `closeButton` adds an X

**Breaking: menu trays lose their "Close" button.** On small screens a `<Menu>` or `<ActionMenu>` opens as a bottom sheet. Before, that sheet always showed a "Close" button below the list. Now it shows no visible close by default: it closes when an item is picked, on a tap outside, a swipe down or Escape. Tests that click "Close" in a menu's sheet fail and can't be fixed automatically. Close the sheet another way in the test, for example by pressing Escape, or set `closeButton` on the menu: its X has the same "Close" label.

**Breaking: every tray gets a second hidden dismiss button.** Every bottom sheet a component opens on small screens, such as those of `<Select>`, `<ComboBox>`, `<DatePicker>` and `<Menu>`, now has a hidden dismiss button for screen readers after its content, in addition to the one before it. A test that looks up the hidden button by name across the whole page ("Dismiss", or "Schließen" in German) now finds two. Query inside the sheet's dialog instead, or take the first match. In German the X and the hidden buttons share the name "Schließen", so query the X inside the dialog.

**New: `closeButton` on `<Menu>` and `<ActionMenu>`.** It shows a close button (an X) at the top of the sheet, for example on long menus or icon-only triggers. The Menu docs explain when to use it. A menu that stays open after a pick, with `selectionMode="multiple"` or `shouldCloseOnSelect={false}` on the menu or on any item, keeps the "Close" button below the list, unless `closeButton` moves it to the top.

**Custom themes:** a theme that styles `Tray` must add a `closeButton` style. It can be empty.
