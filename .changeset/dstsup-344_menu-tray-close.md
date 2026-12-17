---
'@marigold/components': major
'@marigold/docs': patch
---

feat(DSTSUP-344): menu trays on small screens drop the Close footer

**Breaking: menu trays lose their "Close" button.** On small screens a `<Menu>` or `<ActionMenu>` opens as a bottom sheet. Before, that sheet always showed a "Close" button below the list. Now it shows no visible close: it closes when an item is picked, on a tap outside, a swipe down or Escape. Tests that click "Close" in a menu's sheet fail and can't be fixed automatically. Close the sheet another way in the test, for example by pressing Escape. A menu that stays open after a pick, with `selectionMode="multiple"` or `shouldCloseOnSelect={false}` on the menu or on any item, keeps the "Close" button.

**Breaking: every tray gets a second hidden dismiss button.** Every bottom sheet a component opens on small screens, such as those of `<Select>`, `<ComboBox>`, `<DatePicker>` and `<Menu>`, now has a hidden dismiss button for screen readers after its content, in addition to the one before it. A test that looks up the hidden button by name across the whole page ("Dismiss", or "Schließen" in German) now finds two. Take the first match instead. A test that looks for a visible "Schließen" button should query inside the sheet's dialog, because the hidden ones sit outside it.
