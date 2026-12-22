# @marigold/docs

## 19.0.0-beta.2

### Minor Changes

- 83d3e3a: feat(DST-2057): add `DataList` for label and value pairs

  `DataList` shows facts about one record, such as a plan, a date or an amount, as real `<dl>`, `<dt>` and `<dd>` elements, so screen readers announce each label with its value. Write each pair as a `DataList.Item` holding a `DataList.Label` and one or more `DataList.Value`s. By default the label sits beside the value and values are pushed to the end of the row. `orientation="vertical"` puts the label above the value and lays the items out in columns, and `alignValue="left"` starts values right after the label column. The label column sizes itself to the widest label, up to a maximum, and longer labels wrap. Wrap several lists in `DataList.Group` to line up their label columns, and end a breakdown with `variant="total"` on its last item to set the total apart. `size="large"` turns values into key figures, for example a row of KPIs in a vertical list with a line between the columns. The component has no surface of its own, so put it in a `Panel` or another container. It needs this version of `@marigold/theme-rui`, so update both packages together.

  `Text` gets two new variants, `positive` and `negative`, for a change that is good or bad, such as "+9.4%" next to a key figure. They color an icon inside, such as an arrow for the direction, with the existing success and destructive accent colors, and leave the text itself readable. Render them with `as="span"`, because they are made to sit inside a line of text. Add "improvement" or "decline" for screen readers with `VisuallyHidden`, because color alone doesn't say which it is.

### Patch Changes

- f56bafc: refactor(DST-1828): remove the `disabled-border` token

  `--color-disabled-border` and its utilities (`border-disabled-border`, `bg-disabled-border` and the rest) are removed. Use `control-edge-disabled` instead.

  The token was an opaque charcoal-300, the same step as the `selected` fill, so an edge drawn with it disappeared on a picked row (1.00:1) and was weak on the page ground (1.38:1). Nothing in Marigold read it any more. `control-edge-disabled` holds 1.53:1 to 1.57:1 on surface, page and `selected`.

- 83d3e3a: docs(DST-1983): explain how to get suggestions for your own variants and sizes

  The `extendTheme` page now shows how to declare the values you add, so your editor suggests them, and which components accept such a declaration. The prop tables list the theme's values for `variant` and `size`.

- f56bafc: docs(DST-2022): the v19 migration guide is a docs page

  The guide for upgrading an app or a custom theme from Marigold 18 to 19 is now a page under Getting started, so `marigold docs migration-v19` returns it and `marigold search` finds it. It covers every breaking change on v19 for app developers and custom theme authors, says which ones `marigold migrate v19` handles, and ends with a verification checklist.

- f56bafc: feat(DST-2038): `marigold migrate v19` warns on three changes it used to miss

  - `keyboardDismissable` on `Tray`, which v19 removed. Use `dismissable`, which also blocks Escape now (DST-2038).
  - Props of the old internal `Popover` primitive, such as `open`, `keyboardDismissDisabled` and `matchTriggerWidth`, which the new compound `Popover` doesn't have, and a `Popover` with its own `triggerRef`, the old primitive used without a trigger (DST-2039).
  - Test files (`*.test.*`, `*.spec.*`, `*.cy.*`, `__tests__`) that query the removed `drawer-modal` test id or the mobile `Sidebar` as a `complementary` landmark, which is a `dialog` now (DST-2040). These are reported even when the test doesn't import from `@marigold/`.

  The run only reports these, it doesn't rewrite them. Each needs a decision, described in the migration guide.

- 83d3e3a: fix(DST-2068): Escape closes a tray, drawer or mobile sidebar while it slides in

  On small screens, Escape did nothing during the short slide-in of a tray, a `<Drawer>` or the `<Sidebar>` drawer, so it had to be pressed again. It now closes them right away and focus stays on the trigger. A press outside is still ignored while they slide in.

- 83d3e3a: fix(DST-2068): opening the mobile `<Sidebar>` drawer moves focus into it

  On small screens, focus stayed on the page behind the drawer, so Escape did nothing until you pressed Tab. Focus now moves to the current item, or to the branch that holds it when the item itself is out of view. When no item is current, it moves to the close button. Content with `autoFocus` keeps focus. Clicking an empty spot in the drawer no longer stops Escape from working. This also applies to `<Sidebar.Rail>`.

- 83d3e3a: fix(DST-766): the "Last update" line no longer breaks hydration on recently edited docs pages

  The line shows the date until the page has loaded and then switches to the relative time, so the prerendered page and the browser agree on the first render.

- 83d3e3a: feat(DST-766): render skeleton items in a loading SelectList and ListView

  `<SelectList>` and `<ListView>` take `loading`, which marks the list as busy and announces the load to screen readers. The list doesn't announce when the data arrives, so pair it with a status message that announces the result. For the first load, add `skeletonOptionCount` to a `<SelectList>` or `skeletonItemCount` to a `<ListView>`. While the list is `loading` and has no items yet, it shows that many skeleton items instead of its empty state. Nobody can select or open a skeleton item, and "select all" is disabled until the data has arrived. Before the first load, an item shows one bar for its label. After that, skeleton items take the average height of the real items and add a description bar if most items had one. Lists without these props behave as before. If you put skeletons into `emptyState` to show a loading list, replace them with the new props.

- 83d3e3a: feat(DST-766): add a `<Skeleton>` placeholder for content that is still loading

  `<Skeleton>` draws a pulsing shape where content will appear, so a page keeps its layout during the first load. Pick what it stands in for with `variant`: `text` (the default), `label`, `description`, `title`, `field`, `button`, `badge` or `tag`. Each variant takes that component's size from the theme, and `size="small"` or `size="large"` matches the button sizes. `width` (a spacing-scale value, a fraction or `"full"`) and `height` override the size, and `variant="rounded"` draws round images. Arrange several to mirror the content they stand in for, for example a card or a form. A table draws its own skeleton rows, so use `skeletonRowCount` on `<Table.Body>` instead.

  A skeleton is always hidden from screen readers. Announce the load once for the whole region instead: `loading` on a `<Table>` does this already, elsewhere add one status message. All skeletons on a page pulse in step, also ones that appear later, and the pulse stops when reduced motion is requested.

  If your app has its own skeleton component, you can replace it with this one. The docs page covers when to use a skeleton instead of a `<Loader>`, and the Loading States pattern now includes skeletons.

- 83d3e3a: feat(DST-766): render skeleton rows in a loading Table

  `<Table.Body>` takes `skeletonRowCount`. While the table is `loading` and the body has no rows yet, it shows that many skeleton rows instead of its empty state, with a skeleton per column. Nobody can select a skeleton row, and "select all" is disabled until the data has arrived. Each skeleton fills its cell. Before the first load, every cell shows one bar. After that, skeleton rows take the average height of the table's real rows, so the table keeps its height, and each cell shows as many bars as its column had lines. A column of one line keeps the size of its content, so a badge becomes a short pill, an amount a short bar and an icon button a small square. Tables without `skeletonRowCount` behave as before. If you built skeleton rows by hand, replace them with `skeletonRowCount` and drop the `disabledKeys` and selection guard that came with them.

  A loading table announces only that it is loading, not when the rows arrive. The Table and Skeleton docs now say to pair `loading` with a status message that announces the result, such as "42 events".

- b100133: feat(DSTSUP-344): menu trays on small screens drop the Close footer

  **Breaking: menu trays lose their "Close" button.** On small screens a `<Menu>` or `<ActionMenu>` opens as a bottom sheet. Before, that sheet always showed a "Close" button below the list. Now it shows no visible close: it closes when an item is picked, on a tap outside, a swipe down or Escape. Tests that click "Close" in a menu's sheet fail and can't be fixed automatically. Close the sheet another way in the test, for example by pressing Escape. A menu that stays open after a pick, with `selectionMode="multiple"` or `shouldCloseOnSelect={false}` on the menu or on any item, keeps the "Close" button.

  **Breaking: every tray gets a second hidden dismiss button.** Every bottom sheet a component opens on small screens, such as those of `<Select>`, `<ComboBox>`, `<DatePicker>` and `<Menu>`, now has a hidden dismiss button for screen readers after its content, in addition to the one before it. A test that looks up the hidden button by name across the whole page ("Dismiss", or "Schließen" in German) now finds two. Take the first match instead. A test that looks for a visible "Schließen" button should query inside the sheet's dialog, because the hidden ones sit outside it.

- Updated dependencies [f56bafc]
- Updated dependencies [83d3e3a]
- Updated dependencies [83d3e3a]
- Updated dependencies [83d3e3a]
- Updated dependencies [83d3e3a]
- Updated dependencies [83d3e3a]
- Updated dependencies [83d3e3a]
- Updated dependencies [83d3e3a]
- Updated dependencies [83d3e3a]
- Updated dependencies [83d3e3a]
- Updated dependencies [83d3e3a]
- Updated dependencies [b100133]
  - @marigold/theme-rui@7.0.0-beta.2
  - @marigold/components@19.0.0-beta.2
  - @marigold/system@19.0.0-beta.2
  - @marigold/icons@2.0.7-beta.2

## 19.0.0-beta.1

### Patch Changes

- 2aef241: fix(DST-1615): scroll a `ToggleButton.Group` instead of overflowing narrow screens

  When the buttons of a `ToggleButton.Group` don't fit, the group stays as wide as its container and the buttons scroll horizontally inside it, with a fade at the edge that has more buttons. Moving focus with the arrow keys scrolls the focused button into view, and a vertical mouse wheel scrolls the row. Groups that fit look the same as before.

  The keyboard focus ring of a button inside a group now lines up with the group's border, so the scrolling group can't cut it off. A standalone `ToggleButton` keeps its current focus ring. Nothing changes in the component API or the rendered markup.

- 187e222: docs(DST-1859): bulk edit covers many fields, clearing a value and the edit drawer's lifecycle

  The Bulk Actions pattern now covers records with many editable fields, using a field picker and a "Changes (n)" list, and how to clear a value on purpose. It also describes how the edit drawer behaves while the user works. The drawer sits next to the action bar instead of inside it, and the bar hides while it is open. Unsaved edits survive selection changes, and an empty selection is reported on save. The submit button stays enabled and checks the input when pressed. Closing a drawer keeps unsaved input, and only an explicit discard asks for confirmation. The Drawer, ActionBar and Destructive Actions pages give the same advice.

- 4fa2823: feat(DST-1864): let a Divider run edge to edge in surface content

  A horizontal `Divider` placed between sections of `Dialog.Content`, `Drawer.Content`, `Tray.Content`, `Card.Content`, `Panel.Content` or `Panel.CollapsibleContent` now reaches the edges of the surface. This works when the divider is a direct child of the content, or of a `Stack` that is a direct child of it, also when both sit inside a full-width or `unstyled` form. Dividers nested deeper, in a `Stack` aligned left, center or right, in a form with a `maxWidth` other than `full`, or in bled content look the same as before.

  Existing dividers pick up the new look without code changes. There is no prop to opt out. To keep a divider inset, wrap it in its own element, for example a `div`. If you removed a divider because it stopped short of the edges, you can put it back.

- e1c21d5: feat(DST-1866): open the Drawer as a swipeable bottom sheet on small screens

  On small screens the `Drawer` now rises from the bottom as a sheet, built on the same internal `Sheet` as the tray. It fills almost the full height, leaves a strip of the dimmed page showing above it and has a handle at its top edge. The desktop Drawer looks and behaves as before.

  What changes for users on small screens:

  - A swipe down closes the drawer. When the content scrolls, the first swipe scrolls it back to the top and the next one closes it.
  - Escape and a press on the dimmed page close it too. Before, only Escape and the close button did.
  - `keyboardDismissable={false}` now works on small screens and turns off the swipe, Escape and the press outside together. Before, it was ignored there.
  - The close button always shows, whatever `closeButton` is set to, so there is always a one-tap way out. It has a full touch target there.

  Check two kinds of drawers. A drawer with its own close control in its content now shows two on small screens, so remove one or hide yours there. A drawer with a form now closes on a swipe or a press outside, so set `keyboardDismissable={false}` while the form has unsaved changes.

  The docs describe how to protect unsaved changes: set `keyboardDismissable={false}` while a form is dirty and confirm with `useConfirmation` on the close button and "Cancel".

  **Changed DOM.** On small screens the drawer is a single `dialog` named by its title, as before, but the element carrying `role="dialog"` is now the sheet, and the drawer's parts sit in a plain element inside it. Tests that look the drawer up by role and name keep working. Tests or styles that rely on its old full-screen wrapper need updating. On every screen size the drawer's overlay no longer carries `data-testid="drawer-modal"`, so look the drawer up by role and name instead.

  Update `@marigold/theme-rui` together with `@marigold/components`.

  ### Custom theme migration

  On small screens `Sheet` draws the drawer's surface and its drag handle. The handle of every bottom sheet is now one `Sheet.dragHandle` slot, so the Tray's moves there too.

  1. Keep the surface styles of `Drawer.container` (background, ring, rounding, shadow, `h-full` and the `size` widths) behind `sm:`, or the sheet shows a second frame inside it.
  2. Move a customized `Tray.dragHandle` to `Sheet.dragHandle` and remove it from `Tray`. The handle no longer sits in the tray's grid, so give `Tray.container` three rows (title, content, actions), for example `grid-rows-[auto_1fr_auto]`.
  3. Below `sm` the close button is a full touch target. theme-rui uses `max-sm:top-1.5 max-sm:right-1 max-sm:size-touch-target`.

  `marigold migrate v19` adds a `Sheet` theme component with theme-rui's handle when your theme has none, and warns about the surface styles and the moved handle. Steps 1 to 3 depend on your customizations, so make them by hand.

- fb444fc: feat(DST-1936): the ActionBar keeps keyboard focus clear of itself

  While an `<ActionBar>` is pinned over a collection, it now scrolls the focused row or control clear of itself, so keyboard navigation never parks focus underneath the bar. This works for a `<ListView>`, a card grid or any other collection the bar sits beside, on a scrolling page and inside a `Scrollable`. If you set `scroll-padding-bottom` on a list's scroll container to keep rows clear of the bar, you can remove it.

- 8d6ee8a: docs(DST-1990): comment out docs-only imports in the Markdown pages for agents

  Code examples in the `.md` pages imported sample data and helpers from the docs site (`@/lib/data/venues`, `@/ui/Rectangle`), which do not resolve in an app. They are now commented out as `// docs only: …`, so the names stay readable.

- adaed2c: feat(DST-1994): import date values and helpers from `@marigold/components`

  To give a value to `DatePicker`, `DateField`, `DateRangePicker`, `Calendar`, `RangeCalendar` or `TimeField`, you no longer need to install `@internationalized/date` yourself. `@marigold/components` now exports:

  - the date classes `CalendarDate`, `CalendarDateTime`, `ZonedDateTime` and `Time`
  - the helpers `parseDate`, `parseDateTime`, `parseZonedDateTime`, `parseTime`, `parseAbsoluteToLocal`, `today`, `now`, `getLocalTimeZone`, `fromDate`, `toCalendarDate`, `toCalendarDateTime`, `toTime`, `isSameDay`, `isWeekend`, `minDate` and `maxDate`
  - the types `DateValue`, `TimeValue` and `DateDuration`
  - `useLocale`, which reads the locale `I18nProvider` sets, for locale-aware helpers such as `isWeekend(date, locale)`

  ```tsx
  import { DatePicker, type DateValue, parseDate } from '@marigold/components';
  ```

  The docs no longer call `@internationalized/date` a peer dependency: it has always been a regular dependency of `@marigold/components`.

  ### Migration

  Nothing breaks: imports from `@internationalized/date` keep working, since the values are the same. To drop the extra dependency, import the names above from `@marigold/components` instead and remove `@internationalized/date` from your `package.json` once nothing imports it any more.

  ```tsx
  // Before
  import { DatePicker } from '@marigold/components';
  import { parseDate, type DateValue } from '@internationalized/date';

  // After
  import { DatePicker, parseDate, type DateValue } from '@marigold/components';
  ```

  `marigold migrate v19` makes this change for you with the `date-imports` step. It moves the names Marigold re-exports, keeps aliases and `type` imports, and leaves everything else, such as `DateFormatter` or a namespace import, on `@internationalized/date`. It does not remove the dependency from `package.json`.

- b800aec: docs(DST-2013): bulk actions example as an organiser's events list

  The bulk actions example reads like the product. Status is a scope switch, the table shows tickets sold against the venue's capacity, the row menu offers only what the status allows, and the empty and error states use `EmptyState` and `ErrorState`.

- 1e1a169: docs(DST-2013): shorter event form with a venue picker, draft action and error summary

  The event form example reads like the product and is about a third shorter. Help text stays only where it adds to the label, the venue is a combo box over the mocked venues, start and end get a time each, and the collapsibles say what is inside. "Save as draft" saves without validation, and a failed submit shows a summary of how many fields need attention.

- 6918a75: docs(DST-2013): describe the venue export in the filter example's query string comment
- d8738b1: docs(DST-2013): filter example as the organiser's venue list

  The filter example reads like the product. The table fits its container with fixed and minimum column widths, export is a view action on the whole filtered result instead of a bulk action, and the applied filter tags use operator wording such as "Capacity at least 300".

- 49e32c7: docs(DST-2013): pick example as a quarterly venue report

  The pick example becomes a quarterly venue report with its own table and totals row. The picker fits the dialog without sideways scrolling, shows how many venues the filters leave, and says "Add 4 venues" or "Update venues" instead of "Save".

- 1148ef3: docs(DST-2013): settings form with a scoped danger zone, auto-save that shows its rollback

  The settings form's danger zone keeps only the action that concerns every tab, labels use sentence case and toasts name their panel. The auto-save example fails the first save of a session, so every visitor sees the setting roll back and can try again.

- 9a89939: docs(DST-2014): trim the Component inventory example to a summary of components

  The Inventory example now shows only sections that put many components side by side: the dense three-column panel, settings tabs, a user table and contact tiles. It helps you get a feel for an app built with Marigold and spot a component that does not fit with the others. The blog, newsletter, mission, contact form and FAQ sections are gone. The panel now also shows `TagField`, `TimeField`, `IconButton`, `Aspect` and a toast, and the section headings start at level 2.

- 99d4a5c: feat(DST-2023): hide content by breakpoint with `hideBelow` and `hideAbove` on layout components

  `Stack`, `Inline`, `Columns`, `Tiles`, `Inset`, `Center`, `Aside`, `Container`, `Grid` and `Scrollable` accept `hideBelow` and `hideAbove`, set to `sm`, `md`, `lg`, `xl` or `2xl`. `hideBelow="sm"` hides the component below 640px, and `hideAbove="sm"` hides it from 640px up. Both props are plain CSS, so the page is correct on the first paint, also when rendered on the server. Until now, hiding content by screen size meant `useSmallScreen`, which flashes before hydration, or a raw Tailwind class.

  Hidden content stays mounted and is hidden from screen readers too. The new "Hiding by breakpoint" section in Foundations › Responsive explains when to use the props and when to use the hooks.

- 3950e5f: fix(DST-2024): `TopNavigation.Middle` no longer overlaps the start content on narrow bars

  `TopNavigation.Middle` keeps at least the width of its content. Before, it could shrink to zero and its content, such as a link, was painted over the breadcrumbs in `TopNavigation.Start`. The start content now gets narrower instead, and long breadcrumbs are cut off with an ellipsis.

- a34b275: fix(DST-2025): show the more row of a CommandPalette group without rows

  A `CommandPalette.Group` with `more` and a `prefix` now renders its title and the more row even when it has no rows, for example a group whose rows come from a server search that only runs once people narrow to it. Before, the group rendered nothing until it had rows, so its more row never showed.

  A group whose rows come from your own search now also shows its more row while those rows load and when the search finds nothing, in place of the loading message and the empty state. If the row would mislead there, set `more` only when there are more records to find.

- f51d115: fix(DST-2026): show the Control key in the shortcut hint as the locale labels it

  On Windows and Linux, the shortcut hint on `CommandPalette.Button` and in the tooltip of `Sidebar.Toggle` now names the Control key as the locale labels it, so German apps show "Strg+K" and "Strg+B" instead of "Ctrl+K" and "Ctrl+B". Apple devices keep "⌘K", and `aria-keyshortcuts` keeps the key names from the spec. Nothing to change in your app.

- 4edba2d: docs(DST-2037): one rule for unsaved input on the Drawer page

  The Drawer vs Dialog section said a drawer should never keep <kbd>Escape</kbd> from closing it, while the Unsaved changes section tells you to block it while the drawer's form is dirty. The rule now depends on where the input lives. Input kept outside the drawer survives a close, so <kbd>Escape</kbd> still closes the drawer. Input held by the drawer's own form is protected as the Unsaved changes section describes.

- Updated dependencies [2aef241]
- Updated dependencies [3f1fdd1]
- Updated dependencies [4fa2823]
- Updated dependencies [e1c21d5]
- Updated dependencies [fb444fc]
- Updated dependencies [3c3b37e]
- Updated dependencies [adaed2c]
- Updated dependencies [027dae8]
- Updated dependencies [52a8d98]
- Updated dependencies [99d4a5c]
- Updated dependencies [3950e5f]
- Updated dependencies [a34b275]
- Updated dependencies [f51d115]
- Updated dependencies [45f5af0]
- Updated dependencies [8648034]
- Updated dependencies [297b4ac]
- Updated dependencies [ca67814]
- Updated dependencies [0ebd73f]
- Updated dependencies [080a4d4]
- Updated dependencies [080a4d4]
- Updated dependencies [080a4d4]
  - @marigold/components@19.0.0-beta.1
  - @marigold/theme-rui@7.0.0-beta.1
  - @marigold/system@19.0.0-beta.1
  - @marigold/icons@2.0.7-beta.1

## 19.0.0-beta.0

### Patch Changes

- d94a9a3: refactor(DST-1393): remove `<SVG>` from `@marigold/system`

  `<SVG>` dates from before the move to `@marigold/icons`, where it was the base for icons. Icons now come from `@marigold/icons`, and for any other inline graphic a native `<svg>` with Tailwind classes does the same job without the extra component.

  **Before:** `<SVG>` and `SVGProps` are exported from `@marigold/system` and documented under Components > Content > SVG.

  **After:** both are gone. The SVG docs page redirects to the Iconography page, which explains how to replace it.

  ### Migration

  An app that still imports `<SVG>` fails to build after the upgrade. Use the matching icon from `@marigold/icons`, or a native `<svg>`. `<SVG>` always added `flex-none fill-current` and rendered at 24px unless you passed `size`, so carry those over:

  - `size={32}` becomes `className="size-8"`. Without `size`, add `size-6`.
  - `color="info-accent"` becomes `className="text-info-accent"`.
  - Add `flex-none`, so the graphic does not shrink in a flex row, and `fill-current` where you relied on the default fill.

  ```tsx
  // Before
  <SVG size={32} color="info-accent" viewBox="0 0 24 24">
    <path d="…" />
  </SVG>

  // After
  <svg className="text-info-accent size-8 flex-none fill-current" viewBox="0 0 24 24">
    <path d="…" />
  </svg>
  ```

  `marigold migrate v19` makes this change for you. It turns `size` into `width` and `height`, so a size class you already set still wins, and `color` into a `text-*` class. It reports what it cannot rewrite safely: spread props that may carry `size` or `color`, a `color` or `className` that is not a string literal, `SVGProps`, re-exports such as `export * from '@marigold/system'`, and `SVG` used as a value.

  `ProgressCircle` and the sort icons in `Table` no longer use `<SVG>` internally.

- 3244580: fix(DST-1610): keep `Columns` in their ratio and inside their container at every width

  A column with content wider than its share used to take that width anyway. This broke the ratio, so two `Columns` stacked as a table stopped lining up, single columns dropped onto the next line, and a column wider than the row overflowed its container. Columns now keep the ratio from `columns` at every width, and wide content stays inside its column. A `fit` column still sizes to its content, capped at the row width.

  Check your `Columns` on small screens. Three things render differently:

  - Ratio columns no longer wrap by themselves when their content does not fit. They stay in one row. Set `collapseAt` to stack them below a width of your choice. A `fit` column without room left in the row still moves onto its own line.
  - A field with a `width` now shrinks to its column. If the column's share is smaller, the value can be cut off. Give that column a larger ratio, use `fit` for it, or set `collapseAt`.
  - Content that cannot shrink, such as an image or a plain `<table>`, now spills into the next column instead of widening the row. Give it a horizontal scroll area.

- 70de810: feat(DST-1775): `value` means the selected key on ComboBox and Autocomplete

  `<ComboBox>` and `<Autocomplete>` now use `value`, `defaultValue` and `onChange` for the selected option, the same as `<Select>` and react-aria. The input text moves to `inputValue`, `defaultInputValue` and `onInputChange`. Use the new `value` props in place of `selectedKey`, `defaultSelectedKey` and `onSelectionChange`, which react-aria has deprecated.

  ```diff
    <ComboBox
  -   value={filterText}
  -   onChange={setFilterText}
  -   selectedKey={animal}
  -   onSelectionChange={setAnimal}
  +   inputValue={filterText}
  +   onInputChange={setFilterText}
  +   value={animal}
  +   onChange={setAnimal}
      label="Animal"
    >
  ```

  A string `value` still compiles after the upgrade, because a key can be a string, but it is then looked up as an option `id` and the input stays empty. After upgrading, run `marigold migrate v19 <path> --dry-run`, read the report, then run `marigold migrate v19 <path>` to apply it before writing new code. It renames both prop sets on every ComboBox and Autocomplete and skips elements that already use the `inputValue` props. The CLI then records the migration in your `package.json`, so it never offers to rename the same props twice.

  The codemod only sees props written on the element. Spread props get a warning: a react-hook-form `{...field}` spread hides the change from the typechecker too, so pass the handler explicitly as `onInputChange={field.onChange}` for text or `onChange={field.onChange}` for a selection. Your own wrapper components that pass `value` through are not flagged at all, so check those by hand.

  On `<Autocomplete>`, a consumer `onChange` no longer disables `onSubmit`. Both now run when an option is picked.

- bfbfe77: refactor(DST-1865): build the mobile tray on React Aria's `Sheet`

  The bottom sheet behind Select, ComboBox, Autocomplete, TagField, DatePicker, DateRangePicker, Menu, ActionMenu and the Calendar presets on small screens now runs on React Aria's `Sheet` through a new internal `Sheet` primitive, instead of its own `motion` drag handling. The components and their props are unchanged.

  What changes for users of those components on small screens:

  - A downward swipe anywhere on the tray closes it, not only on the drag handle. When the content can scroll, it scrolls first.
  - The backdrop fades with the swipe.
  - Focus returns to the trigger on close, also without reduced motion.
  - Escape and a press outside are ignored while the tray slides in, so a double tap on the trigger opens it instead of closing it again.
  - Opening the mobile ComboBox, Autocomplete or TagField no longer scrolls the page behind the tray.
  - The tray moves above the on-screen keyboard instead of staying behind it, so the results and actions stay in view while typing.
  - The search field in a tray uses 16px text, so iOS Safari no longer zooms in when it gets focus.

  The [Responsive](/foundations/responsive#overlays-on-small-screens) foundations page describes how the tray behaves.

  Update `@marigold/theme-rui` together with `@marigold/components`. An older theme without `Sheet` styles makes the tray throw on small screens.

  ### Custom theme migration

  This release adds a new required theme component, `Sheet`, and removes the `overlay` slot from the `Tray` theme component. **Custom themes must be updated, or every tray-based component throws on small screens.**

  Without a `Sheet` entry, the page throws as soon as a Select, ComboBox, Autocomplete, TagField, DatePicker, DateRangePicker, Menu or ActionMenu renders on a small screen, even before it opens:

  ```
  Error: Component "Sheet" is missing styles in the current theme.
  ```

  1. Add a `Sheet` theme component. `backdrop` dims the page behind the tray, `container` is the tray surface and `content` is the dialog inside it:

     ```ts
     import { cva } from '@marigold/system';

     export const Sheet = {
       backdrop: cva({
         base: "data-[stack-index='0']:bg-overlay-backdrop",
       }),
       container: cva({
         base: [
           'w-full border-0 inset-shadow-black inset-shadow-sm/20',
           'rounded-b-none ui-surface shadow-elevation-overlay outline-hidden',
         ],
       }),
       content: cva({ base: 'outline-hidden' }),
     };
     ```

  2. Remove `overlay` from your `Tray` theme component. Its backdrop styles belong in `Sheet.backdrop`. Positioning such as `fixed inset-0` is no longer needed.
  3. Move the surface styles (background, border, shadow, rounding) from `Tray.container` to `Sheet.container`. `Tray.container` only lays out the grid inside the tray now, for example `grid grid-rows-[auto_auto_1fr_auto]`.
  4. Replace `group-[[role=dialog]]/tray:` with `group-data-tray/tray:` wherever your theme styles something inside a tray, as the ListBox and Calendar styles do. The tray's group moved off the dialog element, so the old selector silently matches nothing and the list or calendar in a tray gets its ring and padding back.
  5. Keep theme-rui's `@keyframes fade-in` and its `--animate-fade-in` variable, which a theme copied from theme-rui already has. The backdrop fades with the swipe through these keyframes. Without them the page still dims, but the dim does not follow the tray.

  `marigold migrate v19` does steps 1 and 4 for you: it adds the `Sheet` theme component with these styles when your theme has a `Tray`, rewrites the tray selector in theme files that import from `@marigold/`, and warns that `Tray.overlay` and the surface styles have moved, since steps 2 and 3 depend on your customizations. A selector in a plain CSS file needs step 4 by hand.

  The tray sets `--sheet-chrome` on its dialog, the height its handle, title and actions take up. Theme styles that give tray content a fixed height can use `calc(var(--sheet-available) - var(--sheet-chrome))` instead of a hard-coded offset.

- 6d5702b: refactor(DST-1867): render the mobile Sidebar drawer through the internal `Sheet`

  On small screens the `Sidebar` (single column and `Sidebar.Rail`) now opens as a full-width sheet from the start edge, built on the same internal `Sheet` as the tray. Props and the desktop sidebar are unchanged.

  What changes for users on small screens:

  - A swipe toward the start edge closes the drawer. Swiping up and down still scrolls the navigation, and drilling into a section slides inside the drawer without moving it.
  - The slide in and out follows the swipe and mirrors in right-to-left languages, where the drawer comes from the right.
  - Escape, the close button, tapping a link and <kbd>Cmd+B</kbd> / <kbd>Ctrl+B</kbd> close it as before, and focus returns to the toggle.

  **Changed accessibility contract.** The open drawer is now a `dialog` named "Sidebar" ("Seitenleiste" in German). The `aside` inside it no longer carries that name, so it is no longer announced as a named complementary landmark. Tests that look the mobile drawer up by its landmark, for example `getByRole('complementary', { name: 'Sidebar' })`, need `getByRole('dialog', { name: 'Sidebar' })` instead. The desktop sidebar keeps its named `aside`.

  Update `@marigold/theme-rui` together with `@marigold/components`.

  ### Custom theme migration

  The `Sidebar` theme component loses its `overlay` and `modal` slots, and theme-rui no longer defines `animate-slide-in-left` / `animate-slide-out-left`.

  1. Remove `overlay` and `modal` from your `Sidebar` theme component. The backdrop, surface, shadow and slide now come from `Sheet`. Keep styling the drawer's contents through `Sidebar.root`.
  2. Remove any `animate-slide-in-left` / `animate-slide-out-left` classes and the `--animate-slide-in-left`, `--animate-slide-out-left` and `@keyframes slide-in-left` definitions from your theme, unless your own app uses them.
  3. If your `Sheet.container` styles only bottom sheets, scope them to `data-[position=bottom]:` and give the drawer its own look with `data-[position=left]:` / `data-[position=right]:`. theme-rui squares the drawer's corners and keeps the lit top rim on bottom sheets only:

     ```ts
     container: cva({
       base: [
         'w-full border-0 ui-surface shadow-elevation-overlay outline-hidden',
         'data-[position=bottom]:rounded-b-none',
         'data-[position=bottom]:inset-shadow-black data-[position=bottom]:inset-shadow-sm/20',
         'data-[position=left]:rounded-none data-[position=right]:rounded-none',
       ],
     }),
     ```

  `marigold migrate v19` adds a `Sheet` theme component with these styles when your theme has a `Tray` or a `Sidebar`, and warns that `Sidebar.overlay` and `Sidebar.modal` have moved. Steps 1 to 3 depend on your customizations, so make them by hand.

- ae4185b: feat(DST-1969): `marigold migrate` records applied migrations

  After an applied run, `marigold migrate` records the last migration in the `package.json` that declares `@marigold/components`, or `@marigold/system` for a standalone theme package:

  ```json
  "marigold": { "migrated": "v19" }
  ```

  Commit this field with the migrated code. In a standalone theme package, the installed `@marigold/system` stands in for `@marigold/components`, so detection and the recorded migration work there too. The field decides what a bare `marigold migrate` proposes: only migrations newer than the recorded one, and only once their major version is installed. Upgrade first, then migrate. On a version older than the next migration, the CLI now says to upgrade instead of proposing it.

  Running a recorded migration by name prints a warning, changes nothing and exits with code 1, so a second run can no longer rename props it already renamed. A partial run is recorded too, and lists what it skipped with the `--only` command that applies it later.

  Since the record belongs to a package, an applied run now has to target the folder of that `package.json`. A subfolder, such as a theme directory, or a monorepo root is refused with the command to run instead. In a monorepo, migrate each package that declares one of them. A run on a package leaves out nested packages that declare one of them, since each records its own run, and names them in the output. `--dry-run` still works on any path.

  This is breaking for scripts that call the CLI: an applied run on a subfolder or a monorepo root, and a named run of a recorded migration, now exit with code 1 instead of running.

- d4f6413: fix(DST-2004): the docs search used by the `marigold-docs` MCP includes props tables again

  The release job now builds the props tables before it rebuilds the search index, so a search for a component returns its props. Long props tables are split by rows into several search entries, each with the table header.

- 6d0d1fb: docs(DST-2008): the Pick example lists invented venues instead of real ones

  The Pick example and the venue demos share fifty invented venues with full records and photos, so no real venue appears next to an invented rating, status or day rate.

- 4abbeef: docs(DST-2009): fix the defects the design review found in the examples

  The examples no longer name real venues, organisations or domains, and their table rows, cards, tabs and fields all have accessible names. The password form refuses empty, short and mismatched passwords, the event form's date and contact fields fit a phone screen, and the event-form and filter pattern descriptions and the Forms and App Frame docs match the code again.

- 4abbeef: docs(DST-2010): the examples share one fictional customer, its figures and dates relative to today

  The examples now all belong to Riverside Events GmbH: the top bar shows its name and a signed-in staff member, Dashboard and Analytics read the same figures, and activity, sessions, invoices and the bulk-actions events are dated relative to today instead of June 2026. House rules for writing examples live in `docs/app/(examples)/CLAUDE.md`.

- 2d3d1d6: docs(DST-2016): new marigold photos in the Aspect demos

  The two marigold images are regenerated as real-looking photos, a dew-covered bloom and a field under a blue sky, at a fraction of the old file size. The image demo now sizes its image to the frame, so its top and bottom crops actually differ.

- 85dc543: docs(DST-2016): remove images the docs no longer use

  Deletes fifteen old venue photos and three other images that no page, demo or example references, about 2.6 MB.

- c5d9ca1: docs(DST-2016): recast the demo people as Riverside Events staff with new portraits

  The people in the docs demos and examples are now the twelve staff of Riverside Events, an event organiser, in four teams. All portraits and ten venue photos are regenerated in one photographic look and served as small WebP files.

- 8923b47: docs(DST-2021): move the legal links into the examples' sidebar

  The examples no longer show the docs footer below the app, so a page ends where the example ends. Impressum, Datenschutz and Cookie settings now sit under a Legal item at the bottom of the examples' sidebar.

- bfc35a5: docs(DSTSUP-338): show the command palette in the examples

  The examples' top navigation now holds a command palette. It switches the organizer people work in, opens venues and members, and goes to pages and actions. New venue list and detail pages show a gallery of clickable cards and the detail layout. On every docs page, ⌘K now leaves the key to a palette on the page that handles it first.

- 1904db5: docs(DSTSUP-339): note that ui-soft and ui-contrast draw on ::before

  The elevation page now says that caps draw on `::before` and create a stacking context, so custom elements with `ui-soft` or `ui-contrast` should not use `::before` themselves or set `overflow: hidden`. Put the caps on elements that can hold content, such as `<button>` or `<a>`, not on `<input>`, where the cap doesn't show.

- Updated dependencies [d94a9a3]
- Updated dependencies [d94a9a3]
- Updated dependencies [3b1173a]
- Updated dependencies [3244580]
- Updated dependencies [70de810]
- Updated dependencies [0ae0ce2]
- Updated dependencies [bfbfe77]
- Updated dependencies [6d5702b]
- Updated dependencies [3250bc7]
- Updated dependencies [db282aa]
- Updated dependencies [75963a6]
- Updated dependencies [0d96d86]
- Updated dependencies [f46e8fa]
- Updated dependencies [1904db5]
- Updated dependencies [1904db5]
  - @marigold/system@19.0.0-beta.0
  - @marigold/components@19.0.0-beta.0
  - @marigold/theme-rui@7.0.0-beta.0
  - @marigold/icons@2.0.7-beta.0

## 18.8.0

### Patch Changes

- 2aef241: fix(DST-1615): scroll a `ToggleButton.Group` instead of overflowing narrow screens

  When the buttons of a `ToggleButton.Group` don't fit, the group stays as wide as its container and the buttons scroll horizontally inside it, with a fade at the edge that has more buttons. Moving focus with the arrow keys scrolls the focused button into view, and a vertical mouse wheel scrolls the row. Groups that fit look the same as before.

  The keyboard focus ring of a button inside a group now lines up with the group's border, so the scrolling group can't cut it off. A standalone `ToggleButton` keeps its current focus ring. Nothing changes in the component API or the rendered markup.

- 44fe6c3: docs(DST-1743): give the users table on the component inventory column widths

  Its columns no longer fall back to the 75px minimum, and on a narrow screen the table scrolls sideways inside its panel.

- 187e222: docs(DST-1859): bulk edit covers many fields, clearing a value and the edit drawer's lifecycle

  The Bulk Actions pattern now covers records with many editable fields, using a field picker and a "Changes (n)" list, and how to clear a value on purpose. It also describes how the edit drawer behaves while the user works. The drawer sits next to the action bar instead of inside it, and the bar hides while it is open. Unsaved edits survive selection changes, and an empty selection is reported on save. The submit button stays enabled and checks the input when pressed. Closing a drawer keeps unsaved input, and only an explicit discard asks for confirmation. The Drawer, ActionBar and Destructive Actions pages give the same advice.

- 4fa2823: feat(DST-1864): let a Divider run edge to edge in surface content

  A horizontal `Divider` placed between sections of `Dialog.Content`, `Drawer.Content`, `Tray.Content`, `Card.Content`, `Panel.Content` or `Panel.CollapsibleContent` now reaches the edges of the surface. This works when the divider is a direct child of the content, or of a `Stack` that is a direct child of it, also when both sit inside a full-width or `unstyled` form. Dividers nested deeper, in a `Stack` aligned left, center or right, in a form with a `maxWidth` other than `full`, or in bled content look the same as before.

  Existing dividers pick up the new look without code changes. There is no prop to opt out. To keep a divider inset, wrap it in its own element, for example a `div`. If you removed a divider because it stopped short of the edges, you can put it back.

- fb444fc: feat(DST-1936): the ActionBar keeps keyboard focus clear of itself

  While an `<ActionBar>` is pinned over a collection, it now scrolls the focused row or control clear of itself, so keyboard navigation never parks focus underneath the bar. This works for a `<ListView>`, a card grid or any other collection the bar sits beside, on a scrolling page and inside a `Scrollable`. If you set `scroll-padding-bottom` on a list's scroll container to keep rows clear of the bar, you can remove it.

- 8d6ee8a: docs(DST-1990): comment out docs-only imports in the Markdown pages for agents

  Code examples in the `.md` pages imported sample data and helpers from the docs site (`@/lib/data/venues`, `@/ui/Rectangle`), which do not resolve in an app. They are now commented out as `// docs only: …`, so the names stay readable.

- 620f8ab: docs(DST-2012): redesign the billing example

  The billing example shows the plan and the payment details side by side, with the price, seats used and next invoice date. A failed invoice raises a warning with a way to update the payment method. Invoices are listed in a table with their status, issue date and amount.

- cd58b23: docs(DST-2012): redesign the dashboard and analytics examples

  The dashboard opens with what needs attention, such as a failed invoice, followed by key figures, upcoming events and recent activity. Key figures on both pages show the change against the previous period as a badge that says whether it is an improvement or a decline. The analytics CSV export keeps spreadsheet formulas from running.

- 7f0d290: docs(DST-2012): redesign the general and security examples

  The general example splits into three panels that are saved one at a time: Organisation, Address and invoicing, and Regional defaults. The data region is shown but cannot be changed. In the security example, two-factor authentication is a status row whose "Disable" button asks for confirmation, and turning it back on asks for a code from the authenticator app. All panels have the same width. Each session shows its IP address and when it was last active, "Revoke" signs one device out with a few seconds to undo it, and "Sign out all other devices" asks first.

- e152642: docs(DST-2012): redesign the user detail example and link the user menu

  The user detail example shows each fact once and its actions follow the user's status. Recent activity fits the user's team, and a Teammates panel links to the others in the same team. In the user menu, Profile opens the signed-in user's page and Settings opens General.

- 93801bc: docs(DST-2012): redesign the users and teams examples

  The users example shows each person's team, role, status and join date. The name column stays visible while the table scrolls on a phone. Only Invited and Suspended get a coloured badge. The teams example names each team's lead with a link to their page, and a team without members shows an empty state with an "Add members" action.

- b800aec: docs(DST-2013): bulk actions example as an organiser's events list

  The bulk actions example reads like the product. Status is a scope switch, the table shows tickets sold against the venue's capacity, the row menu offers only what the status allows, and the empty and error states use `EmptyState` and `ErrorState`.

- 1e1a169: docs(DST-2013): shorter event form with a venue picker, draft action and error summary

  The event form example reads like the product and is about a third shorter. Help text stays only where it adds to the label, the venue is a combo box over the mocked venues, start and end get a time each, and the collapsibles say what is inside. "Save as draft" saves without validation, and a failed submit shows a summary of how many fields need attention.

- 6918a75: docs(DST-2013): describe the venue export in the filter example's query string comment
- d8738b1: docs(DST-2013): filter example as the organiser's venue list

  The filter example reads like the product. The table fits its container with fixed and minimum column widths, export is a view action on the whole filtered result instead of a bulk action, and the applied filter tags use operator wording such as "Capacity at least 300".

- 49e32c7: docs(DST-2013): pick example as a quarterly venue report

  The pick example becomes a quarterly venue report with its own table and totals row. The picker fits the dialog without sideways scrolling, shows how many venues the filters leave, and says "Add 4 venues" or "Update venues" instead of "Save".

- 1148ef3: docs(DST-2013): settings form with a scoped danger zone, auto-save that shows its rollback

  The settings form's danger zone keeps only the action that concerns every tab, labels use sentence case and toasts name their panel. The auto-save example fails the first save of a session, so every visitor sees the setting roll back and can try again.

- 9a89939: docs(DST-2014): trim the Component inventory example to a summary of components

  The Inventory example now shows only sections that put many components side by side: the dense three-column panel, settings tabs, a user table and contact tiles. It helps you get a feel for an app built with Marigold and spot a component that does not fit with the others. The blog, newsletter, mission, contact form and FAQ sections are gone. The panel now also shows `TagField`, `TimeField`, `IconButton`, `Aspect` and a toast, and the section headings start at level 2.

- 3063bce: docs(DST-2015): link the event detail example from the App Frame page

  The detail layout in "Common page layouts" now links two examples, the user detail and the event detail.

- b47d22d: docs(DST-2015): add an event detail page to the examples

  The App Shell example has an Events page, and each event opens a detail page with its ticket categories, venue and an overview. The dashboard, the events list and the Bulk Actions table link to it.

- 99d4a5c: feat(DST-2023): hide content by breakpoint with `hideBelow` and `hideAbove` on layout components

  `Stack`, `Inline`, `Columns`, `Tiles`, `Inset`, `Center`, `Aside`, `Container`, `Grid` and `Scrollable` accept `hideBelow` and `hideAbove`, set to `sm`, `md`, `lg`, `xl` or `2xl`. `hideBelow="sm"` hides the component below 640px, and `hideAbove="sm"` hides it from 640px up. Both props are plain CSS, so the page is correct on the first paint, also when rendered on the server. Until now, hiding content by screen size meant `useSmallScreen`, which flashes before hydration, or a raw Tailwind class.

  Hidden content stays mounted and is hidden from screen readers too. The new "Hiding by breakpoint" section in Foundations › Responsive explains when to use the props and when to use the hooks.

- 3950e5f: fix(DST-2024): `TopNavigation.Middle` no longer overlaps the start content on narrow bars

  `TopNavigation.Middle` keeps at least the width of its content. Before, it could shrink to zero and its content, such as a link, was painted over the breadcrumbs in `TopNavigation.Start`. The start content now gets narrower instead, and long breadcrumbs are cut off with an ellipsis.

- f76b344: fix(DST-2043): keep a Badge label on one line

  A Badge with a label of more than one word no longer wraps onto a second line inside the pill when its container is narrow. The label now stays on one line, so a Badge wider than its container overflows the container instead of growing taller.

- 29d8d05: docs(DST-2046): Component Principles explains which spacing values a component's styles use

  A new section under "Theming" states the rule: relation tokens such as `related` and `group` are for layout and are set through `space` on `Stack` and `Inline`, a component's own padding uses the inset tokens, and everything else uses Tailwind's plain scale. It also says the theme has no typography tokens of its own.

- e834846: fix(DST-2055): keep formatted numbers and dates on one line

  `NumericFormat` and `DateFormat` no longer break their value across lines, so numbers like `1.250.000` stay whole in narrow table columns. This also applies to values with spaces in them, which used to wrap at those spaces: long dates such as `dateStyle="full"`, ranges from an array `value`, and `currencyDisplay="name"`. A value wider than its column now runs past the cell edge, so give such columns enough width.

- 509dc48: fix(DST-2061): icons inside a `Tabs.Item` are sized to 16px

  An icon placed directly in a tab no longer renders at its default 24px. Like in `Button`, the theme now sets the size, so a size you set on the icon yourself is overridden. Remove any `className="size-4"` workaround. Icons inside a nested component, such as a `Badge`, keep their own size.

- 77a3cfe: fix(DST-2076): remove the extra gaps between list items on docs pages

  List items written over several lines were rendered as paragraphs and sat far apart. They now have the same spacing as every other list.

  The "Fonts" heading on the recommended libraries page is no longer nested inside the list above it.

- c74bd79: chore(deps): update React Aria to 1.23.0.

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

- Updated dependencies [2aef241]
- Updated dependencies [3f1fdd1]
- Updated dependencies [4fa2823]
- Updated dependencies [fb444fc]
- Updated dependencies [3c3b37e]
- Updated dependencies [027dae8]
- Updated dependencies [cd90ada]
- Updated dependencies [52a8d98]
- Updated dependencies [99d4a5c]
- Updated dependencies [3950e5f]
- Updated dependencies [45f5af0]
- Updated dependencies [8648034]
- Updated dependencies [297b4ac]
- Updated dependencies [ca67814]
- Updated dependencies [0ebd73f]
- Updated dependencies [f76b344]
- Updated dependencies [cdceea2]
- Updated dependencies [6a29db8]
- Updated dependencies [e834846]
- Updated dependencies [158aff5]
- Updated dependencies [509dc48]
- Updated dependencies [d92a084]
- Updated dependencies [a1632d8]
- Updated dependencies [673b952]
- Updated dependencies [c74bd79]
  - @marigold/components@18.8.0
  - @marigold/theme-rui@6.5.0
  - @marigold/system@18.8.0
  - @marigold/icons@2.0.9

## 18.7.0

### Patch Changes

- aa2c21b: docs(DST-2011): the examples top bar links each page's pattern

  The top bar in the examples names the pattern a page demonstrates and links to its guidelines, for example "Filter Guidelines". From `xl` up it shows the full label. Below that it shows only the book icon, labelled with the pattern name for screen readers, so a long breadcrumb trail keeps its room. The rail keeps the pattern names, so the examples stay easy to find by pattern.

- Updated dependencies [aa416f0]
  - @marigold/components@18.7.0
  - @marigold/theme-rui@6.4.2
  - @marigold/system@18.7.0
  - @marigold/icons@2.0.8

## 18.6.0

### Patch Changes

- 3244580: fix(DST-1610): keep `Columns` in their ratio and inside their container at every width

  A column with content wider than its share used to take that width anyway. This broke the ratio, so two `Columns` stacked as a table stopped lining up, single columns dropped onto the next line, and a column wider than the row overflowed its container. Columns now keep the ratio from `columns` at every width, and wide content stays inside its column. A `fit` column still sizes to its content, capped at the row width.

  Check your `Columns` on small screens. Three things render differently:

  - Ratio columns no longer wrap by themselves when their content does not fit. They stay in one row. Set `collapseAt` to stack them below a width of your choice. A `fit` column without room left in the row still moves onto its own line.
  - A field with a `width` now shrinks to its column. If the column's share is smaller, the value can be cut off. Give that column a larger ratio, use `fit` for it, or set `collapseAt`.
  - Content that cannot shrink, such as an image or a plain `<table>`, now spills into the next column instead of widening the row. Give it a horizontal scroll area.

- d4f6413: fix(DST-2004): the docs search used by the `marigold-docs` MCP includes props tables again

  The release job now builds the props tables before it rebuilds the search index, so a search for a component returns its props. Long props tables are split by rows into several search entries, each with the table header.

- 6d0d1fb: docs(DST-2008): the Pick example lists invented venues instead of real ones

  The Pick example and the venue demos share fifty invented venues with full records and photos, so no real venue appears next to an invented rating, status or day rate.

- 4abbeef: docs(DST-2009): fix the defects the design review found in the examples

  The examples no longer name real venues, organisations or domains, and their table rows, cards, tabs and fields all have accessible names. The password form refuses empty, short and mismatched passwords, the event form's date and contact fields fit a phone screen, and the event-form and filter pattern descriptions and the Forms and App Frame docs match the code again.

- 4abbeef: docs(DST-2010): the examples share one fictional customer, its figures and dates relative to today

  The examples now all belong to Riverside Events GmbH: the top bar shows its name and a signed-in staff member, Dashboard and Analytics read the same figures, and activity, sessions, invoices and the bulk-actions events are dated relative to today instead of June 2026. House rules for writing examples live in `docs/app/(examples)/CLAUDE.md`.

- 2d3d1d6: docs(DST-2016): new marigold photos in the Aspect demos

  The two marigold images are regenerated as real-looking photos, a dew-covered bloom and a field under a blue sky, at a fraction of the old file size. The image demo now sizes its image to the frame, so its top and bottom crops actually differ.

- 85dc543: docs(DST-2016): remove images the docs no longer use

  Deletes fifteen old venue photos and three other images that no page, demo or example references, about 2.6 MB.

- c5d9ca1: docs(DST-2016): recast the demo people as Riverside Events staff with new portraits

  The people in the docs demos and examples are now the twelve staff of Riverside Events, an event organiser, in four teams. All portraits and ten venue photos are regenerated in one photographic look and served as small WebP files.

- 8923b47: docs(DST-2021): move the legal links into the examples' sidebar

  The examples no longer show the docs footer below the app, so a page ends where the example ends. Impressum, Datenschutz and Cookie settings now sit under a Legal item at the bottom of the examples' sidebar.

- 1904db5: docs(DSTSUP-339): note that ui-soft and ui-contrast draw on ::before

  The elevation page now says that caps draw on `::before` and create a stacking context, so custom elements with `ui-soft` or `ui-contrast` should not use `::before` themselves or set `overflow: hidden`. Put the caps on elements that can hold content, such as `<button>` or `<a>`, not on `<input>`, where the cap doesn't show.

- Updated dependencies [3244580]
- Updated dependencies [f46e8fa]
- Updated dependencies [1904db5]
- Updated dependencies [1904db5]
  - @marigold/components@18.6.0
  - @marigold/theme-rui@6.4.1
  - @marigold/system@18.6.0
  - @marigold/icons@2.0.7

## 18.5.0

### Patch Changes

- 04f4206: docs(DST-1981): document `marigold search` and `marigold validate` for agents

  The CLI page of the docs had no section for `marigold search` and `marigold validate`, and the README pointed AI agents at a file that no longer has the section it named. Both now describe the commands and the loop an agent should follow: search for the component, read its props, write the code, then run `marigold validate --checks technical` until it passes.

- 05e61f3: fix(DST-1617): keep the ContextualHelp popover inside the screen on small viewports

  On narrow screens the ContextualHelp popover could end flush against the edge of the screen. A `medium` popover did so below a 344px viewport and a `large` one below 472px, cutting off its rounded corners and shadow. A popover placed `left` or `right` was squeezed into the little space beside the button, at 320px only 134px wide.

  **New:** the popover keeps a 12px distance to both edges of the screen and gets narrower when it would not fit. On small screens, below the `sm` breakpoint, `left` and `right` placements open at the `bottom` instead. Larger screens are unchanged, and there is nothing to do in your app.

- 36e9ad5: style(DST-2001): Stepper shows progress in neutral colours instead of success green

  A completed step is now a filled check in the primary colour, with a primary connector after it, so plain progress no longer reads as a success message. Connectors are a slightly thicker line with rounded ends. The current step is an outlined marker with a bold label. Disabled steps use the disabled colours, and every step that cannot be clicked shows a not-allowed cursor on hover.

  A step in both `completedKeys` and `disabledKeys` used to show its number and was announced only as "not available". It now shows the check and is announced as "completed, not available". It still cannot be clicked and its connector stays unfilled.

  The Stepper docs put Back on the far left and Continue on the far right in the multi-step form examples, without icons, and end on a "Place order" button that confirms the order. The Button page no longer lists wizards under right-to-left button order.

  Nothing to change in your code.

- Updated dependencies [04f4206]
- Updated dependencies [04f4206]
- Updated dependencies [923cef8]
- Updated dependencies [05e61f3]
- Updated dependencies [898ad53]
- Updated dependencies [36e9ad5]
- Updated dependencies [224aca7]
- Updated dependencies [4c5665a]
- Updated dependencies [47f2879]
- Updated dependencies [fb9256b]
  - @marigold/components@18.5.0
  - @marigold/system@18.5.0
  - @marigold/icons@2.0.6
  - @marigold/theme-rui@6.4.0

## 18.4.0

### Patch Changes

- 3e3de96: feat(DST-1761): keep a table's row context visible while it scrolls sideways

  `Table.Column` takes a new `sticky` prop. `sticky="start"` on the first column keeps it in place while the other columns scroll sideways, and `sticky="end"` does the same for the last column, typically the row actions. The selection checkbox and drag handle stick together with the first column. A thin line marks each edge while content scrolls under it. `sticky` on any other column is ignored with a warning during development.

  Sticky columns combine with `Table.Header sticky` and `Table.Footer sticky`, and keyboard focus never lands on a cell hidden under a sticky column. They need a container that scrolls sideways, such as `Scrollable`. A cell that spans several columns with `colSpan` does not stick.

  Some changes apply to every table, with or without sticky columns:

  - The table is its own stacking context (`isolation: isolate`), so a sticky header or footer no longer competes with the page. A sticky `TopNavigation` now stays above a sticky table header where the two overlap.
  - A sticky header and footer sit at `z-10` instead of `z-1`.
  - The focus ring of a row is drawn by its cells instead of as the row's outline. It looks the same.
  - Body rows have an opaque background, and the band of nested rows is mixed onto the surface instead of being transparent. Both look the same on the table's own background.
  - `Table.Cell` no longer accepts `render`, like `Table.Column`.

  The theme adds a `ui-sticky-edge` utility for the edge line.

- 9160448: feat(DST-1862): open and close a Drawer without `Drawer.Trigger`

  `<Drawer>` now takes `open`, `defaultOpen` and `onOpenChange` directly, the same way `<Dialog>` does. A drawer opened from a table row, an ActionBar action or a route no longer needs a `Drawer.Trigger` with a hidden button inside it.

  The close button, `slot="close"` buttons, Escape and another drawer opening all call `onOpenChange(false)`, on desktop and in the mobile sheet. Before, a drawer with only `open` could not be closed, and on small screens it did not render at all.

  Inside a `Drawer.Trigger`, the drawer's own `open` or `defaultOpen` takes precedence over the trigger's state, as in React Aria. Setting only `onOpenChange` on a drawer inside a trigger logs a development warning to move it to the trigger. If you set `open` on both the trigger and the drawer, the drawer now owns its state, so its close button, Escape and another drawer opening no longer reach the trigger's `onOpenChange`. Set `onOpenChange` on the drawer too, or leave `open` on the trigger only. Other `Drawer.Trigger` usage is unchanged.

- 183d72c: feat(DST-1943): select a range of Table rows with Shift+click on their checkboxes

  In a `<Table selectionMode="multiple">`, holding <kbd>Shift</kbd> while clicking a row's checkbox now selects every row between the row last clicked and this one. Before, the checkbox ignored <kbd>Shift</kbd> and toggled only its own row, while a <kbd>Shift</kbd>+click on the row itself already selected the range. Both now behave the same, with one exception: after the header checkbox has selected all rows, <kbd>Shift</kbd>+click on a checkbox deselects just that row instead of starting a new selection from it.

  A plain click on a checkbox still toggles only its row. Nothing changes in the component API, and single selection is unaffected.

- 89e5b05: feat(DSTSUP-314): give the mobile Sidebar drawer icons, a clear hierarchy and 44px touch targets

  On small screens the Sidebar drawer now keeps what makes the rail easy to scan on desktop. Most of this is about `Sidebar.Rail`, but the rows, the back row, the footer and the close button are shared, so the drawer of a plain `Sidebar` with `Sidebar.Nav` changes too: 16px rows, the marked current section, the section name as a heading row with the chevron chip, 44px footer links and the larger close button. Only the rail icons and the pinned footer items are rail-only.

  **Current:** every rail item became a plain text row. The icons were dropped, pinned footer items (like a help center) sat at the end of the scrolling list behind a separator, and nothing at the top level showed which section the current page belongs to. The section name inside a section was a small grey back link, and the close button was 28px.

  **New:**

  - Every top-level row shows its rail icon, and the text is 16px instead of 14px.
  - The section that holds the current page is marked at the top level and announced as the current section (`aria-current="true"`).
  - Pinned footer items stay below the list at every level instead of scrolling with it.
  - Inside a section, its name is styled as the section heading, with the back chevron in a round chip. The whole row is still the back button.
  - The close button and footer links meet the 44 by 44px touch target, like the nav rows already did.

  Nothing changes in the component API. Pass a `Sidebar.Header` to `Sidebar.Rail` to show your brand at the top of the drawer. On desktop the rail does not render it.

- becef91: fix(DSTSUP-323): the active rail section navigates instead of collapsing the panel

  Selecting the active section in `Sidebar.Rail` again now takes users back to the section's page, for example from a detail page to the list.

  **Current:** clicking the rail item of the section you are already in toggled the panel. With the panel open, the click collapsed it, and with the panel collapsed, it reopened it. Either way the click did not navigate, even though the item is a link to the section's page.

  **New:** clicking the active section always goes to its page. With the panel open, the panel stays open. With the panel collapsed, the panel reopens and its heading gets focus, as before. Only `Sidebar.Toggle` and Cmd+B / Ctrl+B collapse the panel. A section whose navigation has no link to land on still does not navigate. Nothing changes in the component API.

- 9882690: chore(DST-1956): update React Aria to 1.22.1.

  **What changed:**

  - `react-aria-components` 1.21.1 → 1.22.1, which pins `react-aria` 3.53.1 and `react-stately` 3.51.0.
  - The `react-aria-components` floor moves to `^1.22.1`, so consumers can't resolve a version without `Sheet`, which the Tray rewrite in DST-1865 builds on.
  - `@internationalized/date` → `^3.12.4` and `@react-types/shared` → `^3.37.0`, matching what RAC 1.22.1 declares.
  - The individual `@react-aria/*` and `@react-stately/*` packages had no new release, so their floors stay as they are.

  **Impact:**

  No API change in Marigold components. 1.22.1 also reverts a keyboard-handler change to `useMenu`, `useDateField`, `useDatePicker` and `useDateRangePicker` that 1.22.0 shipped, so those components behave as they did on 1.21.

- Updated dependencies [110732b]
- Updated dependencies [0154b3a]
- Updated dependencies [3e3de96]
- Updated dependencies [94fcae4]
- Updated dependencies [9160448]
- Updated dependencies [9160448]
- Updated dependencies [3b04f93]
- Updated dependencies [0da7449]
- Updated dependencies [a7bacf0]
- Updated dependencies [183d72c]
- Updated dependencies [33c9960]
- Updated dependencies [2588208]
- Updated dependencies [3e77b24]
- Updated dependencies [c59fdc4]
- Updated dependencies [8ea74cc]
- Updated dependencies [89e5b05]
- Updated dependencies [becef91]
- Updated dependencies [9882690]
- Updated dependencies [c5efe3c]
- Updated dependencies [a98043e]
  - @marigold/components@18.4.0
  - @marigold/theme-rui@6.3.0
  - @marigold/system@18.4.0
  - @marigold/icons@2.0.5

## 18.3.1

### Patch Changes

- 7354d61: fix(DST-1733): give every keyboard focus indicator at least 3:1 contrast

  Keyboard focus now comes from exactly two utilities, and both clear the 3:1 that WCAG 2.1 SC 1.4.11 asks of a focus indicator.

  - **`ui-state-focus`** draws a 1px ring in `--color-ring` with a soft halo around it. Before, it only recolored an edge the component had to draw itself, and on anything without one only the halo was left, at 2.08:1. It now draws the edge too. Framed controls such as inputs, selects, tags and the primary and secondary buttons look the same as before, because they already drew this ring. Ghost buttons, close buttons, Checkbox, Radio, Switch, Slider thumbs, the ActionBar's clear button, Calendar navigation buttons, the ContextualHelp trigger, the Table's drag handle and edit buttons, and Sidebar rail items now get the same ring, as does every other component that builds on `ui-interactive`. Checkbox no longer recolors its own border on focus, the ring sits outside it instead.
  - **`ui-state-focus-item`**, the full-opacity inset ring that Menu and Tabs already use, now marks focus on rows and list items: Accordion headers, the Panel's collapsible header, Calendar month and year options, and Sidebar links and the back button.

  The Calendar month and year triggers are now drawn like a `Select`. The ContextualHelp trigger tints on hover like a ghost button instead of showing the focus halo.

  The token overview's focus highlight section now names the same rule: `ui-state-focus` on buttons and controls, `ui-state-focus-item` on rows and list items.

  The ContextualHelp trigger, the Collapsible trigger and Stepper step links grow around the same icon or label, so the ring does not sit on their content and nothing moves. A standalone Accordion, outside a bled Panel, now insets its header and content by 8px, so the header's ring has room and the title stays aligned with the content.

- 164a8cd: fix(DST-1813): stop the Table's ActionBar from leaving an empty strip below it

  While rows were selected, the Table made room for its ActionBar twice: the bar's own slot below the last row and, on top of that, a bottom padding of the same height. The panel around the table grew by about 128px, and half of that was empty space below the bar. The padding is gone. The Table now keeps room for the bar and an 8px gap only, and that room slides open and closed, so the content after the table moves smoothly instead of jumping.

  The bar still never covers the rows or whatever follows the table, such as a pagination, and it still pins to the bottom of the screen or of a `Scrollable` while the table scrolls past. Keyboard focus now also keeps the focused row clear of the pinned bar on a scrolling page, where the previous `scroll-padding-bottom` on the table had no effect.

  The ActionBar and ListView docs describe the new behaviour, and the ListView bulk actions example drops its own bottom padding.

  The slide is themeable through the new `actionBarSpacer` slot on `Table`. `theme-rui` sets a 200ms height transition, and themes without the slot fall back to the room snapping into place.

- 9cbf57c: docs(DST-1878): restore the Links section on the Table page

  The Table page explains again when to put a link in a table and which `<Link>` variant to use. The section was lost during the docs migration. A table has many rows, so a link on each row's name repeats down the whole column: the section now recommends `variant="secondary"` for these and shows it with an events table. The standard `<Link>` is for supporting details that point away from the table, shown with venue websites that open in a new tab. The section also points to `textValue` for cells that hold a link, and notes that links opening a new window mark themselves. The Link page's variant table and the Sidebar detail page demo follow the same guidance.

- Updated dependencies [5288355]
- Updated dependencies [fa1aa20]
- Updated dependencies [c41a890]
- Updated dependencies [7354d61]
- Updated dependencies [164a8cd]
- Updated dependencies [84c7a60]
- Updated dependencies [43b619c]
- Updated dependencies [c60cb28]
- Updated dependencies [e08584c]
- Updated dependencies [117f12f]
- Updated dependencies [545a06b]
- Updated dependencies [b3d5ae0]
- Updated dependencies [3f4df0f]
  - @marigold/system@18.3.1
  - @marigold/components@18.3.1
  - @marigold/theme-rui@6.2.2
  - @marigold/icons@2.0.4

## 18.3.0

### Patch Changes

- a7c4d00: feat: make CLI telemetry identifier-free, and document it in full

  Telemetry stays on by default, but it no longer carries anything that can single out a machine, user, or session. This is what makes the opt-out default defensible under GDPR and ePrivacy: with no identifier there is no personal data to have a lawful basis for, and the CLI no longer stores an identifier on the user's device, which would otherwise require consent under ePrivacy Art. 5(3) / § 25 TDDDG.

  - **Removed the `anonymousId`.** The persistent per-machine UUID is gone from the event payload, from `UserConfig`, and from the server schema. A stale value written by an older CLI is stripped on the next config read and erased from disk. The trade is deliberate: we can now count invocations, not people, and unique-user numbers come from public npm download counts instead.
  - **Corrected the first-run notice.** It previously claimed that no arguments and no personal data were collected, while the event did carry `args` and a persistent UUID. The notice now states exactly what is sent and links to the telemetry section of the CLI docs.
  - **Clamped `args`.** Enum flags are recorded as their validated value or as `invalid`, so a mistyped `--format=jsonn` is no longer echoed back verbatim. `--limit` is recorded only as a positive integer. A name passed as a positional or `--category` is never forwarded as typed: once it resolves against the docs manifest, the manifest's slug is recorded, and anything else is recorded as `unknown`. Free-text search terms remain recorded as `used`.
  - **Hour-granular timestamps, not expiry.** `receivedAt` is truncated to the hour, and so is the ID each event is stored under, in a stream of its own, so events cannot be stitched back into per-session sequences by timing once the identifier is gone. That is also what lets events be kept for long-run usage trends rather than expiring: with no identifier in a record, an old event says no more about you than a new one. The reasoning is in the [telemetry endpoint README](https://github.com/marigold-ui/marigold/blob/main/docs/app/api/telemetry/README.md).
  - **Strict event schema.** The endpoint rejects unknown top-level keys rather than stripping them, so a stale `anonymousId` gets a visible 400 instead of a silent drop. Keys inside `args` are bounded in length and count. The guarantee that no identifier is sent lives in the CLI, which builds `args` only from validated values.
  - **Endpoint-wide rate limit only.** The former per-`anonymousId` quota is gone, since there is no longer a client identifier to key one on, which leaves the endpoint-wide ceiling as the CLI's only bound. That ceiling is a cost backstop, not a security control. Bounding a single misbehaving caller belongs behind WAF rate limiting, which needs no identifier in the body.
  - **Full disclosure in the docs.** The `marigold telemetry` section of the [CLI page](https://www.marigold-ui.io/getting-started/cli#marigold-telemetry) now documents every field sent, what is never sent, why the default is opt-out, and every way to turn it off. It lives there rather than on a standalone privacy page, which nobody would navigate to. `marigold --help` links the anchor, so non-interactive users have a discoverable disclosure too.

- ab9b05e: feat(DST-1491): `<AppShell>` renders a skip-link to the page content

  `<AppShell>` now renders a localized "Skip to main content" link as its first focusable element. It stays visually hidden until it receives focus, and activating it moves focus to the `<main>` landmark of the `<Page>`, so keyboard and screen-reader users can bypass the sidebar and top navigation (WCAG 2.4.1). No setup is needed. The landmark is focusable (`tabindex="-1"`) only while the link has moved focus there, so pages keep their current click behavior.

- 2319875: feat(DST-1747): add an `addon` slot to every form field label

  Every form field now takes an `addon` at the end of its label, such as a `<Badge>` or a `<ContextualHelp>`. A badge there is sized automatically, so it no longer needs `size="inline"`, and the label row keeps the height of a bare label.

  ```tsx
  <Select
    label="Associated Team"
    addon={<Badge variant="master">Master</Badge>}
  />
  ```

  `Checkbox`, `Radio` and `Switch` rename their `badge` slot to `addon`. Replace `badge={…}` with `addon={…}`.

  The addon is no longer part of the field's accessible name. A badge is read as the field's description instead. `FileField` doesn't announce its addon yet. The required indicator now sits before the addon.

- ec15520: refactor(DST-1752): draw the checkbox and radio box edge from one token

  The thin edge around a checkbox, a radio and the selection mark of a list row is
  the only thing announcing the control before you click it, and it was written
  four times: twice in the theme, once inline in `Checkbox.tsx`, and once in the
  shared grid indicator. The indicator reached for `--color-border`, the divider
  token, so a single-select `SelectList` option and a `ListView` row drew their
  mark about 1.6 times fainter than the checkbox beside it.

  There are now three tokens, all derived from `--color-control-border` so they
  track any change to it: `--color-control-edge` at +0.06 alpha for the resting
  edge, `--color-control-edge-hover` at +0.18, and
  `--color-control-edge-disabled` at -0.06. Three files read them: the `Checkbox`
  and `Radio` theme slots, and the shared grid indicator. The fourth copy, the one
  inline in `Checkbox.tsx`, is deleted rather than repointed, because it never
  shipped: the theme slot's edge already beat it in the merged class list. A
  resting checkbox therefore looks exactly as it did.

  The radio box also gains `shrink-0`, which the checkbox and the grid indicator
  both already carried. It is the only one of the three that sits in a flex row,
  so it was the only one that could be squeezed by a long label, and the slot now
  matches the mark a list row draws exactly.

  The disabled step is a token rather than a palette rung because a disabled mark
  has three grounds to survive, and both of the opaque values this family reached
  for before vanish on one of them:

  | Disabled edge                     | on `surface` | on the page ground | on a `selected` row |
  | --------------------------------- | ------------ | ------------------ | ------------------- |
  | `disabled-surface` (charcoal-100) | 1.11:1       | **1.00:1**         | 1.38:1              |
  | `disabled-border` (charcoal-300)  | 1.53:1       | 1.38:1             | **1.00:1**          |
  | `control-edge-disabled` (-0.06)   | 1.57:1       | 1.57:1             | 1.54:1              |

  `disabled-border` is the same palette step as `selected`, so on a picked row an
  opaque edge is not dim but gone. The translucent step holds 1.54:1 to 1.57:1
  everywhere, which is the weight `disabled-border` was chosen for in the first
  place. `--color-disabled-border` itself is unchanged.

  Three visible fixes come with it. The selection mark now dims whenever its row
  is disabled, instead of waiting for the row to also be selected, so a disabled
  unselected row no longer keeps an edge that reads as live. The disabled edge
  across the whole family holds its weight on every ground rather than on white
  alone. And a disabled control that is checked now shows what it is set to: the
  check glyph and the radio dot are drawn in `currentColor`, `group-selected`
  sorts after `group-disabled`, so the unforced `text-disabled` lost the cascade
  and the mark painted `selected-bold-foreground` on `disabled-surface` at 1.06:1.

  The selection mark deliberately has no hover step. Inside a row the row is the
  click target and already carries its own hover, so a second hover on a
  decorative mark would answer a gesture nobody made.

  A disabled checkbox also dims its box when it is indeterminate, not only when
  it is checked. Indeterminate never sets `data-selected`, so it needed its own
  fill rule, and without it the newly forced `text-disabled` ink landed on a box
  still painted the live `selected-bold`.

  No API changes. Expect visual diffs on single-select `SelectList` and `ListView`
  rows, and on disabled checkboxes and radios, including every disabled checked
  one and every disabled indeterminate one.

- dd322e0: feat(DST-1765): record MCP telemetry in its own `telemetry:mcp` stream

  Each source now has one stream named after it, `telemetry:cli` and `telemetry:mcp`. The older daily lists and the shared `telemetry:events` stream are migrated into them, with CLI events anonymised the way a current event is stored. The layout and the migration are documented in the [telemetry endpoint README](https://github.com/marigold-ui/marigold/blob/main/docs/app/api/telemetry/README.md).

- 44533cd: docs(DST-1817): describe how `ui-state-disabled` derives its colors

  The token overview said the utility paints the `disabled` tokens. It now derives label, fill and border from the text color, so the docs say that and point to the controls that still use the tokens directly.

- e1f2e28: feat(DST-1819): default the CLI to JSON output when stdout is not a terminal

  When `--format` is omitted, `docs`, `list`, `search`, `examples`, `doctor` and `validate` now print `json` whenever their output is piped or captured, as it is for an AI agent, a script, CI or a redirect to a file. In an interactive terminal nothing changes: `docs`, `list`, `search` and `examples` still print `markdown`, and `doctor` and `validate` still print `text`. An explicit `--format` always wins.

  **Breaking:** a script that reads the default output of one of these commands through a pipe now receives JSON. Pass `--format markdown`, `--format plain` or `--format text` to keep the previous output. The programmatic `run*()` exports are unchanged and keep their `markdown`/`text` fallback.

- 8d8830b: docs(DST-1860): show surface demos on the page background

  Demos that render a `<Panel>`, `<Card>` or `<Tiles>` now use the gray page background, so the surface stands out instead of disappearing into a white preview.

- 9c5f7db: docs(DST-1863): fix the "Customizing text" demo on the Text page

  The demo used `color="destructive"`, a background tint that left the highlighted text barely readable, and its two `<Text>` elements broke the sentence across two lines. It now highlights part of a paragraph with an inline `<Text as="span">` in `destructive-accent`, the token meant for colored text, and shows `weight`, `size` and the `muted` variant along the way.

- 613e27a: docs(DSTSUP-284): give row actions one rule for variant and size

  The Table and ButtonGroup pages gave different answers for styling row actions. Table said secondary at the small size, and ButtonGroup said ghost at the icon size. Both pages, the ListView and Menu pages, and the row actions in the Drawer and pattern demos now follow the same rule:

  - Row actions use the `ghost` variant.
  - Labeled buttons use `size="small"`, icon-only buttons use `size="icon"`.
  - A visible destructive action uses `destructive-ghost` and sits last.

  Where a destructive action lives now depends on how often users need it, like any other row action. A frequent one stays visible, a rare one goes in the `<ActionMenu>` as `<ActionMenu.Item variant="destructive">`. The [Destructive actions](https://www.marigold-ui.io/patterns/feedback/destructive-actions) pattern still decides whether it asks for a confirmation or offers an undo.

  ListView and Menu now allow 1 to 3 visible row actions, the same limit as Table, instead of at most two.

  The Table action-menu demo also gains `aria-label`s on its icon-only buttons and on the row toolbar.

- Updated dependencies [ab9b05e]
- Updated dependencies [b67903a]
- Updated dependencies [d6b5d77]
- Updated dependencies [d1b1f15]
- Updated dependencies [947b7a9]
- Updated dependencies [2319875]
- Updated dependencies [ec15520]
- Updated dependencies [e9df73e]
- Updated dependencies [44533cd]
- Updated dependencies [8bf58b2]
- Updated dependencies [25b45b3]
- Updated dependencies [e9324b2]
- Updated dependencies [f4e2236]
- Updated dependencies [c860eb4]
- Updated dependencies [ce5eaec]
  - @marigold/components@18.3.0
  - @marigold/theme-rui@6.2.1
  - @marigold/system@18.3.0
  - @marigold/icons@2.0.3

## 18.2.0

### Patch Changes

- d7cf7e4: fix(DST-1607): align boolean-field controls to the first line of their label

  A `<Badge variant="master">` placed inline in a `<Checkbox>` label left the box sitting 2px above the text it belongs to. The box was not the problem: `Checkbox` and `Radio` anchor their control to the **first line** of the label with `items-start`, which is correct: it is what keeps the box on line one of a label that wraps. The problem was the line. The label line is `text-sm leading-4` (16px). A default `Badge` is 20px (18px line box plus 1px borders), so the badge inflated the first line and the 16px control, pinned to its top, stopped reaching the line's optical centre.

  Flipping to `items-center` fixes the badge and breaks wrapping labels: the control floats to the middle of the block, 32px off a five-line label. So the fix keeps `items-start` and stops tall decorations from inflating the line.

  **`Badge` gains `size="inline"`**: 16px tall, sized to sit _inside_ a line of text rather than next to one, with the access icon scaled to match. The default size is unchanged.

  **`Checkbox`, `Radio` and `Switch` gain a `badge` slot.** Pass the badge there instead of building it into the label:

  ```tsx
  <Checkbox
    label="Enable early bird pricing"
    badge={<Badge variant="master">Master</Badge>}
  />
  ```

  The slot takes the height of the label's line (`1lh`, so it follows the theme), centres the decoration in it, and sizes a `<Badge>` passed to it to `inline` automatically via context. An explicit `size` on the badge still wins. A decoration that fits lands dead on the line. One that does not overflows symmetrically instead of pushing the line apart, so the control stays put either way. The guardrail holds even if a consumer passes a default-sized badge. Those classes live in the component, not in a theme file, so a theme cannot reopen the bug.

  **`Switch` carried the mirror of the same bug** and is now consistent with the other two. It used `items-center`, so a wrapping `variant="settings"` label dropped the track to the middle of the block instead of the first line, measured 28.5px off. It also rendered its label through the shared `Label`, whose `leading-none` gives a 14px line against a 16px track. It now uses its own label slot with a 16px line box, matching `Checkbox` and `Radio`. The accessible name is unchanged, because it comes from the wrapping `<label>`'s text either way. Single-line switches keep their exact height and position.

  Checkbox's and Radio's label rows moved from `items-center` to `items-start`, which is identical for a single-line label and correct for a wrapping one. `Radio`'s label stays a plain text block rather than becoming a flex row: `children` is arbitrary, and consumer layouts (e.g. `<Inline alignX="between">`) rely on filling a block-level label the way they fill any other block container.

  `WithBadge` and `LongMultilineLabel` stories for all three components pin both cases under Chromatic, each with a test asserting the control is within 0.5px of the first line's centre.

  **Breaking for external themes:** `Theme['components']['Switch']` is a `Record` with required keys, so a theme outside this repo that defines `Switch` without the new `label` slot now fails `tsc`. `Badge`'s `size="inline"` and the `badge` prop on `Checkbox`/`Radio`/`Switch` are additive.

- 80d0db2: feat(DST-1625): track `search_docs` MCP tool usage in telemetry. Events now go into a single `telemetry:events` stream with no TTL, replacing the per-day `telemetry:YYYY-MM-DD` lists, and old data is not migrated. MCP callers are identified only by an unkeyed SHA-256 of their Keycloak `sub`, while CLI events keep their locally minted `anonymousId`. `POST /api/telemetry` now charges its endpoint-wide quota only at the write step, so a throttled caller can no longer spend it. Layout, quotas and the retention decision are documented in [`docs/app/api/telemetry/README.md`](../docs/app/api/telemetry/README.md).
- 455eca2: feat(DST-1665): add selection to `<ListView>`

  `<ListView>` shipped with selection deliberately omitted: all six selection props were stripped from its public type and `selectionMode` was hardcoded to `"none"`. It now takes `selectionMode="single"` or `"multiple"`, defaulting to `"none"` so a list that does not ask for selection is byte-identical to before.

  The selection is **view state, not a field value**. Read it through `onSelectionChange`, hold it yourself, and decide when it commits. `<ListView>` has no `FieldBase` wiring, no hidden input, and no `name`, `form` or `validate`, and it will not grow them: a selection that has to submit and validate with a form is what `<SelectList>` is for. That split is what keeps two `GridList` wrappers from being redundant, now that both render a nearly identical stack of rows.

  `onSelectionChange` receives React Aria's raw `Selection` (`'all' | Set<Key>`), deliberately not `<SelectList>`'s mode-typed `onChange`, because `'all'` is meaningful for a view and unsubmittable for a field. `disallowEmptySelection` passes React Aria's default through in both modes, unlike `<SelectList>`, which defaults it to `true` in single mode for radio-group semantics. A view's selection has to be abandonable, and `true` would also disable Escape-to-clear.

  `selectionBehavior` is fixed to `"toggle"` and stays unexposed, matching `<Table>`. There is no equivalent of React Spectrum's `selectionStyle="highlight"`, so no press replaces the whole selection. Range selection is unaffected: React Aria checks <kbd>Shift</kbd> before it consults `selectionBehavior`, so <kbd>Shift</kbd>+click and <kbd>Shift</kbd>+<kbd>↑</kbd>/<kbd>↓</kbd> extend a range in `"multiple"` mode.

  **Row layout**

  The row's named-area grid gains a leading `indicator` region, so the template goes from `'label actions' 'description actions'` to `'indicator label actions' 'indicator description actions'`. The `ListView` slot union in `@marigold/system` gains `indicator` to match. Spacing rides on the cell (`me-3`) rather than a column gap, mirroring how `actions` carries `ms-3`, so with nothing in the area the `auto` track sizes to 0 and the margin does not exist.

  The indicator is centred against the whole text stack and pinned to the start of its column. Pinning matters once the column widens, which it does when a row carries an unslotted child.

  That is worth knowing when authoring: a child claiming none of the row's three regions, a `<Badge>` being the likely case, is auto-placed by the grid and lands in the indicator column, widening it so that **row's** text no longer lines up with any other row's. Nest it in `<TextValue>` or `<Description>` instead. Before selection this misplaced a badge onto its own line. Now it misaligns the list.

  **Selecting and opening a row**

  `onAction` still works alongside `selectionMode`, and which gesture a press performs depends on whether anything is selected. With an empty selection a row press, or <kbd>Enter</kbd>, opens the item, and the checkbox or <kbd>Space</kbd> selects without opening. Once anything is selected a press marks a row instead and nothing opens. <kbd>Escape</kbd> clears the selection and opening works again.

  One rough edge in that second state, measured rather than inferred: <kbd>Enter</kbd> does nothing at all. It neither opens nor toggles, so a keyboard user gets no response of any kind, where a mouse click at least marks the row. React Aria's own guidance covers only clicking and taps, so this is undocumented upstream. A story test pins all four keys.

  **Bulk actions**

  A multi-select list composes with `<ActionBar>` with no new API. The bar carries `sticky bottom-(--actionbar-offset)` in the component, so rendered inside the list's scroll container it pins itself to the bottom. Drive it with the exported `useActionBar` hook, which holds the selection, fills in the count and clear button, and measures the bar so you can reserve its height in `padding-bottom` and `scroll-padding-bottom`.

  **There is no select-all control.** The Bulk Actions pattern puts it in a header checkbox and a list has no header row to hold one, so a flow where users select every visible record still wants a `<Table>`. Tracked separately. <kbd>Cmd</kbd>/<kbd>Ctrl</kbd>+<kbd>A</kbd> does still select every row, and React Aria exposes no way to turn it off, so handle the `'all'` sentinel even in a list that shows no select-all of its own.

  **Internal**

  `SelectList/SelectionIndicator.tsx` moves to `utils/GridSelectionIndicator.tsx` and is shared by both wrappers. Nothing here was publicly exported, so this is internal naming only, chosen because three separate things share the bare name `SelectionIndicator`: `ListBox`'s, this one, and React Aria's own.

  **Documentation**

  `/components/collection/listview` gains a Selection section covering the modes, the view-state rule, the gesture switch, and the bulk-actions composition, with three new demos. The indicator is added to the anatomy. Both component pages lead with one decision test, "does the selection need to submit with the form?", with one exception named: a pick that never submits but needs a visible label, helper text, or a validation message is still a `<SelectList>`, because `<ListView>` renders none of those.

  The Pick pattern moves with it. Its "List or table" section now chooses by surface, and the people pick, a dialog that stages a selection and commits it with its own button, migrates from `<SelectList>` to `<ListView>`. The Abonnement pick stays a `<SelectList>`, being the labelled-field case.

- af745a8: fix(DST-1689): make the Table cell alignment demo render the same on server and client

  `table-cell-alignment.demo.tsx` built its `nights` and `guests` columns with
  `Math.floor(Math.random() * n)` at render time. `ComponentDemo` is a client
  component, so the demo is server-rendered and then hydrated, which ran the
  generator twice and produced two unrelated datasets. React reported a hydration
  mismatch on the first Nights cell and regenerated the whole table on the client,
  so all eight generated cells visibly swapped values after the first paint. Three
  consecutive requests to the page returned three different tables.

  The two columns now come from a fixed four-entry fixture, merged into the venue
  data by index, and the derivation moves to module scope because it no longer
  depends on anything per render. The guest counts span one, two and three digits
  and stay under each venue's capacity, so the demo makes its own point about right
  alignment better than the random values did.

  `table-appearance.demo.tsx` also rendered `<Table {...props}>`, and `AppearanceDemo`
  passes only `variant` and `size`, so that grid had no accessible name. It now
  carries `aria-label="Venues"`, matching how `listview-appearance.demo.tsx` labels
  the same shape. That was the whole source of the seven react-aria warnings the
  page logged, which fire once per render pass.

  Further console findings on neighbouring pages, same class of defect, fixed here
  rather than left behind:

  `selectlist-selectable-cards.demo.tsx` formatted capacity and price with
  `Number.prototype.toLocaleString()` and no locale argument, so it read the JS
  runtime default: en-US under Node, the viewer's own locale in the browser. That
  rendered `$1,000` on the server and `$1.000` on a de-DE client, a second
  hydration mismatch. `ComponentDemo` already pins `<I18nProvider locale="en-US">`
  to prevent exactly this, but `toLocaleString` bypasses the provider entirely.
  Both values now use `NumericFormat`, which reads the pinned locale through
  `useNumberFormatter`. The rendered text is unchanged (`$1,000`, no cents, via
  `maximumFractionDigits`), but the DOM gains a `<span suppressHydrationWarning>`
  per value. `NumericFormat` defaults to `tabular`, which suits the price and not
  the middle of a sentence, so the capacity passes `tabular={false}` and keeps the
  proportional figures the prose had before.

  The two closest copies of that code are fixed with it. `card-grid.demo.tsx`
  repeated both lines verbatim. `card-appearance.demo.tsx` rendered its price range
  as two bare `toLocaleString()` calls on four- and five-digit values, so the
  grouping separator always fired there. The range now goes through a single
  `NumericFormat` with a tuple value, which formats it through `Intl.formatRange`
  and reproduces the same en dash and spacing the hardcoded `&ndash;` produced.

  `menu-dialog.demo.tsx` wrapped each controlled dialog in `<Dialog.Trigger>` with
  the `<Dialog>` as its only child. `Dialog.Trigger` wraps its children in a
  `PressResponder` to turn a child into the trigger, and a `Dialog` never registers
  a press, so react-aria warned four times (two dialogs, doubled by StrictMode's
  effect). These dialogs are opened by the menu items, so they need no trigger at
  all: `open` and `onOpenChange` move onto `Dialog` itself, which already renders
  its own `Modal`. That is what `ConfirmationDialog` and `useConfirmation` do
  internally. Verified unchanged: both dialogs open from the menu, `slot="close"`
  still closes them, `role="alertdialog"` and the `aria-labelledby` title wiring
  survive, and Escape still dismisses.

- 8a0dc28: docs(DST-1707): disclose the AI-generated demo imagery

  The demo portraits, venue photos and illustrative filler images in the docs are AI-generated and depict fictional people, venues and events. The legal notice now says so in both its German and its English section, and the two demo data modules carry the same note so it travels with the code. `contributing.md` records the convention for new assets: no new photorealistic synthetic people or places, prefer illustration or diagram or abstract artwork, and label a photorealistic AI image if one is genuinely needed.

  No images were changed.

  [DST-1707](https://reservix.atlassian.net/browse/DST-1707)

- 7da0efe: fix(DST-1753): stop docs pages formatting numbers with the runtime locale

  Four docs pages called `toLocaleString()` with no locale, which reads the JS runtime default:
  en-US under Node, the viewer's own locale in the browser. Server and client disagreed and React
  logged a hydration mismatch. They now use `NumericFormat`, which honours the locale its demo
  wrapper pins. This finishes what DST-1689 started.

  `AppearanceDemo` and the `/examples` wrapper pinned no locale and now pin `en-US`, matching
  `ComponentDemo`. That visibly changes published `/examples` pages for non-en-US readers, who
  saw `1.000` where the rest of the site showed `1,000`.

  A `no-restricted-syntax` rule scoped to `docs/**` rejects `toLocaleString`,
  `toLocaleDateString` and `toLocaleTimeString` whenever they are called without a locale,
  whether that is no argument at all or an explicit `undefined`.

- 4b9631c: feat(DST-889): mark links that open in a new window

  A `<Link>` that opens a new window or tab now shows an external-link icon after its label plus a hidden, localized "opens in a new window" warning (WCAG G201). Targets that stay in the current window (`_self`, `_top`, `_parent`, in any casing) are untouched, and so are links that open nothing: `disabled` ones, ones with no `href`, and `download` ones, where the browser saves the file and ignores `target`.

  `target="_blank"` also defaults `rel` to `noopener`, which your own `rel` still overrides. A named window gets no default `rel`, because `noopener` makes the browser ignore the window name and open a new tab on every click instead of reusing the window. The cost is that a named window keeps a live `window.opener` handle on your page, which browsers still allow for named targets even though they severed it for `_blank`, so don't point one at an origin you don't control.

  **This is automatic and retroactive.** Every existing `target="_blank"` link gains the icon and a longer accessible name, so tests asserting an exact name need updating: `getByRole('link', { name: 'Terms' })` becomes `getByRole('link', { name: 'Terms opens in a new window' })`.

  An `aria-label` replaces a link's content in its accessible name, so the warning is appended to it rather than dropped. With `aria-labelledby` it is referenced by id instead. That also fixes the `master`/`admin` access label, which an `aria-label` used to swallow.

  There is no `external` prop and no opt-out. Deriving from `target` keeps the API unchanged and makes the indicator reliable, since an opt-in prop gets forgotten and a missing icon reads as "this one stays here". If a link should not carry the icon, do not force the new window.

  **Theme:** `master` and `admin` render slightly differently. They coloured every descendant `svg` with the access token, which would have painted the new-tab glyph too, so `AccessIcon` now carries an `access-icon` class for the theme to select instead. `Menu`'s `master` and `admin` items moved to that same selector. Nothing renders differently today, because an access item's only glyph is the access one, but a consumer icon dropped into such an item no longer picks up the access colour. They also placed their icon with `inline-flex items-center gap-1`, which puts a trailing icon beside a wrapped label instead of after its last word. Both icons are now inline and sized in `em`, so they follow `size="small"` instead of staying at 16px.

- 841f5e8: chore(deps): port the prop-table transform to fumadocs-typescript 5.4.0

  `fumadocs-typescript` 5.4.0 swaps its extraction API from `ts-morph` to the native TypeScript 7 compiler API, so the `transform` callback now receives `typescript/unstable/sync` objects instead of ts-morph ones. `docs/lib/auto-type-table-transform.ts` is ported to match:

  - `propertyType.getText()` becomes `checker.typeToString(type, undefined, NoTruncation | UseFullyQualifiedType)`, which prints the same `import("/path").Alias` provenance the alias regex reads.
  - The `Wrapper['key']` declaration walk now resolves the node handles on `Symbol.declarations` against the project and follows aliases through `checker.getAliasedSymbol`.

  `ts-morph` is no longer a `@marigold/docs` dependency.

  All 148 prop tables still build, and 9027 of 9053 entries keep a byte-identical `simplifiedType`. The 26 that move are union members reordered by the TypeScript 7 checker, which sorts them alphabetically rather than keeping declaration order, so `SpacingTokens | Scale` now reads `Scale | SpacingTokens`. The same reordering accounts for 446 changes to the expanded `type` shown on row expand. Six `children` props inherited from react-aria-components lose their description, and `{@link SelectValueDetails}` in the `renderValue` description of `Select` now resolves to `SelectValueDetails`. Both come from the upstream doc-comment extraction rather than from this transform.

  Without the port the transform throws on every property. `build:types` catches that per table, so the build would have written an empty `props.json` and dropped every prop table from the site without ever failing.

- 30ecf9d: docs(DST-1719): document the single-thumb form of the Slider `thumbLabels` prop

  The prop was only described under "Ranges", so the single-thumb string form was undocumented even though a thumb label is the only way to say what a single-thumb slider's value refers to. Adds a "Labelling the thumbs" section covering both forms, with a demo showing each.

  Also drops `thumbLabels="price"` from the two filter examples. Both sit on a single-thumb slider already labelled "Max. Price", so now that a string label applies to the whole thumb they would announce "price Max. Price", which is the redundancy the new section tells readers to avoid.

- 39072e8: Prose style is now enforced rather than remembered. Vale runs over the docs site, the
  changesets and the published READMEs, wired into the pre-commit hook and a CI check, with
  the rules in `.vale/styles/Marigold/` and the writing guidance in `CLAUDE.md`.

  Three rules block CI: no em dashes, no semicolons in prose, and no en dash asides. Table
  cells are exempt, because there an em dash is a legitimate "not applicable" marker, and
  ranges keep the en dash so quoted component output stays accurate. All existing violations
  are rewritten in this change, so the check starts green.

  The en dash rule matches only the aside form (a letter, a spaced en dash, then a lowercase
  letter). German uses a spaced en dash where English uses an em dash, which makes it an easy
  slip, but a range reads as digits or a capital around the dash and stays legal.

- 95821ea: fix(DST-1790): restore type to select and selection announcements in tables

  A row's text value comes from its `rowHeader` cell, and it is what type to select
  matches and what a screen reader reads when a row is selected. React Aria reads it
  from the cell's content when that content is a plain string. `Table.Cell` always
  handed React Aria a render function instead, so the check could never pass, and
  every row in every table came out with an empty text value unless its author
  wrote a `textValue` by hand.

  `Table.Cell` now derives `textValue` from string and number content, with no
  change at any call site. Typing a few characters moves focus to the matching row,
  and selection is announced with something useful.

  `Table.EditableCell` derives its name the same way, from the display content it
  shows when it is not being edited, and it accepts a `textValue` of its own for the
  first time.

  Content that is not plain text still cannot be read, so such a cell states its own
  `textValue`. That prop was always accepted and is now documented, and in
  development a row header cell that needs one and does not have it logs a warning.
  An explicit `textValue` on `Table.Cell` or `Table.Row` continues to win.

  Worth knowing when you write one by hand: type to select matches from the start of
  the value, so lead with what someone would actually type. `"Jane Doe"` is findable
  by name, while `"4711 Jane Doe"` is findable only by its number.

- Updated dependencies [d7cf7e4]
- Updated dependencies [741774f]
- Updated dependencies [455eca2]
- Updated dependencies [455eca2]
- Updated dependencies [455eca2]
- Updated dependencies [455eca2]
- Updated dependencies [86f5901]
- Updated dependencies [9a77767]
- Updated dependencies [d816f21]
- Updated dependencies [165377c]
- Updated dependencies [23a7323]
- Updated dependencies [4b9631c]
- Updated dependencies [ee811e1]
- Updated dependencies [d5f277a]
- Updated dependencies [ea092c1]
- Updated dependencies [8ba1cc4]
- Updated dependencies [7ef7733]
- Updated dependencies [95821ea]
- Updated dependencies [30ecf9d]
- Updated dependencies [0c56a11]
- Updated dependencies [2780c9f]
- Updated dependencies [2fc0951]
  - @marigold/components@18.2.0
  - @marigold/theme-rui@6.2.0
  - @marigold/system@18.2.0
  - @marigold/icons@2.0.2

## 18.1.0

### Patch Changes

- 1dfe461: feat(DST-1489): add non-form interactive list component

  Adds `<ListView>` and `<ListView.Item>`, a non-form list built on React Aria's `GridList`/`GridListItem` for rows the user operates in place — dismissing with a `<Button>`, opening a per-row `<ActionMenu>`, or following a link — without leaving the page. Unlike `<SelectList>`/`<Select>`/`<ListBox>`, `<ListView>` has no selection, no hidden input, and never becomes a submitted form value.

  A row is a named-area grid — `'label actions' 'description actions'` — so every region names the cell it wants instead of counting columns and rows. Row content is authored with Marigold's slot-aware components (`<TextValue>`, `<Description>`, `<Title>`), and each of them claims its cell through slot context, so text still lands correctly when it's wrapped in a fragment, behind `memo()`, or inside a consumer's own component. A bare string child is wrapped as the row's text value; to emphasise part of a line, nest `<Text as="span">` inside `<TextValue>`/`<Description>`. A row carries one `<Description>` — it takes inline markup, so several facts go on one line.

  Trailing controls claim their cell through Marigold's `ButtonContext` and inherit the row's `ghost` cascade, the same mechanism `<Panel.Header>` and `<SelectList.Option>` use. A row with more than one control **must** wrap them in a `<ButtonGroup>`: each control reads the same context and would otherwise be placed in the same cell. A dev-only warning catches that at authoring time. The trailing cell takes Button-family controls only; trailing badges, pills or timestamps have no slot yet.

  `<ListView.Item>` forces any nested `<Title>` to render as a `<span>` instead of a real heading, so a list of rows never emits one document heading per row.

  The list is flat (divider lines only) and draws no surface of its own, the way `<Table>` does — a framed list nested in a container that already draws a surface is a ring inside a ring. A standalone framed list is `<Card><ListView /></Card>`.

  This closes the gap between `<List>` (presentational, no roles), `<ListBox>` (selection only — forbids focusable controls inside a row), `<SelectList>`/`<Select>` (form fields), `<Table>` (tabular), and `<Menu>` (commands that close on activation). The motivating consumer is the Popover notifications panel (DST-1485), and the docs cover a second must-support scenario: a resource list with a per-row action menu.

  v1 is intentionally minimal: no selection, no bulk-action bar, no async loading, no drag-and-drop, and no leading media. Leading icons and images need slot-aware icon/image components so placement doesn't depend on authoring order, which is tracked separately along with the rest of the follow-ups (selection ships together with a bulk-action bar, building on DST-1487).

  **Documentation**

  New `/components/collection/listview` docs page: anatomy, appearance, a "which list?" decision guide, the must-support demos, accessibility notes (including the `<Title>`-as-span caveat), and cross-links to `<List>`, `<ListBox>`, `<SelectList>`, `<Table>`, and `<Menu>`.

- 19474cf: docs(DST-1703): migrate the Link, LinkButton, Tag, Badge and List anatomy diagrams to inline SVG, and describe their annotated parts
- b924fc6: docs(DST-1703): migrate the Calendar, DateField, DatePicker and TimeField anatomy diagrams to inline SVG, describe their annotated parts, and add the missing RangeCalendar anatomy
- e5b29a5: docs(DST-1703): migrate the Autocomplete, Checkbox, FileField, NumberField, Radio, SearchField, Slider, TagField and TextField anatomy diagrams to inline SVG, and describe their annotated parts
- 75036b1: docs(DST-1703): migrate the Accordion, Breadcrumbs, Pagination, Tabs and TopNavigation anatomy diagrams to inline SVG, and describe their annotated parts
- cbc9ab5: docs(DST-1703): migrate the ContextualHelp, Dialog, Toast and Tooltip anatomy diagrams to inline SVG, and describe their annotated parts. With this, docs/public/**/_-anatomy._ no longer exists.
- e897384: fix(DST-1673): keep example tables readable when they outgrow their container

  Example tables declared no column widths, so every column fell back to
  react-aria's 75px default. In the examples shell a 768px viewport still gives
  the sidebar 352px, leaving 401px for content, which pinned all five columns of
  `/examples/users` at that floor and let the nowrap name-and-email cell paint
  146px over the Title column.

  Columns now carry widths (a fraction plus a floor for the flexible ones, a
  fixed width for the predictable ones), and the users, dashboard and report
  tables sit in `Scrollable`, so they scroll instead of overlapping. The picker
  dialog's table already scrolled and only gains the widths. On the dashboard
  that scroll container also stops the activity table inflating its panel, which
  is what could wrap the 2:1 pair before `collapseAt` asked for it.

  The filter table gets fraction-only widths and no floors. It cannot have a
  `Scrollable` of its own yet, because its `actionBar` overlay renders inside
  `Table` as `sticky bottom-…` and an outer wrapper would re-anchor it. Since a
  static width also becomes that column's floor, floors on eleven columns would
  push the table past its container at 1440px with nothing to scroll. Fractions
  leave the floor where it already was, so the table keeps filling its container
  at desktop width, where the name cell no longer overlaps, and narrow viewports
  stay as they are until `Table` can own that scroll container itself.

- Updated dependencies [1dfe461]
- Updated dependencies [c7b5c1d]
- Updated dependencies [17f9158]
- Updated dependencies [148ef97]
- Updated dependencies [1dfe461]
- Updated dependencies [1dfe461]
- Updated dependencies [1fd3f85]
- Updated dependencies [ce2720e]
- Updated dependencies [eeb0a29]
- Updated dependencies [f2dff15]
- Updated dependencies [4a18a38]
- Updated dependencies [e41e633]
  - @marigold/components@18.1.0
  - @marigold/theme-rui@6.1.0
  - @marigold/system@18.1.0
  - @marigold/icons@2.0.1

## 18.0.0

### Major Changes

- b7122c0: refa([DST-1324]): **Breaking change**: Rename Inset's `space`/`spaceX`/`spaceY` props to `p`/`px`/`py`

  The padding props on `Inset` are renamed to align with `Panel`'s existing API, so that across the design system `space` always means **gap between children** and `p`/`px`/`py` always mean **inner padding**. Previously, `space` carried two different meanings depending on the component, which was a source of confusion.

  **Migration:**

  | Before                            | After                     |
  | --------------------------------- | ------------------------- |
  | `<Inset space="…" />`             | `<Inset p="…" />`         |
  | `<Inset spaceX="…" spaceY="…" />` | `<Inset px="…" py="…" />` |

  The discriminated union shape is unchanged: `p` is mutually exclusive with `px`/`py`. Token vocabularies are unchanged (`InsetSpacingTokens` for `p`, `PaddingSpacingTokens` for `px`/`py`).

- b7122c0: refa([DST-1549]): **Breaking change**: Rename compound member `Tabs.TabPanel` → `Tabs.Panel`

  `Tabs` now exposes `.List`, `.Item`, and `.Panel`, so every compound member follows
  one predictable naming rule. `<Tabs.TabPanel>` is removed (hard rename, no deprecated alias).

  **Migration:**

  | Before                   | After                 |
  | ------------------------ | --------------------- |
  | `<Tabs.TabPanel id="…">` | `<Tabs.Panel id="…">` |

- b7122c0: refactor([DST-1283]): **Breaking Change** — Remove `<Multiselect>` (and the `react-select` dependency) from `@marigold/components`.

  Use `<TagField>` instead.

- b7122c0: refa([DST-1162]): **Breaking changes**: The `Card` component has been refactored into a compound component pattern.

  **What changed:**
  - The previous prop-based API (`padding`, `space`, etc.) has been removed.
  - Content must now be composed using explicit sub-components: `Card.Header`, `Card.Body`, `Card.Footer`, and `Card.Preview`.
  - A `CardContext` is now required — sub-components will throw an error if used outside of a `<Card>`.

  **Migration:**

  ```tsx
  // Before
  <Card>
    <SomeContent />
  </Card>

  // After
  <Card>
    <Card.Header>Title</Card.Header>
    <Card.Body><SomeContent /></Card.Body>
    <Card.Footer>Actions</Card.Footer>
  </Card>
  ```

### Minor Changes

- b7122c0: feat(DST-1446): `marigold search` to find components by docs content

  Adds `marigold search <query>`, which ranks components by matching the query against their docs content (title, description, section headings, and section prose), not just the component name. This collapses the "list → guess → docs → retry" discovery loop (3 to 5 calls) that AI agents run today into a single ranked, snippet-bearing, deep-linked result.

  - **CLI:** new `loadSearchIndex()` / `searchComponentDocs()` library functions and a `search` command wrapping them, with `--limit`, `--format markdown|json|plain`, `--fresh` and `--offline` (reusing the existing cache and `sanitizeRemote` — no new dependencies). Scoring weights title ×3, description ×2, each matching heading ×2, and each matching section snippet ×1. Tab completion and telemetry cover the new command. No-match exits 0 (`[]` for `--format json`).
  - **Docs:** `build-manifest.mjs` now also emits `public/component-search.json` — a content index over the component MDX (per-component `headings` plus prose-bearing `{ heading, snippet }` sections, with JSX/imports/code-fences stripped). It is written after `manifest.json` so a content-index bug can never block the manifest that `list`/`docs` depend on.

- b7122c0: refa([DST-1298]): Refactor Divider component: API, styling, and docs

  We fixed the vertical orientation of the divider, which previously didn't work.
  Added new Divider stories and updated the Divider docs.

- b7122c0: docs(DST-1198): add Fetching and Mutations pattern for `@tanstack/react-query` + Marigold

  Adds a new `Data` pattern group with a `Fetching and Mutations` page covering hook encapsulation, centralized query keys, the `isLoading` vs `useIsFetching` loading taxonomy, error handling and retries via `throwOnError` with an error boundary, toast feedback, optimistic updates, and destructive confirmation with `useConfirmation`. It also points to React Server Components and Server Actions as the alternative paradigm.

  The `/examples/filter` reference app now fetches from a real stateless `/api/venues` route handler: search, filter, sort and pagination run on the server, the query key is derived from the existing URL (nuqs) state, and rows can be deleted with confirmation and optimistic updates. Deletions are tracked per visitor on the client so the demo stays isolated and resets on reload.

- b7122c0: feat: add MCP server for semantic search over Marigold docs

  Adds an MCP (Model Context Protocol) server at `/mcp` that lets AI coding assistants (Claude Code, VS Code Copilot, etc.) semantically search the Marigold documentation. An ETL pipeline (`pnpm build:embeddings`) chunks the MDX docs and generates vector embeddings via AWS Bedrock Titan v2, served via Streamable HTTP transport with Keycloak-authenticated access.

  [DST-1166](https://reservix.atlassian.net/browse/DST-1166)

### Patch Changes

- b7122c0: feat([DST-1134]): add `<RangeCalendar>` component (alpha)

  Adds a new `<RangeCalendar>` for selecting a contiguous or non-contiguous date range, built on react-aria's `<RangeCalendar>` with Marigold conventions (`disabled`, `readOnly`, `error`, `dateUnavailable`, `allowsNonContiguousRanges`). Supports up to three side-by-side months via `visibleDuration`, stacking vertically below the `sm` breakpoint; the same responsive stacking now applies to multi-month `<Calendar>` for parity. `description` and `errorMessage` route through `<FieldBase>` so the help/error UI matches the rest of the form-component family (TriangleAlert icon + HelpText container). Ships as an alpha component with a stub docs page under the form section.

  [DST-1134](https://reservix.atlassian.net/browse/DST-1134)

- b7122c0: refactor: adopt `Sidebar.Nav` `current` prop in demos and stories

  Replaces the hand-rolled `active={currentPath === '/...'}` pattern across Sidebar and AppLayout demos (documentation) and the `AppLayout` Storybook story with the new `current` prop on `Sidebar.Nav` (shipped in DST-1322 / #5306). The order-detail demo additionally leverages the new prefix-match semantics, so `/orders/:id` routes automatically highlight the `/orders` nav item without a regex fallback.

  No consumer-facing package behavior changes — only demos and an internal story.

- b7122c0: feat(DST-876): add Card usage guidelines

  Renames the `Card.Preview` slot to `Card.Media` across components, theme, and docs. This is a breaking change: consumers using `<Card.Preview>`, the `data-card-preview` selector, or the `preview` theme slot key must migrate to `Card.Media`, `data-card-media`, and the `media` slot key respectively.

  Adds a "Usage" section to the Card docs covering when to use cards, media slot guidance.

- abd4942: fix(DST-1676): derive the token overview's contrast matrix from the theme instead of a copied palette

  The matrix hand-copied all 11 charcoal rungs and the palette hue into the demo and recomputed the published WCAG and APCA numbers from that literal. Nothing linked it to `tokens.css`, so a rebrand would have left the documented contrast numbers reporting the old palette, with no test to catch it. The numbers designers cite when judging a pairing are exactly the ones that must not be able to drift.

  The demo now measures the palette instead. Hidden probes painted with `var(--color-charcoal-*)` are read back through a 1×1 canvas, which is what resolves the authored `oklch()` down to the sRGB the contrast math needs, and it keeps working if the palette ever moves to a different color space. The swatch grid paints from the same custom properties, so it is correct on the first frame without JavaScript, and only the score badges wait for the measurement. If the palette cannot be read the demo says so and leaves the badges blank rather than publishing zeroes, keeping the swatch grid that needs no measurement.

  It also fixes the matrix's pinned first column, a defect that predates this change. No header cell painted a background, so the swatches scrolled visibly behind the row labels and, on a dark page background, the column labels sat at 3.4:1 on the page that documents contrast. The corner cell was not pinned sideways with the column it heads, so it scrolled out of the port and clipped mid-word. Every header cell now carries the surface fill, and the pinned column paints its edges as inset shadows because collapsed borders belong to the table and stay behind when a cell is pinned. The header row also carried a `top` offset that pinned nothing, since the scroll wrapper is constrained horizontally only, and that dead offset is gone rather than left to read as a feature. The header cells gained `scope` and the table an accessible name, so a screen reader announces both rungs before a cell's numbers. The unreadable-palette message arrives after hydration, so it is announced from a live region that was already mounted, and the table points its description at it, because blank badges announce as nothing.

  Note this fixes the matrix's inputs, not its algorithms. The APCA figures are still the simplified approximation the demo has always used and will not match a dedicated APCA tool.

  Measuring also costs the numbers their place in the server-rendered HTML, since they now arrive on the client. The markdown export is unaffected, because file-based demos were never inlined into it.

  The local `oklchToRgb` helper is gone with the literal it served. The WCAG and APCA helpers are unchanged. The prose no longer asserts the palette hue, and the `soft` token's documented value now mirrors the relative color syntax the theme actually declares rather than restating a resolved hue.

- b7122c0: Add unified demo app at `/examples` that consolidates all pattern demos (filter, form, inventory) alongside a full app-shell example. A shared shell layout renders the sidebar, breadcrumbs, and section switcher from a single navigation tree; each example page links back to its corresponding pattern guidelines. Removes all standalone pattern pages in favor of colocated demo routes.
- 3352765: feat(DST-1692): add consent banner, Impressum and privacy notice to the docs site.

  **What changed:**

  - New `/impressum` and `/datenschutz` routes. Both carry a German (authoritative) and an English version, each wrapped in a `lang`-scoped `<section>` so screen readers switch voice (WCAG 2.1 AA 3.1.2); the English translation nests one heading level below the German so each page keeps a single `<h1>`.
  - The prose lives in `legal/*.mdx`, rendered by those routes. It sits outside `content/` on purpose: the docs collection globs all of `content`, so anything there would join the page tree, sidebar, search and MCP index.
  - A consent banner gates Vercel Web Analytics. Nothing is loaded until consent is granted, the choice is stored in `localStorage`, and the footer's "Cookie settings" link reopens the banner — with focus management, Escape and a close button.
  - `SiteFooter` is wired into the docs, home, legal **and** `/examples/*` layouts, so the legal links are reachable from every public route.

  **Why:**

  § 5 DDG and Art. 13 GDPR apply to the site, and analytics needs an opt-in that can be withdrawn as easily as it is given.

  **Impact:**

  - The banner only appears on the production deployment, or wherever `NEXT_PUBLIC_CONSENT_BANNER=1` is set — including a preview, so Legal and the DPO can review it as it ships.
  - Both legal pages are **drafts** pending Legal / DPO review and release.

- b7122c0: fix(docs): make MCP and embedding env vars optional so `pnpm build:docs` works locally without `AWS_BEDROCK_*`, `OIDC_*`, or `BLOB_READ_WRITE_TOKEN` set. Also corrects the `claude mcp add marigold-docs` snippet to use the positional URL argument instead of `--url`.
- 6497037: fix(DST-1687): key the prop-table cache on the lockfile

  `docs/scripts/build-types.ts` caches each `<AutoTypeTable>` extraction under
  `.next/cache/`, which Vercel preserves across deploys. But fumadocs-typescript
  derives its cache key from the component source file only
  (`path:name:content:version`), never from the `.d.ts` files the props are
  inherited from. A dependency bump that changes an inherited prop set therefore
  leaves every component whose own source did not change serving its pre-bump
  props — indefinitely, because nothing ever invalidates the entry.

  That is not hypothetical: `keyboardNavigationBehavior` has been missing from the
  `<Table>` prop table since react-aria-components moved 1.19 → 1.20 (#5699).
  `Table.tsx` last changed the day before that bump, so its cache entry stayed
  valid while the prop it should surface arrived via `react-stately` 3.49.0.

  The cache directory is now salted with a hash of `pnpm-lock.yaml`, so any
  dependency move retires the whole generation, and superseded generations are
  pruned so the Vercel cache does not grow without bound. A warm rebuild still
  takes under a second; a cold one takes ~30s.

- b7122c0: docs: remove dash punctuation and semicolons from documentation prose

  Rewrites em-dash and en-dash punctuation and prose semicolons across the
  component, foundation, and pattern docs into plain sentences for easier
  reading. Numeric ranges now read as "N to M". Example strings that show
  literal component output (date and number range formatting, filter chip
  labels) keep their en-dash because it represents real output.

- b7122c0: Improve spacing between sidebar navigation sections for better visual separation.
- b7122c0: fix: redesign Do/Don't guideline cards to match fumadocs

  Replaces the legacy Do/Don't design with a tinted card layout that uses fumadocs design tokens (`--color-fd-success`/`--color-fd-error`) and `lucide-react` icons. Adds proper dark mode support, which was previously broken due to hardcoded light-mode colors.

  [DST-1348](https://reservix.atlassian.net/browse/DST-1348)

- b7122c0: docs(DST-1383): add the Bulk Actions pattern

  New user-input pattern page documenting how to let users select many records in a collection and act on all of them at once, built by composing existing Marigold components (`<Table>` selection, `<ActionBar>`, `<Dialog>` via `useConfirmation`, `<Drawer>`, `<Toast>`). Covers the full flow in build order: when (not) to use the pattern, structure, choosing actions, selection and its visible-scope boundary, direct actions, confirming destructive actions, multi-field bulk edit, progress feedback, and result/partial-failure handling. Includes an anatomy diagram, seven inline demos, Do/Don't guidance, an accessibility section, and an implementation section with the load-bearing practices (derive the acted-on set once, clear selection on scope change, keep failed records selected, re-key the bulk-edit form).

  [DST-1383](https://reservix.atlassian.net/browse/DST-1383)

- b7122c0: docs(DST-1384): add the Bulk Actions working example

  New full-page example at `/examples/bulk-actions` that wires the whole bulk-actions pattern together as one real product surface: a paginated, searchable events table with page-bounded selection, a floating `ActionBar` (Publish, Edit, Export, overflow menu, Delete), direct publish with a deterministic partial-failure path whose failed records stay selected and are fixable via the bulk-edit `Drawer` (mixed values, explicit price opt-in, re-keyed per selection), a destructive confirm `Dialog` with count and reservation impact, button-loading and running-count progress, and toasts for every outcome. Backed by a stateless `/api/events` route plus a `/api/events/bulk` authorizer; all session changes are client-owned and ride along in the query key, so filters always see the visitor's world. Search, status filter, and page persist in the URL via nuqs. The pattern page's `DemoLinks` now resolves and its "in progress" callout is gone.

  [DST-1384](https://reservix.atlassian.net/browse/DST-1384)

- b7122c0: docs(DST-1405): document the Marigold CLI on the docs site

  Adds a new **CLI** page under Getting Started (`/getting-started/cli`). The single page covers installation (npm / pnpm / npx), usage with AI agents, every command (`docs`, `list`, `examples`, `init`, `completion`, `telemetry`) with flags and examples, and configuration (environment variables and per-OS cache / config locations). Content mirrors `packages/cli/README.md`.

  Cross-links were added from the Installation page (`marigold init` as a faster setup path) and the Usage with AI page (the AI-agents section of the new CLI page).

- 2b9df4c: docs(DST-1427): rework the `EmptyState` page and fix seven dead links

  The docs gain an Actions section, which the component had nothing on before. It maps the action's role to a Button variant and states the one-primary rule for the case where an empty state stands in for a page's content but the `Page.Header` above it already owns the page's primary action. Button's Surface actions section now names the components that reset the button cascade, since its "you rarely need to set a `variant` yourself" advice does not hold inside them.

  The Anatomy section moves to the current convention. A themed inline `EmptyStateAnatomy` SVG replaces the static `emptystate-anatomy.jpg`, so the diagram follows light and dark mode instead of being a baked-in light-mode raster, and the section gains the labelled-parts list every other anatomy has.

  Also fixes seven dead links found while cross-referencing these pages. The app frame pattern pointed `EmptyState` at `/components/feedback/empty-state`, and the Button docs named a `ButtonLink` component at `/components/actions/button-link`, linked `SelectList.Option` to `/components/form/select-list`, and sent the `useActionState` callout to `/patterns/user-input/form-implementation`. That last route was dead in two more places, both in the recommended libraries list. All of these routes 404. They are now `/components/content/empty-state`, `LinkButton` at `/components/actions/link-button`, `/components/form/selectlist`, `/patterns/user-input/forms#async-forms-with-useactionstate`, and `/patterns/user-input/forms` plus `/patterns/user-input/forms#validation` for the two library references. The seventh, the spacing page's link to `/components/overlay/tray`, has no page to point at because `Tray` is not documented, so it drops the link and keeps `Tray` as plain code.

- b7122c0: docs(DST-1434): promote the Filter pattern to beta. Restructures the guidance into task-focused chapters (choosing filters, filter types, applying, designing options, scaling up, filter state, small screens, accessibility, implementation), reframes the SegmentedControl as a scope switch, bases date quick filters on the built-in DateRangePicker presets, makes panel grouping thematic, and documents the draft preview. The reference implementation gains quick filters, a searchable city filter, an availability date range filter, live option counts, and a result-count preview on the Apply button.
- b7122c0: docs(DST-1465): position Card among Collection components and link out to alternatives

  Reframes the Card docs to lead with Card's Collection identity. Adds a `Card vs Table` in-category comparison with a new `CardVsTableMockup` illustration, a `When the content isn't a collection` section pointing to Panel, Stack, and Tiles, and a top-level `Alternative components` section that links out to the right component for each case.

- b7122c0: docs(DST-1474): write the ActionBar component documentation

  Replaces the boilerplate ActionBar page with full, use-case-driven documentation: an intro that frames it as a bulk-action toolbar for the current selection in a collection, an anatomy diagram, Do/Don't guidance, and three demos (bulk actions in a `<Table>` via the `actionBar` render prop, bulk editing through a `<Drawer>`, and driving the bar from custom selection state outside a Table). Adds an accessibility section covering the labelled toolbar, the live-region announcement, Escape-to-clear, and focus restoration.

  [DST-1474](https://reservix.atlassian.net/browse/DST-1474)

- b7122c0: docs(DST-1487): move ActionBar docs from "Actions" into the "Collection" section

  `<ActionBar>` is the floating toolbar of bulk actions for the current selection in a collection, not a generic action primitive. Its docs page moves from `components/actions/actionbar` to `components/collection/actionbar`, sitting alongside `Table`, `Card`, and `Tag`.

  - The page description and intro are reframed around the collection/bulk-selection context, and a `Related` section now links back to `Table` and `Button`.
  - Internal links in `ActionButton`, `ActionGroup`, `Button`, and `Drawer` are repointed to the new path. Historical release-note links are left untouched.

- b7122c0: docs(DST-1532): add the Pick pattern with demos and a working example

  New user-input pattern page documenting picking: finding records in a collection and committing them as a set, the counterpart to filtering, which narrows a view in place. Covers the Filter-vs-Pick distinction, a surface spectrum that scales to collection size (inline multi-select, a searchable `<TagField>`, a `<Dialog>`, and a routed page as the exception), and the load-bearing practices: preserve staged selections while search and filters narrow the list, bound the selection and name the outcome in the commit button, keep the staged set visible as a removable `<Tag.Group>` rail, and narrow rather than paginate large or async collections. Ships four inline demos (`<TagField>`, a multi-select `<Table>` dialog, a `<SelectList>` variant, and an on-page filter-select-act signpost) plus a full `/examples/pick` example: a `size="fullscreen"` dialog that picks from about fifty venues into a report that owns the committed set. Cross-references the pattern from the Filter and Table Records pages.

  [DST-1532](https://reservix.atlassian.net/browse/DST-1532)

- b7122c0: docs(DST-1543): document `marigold migrate` on the CLI page

  Adds a `marigold migrate` section to `/getting-started/cli`, alongside the other commands: what the codemods cover (theme slot restructures and baseline swaps, application-code renames, report-only design-token checks), the optional version and path positionals, the `--dry-run` and `--only` flags, and the safety model (warnings instead of guesses, idempotent runs, the typecheck as the completeness check).

- b7122c0: docs(DST-1570): add v18 migration guide (`MIGRATION-v18.md`)

  An exhaustive, agent-consumable guide for upgrading a consuming app from Marigold 17 to 18. Root-level Markdown file, split into Section A (app developers) and Section B (custom theme authors). Every breaking change lists what changed, a before→after, why, and gotchas, tagged `[auto]`/`[flagged]`/`[manual]`/`[adopt]` so it composes with the `marigold migrate v18` codemod. Linked from the v18.0.0 release notes.

- e0f9c05: fix(DST-1647): honor the router's `useHref` in sidebar links

  `Sidebar.Item` and `Sidebar.RailItem` rendered the raw `href` prop straight onto
  their anchor, which shadowed the value produced by `RouterProvider`'s optional
  `useHref`. Applications served from a prefix, such as a Next.js `basePath`, ended
  up with sidebar markup pointing at an unprefixed URL, so middle click and "copy
  link address" resolved to the wrong page. Both components now render the
  transformed href and keep handing the unprefixed path to `navigate`, matching how
  React Aria's own `useLink` behaves. Consumers that do not pass `useHref` see no
  change, because the default leaves the href untouched.

  The `RouterProvider` docs now cover `useHref` next to `navigate`, and the
  component gained a matching Storybook story and prop description.

- b7122c0: docs(DST-1651): expand the Pick pattern guidance, examples, and commit-button behavior

  Rounds out the Pick pattern docs (`/patterns/user-input/pick`) and its example (`/examples/pick`).

  **Commit button stays active.** Aligns the pattern with the Button page's "avoid disabled buttons" guidance. The commit button no longer disables when the staged set is empty or below the minimum. Pressing it refuses the commit and reveals a `<SectionMessage variant="error">` at the top of the surface that says what is still needed and announces itself to assistive technology, instead of a disabled control that gives no reason and drops out of the keyboard tab order. Applies to the guidance text and all four commit examples (the fullscreen example plus the dialog, select-list, and inline abonnement demos).

  **"Naming the commit button" section.** Promotes the commit-button label guidance into its own section. The button names its outcome with the host task's own verb ("Add venues", "Assign users", "Save venues"), never a generic label. The staged count is status that lives on the removable-tag rail. The label may echo it ("Add 3 venues") when it stays short and mirrors the trigger, and stays a bare verb when the label would run long or a min or max applies. Names the labels that do not fit a commit: "Next", "Continue", "OK", "Done" (multi-step words), "Filter" (the wrong mechanism), and "Save" for a discardable result.

  **"Selection limits" section.** Promotes the terse "Bound the selection" bullet into its own subsection. States the rule up front in helper text ("Pick at least three", "Choose up to seven") and keeps a live count in the staged-tag rail ("Staged (3 of 5)"). A minimum is checked on press and surfaces the message rather than disabling the button. A maximum makes the ceiling visible, disables the unchecked rows once reached and says why, and keeps deselection free so the user can swap a pick.

  **In-page date-pick demo.** Adds a second stay-on-the-page example to "Choose the surface by collection size": assembling a season subscription (an Abonnement) from concert dates without a dialog, over a `<SelectList>` with sold-out entries disabled and a running count beside a verb-only commit.

  **Faceted example filters.** The `/examples/pick` venue picker's Type, Region, and Status filters now reference one another. Each option carries the count it would yield under the other active filters and the search ("Bavaria (3)"), options that would return nothing are disabled, and the current value is never disabled so a filter can always be changed back. Counts derive from the same predicate that filters the table, so they never disagree.

  Docs-only.

  [DST-1651](https://reservix.atlassian.net/browse/DST-1651)

- 6497037: docs(DST-1687): document the data-entry grid pattern

  Extends the table record management pattern from three options to four with the
  data-entry grid — a `<Table>` of always-on form controls with
  `keyboardNavigationBehavior="tab"` — and restructures the Table component page's
  editing guidance into `Editing`, covering editable cells and the grid side by side.

- b7122c0: feat(DST-1574): surface example apps in the docs ⌘K search

  The interactive example demos are now discoverable from the docs command menu. Typing an example's name — or just "example" — lists the standalone demos (App Shell, Filter, Event Form, Settings Form, Auto-Save Settings, Inventory) as "Example: …" quick actions. Internal screens of a larger demo (e.g. the App Shell's Billing/Users/Teams pages) are intentionally not surfaced as separate examples.

- b7122c0: fix(DST-1434): ship nested example sources in the examples registry

  `build-examples.mjs` collected only the top level of an example folder, so any
  example keeping code in a subdirectory shipped importers without their imports.
  The `filter` payload carried 7 files while all six of its key files import from
  `./hooks/…`, and `bulk-actions` was missing 8 of its 16 — snippets that could
  not be built by whoever copied them. The walk is now recursive, with paths
  POSIX-relative to the example root so they match the import specifiers, and
  `key_files` may point into a subdirectory.

  Also completes the `filter` sidecar so its copyable snippet typechecks: the
  `@/lib/data/venues` stub was missing `venueCities`, `MAX_CAPACITY`, `MAX_PRICE`,
  the `Venue` type and the `nextAvailable` field, and `@/lib/data/venues-query`
  had no stub at all despite being imported by a key file. `peer_deps` gains
  `@internationalized/date`, `@tanstack/react-query` and `react-error-boundary`,
  and drops `zod`, which nothing imports.

  The scripts/ tests that guard this were never running: `docs/vitest.config.mjs`
  and `docs/vitest.config.ts` both existed, vitest resolved the latter, and its
  `include` covered only `app/` and `lib/`, so `pnpm --filter @marigold/docs test`
  passed on an empty selection. The two configs are merged into one.

- b7122c0: docs(DST-1382): expand Drawer documentation with use cases and decision framework

  Rewrites the Drawer docs to lead with a defining principle (supplementary, in-context, light task; non-modal on desktop), adds a decision framework (Drawer vs Dialog, routing to a page instead), and documents six canonical use cases: detail-row inspection, quick edit/create from a list, filter panel, comments and activity, contextual utility, and multi-field bulk edit. New demos illustrate the table-row inspection, comments/activity, and Table+ActionBar bulk-edit patterns. Filter pattern moved to a `## Related` section.

- b7122c0: docs(DST-1308): consolidate icon documentation onto the Iconography page

  Merge the former `/foundations/icons` and `/components/content/icon` pages into `/foundations/iconography` so principles, catalog, and engineering API live in one place. The new `Using icons in code` section covers installation, importing, sizing, color (`currentColor` + `className` recommended; `color` prop is literal CSS), filled brand icons, and accessibility (auto `aria-hidden`).

  ## Migration table

  Old names from the legacy `@marigold/icons` set and their Lucide replacement. Names marked _custom_ are retained brand icons that still ship from `@marigold/icons` directly.

  ### UI

  | Old             | New                |
  | --------------- | ------------------ |
  | Add             | `Plus`             |
  | ArrowDown       | `ArrowDown`        |
  | ArrowLeft       | `ArrowLeft`        |
  | ArrowRight      | `ArrowRight`       |
  | ArrowUp         | `ArrowUp`          |
  | BurgerMenu      | `Menu`             |
  | Check           | `Check`            |
  | ChevronDown     | `ChevronDown`      |
  | ChevronLeft     | `ChevronLeft`      |
  | ChevronRight    | `ChevronRight`     |
  | ChevronUp       | `ChevronUp`        |
  | CircleChecked   | `CircleDot`        |
  | CircleUnchecked | `Circle`           |
  | Delete          | `Trash2`           |
  | ExternalLink    | `ExternalLink`     |
  | Eye             | `Eye`              |
  | Filter          | `ListFilter`       |
  | IconMore        | `Ellipsis`         |
  | Remove          | `Minus`            |
  | Search          | `Search`           |
  | SettingDots     | `EllipsisVertical` |
  | SquareChecked   | `SquareCheck`      |
  | SquareUnchecked | `Square`           |

  ### Info

  | Old             | New                    |
  | --------------- | ---------------------- |
  | Accessible      | `Accessibility`        |
  | AutoRenew       | `RefreshCcw`           |
  | Banned          | `Ban`                  |
  | BatteryCharging | `BatteryCharging`      |
  | BatteryEmpty    | `BatteryLow`           |
  | BatteryFull     | `BatteryFull`          |
  | BatteryHalf     | `BatteryMedium`        |
  | Bus             | `BusFront`             |
  | Calendar        | `Calendar`             |
  | Camera          | `Camera`               |
  | Clock           | `Clock`                |
  | Direction       | `SquareArrowUpRight`   |
  | Email           | `Mail`                 |
  | EventDate       | `Calendar1`            |
  | Exclamation     | `TriangleAlert`        |
  | Feedback        | `MessageSquareMore`    |
  | Food            | `Utensils`             |
  | Globe           | `Globe`                |
  | Home            | `House`                |
  | Info            | `Info`                 |
  | Marker          | `MapPin`               |
  | MobilePhone     | `Smartphone`           |
  | MobileSignal    | `SignalHigh`           |
  | Notification    | `MessageSquareWarning` |
  | Parking         | `CircleParking`        |
  | PDF             | `PDF` _(custom)_       |
  | Print           | `Printer`              |
  | Reports         | `FileText`             |
  | Required        | `Asterisk`             |
  | ResaleLogbook   | `BookOpenText`         |
  | Spinner         | `Loader`               |
  | Thumb           | `ThumbsUp`             |
  | Truck           | `Truck`                |
  | Wifi            | `Wifi`                 |

  ### Action

  | Old          | New                     |
  | ------------ | ----------------------- |
  | Cancel       | `CircleX`               |
  | Crop         | `Crop`                  |
  | Download     | `Download`              |
  | Edit         | `Pencil`                |
  | ExportFile   | `SquareArrowOutUpRight` |
  | FormatBold   | `Bold`                  |
  | FormatItalic | `Italic`                |
  | FormatSize   | `ALargeSmall`           |
  | HighlightOff | `Power`                 |
  | Location     | `LocateFixed`           |
  | Lock         | `Lock`                  |
  | LockOpen     | `LockOpen`              |
  | Logout       | `LogOut`                |
  | Pause        | `Pause`                 |
  | Picture      | `Image`                 |
  | Play         | `Play`                  |
  | ResaleEdit   | `Cog`                   |
  | Restart      | `RotateCcw`             |
  | RotateLeft   | `RotateCcw`             |
  | RotateRight  | `RotateCw`              |
  | Save         | `Save`                  |
  | Sort         | `ChevronsUpDown`        |
  | SortDown     | `ChevronDown`           |
  | SortUp       | `ChevronUp`             |
  | Star         | `Star`                  |
  | Stop         | `CircleStop`            |
  | Underlined   | `Underline`             |
  | Zoom         | `ZoomIn`                |

  ### Ticketing

  | Old             | New                          |
  | --------------- | ---------------------------- |
  | Deal            | `BadgePercent`               |
  | DesignTicket    | `DesignTicket` _(custom)_    |
  | GiftCard        | `GiftCard` _(custom)_        |
  | Membership      | `IdCardLanyard`              |
  | Pickup          | `Store`                      |
  | Price           | `Euro`                       |
  | Resale          | `Resale` _(custom)_          |
  | Scanner         | `Scanner` _(custom)_         |
  | Seat            | `Armchair`                   |
  | Selling         | `Tag`                        |
  | Stadium         | `Stadium` _(custom)_         |
  | Ticket          | `Ticket`                     |
  | TicketInsurance | `TicketInsurance` _(custom)_ |
  | Turnstile       | `Turnstile` _(custom)_       |

  ### User

  | Old                    | New            |
  | ---------------------- | -------------- |
  | Cart                   | `ShoppingCart` |
  | CreditCard             | `CreditCard`   |
  | Group                  | `UsersRound`   |
  | Id                     | `IdCard`       |
  | SmilieDissatisfied     | `Frown`        |
  | SmilieNeutral          | `Meh`          |
  | SmilieSatisfied        | `Smile`        |
  | SmilieVeryDissatisfied | `Angry`        |
  | SmilieVerySatisfied    | `Laugh`        |
  | User                   | `UserRound`    |

  ### Social

  | Old       | New                    |
  | --------- | ---------------------- |
  | Google    | `Google` _(custom)_    |
  | Instagram | `Instagram` _(custom)_ |
  | Share     | `Share2`               |
  | Twitter   | `Twitter` _(custom)_   |

  `TwitterX` is also available for the post-rebrand X mark; `Twitter` _(custom)_ remains for the bird mark.

- b7122c0: docs(DST-1326): restructure the Layouts foundation around `Panel` + primitives

  Reworks the Layouts foundation page to frame the two responsibilities explicitly: `Panel` for page-level content sectioning, and the atomic layout primitives (`Stack`, `Inline`, `Inset`, `Split`, `Center`, `Tiles`, `Columns`) for everything inside. Adds a "Choosing the right layout" decision table, collapses the previous two-tier framing that implicitly treated `Panel` and `AppLayout` as peers, and replaces the wireframe demo with an annotated SVG anatomy diagram that mirrors the `Panel` and `Sidebar` anatomies. Also trims the component-principles Layout section to defer to this page, switches the `concepts-spacing` demo to `Wireframe.Box` for nicer visuals, and fixes `Wireframe.Box` colours after the `secondary-*` token removal by falling back to the Tailwind neutral palette.

- b7122c0: docs([DST-1032]): Revise installation guideline

  Revised the whole installation Guideline, to make it up to date and fix stuff that wasn't working.
  It now contains a more detailed description and has better examples.
  Users and AI should now be able to create a new project with Marigold, without a problem.

- b7122c0: docs(DST-1326): add `Panel` component documentation

  MDX page, anatomy diagrams (header + collapsible), and a full set of demos covering appearance, variants, header actions, collapsible sections (incl. controlled + error state), footer, bleed content, danger-zone rows, and a `Panel` vs `Card` comparison.

- b3ffe6b: docs(DST-1698): remove the Design Principles page from Getting Started

  The page was generic design advice (Familiarity, Simplicity, Clarity) with nothing tied to a Marigold component or token, and nothing in the docs linked to it. The maintained equivalent lives in `foundations/component-principles` and the rest of `foundations/*`, so Getting Started keeps only the pages that help someone actually start using Marigold.

  No redirect is added: the page had no inbound links and the docs app has no redirect config.

- 16aba43: docs: remove orphaned Table demo files

  Deletes ten `*.demo.tsx` files under the Table component docs that nothing had
  rendered since the old docs pages were removed. No rendered output changes.

- b7122c0: docs(DST-1226): restructure form documentation for clarity and discoverability

  Consolidates three pages (Form Fields, Forms, Form Implementation) into two:

  - **Form Fields** (Foundation): slimmed down to anatomy, label, placeholder, help text, width, and field states. New SVG anatomy diagram replaces the static image. Validation content and the redundant component list are removed.
  - **Forms** (Pattern): merges design/layout content with validation (native, custom, real-time, server errors, Zod) and state management (controlled vs uncontrolled, FormData submission, conditional fields, error handling, react-hook-form, async with `useActionState`).

  The standalone Form Implementation page is removed, and 18 cross-references across component and pattern pages are repointed to the merged Forms page.

- b7122c0: feat(SelectList): standardized API, item layout, and visual distinction from ListBox (DST-1076)

  `<SelectList>` has been refined into a first-class form field for picking one or many items from a visible list of rich two-line rows. This release contains breaking renames and a tightened type surface.

  **Breaking changes**

  - `SelectList.Item` → **`SelectList.Option`**. The option semantic matches `Select.Option` and the HTML `<option>` mental model. Update any `<SelectList.Item>` usage to `<SelectList.Option>`.
  - `SelectList.Action` has been **removed**. Drop your `<ActionMenu>` or `<IconButton>` directly inside `<SelectList.Option>` — the component positions, sizes, and styles the nested control automatically via `ButtonContext`. Limit: one action per option (multi-button groups will arrive with a future `ActionGroup`).
  - Leading-image slot has been **removed**. Compose images inside `<Text slot="label">` (or anywhere in children) as you see fit.
  - `selectionMode="none"` is no longer accepted. `SelectList` is a form field; the default is now `"single"`.
  - `onChange` is strictly typed per `selectionMode`: `(key: Key | null) => void` for single, `(keys: Key[]) => void` for multiple. The shape matches `Select<T, M>`. Passing `setState` directly may require adapting the callback.

  **Other changes**

  - **Selection indicator** — single-select rows render a visible radio circle; multi-select renders a checkbox.
  - **Label & description slots** — use `<Text slot="label">` and `<Text slot="description">` inside `<SelectList.Option>`. The row skeleton is `selection · label + description · action (optional)`.
  - **Dev-mode warning** when `textValue` is missing on an option whose children aren't a plain string.
  - **Own theme entry** — `SelectList` ships a dedicated theme component. The theme exposes first-class `label`, `description`, and `action` entries; slot styling no longer uses descendant selectors. Consumers with custom themes must add or update a `SelectList` entry.

  **Documentation**

  The SelectList docs page is rewritten around the new API. Adds an anatomy diagram, a decision table for choosing between `<SelectList>` and lighter controls (`<Radio.Group>`, `<Checkbox.Group>`, `<Select>`, `<Combobox>`, `<TagField>`), and dedicated sections for multi-selection, per-row actions (decision-help and configuration patterns), horizontal orientation, and empty state. Replaces selected prose with Do/Don't tiles. Tightens the accessibility section to what's specific to SelectList (keyboard model, label requirement, `textValue` for rich rows).

  **Migration**

  ```diff
  - <SelectList selectionMode="none">
  -   <SelectList.Item id="free">
  -     <SelectList.Action>
  -       <IconButton aria-label="Info"><Info /></IconButton>
  -     </SelectList.Action>
  -     Free
  -   </SelectList.Item>
  - </SelectList>
  + <SelectList selectionMode="single">
  +   <SelectList.Option id="free">
  +     Free
  +     <IconButton aria-label="Info"><Info /></IconButton>
  +   </SelectList.Option>
  + </SelectList>
  ```

- b7122c0: docs(DST-1313): add settings form pattern and documentation:

  Add settings form and event form pattern examples at `/examples/settings-form` and `/examples/event-form`. The settings form demonstrates tabbed navigation, independent section saves with Panel, collapsible advanced fields, and a danger zone with confirmation dialogs. The event form shows a single-submit form with multiple Panel sections. Updates the forms pattern documentation with a Panels subsection and links to both demos.

  [DST-1313](https://reservix.atlassian.net/browse/DST-1313)

- b7122c0: fix(docs): pre-compute prop-table data at build time, eliminate ts-morph from the runtime, ship per-page markdown and the page manifest as static assets.

  The Vercel preview build for the docs failed on `pnpm build` with:

  ```
  TypeError: Cannot read private member #state from an object whose class did not declare it
      at Reflect.get (<anonymous>)
  Export encountered an error on /api/manifest.json/route, exiting the build.
  ```

  Same crash subsequently surfaced on `/api/md/[...slug]/route` once the manifest was patched.

  **Root cause** (three things composing into one bug):

  1. Node 22+ undici's `Response` uses **private class fields** (`#state`) — see [undici#4290](https://github.com/nodejs/undici/issues/4290), [node#58814](https://github.com/nodejs/node/issues/58814).
  2. Next.js 16's `force-static` route-handler prerender wraps the returned `Response` in a JavaScript `Proxy`.
  3. The Proxy's handlers use `Reflect.get` to forward property access. JavaScript's private-field semantics intentionally prevent `Reflect.get` from forwarding through a Proxy when the receiver isn't an instance of the class declaring the field.

  So when Next.js's static exporter touches the proxied `Response` during prerender, undici's getters call `Reflect.get(target, '#state')`, which throws. The route handlers themselves run fine — the crash is on the way out, in the framework's prerender wrapper. The bug is environment-specific (Node 22+ × `force-static` × Vercel build) and does not reproduce locally on older Node versions.

  **Fix and surrounding cleanup**

  The data both endpoints serve (per-page markdown, page-index manifest) is fully static at build time. Rather than re-introduce route handlers and dance around the prerender Proxy with `await connection()` / cache headers / `outputFileTracingIncludes`, they're now plain files in `public/` served directly by Next.js. No route handler runs, no Proxy ever wraps the response — the bug surface is removed entirely. While re-architecting, ts-morph was eliminated from the runtime entirely; type extraction now happens in a single build-script pass.

  **User-visible changes**

  - Per-page raw markdown is served at `<page-url>.md` (e.g. `/components/actions/button.md`) — written to `public/<slug>.md` at build time, served by Next.js as a static asset (`Content-Type: text/markdown; charset=UTF-8`). No rewrite, no route handler.
  - The docs page-index manifest is served at `/manifest.json` — written to `public/manifest.json`, served as a static asset (`Content-Type: application/json; charset=UTF-8`). Each entry's `url` field points at the slug-mirror `<page-url>.md` path.
  - `<AutoTypeTable package="system" />` (used by `svg/index.mdx` and `icon/index.mdx`) now produces a populated props table in the markdown output. The previous custom ts-morph plugin only handled `packages/components/src/`, so system-package types silently rendered as empty.
  - `<AppearanceTable>` rendering in markdown now matches the HTML output exactly — they read from the same `@marigold/theme-rui/appearances` map. Four components shift in `<page-url>.md` output as a result: `Menu` gains `destructive` (it lives on the `MenuItem` slot in cva, was missed by the old ts-morph regex), `LinkButton` gains `destructive-ghost` (its `Props` interface omits it but the theme defines it), `Panel.size` gains `default`, `Link.size` gains `default | small`. AppearanceTable description cells render as plain text instead of `inlineCode` — descriptions aren't code.
  - HTML and Markdown prop tables show identical type strings — both go through `autoTypeTableTransform`, so design-system aliases (`Scale | SpacingTokens` etc.) appear consistently. Function types collapse to `function` in markdown the same way they already do in HTML.
  - Dead `resolve-design-tokens` markdown plugin removed: its `<ColorTokenTable>` JSX target was retired with the design-tokens content rewrite, but the plugin still referenced deleted `ui/ColorTable.tsx` / `ui/ColorTokens.tsx` and crashed every markdown build with ENOENT.

  **Architecture**

  ```
  pnpm build (or dev)
    ├─ build:registry      → .registry/demos.{tsx,json}     (unchanged)
    ├─ build:types  NEW    → .registry/props.json           (one ts-morph pass)
    ├─ build:changelog                                       (unchanged)
    ├─ build:manifest      → public/manifest.json           (static asset)
    ├─ build:md            → public/<slug>.md               (static assets)
    └─ next build
  ```

  At request time:
  - `<AutoTypeTable>` (RSC) reads `.registry/props.json` synchronously and renders via fumadocs-ui's `<TypeTable>`. No ts-morph, no async generator, no FS cache lookup per render.
  - `<AppearanceTable>` (RSC) reads `@marigold/theme-rui/appearances` directly (already the existing pattern).
  - `/manifest.json` and `/<slug>.md` are served as static assets from `public/` by Next.js.

  **Internals**

  - `docs/lib/props-data.ts` (NEW) — typed `getPropTable({ path, name, package })` reading from `.registry/props.json`. Single source of truth for both consumers.
  - `docs/scripts/build-types.ts` (NEW) — scans MDX files for `<AutoTypeTable>` references, deduplicates, calls fumadocs-typescript's generator with `autoTypeTableTransform` once per unique tuple, writes `.registry/props.json`. fumadocs FS cache lives at `.registry/.cache/fumadocs-typescript` so subsequent runs are fast when component sources are unchanged: cold ~17s, warm ~0.3s.
  - `docs/scripts/build-md.ts` — writes per-page markdown to `public/<slug>.md`; cleans only `.md` files in slug-root subtrees so existing image / asset directories under `public/` are untouched.
  - `docs/scripts/build-manifest.mjs` — writes the page manifest to `public/manifest.json`.
  - `docs/ui/AutoTypeTable.tsx` — thin wrapper around `fumadocs-typescript/ui`'s `<AutoTypeTable>` with a mock `Generator` that just looks up `.registry/props.json`. The fumadocs `/ui` entry doesn't import ts-morph, so this keeps ts-morph entirely out of the runtime bundle while still using the same `<TypeTable>` shell (collapsibles, hash deep-linking, Shiki).
  - `docs/lib/markdown/plugins/resolve-props-table.ts` — synchronous remark plugin; reads from `.registry/props.json` via `getPropTable`. No more async, no more generator call, no more `pLimit(4)` ts-morph contention in `build-md.ts`.
  - `docs/lib/markdown/plugins/resolve-appearance-table.ts` — drops ts-morph entirely; imports `appearances` from `@marigold/theme-rui/appearances`.
  - `docs/app/manifest.json/route.ts` — deleted (replaced by static asset).
  - `docs/app/api/md/[...slug]/route.ts` — deleted (replaced by static assets).
  - `docs/lib/typescript.ts` — deleted (no longer used at runtime; build-time helpers folded into `scripts/build-types.ts`).
  - `next.config.mjs` — `serverExternalPackages: ['ts-morph', 'typescript']`, the `/<slug>.md → /api/md/<slug>.md` rewrite, and the route-handler `outputFileTracingIncludes` entries are all removed.
  - `ts-morph` moved from runtime dependencies to devDependencies.

  **Performance** (`pnpm build:md` 128 files):

  |                    | before this PR | after |
  | ------------------ | -------------: | ----: |
  | `build:types` cold |              — |  ~17s |
  | `build:types` warm |              — | ~0.3s |
  | `build:md`         |           ~10s |   ~8s |

  `build:types` only reruns ts-morph for source files whose content changed. The registry cache is local-only at `.registry/.cache/fumadocs-typescript/`.

- b7122c0: feat([DST-1388]): split prop tables into main, aria and handler groups

  The interactive Props table (`<AutoTypeTable>`) on each component page now shows the meaningful API props by default and tucks `aria-*` / `role` attributes and React DOM event handlers into separate collapsible sections (e.g. Button drops from 112 visible props to 39 main + 10 aria + 63 handlers). The static markdown pipeline that feeds the LLM/MCP `search_docs` index is intentionally untouched, so machine-readable docs continue to expose the full prop list.

  [DST-1388](https://reservix.atlassian.net/browse/DST-1388)

- b7122c0: fix(docs): serve per-page markdown and the page manifest as static assets, eliminate ts-morph from the runtime.

  Backport of the static-files architecture from `beta-release` (PR #5372). On `main`, `app/api/md/[...slug]/route.ts` still uses `force-static` with `generateStaticParams` returning `NextResponse.json(...)`, which is the same pattern that crashes on Vercel under Node ≥22 + Next.js 16:

  ```
  TypeError: Cannot read private member #state from an object whose class did not declare it
      at Reflect.get (<anonymous>)
  ```

  Three things compose into the bug: Node 22+ undici's `Response` uses private class fields (`#state`); Next.js 16's prerender wraps the returned `Response` in a `Proxy`; the Proxy uses `Reflect.get` to forward access, which can't reach private fields declared on a class the receiver isn't an instance of (per the JavaScript spec). See [undici#4290](https://github.com/nodejs/undici/issues/4290), [node#58814](https://github.com/nodejs/node/issues/58814).

  Production has been masked by 10-day-old CDN caches; the next non-trivial redeploy of `main` would have hit the same crash that surfaced on `beta-release`.

  **Fix.** Both endpoints serve fully static data — write it to `public/` at build time and let Next.js serve it directly. No route handler runs, no Proxy ever wraps a `Response`, so the bug surface is removed. While re-architecting, ts-morph was eliminated from the runtime: type extraction now happens once at `pnpm build:types`, writing `.registry/props.json` for both the `<AutoTypeTable>` server component and the markdown-build remark plugin to read.

  **User-visible changes**

  - `/manifest.json` and `/<page-url>.md` (e.g. `/components/actions/button.md`) are now plain static assets in `public/`. No rewrite, no route handler. Same URLs as before.
  - `<AutoTypeTable package="system">` (used by `svg/index.mdx` and `icon/index.mdx`) now produces a populated props table in markdown output. The previous custom ts-morph plugin only handled `packages/components/src/`, so system-package types silently rendered as empty.
  - `<AppearanceTable>` markdown output now matches the HTML output exactly — both read the same `@marigold/theme-rui/appearances` map. Four components shift in their `.md` output: `Menu` gains `destructive`, `LinkButton` gains `destructive-ghost`, `Panel.size` gains `default`, `Link.size` gains `default | small`. AppearanceTable description cells render as plain text instead of `inlineCode`.
  - HTML and markdown prop tables show identical type strings — both go through `autoTypeTableTransform`, so design-system aliases (`Scale | SpacingTokens` etc.) appear consistently.
  - Dead `resolve-design-tokens` markdown plugin removed: it referenced deleted `ui/ColorTable.tsx` / `ui/ColorTokens.tsx` and crashed every markdown build with ENOENT.

  **Architecture**

  ```
  pnpm build (or dev) → pnpm build:assets && next ...

  build:assets (parallel):
  ├─ build:registry   →  .registry/demos.{tsx,json}
  ├─ build:changelog  →  content/.../release.mdx
  ├─ build:manifest   →  public/manifest.json
  └─ build:types  NEW →  .registry/props.json   (one ts-morph pass)
          │
          ▼
      build:md        →  public/<slug>.md
  ```

  ts-morph runs once at build time and is now a `devDependency` only. `<AutoTypeTable>` reads the pre-computed JSON synchronously and renders via fumadocs-ui's `<TypeTable>` shell. See `docs/README.md` for the full script catalog.

- b7122c0: docs(DST-1385): document Switch `variant="settings"` and the auto-save rule

  Adds a Button-style variant table under `## Appearance` summarising `default` and `settings`, rewrites `Settings and preference` with placement guidance and the reasoning for why switches must live on auto-save surfaces (light-switch metaphor + `role="switch"` ARIA contract + save-semantics conflict), and adds a warning Callout reserving `variant="settings"` for auto-save surfaces.

- b7122c0: docs(DST-1361): fix column alignment in Table documentation demos. Several demos contradicted the alignment guidelines described in the Table docs (numeric right, text left, center only for icons/status). The action-menu demo centered its row actions with `<Inline alignX="center">` while the column header was left-aligned, and the `table-editable`, `table-links`, and `table-sticky` demos had numeric Rating / Capacity columns rendered left-aligned. The demos now match the documented alignment rules.
- eadcbd1: fix(DST-1696): mark a row header column in the EmptyState and DateFormat table demos

  Two rendered demos declared a `<Table>` without marking any column as `rowHeader`, so react-aria threw `A table must have at least one Column with the isRowHeader prop set to true` whenever the table's collection was rebuilt. The first commit runs with `isSSR` and stays silent, so the error only surfaced on a later re-render (the DateFormat demo's tabular-digits switch triggers it on the first toggle). React recovered with a synchronous re-render, leaving a console error on two published docs pages.

  Both demos now mark their first column as `rowHeader`, which is also what assistive technology announces when navigating rows. The DateFormat table gained its missing `aria-label`.

  [DST-1696](https://reservix.atlassian.net/browse/DST-1696)

- b7122c0: docs([DST-1314]): add full data management pattern with filtering

  Add a full-page data management pattern example at `/examples/filter` demonstrating venue browsing with multi-criteria filtering. The example includes a toolbar with search and filter controls, applied filter chips for active filter display, and a paginated data table all coordinated through URL state via `nuqs`.

- b7122c0: docs(DST-1623): note that `<ToastProvider>` should be mounted once

  Every toast shares one global queue (React Aria's model: a single `ToastRegion` per queue), so one `<ToastProvider>` renders them all and `addToast` works from anywhere. Mounting more than one renders every toast per provider and creates duplicate notification `region` landmarks. React Aria surfaces this via its duplicate-landmark-label warning and does not dedupe. Added a callout on the Toast page documenting the "mount once" guidance.

  [DST-1623](https://reservix.atlassian.net/browse/DST-1623)

- b7122c0: docs(DST-1344): unify responsive hooks into the Responsive Design foundations page

  Folds the `useResponsiveValue` and `useSmallScreen` documentation into the existing `Responsive Design` foundations page so all screen-size guidance lives in one place. Adds a combined import block, a dedicated section for each hook with an interactive breakpoint picker, and notes that both hooks read breakpoints from `theme.screens` with a `--breakpoint-*` CSS fallback. Removes the standalone `useResponsiveValue` page under hooks-and-utils and repoints internal links (the TopNavigation mobile-navigation note and the on-page references) to the consolidated page.

- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [85e9a45]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [0e2c676]
- Updated dependencies [b7122c0]
- Updated dependencies [a9fdcff]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [2b9df4c]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [68122ff]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [e0f9c05]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [7a122c7]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [bb23186]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [0e2c676]
- Updated dependencies [b7122c0]
- Updated dependencies [f331a41]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [04e22ab]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [6cfcea4]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
  - @marigold/components@18.0.0
  - @marigold/theme-rui@6.0.0
  - @marigold/system@18.0.0
  - @marigold/icons@2.0.0

## 18.0.0-rc.5

### Patch Changes

- b7122c0: docs(DST-1434): promote the Filter pattern to beta. Restructures the guidance into task-focused chapters (choosing filters, filter types, applying, designing options, scaling up, filter state, small screens, accessibility, implementation), reframes the SegmentedControl as a scope switch, bases date quick filters on the built-in DateRangePicker presets, makes panel grouping thematic, and documents the draft preview. The reference implementation gains quick filters, a searchable city filter, an availability date range filter, live option counts, and a result-count preview on the Apply button.
- b7122c0: docs(DST-1543): document `marigold migrate` on the CLI page

  Adds a `marigold migrate` section to `/getting-started/cli`, alongside the other commands: what the codemods cover (theme slot restructures and baseline swaps, application-code renames, report-only design-token checks), the optional version and path positionals, the `--dry-run` and `--only` flags, and the safety model (warnings instead of guesses, idempotent runs, the typecheck as the completeness check).

- b7122c0: docs(DST-1570): add v18 migration guide (`MIGRATION-v18.md`)

  An exhaustive, agent-consumable guide for upgrading a consuming app from Marigold 17 to 18. Root-level Markdown file, split into Section A (app developers) and Section B (custom theme authors). Every breaking change lists what changed, a before→after, why, and gotchas, tagged `[auto]`/`[flagged]`/`[manual]`/`[adopt]` so it composes with the `marigold migrate v18` codemod. Linked from the v18.0.0 release notes.

- e0f9c05: fix(DST-1647): honor the router's `useHref` in sidebar links

  `Sidebar.Item` and `Sidebar.RailItem` rendered the raw `href` prop straight onto
  their anchor, which shadowed the value produced by `RouterProvider`'s optional
  `useHref`. Applications served from a prefix, such as a Next.js `basePath`, ended
  up with sidebar markup pointing at an unprefixed URL, so middle click and "copy
  link address" resolved to the wrong page. Both components now render the
  transformed href and keep handing the unprefixed path to `navigate`, matching how
  React Aria's own `useLink` behaves. Consumers that do not pass `useHref` see no
  change, because the default leaves the href untouched.

  The `RouterProvider` docs now cover `useHref` next to `navigate`, and the
  component gained a matching Storybook story and prop description.

- b7122c0: docs(DST-1651): expand the Pick pattern guidance, examples, and commit-button behavior

  Rounds out the Pick pattern docs (`/patterns/user-input/pick`) and its example (`/examples/pick`).

  **Commit button stays active.** Aligns the pattern with the Button page's "avoid disabled buttons" guidance. The commit button no longer disables when the staged set is empty or below the minimum. Pressing it refuses the commit and reveals a `<SectionMessage variant="error">` at the top of the surface that says what is still needed and announces itself to assistive technology, instead of a disabled control that gives no reason and drops out of the keyboard tab order. Applies to the guidance text and all four commit examples (the fullscreen example plus the dialog, select-list, and inline abonnement demos).

  **"Naming the commit button" section.** Promotes the commit-button label guidance into its own section. The button names its outcome with the host task's own verb ("Add venues", "Assign users", "Save venues"), never a generic label. The staged count is status that lives on the removable-tag rail. The label may echo it ("Add 3 venues") when it stays short and mirrors the trigger, and stays a bare verb when the label would run long or a min or max applies. Names the labels that do not fit a commit: "Next", "Continue", "OK", "Done" (multi-step words), "Filter" (the wrong mechanism), and "Save" for a discardable result.

  **"Selection limits" section.** Promotes the terse "Bound the selection" bullet into its own subsection. States the rule up front in helper text ("Pick at least three", "Choose up to seven") and keeps a live count in the staged-tag rail ("Staged (3 of 5)"). A minimum is checked on press and surfaces the message rather than disabling the button. A maximum makes the ceiling visible, disables the unchecked rows once reached and says why, and keeps deselection free so the user can swap a pick.

  **In-page date-pick demo.** Adds a second stay-on-the-page example to "Choose the surface by collection size": assembling a season subscription (an Abonnement) from concert dates without a dialog, over a `<SelectList>` with sold-out entries disabled and a running count beside a verb-only commit.

  **Faceted example filters.** The `/examples/pick` venue picker's Type, Region, and Status filters now reference one another. Each option carries the count it would yield under the other active filters and the search ("Bavaria (3)"), options that would return nothing are disabled, and the current value is never disabled so a filter can always be changed back. Counts derive from the same predicate that filters the table, so they never disagree.

  Docs-only.

  [DST-1651](https://reservix.atlassian.net/browse/DST-1651)

- b7122c0: fix(DST-1434): ship nested example sources in the examples registry

  `build-examples.mjs` collected only the top level of an example folder, so any
  example keeping code in a subdirectory shipped importers without their imports.
  The `filter` payload carried 7 files while all six of its key files import from
  `./hooks/…`, and `bulk-actions` was missing 8 of its 16 — snippets that could
  not be built by whoever copied them. The walk is now recursive, with paths
  POSIX-relative to the example root so they match the import specifiers, and
  `key_files` may point into a subdirectory.

  Also completes the `filter` sidecar so its copyable snippet typechecks: the
  `@/lib/data/venues` stub was missing `venueCities`, `MAX_CAPACITY`, `MAX_PRICE`,
  the `Venue` type and the `nextAvailable` field, and `@/lib/data/venues-query`
  had no stub at all despite being imported by a key file. `peer_deps` gains
  `@internationalized/date`, `@tanstack/react-query` and `react-error-boundary`,
  and drops `zod`, which nothing imports.

  The scripts/ tests that guard this were never running: `docs/vitest.config.mjs`
  and `docs/vitest.config.ts` both existed, vitest resolved the latter, and its
  `include` covered only `app/` and `lib/`, so `pnpm --filter @marigold/docs test`
  passed on an empty selection. The two configs are merged into one.

- b7122c0: docs(DST-1344): unify responsive hooks into the Responsive Design foundations page

  Folds the `useResponsiveValue` and `useSmallScreen` documentation into the existing `Responsive Design` foundations page so all screen-size guidance lives in one place. Adds a combined import block, a dedicated section for each hook with an interactive breakpoint picker, and notes that both hooks read breakpoints from `theme.screens` with a `--breakpoint-*` CSS fallback. Removes the standalone `useResponsiveValue` page under hooks-and-utils and repoints internal links (the TopNavigation mobile-navigation note and the on-page references) to the consolidated page.

- Updated dependencies [85e9a45]
- Updated dependencies [b7122c0]
- Updated dependencies [0e2c676]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [68122ff]
- Updated dependencies [e0f9c05]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [7a122c7]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [0e2c676]
- Updated dependencies [b7122c0]
- Updated dependencies [6cfcea4]
  - @marigold/components@18.0.0-rc.5
  - @marigold/system@18.0.0-rc.5
  - @marigold/theme-rui@6.0.0-rc.5
  - @marigold/icons@2.0.0-rc.5

## 18.0.0-beta.4

### Major Changes

- fc8ca13: refa([DST-1549]): **Breaking change**: Rename compound member `Tabs.TabPanel` → `Tabs.Panel`

  `Tabs` now exposes `.List`, `.Item`, and `.Panel`, so every compound member follows
  one predictable naming rule. `<Tabs.TabPanel>` is removed (hard rename, no deprecated alias).

  **Migration:**

  | Before                   | After                 |
  | ------------------------ | --------------------- |
  | `<Tabs.TabPanel id="…">` | `<Tabs.Panel id="…">` |

### Minor Changes

- 7fc3b53: feat(DST-1446): `marigold search` to find components by docs content

  Adds `marigold search <query>`, which ranks components by matching the query against their docs content (title, description, section headings, and section prose), not just the component name. This collapses the "list → guess → docs → retry" discovery loop (3 to 5 calls) that AI agents run today into a single ranked, snippet-bearing, deep-linked result.

  - **CLI:** new `loadSearchIndex()` / `searchComponentDocs()` library functions and a `search` command wrapping them, with `--limit`, `--format markdown|json|plain`, `--fresh` and `--offline` (reusing the existing cache and `sanitizeRemote` — no new dependencies). Scoring weights title ×3, description ×2, each matching heading ×2, and each matching section snippet ×1. Tab completion and telemetry cover the new command. No-match exits 0 (`[]` for `--format json`).
  - **Docs:** `build-manifest.mjs` now also emits `public/component-search.json` — a content index over the component MDX (per-component `headings` plus prose-bearing `{ heading, snippet }` sections, with JSX/imports/code-fences stripped). It is written after `manifest.json` so a content-index bug can never block the manifest that `list`/`docs` depend on.

- 762989f: docs(DST-1198): add Fetching and Mutations pattern for `@tanstack/react-query` + Marigold

  Adds a new `Data` pattern group with a `Fetching and Mutations` page covering hook encapsulation, centralized query keys, the `isLoading` vs `useIsFetching` loading taxonomy, error handling and retries via `throwOnError` with an error boundary, toast feedback, optimistic updates, and destructive confirmation with `useConfirmation`. It also points to React Server Components and Server Actions as the alternative paradigm.

  The `/examples/filter` reference app now fetches from a real stateless `/api/venues` route handler: search, filter, sort and pagination run on the server, the query key is derived from the existing URL (nuqs) state, and rows can be deleted with confirmation and optimistic updates. Deletions are tracked per visitor on the client so the demo stays isolated and resets on reload.

### Patch Changes

- a912c89: Improve spacing between sidebar navigation sections for better visual separation.
- 6d7b6c6: docs(DST-1383): add the Bulk Actions pattern

  New user-input pattern page documenting how to let users select many records in a collection and act on all of them at once, built by composing existing Marigold components (`<Table>` selection, `<ActionBar>`, `<Dialog>` via `useConfirmation`, `<Drawer>`, `<Toast>`). Covers the full flow in build order: when (not) to use the pattern, structure, choosing actions, selection and its visible-scope boundary, direct actions, confirming destructive actions, multi-field bulk edit, progress feedback, and result/partial-failure handling. Includes an anatomy diagram, seven inline demos, Do/Don't guidance, an accessibility section, and an implementation section with the load-bearing practices (derive the acted-on set once, clear selection on scope change, keep failed records selected, re-key the bulk-edit form).

  [DST-1383](https://reservix.atlassian.net/browse/DST-1383)

- 6d7b6c6: docs(DST-1384): add the Bulk Actions working example

  New full-page example at `/examples/bulk-actions` that wires the whole bulk-actions pattern together as one real product surface: a paginated, searchable events table with page-bounded selection, a floating `ActionBar` (Publish, Edit, Export, overflow menu, Delete), direct publish with a deterministic partial-failure path whose failed records stay selected and are fixable via the bulk-edit `Drawer` (mixed values, explicit price opt-in, re-keyed per selection), a destructive confirm `Dialog` with count and reservation impact, button-loading and running-count progress, and toasts for every outcome. Backed by a stateless `/api/events` route plus a `/api/events/bulk` authorizer; all session changes are client-owned and ride along in the query key, so filters always see the visitor's world. Search, status filter, and page persist in the URL via nuqs. The pattern page's `DemoLinks` now resolves and its "in progress" callout is gone.

  [DST-1384](https://reservix.atlassian.net/browse/DST-1384)

- c5bfbb1: docs(DST-1405): document the Marigold CLI on the docs site

  Adds a new **CLI** page under Getting Started (`/getting-started/cli`). The single page covers installation (npm / pnpm / npx), usage with AI agents, every command (`docs`, `list`, `examples`, `init`, `completion`, `telemetry`) with flags and examples, and configuration (environment variables and per-OS cache / config locations). Content mirrors `packages/cli/README.md`.

  Cross-links were added from the Installation page (`marigold init` as a faster setup path) and the Usage with AI page (the AI-agents section of the new CLI page).

- 21e79b7: docs(DST-1465): position Card among Collection components and link out to alternatives

  Reframes the Card docs to lead with Card's Collection identity. Adds a `Card vs Table` in-category comparison with a new `CardVsTableMockup` illustration, a `When the content isn't a collection` section pointing to Panel, Stack, and Tiles, and a top-level `Alternative components` section that links out to the right component for each case.

- 5b9e78d: docs(DST-1474): write the ActionBar component documentation

  Replaces the boilerplate ActionBar page with full, use-case-driven documentation: an intro that frames it as a bulk-action toolbar for the current selection in a collection, an anatomy diagram, Do/Don't guidance, and three demos (bulk actions in a `<Table>` via the `actionBar` render prop, bulk editing through a `<Drawer>`, and driving the bar from custom selection state outside a Table). Adds an accessibility section covering the labelled toolbar, the live-region announcement, Escape-to-clear, and focus restoration.

  [DST-1474](https://reservix.atlassian.net/browse/DST-1474)

- 4f9cd66: docs(DST-1532): add the Pick pattern with demos and a working example

  New user-input pattern page documenting picking: finding records in a collection and committing them as a set, the counterpart to filtering, which narrows a view in place. Covers the Filter-vs-Pick distinction, a surface spectrum that scales to collection size (inline multi-select, a searchable `<TagField>`, a `<Dialog>`, and a routed page as the exception), and the load-bearing practices: preserve staged selections while search and filters narrow the list, bound the selection and name the outcome in the commit button, keep the staged set visible as a removable `<Tag.Group>` rail, and narrow rather than paginate large or async collections. Ships four inline demos (`<TagField>`, a multi-select `<Table>` dialog, a `<SelectList>` variant, and an on-page filter-select-act signpost) plus a full `/examples/pick` example: a `size="fullscreen"` dialog that picks from about fifty venues into a report that owns the committed set. Cross-references the pattern from the Filter and Table Records pages.

  [DST-1532](https://reservix.atlassian.net/browse/DST-1532)

- d257bff: feat(DST-1574): surface example apps in the docs ⌘K search

  The interactive example demos are now discoverable from the docs command menu. Typing an example's name — or just "example" — lists the standalone demos (App Shell, Filter, Event Form, Settings Form, Auto-Save Settings, Inventory) as "Example: …" quick actions. Internal screens of a larger demo (e.g. the App Shell's Billing/Users/Teams pages) are intentionally not surfaced as separate examples.

- 4a75d68: docs(DST-1623): note that `<ToastProvider>` should be mounted once

  Every toast shares one global queue (React Aria's model: a single `ToastRegion` per queue), so one `<ToastProvider>` renders them all and `addToast` works from anywhere. Mounting more than one renders every toast per provider and creates duplicate notification `region` landmarks. React Aria surfaces this via its duplicate-landmark-label warning and does not dedupe. Added a callout on the Toast page documenting the "mount once" guidance.

  [DST-1623](https://reservix.atlassian.net/browse/DST-1623)

- Updated dependencies [c789dee]
- Updated dependencies [28c4e40]
- Updated dependencies [9918172]
- Updated dependencies [f1990eb]
- Updated dependencies [d72b30a]
- Updated dependencies [be0eeb9]
- Updated dependencies [9b613e6]
- Updated dependencies [cff8f37]
- Updated dependencies [e9996ef]
- Updated dependencies [0b7f87f]
- Updated dependencies [c20abe3]
- Updated dependencies [13a1982]
- Updated dependencies [d72f464]
- Updated dependencies [9fd4000]
- Updated dependencies [f715905]
- Updated dependencies [0637671]
- Updated dependencies [e686474]
- Updated dependencies [c799448]
- Updated dependencies [dd044be]
- Updated dependencies [50d8339]
- Updated dependencies [ecd739f]
- Updated dependencies [2fc7b96]
- Updated dependencies [586ffd1]
- Updated dependencies [af7767c]
- Updated dependencies [8418ee7]
- Updated dependencies [fc8ca13]
- Updated dependencies [f1990eb]
- Updated dependencies [508ec2c]
- Updated dependencies [2a275bb]
- Updated dependencies [ae6644d]
- Updated dependencies [e911844]
- Updated dependencies [f69ba1c]
- Updated dependencies [90d8af7]
- Updated dependencies [136a4be]
- Updated dependencies [018c055]
- Updated dependencies [018c055]
- Updated dependencies [018c055]
- Updated dependencies [c30f224]
- Updated dependencies [0e4b915]
- Updated dependencies [51484fd]
- Updated dependencies [51484fd]
- Updated dependencies [b6666b4]
- Updated dependencies [66a22e8]
- Updated dependencies [7605d46]
- Updated dependencies [40b006e]
- Updated dependencies [f817023]
- Updated dependencies [5d0b6c0]
- Updated dependencies [e5701c4]
- Updated dependencies [a34b353]
- Updated dependencies [306fe23]
- Updated dependencies [199e066]
- Updated dependencies [106821a]
- Updated dependencies [3231866]
- Updated dependencies [40e6b21]
- Updated dependencies [867f3cc]
- Updated dependencies [b954ab2]
- Updated dependencies [2b3e286]
- Updated dependencies [d0bb11c]
- Updated dependencies [b41a3e3]
- Updated dependencies [be0eeb9]
- Updated dependencies [be0eeb9]
- Updated dependencies [ccd3bb3]
- Updated dependencies [766a46b]
- Updated dependencies [0e3971a]
- Updated dependencies [4d44517]
  - @marigold/components@18.0.0-beta.4
  - @marigold/theme-rui@6.0.0-beta.4
  - @marigold/system@18.0.0-beta.4
  - @marigold/icons@2.0.0-beta.4

## 18.0.0-beta.3

### Patch Changes

- bd45aee: feat(DST-876): add Card usage guidelines

  Renames the `Card.Preview` slot to `Card.Media` across components, theme, and docs. This is a breaking change: consumers using `<Card.Preview>`, the `data-card-preview` selector, or the `preview` theme slot key must migrate to `Card.Media`, `data-card-media`, and the `media` slot key respectively.

  Adds a "Usage" section to the Card docs covering when to use cards, media slot guidance.

- 36b03b5: docs: remove dash punctuation and semicolons from documentation prose

  Rewrites em-dash and en-dash punctuation and prose semicolons across the
  component, foundation, and pattern docs into plain sentences for easier
  reading. Numeric ranges now read as "N to M". Example strings that show
  literal component output (date and number range formatting, filter chip
  labels) keep their en-dash because it represents real output.

- 1ca43c2: docs(DST-1487): move ActionBar docs from "Actions" into the "Collection" section

  `<ActionBar>` is the floating toolbar of bulk actions for the current selection in a collection, not a generic action primitive. Its docs page moves from `components/actions/actionbar` to `components/collection/actionbar`, sitting alongside `Table`, `Card`, and `Tag`.
  - The page description and intro are reframed around the collection/bulk-selection context, and a `Related` section now links back to `Table` and `Button`.
  - Internal links in `ActionButton`, `ActionGroup`, `Button`, and `Drawer` are repointed to the new path. Historical release-note links are left untouched.

- 11ff07a: docs(DST-1226): restructure form documentation for clarity and discoverability

  Consolidates three pages (Form Fields, Forms, Form Implementation) into two:
  - **Form Fields** (Foundation): slimmed down to anatomy, label, placeholder, help text, width, and field states. New SVG anatomy diagram replaces the static image. Validation content and the redundant component list are removed.
  - **Forms** (Pattern): merges design/layout content with validation (native, custom, real-time, server errors, Zod) and state management (controlled vs uncontrolled, FormData submission, conditional fields, error handling, react-hook-form, async with `useActionState`).

  The standalone Form Implementation page is removed, and 18 cross-references across component and pattern pages are repointed to the merged Forms page.

- Updated dependencies [5945653]
- Updated dependencies [141a2cc]
- Updated dependencies [bd45aee]
- Updated dependencies [16bcb56]
- Updated dependencies [263c5e6]
- Updated dependencies [75cab86]
- Updated dependencies [0760ecc]
- Updated dependencies [6430567]
- Updated dependencies [14f1324]
- Updated dependencies [431d4dd]
- Updated dependencies [141a2cc]
- Updated dependencies [4d20fb6]
- Updated dependencies [fc9ffb1]
- Updated dependencies [334688e]
- Updated dependencies [334688e]
- Updated dependencies [9cdb389]
  - @marigold/components@18.0.0-beta.3
  - @marigold/system@18.0.0-beta.3
  - @marigold/theme-rui@6.0.0-beta.3
  - @marigold/icons@2.0.0-beta.3

## 18.0.0-beta.2

### Patch Changes

- Updated dependencies [3a62175]
- Updated dependencies [2a34a64]
- Updated dependencies [61f917f]
- Updated dependencies [d51416c]
- Updated dependencies [a59d2dd]
- Updated dependencies [9a407ef]
  - @marigold/components@18.0.0-beta.2
  - @marigold/system@18.0.0-beta.2
  - @marigold/theme-rui@6.0.0-beta.2
  - @marigold/icons@2.0.0-beta.2

## 18.0.0-beta.1

### Major Changes

- 9f4dc97: refa([DST-1324]): **Breaking change**: Rename Inset's `space`/`spaceX`/`spaceY` props to `p`/`px`/`py`

  The padding props on `Inset` are renamed to align with `Panel`'s existing API, so that across the design system `space` always means **gap between children** and `p`/`px`/`py` always mean **inner padding**. Previously, `space` carried two different meanings depending on the component, which was a source of confusion.

  **Migration:**

  | Before                            | After                     |
  | --------------------------------- | ------------------------- |
  | `<Inset space="…" />`             | `<Inset p="…" />`         |
  | `<Inset spaceX="…" spaceY="…" />` | `<Inset px="…" py="…" />` |

  The discriminated union shape is unchanged: `p` is mutually exclusive with `px`/`py`. Token vocabularies are unchanged (`InsetSpacingTokens` for `p`, `PaddingSpacingTokens` for `px`/`py`).

### Patch Changes

- 727163c: feat([DST-1134]): add `<RangeCalendar>` component (alpha)

  Adds a new `<RangeCalendar>` for selecting a contiguous or non-contiguous date range, built on react-aria's `<RangeCalendar>` with Marigold conventions (`disabled`, `readOnly`, `error`, `dateUnavailable`, `allowsNonContiguousRanges`). Supports up to three side-by-side months via `visibleDuration`, stacking vertically below the `sm` breakpoint; the same responsive stacking now applies to multi-month `<Calendar>` for parity. `description` and `errorMessage` route through `<FieldBase>` so the help/error UI matches the rest of the form-component family (TriangleAlert icon + HelpText container). Ships as an alpha component with a stub docs page under the form section.

  [DST-1134](https://reservix.atlassian.net/browse/DST-1134)

- 8c8e2da: docs(DST-1382): expand Drawer documentation with use cases and decision framework

  Rewrites the Drawer docs to lead with a defining principle (supplementary, in-context, light task; non-modal on desktop), adds a decision framework (Drawer vs Dialog, routing to a page instead), and documents six canonical use cases: detail-row inspection, quick edit/create from a list, filter panel, comments and activity, contextual utility, and multi-field bulk edit. New demos illustrate the table-row inspection, comments/activity, and Table+ActionBar bulk-edit patterns. Filter pattern moved to a `## Related` section.

- a244486: docs(DST-1308): consolidate icon documentation onto the Iconography page

  Merge the former `/foundations/icons` and `/components/content/icon` pages into `/foundations/iconography` so principles, catalog, and engineering API live in one place. The new `Using icons in code` section covers installation, importing, sizing, color (`currentColor` + `className` recommended; `color` prop is literal CSS), filled brand icons, and accessibility (auto `aria-hidden`).

  ## Migration table

  Old names from the legacy `@marigold/icons` set and their Lucide replacement. Names marked _custom_ are retained brand icons that still ship from `@marigold/icons` directly.

  ### UI

  | Old             | New                |
  | --------------- | ------------------ |
  | Add             | `Plus`             |
  | ArrowDown       | `ArrowDown`        |
  | ArrowLeft       | `ArrowLeft`        |
  | ArrowRight      | `ArrowRight`       |
  | ArrowUp         | `ArrowUp`          |
  | BurgerMenu      | `Menu`             |
  | Check           | `Check`            |
  | ChevronDown     | `ChevronDown`      |
  | ChevronLeft     | `ChevronLeft`      |
  | ChevronRight    | `ChevronRight`     |
  | ChevronUp       | `ChevronUp`        |
  | CircleChecked   | `CircleDot`        |
  | CircleUnchecked | `Circle`           |
  | Delete          | `Trash2`           |
  | ExternalLink    | `ExternalLink`     |
  | Eye             | `Eye`              |
  | Filter          | `ListFilter`       |
  | IconMore        | `Ellipsis`         |
  | Remove          | `Minus`            |
  | Search          | `Search`           |
  | SettingDots     | `EllipsisVertical` |
  | SquareChecked   | `SquareCheck`      |
  | SquareUnchecked | `Square`           |

  ### Info

  | Old             | New                    |
  | --------------- | ---------------------- |
  | Accessible      | `Accessibility`        |
  | AutoRenew       | `RefreshCcw`           |
  | Banned          | `Ban`                  |
  | BatteryCharging | `BatteryCharging`      |
  | BatteryEmpty    | `BatteryLow`           |
  | BatteryFull     | `BatteryFull`          |
  | BatteryHalf     | `BatteryMedium`        |
  | Bus             | `BusFront`             |
  | Calendar        | `Calendar`             |
  | Camera          | `Camera`               |
  | Clock           | `Clock`                |
  | Direction       | `SquareArrowUpRight`   |
  | Email           | `Mail`                 |
  | EventDate       | `Calendar1`            |
  | Exclamation     | `TriangleAlert`        |
  | Feedback        | `MessageSquareMore`    |
  | Food            | `Utensils`             |
  | Globe           | `Globe`                |
  | Home            | `House`                |
  | Info            | `Info`                 |
  | Marker          | `MapPin`               |
  | MobilePhone     | `Smartphone`           |
  | MobileSignal    | `SignalHigh`           |
  | Notification    | `MessageSquareWarning` |
  | Parking         | `CircleParking`        |
  | PDF             | `PDF` _(custom)_       |
  | Reports         | `FileText`             |
  | Required        | `Asterisk`             |
  | ResaleLogbook   | `BookOpenText`         |
  | Spinner         | `Loader`               |
  | Thumb           | `ThumbsUp`             |
  | Truck           | `Truck`                |
  | Wifi            | `Wifi`                 |

  ### Action

  | Old          | New                     |
  | ------------ | ----------------------- |
  | Cancel       | `CircleX`               |
  | Crop         | `Crop`                  |
  | Download     | `Download`              |
  | Edit         | `Pencil`                |
  | ExportFile   | `SquareArrowOutUpRight` |
  | FormatBold   | `Bold`                  |
  | FormatItalic | `Italic`                |
  | FormatSize   | `ALargeSmall`           |
  | HighlightOff | `Power`                 |
  | Location     | `LocateFixed`           |
  | Lock         | `Lock`                  |
  | LockOpen     | `LockOpen`              |
  | Logout       | `LogOut`                |
  | Pause        | `Pause`                 |
  | Picture      | `Image`                 |
  | Play         | `Play`                  |
  | ResaleEdit   | `Cog`                   |
  | Restart      | `RotateCcw`             |
  | RotateLeft   | `RotateCcw`             |
  | RotateRight  | `RotateCw`              |
  | Save         | `Save`                  |
  | Sort         | `ChevronsUpDown`        |
  | SortDown     | `ChevronDown`           |
  | SortUp       | `ChevronUp`             |
  | Star         | `Star`                  |
  | Stop         | `CircleStop`            |
  | Underlined   | `Underline`             |
  | Zoom         | `ZoomIn`                |

  ### Ticketing

  | Old             | New                          |
  | --------------- | ---------------------------- |
  | Deal            | `BadgePercent`               |
  | DesignTicket    | `DesignTicket` _(custom)_    |
  | GiftCard        | `GiftCard` _(custom)_        |
  | Membership      | `IdCardLanyard`              |
  | Pickup          | `Store`                      |
  | Price           | `Euro`                       |
  | Resale          | `Resale` _(custom)_          |
  | Scanner         | `Scanner` _(custom)_         |
  | Seat            | `Armchair`                   |
  | Selling         | `Tag`                        |
  | Stadium         | `Stadium` _(custom)_         |
  | Ticket          | `Ticket`                     |
  | TicketInsurance | `TicketInsurance` _(custom)_ |
  | Turnstile       | `Turnstile` _(custom)_       |

  ### User

  | Old                    | New            |
  | ---------------------- | -------------- |
  | Cart                   | `ShoppingCart` |
  | CreditCard             | `CreditCard`   |
  | Group                  | `UsersRound`   |
  | Id                     | `IdCard`       |
  | SmilieDissatisfied     | `Frown`        |
  | SmilieNeutral          | `Meh`          |
  | SmilieSatisfied        | `Smile`        |
  | SmilieVeryDissatisfied | `Angry`        |
  | SmilieVerySatisfied    | `Laugh`        |
  | User                   | `UserRound`    |

  ### Social

  | Old       | New                    |
  | --------- | ---------------------- |
  | Google    | `Google` _(custom)_    |
  | Instagram | `Instagram` _(custom)_ |
  | Share     | `Share2`               |
  | Twitter   | `Twitter` _(custom)_   |

  `TwitterX` is also available for the post-rebrand X mark; `Twitter` _(custom)_ remains for the bird mark.

- 496a9f2: feat(SelectList): standardized API, item layout, and visual distinction from ListBox (DST-1076)

  `<SelectList>` has been refined into a first-class form field for picking one or many items from a visible list of rich two-line rows. This release contains breaking renames and a tightened type surface.

  **Breaking changes**
  - `SelectList.Item` → **`SelectList.Option`**. The option semantic matches `Select.Option` and the HTML `<option>` mental model. Update any `<SelectList.Item>` usage to `<SelectList.Option>`.
  - `SelectList.Action` has been **removed**. Drop your `<ActionMenu>` or `<IconButton>` directly inside `<SelectList.Option>` — the component positions, sizes, and styles the nested control automatically via `ButtonContext`. Limit: one action per option (multi-button groups will arrive with a future `ActionGroup`).
  - Leading-image slot has been **removed**. Compose images inside `<Text slot="label">` (or anywhere in children) as you see fit.
  - `selectionMode="none"` is no longer accepted. `SelectList` is a form field; the default is now `"single"`.
  - `onChange` is strictly typed per `selectionMode`: `(key: Key | null) => void` for single, `(keys: Key[]) => void` for multiple. The shape matches `Select<T, M>`. Passing `setState` directly may require adapting the callback.

  **Other changes**
  - **Selection indicator** — single-select rows render a visible radio circle; multi-select renders a checkbox.
  - **Label & description slots** — use `<Text slot="label">` and `<Text slot="description">` inside `<SelectList.Option>`. The row skeleton is `selection · label + description · action (optional)`.
  - **Dev-mode warning** when `textValue` is missing on an option whose children aren't a plain string.
  - **Own theme entry** — `SelectList` ships a dedicated theme component. The theme exposes first-class `label`, `description`, and `action` entries; slot styling no longer uses descendant selectors. Consumers with custom themes must add or update a `SelectList` entry.

  **Documentation**

  The SelectList docs page is rewritten around the new API. Adds an anatomy diagram, a decision table for choosing between `<SelectList>` and lighter controls (`<Radio.Group>`, `<Checkbox.Group>`, `<Select>`, `<Combobox>`, `<TagField>`), and dedicated sections for multi-selection, per-row actions (decision-help and configuration patterns), horizontal orientation, and empty state. Replaces selected prose with Do/Don't tiles. Tightens the accessibility section to what's specific to SelectList (keyboard model, label requirement, `textValue` for rich rows).

  **Migration**

  ```diff
  - <SelectList selectionMode="none">
  -   <SelectList.Item id="free">
  -     <SelectList.Action>
  -       <IconButton aria-label="Info"><Info /></IconButton>
  -     </SelectList.Action>
  -     Free
  -   </SelectList.Item>
  - </SelectList>
  + <SelectList selectionMode="single">
  +   <SelectList.Option id="free">
  +     Free
  +     <IconButton aria-label="Info"><Info /></IconButton>
  +   </SelectList.Option>
  + </SelectList>
  ```

- 63af0c1: docs(DST-1313): add settings form pattern and documentation:

  Add settings form and event form pattern examples at `/examples/settings-form` and `/examples/event-form`. The settings form demonstrates tabbed navigation, independent section saves with Panel, collapsible advanced fields, and a danger zone with confirmation dialogs. The event form shows a single-submit form with multiple Panel sections. Updates the forms pattern documentation with a Panels subsection and links to both demos.

  [DST-1313](https://reservix.atlassian.net/browse/DST-1313)

- 4b02dfe: feat([DST-1388]): split prop tables into main, aria and handler groups

  The interactive Props table (`<AutoTypeTable>`) on each component page now shows the meaningful API props by default and tucks `aria-*` / `role` attributes and React DOM event handlers into separate collapsible sections (e.g. Button drops from 112 visible props to 39 main + 10 aria + 63 handlers). The static markdown pipeline that feeds the LLM/MCP `search_docs` index is intentionally untouched, so machine-readable docs continue to expose the full prop list.

  [DST-1388](https://reservix.atlassian.net/browse/DST-1388)

- 20bf9c1: docs([DST-1314]): add full data management pattern with filtering

  Add a full-page data management pattern example at `/examples/filter` demonstrating venue browsing with multi-criteria filtering. The example includes a toolbar with search and filter controls, applied filter chips for active filter display, and a paginated data table all coordinated through URL state via `nuqs`.

- Updated dependencies [727163c]
- Updated dependencies [cc568e3]
- Updated dependencies [566c468]
- Updated dependencies [9f4dc97]
- Updated dependencies [2014edf]
- Updated dependencies [3c6a943]
- Updated dependencies [f8fbef9]
- Updated dependencies [4742e8e]
- Updated dependencies [496a9f2]
- Updated dependencies [a5678ed]
- Updated dependencies [5f2e9a0]
- Updated dependencies [496a9f2]
- Updated dependencies [8b754f0]
- Updated dependencies [5744bbf]
- Updated dependencies [2d9d6fd]
- Updated dependencies [2ff7bda]
  - @marigold/components@18.0.0-beta.1
  - @marigold/theme-rui@6.0.0-beta.1
  - @marigold/system@18.0.0-beta.1
  - @marigold/icons@2.0.0-beta.1

## 18.0.0-beta.0

### Major Changes

- f629319: refactor([DST-1283]): **Breaking Change** — Remove `<Multiselect>` (and the `react-select` dependency) from `@marigold/components`.

  Use `<TagField>` instead.

- 724f0ce: refa([DST-1162]): **Breaking changes**: The `Card` component has been refactored into a compound component pattern.

  **What changed:**
  - The previous prop-based API (`padding`, `space`, etc.) has been removed.
  - Content must now be composed using explicit sub-components: `Card.Header`, `Card.Content`, `Card.Footer`, and `Card.Preview`.
  - A `CardContext` is now required — sub-components will throw an error if used outside of a `<Card>`.

  **Migration:**

  ```tsx
  // Before
  <Card>
    <SomeContent />
  </Card>

  // After
  <Card>
    <Card.Header>Title</Card.Header>
    <Card.Content><SomeContent /></Card.Content>
    <Card.Footer>Actions</Card.Footer>
  </Card>
  ```

### Minor Changes

- 6587493: refa([DST-1298]): Refactor Divider component: API, styling, and docs

  We fixed the vertical orientation of the divider, which previously didn't work.
  Added new Divider stories and updated the Divider docs.

- 91f4312: feat: add MCP server for semantic search over Marigold docs

  Adds an MCP (Model Context Protocol) server at `/mcp` that lets AI coding assistants (Claude Code, VS Code Copilot, etc.) semantically search the Marigold documentation. An ETL pipeline (`pnpm build:embeddings`) chunks the MDX docs and generates vector embeddings via AWS Bedrock Titan v2, served via Streamable HTTP transport with Keycloak-authenticated access.

  [DST-1166](https://reservix.atlassian.net/browse/DST-1166)

### Patch Changes

- a69e719: refactor: adopt `Sidebar.Nav` `current` prop in demos and stories

  Replaces the hand-rolled `active={currentPath === '/...'}` pattern across Sidebar and AppLayout demos (documentation) and the `AppLayout` Storybook story with the new `current` prop on `Sidebar.Nav` (shipped in DST-1322 / #5306). The order-detail demo additionally leverages the new prefix-match semantics, so `/orders/:id` routes automatically highlight the `/orders` nav item without a regex fallback.

  No consumer-facing package behavior changes — only demos and an internal story.

- 7aa5128: Add unified demo app at `/examples` that consolidates all pattern demos (filter, form, inventory) alongside a full app-shell example. A shared shell layout renders the sidebar, breadcrumbs, and section switcher from a single navigation tree; each example page links back to its corresponding pattern guidelines. Removes all standalone pattern pages in favor of colocated demo routes.
- 1dbb3e2: fix(docs): make MCP and embedding env vars optional so `pnpm build:docs` works locally without `AWS_BEDROCK_*`, `OIDC_*`, or `BLOB_READ_WRITE_TOKEN` set. Also corrects the `claude mcp add marigold-docs` snippet to use the positional URL argument instead of `--url`.
- 0bf3239: fix: redesign Do/Don't guideline cards to match fumadocs

  Replaces the legacy Do/Don't design with a tinted card layout that uses fumadocs design tokens (`--color-fd-success`/`--color-fd-error`) and `lucide-react` icons. Adds proper dark mode support, which was previously broken due to hardcoded light-mode colors.

  [DST-1348](https://reservix.atlassian.net/browse/DST-1348)

- 2d8b8a3: docs(DST-1326): restructure the Layouts foundation around `Panel` + primitives

  Reworks the Layouts foundation page to frame the two responsibilities explicitly: `Panel` for page-level content sectioning, and the atomic layout primitives (`Stack`, `Inline`, `Inset`, `Split`, `Center`, `Tiles`, `Columns`) for everything inside. Adds a "Choosing the right layout" decision table, collapses the previous two-tier framing that implicitly treated `Panel` and `AppLayout` as peers, and replaces the wireframe demo with an annotated SVG anatomy diagram that mirrors the `Panel` and `Sidebar` anatomies. Also trims the component-principles Layout section to defer to this page, switches the `concepts-spacing` demo to `Wireframe.Box` for nicer visuals, and fixes `Wireframe.Box` colours after the `secondary-*` token removal by falling back to the Tailwind neutral palette.

- c821902: docs([DST-1032]): Revise installation guideline

  Revised the whole installation Guideline, to make it up to date and fix stuff that wasn't working.
  It now contains a more detailed description and has better examples.
  Users and AI should now be able to create a new project with Marigold, without a problem.

- 8326bf7: docs(DST-1326): add `Panel` component documentation

  MDX page, anatomy diagrams (header + collapsible), and a full set of demos covering appearance, variants, header actions, collapsible sections (incl. controlled + error state), footer, bleed content, danger-zone rows, and a `Panel` vs `Card` comparison.

- 9830f43: docs(DST-1331): flesh out app-shell example pages with realistic content

  Replaces the `PlaceholderPage` stand-in on the Analytics, Billing, General, Security, Teams, and Users routes with proper example screens built entirely from Marigold components. Each page uses `Panel` for page-level sections and reserves `Card` for repeating collection items (payment methods, active sessions, team cards, stat tiles). Removes the now-unused `PlaceholderPage` component.

- 7d96a7a: fix(docs): pre-compute prop-table data at build time, eliminate ts-morph from the runtime, ship per-page markdown and the page manifest as static assets.

  The Vercel preview build for the docs failed on `pnpm build` with:

  ```
  TypeError: Cannot read private member #state from an object whose class did not declare it
      at Reflect.get (<anonymous>)
  Export encountered an error on /api/manifest.json/route, exiting the build.
  ```

  Same crash subsequently surfaced on `/api/md/[...slug]/route` once the manifest was patched.

  **Root cause** (three things composing into one bug):
  1. Node 22+ undici's `Response` uses **private class fields** (`#state`) — see [undici#4290](https://github.com/nodejs/undici/issues/4290), [node#58814](https://github.com/nodejs/node/issues/58814).
  2. Next.js 16's `force-static` route-handler prerender wraps the returned `Response` in a JavaScript `Proxy`.
  3. The Proxy's handlers use `Reflect.get` to forward property access. JavaScript's private-field semantics intentionally prevent `Reflect.get` from forwarding through a Proxy when the receiver isn't an instance of the class declaring the field.

  So when Next.js's static exporter touches the proxied `Response` during prerender, undici's getters call `Reflect.get(target, '#state')`, which throws. The route handlers themselves run fine — the crash is on the way out, in the framework's prerender wrapper. The bug is environment-specific (Node 22+ × `force-static` × Vercel build) and does not reproduce locally on older Node versions.

  **Fix and surrounding cleanup**

  The data both endpoints serve (per-page markdown, page-index manifest) is fully static at build time. Rather than re-introduce route handlers and dance around the prerender Proxy with `await connection()` / cache headers / `outputFileTracingIncludes`, they're now plain files in `public/` served directly by Next.js. No route handler runs, no Proxy ever wraps the response — the bug surface is removed entirely. While re-architecting, ts-morph was eliminated from the runtime entirely; type extraction now happens in a single build-script pass.

  **User-visible changes**
  - Per-page raw markdown is served at `<page-url>.md` (e.g. `/components/actions/button.md`) — written to `public/<slug>.md` at build time, served by Next.js as a static asset (`Content-Type: text/markdown; charset=UTF-8`). No rewrite, no route handler.
  - The docs page-index manifest is served at `/manifest.json` — written to `public/manifest.json`, served as a static asset (`Content-Type: application/json; charset=UTF-8`). Each entry's `url` field points at the slug-mirror `<page-url>.md` path.
  - `<AutoTypeTable package="system" />` (used by `svg/index.mdx` and `icon/index.mdx`) now produces a populated props table in the markdown output. The previous custom ts-morph plugin only handled `packages/components/src/`, so system-package types silently rendered as empty.
  - `<AppearanceTable>` rendering in markdown now matches the HTML output exactly — they read from the same `@marigold/theme-rui/appearances` map. Four components shift in `<page-url>.md` output as a result: `Menu` gains `destructive` (it lives on the `MenuItem` slot in cva, was missed by the old ts-morph regex), `LinkButton` gains `destructive-ghost` (its `Props` interface omits it but the theme defines it), `Panel.size` gains `default`, `Link.size` gains `default | small`. AppearanceTable description cells render as plain text instead of `inlineCode` — descriptions aren't code.
  - HTML and Markdown prop tables show identical type strings — both go through `autoTypeTableTransform`, so design-system aliases (`Scale | SpacingTokens` etc.) appear consistently. Function types collapse to `function` in markdown the same way they already do in HTML.
  - Dead `resolve-design-tokens` markdown plugin removed: its `<ColorTokenTable>` JSX target was retired with the design-tokens content rewrite, but the plugin still referenced deleted `ui/ColorTable.tsx` / `ui/ColorTokens.tsx` and crashed every markdown build with ENOENT.

  **Architecture**

  ```
  pnpm build (or dev)
    ├─ build:registry      → .registry/demos.{tsx,json}     (unchanged)
    ├─ build:types  NEW    → .registry/props.json           (one ts-morph pass)
    ├─ build:changelog                                       (unchanged)
    ├─ build:manifest      → public/manifest.json           (static asset)
    ├─ build:md            → public/<slug>.md               (static assets)
    └─ next build
  ```

  At request time:
  - `<AutoTypeTable>` (RSC) reads `.registry/props.json` synchronously and renders via fumadocs-ui's `<TypeTable>`. No ts-morph, no async generator, no FS cache lookup per render.
  - `<AppearanceTable>` (RSC) reads `@marigold/theme-rui/appearances` directly (already the existing pattern).
  - `/manifest.json` and `/<slug>.md` are served as static assets from `public/` by Next.js.

  **Internals**
  - `docs/lib/props-data.ts` (NEW) — typed `getPropTable({ path, name, package })` reading from `.registry/props.json`. Single source of truth for both consumers.
  - `docs/scripts/build-types.ts` (NEW) — scans MDX files for `<AutoTypeTable>` references, deduplicates, calls fumadocs-typescript's generator with `autoTypeTableTransform` once per unique tuple, writes `.registry/props.json`. fumadocs FS cache lives at `.registry/.cache/fumadocs-typescript` so subsequent runs are fast when component sources are unchanged: cold ~17s, warm ~0.3s.
  - `docs/scripts/build-md.ts` — writes per-page markdown to `public/<slug>.md`; cleans only `.md` files in slug-root subtrees so existing image / asset directories under `public/` are untouched.
  - `docs/scripts/build-manifest.mjs` — writes the page manifest to `public/manifest.json`.
  - `docs/ui/AutoTypeTable.tsx` — thin wrapper around `fumadocs-typescript/ui`'s `<AutoTypeTable>` with a mock `Generator` that just looks up `.registry/props.json`. The fumadocs `/ui` entry doesn't import ts-morph, so this keeps ts-morph entirely out of the runtime bundle while still using the same `<TypeTable>` shell (collapsibles, hash deep-linking, Shiki).
  - `docs/lib/markdown/plugins/resolve-props-table.ts` — synchronous remark plugin; reads from `.registry/props.json` via `getPropTable`. No more async, no more generator call, no more `pLimit(4)` ts-morph contention in `build-md.ts`.
  - `docs/lib/markdown/plugins/resolve-appearance-table.ts` — drops ts-morph entirely; imports `appearances` from `@marigold/theme-rui/appearances`.
  - `docs/app/manifest.json/route.ts` — deleted (replaced by static asset).
  - `docs/app/api/md/[...slug]/route.ts` — deleted (replaced by static assets).
  - `docs/lib/typescript.ts` — deleted (no longer used at runtime; build-time helpers folded into `scripts/build-types.ts`).
  - `next.config.mjs` — `serverExternalPackages: ['ts-morph', 'typescript']`, the `/<slug>.md → /api/md/<slug>.md` rewrite, and the route-handler `outputFileTracingIncludes` entries are all removed.
  - `ts-morph` moved from runtime dependencies to devDependencies.

  **Performance** (`pnpm build:md` 128 files):

  |                    | before this PR | after |
  | ------------------ | -------------: | ----: |
  | `build:types` cold |              — |  ~17s |
  | `build:types` warm |              — | ~0.3s |
  | `build:md`         |           ~10s |   ~8s |

  `build:types` only reruns ts-morph for source files whose content changed. The registry cache is local-only at `.registry/.cache/fumadocs-typescript/`.

- 774a11a: fix(docs): serve per-page markdown and the page manifest as static assets, eliminate ts-morph from the runtime.

  Backport of the static-files architecture from `beta-release` (PR #5372). On `main`, `app/api/md/[...slug]/route.ts` still uses `force-static` with `generateStaticParams` returning `NextResponse.json(...)`, which is the same pattern that crashes on Vercel under Node ≥22 + Next.js 16:

  ```
  TypeError: Cannot read private member #state from an object whose class did not declare it
      at Reflect.get (<anonymous>)
  ```

  Three things compose into the bug: Node 22+ undici's `Response` uses private class fields (`#state`); Next.js 16's prerender wraps the returned `Response` in a `Proxy`; the Proxy uses `Reflect.get` to forward access, which can't reach private fields declared on a class the receiver isn't an instance of (per the JavaScript spec). See [undici#4290](https://github.com/nodejs/undici/issues/4290), [node#58814](https://github.com/nodejs/node/issues/58814).

  Production has been masked by 10-day-old CDN caches; the next non-trivial redeploy of `main` would have hit the same crash that surfaced on `beta-release`.

  **Fix.** Both endpoints serve fully static data — write it to `public/` at build time and let Next.js serve it directly. No route handler runs, no Proxy ever wraps a `Response`, so the bug surface is removed. While re-architecting, ts-morph was eliminated from the runtime: type extraction now happens once at `pnpm build:types`, writing `.registry/props.json` for both the `<AutoTypeTable>` server component and the markdown-build remark plugin to read.

  **User-visible changes**
  - `/manifest.json` and `/<page-url>.md` (e.g. `/components/actions/button.md`) are now plain static assets in `public/`. No rewrite, no route handler. Same URLs as before.
  - `<AutoTypeTable package="system">` (used by `svg/index.mdx` and `icon/index.mdx`) now produces a populated props table in markdown output. The previous custom ts-morph plugin only handled `packages/components/src/`, so system-package types silently rendered as empty.
  - `<AppearanceTable>` markdown output now matches the HTML output exactly — both read the same `@marigold/theme-rui/appearances` map. Four components shift in their `.md` output: `Menu` gains `destructive`, `LinkButton` gains `destructive-ghost`, `Panel.size` gains `default`, `Link.size` gains `default | small`. AppearanceTable description cells render as plain text instead of `inlineCode`.
  - HTML and markdown prop tables show identical type strings — both go through `autoTypeTableTransform`, so design-system aliases (`Scale | SpacingTokens` etc.) appear consistently.
  - Dead `resolve-design-tokens` markdown plugin removed: it referenced deleted `ui/ColorTable.tsx` / `ui/ColorTokens.tsx` and crashed every markdown build with ENOENT.

  **Architecture**

  ```
  pnpm build (or dev) → pnpm build:assets && next ...

  build:assets (parallel):
  ├─ build:registry   →  .registry/demos.{tsx,json}
  ├─ build:changelog  →  content/.../release.mdx
  ├─ build:manifest   →  public/manifest.json
  └─ build:types  NEW →  .registry/props.json   (one ts-morph pass)
          │
          ▼
      build:md        →  public/<slug>.md
  ```

  ts-morph runs once at build time and is now a `devDependency` only. `<AutoTypeTable>` reads the pre-computed JSON synchronously and renders via fumadocs-ui's `<TypeTable>` shell. See `docs/README.md` for the full script catalog.

- a7a210b: docs(DST-1385): document Switch `variant="settings"` and the auto-save rule

  Adds a Button-style variant table under `## Appearance` summarising `default` and `settings`, rewrites `Settings and preference` with placement guidance and the reasoning for why switches must live on auto-save surfaces (light-switch metaphor + `role="switch"` ARIA contract + save-semantics conflict), and adds a warning Callout reserving `variant="settings"` for auto-save surfaces.

- b5e6e0d: docs(DST-1361): fix column alignment in Table documentation demos. Several demos contradicted the alignment guidelines described in the Table docs (numeric right, text left, center only for icons/status). The action-menu demo centered its row actions with `<Inline alignX="center">` while the column header was left-aligned, and the `table-editable`, `table-links`, and `table-sticky` demos had numeric Rating / Capacity columns rendered left-aligned. The demos now match the documented alignment rules.
- Updated dependencies [5cd5290]
- Updated dependencies [adb8a18]
- Updated dependencies [326f707]
- Updated dependencies [84d3213]
- Updated dependencies [b7c132d]
- Updated dependencies [6587493]
- Updated dependencies [f16b887]
- Updated dependencies [f629319]
- Updated dependencies [93f9ef1]
- Updated dependencies [8326bf7]
- Updated dependencies [bfea9df]
- Updated dependencies [8326bf7]
- Updated dependencies [d35022b]
- Updated dependencies [1cac70d]
- Updated dependencies [968bc0b]
- Updated dependencies [cddcfd3]
- Updated dependencies [e33a1e7]
- Updated dependencies [20a42b0]
- Updated dependencies [00d93c8]
- Updated dependencies [c2a1c72]
- Updated dependencies [326f707]
- Updated dependencies [724f0ce]
- Updated dependencies [62cca29]
- Updated dependencies [8902b10]
- Updated dependencies [de34b15]
- Updated dependencies [04111ca]
  - @marigold/theme-rui@6.0.0-beta.0
  - @marigold/system@18.0.0-beta.0
  - @marigold/components@18.0.0-beta.0
  - @marigold/icons@1.3.39-beta.0

## 17.9.1

### Patch Changes

- Updated dependencies [cd9dd4d]
- Updated dependencies [76fca24]
  - @marigold/theme-rui@5.5.1
  - @marigold/components@17.9.1
  - @marigold/system@17.9.1
  - @marigold/icons@1.3.45

## 17.9.0

### Minor Changes

- 7fc3b53: feat(DST-1446): `marigold search` to find components by docs content

  Adds `marigold search <query>`, which ranks components by matching the query against their docs content (title, description, section headings, and section prose), not just the component name. This collapses the "list → guess → docs → retry" discovery loop (3 to 5 calls) that AI agents run today into a single ranked, snippet-bearing, deep-linked result.

  - **CLI:** new `loadSearchIndex()` / `searchComponentDocs()` library functions and a `search` command wrapping them, with `--limit`, `--format markdown|json|plain`, `--fresh` and `--offline` (reusing the existing cache and `sanitizeRemote` — no new dependencies). Scoring weights title ×3, description ×2, each matching heading ×2, and each matching section snippet ×1. Tab completion and telemetry cover the new command. No-match exits 0 (`[]` for `--format json`).
  - **Docs:** `build-manifest.mjs` now also emits `public/component-search.json` — a content index over the component MDX (per-component `headings` plus prose-bearing `{ heading, snippet }` sections, with JSX/imports/code-fences stripped). It is written after `manifest.json` so a content-index bug can never block the manifest that `list`/`docs` depend on.

### Patch Changes

- a912c89: Improve spacing between sidebar navigation sections for better visual separation.
- c5bfbb1: docs(DST-1405): document the Marigold CLI on the docs site

  Adds a new **CLI** page under Getting Started (`/getting-started/cli`). The single page covers installation (npm / pnpm / npx), usage with AI agents, every command (`docs`, `list`, `examples`, `init`, `completion`, `telemetry`) with flags and examples, and configuration (environment variables and per-OS cache / config locations). Content mirrors `packages/cli/README.md`.

  Cross-links were added from the Installation page (`marigold init` as a faster setup path) and the Usage with AI page (the AI-agents section of the new CLI page).

- Updated dependencies [ed2d9ae]
- Updated dependencies [e686474]
- Updated dependencies [2fc7b96]
- Updated dependencies [ed2d9ae]
- Updated dependencies [508ec2c]
- Updated dependencies [24354a9]
- Updated dependencies [4d44517]
  - @marigold/components@17.9.0
  - @marigold/theme-rui@5.5.0
  - @marigold/system@17.9.0
  - @marigold/icons@1.3.44

## 17.8.0

### Patch Changes

- 4a4ab6b: docs(DST-1417): add Responsive Design foundations page

  Documents Marigold's mobile-first breakpoint scale, the `useResponsiveValue` / `useSmallScreen` hooks, and the 320px minimum supported width (a support floor, not a breakpoint). Also adds an "Extra Small Screen (320px)" viewport to Storybook for testing layouts at the floor.

- 7877bc6: feat(DST-1421): `marigold examples` commands to expose application patterns

  Adds `marigold examples list` and `marigold examples get <slug>` so AI agents (and humans) can discover and retrieve Marigold's application-level reference patterns from the terminal, mirroring the library-first architecture of the `docs`/`list` commands.
  - **CLI:** new `listExamples()` / `getExample(slug)` library functions and a `examples` command wrapping them, with `--format markdown|json|plain`, `--fresh` and `--offline` (reusing the existing cache layer). Tab completion and telemetry are extended to cover the new command and example slugs.
  - **Docs:** a new `build-examples.mjs` registry step emits `public/mcp/examples.json` and `public/mcp/examples/<slug>.json` from colocated `*.marigold-pattern.yaml` sidecars. Examples are discovered by sidecar presence (App-Shell placeholder pages are excluded automatically), and a malformed sidecar fails the build. Sidecars ship for the `filter`, `form` and `inventory` examples.
  - A global framework-transformation note (`marigold docs getting-started/examples-for-agents`) documents porting examples from the Next.js App Router to other frameworks (Vite, etc.) once, rather than per example.

- Updated dependencies [bdda185]
- Updated dependencies [a609642]
- Updated dependencies [60b6e03]
  - @marigold/components@17.8.0
  - @marigold/theme-rui@5.4.1
  - @marigold/system@17.8.0
  - @marigold/icons@1.3.43

## 17.7.0

### Patch Changes

- a42a30b: docs(DST-1377): expand "Usage with AI" page with prompting tips, helpers, and limitations

  The "Usage with AI" page now covers three ways to feed Marigold docs to an AI agent (the marigold-docs MCP server, the public `manifest.json` / per-page `.md` endpoints, and the `@marigold/cli`), alongside a new Prompting tips section (the renamed-prop gotcha, naming Marigold, nudging the MCP, referencing component names), a Reservix AI helpers section surfacing rx-ai-suite (`frontend-dev`, `design-system`, `create-marigold-app`), and a Limitations section setting honest expectations plus a Slack feedback footer.

- Updated dependencies [a6a1cb3]
- Updated dependencies [f4608c6]
- Updated dependencies [4242aa1]
- Updated dependencies [da46e58]
- Updated dependencies [e0d5c7b]
  - @marigold/components@17.7.0
  - @marigold/theme-rui@5.4.0
  - @marigold/system@17.7.0
  - @marigold/icons@1.3.42

## 17.6.0

### Minor Changes

- 6b40542: feat(DST-1264): add `@marigold/cli` — terminal access to Marigold docs, component discovery, and project setup.
  - New package `@marigold/cli` with commands:
    - `marigold docs <Component>` — fetch component documentation (supports `--section`, `--format`, `--fresh`, `--offline`)
    - `marigold list` — list available components (supports `--category`, `--search`)
    - `marigold init` — interactive wizard that installs Marigold packages, edits CSS, wraps the app in `Providers`, and patches the Vite config for Next.js and Vite projects
    - `marigold telemetry <status|enable|disable>` — manage anonymous telemetry
    - `marigold completion <bash|zsh|fish>` — print a shell completion script for tab-completing commands, options, and component names
  - Security: sanitize remote content at the fetch boundary to strip the full ECMA-48 escape set (OSC, DCS, APC/PM/SOS, cursor) so a compromised docs origin can't write to the clipboard via OSC 52 or hijack the terminal; the OSC/DCS matchers are linear-time to avoid ReDoS on adversarial input.
  - Docs site: extended `/api/manifest.json` with categorized components and package version; added `/api/telemetry` ingest route (Upstash Redis).
  - CLAUDE.md: documented CLI usage for AI agents.

  The CLI is designed so AI coding agents can fetch accurate Marigold API data from the terminal instead of guessing from training data. Library exports (`getComponentDocs`, `loadManifest`, …) are available for the MCP server to reuse in a later change.

### Patch Changes

- 7ae875a: docs(DST-1430): reframe ToggleButton as an action button, not a form field or filter

  Rewrites the ToggleButton docs to position it as an action button that retains an active state, used in toolbars, editors, and canvases. The page now states explicitly that `<ToggleButton>` is not a form field or a filter, and that `<ToggleButton.Group>` is a toolbar of independent on/off actions rather than a selection control. The filter demo and the "Selection modes" section are removed; their guidance moves into a strengthened Do/Don't list and an updated Alternative components list that points readers to Checkbox.Group, Switch, Tabs, and Button. A new view-options demo broadens the group example beyond the formatting toolbar.

- 8637d9f: docs(DST-982): add a recommended third-party libraries page

  Adds a new "Recommended Libraries" page under Getting Started that collects the third-party libraries we recommend pairing with Marigold in one place. Until now these recommendations were scattered across individual component and pattern docs, so people only found them by chance. The page groups them by purpose (styling & build, data fetching, forms & validation, routing & URL state, dates, testing, and fonts), gives a brief note on when to use each, and links both the library's official docs and our own references. Registered in the Getting Started navigation after Installation.

- a289d42: chore(deps): update react-aria

  Bumps the react-aria packages and `tailwindcss-react-aria-components` (theme-rui).

  Note: following the react-aria update, `Switch` now toggles with the Space key
  to match native checkbox behavior. It no longer toggles on Enter.

- Updated dependencies [6f24f07]
- Updated dependencies [9436cbc]
- Updated dependencies [737c0a9]
- Updated dependencies [c619ffd]
- Updated dependencies [1c5c5fd]
- Updated dependencies [a289d42]
  - @marigold/components@17.6.0
  - @marigold/theme-rui@5.3.2
  - @marigold/system@17.6.0
  - @marigold/icons@1.3.41

## 17.5.1

### Patch Changes

- Updated dependencies [6517e25]
- Updated dependencies [3b29d91]
- Updated dependencies [c65d2a7]
  - @marigold/theme-rui@5.3.1
  - @marigold/components@17.5.1
  - @marigold/system@17.5.1
  - @marigold/icons@1.3.40

## 17.5.0

### Minor Changes

- 6587493: refa([DST-1298]): Refactor Divider component: API, styling, and docs

  We fixed the vertical orientation of the divider, which previously didn't work.
  Added new Divider stories and updated the Divider docs.

- 91f4312: feat: add MCP server for semantic search over Marigold docs

  Adds an MCP (Model Context Protocol) server at `/mcp` that lets AI coding assistants (Claude Code, VS Code Copilot, etc.) semantically search the Marigold documentation. An ETL pipeline (`pnpm build:embeddings`) chunks the MDX docs and generates vector embeddings via AWS Bedrock Titan v2, served via Streamable HTTP transport with Keycloak-authenticated access.

  [DST-1166](https://reservix.atlassian.net/browse/DST-1166)

### Patch Changes

- 727163c: feat([DST-1134]): add `<RangeCalendar>` component (alpha)

  Adds a new `<RangeCalendar>` for selecting a contiguous or non-contiguous date range, built on react-aria's `<RangeCalendar>` with Marigold conventions (`disabled`, `readOnly`, `error`, `dateUnavailable`, `allowsNonContiguousRanges`). Supports up to three side-by-side months via `visibleDuration`, stacking vertically below the `sm` breakpoint; the same responsive stacking now applies to multi-month `<Calendar>` for parity. `description` and `errorMessage` route through `<FieldBase>` so the help/error UI matches the rest of the form-component family (TriangleAlert icon + HelpText container). Ships as an alpha component with a stub docs page under the form section.

  [DST-1134](https://reservix.atlassian.net/browse/DST-1134)

- a69e719: refactor: adopt `Sidebar.Nav` `current` prop in demos and stories

  Replaces the hand-rolled `active={currentPath === '/...'}` pattern across Sidebar and AppLayout demos (documentation) and the `AppLayout` Storybook story with the new `current` prop on `Sidebar.Nav` (shipped in DST-1322 / #5306). The order-detail demo additionally leverages the new prefix-match semantics, so `/orders/:id` routes automatically highlight the `/orders` nav item without a regex fallback.

  No consumer-facing package behavior changes — only demos and an internal story.

- 7aa5128: Add unified demo app at `/examples` that consolidates all pattern demos (filter, form, inventory) alongside a full app-shell example. A shared shell layout renders the sidebar, breadcrumbs, and section switcher from a single navigation tree; each example page links back to its corresponding pattern guidelines. Removes all standalone pattern pages in favor of colocated demo routes.
- 1dbb3e2: fix(docs): make MCP and embedding env vars optional so `pnpm build:docs` works locally without `AWS_BEDROCK_*`, `OIDC_*`, or `BLOB_READ_WRITE_TOKEN` set. Also corrects the `claude mcp add marigold-docs` snippet to use the positional URL argument instead of `--url`.
- 0bf3239: fix: redesign Do/Don't guideline cards to match fumadocs

  Replaces the legacy Do/Don't design with a tinted card layout that uses fumadocs design tokens (`--color-fd-success`/`--color-fd-error`) and `lucide-react` icons. Adds proper dark mode support, which was previously broken due to hardcoded light-mode colors.

  [DST-1348](https://reservix.atlassian.net/browse/DST-1348)

- 8c8e2da: docs(DST-1382): expand Drawer documentation with use cases and decision framework

  Rewrites the Drawer docs to lead with a defining principle (supplementary, in-context, light task; non-modal on desktop), adds a decision framework (Drawer vs Dialog, routing to a page instead), and documents six canonical use cases: detail-row inspection, quick edit/create from a list, filter panel, comments and activity, contextual utility, and multi-field bulk edit. New demos illustrate the table-row inspection, comments/activity, and Table+ActionBar bulk-edit patterns. Filter pattern moved to a `## Related` section.

- c821902: docs([DST-1032]): Revise installation guideline

  Revised the whole installation Guideline, to make it up to date and fix stuff that wasn't working.
  It now contains a more detailed description and has better examples.
  Users and AI should now be able to create a new project with Marigold, without a problem.

- 4b02dfe: feat([DST-1388]): split prop tables into main, aria and handler groups

  The interactive Props table (`<AutoTypeTable>`) on each component page now shows the meaningful API props by default and tucks `aria-*` / `role` attributes and React DOM event handlers into separate collapsible sections (e.g. Button drops from 112 visible props to 39 main + 10 aria + 63 handlers). The static markdown pipeline that feeds the LLM/MCP `search_docs` index is intentionally untouched, so machine-readable docs continue to expose the full prop list.

  [DST-1388](https://reservix.atlassian.net/browse/DST-1388)

- 774a11a: fix(docs): serve per-page markdown and the page manifest as static assets, eliminate ts-morph from the runtime.

  Backport of the static-files architecture from `beta-release` (PR #5372). On `main`, `app/api/md/[...slug]/route.ts` still uses `force-static` with `generateStaticParams` returning `NextResponse.json(...)`, which is the same pattern that crashes on Vercel under Node ≥22 + Next.js 16:

  ```
  TypeError: Cannot read private member #state from an object whose class did not declare it
      at Reflect.get (<anonymous>)
  ```

  Three things compose into the bug: Node 22+ undici's `Response` uses private class fields (`#state`); Next.js 16's prerender wraps the returned `Response` in a `Proxy`; the Proxy uses `Reflect.get` to forward access, which can't reach private fields declared on a class the receiver isn't an instance of (per the JavaScript spec). See [undici#4290](https://github.com/nodejs/undici/issues/4290), [node#58814](https://github.com/nodejs/node/issues/58814).

  Production has been masked by 10-day-old CDN caches; the next non-trivial redeploy of `main` would have hit the same crash that surfaced on `beta-release`.

  **Fix.** Both endpoints serve fully static data — write it to `public/` at build time and let Next.js serve it directly. No route handler runs, no Proxy ever wraps a `Response`, so the bug surface is removed. While re-architecting, ts-morph was eliminated from the runtime: type extraction now happens once at `pnpm build:types`, writing `.registry/props.json` for both the `<AutoTypeTable>` server component and the markdown-build remark plugin to read.

  **User-visible changes**
  - `/manifest.json` and `/<page-url>.md` (e.g. `/components/actions/button.md`) are now plain static assets in `public/`. No rewrite, no route handler. Same URLs as before.
  - `<AutoTypeTable package="system">` (used by `svg/index.mdx` and `icon/index.mdx`) now produces a populated props table in markdown output. The previous custom ts-morph plugin only handled `packages/components/src/`, so system-package types silently rendered as empty.
  - `<AppearanceTable>` markdown output now matches the HTML output exactly — both read the same `@marigold/theme-rui/appearances` map. Four components shift in their `.md` output: `Menu` gains `destructive`, `LinkButton` gains `destructive-ghost`, `Panel.size` gains `default`, `Link.size` gains `default | small`. AppearanceTable description cells render as plain text instead of `inlineCode`.
  - HTML and markdown prop tables show identical type strings — both go through `autoTypeTableTransform`, so design-system aliases (`Scale | SpacingTokens` etc.) appear consistently.
  - Dead `resolve-design-tokens` markdown plugin removed: it referenced deleted `ui/ColorTable.tsx` / `ui/ColorTokens.tsx` and crashed every markdown build with ENOENT.

  **Architecture**

  ```
  pnpm build (or dev) → pnpm build:assets && next ...

  build:assets (parallel):
  ├─ build:registry   →  .registry/demos.{tsx,json}
  ├─ build:changelog  →  content/.../release.mdx
  ├─ build:manifest   →  public/manifest.json
  └─ build:types  NEW →  .registry/props.json   (one ts-morph pass)
          │
          ▼
      build:md        →  public/<slug>.md
  ```

  ts-morph runs once at build time and is now a `devDependency` only. `<AutoTypeTable>` reads the pre-computed JSON synchronously and renders via fumadocs-ui's `<TypeTable>` shell. See `docs/README.md` for the full script catalog.

- b5e6e0d: docs(DST-1361): fix column alignment in Table documentation demos. Several demos contradicted the alignment guidelines described in the Table docs (numeric right, text left, center only for icons/status). The action-menu demo centered its row actions with `<Inline alignX="center">` while the column header was left-aligned, and the `table-editable`, `table-links`, and `table-sticky` demos had numeric Rating / Capacity columns rendered left-aligned. The demos now match the documented alignment rules.
- Updated dependencies [5cd5290]
- Updated dependencies [727163c]
- Updated dependencies [3c6a943]
- Updated dependencies [f8fbef9]
- Updated dependencies [4742e8e]
- Updated dependencies [b7c132d]
- Updated dependencies [6587493]
- Updated dependencies [f16b887]
- Updated dependencies [1cac70d]
- Updated dependencies [5744bbf]
- Updated dependencies [e33a1e7]
- Updated dependencies [c2a1c72]
- Updated dependencies [2ff7bda]
- Updated dependencies [8902b10]
- Updated dependencies [de34b15]
- Updated dependencies [04111ca]
  - @marigold/theme-rui@5.3.0
  - @marigold/components@17.5.0
  - @marigold/system@17.5.0
  - @marigold/icons@1.3.39

## 17.4.0

### Patch Changes

- bb8d67a: Add new "Component Principles" foundations page explaining the four pillars of Marigold's component design: accessibility, theming, composition, and layout.
- 5969186: Replace "Governance Process" and "Governance Principles" pages with a new "How to Contribute" page. Simplify the "Get in touch" page to focus on getting help.
- f02cd1b: docs(DST-975): document component variants under Appearance section
  - Add structured variant description tables (`Variant | Description | When to use`) to 14 component documentation pages: Button, SectionMessage, Badge, Card, Text, Accordion, Toast, Tooltip, Link, LinkButton, Divider, Loader, Menu, and Table
  - Retrofit Table's existing bullet list to the consistent table format
  - Improve Card appearance demo with realistic venue data instead of placeholder content

- 39502d3: bugfix[DST-1300]: Readd missing file field anatomy pic
- d01eb55: Add `/api/manifest.json` route that returns a JSON index of all documentation pages for AI agent discovery.
- fc7578c: Write complete ToggleButton documentation with anatomy diagrams, usage demos (standalone toggle, formatting toolbar, filter toggles, disabled state), Do/Don't guidelines, and alternative components section. Merge ToggleButtonGroup docs into the ToggleButton page.
- Updated dependencies [5dfb6da]
- Updated dependencies [f4f7a05]
- Updated dependencies [bbf0832]
- Updated dependencies [3f77810]
- Updated dependencies [85b2eb0]
- Updated dependencies [d341a9d]
- Updated dependencies [d6507d5]
- Updated dependencies [f560d95]
- Updated dependencies [a4b467f]
- Updated dependencies [50566a2]
- Updated dependencies [203baca]
- Updated dependencies [27d13b7]
- Updated dependencies [49fc2e2]
- Updated dependencies [969c8cc]
  - @marigold/theme-rui@5.2.4
  - @marigold/components@17.4.0
  - @marigold/system@17.4.0
  - @marigold/icons@1.3.38

## 17.3.1

### Patch Changes

- 6b00a16: Move markdown parser and plugins from `app/mcp/` to `lib/markdown/`. Serve markdown at `/{page-path}.md` instead of `/mcp/{page-path}.md`. Remove `build:md-docs` script.
- c8653f3: Unify docs UI component locations: move all components from `docs/components/` into `docs/ui/` and replace local Button/Popover with fumadocs imports.
- Updated dependencies [d3374cd]
  - @marigold/components@17.3.1
  - @marigold/theme-rui@5.2.3
  - @marigold/system@17.3.1
  - @marigold/icons@1.3.37

## 17.3.0

### Patch Changes

- 000ec3d: docs[DST-1193]: Refactor `<Calendar>` documentation.
- Updated dependencies [a48059c]
- Updated dependencies [6a29a6c]
- Updated dependencies [f3068d7]
- Updated dependencies [548dcb4]
  - @marigold/components@17.3.0
  - @marigold/theme-rui@5.2.2
  - @marigold/system@17.3.0
  - @marigold/icons@1.3.36

## 17.2.1

### Patch Changes

- Updated dependencies [fd6f323]
  - @marigold/theme-rui@5.2.1
  - @marigold/system@17.2.1
  - @marigold/components@17.2.1
  - @marigold/icons@1.3.35

## 17.2.0

### Minor Changes

- d44ee55: feat([DST-1163]): Add raw markdown MCP endpoint for documentation pages

  Implements `/mcp/[...slug]` route and `pnpm build:md-docs` that converts all MDX documentation pages to clean Markdown format, enabling programmatic access for AI/LLM integration and external tools.
  The custom remark pipeline processes embedded JSX components (component demos, props tables, design tokens) into semantic Markdown with code blocks and tables.

### Patch Changes

- 9db39f0: fix(DST-1243): Replace DateFormat JSX in changelog build script with plain text dates to fix docs crash
- 096fe67: Improve search result ranking by prioritizing pages whose title matches the query over pages that only mention the query in body text.
- d963df2: chore: Update React Aria to newest version
- Updated dependencies [91eb222]
- Updated dependencies [ed928a0]
- Updated dependencies [cf56729]
- Updated dependencies [5d4c915]
- Updated dependencies [b3c7085]
- Updated dependencies [28eba72]
- Updated dependencies [3019d28]
- Updated dependencies [b61ba43]
- Updated dependencies [e6091b6]
- Updated dependencies [efbd292]
- Updated dependencies [7ca2eb1]
- Updated dependencies [f7870ce]
- Updated dependencies [95c22b6]
- Updated dependencies [a3e3e8e]
- Updated dependencies [4a24ad6]
- Updated dependencies [beebd7c]
- Updated dependencies [9de007c]
- Updated dependencies [ed2baef]
- Updated dependencies [b115fda]
- Updated dependencies [61bfc60]
- Updated dependencies [a715f08]
- Updated dependencies [470d81c]
- Updated dependencies [600d09f]
- Updated dependencies [1ec6788]
- Updated dependencies [c3bf8e4]
- Updated dependencies [f63e57f]
- Updated dependencies [d963df2]
  - @marigold/components@17.2.0
  - @marigold/theme-rui@5.2.0
  - @marigold/system@17.2.0
  - @marigold/icons@1.3.34

## 0.0.3

### Patch Changes

- Updated dependencies [fd1b092]
- Updated dependencies [a3042ed]
  - @marigold/components@17.1.0
  - @marigold/system@17.1.0
  - @marigold/theme-rui@5.1.0
  - @marigold/theme-docs@4.1.2
  - @marigold/icons@1.3.33

## 0.0.2

### Patch Changes

- Updated dependencies [fb32888]
  - @marigold/theme-rui@5.0.1
  - @marigold/system@17.0.1
  - @marigold/components@17.0.1
  - @marigold/icons@1.3.32
  - @marigold/theme-docs@4.1.1

## 0.0.1

### Patch Changes

- b8bab20: docs([DST-1201]): Fix AppearanceDemo Select
- Updated dependencies [d8ce791]
- Updated dependencies [34c785a]
- Updated dependencies [96e145a]
- Updated dependencies [196172e]
- Updated dependencies [f756051]
- Updated dependencies [2e3f7d2]
- Updated dependencies [cfa9b99]
- Updated dependencies [00a3c81]
- Updated dependencies [cc61968]
- Updated dependencies [01e6bdb]
- Updated dependencies [2244030]
- Updated dependencies [6c071f0]
- Updated dependencies [44d01a6]
- Updated dependencies [63f1603]
- Updated dependencies [a0564dc]
- Updated dependencies [282b330]
- Updated dependencies [7928a23]
- Updated dependencies [5a90757]
- Updated dependencies [0c00d1d]
- Updated dependencies [0c00d1d]
- Updated dependencies [4645c5d]
- Updated dependencies [59ed05f]
- Updated dependencies [8dd0455]
- Updated dependencies [1469268]
- Updated dependencies [196172e]
- Updated dependencies [31a4e38]
- Updated dependencies [f916a20]
- Updated dependencies [726239d]
- Updated dependencies [1bd9f27]
- Updated dependencies [b8bab20]
- Updated dependencies [b7c64cc]
- Updated dependencies [8a70185]
  - @marigold/components@17.0.0
  - @marigold/theme-rui@5.0.0
  - @marigold/system@17.0.0
  - @marigold/theme-docs@4.1.0
  - @marigold/icons@1.3.31
