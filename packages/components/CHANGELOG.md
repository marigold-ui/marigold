# @marigold/components

## 19.0.0-beta.2

### Major Changes

- b100133: feat(DSTSUP-344): menu trays on small screens drop the Close footer

  **Breaking: menu trays lose their "Close" button.** On small screens a `<Menu>` or `<ActionMenu>` opens as a bottom sheet. Before, that sheet always showed a "Close" button below the list. Now it shows no visible close: it closes when an item is picked, on a tap outside, a swipe down or Escape. Tests that click "Close" in a menu's sheet fail and can't be fixed automatically. Close the sheet another way in the test, for example by pressing Escape. A menu that stays open after a pick, with `selectionMode="multiple"` or `shouldCloseOnSelect={false}` on the menu or on any item, keeps the "Close" button.

  **Breaking: every tray gets a second hidden dismiss button.** Every bottom sheet a component opens on small screens, such as those of `<Select>`, `<ComboBox>`, `<DatePicker>` and `<Menu>`, now has a hidden dismiss button for screen readers after its content, in addition to the one before it. A test that looks up the hidden button by name across the whole page ("Dismiss", or "Schließen" in German) now finds two. Take the first match instead. A test that looks for a visible "Schließen" button should query inside the sheet's dialog, because the hidden ones sit outside it.

### Minor Changes

- 83d3e3a: feat(DST-1983): `variant` and `size` suggest the values of the theme you use

  `variant` and `size` no longer carry a fixed list of values. Each is typed from an interface, such as `ButtonVariants` and `ButtonSizes`, that the theme fills. Your editor suggests the active theme's values, and any other string still typechecks as a prop value.

  If you derive types from these props, for example `Record<NonNullable<TableProps['variant']>, string>` or `Extract<ButtonProps['variant'], 'primary'>`, they now follow the theme's values instead of the old fixed list. Without the theme loaded they contain no values at all.

  To get suggestions for values you add with `extendTheme`, or for a theme maintained outside Marigold, declare them on `'@marigold/components'`:

  ```ts
  export {}; // the file must be a module, or this replaces @marigold/components

  declare module '@marigold/components' {
    interface ButtonVariants {
      tertiary: true;
    }
  }
  ```

  Without any declaration the props are plain strings.

- 83d3e3a: feat(DST-2057): add `DataList` for label and value pairs

  `DataList` shows facts about one record, such as a plan, a date or an amount, as real `<dl>`, `<dt>` and `<dd>` elements, so screen readers announce each label with its value. Write each pair as a `DataList.Item` holding a `DataList.Label` and one or more `DataList.Value`s. By default the label sits beside the value and values are pushed to the end of the row. `orientation="vertical"` puts the label above the value and lays the items out in columns, and `alignValue="left"` starts values right after the label column. The label column sizes itself to the widest label, up to a maximum, and longer labels wrap. Wrap several lists in `DataList.Group` to line up their label columns, and end a breakdown with `variant="total"` on its last item to set the total apart. `size="large"` turns values into key figures, for example a row of KPIs in a vertical list with a line between the columns. The component has no surface of its own, so put it in a `Panel` or another container. It needs this version of `@marigold/theme-rui`, so update both packages together.

  `Text` gets two new variants, `positive` and `negative`, for a change that is good or bad, such as "+9.4%" next to a key figure. They color an icon inside, such as an arrow for the direction, with the existing success and destructive accent colors, and leave the text itself readable. Render them with `as="span"`, because they are made to sit inside a line of text. Add "improvement" or "decline" for screen readers with `VisuallyHidden`, because color alone doesn't say which it is.

- 83d3e3a: feat(DST-766): render skeleton items in a loading SelectList and ListView

  `<SelectList>` and `<ListView>` take `loading`, which marks the list as busy and announces the load to screen readers. The list doesn't announce when the data arrives, so pair it with a status message that announces the result. For the first load, add `skeletonOptionCount` to a `<SelectList>` or `skeletonItemCount` to a `<ListView>`. While the list is `loading` and has no items yet, it shows that many skeleton items instead of its empty state. Nobody can select or open a skeleton item, and "select all" is disabled until the data has arrived. Before the first load, an item shows one bar for its label. After that, skeleton items take the average height of the real items and add a description bar if most items had one. Lists without these props behave as before. If you put skeletons into `emptyState` to show a loading list, replace them with the new props.

- 83d3e3a: feat(DST-766): add a `<Skeleton>` placeholder for content that is still loading

  `<Skeleton>` draws a pulsing shape where content will appear, so a page keeps its layout during the first load. Pick what it stands in for with `variant`: `text` (the default), `label`, `description`, `title`, `field`, `button`, `badge` or `tag`. Each variant takes that component's size from the theme, and `size="small"` or `size="large"` matches the button sizes. `width` (a spacing-scale value, a fraction or `"full"`) and `height` override the size, and `variant="rounded"` draws round images. Arrange several to mirror the content they stand in for, for example a card or a form. A table draws its own skeleton rows, so use `skeletonRowCount` on `<Table.Body>` instead.

  A skeleton is always hidden from screen readers. Announce the load once for the whole region instead: `loading` on a `<Table>` does this already, elsewhere add one status message. All skeletons on a page pulse in step, also ones that appear later, and the pulse stops when reduced motion is requested.

  If your app has its own skeleton component, you can replace it with this one. The docs page covers when to use a skeleton instead of a `<Loader>`, and the Loading States pattern now includes skeletons.

- 83d3e3a: feat(DST-766): render skeleton rows in a loading Table

  `<Table.Body>` takes `skeletonRowCount`. While the table is `loading` and the body has no rows yet, it shows that many skeleton rows instead of its empty state, with a skeleton per column. Nobody can select a skeleton row, and "select all" is disabled until the data has arrived. Each skeleton fills its cell. Before the first load, every cell shows one bar. After that, skeleton rows take the average height of the table's real rows, so the table keeps its height, and each cell shows as many bars as its column had lines. A column of one line keeps the size of its content, so a badge becomes a short pill, an amount a short bar and an icon button a small square. Tables without `skeletonRowCount` behave as before. If you built skeleton rows by hand, replace them with `skeletonRowCount` and drop the `disabledKeys` and selection guard that came with them.

  A loading table announces only that it is loading, not when the rows arrive. The Table and Skeleton docs now say to pair `loading` with a status message that announces the result, such as "42 events".

### Patch Changes

- 83d3e3a: fix(DST-1983): `<Popover>` suggests the `size` values of the theme you use

  `size` on `<Popover>` no longer carries a fixed list of values. It is typed from the new `PopoverSizes` interface, which `@marigold/theme-rui` fills with `small`, `medium`, `large` and `fit`. Declare your own values on `PopoverSizes` to get suggestions for them. Any other string still typechecks.

- 83d3e3a: fix(DST-2068): Escape closes a tray, drawer or mobile sidebar while it slides in

  On small screens, Escape did nothing during the short slide-in of a tray, a `<Drawer>` or the `<Sidebar>` drawer, so it had to be pressed again. It now closes them right away and focus stays on the trigger. A press outside is still ignored while they slide in.

- 83d3e3a: fix(DST-2068): opening the mobile `<Sidebar>` drawer moves focus into it

  On small screens, focus stayed on the page behind the drawer, so Escape did nothing until you pressed Tab. Focus now moves to the current item, or to the branch that holds it when the item itself is out of view. When no item is current, it moves to the close button. Content with `autoFocus` keeps focus. Clicking an empty spot in the drawer no longer stops Escape from working. This also applies to `<Sidebar.Rail>`.

- Updated dependencies [83d3e3a]
- Updated dependencies [83d3e3a]
  - @marigold/system@19.0.0-beta.2

## 19.0.0-beta.1

### Major Changes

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

### Minor Changes

- 3f1fdd1: feat(DST-1801): `Accordion` takes `space`, `p`, `px` and `py` for the spacing of every item

  Set spacing once on the root instead of wrapping each panel's children in `Inset` or `Stack`. `space` sets the gap between the children of each `Accordion.Content`, `py` the content's vertical padding, and `px` the horizontal padding of header and content together, so the title stays aligned with the content. `p` takes an inset token and cannot be combined with `px` or `py`. An explicit `px` wins over the inset of a bled container. Without the props, Accordions render as before. The props need this version of `@marigold/theme-rui`, so update both packages together.

  `AccordionProps` is now a type alias instead of an interface, as `CardProps` is, because `p` and `px`/`py` are mutually exclusive. Using it as a type, or spreading it into `<Accordion>`, works as before. Code that declares `interface MyProps extends AccordionProps` needs `type MyProps = AccordionProps & { … }` instead.

- 4fa2823: feat(DST-1864): let a Divider run edge to edge in surface content

  A horizontal `Divider` placed between sections of `Dialog.Content`, `Drawer.Content`, `Tray.Content`, `Card.Content`, `Panel.Content` or `Panel.CollapsibleContent` now reaches the edges of the surface. This works when the divider is a direct child of the content, or of a `Stack` that is a direct child of it, also when both sit inside a full-width or `unstyled` form. Dividers nested deeper, in a `Stack` aligned left, center or right, in a form with a `maxWidth` other than `full`, or in bled content look the same as before.

  Existing dividers pick up the new look without code changes. There is no prop to opt out. To keep a divider inset, wrap it in its own element, for example a `div`. If you removed a divider because it stopped short of the edges, you can put it back.

- fb444fc: feat(DST-1936): the ActionBar keeps keyboard focus clear of itself

  While an `<ActionBar>` is pinned over a collection, it now scrolls the focused row or control clear of itself, so keyboard navigation never parks focus underneath the bar. This works for a `<ListView>`, a card grid or any other collection the bar sits beside, on a scrolling page and inside a `Scrollable`. If you set `scroll-padding-bottom` on a list's scroll container to keep rows clear of the bar, you can remove it.

- 3c3b37e: feat(DST-1985): accept `disabled`, `readOnly` and `required` where only React Aria's names worked

  `Tabs.Item`, `Menu.Item`, `ActionMenu.Item`, `Table.Row` and `ListBox.Item` (and with it `Select.Option`, `ComboBox.Option`, `Autocomplete.Option` and `TagField.Option`) now take `disabled`. `IconButton` takes `disabled` and `loading`. `Switch` takes `required`. `RadioGroup`'s existing `readOnly` now wins over `isReadOnly`.

  If you pass both `readOnly` and `isReadOnly` to a `RadioGroup` with different values, `readOnly` now decides. Before, `isReadOnly` did, even when it was `undefined`.

  The React Aria names `isDisabled`, `isPending`, `isRequired` and `isReadOnly` on these components keep working but are deprecated. When both are passed, the Marigold name wins.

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

- 99d4a5c: feat(DST-2023): hide content by breakpoint with `hideBelow` and `hideAbove` on layout components

  `Stack`, `Inline`, `Columns`, `Tiles`, `Inset`, `Center`, `Aside`, `Container`, `Grid` and `Scrollable` accept `hideBelow` and `hideAbove`, set to `sm`, `md`, `lg`, `xl` or `2xl`. `hideBelow="sm"` hides the component below 640px, and `hideAbove="sm"` hides it from 640px up. Both props are plain CSS, so the page is correct on the first paint, also when rendered on the server. Until now, hiding content by screen size meant `useSmallScreen`, which flashes before hydration, or a raw Tailwind class.

  Hidden content stays mounted and is hidden from screen readers too. The new "Hiding by breakpoint" section in Foundations › Responsive explains when to use the props and when to use the hooks.

- 080a4d4: feat(DST-2041): highlight the match inside `TextValue` labels and add trailing content to CommandPalette rows

  The palette now marks the part of the label that matches the query when the label is a `<TextValue>`, not only when it is plain text. Text next to a `<Badge>` inside the `<TextValue>` is marked too.

  A row can show trailing content, like a date or a status, at its end: render it as an element without a slot, give it an `id` and pass that as `aria-describedby` to the item, so screen readers read it with the description.

  The label's text is now rendered in a span of its own, inside the label. Tests that find a row by its text keep working.

### Patch Changes

- 2aef241: fix(DST-1615): scroll a `ToggleButton.Group` instead of overflowing narrow screens

  When the buttons of a `ToggleButton.Group` don't fit, the group stays as wide as its container and the buttons scroll horizontally inside it, with a fade at the edge that has more buttons. Moving focus with the arrow keys scrolls the focused button into view, and a vertical mouse wheel scrolls the row. Groups that fit look the same as before.

  The keyboard focus ring of a button inside a group now lines up with the group's border, so the scrolling group can't cut it off. A standalone `ToggleButton` keeps its current focus ring. Nothing changes in the component API or the rendered markup.

- 52a8d98: fix(DST-2020): submit on the first click after fixing a field error

  A field error clears when the field loses focus. Clicking a button below the field takes the focus, so the error disappeared mid-click and the button moved out from under the pointer. The click was lost and users had to click again. The space of a cleared error now stays until the click lands, for mouse and touch, so the first click counts. Keyboard behaves as before.

- 3950e5f: fix(DST-2024): `TopNavigation.Middle` no longer overlaps the start content on narrow bars

  `TopNavigation.Middle` keeps at least the width of its content. Before, it could shrink to zero and its content, such as a link, was painted over the breadcrumbs in `TopNavigation.Start`. The start content now gets narrower instead, and long breadcrumbs are cut off with an ellipsis.

- a34b275: fix(DST-2025): show the more row of a CommandPalette group without rows

  A `CommandPalette.Group` with `more` and a `prefix` now renders its title and the more row even when it has no rows, for example a group whose rows come from a server search that only runs once people narrow to it. Before, the group rendered nothing until it had rows, so its more row never showed.

  A group whose rows come from your own search now also shows its more row while those rows load and when the search finds nothing, in place of the loading message and the empty state. If the row would mislead there, set `more` only when there are more records to find.

- f51d115: fix(DST-2026): show the Control key in the shortcut hint as the locale labels it

  On Windows and Linux, the shortcut hint on `CommandPalette.Button` and in the tooltip of `Sidebar.Toggle` now names the Control key as the locale labels it, so German apps show "Strg+K" and "Strg+B" instead of "Ctrl+K" and "Ctrl+B". Apple devices keep "⌘K", and `aria-keyshortcuts` keeps the key names from the spec. Nothing to change in your app.

- 45f5af0: fix(DST-2029): mark the preset you picked when two presets cover the same dates

  On a Sunday in `en-US`, "This week" and "Next 7 days" are the same range, and picking "Next 7 days" marked "This week" as selected. The calendar keeps the preset you picked marked, and in `DatePicker` and `DateRangePicker` it stays marked after the picker closes and reopens. When the range was set another way, the first matching preset is marked as before.

- 8648034: fix(DST-2032): wrap help text inside a fixed-width field instead of widening it

  A field with a fixed `width` now stays that wide when its description or error message is longer. The text wraps under the field, so a field next to it in an `Inline` no longer shifts sideways.

  This deliberately reverses part of the v17 change from DST-974, which let help text grow wider than a fixed-width field. In a row of fields that made the neighbours move whenever a description or error appeared. Labels keep the v17 behaviour and can still be wider than the field, since a wrapped label is harder to scan.

- 297b4ac: fix(DST-2033): `SectionMessage` announces its title, description and content as separate phrases

  An announced `SectionMessage` (every `variant="error"`, or any message with `announce`) read its parts as one string, so a screen reader heard "2 fields need your attentionCheck the fields marked in red". The title, description and each block of the content are now announced as separate phrases, with a period added where a part does not already end in punctuation. A line break inside a paragraph also starts a new phrase. Inline content stays in its sentence, so a `Link` that opens a new window is announced with its hint in place, and parts laid out in one row, such as an `Inline`, read as one phrase. Content marked `aria-hidden` is no longer announced. In test environments without stylesheets, such as jsdom, the items of an `Inline` are announced as separate phrases.

- ca67814: fix(DST-2034): `Drawer.Content bleed` no longer scrolls sideways when an `Accordion` sits inside it. The Accordion panel's room for focus rings reached past the bled edge and added a horizontal scrollbar.
- 0ebd73f: fix(DST-2035): TopNavigation draws its bottom line inside the bar, so the bar stays `--spacing-topbar` tall

  The line was a `border-b`, which added 1px on top of full-height content. With a `SidebarRail`, whose height is the viewport minus `--spacing-topbar`, the page then scrolled by 1px and the rail sat 1px under the line. The line is now a border on a pseudo-element pinned to the bottom of the bar, so it looks the same as before and stays visible in forced-colors mode (Windows High Contrast). For that, a non-sticky TopNavigation (`sticky={false}`) is now `position: relative`.

- 080a4d4: fix(DST-2041): name menu items by their label only

  A `Menu.Item` or `CommandPalette.Item` with a plain-text label and a `<Description>` read the description twice to screen readers, once in the item's name and once as its description. The plain-text label is now wrapped in `<TextValue>`, so the name is the label alone. This also works when a render function returns the label and description in a fragment.

  Items with a `master` or `admin` variant whose label is a `<TextValue>` lost the hidden "Master" or "Admin" from their accessible name. It is now part of the label again. Nothing to change in your app.

- Updated dependencies [e1c21d5]
  - @marigold/system@19.0.0-beta.1

## 19.0.0-beta.0

### Major Changes

- 3b1173a: feat(DST-1485): add a general-purpose `Popover` for arbitrary content

  `<Popover>` opens a floating panel next to a trigger and holds any content: a list whose rows have their own controls, a search over such a list, or a short optional form. Until now the only "button opens a panel" component was `Menu`, whose items can't contain interactive controls, so panels like a notifications list had no accessible way to be built.

  ```tsx
  <Popover.Trigger>
    <Button size="icon" aria-label="Notifications">
      <Bell />
    </Button>
    <Popover placement="bottom end" size="large">
      <Title>Notifications</Title>
      <Popover.Content>
        <ListView aria-label="Notifications">…</ListView>
      </Popover.Content>
    </Popover>
  </Popover.Trigger>
  ```

  - `<Popover.Trigger>` wraps the trigger and the panel, like `Dialog.Trigger`. Its `dismissable` and `keyboardDismissable` props control how the panel closes. Both default to `true`.
  - `<Popover>` renders a positioned panel on larger screens and a tray on small ones. `size` sets the panel's width: `small`, `medium` (the default), `large`, or `fit` to size it to its content. A `<Title>` and `<Description>` inside it form the header, and the title becomes the panel's accessible name.
  - `<Popover.Content>` holds the body. If the window is too small for it, only the content scrolls and the header stays in place. Without it, the popover lays out all its children as the body. A `ListView` placed directly inside reaches the popover's edges by itself, and sits flush at the bottom and under a search. For other content, `bleed` removes the horizontal padding, like in `Drawer.Content` and `Panel.Content`.
  - `<Popover>` is modal by default, following React Aria: focus stays inside and the rest of the page is hidden from assistive technology, while the page stays visible and a press outside or Escape closes the panel. `nonModal` keeps the page interactive, for panels without focusable controls. A non-modal popover now also closes on a press outside of it, not only when focus leaves it.
  - `<Popover.Search>` sits next to `<Popover.Content>` and filters the list in it as the user types, for lists whose rows people act on in place. It is a borderless row spanning the popover that stays in view above the results. Under a `<Title>` it sits between two dividers, and without one it becomes the popover's header.

  **BREAKING CHANGE:** the `Popover` theme entry is now a set of slots, and the `Popover` export is a different component.

  - **Theme:** `Popover` used to be a single style. It is now an object with the slots `container`, `body`, `title`, `description`, `search` and `content`. The existing surface styles live in `container`, which every popover uses: the dropdowns of `Select`, `ComboBox`, `Autocomplete` and `TagField`, `Menu`, `ActionMenu`, the date pickers and the new `Popover`. A theme that still defines `Popover` as a single style throws as soon as a page renders one of these. `@marigold/theme-rui` is already updated.
  - **Export:** `Popover` from `@marigold/components` used to be the internal overlay primitive behind those components. It now is the new component. The primitive is no longer exported. It was marked internal and undocumented, so no app code should import it.

  ### Migrating a custom theme

  Every theme maintained outside this repository that defines `Popover` needs this change. After upgrading, run `marigold migrate` from the project root. On 19.x it proposes the v19 migration, which does the change below. To do it by hand, move the existing styles into `container` and add the new slots:

  ```ts
  // Before
  export const Popover: ThemeComponent<'Popover'> = cva({
    base: ['bg-white shadow-lg', 'placement-bottom:mt-1'],
  });

  // After
  export const Popover: ThemeComponent<'Popover'> = {
    container: cva({
      base: ['bg-white shadow-lg', 'placement-bottom:mt-1'],
    }),
    body: cva({}),
    title: cva({}),
    description: cva({}),
    search: cva({}),
    content: cva({}),
  };
  ```

  Empty slots keep the existing dropdowns and menus working. The new `<Popover>` component needs real styles in `body`, `title`, `description`, `search` and `content` to get padding, widths and the header layout. Copy them from [theme-rui's `Popover.styles.ts`](https://github.com/marigold-ui/marigold/blob/main/themes/theme-rui/src/components/Popover.styles.ts) and adjust them to the theme. Run the typechecker afterwards. The slot record in `@marigold/system` is exhaustive, so it flags a missing slot.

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

- 0ae0ce2: feat(DST-1839): give `Stepper` a compact layout on small screens and animated step changes

  On phones the stepper no longer overflows its container. Below the small-screen breakpoint it switches on its own to a track with one segment per step, with a "Step 2 of 4" counter and the name of the current step below it, so any number of steps fits and the user always sees where they are. Finished steps stay tappable, and a step that failed turns red with a warning icon above its segment. `hideLabels` now only affects large screens, because small screens show the current step's label anyway.

  Moving to another step now fills the line toward it and glides the highlight to the new step, with the same timing as the `Tabs` indicator. The motion is turned off when the user prefers reduced motion. A failed step that is current now gets the current outline on large screens too, with its warning icon inside, instead of a red outline.

  Nothing changes in the component API, and apps using `@marigold/theme-rui` need no code changes. Upgrade `@marigold/components` and `@marigold/theme-rui` together.

  **BREAKING CHANGE:** the `Stepper` theme entry has six new required slots.

  - **Before:** `Stepper` had the slots `container`, `item`, `link`, `marker`, `label`, `connector` and `count`.
  - **After:** it also has `root`, `summary`, `currentLabel`, `segment`, `progressFill` and `currentIndicator`. The stepper's layout, the small-screen parts and the outline of the current marker now come from these slots. `@marigold/theme-rui` is already updated.

  ### Migrating a custom theme

  Every theme maintained outside this repository that defines `Stepper` needs the six new slots. After upgrading, run `marigold migrate` from the project root. It adds them with styles that keep the theme's current row on every screen size. The component hides the small-screen parts until a theme styles them, so most slots start empty. Only `summary` needs styles, to keep the `hideLabels` counter visible.

  ```ts
  root: cva({}),
  summary: cva({ base: 'items-center gap-x-2 in-data-hide-labels:flex' }),
  currentLabel: cva({}),
  segment: cva({}),
  progressFill: cva({}),
  currentIndicator: cva({}),
  ```

  To get the compact layout on small screens as well, copy these slots and the `max-sm:` rules on the existing ones from [theme-rui's `Stepper.styles.ts`](https://github.com/marigold-ui/marigold/blob/main/themes/theme-rui/src/components/Stepper.styles.ts), then move the current marker's fill into `currentIndicator`. Only move the fill together with the `max-sm:` rules. On small screens the component renders `currentIndicator` inside the segment, so a theme that keeps its row there would lose the current step's fill. Run the typechecker afterwards. The slot record in `@marigold/system` is exhaustive, so it flags a missing slot.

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

### Minor Changes

- 3244580: fix(DST-1610): keep `Columns` in their ratio and inside their container at every width

  A column with content wider than its share used to take that width anyway. This broke the ratio, so two `Columns` stacked as a table stopped lining up, single columns dropped onto the next line, and a column wider than the row overflowed its container. Columns now keep the ratio from `columns` at every width, and wide content stays inside its column. A `fit` column still sizes to its content, capped at the row width.

  Check your `Columns` on small screens. Three things render differently:

  - Ratio columns no longer wrap by themselves when their content does not fit. They stay in one row. Set `collapseAt` to stack them below a width of your choice. A `fit` column without room left in the row still moves onto its own line.
  - A field with a `width` now shrinks to its column. If the column's share is smaller, the value can be cut off. Give that column a larger ratio, use `fit` for it, or set `collapseAt`.
  - Content that cannot shrink, such as an image or a plain `<table>`, now spills into the next column instead of widening the row. Give it a horizontal scroll area.

- db282aa: feat(DST-1949): add CommandPalette

  `CommandPalette` is a searchable list of pages and actions that opens with ⌘K (Ctrl+K on Windows and Linux). It opens as a centred dialog on larger screens and as a tray on small ones. The first row is always active, so Enter runs the top match.

  `CommandPalette.Trigger` holds the open state and the shortcut, like `Dialog.Trigger`, and opens the palette from `CommandPalette.Button` or any other button inside it. The palette takes `CommandPalette.Group` and `CommandPalette.Item` as children, and props for the placeholder, the empty state and loading. Each `CommandPalette.Item` needs an `id`, which `onAction` receives. Results are filtered as the user types. Pass `filter={false}` to the palette to load all results yourself, or to a group whose rows come from a server search while the other groups keep the built-in match, and set `loading` while they load. `onSearchChange` hands the term to a server search once people pause typing. A group with a `prefix`, such as `e:` for events, narrows the search to that group when people type it, and the term arrives without the prefix. Enter pressed while server results are still on their way runs the first of the new rows. Screen readers hear when a search finds nothing and when loading takes longer than a second. With `more`, for example "More events…", the group ends with a row that narrows the search to it.

  `Menu.Item` now derives its `textValue` from plain-text children. Typeahead in a `Menu` therefore works without setting `textValue` by hand.

  The `Sidebar` shortcut now follows the same rules as the palette's. It listens for ⌘B on Apple devices and Ctrl+B elsewhere, no longer both, so Ctrl+B on a Mac moves the cursor in text fields again. It also leaves the key to a field that handles it first, for example a rich-text editor that binds it to bold.

  The theme adds a `--text-2xs` token (10px), a step below `text-xs`, used by the palette's key caps.

  The CLI knows the new component and its theme slots.

- 0d96d86: feat(DSTSUP-299): NumberField can show its maximum next to the value

  Set `showMaxValue` on a `NumberField` with a `maxValue` to show the value and the maximum together, for example "1 / 2". Screen readers hear "of 2" as part of the field's description when focus enters the field. The maximum uses the field's `formatOptions`. Nothing is shown without a finite `maxValue` or without the prop. `NumberField` has a new required `maxValue` theme slot, and `marigold migrate v19` adds it to consumer themes.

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

- d94a9a3: style(DST-1393): draw the Table sort icons as outline arrows

  The sort icons in a `Table` column header (ascending, descending and the unsorted icon) are Lucide outline icons, but their arrowheads rendered as solid triangles because a fill was applied on top of the outline.

  **Current:** the arrowheads of the sort icons are filled.

  **New:** the icons render like every other Lucide icon in Marigold, as open outline arrows in the text color. Size and placement are unchanged, and there is nothing to do in your app. The sort triangles in the legacy `Table` are solid shapes by design and stay as they are.

- 75963a6: fix(DST-1979): A tray's text field takes focus only after the slide-in

  `Popover.Search` in a small-screen tray now waits for the tray to slide in before it takes focus, like the search fields in ComboBox, Autocomplete and TagField. Before, it took focus while the tray was still below the screen, which could scroll the page on a phone. A control tapped during the slide-in now keeps its focus, instead of losing it to the field once the tray has slid in.

- 1904db5: fix(DSTSUP-339): keep the focus ring of a control in a truncated table cell visible

  In a `Table` with `overflow="truncate"`, or a cell with that override, the cell clipped the top and bottom of the focus ring of a button or link inside it. The ring now shows in full. Cell size and where text truncates are unchanged, and the expand chevron of an expandable row keeps its full click target. Nothing to change on your side.

- Updated dependencies [d94a9a3]
- Updated dependencies [3b1173a]
- Updated dependencies [0ae0ce2]
- Updated dependencies [bfbfe77]
- Updated dependencies [6d5702b]
- Updated dependencies [3250bc7]
- Updated dependencies [db282aa]
- Updated dependencies [2954f0c]
- Updated dependencies [0d96d86]
  - @marigold/system@19.0.0-beta.0
  - @marigold/types@1.4.1-beta.0

## 18.8.0

### Minor Changes

- 3f1fdd1: feat(DST-1801): `Accordion` takes `space`, `p`, `px` and `py` for the spacing of every item

  Set spacing once on the root instead of wrapping each panel's children in `Inset` or `Stack`. `space` sets the gap between the children of each `Accordion.Content`, `py` the content's vertical padding, and `px` the horizontal padding of header and content together, so the title stays aligned with the content. `p` takes an inset token and cannot be combined with `px` or `py`. An explicit `px` wins over the inset of a bled container. Without the props, Accordions render as before. The props need this version of `@marigold/theme-rui`, so update both packages together.

  `AccordionProps` is now a type alias instead of an interface, as `CardProps` is, because `p` and `px`/`py` are mutually exclusive. Using it as a type, or spreading it into `<Accordion>`, works as before. Code that declares `interface MyProps extends AccordionProps` needs `type MyProps = AccordionProps & { … }` instead.

- 4fa2823: feat(DST-1864): let a Divider run edge to edge in surface content

  A horizontal `Divider` placed between sections of `Dialog.Content`, `Drawer.Content`, `Tray.Content`, `Card.Content`, `Panel.Content` or `Panel.CollapsibleContent` now reaches the edges of the surface. This works when the divider is a direct child of the content, or of a `Stack` that is a direct child of it, also when both sit inside a full-width or `unstyled` form. Dividers nested deeper, in a `Stack` aligned left, center or right, in a form with a `maxWidth` other than `full`, or in bled content look the same as before.

  Existing dividers pick up the new look without code changes. There is no prop to opt out. To keep a divider inset, wrap it in its own element, for example a `div`. If you removed a divider because it stopped short of the edges, you can put it back.

- fb444fc: feat(DST-1936): the ActionBar keeps keyboard focus clear of itself

  While an `<ActionBar>` is pinned over a collection, it now scrolls the focused row or control clear of itself, so keyboard navigation never parks focus underneath the bar. This works for a `<ListView>`, a card grid or any other collection the bar sits beside, on a scrolling page and inside a `Scrollable`. If you set `scroll-padding-bottom` on a list's scroll container to keep rows clear of the bar, you can remove it.

- 3c3b37e: feat(DST-1985): accept `disabled`, `readOnly` and `required` where only React Aria's names worked

  `Tabs.Item`, `Menu.Item`, `ActionMenu.Item`, `Table.Row` and `ListBox.Item` (and with it `Select.Option`, `ComboBox.Option`, `Autocomplete.Option` and `TagField.Option`) now take `disabled`. `IconButton` takes `disabled` and `loading`. `Switch` takes `required`. `RadioGroup`'s existing `readOnly` now wins over `isReadOnly`.

  If you pass both `readOnly` and `isReadOnly` to a `RadioGroup` with different values, `readOnly` now decides. Before, `isReadOnly` did, even when it was `undefined`.

  The React Aria names `isDisabled`, `isPending`, `isRequired` and `isReadOnly` on these components keep working but are deprecated. When both are passed, the Marigold name wins.

- 99d4a5c: feat(DST-2023): hide content by breakpoint with `hideBelow` and `hideAbove` on layout components

  `Stack`, `Inline`, `Columns`, `Tiles`, `Inset`, `Center`, `Aside`, `Container`, `Grid` and `Scrollable` accept `hideBelow` and `hideAbove`, set to `sm`, `md`, `lg`, `xl` or `2xl`. `hideBelow="sm"` hides the component below 640px, and `hideAbove="sm"` hides it from 640px up. Both props are plain CSS, so the page is correct on the first paint, also when rendered on the server. Until now, hiding content by screen size meant `useSmallScreen`, which flashes before hydration, or a raw Tailwind class.

  Hidden content stays mounted and is hidden from screen readers too. The new "Hiding by breakpoint" section in Foundations › Responsive explains when to use the props and when to use the hooks.

### Patch Changes

- 2aef241: fix(DST-1615): scroll a `ToggleButton.Group` instead of overflowing narrow screens

  When the buttons of a `ToggleButton.Group` don't fit, the group stays as wide as its container and the buttons scroll horizontally inside it, with a fade at the edge that has more buttons. Moving focus with the arrow keys scrolls the focused button into view, and a vertical mouse wheel scrolls the row. Groups that fit look the same as before.

  The keyboard focus ring of a button inside a group now lines up with the group's border, so the scrolling group can't cut it off. A standalone `ToggleButton` keeps its current focus ring. Nothing changes in the component API or the rendered markup.

- 52a8d98: fix(DST-2020): submit on the first click after fixing a field error

  A field error clears when the field loses focus. Clicking a button below the field takes the focus, so the error disappeared mid-click and the button moved out from under the pointer. The click was lost and users had to click again. The space of a cleared error now stays until the click lands, for mouse and touch, so the first click counts. Keyboard behaves as before.

- 3950e5f: fix(DST-2024): `TopNavigation.Middle` no longer overlaps the start content on narrow bars

  `TopNavigation.Middle` keeps at least the width of its content. Before, it could shrink to zero and its content, such as a link, was painted over the breadcrumbs in `TopNavigation.Start`. The start content now gets narrower instead, and long breadcrumbs are cut off with an ellipsis.

- 45f5af0: fix(DST-2029): mark the preset you picked when two presets cover the same dates

  On a Sunday in `en-US`, "This week" and "Next 7 days" are the same range, and picking "Next 7 days" marked "This week" as selected. The calendar keeps the preset you picked marked, and in `DatePicker` and `DateRangePicker` it stays marked after the picker closes and reopens. When the range was set another way, the first matching preset is marked as before.

- 8648034: fix(DST-2032): wrap help text inside a fixed-width field instead of widening it

  A field with a fixed `width` now stays that wide when its description or error message is longer. The text wraps under the field, so a field next to it in an `Inline` no longer shifts sideways.

  This deliberately reverses part of the v17 change from DST-974, which let help text grow wider than a fixed-width field. In a row of fields that made the neighbours move whenever a description or error appeared. Labels keep the v17 behaviour and can still be wider than the field, since a wrapped label is harder to scan.

- 297b4ac: fix(DST-2033): `SectionMessage` announces its title, description and content as separate phrases

  An announced `SectionMessage` (every `variant="error"`, or any message with `announce`) read its parts as one string, so a screen reader heard "2 fields need your attentionCheck the fields marked in red". The title, description and each block of the content are now announced as separate phrases, with a period added where a part does not already end in punctuation. A line break inside a paragraph also starts a new phrase. Inline content stays in its sentence, so a `Link` that opens a new window is announced with its hint in place, and parts laid out in one row, such as an `Inline`, read as one phrase. Content marked `aria-hidden` is no longer announced. In test environments without stylesheets, such as jsdom, the items of an `Inline` are announced as separate phrases.

- ca67814: fix(DST-2034): `Drawer.Content bleed` no longer scrolls sideways when an `Accordion` sits inside it. The Accordion panel's room for focus rings reached past the bled edge and added a horizontal scrollbar.
- 0ebd73f: fix(DST-2035): TopNavigation draws its bottom line inside the bar, so the bar stays `--spacing-topbar` tall

  The line was a `border-b`, which added 1px on top of full-height content. With a `SidebarRail`, whose height is the viewport minus `--spacing-topbar`, the page then scrolled by 1px and the rail sat 1px under the line. The line is now a border on a pseudo-element pinned to the bottom of the bar, so it looks the same as before and stays visible in forced-colors mode (Windows High Contrast). For that, a non-sticky TopNavigation (`sticky={false}`) is now `position: relative`.

- cdceea2: fix(DST-2050): stop the desktop sidebar from squeezing the page on small screens before hydration

  On a small screen, a server-rendered app with a `Sidebar` or `Sidebar.Rail` first painted the desktop sidebar beside the page, about 350px wide, until hydration swapped in the drawer. That squeezed the page to a sliver and widened it sideways for that moment. The desktop sidebar is now hidden below the `sm` breakpoint in the server-rendered HTML, so a small screen paints the page at its own width from the first frame. Large screens are unchanged.

- 6a29db8: fix(DST-2054): stop reading the `Panel.CollapsibleHeader` description as part of the heading

  Screen readers no longer read the `Panel.CollapsibleHeader` description as part of the heading. It is still announced once, as the trigger's description. Nothing changes visually.

- d92a084: fix(DST-2066): a hidden column label no longer widens the page around a scrolling `<Table>`

  When a `<Table>` is too wide for its container and scrolls sideways, anything absolutely positioned inside a cell now stays inside the table's scroll area. Before, a `<VisuallyHidden>` column label in a column that isn't sticky could sit past the table's edge and make the whole page scroll sideways on narrow screens.

- a1632d8: fix(DST-2067): centre a Table's action bar in the visible width while the table scrolls sideways

  The bar used to centre on the full table, so on a narrow screen it started partly out of view and moved with the columns. It now sits in the middle of what the reader can see and stays there while the columns scroll. A bar wider than that space scrolls its own actions. It sits closer together while the table scrolls, so more of the actions show.

  In any `<ActionBar>` too narrow for its actions, you can now scroll to all of them. The first ones used to be cut off.

- 673b952: fix(DST-2070): show the action bar when selected keys are passed as an array

  A `Table` with an `actionBar` accepts `selectedKeys` and `defaultSelectedKeys` as any iterable, but the bar only appeared for a `Set`. With an array the rows were selected and the bar stayed hidden. It now appears with the right count for an array too, and the `actionBar` callback always gets a `Set` or `'all'`.

  `useActionBar` now also accepts any iterable for `selectedKeys` and `defaultSelectedKeys`, so its prop types are wider. What it returns and what the callback receives are unchanged.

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

- Updated dependencies [e834846]
  - @marigold/system@18.8.0

## 18.7.0

### Minor Changes

- aa416f0: feat(DST-1984): `ListView` infers the item type from `items`

  The render function now receives the type of your items, so `{venue => <ListView.Item id={venue.id}>…</ListView.Item>}` needs no cast. `ListViewProps` takes the item type as an optional argument, `ListViewProps<Venue>`. Without one it stays `object`, so existing code compiles unchanged.

### Patch Changes

- @marigold/system@18.7.0

## 18.6.0

### Minor Changes

- 3244580: fix(DST-1610): keep `Columns` in their ratio and inside their container at every width

  A column with content wider than its share used to take that width anyway. This broke the ratio, so two `Columns` stacked as a table stopped lining up, single columns dropped onto the next line, and a column wider than the row overflowed its container. Columns now keep the ratio from `columns` at every width, and wide content stays inside its column. A `fit` column still sizes to its content, capped at the row width.

  Check your `Columns` on small screens. Three things render differently:

  - Ratio columns no longer wrap by themselves when their content does not fit. They stay in one row. Set `collapseAt` to stack them below a width of your choice. A `fit` column without room left in the row still moves onto its own line.
  - A field with a `width` now shrinks to its column. If the column's share is smaller, the value can be cut off. Give that column a larger ratio, use `fit` for it, or set `collapseAt`.
  - Content that cannot shrink, such as an image or a plain `<table>`, now spills into the next column instead of widening the row. Give it a horizontal scroll area.

### Patch Changes

- 1904db5: fix(DSTSUP-339): keep the focus ring of a control in a truncated table cell visible

  In a `Table` with `overflow="truncate"`, or a cell with that override, the cell clipped the top and bottom of the focus ring of a button or link inside it. The ring now shows in full. Cell size and where text truncates are unchanged, and the expand chevron of an expandable row keeps its full click target. Nothing to change on your side.

- Updated dependencies [2954f0c]
  - @marigold/types@1.4.1
  - @marigold/system@18.6.0

## 18.5.0

### Minor Changes

- 224aca7: feat(DSTSUP-334): select one level of a grouped Table and line its children up with the group label

  A `Table` with grouped rows (`treeColumn`) takes two new optional props. Nothing changes for tables that don't set them.

  `selectableRows` sets which level of rows can be selected, with `"all"` (the default, as before), `"top-level"` or `"nested"`. Use it when the bulk actions act on one level only, for example price levels whose articles are only their contents. Rows outside that level show no checkbox, their cell stays empty so the columns don't shift, and they are left out of select-all and range selection. They stay focusable, expandable and keep their row actions, and they are not announced as selectable or disabled. This replaces putting such rows into `disabledKeys` with `disabledBehavior="selection"`, which showed a checkbox that could never be checked. Keep `disabledKeys` for rows that can be selected in principle but not right now. They keep their disabled checkbox. After select-all, `onSelectionChange` still receives `'all'`, which now means every row on the selectable level, so resolve it from that level's items rather than from every key. Once a row is deselected after that, the selection lists only rendered rows, so the children of a collapsed group drop out of it.

  `treeIndent="aligned"` lines the first nested level up with its group's label instead of indenting it one step further, while deeper levels still indent. Use it when every top-level row is a group. It replaces overriding the indent with a negative margin.

  Refs DSTSUP-335.

- fb9256b: fix(DST-1885): Pagination keeps keyboard focus when a button becomes unusable or disappears

  "Previous" on the first page, "Next" on the last page and the "1" shown when there are no pages are no longer natively disabled. They now use `aria-disabled`, ignore presses and stay reachable with Tab, so focus is not dropped to the page body when you reach either end. Tests that check these buttons with `toBeDisabled()` or `be.disabled` need to assert `aria-disabled="true"` instead. When the focused page button is removed, for example because `totalItems` shrank, focus moves to the current page's button.

### Patch Changes

- 04f4206: docs(DST-1981): give the published packages a real README

  The README of each package was a single line. It now says what the package is, how to install and set it up, and where the documentation lives: the docs site, the Markdown version of every page, and the `marigold` CLI. The `@marigold/components` README also lists the conventions that differ from other React libraries, such as `disabled` instead of `isDisabled`, `onPress` instead of `onClick`, and no `className`. This is the first file an AI coding agent reads in `node_modules`, so it no longer has to guess.

- 04f4206: docs(DST-1981): describe the props that had no documentation

  About 160 props had no description, so an editor tooltip, the props tables in the docs and an AI agent reading the type declarations showed only a name and a type. This affected `variant` and `size` on most components, `ref`, `children` and a few others, such as the `title`, `description` and `action` of a toast. Most of them are described now. About 70 still have none, mostly on building blocks such as `FieldBase`, `Input` and `Popover`, plus the shared `slot` prop. Nothing changes at runtime and no types change.

- 923cef8: fix(DST-1612): keep a Table inside its container when the columns no longer fit

  A `Table` whose column minimums add up to more than the space available painted outside its container instead of staying in it. At 320px, the minimum supported viewport width, that was every table with more than a couple of columns, and the rows ran across the edge of the surrounding `Panel`.

  **Current:** the columns never shrink below the sum of their minimum widths, and the table simply overflowed whatever box it was in. The content past the container's edge was only reachable by scrolling the page sideways, if the page scrolled at all.

  **New:** when less width than that is available, the table scrolls sideways inside its own container, so nothing paints over the container's edge and every column stays reachable. While it scrolls, whichever edge still has columns behind it fades out, and the fade clears at each end of the travel, so it also says which directions are left. A container that can give the columns their minimums is left alone, and nothing changes in the component API.

  While a table scrolls sideways, a sticky header or footer and the `actionBar` pin to that scroll area rather than to the page, because it is the nearest scrollport. A table wrapped in a `<Scrollable>` is left alone, since that scroll area already contains the table and has a height of its own to pin them to. Tables that fit keep following the page as before.

  The guard that leaves a table alone looks for a `Scrollable` rather than reading the scroll parent's `overflow-x`. CSS computes `overflow-x` to `auto` whenever `overflow-y` is not `visible`, so every vertically scrolling ancestor would otherwise report itself as a sideways scroll area: inside a `Dialog`, a `Drawer` or an app shell whose main region scrolls, the table would keep overflowing its panel.

  One new optional theme part carries the fade, `Table.container`, backed by the existing `ui-scroll-mask-x` utility in `theme-rui`. Set `--sc-mask-width` to change how far the fade reaches. A theme that defines the part as nothing still scrolls, it just shows a plain scrollbar. The same applies without support for CSS scroll-driven animations: there is no fade, only the scrollbar.

  `ui-scroll-mask-x` no longer hides the native scrollbar, because a scroll affordance should not take away the one the browser gives you. Hiding it is now a separate `ui-scrollbar-none` utility, which `Tabs` and `SegmentedControl` opt into so they look as they did. A horizontal scrollbar under a row of tabs is unconventional chrome a fade can replace, but under a table it is what a pointer user reaches for, so `Table.container` pairs the fade with `ui-scrollbar` and keeps it. If you used `ui-scroll-mask-x` in your own code and want no scrollbar, add `ui-scrollbar-none`.

  `ui-scrollbar` now sets `scrollbar-color` only in browsers without `::-webkit-scrollbar`, which today means Firefox. Safari ignores the `::-webkit-scrollbar` styling as soon as `scrollbar-color` is set and falls back to the macOS overlay scrollbar, which stays hidden until you scroll, so the Table's scrollbar never showed there. Chrome and Safari now both draw the styled 12px scrollbar, which also changes how it looks in `Dialog`, `Drawer`, `Sidebar` and `ContextualHelp`.

- 05e61f3: fix(DST-1617): keep the ContextualHelp popover inside the screen on small viewports

  On narrow screens the ContextualHelp popover could end flush against the edge of the screen. A `medium` popover did so below a 344px viewport and a `large` one below 472px, cutting off its rounded corners and shadow. A popover placed `left` or `right` was squeezed into the little space beside the button, at 320px only 134px wide.

  **New:** the popover keeps a 12px distance to both edges of the screen and gets narrower when it would not fit. On small screens, below the `sm` breakpoint, `left` and `right` placements open at the `bottom` instead. Larger screens are unchanged, and there is nothing to do in your app.

- 36e9ad5: style(DST-2001): Stepper shows progress in neutral colours instead of success green

  A completed step is now a filled check in the primary colour, with a primary connector after it, so plain progress no longer reads as a success message. Connectors are a slightly thicker line with rounded ends. The current step is an outlined marker with a bold label. Disabled steps use the disabled colours, and every step that cannot be clicked shows a not-allowed cursor on hover.

  A step in both `completedKeys` and `disabledKeys` used to show its number and was announced only as "not available". It now shows the check and is announced as "completed, not available". It still cannot be clicked and its connector stays unfilled.

  The Stepper docs put Back on the far left and Continue on the far right in the multi-step form examples, without icons, and end on a "Place order" button that confirms the order. The Button page no longer lists wizards under right-to-left button order.

  Nothing to change in your code.

- 4c5665a: refactor: clean up internal lint warnings

  `Breadcrumbs` now keys its items by their element key instead of their position, and `createFilledIcon` no longer uses `forwardRef`. Custom icons still forward `ref` to the `<svg>`. Nothing changes in how you use these components.

- 47f2879: fix(DSTSUP-326): give the small-screen Menu and ActionMenu tray an accessible name

  On small screens, `<Menu>` and `<ActionMenu>` open their items in a tray dialog that screen readers announced without a name. The tray now takes its name from the menu's `aria-label` or `aria-labelledby`. A `<Menu>` without either is named after the visible text of its trigger.

- Updated dependencies [04f4206]
- Updated dependencies [923cef8]
  - @marigold/system@18.5.0

## 18.4.0

### Minor Changes

- 0154b3a: feat(DST-1751): add a select-all to ListView and SelectList

  `<Table>` used to be the only collection that could offer a select-all, because it was the only one with a header to put a checkbox in. `allowSelectAll` now renders one for the two multi-select lists, aligned with the row indicators by the component (the padding is a custom property on the wrapper around the list, so a consumer composing a checkbox above it cannot line one up).

  ```tsx
  <ListView
    aria-label="Uploads"
    selectionMode="multiple"
    allowSelectAll
    items={uploads}
  >
    {upload => <ListView.Item textValue={upload.name}>…</ListView.Item>}
  </ListView>
  ```

  The checkbox is mixed while the selection is partial, and becomes checked once every selectable row has been picked. It labels itself "Select all" in the current locale, and a count beside it reports how many rows are selected. The prop only takes effect when `selectionMode="multiple"`, since there is nothing for a select-all to do in the other modes. The header sits outside the grid element rather than claiming column-header semantics a single-column collection does not have, so the checkbox carries its own visible label. A disabled `SelectList` option that was preselected keeps its selection in either direction, since the user cannot toggle it by hand either, and clearing from the header honours `disallowEmptySelection` the way React Aria's own `clearSelection` does.

  `ListView` reports `'all'` from its select-all, the same value <kbd>Cmd</kbd>/<kbd>Ctrl</kbd>+<kbd>A</kbd> already reported. `SelectList` reports concrete keys instead, because a field has to submit a value: it now resolves the `'all'` sentinel to the keys it covers, which also fixes <kbd>Cmd</kbd>/<kbd>Ctrl</kbd>+<kbd>A</kbd> in a multi-select `SelectList` submitting nothing at all. A controlled `selectedKeys="all"` resolves the same way, so it submits and validates like any other selection instead of as nothing.

  Two smaller fixes come with it. A `Set` passed to `selectedKeys` is no longer copied on every render, which kept React Aria resetting the range anchor and broke <kbd>Shift</kbd>+click on a controlled list. And `ListView` now renders its list inside a wrapper element that owns the row-padding custom property, so the header and the rows read the same value.

  On both components the select-all reads as the list's first row: it takes the same padding as a row and is separated by a divider of the same weight as the ones between rows. A `SelectList` keeps it inside the frame. In the `bordered` variant there is no frame to sit in. The select-all stays a control above the option cards, closer to the first card than to the field's label, so it still groups with the list rather than with the label.

  The `Theme` type gains `header` and `count` slots on both components, plus `container` on `ListView`. All three are optional, so a custom theme written before this release still compiles and renders: `useClassNames` returns `undefined` for a slot a theme does not supply, and the components render without it. A `SelectList`'s `p` / `px` / `py` props keep writing their custom properties onto the list as well as the new wrapper, so a theme that declares the same variables on its own `list` slot does not win over the prop.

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

### Patch Changes

- 110732b: refactor: components carry their public name

  React DevTools and React's own warnings now show components by the name you import, for example `Button` instead of `_Button`. Compound components show their root part, for example `TableRoot`. Nothing changes in how you use them.

  `ToggleButtonGroup` now logs its development warning about `selectionMode` after the first render instead of during it.

- 94fcae4: fix(DST-1829): name and describe the FileField trigger by its label and addon

  `FileField` now announces itself like every other form field. Its label used to sit next to the field without being linked to anything, so a screen reader read only "Upload" on focus. The upload button is now named by the field label ("Attachment, Upload") and described by its `description`, its error message and a badge in `addon`, which matches what DST-1747 did for the other fields. A `<ContextualHelp>` in `addon` stays its own button and is not part of the description.

  In the default size, the drop zone is named by its text and the field label as well, and an `aria-label` or `aria-labelledby` passed to `FileField` still names it. React Aria does not forward a description to the drop zone's focus target, so the upload button inside it carries the description. In `small` size, an `aria-label` or `aria-labelledby` passed to `FileField` now names the upload button instead of the wrapper element, where it had no effect. The button keeps its visible text in its name ("Contract Upload"), so voice control users can still activate it by saying "Upload".

- 9160448: fix(DST-1862): respect `keyboardDismissable` on the mobile Drawer

  `<Drawer keyboardDismissable={false}>` now also stays open on Escape on small screens, where it renders as a sheet. Before, the prop only reached the desktop drawer.

- a7bacf0: fix(DST-1906): keep focus in place when a confirmed action removes its trigger

  `useConfirmation` now resolves once the confirmation dialog has closed and returned focus, instead of on the button press. Deleting the row whose button opened the confirmation no longer drops focus out of the surrounding overlay: a list inside a dialog, drawer or popover moves focus to the next row. The promise still resolves to `confirmed` or `cancelled`, only slightly later, after the dialog's closing animation.

  Two `confirm` calls in the same tick no longer replace each other: the second is rejected with `cancelled`, as it already was while a dialog is open.

- 3e77b24: fix(DSTSUP-301): stop SelectList, TagGroup and RangeCalendar crashing on an error inside a Dialog, and announce their help text

  Inside a `Dialog`, `Drawer` or `Tray`, these fields threw `Invalid slot "errorMessage"` as soon as they showed an error, whether set through `error` or a `Form`'s `validationErrors`. Their help text read the overlay's text slots instead of the field's own. Each field now publishes its own slots, the way React Aria's fields do, so the error renders as it does outside an overlay.

  Their description and error message are now also linked to the list or calendar through `aria-describedby`, so screen readers read them with the field.

- c59fdc4: fix(DSTSUP-302): center the title on the header actions when there is no description

  A `<Page.Header>` or `<Panel.Header>` with actions but no `<Description>` placed its title 6 to 9px above the center of the actions. The empty description row took part of the actions' height. The title row now absorbs that height and centers the title in it, so the title lines up with the actions. Headers with a description look the same as before.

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

- c5efe3c: fix(DST-1948): give a drilled-in Sidebar level a real heading

  The section name beside the back button is now a heading (an `h2` in a plain sidebar) instead of the button's label, so screen-reader heading navigation finds it on mobile and desktop. The back button keeps its "Back to …" name and still covers the whole row, and the level's region is named by the heading. Headings inside a nav now step down from the heading they sit under. Group labels on a drilled-in level move to level 3, under the section heading. In the desktop `Sidebar.Rail` panel, the nav's group labels and drill-down headings start at level 3, under the panel title. Nothing changes visually.

  For custom themes: the `backButton` slot now styles the back row, which holds the chevron `button` and the heading (`[data-slot=title]`). The row is not focusable, so move `focus-visible:` styles to `has-[:focus-visible]:` and reset the button's outline with `[&>button]:outline-none`, and point `span` selectors at `button` or `[data-slot=title]`. Until then the button keeps the browser's focus ring.

- a98043e: refactor(DST-1957): `TagGroup` and `Sidebar` pass state to their parts through context

  `TagGroup` with `collapseAt` now also hides tags that you wrap in your own component. Before, the wrapper received `hidden` and the tag stayed visible unless the wrapper passed it on.

  A `Sidebar.Nav` inside a `Sidebar.Rail` section now respects its own `current` and `aria-label` props. Before, the rail's `current` and the panel title always replaced them, so the nav landmark was always named after the panel. Without the props, the nav still follows the rail and is named after the panel title.

- Updated dependencies [0154b3a]
  - @marigold/system@18.4.0

## 18.3.1

### Patch Changes

- 5288355: chore(DST-1309): move the style-prop class maps into `@marigold/components`

  The class names behind props such as `weight`, `align`, `verticalAlign`, `ratio` and `cursor` used to be defined only in `@marigold/system`. Tailwind generated CSS for them only when it scanned that package, so styling quietly depended on `@marigold/system` being installed directly. The 12 maps (`alignment`, `textAlign`, `verticalAlign`, `placeItems`, `aspect`, `fontWeight`, `textSize`, `textStyle`, `textWrap`, `whiteSpace`, `lineHeight`, `cursorStyle`) now live in `@marigold/components`, next to the components that use them.

  Component props and the classes they render are unchanged. The `*Prop` types stay exported from `@marigold/system`. `fontWeight` and `textSize` stay exported too, because apps import them directly, but they are deprecated and will be removed in the next major. The other 10 maps are no longer exported. They were marked internal, so no consumer code should depend on them.

- fa1aa20: Fix auto-collapsing `Breadcrumbs` not collapsing when all but one crumb fits.

  At widths where auto-collapse found room for every crumb except one, it asked for as many visible slots as there are crumbs. That reads as "nothing to collapse", so the full trail rendered and the current crumb was truncated to fit. Auto-collapse now reports "everything fits" separately from a slot count, so the collapse it decided on actually happens and the current crumb stays readable. Surfaced by `TopNavigation` at the 320px minimum supported width.

  One visible change beyond that: a two crumb trail too narrow for both crumbs now collapses to `… > Event Details` where it used to render `Home > Event Det…`. Trails of three crumbs or more are unaffected.

- 164a8cd: fix(DST-1813): stop the Table's ActionBar from leaving an empty strip below it

  While rows were selected, the Table made room for its ActionBar twice: the bar's own slot below the last row and, on top of that, a bottom padding of the same height. The panel around the table grew by about 128px, and half of that was empty space below the bar. The padding is gone. The Table now keeps room for the bar and an 8px gap only, and that room slides open and closed, so the content after the table moves smoothly instead of jumping.

  The bar still never covers the rows or whatever follows the table, such as a pagination, and it still pins to the bottom of the screen or of a `Scrollable` while the table scrolls past. Keyboard focus now also keeps the focused row clear of the pinned bar on a scrolling page, where the previous `scroll-padding-bottom` on the table had no effect.

  The ActionBar and ListView docs describe the new behaviour, and the ListView bulk actions example drops its own bottom padding.

  The slide is themeable through the new `actionBarSpacer` slot on `Table`. `theme-rui` sets a 200ms height transition, and themes without the slot fall back to the room snapping into place.

- 84c7a60: fix(Table): center the selection checkbox and drag handle on the first line of text

  With `alignY="top"`, the row's selection checkbox and drag handle sat 2px above the text in the neighbouring cells. The 16px control shared the cell's top edge with a 20px line of text, so their centers did not match. `bottom` was off by the same amount in the other direction, and `baseline` by 3px.

  Both controls now sit in a box that is exactly one line of the cell's text tall, so every `alignY` value centers them on the neighbouring text's line, at every table size. Row heights are unchanged, except with `baseline`, where the misaligned control used to push the row 1px taller.

- 43b619c: fix(DSTSUP-282): show the Sidebar toggle chevron and the Accordion, Panel and Table carets in Safari

  Both icons drew their path only through the CSS `d` property, which Safari does not support, so the arrow was missing. The path now also carries a `d` attribute. Browsers that support CSS `d` still animate between states.

- c60cb28: fix(DSTSUP-287): show Dialog dividers only where the content is cut off

  The divider under the Dialog title and the divider above `Dialog.Actions` now follow the same rule: each one shows only where the content is cut off by scrolling. Before, the title divider faded in once the content scrolled, but the actions divider was always shown, so a dialog that fit its content had a line above the actions and none under the title. Content that fits now shows no dividers. A fullscreen dialog always shows both, because it often scrolls an inner region, such as a table, which the dividers cannot detect. In browsers without scroll-driven animations (Firefox today), both dividers are always shown.

  A dialog with only a title and actions has no divider, a `ConfirmationDialog` without `children` no longer leaves a blank band, and a dialog without a title has no divider at its top edge. A bare `Dialog.Title` and a `Dialog.Header` now space the title the same way.

  Both dividers are scroll-revealed seams again: the title keeps `ui-scroll-seam-header` and `Dialog.Actions` now uses `ui-scroll-seam-footer`, like the Sidebar footer. `ui-scroll-seam-header` honors `--seam-fallback-color` like the footer seam. The header, content and actions of Dialog, Drawer and Tray carry a `data-slot` attribute (`header`, `content`, `actions`).

- e08584c: fix(Menu): make the trigger match ghost buttons inside button containers

  A labelled `Menu` in an `ActionBar` did not look or hover like the `Button`s next to it. Two things were off.

  The trigger's `ghost` variant hovered with the opaque `ui-state-hover`, a light fill with dark text, while a ghost `Button` uses the translucent `ui-state-hover-ghost`. On the dark ActionBar the trigger lit up as a light block. It now uses `ui-state-hover-ghost` as well.

  The trigger also ignored the context that button containers pass to their buttons, so it kept the default look unless `variant="ghost"` was set by hand. It now takes that context like `Button` and `ActionMenu` do: the `ghost` variant, the size, the disabled state and the container's placement class reach it inside `ActionBar`, `ButtonGroup`, `Panel.Header`, `Accordion` header actions, `SelectList` and `ListView`. A `variant` or `size` set on the `Menu` still wins. The trigger only has a `default` and a `ghost` look, so any other variant a container passes down, such as the `secondary` a `ButtonGroup` uses, keeps the default look.

- 545a06b: Fix auto-collapsing `Breadcrumbs` shrinking to `… > current page` although the full trail fits.

  Auto-collapse measured each crumb at the surrounding font size instead of the trail's own, so crumbs read about 10% too wide at the `small` and `default` sizes. In a slot sized by its content, such as `TopNavigation.Start`, each collapse also made the slot narrower, so the trail kept collapsing and never expanded again. Crumbs are now measured at the size they render, and the slot keeps room for the full trail, so it shows every crumb that fits and expands again when space comes back.

- b3d5ae0: fix(DSTSUP-293): keep long Dialog and Drawer titles clear of the close button

  With `closeButton`, the header now reserves the close button's width plus a gap on its end side, so a long title wraps before the button instead of running under it. Headers without a close button keep their even padding.

- 3f4df0f: Development warnings no longer repeat on every render.

  - `Card` warns about a missing accessible name once per card, and no longer warns for cards hidden from assistive technology (`aria-hidden` or `inert` on the card or an ancestor), cards labelled with `aria-labelledby` or cards with an overridden `role`. The message no longer calls the card's `article` a landmark.
  - `Dialog`, `CloseButton`, `Dialog.Description`, `Drawer.Description`, `Tray.Description` and `Tabs` warn once per instance.
  - `OverlayContainerProvider` warns once per missing container id, and `Sidebar` once per duplicate `href`.

- Updated dependencies [5288355]
- Updated dependencies [164a8cd]
  - @marigold/system@18.3.1

## 18.3.0

### Minor Changes

- ab9b05e: feat(DST-1491): `<AppShell>` renders a skip-link to the page content

  `<AppShell>` now renders a localized "Skip to main content" link as its first focusable element. It stays visually hidden until it receives focus, and activating it moves focus to the `<main>` landmark of the `<Page>`, so keyboard and screen-reader users can bypass the sidebar and top navigation (WCAG 2.4.1). No setup is needed. The landmark is focusable (`tabindex="-1"`) only while the link has moved focus there, so pages keep their current click behavior.

- d6b5d77: feat(DST-1668): `usePageFocus` falls back to the `<main>` landmark when a page has no `<h1>`

  On an `aria-label`-only `<Page>`, a route change now moves focus to the `<main>` landmark instead of leaving it on the clicked link. The hook makes the landmark focusable (`tabindex="-1"`) at that point, so afterwards clicking non-interactive page content also moves focus there. Pages with a `<Title>` still move focus to the heading and never make the landmark focusable. Neither focus move draws a focus ring. `<Page>` now accepts a `tabIndex` for the landmark, for example `-1` for a skip-link target, and the hook keeps it as it is.

- 947b7a9: feat(DST-1741): wire `<FileField>` into the form validation system

  `<FileField>` was the only field-shaped component that could not validate. A
  required upload could not block submission, and a file rejected by `accept`
  disappeared with no message and nothing announced.

  It now takes `required`, `error`, `errorMessage`, `description`, `form`,
  `validate` and `validationBehavior` like every other field, plus `maxSize` to
  cap a single file in bytes. Errors render through the same `HelpText` path as a
  `<TextField>`, so they look identical, and they are associated with the upload
  button so a screen reader reads them.

  A file rejected by `accept` or by `maxSize` now produces a localised error
  instead of vanishing. Only drag and drop can deliver such a file, because the
  file browser already filters by `accept`.

  Server errors arrive through `<Form validationErrors>`, keyed by the field's
  `name`. Resetting the form clears the selection together with any error.

  One behaviour change worth knowing: the hidden input now renders even when no
  `name` is given, because constraint validation needs the element inside the
  form. `name` still decides whether the file is submitted.

  `<FileField>` also used to spread its remaining props onto both the field
  wrapper and the drop zone. Those are `DropZone` props, so they now reach the
  drop zone only, and the component applies its own wiring after them. An
  `onDrop` passed by a consumer no longer replaces the internal handler, which
  used to stop files being added at all. An `aria-describedby` passed by a
  consumer is merged with the id of the description or error instead of
  replacing it. `id` and `slot` now land on the drop zone rather than on the
  wrapper. With `size="small"` there is no drop zone, so they stay on the
  wrapper as before.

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

- e9df73e: feat(DST-1791): add a `loading` prop to `<Table>`

  `aria-busy` passed to a `<Table>` never reached the page. React Aria filters it
  out, and nothing warned about it, so tables that tried to announce their loading
  state announced nothing.

  `<Table loading>` now sets `aria-busy="true"` on the grid itself and announces
  the loading state through a polite live region. Nothing is announced when
  loading finishes.

  Replace `aria-busy` on a `<Table>`, or on a wrapper around it, with
  `loading={isLoading}`.

### Patch Changes

- b67903a: Fix form fields overflowing the 320px minimum supported width.

  `Label` and `HelpText` now break text that has no break opportunity, such as a long compound word, a URL or a file name. Before, that text set its own minimum width and pushed the whole field past the screen. A wrapped error message also keeps its icon on the first line instead of centering it against the block.

- d1b1f15: fix(Tray): keep `Tray.Actions` reachable when the viewport shrinks

  `Tray.Content` pinned its `min-height` to the height it measured at mount and never let go of it. When the viewport shrank afterwards, the tray box shrank but that grid row could not, so the grid overflowed and `Tray.Actions` walked off the bottom of the screen: at a 390px viewport the close/confirm buttons ended up 432px below the fold, with no way to reach them. Rotation, the on-screen keyboard opening in a ComboBox or Autocomplete tray, and mobile browser UI appearing all trigger it.

  The pin is still measured once, since it is what stops the tray resizing while a list filters down, but it is now capped at the height the viewport actually leaves for it. The content area absorbs the difference by scrolling, which is what it is for. The cap is a CSS `min()` against the tray's own maximum height, so the browser re-resolves it on every viewport change and a filtered list is never re-measured.

  The tray container also capped itself at `95vh`. On mobile `vh` is the _large_ viewport, so the tray could be laid out taller than what is actually visible while browser UI is showing. It now uses the visual viewport height that `Drawer` already used, applied in the component rather than the theme, so no theme has to know about it.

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

- 25b45b3: fix(DST-1836): `<Table>` columns follow their container when it narrows again

  In a parent that sizes itself to its content, such as `Columns` or a `Panel`
  with `min-width: fit-content`, a `<Table>` only ever grew. React Aria sizes the
  columns to the table's container, and the container took its width from the
  table, so after the window widened, the columns kept their widest width.

  The container no longer takes its width from the table. It keeps the sum of the
  column minimums as its own minimum width, so a parent that sizes to its content
  still makes room for the columns.

- e9324b2: Fix the keyboard focus ring of `Breadcrumbs` and `Tabs`.

  Breadcrumb links, tabs and the tab panel now show the theme's full-contrast inset focus ring. Before, breadcrumb links fell back to the browser's default outline, and tabs showed a faint halo below the 3:1 contrast a focus indicator needs. Both were clipped by their scroll or overflow container.

  The tab panel gains 4px of inline padding, offset by a matching negative margin, so the ring clears its content without moving it. Breadcrumbs' auto-collapse now measures the link padding too, so it collapses at the right width.

- f4e2236: fix(DSTSUP-280): align the Table selection and drag-handle cells with `alignY`

  The checkbox cell that `selectionMode` adds, and the drag-handle cell that drag and drop adds, now follow the table's `alignY` like every other cell. With `alignY="top"`, the checkbox used to stay vertically centered on tall rows.

- c860eb4: fix(DSTSUP-281): stop tooltips from getting stuck in the top left corner

  A tooltip that another tooltip had replaced could come back after a click on its trigger, pinned to the top left corner of the screen and never closing. This showed up most often on the icon-only `Sidebar.Rail`. Closed tooltips now unmount, so they can no longer return unpositioned.

  `Tooltip` no longer accepts `defaultOpen` and `onOpenChange`. They never worked on `Tooltip` itself. Set them on `Tooltip.Trigger` instead, which is where `open` moved in v18.

- ce5eaec: fix(DSTSUP-283): truncate the current breadcrumb when it does not fit

  When auto-collapsed Breadcrumbs are down to the ellipsis and the current item, and the current item still does not fit, it now truncates with an ellipsis. Before, it was clipped mid-word at the container edge. The full label stays available to assistive technology.

- @marigold/system@18.3.0

## 18.2.0

### Minor Changes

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

- 4b9631c: feat(DST-889): mark links that open in a new window

  A `<Link>` that opens a new window or tab now shows an external-link icon after its label plus a hidden, localized "opens in a new window" warning (WCAG G201). Targets that stay in the current window (`_self`, `_top`, `_parent`, in any casing) are untouched, and so are links that open nothing: `disabled` ones, ones with no `href`, and `download` ones, where the browser saves the file and ignores `target`.

  `target="_blank"` also defaults `rel` to `noopener`, which your own `rel` still overrides. A named window gets no default `rel`, because `noopener` makes the browser ignore the window name and open a new tab on every click instead of reusing the window. The cost is that a named window keeps a live `window.opener` handle on your page, which browsers still allow for named targets even though they severed it for `_blank`, so don't point one at an origin you don't control.

  **This is automatic and retroactive.** Every existing `target="_blank"` link gains the icon and a longer accessible name, so tests asserting an exact name need updating: `getByRole('link', { name: 'Terms' })` becomes `getByRole('link', { name: 'Terms opens in a new window' })`.

  An `aria-label` replaces a link's content in its accessible name, so the warning is appended to it rather than dropped. With `aria-labelledby` it is referenced by id instead. That also fixes the `master`/`admin` access label, which an `aria-label` used to swallow.

  There is no `external` prop and no opt-out. Deriving from `target` keeps the API unchanged and makes the indicator reliable, since an opt-in prop gets forgotten and a missing icon reads as "this one stays here". If a link should not carry the icon, do not force the new window.

  **Theme:** `master` and `admin` render slightly differently. They coloured every descendant `svg` with the access token, which would have painted the new-tab glyph too, so `AccessIcon` now carries an `access-icon` class for the theme to select instead. `Menu`'s `master` and `admin` items moved to that same selector. Nothing renders differently today, because an access item's only glyph is the access one, but a consumer icon dropped into such an item no longer picks up the access colour. They also placed their icon with `inline-flex items-center gap-1`, which puts a trailing icon beside a wrapped label instead of after its last word. Both icons are now inline and sized in `em`, so they follow `size="small"` instead of staying at 16px.

- 0c56a11: feat(DST-1391): add `Stepper`, a progress indicator for multi-step tasks.

  `<Stepper>` shows where a user stands in a checkout, an onboarding flow, or a multi-page form, replacing the one-off "Step 1 of 4" widgets that several product flows had each built for themselves. It renders a `<nav>` landmark around an ordered list, announces each step's label, position, and state, and never relies on colour alone to convey which step is which.

  State is entirely consumer-owned. `completedKeys` is a set rather than a high-water mark, so non-contiguous completion coming from a server is expressible, and the component never infers that a step is finished: only your code knows whether validation passed. `selectableKeys` replaces the built-in "completed, errored, or current" rule when a backend decides what is reachable, and `disabledKeys` always wins over both. Errored steps stay clickable by default, so a user who is told a step failed has a way back to it, unless `selectableKeys` leaves them out.

  Steps with an `href` render as real links and route through `RouterProvider`. Steps without one render as buttons. Steps that are not reachable render as plain text rather than as disabled controls, since an unreachable step is not a disabled widget. `hideLabels` drops labels visually for flows with too many steps to label, keeping them for screen readers and adding a visible "Step 3 of 5" counter so sighted users still know how far along they are.

- 2780c9f: fix(Select, ComboBox, TagGroup, TagField, Autocomplete): expose `dependencies`

  Collections cache each rendered item against the item object, so a render
  function that reads anything else, such as a label from state or a lookup by id,
  keeps rendering the value it first saw. React Aria's escape hatch is `dependencies`,
  listed like a hook's dependency array, but it only exists on the collection
  components themselves. These five own their collection internally, so there was
  no way to reach it: the option or tag went stale and stayed stale.

  They now accept `dependencies` and forward it to every collection they render,
  including the tray and popover copies. Nothing changes for tables of static
  children or for items that are replaced rather than mutated.

  ```tsx
  <Select items={people} dependencies={[shift]}>
    {person => (
      <Select.Option id={person.id}>
        {person.name} — {shift}
      </Select.Option>
    )}
  </Select>
  ```

  `Autocomplete` also gains the item render function on its `children` type, which
  is what `dependencies` exists for. It was typed as React Aria's render props, so
  `items` plus a function only type-checked through a cast. `AutocompleteProps`
  takes an optional item type (`AutocompleteProps<Person>`) like `TagFieldProps`
  does. Existing uses keep working unchanged.

### Patch Changes

- 455eca2: fix(DST-1665): measure the `<ActionBar>` height so consumers can reserve room for it

  `useActionBar` returned `actionBarHeight: 0` for the whole lifetime of a bar that
  was closed when it mounted, which is every bar that starts with an empty
  selection. `<Table>` reserves that height in `padding-bottom` and
  `scroll-padding-bottom`, so the bar covered the last rows and keyboard navigation
  parked a focused row underneath it.

  The observation ran in the outer `<ActionBar>`, which renders `null` until
  something is selected. React Aria's `useResizeObserver` reads `ref.current` when
  its effect first runs and declares its dependencies as `[ref, box]`, so a `ref`
  that was empty at that moment is never looked at again and the observer never
  attaches to an element. It now runs one layer in, in the component that mounts
  with the bar itself, so the ref is live and a close-then-reopen cycle
  re-establishes the observation.

  Nothing to change in consuming code. A `<Table>` with an `actionBar` starts
  reserving the room it always claimed to, and `actionBarHeight` reports a real
  measurement for anything driving the layout by hand.

- 86f5901: fix(DST-1754): keep popovers inside the viewport's clip box at the window edge

  A `<Menu>` / `<ActionMenu>` opened at the right edge of the window lost its right border and rounded corners, 3.42px worth at a 1280px viewport. `theme-rui` reserves a scrollbar gutter on `<html>` and clips the `<body>`, but react-aria's default boundary is the visual viewport, which does not account for a gutter that is reserved and unfilled.

  `<Popover>` and the table's inline editor now hand react-aria a `boundaryElement` spanning the real clip box. It is a live element, so react-aria measures it at position time and nothing has to be kept in sync with zoom or scrolling.

  `<Tooltip>` is not covered: RAC's `TooltipProps` has no `boundaryElement`, and its only lever, `containerPadding`, is symmetric, so correcting the right edge would push left-anchored overlays off their trigger. Tracked against adobe/react-spectrum#10131.

- 9a77767: fix(DST-1769): give `CloseButton` an accessible name so screen readers can announce it

  `<Dialog closeButton>` rendered its close button with no accessible name at all. `CloseButton` renders an icon only, `Dialog` passed no `aria-label`, and the `X` glyph contributes nothing to the name computation, so the computed name was the empty string. VoiceOver announced it as a bare "button". Every other call site in the package already passed a localized label, so `Dialog` was the only component affected, but it is one of the most used, and `closeButton` is on in most of our examples.

  This was a WCAG 2.1 SC 4.1.2 (Name, Role, Value) failure for every product embedding a Marigold dialog. It was not a total loss of function: React Aria's `Modal` still renders its own visually hidden dismiss button, and Escape still closes the dialog. The visible affordance was the unlabelled one.

  **`Dialog` now passes a localized `close` label**, matching `Toast`, `SectionMessage`, `Drawer`, `SidebarModal` and `FileFieldItem`.

  **`CloseButton` gained a fallback.** The export is marked `@internal`, so this is not about consumer code. It is a floor for the call sites inside this package: `Dialog` shipped without a name because nothing forced one, and the next component to render a `CloseButton` could do the same. When nothing else names the button, it falls back to the localized `close` string, so an unnamed close button can no longer reach production from here.

  **The fallback reads the slot's resolved context, not the `slot` prop.** That guard is load-bearing, not defensive tidiness, but a `slot` on its own proves nothing about naming. React Aria's `TagGroup` names its `remove` slot through context, and a locally set `aria-label` wins over a context one, so an unconditional fallback relabelled every removable tag's button from "Remove News" to "Close". React Aria's `Dialog` registers a `close` slot that carries only `onPress` and no label at all, so trusting the prop would have left `<CloseButton slot="close" />` unnamed, which is this very bug reached through its own fix. `CloseButton` asks `useSlottedContext` what the slot resolved to and falls back only when that context supplies no name. A test in `TagGroup.test.tsx` now pins the labelled case.

  **The fallback also warns in development.** A silent fallback would trade a loud bug for a quiet one. `CloseButton` is labelled "Close navigation", "Dismiss drawer" and "Remove file" at its existing call sites, so a generic "Close" is frequently the wrong word. An unnamed button fails an automated accessibility check. A confidently mislabelled one passes every check and misinforms the user. The warning keeps the signal where the fallback would have swallowed it, following the same pattern `Dialog` already uses when it renders without an accessible name.

  `Dialog`'s own close button test now queries by accessible name instead of by DOM position. The positional lookup is what let this ship.

- d816f21: fix(DST-1776): keep the ListBox option focus ring inside the list

  A focused option in a `ListBox` drew its keyboard focus ring with
  `ui-state-focus`, an outset `outline-3` halo. Options sit 1px off the list's
  edge, and in a `Popover` the list is clipped to an 8px corner radius, so the
  halo landed under the popover rim: cut flat along the left edge and truncated at
  the corners. In a `ComboBox` that clipped band sits a few pixels below the
  field, close enough to read as the input's own ring fallen out of alignment,
  which is how it was originally reported.

  The ring is now `ui-state-focus-item`, the inset variant, matching `Menu`. An
  inset ring cannot leave the option's own box, so nothing clips it. It also
  carries the full-opacity `--color-ring` instead of the `/50` the outset halo
  used, which is what a focus indicator needs to clear the 3:1 contrast floor on a
  borderless row.

  Options also gain `focus:bg-focus-highlight`, the roving-cursor wash that
  `ui-state-focus-item` is documented to pair with rather than replace, and which
  `Menu` already had. A focused option now carries the focus-highlight fill, and a
  focused option that is also selected keeps the stronger selected fill, so
  selection stays visible under the cursor. Measured against the ring, that is
  4.97:1 over focus-highlight and 3.59:1 over selected, both clear of the 3:1 a
  focus indicator needs.

  This affects every list built on the shared `ListBox` item slot: `ComboBox`,
  `Select`, `Autocomplete` and a standalone `ListBox`. `Menu`, `SelectList` and
  `ListView` already drew an inset ring and are unchanged.

  The slot has a fifth consumer that is not a list option: `CalendarPresets` puts
  it on the button that opens the presets dialog. On an option the wash tracks a
  cursor that moves on, but on that button a fill left behind by a mouse click
  reads as "selected", so the button opts out of the wash at the call site and
  keeps the focus appearance it had.

  `ListBoxItem` also drops `focus-visible:z-1`. It existed only to lift an outset
  ring above neighbouring options, and an inset ring cannot overlap one.

  No API change.

- ee811e1: fix(DSTSUP-275): pick the file size unit from the file's magnitude

  `<FileField>` rendered every selected file's size with a fixed megabyte divisor and two decimals, `(file.size / 1024 / 1024).toFixed(2)`, so anything under ~5 kB read `0.00 MB`. For consumers importing CSVs, where files are routinely 1–50 kB, the item description carried no information at all, and there was no way to override it from the outside: `<FileField>` owns the file list in internal state and renders the items itself.

  Sizes now step through `B`, `kB`, `MB`, `GB` and `TB`, picking the unit that fits: a 2,400-byte CSV reads `2.4 kB`, a 2,000,000-byte PDF reads `2 MB`, and a `0`-byte file reads `0 B`. Sizes past the top unit stay in `TB` rather than running off the end of the scale.

  The step is 1000, not the 1024 the field used to divide by, because `kB`/`MB`/`GB`/`TB` are SI symbols and 1000 is their SI value. That matches Finder, GNOME Files and the browser download UIs a user has open next to the field. Numbers therefore shift slightly against the old output beyond the unit change (`0.50 MB` is now `524.29 kB` for the same file, `2.00 MB` is now `2.1 MB`).

  The number is run through `Intl.NumberFormat` for the active locale, so a German consumer gets `2,4 kB` next to the field's already-localized labels.

- d5f277a: fix(DSTSUP-276): anchor the `Calendar` year list at year 1

  Opening the year dropdown on a year below 21 produced a list that counted down and then back up: focused on AD 5 it read `16 15 14 … 2 1 1 2 3 … 25`, with two options sharing the accessible name `1`.

  `CalendarYearPicker` centres a fixed `visibleYears` window on the focused year, so a 41-year window reaches 20 years back. There is no year 0 in the Gregorian calendar, so from AD 5 that lands in 16 BC, and react-aria renders an era marker only when the _focused_ date is BC, never the individual entries. The first 16 options were BC years wearing bare AD numbers.

  The window is now anchored at year 1 rather than centred whenever the focused year sits too close to the boundary to centre it. This applies to the Gregorian calendar only, whose era floor is the cause. Other calendar systems change era every few decades, so their windows stay centred and keep crossing eras as before. `Calendar` and `RangeCalendar` both keep a 41-year list: AD 5 offers `1 … 41`, as does AD 1. Since react-aria only shifts its window for `minValue`, which this component does not own, the window is instead sized to guarantee 41 in-era years and the entries that rolled into the previous era are dropped.

  `minValue` calendars are untouched: react-aria re-anchors its own window there, and a BC `minValue` is an explicit opt-in, so neither the anchor nor the era filter applies. A `maxValue`-only calendar focused below AD 21 does change: the clamp drags the window back across the era boundary and those entries are dropped the same way, so `maxValue` AD 10 focused on AD 5 lists `1 … 10` instead of `31 BC … AD 10`. Every other bounded calendar renders exactly as before: the window still reaches whichever bound is farther and renders every in-range year.

- ea092c1: fix(DSTSUP-277): give the DatePicker calendar button a symmetric hit area

  The calendar trigger was `h-control pr-3`: 28×36px with all of its padding on the right. The icon sat **flush against the button's left edge**, so every pixel to the left of the 16px glyph belonged to the date input, not to the button. Approaching from above, below or the right worked. Approaching from the left meant landing on the glyph itself. A customer reported the picker "hanging" for exactly this reason: they came at it horizontally from the left, missed by a pixel or two, and nothing happened.

  The trigger is now the same control-sized square that `Input` already hands to `ComboBox` and `SearchField`: 36×36 with the icon centred, so there is 10px of slack on **every** side and the icon lands at the same inset as a ComboBox chevron.

  Three things follow from making the box bigger:

  - **The extra room has to be visible.** An invisible hit area is still "aim at the icon", so the whole box now takes a hover wash (`ui-state-hover-ghost`) alongside the existing icon darkening, the same affordance a ghost `Button` uses. It is suppressed while the trigger is disabled.
  - **The trigger stays marked while the overlay is open.** The popover takes focus as soon as it opens, so the trigger keeps the hover surface on `aria-expanded`.
  - **Focus is now visible on the button itself.** The field's `has-focus` ring fires for the date segments too, so it could never show _which_ part held focus. Tabbing to the calendar button looked identical to tabbing into the date. The button now draws its own inset ring (`ui-state-focus-item`, inset because the field is `overflow-hidden` and would clip an outline).

  `ui-touch-hitbox` is gone from the trigger: it only guaranteed a 24×24 minimum, which a 36×36 button clears on its own.

  `DateRangePicker` re-exports these styles, so it gets the identical fix.

  The date input drops its right padding when an action is present (`DateField` and the `DateRangePicker` end input). The action box already centres its own icon, so the two insets would otherwise stack and push the icon 22px away from the text it belongs to, 12px further than every other field. With this, the text-to-icon gap is 10px, matching `ComboBox` exactly, and the fit-width `DateRangePicker` field is 4px narrower than before rather than 8px wider.

  Visually the icon shifts 2px left in both components. Nothing else moves.

- 8ba1cc4: fix(DST-1684): ignore virtualized ListBox row measurements taken before the list has a width

  `ListLayout` sizes each virtualized row from the virtualizer's own width, which is `0` on the
  first layout pass and non-finite in browser-mode test runs. Either way the row wrapper collapses,
  and since `wrap-anywhere` removed the `min-width: auto` floor on options (DSTSUP-269), a row
  measured in that state wraps character by character and reports a height in the hundreds of pixels.
  The resulting scroll-into-view puts the list behind React Aria's 300ms `pointer-events: none`
  cooldown, which swallows a click on an option.

  The observable failure was confined to browser-mode test runs, where the width never becomes
  finite. In a real browser the first-pass window never reaches the DOM, because `ScrollView` settles its
  width before commit, so no change in behaviour is expected for `Select`, `ComboBox`,
  `Autocomplete` or `TagField`. `ListBoxLayout` now rejects measurements taken in that state, closing
  both paths.

- 7ef7733: `Input` no longer clones its `icon` and `action` children to inject positioning
  classes. It renders the positioned box itself and lets the child fill it, so a
  Fragment or a non-element child is placed like anything else, and a `className`
  you set on the icon or action is left alone instead of being merged. Rendered
  geometry is unchanged. The icon and action each gain a wrapping `<span>`.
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

- 30ecf9d: fix(DST-1719): apply a string `thumbLabels` to the whole thumb, not its first character

  `Slider` indexed `thumbLabels` positionally without normalising the string case, so `thumbLabels="Anteil Reservix"` named the thumb `"A"`. It is now normalised the same way the sibling `name` prop already was. The tuple form keeps working unchanged.

- 2fc0951: fix: keep `Tray.Trigger` children alive during a collection's hidden pass

  `Select`, `ComboBox`, `Autocomplete` and the `Calendar` presets render their children twice: once into a `<template>` to build the collection, then for real. On a small screen those children are wrapped in a `Tray.Trigger`, and react-aria-components 1.21 made its `DialogTrigger` return `null` during that hidden pass. The `<ListBox>` holding the options went with it, so the collection built empty and the tray opened with nothing in it.

  `Tray.Trigger` now renders its children bare during the hidden pass instead of going through `DialogTrigger`, which is what `Tray` itself already did. The options register again and the tray opens populated.

  The guard `Tray` used for this moved into a shared `useIsHiddenTree` hook, so both components share one copy of the `useIsHidden` context check and the DOM probe that backs it up when two react-aria generations split that context.

- Updated dependencies [d7cf7e4]
- Updated dependencies [455eca2]
- Updated dependencies [165377c]
- Updated dependencies [23a7323]
- Updated dependencies [0c56a11]
  - @marigold/system@18.2.0

## 18.1.0

### Minor Changes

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

- 1dfe461: feat(DST-1489): `ListView` is flat, and aligns like `Table` and `Accordion` inside a bled container.

  **What changed:**

  - The list ships one variant. `default` is the flat list (divider lines only) and there is no framed variant — the old `variant="plain"` is gone, since it is what `default` now does.
  - Row padding is sourced from `--bleed-px` (via `--listview-item-px`) on the base rather than per variant. That is the custom property a bled `Panel.Content` / `Panel.CollapsibleContent` / `Drawer.Content` publishes; it falls back to the standalone row padding (`--spacing-stretch-regular-x`) when unset.

  **Why:**

  A framed list was what a consumer got without asking, and it collides with anything that draws its own surface — a `Card`, a `Panel`, a docs preview — as a ring inside a ring 8px apart. Every `ListView` in the repo lives inside such a container, so the frame had no consumer of its own; `Table` answers the same shape by drawing no frame at all and leaving the surface to its container. A standalone framed list is `<Card><ListView /></Card>`.

  Binding the bleed to a variant had the same problem from the other side: `<Table>` and `<Accordion>` adopt `--bleed-px` unconditionally, so both align inside a bled `Panel` with no opt-in, while `<ListView>` needed two knobs to do the same thing.

- ce2720e: feat(Table): expandable rows for grouped records

  `<Table>` can now nest rows, so records that belong together (a settlement run
  and its individual clearings, an order and its line items) share one table
  instead of being faked with a button and a menu. Set `treeColumn` to the `id` of
  the column that carries the hierarchy and nest `<Table.Row>` inside
  `<Table.Row>`; use the new `<Table.ExpandableRows>` when the nested rows come from
  data, and mark a row `expandable` when they are fetched only once it is opened.
  Nested rows stay real table rows, so their values line up under the same headers
  and each one carries its own actions.

  The tree column renders the expand control itself, reusing the caret and morph
  animation from `<Accordion>`. The caret starts where the column's values start:
  its hit target is wider than the caret and hangs back into the cell's edge
  padding (`--tree-caret-inset`), so the ghost button's own whitespace is the
  gutter rather than something added to it. Behind it every row reserves that
  gutter, so a group row and a childless row at the same level start their value at
  the same x whether or not there is a control to show. Levels below the root
  indent by one gutter (`--tree-indent`), so a nested row's caret starts where its
  parent's value starts, and the column's own header label takes the same gutter,
  so it sits above the values it heads. Containment is carried by the children
  rather than the parent: nested rows share a filled band across the full row, so
  what belongs to a group is legible in the leading drag and selection columns
  too, which don't indent. Expansion is collapsed by default and can be controlled
  with `expandedKeys` / `defaultExpandedKeys` / `onExpandedChange`.

  Drop indicators are level-aware: the insertion line starts at the x of the level
  the row would land at, so a reorder inside an expanded group reads as landing in
  that group, while a root-level drop still spans the row. Moving a row from one
  level to another is not supported.

  The 32px control keeps that hit target without setting row height: a negative
  block margin cancels the surplus over the line box, so a group row is exactly as
  tall as a leaf row and the `size` variant's cell padding stays the only thing
  that decides — 33 / 41 / 53px for `compact` / `default` / `spacious`.

  New theme keys `treeIndent` and `expandButton`. The band is `foreground/8`,
  which holds ~1.17:1 whether the rows sit on `surface`, on `background` or inside
  a `muted` table, and yields to the hover wash so hovering still reads. `admin`
  and `master` rows keep their access colour at every level — who may see a row
  outranks where it sits in the tree.

  Inline editing composes with it: `Table.EditableCell` renders the tree column's
  gutter too, so a row keeps its expand control even when that cell is the editable
  one. When the edited value lives outside the row items, pass `dependencies` to
  `Table.ExpandableRows` as well as to `Table.Body`. Selection checkboxes, drag
  handles and the `compact` / `default` / `spacious` paddings all keep working
  alongside the tree column, and the tree column still takes its edge padding from
  a `Panel`'s bleed contract.

  Selection works on grouped rows but does not cascade: each row selects on its
  own, and a group row shows no partial state while only some of its children are
  selected. Cascading selection is not part of this release.

  **Potentially breaking for opted-in tables:** setting `treeColumn` changes the
  table's accessibility role from `grid` to `treegrid`, which is what makes screen
  readers announce expanded state and nesting level. Tests asserting
  `getByRole('grid')` on such a table need to become `getByRole('treegrid')`.
  Tables that don't set `treeColumn` are unaffected.

  Collapsed child rows are deliberately not rendered, so searching or deep-linking
  to a nested row means expanding its ancestors first. Moving focus to a specific
  row is not supported yet, which is tracked in DST-1713. Sorting doesn't reorder
  levels for you either, so sort each level in your own data, and there is no
  expand all control, so set `expandedKeys` to every group's key when you need one.

### Patch Changes

- 17f9158: fix(DST-1675): treat `collapsed` as axis-less when resolving inset padding

  `resolveInsetAxes` appended an axis suffix to every non-numeric inset token, including `collapsed` — the one token where an axis split is meaningless, since it means "no spacing" on both axes. So `<Panel p="collapsed">` resolved to `var(--spacing-collapsed-x)` rather than `var(--spacing-collapsed)`.

  That variable went undeclared until it was added to `@marigold/theme-rui`, so the declaration was invalid at computed-value time and `padding` fell back to its initial value of `0` — the right answer for the wrong reason. The cost was that every theme implementing this API had to ship three variables that all mean `0` (`--spacing-collapsed`, `-x`, `-y`) to make one documented prop value work, with nothing to tell it so.

  `collapsed` is now recognised as axis-less and passed through unsuffixed, so a theme declares `--spacing-collapsed` only. The same guard is applied to the deliberately-divergent copy of the axis logic in `SelectList`, which had the identical bug on its `p` prop. A new `isAxislessToken` predicate is exported from `@marigold/system` so the concept has one home instead of being inlined at both call sites.

  `isScale` is unchanged: `collapsed` stays non-numeric there, because `createWidthVar`, `createHeightVar` and `createSpacingVar` depend on that classification.

  **Theme:** `--spacing-collapsed-x` and `--spacing-collapsed-y` are removed from `@marigold/theme-rui`. They shipped in `theme-rui` 6.0.0 stable but existed only to satisfy the suffix that is no longer generated — nothing else referenced them, and the documented token has always been `collapsed`.

- 148ef97: fix(DST-1740): give `Checkbox` and `Switch` labels a containing block for their hidden input

  React Aria renders the real `<input>` inside the control's `<label>` wrapped in `VisuallyHidden`, which is `position: absolute` with no offsets. The label was `position: static`, so the input anchored to whatever positioned ancestor the consumer happened to have. In a list inside a dialog that is the dialog itself, a dozen static elements up.

  An absolutely positioned box laid out against an ancestor outside a scroll container is not part of that container's scrolled content, so the input stopped travelling with the row it belongs to. Clicking a row far down the list focused an input the browser believed was over a thousand pixels away, and it scrolled the dialog to reveal it. In the reported case the dialog also set `overflow: hidden`, so there was no scrollbar to get back and it ended up blank.

  Both labels are now `relative`. React Aria's own docs name this as a precondition of `VisuallyHidden` ("it must have a `position: relative` or `position: absolute` ancestor"), citing stray scrollbars — the focus jump is the sharper consequence, which is probably why it went unnoticed.

  `Radio` already positioned its label and is unchanged. `Switch` looked like it did too, but its `relative` sat on a wrapper around the track, a sibling of the input rather than an ancestor, so it never reached it. That wrapper is gone and the track is now a direct child of the label, which carries the `relative`. `Checkbox.Group` renders `Checkbox` children and needs no change of its own.

  Consumers who worked around this by setting `position: relative` on their own scroll containers can drop it, though leaving it in place is harmless.

- 1fd3f85: fix(DST-1729): take `useLocale` from `react-aria-components`, not `@react-aria/i18n`.

  `Calendar`'s preset resolution read the locale through the `@react-aria/i18n` shell. RAC pins
  its `react-aria` internals exactly while the shells keep caret ranges, so a consumer's lockfile
  can legitimately resolve two `react-aria` copies — two module instances, two distinct
  `I18nContext`s. The hook then reads a context that `<I18nProvider>` never wrote, and presets
  silently fall back to the default locale. Nothing errors, and our own dedupe hides it locally,
  so it only ever appears in a consumer's app.

  Same failure class as DSTSUP-261 and DST-1505. A check now fails CI if `packages/components`
  takes `I18nProvider`, `useLocale` or `isRTL` from the shell again.

- 4a18a38: fix(Tray): don't dismiss the tray on gestures that start in its content

  A vertical swipe inside `<Tray.Content>` was read as drag-to-dismiss, so
  scrolling a list or swiping over a calendar closed the tray instead of
  scrolling it, including the trays that `DatePicker` and `DateRangePicker`
  open on mobile. The gesture now only starts on the tray's chrome (drag
  handle, title, actions), and motion no longer sets `touch-action: pan-x` on
  the tray, so content can pan vertically on touch. As a result, text inside
  the tray is selectable again — suppressing selection and touch panning is
  now scoped to the chrome. No opt-in required; nothing to change in consumer
  code.

- e41e633: style(DST-1711): give the undo toast's action button a visible weight.

  `addUndoToast` rendered its Undo button as `variant="ghost"`, which has no fill and no border until it is hovered. It is now the default `secondary` button, so the way back out of a deletion is visible at a glance.

  Review feedback on the [Destructive Actions](https://www.marigold-ui.io/patterns/feedback/destructive-actions) pattern found the button easy to overlook: the toast arrives far from the control that triggered it and leaves again after five seconds, which is the worst case for an affordance that only appears on hover. It is deliberately not a `destructive` button — undo is the safe action, and red beside a completed deletion reads as a second delete.

- Updated dependencies [17f9158]
  - @marigold/system@18.1.0

## 18.0.0

### Major Changes

- b7122c0: feat(DST-1545): replace `ActionBar.Button` with a plain `<Button>` via a `ButtonContext` cascade. `ActionBar` now provides a `ghost`/`default` cascade to its toolbar, so authors place a standard `<Button>` inside the bar and it adapts to the toolbar look automatically, with the full Button API available (`disabled`, `loading`, `slot`, `size="icon"`). This mirrors the pattern already used by `Panel.Header` and `ButtonGroup`.

  **Breaking:** `ActionBar.Button` is removed. Replace `<ActionBar.Button>…</ActionBar.Button>` with `<Button>…</Button>`. For icon-only actions use `<Button size="icon" aria-label="…">`, which also fixes an accessibility defect where the old wrapper silently dropped `aria-label`, shipping unlabeled icon buttons. The duplicated `actionButton` theme style is gone (it hand-mirrored Button's `ghost` variant at the default size, minus the press and loading affordances a real `<Button>` now brings).

  ```tsx
  // Before
  <ActionBar selectedItemCount={3} onClearSelection={clear}>
    <ActionBar.Button onPress={edit}>
      <Pencil /> Edit
    </ActionBar.Button>
  </ActionBar>

  // After
  <ActionBar selectedItemCount={3} onClearSelection={clear}>
    <Button onPress={edit}>
      <Pencil /> Edit
    </Button>
  </ActionBar>
  ```

- b7122c0: feat(AppLayout): switch to page-level scroll

  `AppLayout` no longer owns an interior scroll container. The document
  (`<html>`/`<body>`) scrolls the whole page; the sidebar sticks via
  `position: sticky` and the top header stays pinned through
  `TopNavigation`'s own sticky positioning.

  **Why page-level scroll**

  - **Mobile URL bar collapses on scroll.** With interior scroll, Safari
    and Chrome mobile keep the URL bar expanded forever, wasting ~8% of
    the screen. Only document scroll lets the browser hide it.
  - **Pull-to-refresh works.** Interior scroll disables it.
  - **Browser scroll restoration** on back/forward only works reliably
    for the document, not interior containers. Interior scroll produces
    subtle "lost scroll position" bugs.
  - **`Cmd+F` find-in-page** scrolls the document, not an interior
    container, so matches outside the viewport scroll into view
    correctly.
  - **Anchor links (`#section`), iOS status-bar tap (scroll-to-top) and
    native keyboard nav** (`PgUp`/`PgDn`/`Space`/`Home`/`End`) all
    behave predictably.
  - **`IntersectionObserver` with default root, scroll-snap, sticky
    elements, `scroll-margin-top`** — all simpler when there is one
    scroll container.

  **Breaking changes**

  - Code reading `mainRef.current.scrollTop` (or similar) will no
    longer see user scroll. Read `window.scrollY` /
    `document.documentElement.scrollTop` instead.
  - Styles assuming a fixed-height main region (`height: 100%` on
    direct children of `<AppLayout.Main>`, for example) will no
    longer be bounded by the viewport. Use `min-h-dvh` or remove the
    constraint.

  **Known trade-offs**

  - Pure app-shell look via `position: sticky` can flicker on iOS
    Safari momentum scroll. Cosmetic, usually acceptable.
  - Sticky elements may show a brief re-paint when overlays close.
    Not a correctness bug.

- b7122c0: feat([DST-1407]): `Drawer` enforces one open at a time.

  Opening a sibling `<Drawer>` while one is already open dismisses the first.
  Applies to desktop and mobile. The dismissed Drawer's `onOpenChange(false)`
  is invoked so controlled-state consumers stay in sync.

  A `<Drawer.Trigger>` nested _inside_ an already-open Drawer is treated as a
  sub-flow: the nested Drawer opens over its parent and the parent stays
  mounted. Dismissing the parent in that situation would also unmount the
  nested trigger and tear down the new Drawer.

  **Migration:** No API change. If a flow relied on multiple simultaneous
  sibling drawers, refactor to a single drawer with switchable content, or
  use `<Modal>` for layered interactions.

- b7122c0: chore(DST-1164): remove the unused `Breakout` component and the now-dead `align` API from `Container`.

  `Breakout` had 0% usage across all scanned production repositories, so it is removed entirely (component, stories, tests, and docs). `Container`'s `align` prop, together with its internal `gridColumn`/`gridColsAlign` grid setup, only ever took effect via a `[data-breakout]` child, so it became dead code once `Breakout` was gone and is removed as well.

  Migration: remove any `align` prop from `<Container>` usages. The `contentLength`, `alignItems`, and `space` props are unchanged.

- b7122c0: refa([DST-1324]): **Breaking change**: Rename Inset's `space`/`spaceX`/`spaceY` props to `p`/`px`/`py`

  The padding props on `Inset` are renamed to align with `Panel`'s existing API, so that across the design system `space` always means **gap between children** and `p`/`px`/`py` always mean **inner padding**. Previously, `space` carried two different meanings depending on the component, which was a source of confusion.

  **Migration:**

  | Before                            | After                     |
  | --------------------------------- | ------------------------- |
  | `<Inset space="…" />`             | `<Inset p="…" />`         |
  | `<Inset spaceX="…" spaceY="…" />` | `<Inset px="…" py="…" />` |

  The discriminated union shape is unchanged: `p` is mutually exclusive with `px`/`py`. Token vocabularies are unchanged (`InsetSpacingTokens` for `p`, `PaddingSpacingTokens` for `px`/`py`).

- b7122c0: feat(DST-1360): introduce `AppShell`, `Page`, `Page.Header`, and `Page.Content`; remove `AppLayout`

  Renames `AppLayout` to `AppShell` and removes its three pass-through subcomponents (`AppLayout.Sidebar`, `AppLayout.Header`, `AppLayout.Main`) — `<Sidebar>`, `<TopNavigation>`, and `<Page>` now sit directly inside `<AppShell>` (each owns its grid area, so child order does not matter). `AppShell` absorbs `Sidebar.Provider` via the `defaultSidebarOpen` prop; render your own `<Sidebar.Provider>` around `<AppShell>` for controlled state, `variant`, or `size` and it is detected and used instead of the internal one.

  Adds `<Page>` — the `<main>` landmark with page padding (`p`, or `px`/`py`; default `square-relaxed`) and vertical rhythm between sections (`space`; default `group`). The page's `<main>` is named by its `<h1>` via `aria-labelledby`; when there is no `<Title>`, pass `aria-label` (or your own `aria-labelledby`) instead. With none of these, `<Page>` warns in development so the landmark is never silently unnamed. Like `<Panel>`, `<Page>` forwards standard HTML attributes (`id`, `data-*`, event handlers) and a `ref` to its `<main>`.

  Adds `<Page.Header>` — a slot-based title/description/actions header that mirrors `Panel.Header` — and an optional `<Page.Content>` (with its own `space`) for when the rhythm between sections should differ from the header-to-content gap. The page heading outline now falls out of the defaults: `<Title>` in `Page.Header` is an `h1`, `<Title>` in `Panel.Header` an `h2`, `<Title>` in `Panel.Collapsible` an `h3` (override per `<Page>` with `headingLevel`).

  **Migration:**

  ```diff
  -<Sidebar.Provider defaultOpen>
  -  <AppLayout>
  -    <AppLayout.Sidebar>…</AppLayout.Sidebar>
  -    <AppLayout.Header>…</AppLayout.Header>
  -    <AppLayout.Main>{content}</AppLayout.Main>
  -  </AppLayout>
  -</Sidebar.Provider>
  +<AppShell defaultSidebarOpen>
  +  <Sidebar>…</Sidebar>
  +  <TopNavigation>…</TopNavigation>
  +  <Page>
  +    <Page.Header>
  +      <Title>Billing</Title>
  +      <Description>Manage your plan and invoices.</Description>
  +      <Button variant="primary">Upgrade plan</Button>
  +    </Page.Header>
  +    {content}
  +  </Page>
  +</AppShell>
  ```

- b7122c0: refactor(DST-1548): rename `Card.Body` to `Card.Content`

  Aligns the Card body sub-component with `Panel.Content` and `Page.Content` so all three container primitives expose the main body region under one name.

  **Breaking change:** `Card.Body` (`CardBody`) is removed. Rename usages to `Card.Content`:

  ```diff
  - <Card.Body>...</Card.Body>
  + <Card.Content>...</Card.Content>
  ```

  The `bleed` prop and padding behavior are unchanged. The internal `data-card-body` attribute has been removed to match `Panel.Content`.

  The `Card` theme slot key is renamed from `body` to `content` in the `@marigold/system` `Theme` type and in `@marigold/theme-rui`. Theme authors overriding this slot must rename their key accordingly.

- b7122c0: refa([DST-1549]): **Breaking change**: Rename compound member `Tabs.TabPanel` → `Tabs.Panel`

  `Tabs` now exposes `.List`, `.Item`, and `.Panel`, so every compound member follows
  one predictable naming rule. `<Tabs.TabPanel>` is removed (hard rename, no deprecated alias).

  **Migration:**

  | Before                   | After                 |
  | ------------------------ | --------------------- |
  | `<Tabs.TabPanel id="…">` | `<Tabs.Panel id="…">` |

- b7122c0: fix(DST-1559): remove dead and mis-named props from `TextField`, `FileTrigger`, and `Loader`.

  - `TextField`: drop the `min`/`max` props. They were never forwarded to the underlying `<input>` (react-aria filters them out of both the input and wrapper props), so they had no effect. Numeric constraints belong on `NumberField`.
  - `FileTrigger`: remove the mis-named singular `acceptedFileType` prop. Its key did not match react-aria's `acceptedFileTypes`, so file-type filtering silently never applied. Use the inherited `acceptedFileTypes` instead.
  - `Loader`: fix the `loaderType` JSDoc, which documented a non-existent `cycle` value. The accepted values are `xloader` and `circle` (default `circle`).

- b7122c0: refactor([DST-1283]): **Breaking Change** — Remove `<Multiselect>` (and the `react-select` dependency) from `@marigold/components`.

  Use `<TagField>` instead.

- b7122c0: fix(DST-1353): remove `width="fit"` from Select, ComboBox, and Autocomplete

  **BREAKING CHANGE:** The `fit` value for the `width` prop is no longer accepted on `Select`, `ComboBox`, and `Autocomplete`. These components use a popover with virtualized rendering, where the react-aria Virtualizer controls item sizing and ignores CSS layout. This caused dropdown content to be clipped when `width="fit"` was used. Affected usages should switch to an explicit width value instead.

- b7122c0: fix(DST-1556): rename SectionMessage's controlled visibility prop from `close` to `open`

  `<SectionMessage>`'s controlled visibility prop was named `close` but its truthiness meant _visible_ , `close={true}` showed the message and `close={false}` hid it, the opposite of what the name and docs implied. It's now `open`, matching the polarity used by `<Dialog>`, `<Drawer>`, `<Tray>`, and `<Sidebar>`.

  | Before                                          | After                                                        |
  | ----------------------------------------------- | ------------------------------------------------------------ |
  | `close={isVisible}` (truthy = visible)          | `open={isVisible}` (truthy = visible)                        |
  | `close={!isDismissed}`                          | `open={!isDismissed}`                                        |
  | `onCloseChange={setX}` (receives current value) | `onOpenChange={(open) => ...}` (receives `false` on dismiss) |

  A new `defaultOpen` prop (default `true`) sets the initial visibility in uncontrolled mode. The uncontrolled default behavior (visible, self-dismisses via the close button) is unchanged.

- b7122c0: feat(DST-1246): update Switch component layout and sizing to align with Checkbox and Radio

  The Switch component previously rendered its label on the left and toggle on the right, which was inconsistent with Checkbox and Radio where the control sits on the left. When used together in forms, this created a visually misaligned layout.

  **Layout**: Toggle now renders before the label (control on the left, label on the right), matching Checkbox and Radio. This ensures consistent visual alignment when Switch is used alongside other boolean controls in form layouts.

  **Sizing**: Reduced the default track size from 24x40px to 16x28px and thumb from 20px to 12px. This brings the Switch closer in visual weight to Checkbox/Radio (16px), making it fit better in the flow of forms.

  **Settings variant**: A new `variant="settings"` mirrors the default layout — label and description on the left, toggle on the far right. This is the common pattern used on settings/preferences pages. The variant is propagated to `BooleanField` so that grid columns and description placement adjust accordingly.

  **Description support**: Switch now accepts a `description` prop (help text rendered below the control), matching Checkbox's existing support. The description text aligns with the label text using CSS grid + subgrid, automatically adapting to any control size without hardcoded padding. Properly wired with `aria-describedby` for accessibility.

  **Form support**: The `name` prop passes through to the underlying input for HTML form submission.

  **Shared BooleanField**: Extracted a reusable `BooleanField` wrapper used by both Checkbox and Switch for consistent description rendering and `aria-describedby` wiring. Uses CSS grid with subgrid to align description text with label text across both components.

  ## Breaking changes

  ### Restoring the old Switch behavior

  The default Switch layout has changed: the toggle is now on the **left** and the label on the **right** (previously reversed). If you need the old layout (label left, toggle right), use the new `variant="settings"`:

  ```diff
  - <Switch label="Wi-Fi" />
  + <Switch label="Wi-Fi" variant="settings" />
  ```

  The `size="large"` prop has been removed. The default size is now smaller (16x28px track). There is no built-in way to get the old large dimensions (24x40px track) — if needed, create a custom size variant in your theme's `Switch.styles.ts`.

  ### Custom theme migration

  This release introduces a new required theme component `BooleanField` and changes the layout model of the `Checkbox` and `Switch` container slots from flexbox to CSS grid. **Custom themes must be updated or Checkbox/Switch will throw a runtime error.**

  ### 1. Add `BooleanField` to your theme (required)

  `BooleanField` is a new multi-slot theme component used internally by both `Checkbox` and `Switch` to render descriptions. If your theme does not include it, any `Checkbox` or `Switch` with a `description` prop will throw:

  ```
  Error: Component "BooleanField" is missing styles in the current theme.
  ```

  Add the following to your theme's component styles:

  ```ts
  import { cva } from '@marigold/system';

  export const BooleanField = {
    container: cva({
      base: 'grid gap-x-2',
      variants: {
        variant: {
          default: 'grid-cols-[auto_1fr]',
          settings: 'grid-cols-[1fr_auto]',
        },
      },
      defaultVariants: { variant: 'default' },
    }),
    description: cva({
      base: 'mt-0.5',
      variants: {
        variant: {
          default: 'col-start-2',
          settings: 'col-start-1',
        },
      },
      defaultVariants: { variant: 'default' },
    }),
  };
  ```

  - `container`: Defines the 2-column grid layout wrapping the control and its description. The `default` variant uses `grid-cols-[auto_1fr]` (control left, label right). The `settings` variant uses `grid-cols-[1fr_auto]` (label left, control right).
  - `description`: Styles the description text wrapper. Placed under the label column via `col-start-2` (default) or `col-start-1` (settings). `mt-0.5` adds vertical spacing between the label row and description.

  Then export it from your theme's component index file:

  ```ts
  export { BooleanField } from './BooleanField.styles';
  ```

  ### 2. Update `Checkbox` container slot (required if customized)

  The `Checkbox` container slot changed from flexbox to CSS grid with conditional subgrid support:

  **Before:**

  ```ts
  container: cva({ base: 'cursor-pointer read-only:cursor-default gap-2' }),
  ```

  **After:**

  ```ts
  container: cva({
    base: [
      'grid grid-cols-[auto_1fr] gap-x-2 items-center',
      'cursor-pointer read-only:cursor-default',
      'group-data-[booleanfield]/booleanfield:grid-cols-subgrid group-data-[booleanfield]/booleanfield:col-span-full',
    ],
  }),
  ```

  Key changes:
  - `gap-2` changed to `gap-x-2` (column gap only, since row gap is now handled by `BooleanField.description`)
  - `grid grid-cols-[auto_1fr] items-center` replaces the `flex items-center` that was previously hardcoded in the component
  - `group-data-[booleanfield]/booleanfield:grid-cols-subgrid` and `group-data-[booleanfield]/booleanfield:col-span-full` enable subgrid when inside a `BooleanField` wrapper, so the description aligns with the label

  ### 3. Update `Switch` container slot (required if customized)

  The `Switch` container slot also changed from minimal styles to CSS grid with subgrid:

  **Before:**

  ```ts
  container: cva({
    base: 'disabled:cursor-not-allowed disabled:text-disabled-foreground',
  }),
  ```

  **After:**

  ```ts
  container: cva({
    base: [
      'grid gap-x-2 items-center',
      'disabled:cursor-not-allowed disabled:text-disabled-foreground',
      'group-data-booleanfield/booleanfield:grid-cols-subgrid group-data-booleanfield/booleanfield:col-span-full',
    ],
    variants: {
      variant: {
        default: 'grid-cols-[auto_1fr]',
        settings: 'grid-cols-[1fr_auto]',
      },
    },
    defaultVariants: { variant: 'default' },
  }),
  ```

  Key changes:
  - Added `grid gap-x-2 items-center` (replaces `flex items-center gap-2` that was previously hardcoded in the component)
  - Grid columns moved to `variant` to support both default and settings layouts
  - Added subgrid support for BooleanField integration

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

- b7122c0: refa([DST-1281]): **Breaking change**: `<Tooltip>` no longer accepts `open`. Controlled visibility is only supported on `<Tooltip.Trigger>` (`open` / `onOpenChange`). Removes the internal React context that previously forwarded `open` from `<Tooltip>` to the trigger.

### Minor Changes

- b7122c0: feat(DST-1381): add `master`/`admin` access variants to `Link` and `MenuItem` that mark actions requiring elevated access rights with an icon (lock = master, key = admin). `Badge` renders its `master`/`admin` variants with the same icons.

  The components render the icon as a decorative `<svg>` colored by the theme's access foreground tokens (which also keeps it visible in forced-colors mode). On `Link` and `MenuItem` the restriction is exposed to assistive technology through a visually hidden "Master"/"Admin" text label rendered after the visible label, so restricted links and menu items carry the access level in their accessible name. `Badge` renders no extra label because its visible text already is the access level, which rules out double announcements by design.

  Note that `variant` is a single axis: an access variant cannot be combined with another variant (e.g. `destructive` on `MenuItem`). For destructive actions that are access-restricted, the access variant takes precedence (`variant="master"`), with the destructive nature conveyed by the action's label and confirmation flow. See the Admin & Master Mark pattern docs.

- b7122c0: feat(DST-1460): animated open/close caret in `Accordion.Header`

  `Accordion.Header` now uses the new `MorphCaret` icon, which smoothly animates between the closed (down) and open (up) states by morphing its SVG `d` path. Respects `prefers-reduced-motion`. The unused `ChevronDown` icon has been removed.

- b7122c0: feat(DST-1551): add `DateRangePicker` component

  New `<DateRangePicker>` lets users enter or select a start–end date range through a single field, mirroring `<DatePicker>`'s API and behaviour. Two date inputs (`start`/`end`) sit in one field group with a calendar button that opens a `<RangeCalendar>` in a popover on desktop and a tray on small screens. Supports per-input paste (ISO/EU/US formats), `granularity` (inline time segments), `visibleDuration` (up to three months), and the usual Marigold field props (`disabled`, `readOnly`, `required`, `error`, `errorMessage`, `description`, `minValue`, `maxValue`, `dateUnavailable`, `width`, `variant`, `size`). Adds a matching `DateRangePicker` theme entry to `theme-rui`.

- b7122c0: feat([DST-1134]): add `<RangeCalendar>` component (alpha)

  Adds a new `<RangeCalendar>` for selecting a contiguous or non-contiguous date range, built on react-aria's `<RangeCalendar>` with Marigold conventions (`disabled`, `readOnly`, `error`, `dateUnavailable`, `allowsNonContiguousRanges`). Supports up to three side-by-side months via `visibleDuration`, stacking vertically below the `sm` breakpoint; the same responsive stacking now applies to multi-month `<Calendar>` for parity. `description` and `errorMessage` route through `<FieldBase>` so the help/error UI matches the rest of the form-component family (TriangleAlert icon + HelpText container). Ships as an alpha component with a stub docs page under the form section.

  [DST-1134](https://reservix.atlassian.net/browse/DST-1134)

- b7122c0: feat(DST-765): add `<SegmentedControl>` component

  Adds a new `<SegmentedControl>` for compact, single-select view switching and quick filters. It is built on react-aria's `RadioGroup` / `RadioField` / `RadioButton` with a `SelectionIndicator`, so it is a real form field: `value` / `defaultValue` / `onChange`, the `name` attribute (submits like a radio group), `required`, `error` + `errorMessage`, `description`, `readOnly`, and validation all work exactly like the other Marigold form components (label/description/error route through `<FieldBase>`). The selected segment is marked by an animated indicator that slides between options.

  Options are declared via the compound API `SegmentedControl.Option` (also exported as `SegmentedControlOption`), each with a `value`:

  ```jsx
  <SegmentedControl label="View" defaultValue="list">
    <SegmentedControl.Option value="list">List</SegmentedControl.Option>
    <SegmentedControl.Option value="grid">Grid</SegmentedControl.Option>
  </SegmentedControl>
  ```

  Two variants — `default` (a `bg-control` track with a raised `ui-surface` thumb, mirroring the `Switch`) and `ghost` (track-less, with a translucent ghost-Button-style indicator for dense toolbars) — at a single `default` size (matching the `h-control` Input height). Hover and focus reuse the shared `ui-*` utilities (`ui-state-focus`, `ui-state-hover-ghost`); the indicator slides between options (`ease-out-quint`) and respects `prefers-reduced-motion`.

  To make segments divide the available width equally, use the standard `width` prop — e.g. `width="full"`. There is no separate `fullWidth` prop.

  When the options exceed the available width the control scrolls horizontally instead of compressing the segments, keeping the selected option scrolled into view (reduced-motion aware). A scroll-driven edge fade signals there is more to scroll where supported, falling back to a native scrollbar otherwise.

  `ToggleButtonGroup` now logs a dev-only warning when used with `selectionMode`, steering single-select use cases towards `SegmentedControl` (it remains for independent on/off actions in toolbars).

  [DST-765](https://reservix.atlassian.net/browse/DST-765)

- b7122c0: feat([DST-1429]): `Card` now exposes a `Panel`-aligned padding API.

  **What changed:**

  - `Card` accepts `p` / `px` / `py` props (mutually exclusive `p` vs `px+py`), resolving to CSS custom properties `--card-px` and `--card-py` on the container. Defaults to `square-regular`.
  - A new `space` prop controls the gap between slots, resolving to `--card-gap`. Defaults to `regular`.
  - `Card.Body` and `Card.Footer` accept an opt-in `bleed` prop to skip horizontal padding for tables, media, or full-width action bars.
  - Internally, `Card` switched from CSS grid with `grid-template-areas` to a flex column with `gap-y`. JSX order now determines visual order — place `Card.Preview` first when used.
  - Slot theme styles (`header`, `body`, `footer`) no longer hardcode `px-4` / `py-*`; padding lives in the component layer and is driven by the CSS variables above.
  - `Card.Preview` automatically escapes the container's vertical padding when used as the first or last child via negative margins.

  **Why:**

  Cards previously had no consumer-controllable padding API and no default padding on the container — content rendered as direct children of `<Card>` was visually broken. The new API mirrors `Panel`'s padding model so the two surfaces behave consistently.

  **Migration:**

  - Wrap bare children in `<Card.Body>`. Bare children inside `<Card>` are no longer rendered with horizontal padding; this matches `Panel`'s composition contract.
  - If you used `Card.Preview` for media at the top, keep doing so — it stays edge-to-edge.
  - No changes needed for the canonical composition (`Preview` + `Header` + `Body` + `Footer`).

- b7122c0: feat(DST-1373): adopt the slot-configuration pattern in `Card`

  `Card.Header` is now a slot provider: drop a `<Title>` and an optional `<Description>` directly inside it and the header wires up the heading level, id, accessible name, and theme classes automatically. A bare `<Title>` placed directly inside `<Card>` (no `Card.Header` wrapper) is also picked up by the root, so title-only cards can skip the header and still get the right padding and `aria-labelledby` wiring. `<Card>` itself now renders an `<article>` landmark and is automatically labelled by its `<Title>` via `aria-labelledby`, or by an explicit `aria-label`. A new `headingLevel` prop (default `3`) controls the underlying heading tag for the document outline.

  The theme `Card` slot map gains `title` and `description` entries — the typography previously carried on the `header` slot has moved to `title`. Variant text color now flows through a new `--card-accent` CSS custom property, so `master` and `admin` cards pick up the matching accent automatically. Raw `<Stack>` / `<Headline>` composition inside `Card.Header` still renders but does not pick up the slot wiring; prefer `<Title>` / `<Description>` going forward.

- b7122c0: feat(DST-876): add Card usage guidelines

  Renames the `Card.Preview` slot to `Card.Media` across components, theme, and docs. This is a breaking change: consumers using `<Card.Preview>`, the `data-card-preview` selector, or the `preview` theme slot key must migrate to `Card.Media`, `data-card-media`, and the `media` slot key respectively.

  Adds a "Usage" section to the Card docs covering when to use cards, media slot guidance.

- 0e2c676: fix(DST-1680): keep the mobile `ComboBox`/`Autocomplete` tray in the accessibility tree.

  On small screens both components render a `Tray` instead of RAC's `Popover`. When the listbox opened, `useComboBox` called `ariaHideOutside([inputRef.current, popoverRef.current].filter(el => el != null))` — and because nothing claimed `PopoverContext` and the tray (with its input) portals in a later commit, both refs were `null`. `ariaHideOutside` hides everything _outside_ the elements it is given, so an empty list hid the whole document, including the tray itself: screen readers could not reach the tray's dialog, search input or options at all.

  `popoverRef` now points at the tray — the dialog element while open, and the container the tray portals into while closed — so the hide pass keeps the tray visible. Background isolation is unchanged; it comes from the tray's own `Modal`, which runs `ariaHideOutside(..., { shouldUseInert: true })`. As a side effect `useComboBox`'s blur handling works again, since it checks whether focus moved into `popoverRef.current` before closing.

  `Tray` now also accepts a `ref` to its dialog element.

- a9fdcff: feat(DST-944): add `addUndoToast`, gate `FileField` removals with `onBeforeRemove`, and make destructive confirmations settle reliably.

  `useToast` gains **`addUndoToast({ title, onUndo, onCommit })`**, which reports a destructive action as done and sends the real request only if the user does not take it back. It owns the parts that are easy to get wrong, so a caller cannot lose a deletion to a drifting timer, an unguarded commit, or a toast that never closes. The [Destructive Actions](https://www.marigold-ui.io/patterns/feedback/destructive-actions) pattern explains each one.

  `addToast` now accepts `onClose`, called when the toast closes for any reason: its timeout ran out, it was dismissed, it was closed through `removeToast`, or the queue was cleared. It also accepts `closeButton: false`, which a toast that never auto-dismisses (`warning`, `error`, `timeout: 0`) ignores, since that would leave no way out of it.

  **`<FileField>` accepts `onBeforeRemove`**, called with the file a remove button is about to drop. Return `false`, or a promise resolving to `false`, to keep it, which is what puts a confirmation in front of the built-in remove buttons. A handler that throws keeps the file.

  **Each `FileField` remove button is now named after its file** ("Remove agb-2026-08-01.pdf") instead of all announcing "Remove file", so the rows of a document list are distinguishable to a screen reader. `FileField.Item` takes `removeLabel` to set that name when you compose items yourself.

  `Dialog.Trigger` no longer blocks <kbd>Escape</kbd> by default. An unset `keyboardDismissable` was inverted into "keyboard dismiss disabled", so every dialog opened from a trigger trapped the keyboard unless the prop was passed explicitly, contradicting both the documentation and the default in `Tray` and `Drawer`. Pass `keyboardDismissable={false}` to opt out. This is a behaviour change for anyone who relied on the previous default.

  `ConfirmationDialog` and `useConfirmation` gain four fixes around the same flow:

  - Closing a confirmation without pressing a button (<kbd>Escape</kbd>) now resolves `useConfirmation` as `cancelled`. Previously the promise never settled, so an `await confirm(...)` silently stalled and its continuation never ran.
  - `ConfirmationDialog` focuses the cancel button by default when `variant="destructive"`, so a reflexive <kbd>Enter</kbd> takes the safe path. Pass `autoFocusButton: 'action'` to focus the confirm button instead.
  - `ConfirmationProvider` now forwards the `autoFocusButton` from a `confirm()` config, which it accepted but dropped, and its confirm button falls back to the localized `confirm` message rather than a hardcoded "Confirm" next to a translated "Cancel".
  - `ConfirmationDialogProps['variant']` is typed as `'destructive' | (string & {})` so the variant that drives this behaviour is discoverable, rather than an untyped string.

  The action buttons call their handler before closing the dialog so that an owner watching `onOpenChange` sees the decision before it sees the close. This is a behaviour change for anyone relying on the previous ordering. They are still called with no arguments.

  See the new [Destructive Actions](https://www.marigold-ui.io/patterns/feedback/destructive-actions) pattern for when to confirm and when to offer undo.

- b7122c0: feat(DST-1369): adopt the slot-configuration pattern in `Dialog`, `Drawer`, and `Tray`

  The three overlay components now follow the same slot-configuration pattern as `Panel` and `Card`. Each publishes the slot contexts at its root, so the title, description, and action primitives pick up the overlay's theme classes wherever they are dropped:

  - `Dialog.Title` / `Drawer.Title` / `Tray.Title` are thin wrappers over `<Title slot="title">`.
  - New `Dialog.Description` / `Drawer.Description` / `Tray.Description` wrap `<Description slot="description">`.
  - New `Dialog.Header` / `Drawer.Header` / `Tray.Header` are **optional** layout wrappers that group a title and description. A bare `<Title slot="title">` (or `<*.Title>`) without a header is a first-class, accessible authoring form — `aria-labelledby` resolves to it automatically.

  The compound-component API is unchanged. The `<header>` element that previously wrapped the title is gone; the title now carries the header chrome directly, with no change to the rendered visuals.

- b7122c0: feat(DST-1635): add a `bleed` prop to `Drawer.Content` so edge-aware children can span the full Drawer width.

  **What changed:**

  - `<Drawer.Content bleed>` drops the Drawer's horizontal content padding and publishes a `--bleed-px` custom property, mirroring `Panel.Content`'s `bleed`.
  - The horizontal padding shared by the sectioned overlay surfaces (`ui-panel-header` / `ui-panel-content` / `ui-panel-actions`) now comes from a single `--ui-panel-px` token, and a bled `Drawer.Content` re-publishes that exact token as `--bleed-px` so the two can't drift.
  - Edge-aware children stay aligned with the Drawer title while their dividers/backgrounds reach the Drawer edges: `Accordion` reads `--bleed-px` directly, and `Table`'s edge-cell padding now falls back to `--bleed-px` (after the Panel-only `--panel-px`), so it aligns inside a bled Drawer too.

  **Why:**

  Placing an `<Accordion>` (or `Table`) inside `<Drawer.Content>` previously trapped it inside the content padding, so item dividers and hover/selection backgrounds could not reach the Drawer edges. `bleed` gives the same full-width alignment `Panel.Content bleed` already offered.

  **Impact:**

  - Default behavior is unchanged: without `bleed`, `Drawer.Content` keeps the padded `ui-panel-content` and `--bleed-px` stays unset (children resolve their inset to `0px`). The `--ui-panel-px` token resolves to the same `24px` the surfaces used before, so Dialog/Drawer/Tray are visually identical.

- b7122c0: feat(DST-1282): scroll the Tabs row horizontally when it overflows

  When more tabs are rendered than fit the available width, `Tabs.List` now scrolls
  horizontally instead of wrapping onto multiple lines or pushing the page wide. Tabs
  keep their natural width (`shrink-0`) and snap gently into place (`proximity`) as you
  scroll, with the adjacent tab kept peeking past the edge so the scrollability stays
  discoverable. A vertical mouse wheel scrolls the row horizontally (pointer users
  without a trackpad), without hijacking normal page scroll. Horizontal overscroll is
  contained so it does not trigger browser back/forward gestures, and scrolling is
  smooth for users who allow motion. On browsers that support scroll-driven animations
  the overflowing edges fade out (`ui-scroll-mask-x`); elsewhere it falls back to a
  plain scroll container. When all tabs fit, nothing changes visually.

  The sliding selection indicator stays correct while react-aria scrolls an off-screen
  tab into view (the scroll container is a `layoutScroll` motion element). No runtime
  API change.

  **Breaking change (`@marigold/system`):** the `Tabs` theme `Record` gains a new
  required `tabsListScroll` slot. It is deliberately required so a theme cannot ship
  `tabsList` (whose `w-max` triggers the overflow) without the scroll container that
  makes it behave. Custom themes that define a `Tabs` block must add a `tabsListScroll`
  entry to type-check.

- b7122c0: feat(DST-1480): forward arbitrary HTML attributes on `<Panel>`

  `<Panel>` now extends `HTMLAttributes<HTMLElement>` (minus `className`/`style`) and spreads the remaining props onto its root `<section>`, matching the `<Card>` API. Consumers can now pass `id`, `data-*`, event handlers, and other standard attributes directly to a Panel.

  A consumer-supplied `aria-labelledby` is preserved instead of being overwritten with `undefined` when no `<Title>` is present — the slot-owned `titleId` still wins when a `<Title>` renders. This mirrors the fallback adopted by `Card` in DST-1373.

  [DST-1480](https://reservix.atlassian.net/browse/DST-1480)

- b7122c0: feat(DST-1483): remove ActionButton in favor of a slot-aware Button (rename ActionGroup → ButtonGroup)

  The beta-only `<ActionButton>` is removed. `<Button>` is now slot-aware: it adapts
  automatically inside a button container, so you write `<Button>` everywhere instead
  of learning a second button component.

  - `<ActionButton>` is removed. Use `<Button>`; it adapts inside `<ButtonGroup>` and
    `<Panel.Header>`. Opt a button out of the cascade with `slot={null}`.
  - `<ActionGroup>` is renamed to `<ButtonGroup>`, mirroring the existing
    `ToggleButtonGroup → ToggleButtonContext → ToggleButton` trio.
  - A single Marigold-owned `ButtonContext` drives the cascade (replaces
    `ActionButtonContext` + `ActionGroupContext`). RAC's own `ButtonContext`
    (`close`/`increment`/`decrement` slots) is untouched.
  - **Uniform precedence:** a local prop (`variant`, `size`, `disabled`) always wins
    over the container. This drops the former `ActionGroup` `size`-group-wins outlier.
  - `<ButtonGroup>` cascades `variant: 'secondary'` when unset, the same baseline
    as a standalone `<Button>`. Slot-aware parents override it where they want
    lower emphasis: `<Panel.Header>` cascades `variant: 'ghost'` + `size: 'small'`,
    so a labelled header action stays readable. An icon-only action (a bare-icon
    `<Button>`, an `<ActionMenu>` kebab) sets `size="icon"` to render as a square.
  - `<ButtonGroup>` now owns a structural `flex gap-1` layout (orientation-aware), so
    a standalone cluster is spaced correctly — `<ActionGroup>` had no layout of its
    own. A container's positional className (e.g. Panel's `[grid-area:actions]`) still
    rides along and positions the group.
  - Overlays (`Popover`, `Modal`, `Tray`, `Drawer`) reset `ButtonContext` at their
    content root, so a header/group cascade can't leak through the portal into an
    overlay's `slot="close"` or `Dialog.Actions` buttons.
  - `<SelectList.Option>` cascades `variant: 'ghost'` to a nested `<Button>`,
    `<LinkButton>`, or `<ActionMenu>`, so a trailing in-row action reads as
    low-emphasis chrome without an explicit `variant`.

  **Migration**

  - `<ActionButton>` → `<Button>` (its `default` variant maps to `variant="ghost"`).
  - `<ActionGroup>` → `<ButtonGroup>`.
  - `ActionButtonContext` / `ActionGroupContext` → `ButtonContext`.
  - `<ActionMenu>` keeps its public name. Its trigger is now a slot-aware `<Button>`
    that inherits the cascade instead of hardcoding a variant: it renders `secondary`
    on its own (the standalone `<Button>` baseline, matching the pre-unification look)
    and `ghost` inside `<Panel.Header>`, `<SelectList.Option>`, or a `<ButtonGroup>`.
    A `variant` set on the `<ActionMenu>` still wins.

- b7122c0: feat(DST-1492): add `usePageFocus` to move focus to the page `<h1>` on route change

  On client-side navigation focus lingers on the clicked link or falls back to `<body>`, so screen-reader and keyboard users get no signal that the screen changed. `usePageFocus` implements the standard SPA fix: given the current route key (typically the pathname), it makes the page `<h1>` programmatically focusable (`tabIndex={-1}`) and focuses it on each change.

  The first render is skipped so the initial load never steals focus, and it is a no-op on a page with no `<h1>` (an `aria-label`-only `<Page>`). `<Page>` stays router-agnostic: the route signal comes from the app router (`RouterProvider`). Call the hook from a component that persists across navigations (the layout / shell level), since the skip-first-render guard is per mount.

  ```tsx
  import { Page, usePageFocus } from '@marigold/components';

  const PageFocus = ({ pathname }: { pathname: string }) => {
    usePageFocus(pathname);
    return null;
  };

  <Page>
    <PageFocus pathname={location.pathname} />
    <Page.Header>
      <Title>Billing</Title>
    </Page.Header>
    {/* … */}
  </Page>;
  ```

- b7122c0: feat(DST-1509): add `collapseAt` to `Tag.Group`

  `Tag.Group` now accepts a `collapseAt={n}` prop: the first `n` tags render as usual, and the rest collapse behind a "Show N more" / "Show N less" toggle, matching the behavior already available on `Checkbox.Group` and `Radio.Group`.

  Unlike those groups, `Tag.Group`'s tags are a RAC collection (selection, removal, keyboard navigation), so collapsed tags stay mounted inside the `<TagList>` and are hidden via the native `hidden` attribute rather than being pulled out into a separate `<Collapsible>`. This keeps `onRemove`, `removeAll`, and `emptyState` working unchanged, and the collapsed count automatically shrinks as tags are removed. If a hidden tag is part of the initial selection, the group expands automatically.

  `collapseAt` only applies to static children; dynamic collections (`items` + a render function) are unaffected.

  When both `collapseAt` and `removeAll` are used together, "Show N more" bottom-aligns next to the last visible tag, while "Remove all" stays in its own trailing column so it never mixes into the tag wrap.

  [DST-1509](https://reservix.atlassian.net/browse/DST-1509)

- b7122c0: Add relative date presets to `Calendar`, `RangeCalendar`, `DatePicker`, and `DateRangePicker` via a new `presets` prop. On desktop the presets render as a quick-selection list beside the calendar. On small screens the grid renders first with a "Quick selection" row: inline calendars open the preset list in a bottom sheet, while the pickers switch their existing sheet to the list in place. Ships built-in localized presets (`today`, `yesterday`, `tomorrow`, `this-week`, `next-7-days`, `next-30-days`, `last-7-days`, `last-30-days`, `this-month`, `this-quarter`), supports custom presets with value resolvers, and exports `useDatePresets`/`useDateRangePresets` for userland compositions.
- b7122c0: feat(DST-1533): add `Table.Footer` component

  New `<Table.Footer>` renders a semantic `<tfoot>` after `<Table.Body>` for summary rows like totals, counts, or averages, composed from `<Table.Row>` and `<Table.Cell>` just like the body. Supports a `sticky` prop that pins the footer to the bottom of the viewport while scrolling, mirroring sticky table headers. Adds a matching `footer` theme entry to `theme-rui`.

- b7122c0: feat(DST-1568): add `error` and `errorMessage` support to `Switch` and `Checkbox`

  When `error` is set, the field is marked invalid and the `errorMessage` is shown in place of the `description`, wired to the input via `aria-describedby`. When both are unset, rendering is unchanged.

  Internally, `Switch` and `Checkbox` now render their `HelpText` inside the RAC field (`SwitchField`/`CheckboxField`), relying on RAC's native `aria-describedby` and `FieldErrorContext` wiring instead of re-plumbing it by hand. No other public API change.

- b7122c0: feat(DST-1609): two-level sidebar navigation with `Sidebar.Rail` and `Sidebar.RailItem`

  Adds a two-level navigation mode to the sidebar: a persistent rail of icon-first
  top-level destinations next to a panel showing the active section's sub-navigation.
  A `Sidebar.RailItem` wrapping a `Sidebar.Nav` is a section that shows a panel. One with
  only an `href` is a direct link, and one inside `Sidebar.Footer` pins to the bottom of the
  rail. Its `active` prop overrides href matching for pages the URL can't identify.
  Collapsing (toggle or Cmd/Ctrl+B) hides the panel while the rail narrows to an icon
  strip, so top-level navigation always stays available. On small screens the rail
  renders as the same single-column drawer as the plain sidebar: sections drill in
  (opened at the active section) and links close the drawer.

  - `<AppShell>` switches to a full-width top bar automatically when a rail is present
    (pure CSS via `:has()`), so the brand never moves when the panel collapses.
  - `Sidebar.Toggle` gains `variant="rail"` for its top-bar placement between the
    brand and the breadcrumbs.
  - New theme tokens: `--spacing-topbar` (the shell's shared vertical datum for the top bar
    height, sidebar brand row, and rail sticky offset), the rail column widths
    `--spacing-rail` / `--spacing-rail-collapsed` / `--spacing-rail-panel`, and
    `--spacing-touch-target` (44px minimum row height on small screens, shared by the
    drawer's nav rows and the existing Tray-mode ListBox/Menu options).
  - Idle single-column nav labels darken a step (new `--color-secondary-bold` token,
    charcoal-700) so they clearly out-rank the quiet group-label captions.
  - Keyboard: the rail supports arrow-key (and Home/End) movement on top of its flat
    tab order, and the section panel's tab stop re-syncs to the current page when the
    route changes, so Tab re-enters at the active item.
  - The `TopNavigation` bottom edge is now an always-on border. The non-reusable
    `ui-scroll-edge` and `ui-sidebar-seam-header` utilities are removed, so the sticky
    bar and the sidebar header carry a plain border instead.
  - The `AppShell` header row is now sized `auto` (was a fixed `3.5rem`), so a shell
    without a `TopNavigation` no longer reserves an empty header band, so the row
    collapses to the height of its content.
  - The shell's viewport-height claims (`AppShell` grid, sidebar and rail asides) read
    the new `--ui-viewport-height` custom property with a `100dvh` fallback. Set it on a
    wrapper to render the shell inside a bounded container (embedded previews, demos)
    instead of the browser viewport. Nothing changes when it is unset.

- b7122c0: fix(DST-1621): keep `Accordion` `stickyHeader` pinned when the header has actions

  `Accordion.Header` now accepts an `actions` prop for content shown next to the title, such as buttons. Previously actions were added by wrapping `Accordion.Header` in a layout component, which shrank the sticky header's containing block to the header row so `stickyHeader` could no longer pin the header while scrolling. Passing actions through `actions` keeps the sticky wrapper a direct child of the item, so the header stays pinned together with its actions.

- b7122c0: feat(DST-1634): standardize `Input` trailing-action alignment and make `size="icon"` a public `Button` API.

  The `Input` leading icon is clamped to 16px so it no longer overlaps the placeholder. Every trailing action (clear button, chevron, loading spinner, or a custom icon button) now sits in a control-sized centered box flush to the edge, so its icon aligns at the same inset as the leading icon across `Input`, `SearchField`, `ComboBox`, `Autocomplete`, `TagField`, and `DatePicker`. `Button`'s `size="icon"` is now public and documented as the way to build an icon button, composing with any `variant` (for example `variant="ghost" size="icon"`).

  Migration: `variant="icon"` was never a real Button variant. It silently rendered a default button, so any usage from older docs should switch to `size="icon"` (with a variant, for example `variant="ghost" size="icon"`).

- b7122c0: feat(DST-1643): add a `fullscreen` size to `Dialog`

  `<Dialog size="fullscreen">` fills the viewport (minus a small margin) at every breakpoint, giving content-heavy picks room for search, filters, and a long scrollable list while the title and actions stay fixed. The existing `xsmall`/`small`/`medium`/`large` sizes are unchanged.

- b7122c0: feat([DST-901]): styleProps for `width`, `maxWidth`, `height`, `space`, `spaceX`, `spaceY`, `pr`, `pl`, `pt`, `pb` now accept both numeric scale values (`4`) and their string equivalents (`"4"`). The public types are now declarative (`Scale | Fraction | WidthKeyword`, etc.) instead of being derived from the internal class-name maps.

  Components that previously resolved `width`, `maxWidth`, and `height` via class-name lookup (Form, Calendar, legacy Table column header / select-all cell, Slider, Scrollable, Switch, Grid) now resolve them through CSS custom properties (`createWidthVar` / `createHeightVar`) targeting `--width`, `--max-width`, `--height`. Those variables — along with `--container-width` and `--field-width` already used by `FieldBase` — are registered as non-inheriting (`@property … inherits: false`) in the RUI theme so they cannot leak into descendants.

  `createWidthVar` gained support for the previously missing keywords (`svh`, `lvh`, `dvh`, `px`, `container`), and a new `createHeightVar` helper was added. Both share a common factory and a base keyword set, so they remain trivially in sync.

  The runtime class-name maps `width`, `maxWidth`, `height`, `gapSpace`, `paddingSpace`, `paddingSpaceX`, `paddingSpaceY`, `paddingRight`, `paddingLeft`, `paddingTop`, `paddingBottom` are no longer exported from `@marigold/system`. These were internal utilities consumed only by `@marigold/components`. Use the prop types (`WidthProp`, `HeightProp`, …) and the CSS-var helpers (`createWidthVar`, `createHeightVar`, `createSpacingVar`) instead. The corresponding TypeScript prop types are unchanged.

- b7122c0: feat(DST-990): enrich `<Menu>` with selection visuals, keyboard shortcuts, and dividers

  `<Menu>` gains richer building blocks for advanced menus:

  - **Selected-item visuals.** In `selectionMode="single"` or `"multiple"`, items show a leading checkmark and a highlighted row, aligned like `<ListBox>`. Command menus (no `selectionMode`) render exactly as before.
  - **Keyboard-shortcut hints** via a new shared `<Keyboard>` primitive (a sibling to `<TextValue>` and `<Description>`). It renders a `<kbd>` key-cap on its own and adapts to its container, so inside a `Menu.Item` it becomes a muted, right-aligned hint wired to react-aria's `aria-describedby`.
  - **Dividers.** Drop the shared `<Divider>` between `<Menu.Item>`s to separate groups with a `role="separator"` line.

  **Breaking (`@marigold/system`):** the `Menu` record in the `Theme` type now requires a `keyboard` key. Custom themes implementing `Menu` must add it to keep compiling. All `@marigold/components` additions are backward compatible.

- b7122c0: refa([DST-1298]): Refactor Divider component: API, styling, and docs

  We fixed the vertical orientation of the divider, which previously didn't work.
  Added new Divider stories and updated the Divider docs.

- b7122c0: feat(DST-1641): add `ErrorState`, the error sibling of `EmptyState`: same anatomy (`title`, `description`, `action`, `headingLevel`), plus typed DOM passthrough (`role`, `tabIndex`, `ref`) for error-boundary fallbacks.
- b7122c0: feat([DST-761]): export `useLandmark` from `@marigold/components`.

  Marigold now re-exports React Aria's `useLandmark` hook (and its `AriaLandmarkRole` / `AriaLandmarkProps` types) so consumers can register custom regions as ARIA landmarks without adding `@react-aria/landmark` as a direct dependency.

  ```tsx
  import { useRef } from 'react';
  import { useLandmark } from '@marigold/components';

  const ref = useRef<HTMLElement>(null);
  const { landmarkProps } = useLandmark(
    { role: 'search', 'aria-label': 'Site search' },
    ref
  );
  ```

  A new accessibility guide on landmarks and a dedicated `useLandmark` reference page have been added to the documentation.

- b7122c0: feat(DST-1587): share wheel-to-horizontal-scroll between `Tabs` and `SegmentedControl`

  The wheel handler that lets pointer users without a trackpad reach overflowing `Tabs` is now a shared `useWheelScrollX` hook, and `SegmentedControl` adopts it too. Wheeling vertically over an overflowing `SegmentedControl` track now scrolls it horizontally, matching `Tabs`. No public API change on either component.

- b7122c0: fix([DST-1363]): make `<TagGroup>` `errorMessage` render and bridge it to form validation

  `<TagGroup>` accepted `errorMessage` via `<FieldBase>` but never rendered it because RAC's `TagGroup` does not populate `FieldErrorContext`. The internal `<HelpText>` short-circuits on a missing context, so the error path was a silent no-op and `<Form>`-level validation never reached the user.

  Bridges `<TagGroup>` to validation the same way `<SelectList>` does: `useFormValidationState` + `useFormValidation` on a hidden `<select>` (replacing the previous `<input type="checkbox">` shim), with `<FormContext>` inheritance for `validationBehavior`. The shared hidden control lives at `HiddenSelection/` and is now consumed by both `<SelectList>` and `<TagGroup>` so future fixes only happen once.

  New props on `<TagGroup>`: `error`, `required`, `disabled`, `validate`, `validationBehavior`, `form`. Public API normalised to Marigold's convention — `isInvalid` / `isRequired` / `isDisabled` are removed and `onSelectionChange` is renamed to `onChange`. `selectionMode` now defaults to `'multiple'`. `disabled` now propagates to each `<Tag>` via context so interaction is blocked alongside the form-disabled state.

  [DST-1363](https://reservix.atlassian.net/browse/DST-1363)

- b7122c0: feat(DST-1257): add universal `none` spacing token

  - Introduce `NoSpacingToken = 'none'` shared across all spacing token families
  - Add `'none'` to `SpacingTokens`, `PaddingSpacingTokens`, and `InsetSpacingTokens`
  - Add `--spacing-none: --spacing(0)` CSS custom property to the theme

  `'none'` now works wherever a spacing token is accepted: `Stack`/`Inline` gap (`space="none"`), `Inset` axis padding (`spaceX="none"` / `spaceY="none"`), and `Inset` recipes (`space="none"`) — useful for wrappers that should render without adding any spacing (e.g. an edge-to-edge `Table` inside a containing component).

- b7122c0: feat(DST-1646): add `OverflowRegion`, a single-row layout primitive that hides trailing items instead of wrapping when horizontal space runs out, and restores them as space returns. Hidden items stay mounted (state preserved) but are removed from paint, tab order, and the accessibility tree. Like the other layout primitives it has no theme layer: space its items with the `space` prop (inherited from a parent `Inline`/`Stack` when unset, like `Inline`), label it with the forwarded region props (`role`, `aria-label`, ...), and pair it with the `indicator` render prop or the `onOverflowChange` callback so hidden items stay reachable through another surface, e.g. quick filters demoting into a filter panel.
- b7122c0: fix(DST-1573): default `<Page>` and `<Page.Content>` spacing to `regular`

  The `space` prop on `<Page>` and `<Page.Content>` — which controls the vertical rhythm between a page's children (the `<Page.Header>` and the `<Panel>`s/sections below it) — now defaults to `regular` (`spacing(6)`, 24px) instead of `group` (`spacing(12)`, 48px). The previous default produced too much whitespace between sections. Consumers can opt back into the larger gap with `space="group"`.

- b7122c0: feat(DST-1326): introduce `Panel.CollapsibleHeader`, `Panel.CollapsibleTitle`, and `Panel.CollapsibleDescription`. The collapsible mirrors `Panel.Header` — a header wrapper with a title plus an optional description — and the whole visual surface is a single click target: title and description render as spans inside the trigger `<button>`, with the accessible name wired via `aria-labelledby` and the description via `aria-describedby`. The chevron icon uses a reusable `MorphCaret` that animates via SVG path morphing (honours `prefers-reduced-motion`).
- bb23186: feat(DST-1700): `--bleed-px` is the documented way to align content with a container's padding, and the overlay surface anatomy no longer borrows Panel's name.

  **What changed:**

  - The `ui-panel-header` / `ui-panel-content` / `ui-panel-actions` utilities and their `--ui-panel-px` token are now `ui-surface-header` / `ui-surface-content` / `ui-surface-actions` and `--ui-surface-px`. They style the shared anatomy of sectioned overlay surfaces (`Dialog`, `Drawer`, `Tray`, `Sidebar`) — never the `Panel` component, which has its own per-instance `--panel-px`. They are now named after `ui-surface`, the role those containers already wear.
  - `Table` derives its edge cell padding from `--bleed-px` alone: `var(--bleed-px, var(--cell-x-padding))`. It previously read `var(--panel-px, var(--bleed-px, var(--cell-x-padding)))`.
  - A bled `Card.Content` and `Card.Footer` now publish `--bleed-px` (set to the Card's `--card-px`), which they never did.
  - Every non-bled content area (`Panel.Content`, `Panel.CollapsibleContent`, `Card.Content`, `Card.Footer`, `Drawer.Content`) clears `--bleed-px` with `initial`. Custom properties inherit through the whole subtree, so without the reset a container nested inside a bled one would read the outer container's padding and inset its edge-aware children twice.
  - `--panel-px` / `--panel-py` / `--panel-gap`, their `--card-*` and `--page-*` counterparts, and `--bleed-px` are documented as read-only public API under [Reading container spacing](https://www.marigold-ui.io/foundations/spacing#reading-container-spacing).

  **Why:**

  `--panel-px` is set on the `Panel` root, so it inherits into the whole subtree whether content is bled or not. Reading it first meant the chain always resolved at step one inside a Panel and the remaining branches were unreachable: a `Table` in a **non-bled** `Panel.Content` was inset by the Panel's padding on top of the content area's own padding, putting its edge cells 12px from the border while the Panel title sat at 12px — offset twice. Every bleedable container already publishes `--bleed-px`, and because that is declared on the bled element rather than on a container root — and cleared again on every non-bled one — it is only in effect where edge alignment actually applies.

  **Impact:**

  - A `Table` in a **bled** `Panel.Content`, `Panel.CollapsibleContent` or `Drawer.Content` is unchanged.
  - A `Table` in a **non-bled** `Panel.Content` now uses the ordinary cell padding for its first and last cell instead of the Panel's horizontal padding. Docs steer tables to `bleed`, so most tables are unaffected.
  - `Table` and `Accordion` inside a **bled** `Card.Content` or `Card.Footer` now align with the container title, where previously they got no edge alignment at all.
  - A `Table` or `Accordion` in a **non-bled** container nested inside a **bled** one no longer picks up the outer container's padding.
  - `Dialog`, `Drawer`, `Tray` and `Sidebar` are visually unchanged. If you override `--ui-panel-px` or apply the `ui-panel-*` utilities directly, rename them; the token was undocumented, so nothing else in the public API moves. It also only ever existed in `18.0.0-rc.*`, never in a stable release, so only prerelease consumers are affected.

- b7122c0: feat([DST-753]): `SectionMessage` exposes an `announce` prop and uses react-aria's `LiveAnnouncer` to notify assistive technology.

  **What changed (DST-753):**

  - `<SectionMessage>` accepts a new `announce?: boolean` prop. When set, the message text is sent to a shared, always-mounted live region maintained by `@react-aria/live-announcer`. Priority is `polite` for `info` / `success` / `warning` and `assertive` for `error`.
  - `announce` defaults to `true` for `variant="error"` and `false` for all other variants, preserving today's behavior for the common error case while letting consumers opt in for confirmations and informational updates.
  - The wrapper element no longer carries `role="alert"` for the error variant. Announcements are now delegated to the singleton live announcer instead.
  - Re-announcing the same message uses the React `key` pattern: pass a changing `key` to force a remount.

  **Why:**

  The previous implementation only announced the `error` variant, and it did so by adding `role="alert"` to a conditionally rendered element. Per the WAI-ARIA spec and MDN guidance, `role="alert"` should be on an element that already exists in the DOM before its content is injected, and it should not contain interactive elements. Marigold's `SectionMessage` violated both constraints (the alert was mounted together with its content, and it can contain close buttons and action links), making announcements unreliable on some screen reader / browser combinations.

  The new implementation uses `@react-aria/live-announcer`, which maintains persistent polite and assertive live regions at the document root. This is the same mechanism used across React Spectrum and avoids the conditional-rendering and interactive-content pitfalls of inline `role="alert"`. It also unifies the API: opt in to announcement for any variant with a single prop.

  **Additional cleanup bundled with this release (beyond DST-753):**

  - **Close button now matches the rest of the system.** The previous theme defined a `close` slot for `SectionMessage` with bespoke overrides (`size-8`, `[&_svg]:size-6`, `text-foreground`, negative margins) that produced a visibly larger close button than every other close button in the design system. The component now renders the shared `<CloseButton>` with no overrides, so it gets the same 16px icon, focus ring, hover-opacity, and rounded-full styling as Dialog, Drawer, etc. The `close` slot has been removed from the `SectionMessage` theme type.
  - **Component cleanup.** Dropped a stale `useButton(props, buttonRef)` call that was applying div-level props to a button, the unused `buttonRef`, and the `{...buttonProps}` spread on `<CloseButton>`. The `Button` inside `CloseButton` already provides all keyboard/press semantics.
  - **Theme variant order normalized.** `info` (the default) is now listed first across the `container`, `content`, and `icon` slots in `theme-rui`, matching the variant table in the docs and the existing `defaultVariants` setting.

  **Docs:**

  - New anatomy SVG matching the Card / Sidebar / SelectList style; title and close button marked as optional, with content rules (no period in title, don't repeat title in body).
  - Two realistic announcement demos: a bulk-archive form (polite, with RAC `validate` and the `key` re-announce pattern) and a server-availability save error (assertive).
  - Added focus-management guidance for dynamic appearance and post-dismiss.
  - Added form-summary placement rule pairing `<SectionMessage>` with field-level validation.
  - Added action constraints (one primary action, verb+noun labels, descriptive link text).
  - Added two-line body rule with a link-out overflow pattern for longer content.
  - Folded the previous Position subsection into Usage; removed redundant Do/Don't tiles; renamed subsections to Dismissal / Actions / Announcements.
  - Drive-by: typo fix in the `feedback-messages` pattern doc.

  **Migration:**

  - Code relying on `getByRole('alert')` or `[role="alert"]` selectors to find rendered `SectionMessage` error nodes needs to be updated. The message text itself is still rendered as before; only the wrapper role is gone.
  - Consumers who previously wrapped a dynamic `<SectionMessage>` in their own `<div role="status">` or `<div aria-live="polite">` can replace that wrapper with `<SectionMessage announce>`.
  - Custom themes that defined a `SectionMessage.close` slot will now see a type error. Remove the slot. Close button styling now flows entirely from the `CloseButton` theme.
  - The SectionMessage's close button is visually smaller after this release (matches every other close button in Marigold). If you previously relied on the larger size, that was an inconsistency, not a feature.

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

- b7122c0: feat(DST-1513): `<Select>`'s `renderValue` now receives a second `details` argument with the selection `count`, and works when options are provided as static `<Select.Option>` children (previously it was silently skipped unless the options came from the `items` prop).

  This makes it easy to summarise a multi-select trigger instead of listing every value, e.g. ``renderValue={(items, { count }) => `${count} selected`}``. The default trigger rendering is unchanged: without `renderValue`, a multi-select still lists the selected values.

- b7122c0: feat(DST-1404): add `renderValue` prop to `<Select>` for custom trigger rendering. When provided, the callback receives the selected items and replaces the default trigger render. Useful when the trigger should look different from the option (e.g. avatar plus name in the trigger, avatar plus name plus role in the dropdown). The placeholder still renders when nothing is selected.
- b7122c0: feat(DST-1322): add `current` prop to `Sidebar.Nav` for automatic active item detection

  `Sidebar.Nav` now accepts a `current` prop that resolves the active leaf automatically — pass the current pathname (string) for smart segment-aware matching, or a predicate `(href, key) => boolean` for full control. Removes the per-item `active={pathname === '/...'}` boilerplate. The per-item `active` prop on `Sidebar.Item` still works as a local override.

- b7122c0: feat(DST-1370): migrate `ContextualHelp`, `SectionMessage`, and `EmptyState` to the slot-configuration pattern

  - `SectionMessage.Title` now renders a semantic heading (`<h3>` by default) instead of a `<div>`, fixing an a11y gap. The level is configurable via the new `headingLevel` prop on `<SectionMessage>`. When a title is present, the container becomes a `role="group"` labelled by the title via `aria-labelledby`.
  - New `<SectionMessage.Description>` sub-component for a short summary between title and content.
  - `ContextualHelp.Title` now uses `slot="title"`, so the popover dialog gets a proper `aria-labelledby`. The title tag changes from `<h3>` to `<h2>` (same as `Dialog.Title`); visual appearance is unchanged.
  - New `<ContextualHelp.Description>` sub-component.
  - The `Theme` type now requires a `description` key on the `SectionMessage` and `ContextualHelp` style records; themes defining styles for these components must add it.
  - `EmptyState`'s `title` now renders as a semantic heading (`<h3>` by default, configurable via the new `headingLevel` prop), and its `description` renders through the `<Description>` primitive (same DOM as before, now sitting 4px below the title to match the description rhythm of the other components). The flat-props API is unchanged.

  - All three roots now also publish a `ButtonContext`, completing the slot-configuration set. It scopes action buttons (e.g. those placed in `SectionMessage.Content`, the `EmptyState` `action`, or `ContextualHelp` content) to a clean baseline so they never inherit a surrounding container's button cascade (such as a `Panel.Header`'s ghost/small look). No variant or positioning is imposed, so existing usage renders unchanged.

- b7122c0: feat(DST-1098): persistent idle sort indicator on sortable columns

  `Table.Column` with `allowsSorting` now shows a Lucide `arrow-down-up` icon when the column is sortable but not currently the active sort column. The active ascending/descending icons (`SortAscending` / `SortDescending`) are unchanged.

### Patch Changes

- b7122c0: feat(DST-1461): `Accordion` aligns like `Table` inside a bled `Panel`.

  **What changed:**

  - A bled `Panel.Content` / `Panel.CollapsibleContent` now publishes a `--bleed-px` custom property (set to the Panel's `--panel-px`). Non-bled content is unchanged and does not set it.
  - The `default` Accordion `header` and `content` inset themselves by `--bleed-px` (via `--accordion-x-padding`, which falls back to `0px`). So inside a **bled** Panel the item dividers span edge-to-edge while the header/content align with the Panel title.
  - In a bled Panel the full-width header (and its focus ring) is inset off the Panel border by one spacing step, matching `Panel.Collapsible`.

  **Why:**

  Dropping an `<Accordion>` into `<Panel.Content bleed>` now gives full-width item dividers _and_ header/content aligned with the Panel title — the same behavior `Table` already had, with no new Accordion prop or variant.

  **Impact:**

  - Standalone Accordions are unchanged (`--bleed-px` is only set by a bled Panel container, so the inset resolves to `0px`).
  - Accordions inside a **non-bled** `Panel.Content` are also unchanged — the inset stays `0px`, so header/content keep aligning with the dividers as before (no double indent).
  - Only Accordions inside a **bled** Panel gain the inset. The `card` variant is unaffected; it keeps its own `px-4`.

- 85e9a45: Fix `Autocomplete`'s public `onSubmit` type, which declared `(value, key)` while the implementation, JSDoc, and both docs demos all used `(key, value)`. The type now matches the actual `(key, value)` signature — no runtime behavior changes.
- b7122c0: style(DST-1586): scale breadcrumb separators with the size variant and emphasize the current page

  The chevron separator now scales with the breadcrumb size (`small`/`default`/
  `large`) instead of rendering at a fixed 16px, so it stays a quiet mark between
  crumbs; gaps tighten on `small` accordingly. The current page reads a tier above
  the trail — medium weight in the `foreground` ink — matching how the sidebar
  marks the active item.

  The `<Breadcrumbs>` chevrons drop their hardcoded `size={16}` prop: the theme's
  `Breadcrumbs` `item` slot now owns the separator size (`[&_svg]:size-*`, which
  wins over the SVG's width/height), so the number in the component was dead and
  misleading. Themes that don't set a separator size fall back to the icon's
  default size.

- b7122c0: fix(DST-1659): draw the `Checkbox` box from theme tokens instead of raw Tailwind literals

  The checkbox icon painted itself with `bg-white` and `border-black`. Both now come from the token layer: `bg-surface` for the fill and `border-control-border` for the affordance edge, matching how every other control draws its boundary.

  `@marigold/theme-rui` already overrides both slots in `Checkbox.styles.ts`, so the rendered markup and the visual result are unchanged there. The literals only leaked in custom themes, where a consumer could not recolor the box edge or fill without fighting a hardcoded value. This was the last raw color in the component layer.

- b7122c0: feat([DST-1395]): **SelectList** horizontal layouts now automatically flip to a vertical stack when the wrapping container is narrower than `40rem` (~640px).
- b7122c0: feat(DST-1286): Panel renders a `data-panel` attribute on its root

  The root `<section>` rendered by `<Panel>` now carries a valueless `data-panel` attribute. External stylesheets and host pages can use it as a stable selector (e.g. `:not(:has([data-panel]))`) to detect whether a Panel is present without depending on Tailwind utility classes.

- b7122c0: fix([DST-1295]): replace `gap` between `CheckboxGroup` and `RadioGroup` items with per-item padding so the full space between items is clickable. Vertical items now meet the 24px target-size minimum; horizontal spacing keeps visual parity. Standalone `Checkbox` is unaffected.

  Also align the label and icon: switched the inner row layout from `items-center` to `items-start` so the icon stays on the first line when the label wraps. `Radio` labels now use `leading-4` to match `Checkbox`, and `Radio`'s icon-to-label gap moves from an inline `gap-[1ch]` to the theme-driven `gap-x-2` for parity with `Checkbox`.

- b7122c0: feat([DST-1339]): **FileField** gains a `size="small"` compact layout renders as a single-row input-height control (upload button + file list) instead of the full drop-zone, suited for space-constrained forms.
- b7122c0: refactor(DST-1367): Panel adopts the slot-configuration pattern

  `Panel.Header` is now a single `<Provider>` that configures `HeadingContext`, `TextContext`, `ActionButtonContext`, and `ActionGroupContext` for everything nested inside it. Consumers drop slot-aware primitives directly into the header — `<Title>`, `<Description>`, and any of `<ActionButton>`, `<ActionGroup>`, `<ActionMenu>`, `<LinkButton>` — and the Panel injects level, ids, ref wiring, grid-area positioning, and the action cascade via context.

  The compound sub-components that paired with `Panel.Header` are removed because slot-aware role primitives subsume their responsibilities:

  - `<Panel.Title>` → use `<Title>`.
  - `<Panel.Description>` → use `<Description>`.
  - `<Panel.HeaderActions>` → drop the wrapper; the action primitives themselves (`<ActionButton>`, `<ActionGroup>`, `<ActionMenu>`, `<LinkButton>`) land in the actions grid cell via the context className that `Panel.Header` publishes.

  Multiple actions belong inside an `<ActionGroup>` — the cluster claims one cell and renders as a toolbar. A raw `<Button>` inside `Panel.Header` is intentionally _not_ slot-aware: it stays as a footgun so the action primitives are the obvious choice for header chrome.

  `Panel.CollapsibleHeader` adopts the same shape: `<Panel.CollapsibleTitle>` / `<Panel.CollapsibleDescription>` are removed in favour of plain `<Title>` and `<Description>` inside the header. `Panel.CollapsibleHeader` publishes slot-keyed `HeadingContext` and `TextContext` inside its disclosure trigger so the primitives render as spans (matching the heading-inside-button constraint), while the structural `<hN>` semantics come from `Panel.CollapsibleHeader` itself.

  `<Description>` now honours `elementType` from its surrounding `TextContext` slot config. `Panel.Header` delivers `elementType: 'p'` so the description renders as a paragraph; `Panel.CollapsibleHeader` delivers `elementType: 'span'` so it nests cleanly inside the disclosure trigger button. Elsewhere, `<Description>` continues to render as RAC's default `<span>`.

  `<Headline>` now defaults to opting out of any surrounding `HeadingContext` slot config (`slot` defaults to the no-slot opt-out instead of `undefined`). This avoids "A slot prop is required" runtime crashes when a bare `<Headline>` is rendered inside a container that publishes a slot-keyed `HeadingContext` — such as a `<Panel>` that publishes its `title` slot at the root. An explicit `slot` prop on `<Headline>` still overrides the default.

- b7122c0: refactor(DST-1374): use `<TextValue>` and `<Description>` for selection-container items

  Consumer-facing JSX in component stories and documentation demos for `<Select>`, `<SelectList>`, `<ListBox>`, `<Menu>`, `<ComboBox>`, and `<Autocomplete>` now composes item content with the `<TextValue>` and `<Description>` primitives instead of hand-written `<Text slot="label">` / `<Text slot="description">`. The primitives are drop-in replacements that render the same RAC `<Text>` with the same default slot values, so rendering, `aria-describedby` wiring, and accessibility are identical.

  `<Menu.Item>` gains first-class `label` and `description` theme slots, mirroring `<SelectList.Option>`. `MenuItem` merges the Marigold theme classNames into RAC's `TextContext` so nested `<TextValue>` / `<Description>` pick up Menu styling without losing RAC's slot wiring. Menu items adopt a two-column grid layout (icon column + content column) so descriptions render below labels; existing plain-text and icon+text menu items are unaffected.

  The `Menu` theme type in `@marigold/system` is extended with required `label` and `description` slot keys. Consumers maintaining a custom theme that overrides `Menu` will need to add these two slots to satisfy the type. `@marigold/theme-rui` is updated accordingly in this release.

  No public API change on `Select.Option`, `SelectList.Option`, `ListBox.Item`, `Menu.Item`, `ComboBox.Option`, or `Autocomplete.Option`.

- b7122c0: fix([DST-1410]): restore RangeCalendar build by using `createWidthVar` for the width prop. The component still imported the `width` runtime map from `@marigold/system`, which DST-901 removed when it migrated dimension props to CSS variables. This broke `main` for everyone — typecheck, unit tests, and Storybook tests all failed on every open PR. Apply the same migration pattern Calendar already uses: `w-(--width)` className plus `style={createWidthVar('width', width)}`.

  [DST-1410](https://reservix.atlassian.net/browse/DST-1410)

- 2b9df4c: docs(DST-1427): promote `EmptyState` from beta to stable

  `EmptyState` has been in beta since January. v18 is where its surface settled, with the title becoming a semantic heading behind a configurable `headingLevel` and the description moving onto the shared `Description` primitive, so the badge comes off now that the API being frozen is the one 18.0.0 ships. `title`, `description`, `action` and `headingLevel` are covered by the usual semver guarantees from here on. `variant` and `size` stay open ended, as they do on every themed component: `theme-rui` defines no values for either today, and anything it adds later widens the accepted set rather than narrowing it. No code changes.

- b7122c0: feat(DST-1439): give `SectionMessage` a neutral surface with a muted variant border

  `SectionMessage` no longer fills its background with a per-variant tint (`bg-info`, `bg-success`, `bg-warning`, `bg-destructive`). It now sits on a neutral `ui-surface` with neutral title and body text. The severity is carried by a muted per-variant colored border (the accent mixed halfway into the neutral border) plus the colored icon.

  This is a visible design change for every variant. Because the surface stays neutral, standard `<Button>` and `<Link>` actions placed inside read correctly instead of floating on a colored fill. On the old tint the default `<Button>` (variant `secondary`, which has its own `ui-surface` fill) rendered as a foreign chip on the colored container for every variant except error. The muted border sits at the container edge, away from the content, so it signals the variant without touching the actions. The border color is set through `ui-surface`'s `--ui-border-color` hook, which is registered as a non-inheriting custom property, so it stays scoped to the container and does not leak into nested action borders.

  Variants stay distinguishable without relying on color alone through the colored border, the distinct icon shape and color, and the title. The bordered, in-flow treatment keeps an inline message visually distinct from the floating, shadowed `<Toast>`. No API changes.

- b7122c0: fix(DST-1467): make `MorphCaret` SSR-safe

  The shared `reducedMotion` constant in `utils/reducedMotion.ts` sampled `window.matchMedia` at module evaluation, so the server bundle always resolved to `false` while a client with `prefers-reduced-motion: reduce` resolved to `true` — producing a React 19 hydration mismatch (silently absorbed in production, logged as an error in dev). `MorphCaret` now reads the preference via `useReducedMotion()` from `motion/react`, matching `SidebarToggleIcon` and `TrayModal`. The obsolete `utils/reducedMotion.ts` has been removed.

- b7122c0: fix(DST-1480): only set `aria-labelledby` on Panel when a Title is present

  `<Panel>` previously rendered `aria-labelledby={titleId}` whenever no `aria-label` was given, even if no `<Title>` was present. That left the `<section>` landmark pointing at an id no element carried, producing a broken/empty accessible name.

  The guard now also checks `hasTitle`, so `aria-labelledby` is only applied when a `<Title>` actually renders. This mirrors the stricter guard adopted by `Card` in DST-1373.

  [DST-1480](https://reservix.atlassian.net/browse/DST-1480)

- b7122c0: fix(DST-1501): `<Panel p={number}>` now applies padding

  A numeric `p` (e.g. `p={4}`) silently produced no padding: the value was suffixed with `-x`/`-y` and resolved to a non-existent `var(--spacing-4-x)`. A scale value is now applied directly (`calc(var(--spacing) * 4)`) on both axes, matching `px`/`py` and `<Page>`. Named inset tokens are unchanged.

- b7122c0: Extract `resolveInsetAxes` helper to centralise inset-padding axis resolution.

  The `p` → `px`/`py` resolution logic (branching on whether the value is a numeric scale or a named token) was copy-pasted across `Page`, `Panel`, and `Card`. This duplication caused the `<Card p={number}>` silent bug (resolving to a non-existent `var(--spacing-4-x)`), the same class of bug that had already been fixed independently in `Panel` (DST-1501) and `Page` (DST-1360).

  - Adds `resolveInsetAxes({ p, px, py, defaultInset })` to `@marigold/system` alongside `createSpacingVar`.
  - Adopts the helper in `Card`, `Panel`, and `Page`, fixing the live `<Card p={number}>` bug as part of the refactor.
  - Fixes the same numeric-`p` bug in `SelectList` (inline, since its conditional-axis pattern differs).

- b7122c0: chore(DST-1503): Migrate `Checkbox`, `Switch`, and `Radio` off the deprecated react-aria-components single-element exports (`Checkbox`/`Switch`/`Radio`) to the `*Field` + `*Button` composition introduced in `react-aria-components@1.18.0`. This removes the `ts(6385)` deprecation warnings with no change to the public API, behavior, or visual output.
- b7122c0: chore(DST-1517): HelpText renders the shared Description component

  `HelpText` now renders the description through the shared `Description` component
  instead of react-aria's raw `<Text slot="description">`. `Description` is just
  `<Text slot="description">`, so the rendered output and `aria-describedby` wiring
  are unchanged. The win is a single `Description` building block shared by both the
  slot-configuration containers and the form fields, so the two cannot drift apart.
  No names, output, or behaviour change.

- b7122c0: refactor(DST-1534): build the `Calendar` year dropdown on react-aria's `CalendarYearPicker`

  The year dropdown now consumes react-aria's `CalendarYearPicker` render-prop (mirroring how the month dropdown already uses `CalendarMonthPicker`), replacing the hand-rolled year list and its localized `aria-label` workaround. This was unblocked by react-aria's June 2026 fix that makes `maxValue` inclusive, so the boundary year is reachable. Unbounded calendars keep the ±20-year window and bounded ranges stay fully reachable at both ends. When only one bound is set, the open side now widens to keep that bound reachable instead of staying at a fixed ±20 years.

- b7122c0: refactor(DST-1546): replace the bespoke TagGroup "Remove all" wrapper with a plain `<Button>` via a `ButtonContext` cascade

  `TagGroup` now provides a `link`/`small` `ButtonContext` around its internal
  `RemoveAll` render, so the "Remove all" action is a bare Marigold `<Button>`
  instead of the raw react-aria `Button` with hand-rolled link styling. This
  mirrors the cascade pattern already used by `ActionBar` and `Panel.Header`.

  The change is internal-only. `TagGroupRemoveAll` is not part of the public API
  (`TagGroup` renders it itself), the authoring API (`removeAll` / `onRemove`) is
  unchanged, and there is no behavioral or accessibility change.

  The redundant `removeAll` theme style is removed from `Tag.styles.ts` (the
  `link` variant at `size="small"` reproduces it), and the now-unused `removeAll`
  key is dropped from the `Tag` theme type.

- b7122c0: chore(DST-1547): move z-index classes out of theme style files into component implementations

  Per the z-index management rule (`CLAUDE.md`), `z-*` utilities belong in component implementations, never in theme `*.styles.ts` files. The local focus/drop/sticky stacking classes for `Calendar`/`RangeCalendar`, `LegacyTable`, `ListBox`, `Table`, `ToggleButton` and `SegmentedControl` have been moved from their `theme-rui` styles into the matching component `className` (via `cn()`), preserving the exact modifiers and important flag. No visual or stacking change.

- b7122c0: fix(DST-1553): drop the dead `'small' | 'medium' | 'large'` literals from `Tabs` `size`

  The `size` and `variant` props on `Tabs` resolved to nothing after the RUI theme
  size variants were removed (2025-03-04). `size` now accepts a plain `string`
  (matching `Label` and `HelpText`) instead of advertising specific values that no
  theme backs. The props stay in place as theme hooks, so a consumer theme can
  define its own `size`/`variant` variants without the misleading built-in union.

- b7122c0: fix(DST-1565): stop the DatePicker and DateRangePicker popover from stretching to the trigger width

  The shared `Popover` forces its width to at least the trigger's via `min-w-(--trigger-width)`. That is right for field dropdowns (Select, ComboBox) whose list should line up with the field, but wrong for a calendar, whose width is its own. A new `matchTriggerWidth` prop (default `true`, so every existing popover is unchanged) lets DatePicker and DateRangePicker opt out, so the calendar sizes to its content instead of the full field width.

- b7122c0: refactor(DST-1585): drive SegmentedControl's reduced-motion scroll from CSS

  SegmentedControl now gates its selection-reveal scroll animation with the same
  CSS approach as Tabs: the scroll container carries `motion-safe:scroll-smooth`
  and the component's `scrollTo` uses `behavior: 'auto'`, which follows that CSS —
  animating when motion is allowed and jumping instantly under reduced motion.
  This replaces the previous JS `window.matchMedia('(prefers-reduced-motion)')`
  check. Behavior is unchanged; the initial mount reveal stays instant. No API
  change.

- b7122c0: style(DST-1602): drop the removed elevation shadow from SelectionIndicator

  `SelectList`'s `SelectionIndicator` no longer applies `shadow-elevation-border`,
  which is removed from `theme-rui` in the accompanying change. The indicator keeps
  its `border` and surface fill.

- 68122ff: refactor(DST-1627): extract a shared `CalendarBody` for the `Calendar`/`RangeCalendar` grid layout

  The multi-month and single-month layout markup was duplicated verbatim in `Calendar` and `RangeCalendar`, so every layout tweak had to be made twice and the copies could silently drift. Both components now render that markup through one internal `<CalendarBody>`, which reads the theme classes, visible months, min/max value, disabled state and a new `isRange` flag off the existing `CalendarContext`, keeping the touch pointerup guard (DSTSUP-257) range-only. Pure refactor: the rendered DOM, the styling and the behavior are unchanged.

- b7122c0: fix(DST-1629): apply a `SelectList` item's `action` slot styling to a trailing Marigold `Button`, `LinkButton`, or `ActionMenu` so the action spans both rows and stays centered. The action slot className was only provided on RAC's `ButtonContext`, which Marigold's `Button` ignores, so the action auto-placed into the title row and stretched it, pushing the description down. The className now flows through the Marigold `ButtonContext` that these components read.
- b7122c0: fix(DST-1630): match the Panel collapsible header caret to the Accordion chevron. It rendered at the default 24px in the foreground color, while Accordion uses a 16px `text-secondary` caret, so the two collapsible patterns looked inconsistent. The Panel caret now renders at 16px and its color is driven by a new themeable `collapsibleIcon` slot (defaulting to `text-secondary` in the RUI theme).
- b7122c0: fix(DST-1632): center the section `Loader` together with its label and give the `Table` drag handle edge spacing.

  The section `Loader` sized its container to a fixed square, so a labelled loader overflowed the box and the section wrapper centered the box instead of the spinner-and-label group. The spinner now carries the fixed size and the container is content-sized, so the whole group centers as one. The `Table` drag cell had no padding, leaving the grip flush against the row edge. It now uses the shared cell edge padding and its column matches the checkbox column width, so the grip lines up with its header and the first cell.

- b7122c0: fix(DST-1645): align preset quick-selection rows with the tray nav row on small screens. The preset listbox rows reuse the shared `ListBox` `p-1` focus-ring gutter, which insets them narrower than the full-width nav row. On small screens the list now negates that gutter (`-mx-1`) so rows span the tray edge-to-edge and line up with the nav row, while the gutter still keeps each row's focus outline from being clipped by the list's overflow.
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

- b7122c0: fix(DSTSUP-256): show `cursor-not-allowed` on disabled TagField

  The hidden trigger button inside TagField had `cursor-pointer` hardcoded, so hovering a
  disabled TagField showed the text/caret cursor instead of `not-allowed` — inconsistent with
  Select and ComboBox. Added `disabled:cursor-not-allowed` to the trigger button so the cursor
  now matches the rest of the form components.

- b7122c0: fix(DST-1354): restore collapsing `Table.EditableCell` edit trigger

  The overlay/ring affordance introduced in #5250 (DST-1275) did not read as editable in user testing: sighted users did not associate the hover ring with inline editing, and there was no discoverable trigger for keyboard or touch. This change reverts that approach and restores the explicit pencil edit button.

  The trigger collapses to zero layout space at rest (`w-0 overflow-hidden`) and expands on row hover or keyboard focus, so static layout remains clean while the affordance is discoverable the moment the user interacts with the row. When expanded, the wrapper switches to `overflow-visible` so the button's focus outline is not clipped. The cell itself stays clickable as a touch target. Enabled editable cells always truncate their content to stay aligned with column headers and match the single-line editing controls; disabled cells behave like a regular `Table.Cell`.

- b7122c0: fix(FieldBase): forward `isInvalid`, `isRequired`, and `isDisabled` to RAC components passed via `as`

  When `FieldBase` renders through a React Aria Components element (e.g. `as={RACComponent}`), validation props are now forwarded so the underlying RAC element receives them. Plain DOM elements continue to skip these props to avoid unknown attribute warnings.

- b7122c0: fix(Radio): apply width via CSS variable instead of raw class name

  `Radio` built its `width` class name from the raw token directly (e.g. `cn(width || groupWidth || 'w-full')`, where `width` could be a literal `"1/2"`), which Tailwind can't statically detect at build time, so no CSS was ever generated — setting `width` had no visible effect.

  `Radio` now follows the same pattern already used by `FieldBase`/`TextField`/`NumberField`: a static `w-(--field-width)` class with the actual value injected via `createWidthVar`. Individual `Radio` items inside a sized `Radio.Group` now inherit the group's already-computed width instead of recomputing it, which previously caused a double-shrink (e.g. `width="1/2"` rendering at 1/4 instead of 1/2).

- b7122c0: fix(DST-1352): use correct outline for focus + error state in compound fields
- b7122c0: fix: stop exposing `style` on `Label`

  `Label` only removed `className` from its react-aria props, leaving `style` in
  the public interface. It now omits both, matching the `className`/`style`
  removal convention used across the design system (e.g. `Description`,
  `TextValue`). Theme the label via `variant`/`size` instead.

- b7122c0: chore(DST-1364): migrate `ListBox` item label/description styling off descendant selectors

  `ListBox` now exposes `label` and `description` as first-class theme entries, and `ListBox.Item` injects their classNames into react-aria's `TextContext` (merging rather than replacing, so RAC's `aria-describedby` wiring is preserved) instead of styling `[slot=description]` via a descendant selector on `item`. This also benefits `Select.Option`, `ComboBox.Option`, and `Autocomplete.Option`, which re-export `ListBox.Item`.

  The `Theme` type in `@marigold/system` now requires `label` and `description` keys on the `ListBox` record, so custom themes implementing `ListBox` must add these entries. No public API change in `@marigold/components`; visually identical except `description` now explicitly sets `font-normal` (parity with `SelectList`).

- b7122c0: fix(DST-1660): keep a loading `Button`'s accessible name

  A `<Button loading>` previously had **no accessible name at all**. The label is kept mounted so the button doesn't change width when the spinner is overlaid, but it was hidden with `invisible` (`visibility: hidden`), which removes a subtree from the accessibility tree — not just from the screen. The spinner's own `aria-label` did not substitute, because that is a child widget's name rather than text content the button can take its name from.

  The effect: a screen reader announced "Delete, button" before the press and roughly "dimmed, button" the moment the action started, so the user lost the identity of the operation they were waiting on. That is a WCAG 2.1 §4.1.2 (Name, Role, Value) failure at Level A, and it was worse than a plain `disabled` button, which keeps its name.

  The label is now hidden with `opacity-0`. It reserves the exact same layout box, so nothing moves — verified by comparing `getBoundingClientRect()` for every button across all three surface grounds, with `display: none` as a control to confirm the measurement detects real shifts. Rendering is unchanged; this is purely a fix to what assistive technology reports.

- b7122c0: chore: extract shared `useMergedTextSlots` helper for RAC `TextContext` slot styling

  `ListBox.Item` and `SelectList.Option` both merged `label`/`description` theme classNames into react-aria's `TextContext` (spreading the parent slot first to preserve RAC's `aria-describedby` `id`). That accessibility-critical logic — and its `SlottedContextValue` type — now lives in a single `useMergedTextSlots` hook that both consume. No public API or visual change.

- b7122c0: `Panel.Title` may now be used as a direct child of `Panel` when the Panel has only a title (no description, no actions) — `Panel.Header` is the layout wrapper for title + description + actions, but a title-only Panel doesn't need it. Accessibility (`aria-labelledby`) and horizontal panel padding still resolve correctly. `Panel.Description` and `Panel.HeaderActions` continue to require a `Panel.Header` wrapper. No change to existing usages.
- b7122c0: test(DST-1329): add comprehensive unit and play-test coverage for `Panel` and its sub-components (Header, Title, Description, HeaderActions, Content, Footer, Collapsible, CollapsibleHeader, CollapsibleTitle, CollapsibleDescription, CollapsibleContent, Context). No runtime changes.
- b7122c0: fix(DST-1622): `ProgressCircle` and `Loader` respect a consumer-provided `aria-label` / `aria-labelledby`.

  **What changed:**

  - `ProgressCircle` no longer overwrites a caller's accessible name. The built-in localized "loading" message is now only a fallback, applied solely when the consumer provides neither `aria-label` nor `aria-labelledby`.
  - `Loader` (`BaseLoader`) uses the same fallback: the localized message is applied only when there is no `aria-label`, `aria-labelledby`, or visible `children` label — and it no longer emits a redundant `aria-label` next to a consumer's `aria-labelledby`.
  - A fullscreen `Loader` now stays reliably named: when the consumer supplies their own `aria-labelledby`, the overlay `Dialog` references that element directly instead of the intermediate loader node (the accessible-name spec does not follow a second `aria-labelledby` hop, which otherwise left the modal unnamed).

  **Why:**

  Previously the `aria-label` was set _after_ `{...props}` was spread, so a caller passing `aria-label` (or `aria-labelledby`) had no effect and every progress circle announced the same generic "Loading…" string. This prevented labelling a spinner for its context (e.g. "Sending reminders" in a bulk-action flow).

  **Impact:**

  - Callers that pass no label (e.g. the spinners inside `Button`, `ComboBox`, `SearchInput`) are unchanged — they still get the localized fallback.
  - Callers that pass `aria-label`/`aria-labelledby` now get their own accessible name.

- b7122c0: fix(ProgressCircle): resolve named `size` tokens to a numeric SVG dimension

  A named `size` token (`default` | `large` | `fit`) was forwarded unchanged to the
  underlying `<SVG>` element, which renders `width`/`height` as `` `${size}px` `` —
  producing invalid attribute values like `width="defaultpx"` and emitting console
  errors. The SVG now resolves named tokens to the pixel dimension of their theme
  `size-*` class (`default` → 80, `large` → 144) for its `width`/`height` attributes
  and stroke-width math, so the stroke stays proportionate and the rendered output is
  unchanged. `fit` is content-sized and has no intrinsic dimension, so it falls back to
  the `<SVG>` default of `24`.

  The stroke-width comparison also switched from a string compare (`size <= '24'`) to a
  numeric one, which additionally fixes multi-digit sizes that were previously
  mis-classified (e.g. `size="100"` computed a `strokeWidth` of `2` instead of `4`).

- b7122c0: docs: improve `AutoTypeTable` prop rendering

  Centralizes the display of design-system aliases in the component docs'
  prop tables. Props whose types reference aliases from `@marigold/system`
  or `@marigold/types` (e.g. `SpacingTokens`, `Scale`, `WidthProp`,
  `NonZeroPercentage`) now render with a meaningful summary in the main
  cell **and** the full list of resolvable literal values on row expand —
  instead of a wall of literals in the cell and a redundant alias name on
  expand.

  Before:

  - Cell: `SpacingTokens<Tokens>` (a fabricated generic, inconsistent across components)
  - Expand: `SpacingTokens | Scale | undefined` (same alias names, no new info)

  After:

  - Cell: `SpacingTokens | Scale` (accurate, derived from the real type)
  - Expand: `"96" | "80" | ... | "tight" | "related" | 0` (every concrete value)

  Under the hood this replaces 27 per-prop `@remarks \`TypeName\``JSDoc
overrides with a single fumadocs-typescript transform in the docs site,
so future components pick up the same behavior automatically. A`@remarks` tag on a prop still wins as an escape hatch.

  `Multiselect.width` and `ComboBox.width` now use `WidthProp['width']`
  directly instead of `FieldBaseProps<'label'>['width']` — structurally
  identical, no runtime change.

- 0e2c676: chore(DST-1680): update React Aria to the 1.20.0 line.

  **What changed:**

  - `react-aria-components` 1.19.0 → 1.20.0, which pins `react-aria` 3.51.0 and `react-stately` 3.49.0.
  - `@internationalized/date` → 3.12.3 and `@react-types/shared` → 3.36.1. Both are required rather than cosmetic: RAC 1.20.0 declares `^3.12.3` / `^3.36.1`, and pnpm will not move an in-range dependency unless the specifier changes, so leaving the old floors keeps a second (runtime-bearing) `@internationalized/date` copy in the tree.
  - The remaining declared floors now match the versions actually installed, which are also the latest published ones: `@react-aria/form` → `^3.2.1`, `@react-aria/live-announcer` → `^3.5.1`, `@react-stately/form` → `^3.3.1`. Every other `@react-aria/*` and `@react-stately/*` entry was already current.

  **Impact:**

  No API change in Marigold components. Consumers pick up the upstream 1.20.0 fixes, including Table focus restoration, `FocusScope` restore-without-scrolling, and DatePicker focus handling in Firefox.

  One upstream behaviour change did need handling on our side: RAC 1.20.0 exposed a latent problem in the mobile `ComboBox`/`Autocomplete` tray, which lost its place in the accessibility tree. See the separate entry for that fix.

  `@react-types/{button,checkbox,grid,table}` deliberately stay on their type-only lines. All four latest minors pull `@react-spectrum/provider` — three as a direct dependency and `grid` 3.4.0 as a peer dependency — which drags in `@adobe/react-spectrum` and splits the i18n and overlay contexts. See the hold rule in `.github/renovate.json`.

- f331a41: chore: remove the leftover `react-select` dependency

  `<Multiselect>` was removed in v18 and it was the only thing importing `react-select`, but the dependency itself was never dropped. It is now gone from `@marigold/components` and from the root workspace, along with the `external` entry in `tsdown.config.ts` and the `optimizeDeps` pre-bundle entry in `vitest.config.shared.ts` that only existed for it. Nothing imports it anymore, so this is install-size only — no runtime change.

- b7122c0: fix(DST-1464): keep wide content inside `<AppLayout.Main>` from overflowing the viewport. The shell grid uses `grid-cols-[auto_1fr]` and the main grid item defaulted to `min-width: auto`, so any content wider than the available track (most visibly a `<Select selectionMode="multiple">` with several long selected items) pushed the main column past the viewport and added a horizontal scrollbar. Adding `min-w-0` to `AppLayoutMain` lets the `1fr` track actually shrink, and children like `truncate` on the Select trigger can now clip at the right place.
- 04e22ab: fix(DST-1679): stop `SelectList` from advertising two props it silently ignores, and stop `SelectList.Option` from double-warning about a missing `textValue`.

  **What changed:**

  - `layout` and `keyboardNavigationBehavior` are no longer part of `SelectListProps`. Both were publicly typed but discarded at runtime: the list hardcodes `layout="grid"` after spreading consumer props, and RAC derives `keyboardNavigationBehavior: 'tab'` from that grid layout. They now sit in `RemoveProps` alongside `selectionMode`, which is the correct pairing for a prop the component owns.
  - `SelectList.Option` no longer warns about a missing `textValue`. RAC's `GridList` already warns on exactly that condition and its warning can't be suppressed, so one authoring mistake produced two console lines. The `textValue` fallback for plain-string children is unchanged.

  **Why:**

  `layout` was a prop that lied — the docs props table even published it as `"stack" | "grid"` defaulting to `'stack'` while the component always rendered a grid. Passing it type-checked and did nothing, and it couldn't be removed later without a breaking change.

  The duplicate warning was also a false positive in one case: RAC accepts an `aria-label` in place of a `textValue`, so an option named that way is perfectly accessible, but the local warning fired on it anyway while RAC stayed silent.

  **Impact:**

  No runtime behavior change. `layout` and `keyboardNavigationBehavior` were already no-ops, so code passing them keeps working identically — it just no longer type-checks, which is the point. `layout="grid"` stays hardcoded because it is load-bearing: it gives the list arrow-key navigation on both axes, so a horizontal list moves with Left/Right and still moves with Up/Down after the container-query flip to a vertical stack. Under RAC's `"stack"` default a row captures Left/Right to walk its own focusable children and horizontal navigation stops working; a new test now guards that.

- b7122c0: feat([DST-1396]): mobile-optimized pagination layout

  `Pagination` now hides the numbered page buttons on small viewports (`max-sm`) and spreads the previous/next navigation buttons across the full width using `justify-between`. This produces a cleaner, touch-friendly pagination on mobile while preserving the full layout on larger screens.

- b7122c0: style(DST-1586): remove the overshoot from the sidebar toggle icon animation

  The sidebar toggle icon's panel/chevron animation eased with a spring-like
  overshoot bezier. It now settles on `ease-out-quint`, matching the theme's
  motion register — fast start, smooth stop, no bounce.

- b7122c0: fix(DST-1642): keep the Slider thumb from being clipped at the track ends

  The Slider thumb is centered on the track position, so at its min/max values it overhangs the track ends by half its width. Inside a scroll container such as `Drawer.Content` — whose `overflow-y: auto` promotes `overflow-x` to a clipping value — the overhang was sliced off, leaving a half-circle thumb (and it will be clipped unconditionally once `Drawer.Content` gains a `bleed` prop with no horizontal padding). The track is now inset by half the thumb width so the thumb always stays within the Slider's own box, independent of any ancestor padding.

- 6cfcea4: fix(DST-1686): make `control` a ground-adaptive track fill, and give the `Slider` rail the same token as `Switch` and `SegmentedControl`

  **The Slider rail was the wrong token, painted twice.** It used `bg-border` — the token for structural lines (dividers, grid lines, table rules) — where the `Switch` groove and the `SegmentedControl` track both use `bg-control`. On top of that, `Slider` applied its `track` style to two exactly-overlapping elements (the `SliderTrack` and an inner rail `div`), so the translucent `bg-border` composited with itself and the rail rendered at ~0.26 effective alpha instead of 0.14 — measuring `#c0bfbe` on white where the token specifies `#dddddc`. The redundant inner element is gone; the `SliderTrack` itself is the rail. Geometry is unchanged (both were `h-2` at the same position) and `touch-none`, `select-none` and the disabled cursor stay on the interactive track element.

  **`control` is now translucent** (`charcoal-950 / 16%`, was the opaque `charcoal-300`). A track is not painted on one known background — it appears on a white Card, the gray page ground, a `muted` fill, and inside a hovered Table or ListBox row — and a fixed palette step drifts across those. charcoal-300 measured 1.53:1 on white but only 1.21:1 inside a hovered row, where the groove half-dissolved into the row it sits in. At 16% the four grounds land within 0.02 of each other (1.41–1.43:1), so a track weighs the same wherever it goes. Same rationale as `border` in DST-1672.

  The three tracks (`Switch`, `SegmentedControl`, `Slider`) read a touch lighter on white surfaces as a result: `#d8d8d7` rather than `#d4d0ce`. The trade-off is that the white Switch thumb and SegmentedControl indicator now vary against the track by ground (1.43:1 on white, 1.79:1 on a hovered row) where the opaque step held a flat 1.53:1 — track-vs-ground and thumb-vs-track cannot both be constant while the thumb is opaque, and ground legibility wins because it decides whether the control reads as a control at all.

  **The `SegmentedControl` indicator is larger.** The frame around the selected thumb went from 4px to 3px (`inset-y-[3px]` on the indicator, `p-[3px]` on the list), so the thumb is 30px tall instead of 28px. Since the thumb's own 1px rim occupies the innermost pixel of that frame, 2px of bare track is what you see.

  **The `SegmentedControl` thumb's focus ring is now the shared `ui-state-focus`.** It previously hand-rolled only the outline, so it missed the other half of that utility — firming `--ui-border-color` to the opaque ring colour — and read noticeably lighter than every other focused control. A focused thumb and a focused `Input` now resolve identically: 3px `outline-ring/50` at `outline-offset-0`, plus a 1px opaque `oklch(0.52 0.008 54)` rim. The ring stays outside the thumb, and 3px is the minimum frame that clears it: the list is a scroll container clipping at its padding box, so that padding is the only room an outset ring can grow into. Below 3px the first and last thumbs get a visibly shaved ring.

  **The `SegmentedControl` track's corners are now concentric with the indicator's.** Both used the shared `rounded-surface`, but two rounded rectangles nested with a gap only look like parallel arcs when the outer radius is the inner radius plus that gap. With the thumb at 8px and 3px of frame around it, the track needs 11px; at 8px its corner read visibly tighter than the arc it frames. The track is now `calc(var(--radius-surface) + 3px)` — derived from the token, so it stays concentric if the radius is retuned. This is a deliberate exception to using `rounded-surface` everywhere.

  **The `SegmentedControl` indicator's resting rim is re-derived from the track.** `ui-frame` draws its rim as an _outset_ ring, so the indicator's rim lands on the track and composites over `bg-control` — it reads denser than the same `control-border` token does on a field. The old compensation subtracted a flat 0.08, hand-tuned against the previous opaque `charcoal-300` track, which left the rim at an effective 0.31 against a field's 0.26. It is now derived from the track's own alpha (`--control-alpha`, newly exposed on the token), so a resting indicator rim and a resting `Input` edge render the same on every ground, and retuning the track cannot silently detune the rim.

  If you use `bg-control` in your own code, note that it is now translucent: two stacked elements that both carry it composite into a darker track than the token specifies, and anything that paints a translucent edge _over_ a track has to account for the track underneath it.

- b7122c0: feat(DST-1366): introduce slot-configurable primitives

  Adds three text-bearing role primitives — `Title`, `Description`, `TextValue` — and three action primitives — `ActionButton`, `ActionGroup`, `ActionMenu` — that participate in slot-keyed context. Text/heading slots use React Aria's `HeadingContext` / `TextContext` directly; action slots use Marigold-owned contexts (`ActionButtonContext`, `ActionGroupContext`, `ActionMenuContext`) consumed via `useContextProps`.

  `Title` wraps RAC's `<Heading>` with `slot="title"` and `level={2}` as defaults, both overridable by `HeadingContext`. The `level` precedence is default ← context ← local, so a container can publish `{ level: 4 }` and drive a stretch of nested `<Title>`s to `<h4>` without each call site setting it. `Description` and `TextValue` forward straight to RAC's `<Text>` with `slot="description"` and `slot="label"` defaults respectively, letting `<Text>` consume `TextContext` on its own. None of the three carry typography props. Styling cascades from the surrounding container (or selection item) via `HeadingContext` / `TextContext`. Consumers drop these into containers without any `slot` wiring. The container provides level, layout (e.g. a grid area), size, variant, color, and any other styling through a single `Provider`.

  `ActionGroup` is its own top-level component (own folder, own docs page, own Storybook entry) — there is no `ActionButton.Group` compound. It cascades `size`, `variant`, and `disabled` to nested `<ActionButton>`, `<LinkButton>`, and `<ActionMenu>` triggers via `ActionGroupContext`, with explicit per-prop precedence:

  - `size`: group wins (visual uniformity within a cluster).
  - `variant`: local wins (so a single destructive action can sit inside an otherwise uniform group).
  - `disabled`: local wins; the group provides the default. Writing `disabled={false}` on a child re-enables it inside an otherwise-disabled group.

  `ActionMenu` is rebuilt to compose its own `MenuTrigger` + `<ActionButton>` + `Popover` / `Tray` + RAC `Menu` rather than delegating to Marigold's `Menu`. The trigger uses `<ActionButton>` so an outer `ActionButtonContext` cascades to it. Marigold's `Menu` is untouched.

  `LinkButton` is now slot-aware: it picks up `ActionButtonContext` and `ActionGroupContext` so a navigating action can sit alongside `<ActionButton>` inside an `<ActionGroup>` and inherit the same cascade. A `destructive-ghost` variant is added to match `<ActionButton>`. Context is consumed read-only (via `useSlottedContext`) to sidestep the anchor/button ref-type mismatch that `useContextProps` would have created. The read-only consumption now also absorbs `className` from `ActionButtonContext` (mirroring `<ActionButton>`'s `useContextProps`-driven className merge) so positional classes published by a parent container — e.g. a grid-area class injected via `ActionButtonContext` — reach the rendered anchor. This lets `<LinkButton>` participate in container-driven layouts the same way `<ActionButton>` does.

  The container-driven layout pattern this enables comes with a corresponding convention: **positional `className` flows through slot contexts and is absorbed at the first layout boundary**. `<ActionGroup>` enforces the convention at its own boundary by scrubbing `ActionButtonContext` for its descendants — it republishes an empty value so nested `<ActionButton>`s and `<LinkButton>`s do not individually re-claim a positional class that was meant for the group as a whole. Cascading props (`size`, `variant`, `disabled`) still reach the children via `ActionGroupContext`, which they read independently. This convention scales to every future container that adopts the slot-configuration pattern.

  `<ActionBar>`'s legacy top-level `ActionButton` slot is internalized and re-exposed as `ActionBar.Button`. Existing consumers that already use `<ActionBar.Button>` are unaffected.

  Typography prep: `Headline` exports `HeadlineSize`, `Text` exports `TextSize` and `TextVariant`. The aliases aren't yet consumed by other primitives, but exposing them now lets a future typography-token PR replace runtime classes without rewriting consumer-facing prop types.

- b7122c0: fix: apply `alignX` from `Table.Column` to first column cells

  `TableCellContent` used a truthy check on `columnIndex`, causing it to skip the `alignX` lookup when `columnIndex` was `0` (first column). Replaced with a nullish check so all columns correctly inherit their alignment.

- b7122c0: `Title` `level` now accepts the string form (`level="2"`) in addition to a
  number, matching `Headline`. The two heading primitives now share one `level`
  type. Non-breaking: existing numeric `level={2}` usage is unaffected.
- b7122c0: fix: make Select and Menu overlay appear above Drawer on small screens

  On small screens, `Select` and `Menu` render their options in a `Tray` (bottom sheet). The `Tray` overlay had `z-40` in the theme while the `Drawer` overlay uses `z-50`, so the tray rendered behind an open drawer and was unreachable.

  Moved the `z-index` from the theme style file into the `TrayModal` component implementation (matching the project's z-index architecture rule), and raised it to `z-50`. Both the `Drawer` and `Tray` portal to `document.body`; at equal z-index, DOM order determines stacking. The `Tray` is always mounted after the `Drawer`, so it correctly appears on top.

- b7122c0: chore(deps): update `react-aria-components`, `@react-aria/*`, `@react-stately/*`, `@react-types/*`, and `@internationalized/*` packages to their latest versions.
- b7122c0: fix(DST-1355): widen `variant` and `size` prop types on `Loader` and `ProgressCircle` to accept arbitrary strings via `| (string & {})`. Matches the pattern already used by `Button`, `Panel`, and other components, and lets consumer themes register their own variant/size tokens without TypeScript errors while preserving IDE autocomplete for the built-in RUI values.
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
  - @marigold/system@18.0.0

## 18.0.0-rc.5

### Minor Changes

- 0e2c676: fix(DST-1680): keep the mobile `ComboBox`/`Autocomplete` tray in the accessibility tree.

  On small screens both components render a `Tray` instead of RAC's `Popover`. When the listbox opened, `useComboBox` called `ariaHideOutside([inputRef.current, popoverRef.current].filter(el => el != null))` — and because nothing claimed `PopoverContext` and the tray (with its input) portals in a later commit, both refs were `null`. `ariaHideOutside` hides everything _outside_ the elements it is given, so an empty list hid the whole document, including the tray itself: screen readers could not reach the tray's dialog, search input or options at all.

  `popoverRef` now points at the tray — the dialog element while open, and the container the tray portals into while closed — so the hide pass keeps the tray visible. Background isolation is unchanged; it comes from the tray's own `Modal`, which runs `ariaHideOutside(..., { shouldUseInert: true })`. As a side effect `useComboBox`'s blur handling works again, since it checks whether focus moved into `popoverRef.current` before closing.

  `Tray` now also accepts a `ref` to its dialog element.

- b7122c0: feat(DST-1492): add `usePageFocus` to move focus to the page `<h1>` on route change

  On client-side navigation focus lingers on the clicked link or falls back to `<body>`, so screen-reader and keyboard users get no signal that the screen changed. `usePageFocus` implements the standard SPA fix: given the current route key (typically the pathname), it makes the page `<h1>` programmatically focusable (`tabIndex={-1}`) and focuses it on each change.

  The first render is skipped so the initial load never steals focus, and it is a no-op on a page with no `<h1>` (an `aria-label`-only `<Page>`). `<Page>` stays router-agnostic: the route signal comes from the app router (`RouterProvider`). Call the hook from a component that persists across navigations (the layout / shell level), since the skip-first-render guard is per mount.

  ```tsx
  import { Page, usePageFocus } from '@marigold/components';

  const PageFocus = ({ pathname }: { pathname: string }) => {
    usePageFocus(pathname);
    return null;
  };

  <Page>
    <PageFocus pathname={location.pathname} />
    <Page.Header>
      <Title>Billing</Title>
    </Page.Header>
    {/* … */}
  </Page>;
  ```

- b7122c0: feat(DST-1609): two-level sidebar navigation with `Sidebar.Rail` and `Sidebar.RailItem`

  Adds a two-level navigation mode to the sidebar: a persistent rail of icon-first
  top-level destinations next to a panel showing the active section's sub-navigation.
  A `Sidebar.RailItem` wrapping a `Sidebar.Nav` is a section that shows a panel. One with
  only an `href` is a direct link, and one inside `Sidebar.Footer` pins to the bottom of the
  rail. Its `active` prop overrides href matching for pages the URL can't identify.
  Collapsing (toggle or Cmd/Ctrl+B) hides the panel while the rail narrows to an icon
  strip, so top-level navigation always stays available. On small screens the rail
  renders as the same single-column drawer as the plain sidebar: sections drill in
  (opened at the active section) and links close the drawer.

  - `<AppShell>` switches to a full-width top bar automatically when a rail is present
    (pure CSS via `:has()`), so the brand never moves when the panel collapses.
  - `Sidebar.Toggle` gains `variant="rail"` for its top-bar placement between the
    brand and the breadcrumbs.
  - New theme tokens: `--spacing-topbar` (the shell's shared vertical datum for the top bar
    height, sidebar brand row, and rail sticky offset), the rail column widths
    `--spacing-rail` / `--spacing-rail-collapsed` / `--spacing-rail-panel`, and
    `--spacing-touch-target` (44px minimum row height on small screens, shared by the
    drawer's nav rows and the existing Tray-mode ListBox/Menu options).
  - Idle single-column nav labels darken a step (new `--color-secondary-bold` token,
    charcoal-700) so they clearly out-rank the quiet group-label captions.
  - Keyboard: the rail supports arrow-key (and Home/End) movement on top of its flat
    tab order, and the section panel's tab stop re-syncs to the current page when the
    route changes, so Tab re-enters at the active item.
  - The `TopNavigation` bottom edge is now an always-on border. The non-reusable
    `ui-scroll-edge` and `ui-sidebar-seam-header` utilities are removed, so the sticky
    bar and the sidebar header carry a plain border instead.
  - The `AppShell` header row is now sized `auto` (was a fixed `3.5rem`), so a shell
    without a `TopNavigation` no longer reserves an empty header band, so the row
    collapses to the height of its content.
  - The shell's viewport-height claims (`AppShell` grid, sidebar and rail asides) read
    the new `--ui-viewport-height` custom property with a `100dvh` fallback. Set it on a
    wrapper to render the shell inside a bounded container (embedded previews, demos)
    instead of the browser viewport. Nothing changes when it is unset.

- b7122c0: feat(DST-1641): add `ErrorState`, the error sibling of `EmptyState`: same anatomy (`title`, `description`, `action`, `headingLevel`), plus typed DOM passthrough (`role`, `tabIndex`, `ref`) for error-boundary fallbacks.
- b7122c0: feat(DST-1646): add `OverflowRegion`, a single-row layout primitive that hides trailing items instead of wrapping when horizontal space runs out, and restores them as space returns. Hidden items stay mounted (state preserved) but are removed from paint, tab order, and the accessibility tree. Like the other layout primitives it has no theme layer: space its items with the `space` prop (inherited from a parent `Inline`/`Stack` when unset, like `Inline`), label it with the forwarded region props (`role`, `aria-label`, ...), and pair it with the `indicator` render prop or the `onOverflowChange` callback so hidden items stay reachable through another surface, e.g. quick filters demoting into a filter panel.

### Patch Changes

- 85e9a45: Fix `Autocomplete`'s public `onSubmit` type, which declared `(value, key)` while the implementation, JSDoc, and both docs demos all used `(key, value)`. The type now matches the actual `(key, value)` signature — no runtime behavior changes.
- b7122c0: fix(DST-1659): draw the `Checkbox` box from theme tokens instead of raw Tailwind literals

  The checkbox icon painted itself with `bg-white` and `border-black`. Both now come from the token layer: `bg-surface` for the fill and `border-control-border` for the affordance edge, matching how every other control draws its boundary.

  `@marigold/theme-rui` already overrides both slots in `Checkbox.styles.ts`, so the rendered markup and the visual result are unchanged there. The literals only leaked in custom themes, where a consumer could not recolor the box edge or fill without fighting a hardcoded value. This was the last raw color in the component layer.

- 68122ff: refactor(DST-1627): extract a shared `CalendarBody` for the `Calendar`/`RangeCalendar` grid layout

  The multi-month and single-month layout markup was duplicated verbatim in `Calendar` and `RangeCalendar`, so every layout tweak had to be made twice and the copies could silently drift. Both components now render that markup through one internal `<CalendarBody>`, which reads the theme classes, visible months, min/max value, disabled state and a new `isRange` flag off the existing `CalendarContext`, keeping the touch pointerup guard (DSTSUP-257) range-only. Pure refactor: the rendered DOM, the styling and the behavior are unchanged.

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

- b7122c0: fix(Radio): apply width via CSS variable instead of raw class name

  `Radio` built its `width` class name from the raw token directly (e.g. `cn(width || groupWidth || 'w-full')`, where `width` could be a literal `"1/2"`), which Tailwind can't statically detect at build time, so no CSS was ever generated — setting `width` had no visible effect.

  `Radio` now follows the same pattern already used by `FieldBase`/`TextField`/`NumberField`: a static `w-(--field-width)` class with the actual value injected via `createWidthVar`. Individual `Radio` items inside a sized `Radio.Group` now inherit the group's already-computed width instead of recomputing it, which previously caused a double-shrink (e.g. `width="1/2"` rendering at 1/4 instead of 1/2).

- b7122c0: fix(DST-1660): keep a loading `Button`'s accessible name

  A `<Button loading>` previously had **no accessible name at all**. The label is kept mounted so the button doesn't change width when the spinner is overlaid, but it was hidden with `invisible` (`visibility: hidden`), which removes a subtree from the accessibility tree — not just from the screen. The spinner's own `aria-label` did not substitute, because that is a child widget's name rather than text content the button can take its name from.

  The effect: a screen reader announced "Delete, button" before the press and roughly "dimmed, button" the moment the action started, so the user lost the identity of the operation they were waiting on. That is a WCAG 2.1 §4.1.2 (Name, Role, Value) failure at Level A, and it was worse than a plain `disabled` button, which keeps its name.

  The label is now hidden with `opacity-0`. It reserves the exact same layout box, so nothing moves — verified by comparing `getBoundingClientRect()` for every button across all three surface grounds, with `display: none` as a control to confirm the measurement detects real shifts. Rendering is unchanged; this is purely a fix to what assistive technology reports.

- 0e2c676: chore(DST-1680): update React Aria to the 1.20.0 line.

  **What changed:**

  - `react-aria-components` 1.19.0 → 1.20.0, which pins `react-aria` 3.51.0 and `react-stately` 3.49.0.
  - `@internationalized/date` → 3.12.3 and `@react-types/shared` → 3.36.1. Both are required rather than cosmetic: RAC 1.20.0 declares `^3.12.3` / `^3.36.1`, and pnpm will not move an in-range dependency unless the specifier changes, so leaving the old floors keeps a second (runtime-bearing) `@internationalized/date` copy in the tree.
  - The remaining declared floors now match the versions actually installed, which are also the latest published ones: `@react-aria/form` → `^3.2.1`, `@react-aria/live-announcer` → `^3.5.1`, `@react-stately/form` → `^3.3.1`. Every other `@react-aria/*` and `@react-stately/*` entry was already current.

  **Impact:**

  No API change in Marigold components. Consumers pick up the upstream 1.20.0 fixes, including Table focus restoration, `FocusScope` restore-without-scrolling, and DatePicker focus handling in Firefox.

  One upstream behaviour change did need handling on our side: RAC 1.20.0 exposed a latent problem in the mobile `ComboBox`/`Autocomplete` tray, which lost its place in the accessibility tree. See the separate entry for that fix.

  `@react-types/{button,checkbox,grid,table}` deliberately stay on their type-only lines. All four latest minors pull `@react-spectrum/provider` — three as a direct dependency and `grid` 3.4.0 as a peer dependency — which drags in `@adobe/react-spectrum` and splits the i18n and overlay contexts. See the hold rule in `.github/renovate.json`.

- 6cfcea4: fix(DST-1686): make `control` a ground-adaptive track fill, and give the `Slider` rail the same token as `Switch` and `SegmentedControl`

  **The Slider rail was the wrong token, painted twice.** It used `bg-border` — the token for structural lines (dividers, grid lines, table rules) — where the `Switch` groove and the `SegmentedControl` track both use `bg-control`. On top of that, `Slider` applied its `track` style to two exactly-overlapping elements (the `SliderTrack` and an inner rail `div`), so the translucent `bg-border` composited with itself and the rail rendered at ~0.26 effective alpha instead of 0.14 — measuring `#c0bfbe` on white where the token specifies `#dddddc`. The redundant inner element is gone; the `SliderTrack` itself is the rail. Geometry is unchanged (both were `h-2` at the same position) and `touch-none`, `select-none` and the disabled cursor stay on the interactive track element.

  **`control` is now translucent** (`charcoal-950 / 16%`, was the opaque `charcoal-300`). A track is not painted on one known background — it appears on a white Card, the gray page ground, a `muted` fill, and inside a hovered Table or ListBox row — and a fixed palette step drifts across those. charcoal-300 measured 1.53:1 on white but only 1.21:1 inside a hovered row, where the groove half-dissolved into the row it sits in. At 16% the four grounds land within 0.02 of each other (1.41–1.43:1), so a track weighs the same wherever it goes. Same rationale as `border` in DST-1672.

  The three tracks (`Switch`, `SegmentedControl`, `Slider`) read a touch lighter on white surfaces as a result: `#d8d8d7` rather than `#d4d0ce`. The trade-off is that the white Switch thumb and SegmentedControl indicator now vary against the track by ground (1.43:1 on white, 1.79:1 on a hovered row) where the opaque step held a flat 1.53:1 — track-vs-ground and thumb-vs-track cannot both be constant while the thumb is opaque, and ground legibility wins because it decides whether the control reads as a control at all.

  **The `SegmentedControl` indicator is larger.** The frame around the selected thumb went from 4px to 3px (`inset-y-[3px]` on the indicator, `p-[3px]` on the list), so the thumb is 30px tall instead of 28px. Since the thumb's own 1px rim occupies the innermost pixel of that frame, 2px of bare track is what you see.

  **The `SegmentedControl` thumb's focus ring is now the shared `ui-state-focus`.** It previously hand-rolled only the outline, so it missed the other half of that utility — firming `--ui-border-color` to the opaque ring colour — and read noticeably lighter than every other focused control. A focused thumb and a focused `Input` now resolve identically: 3px `outline-ring/50` at `outline-offset-0`, plus a 1px opaque `oklch(0.52 0.008 54)` rim. The ring stays outside the thumb, and 3px is the minimum frame that clears it: the list is a scroll container clipping at its padding box, so that padding is the only room an outset ring can grow into. Below 3px the first and last thumbs get a visibly shaved ring.

  **The `SegmentedControl` track's corners are now concentric with the indicator's.** Both used the shared `rounded-surface`, but two rounded rectangles nested with a gap only look like parallel arcs when the outer radius is the inner radius plus that gap. With the thumb at 8px and 3px of frame around it, the track needs 11px; at 8px its corner read visibly tighter than the arc it frames. The track is now `calc(var(--radius-surface) + 3px)` — derived from the token, so it stays concentric if the radius is retuned. This is a deliberate exception to using `rounded-surface` everywhere.

  **The `SegmentedControl` indicator's resting rim is re-derived from the track.** `ui-frame` draws its rim as an _outset_ ring, so the indicator's rim lands on the track and composites over `bg-control` — it reads denser than the same `control-border` token does on a field. The old compensation subtracted a flat 0.08, hand-tuned against the previous opaque `charcoal-300` track, which left the rim at an effective 0.31 against a field's 0.26. It is now derived from the track's own alpha (`--control-alpha`, newly exposed on the token), so a resting indicator rim and a resting `Input` edge render the same on every ground, and retuning the track cannot silently detune the rim.

  If you use `bg-control` in your own code, note that it is now translucent: two stacked elements that both carry it composite into a darker track than the token specifies, and anything that paints a translucent edge _over_ a track has to account for the track underneath it.

- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
  - @marigold/system@18.0.0-rc.5

## 18.0.0-beta.4

### Major Changes

- 9918172: feat(DST-1545): replace `ActionBar.Button` with a plain `<Button>` via a `ButtonContext` cascade. `ActionBar` now provides a `ghost`/`default` cascade to its toolbar, so authors place a standard `<Button>` inside the bar and it adapts to the toolbar look automatically, with the full Button API available (`disabled`, `loading`, `slot`, `size="icon"`). This mirrors the pattern already used by `Panel.Header` and `ButtonGroup`.

  **Breaking:** `ActionBar.Button` is removed. Replace `<ActionBar.Button>…</ActionBar.Button>` with `<Button>…</Button>`. For icon-only actions use `<Button size="icon" aria-label="…">`, which also fixes an accessibility defect where the old wrapper silently dropped `aria-label`, shipping unlabeled icon buttons. The duplicated `actionButton` theme style is gone (it hand-mirrored Button's `ghost` variant at the default size, minus the press and loading affordances a real `<Button>` now brings).

  ```tsx
  // Before
  <ActionBar selectedItemCount={3} onClearSelection={clear}>
    <ActionBar.Button onPress={edit}>
      <Pencil /> Edit
    </ActionBar.Button>
  </ActionBar>

  // After
  <ActionBar selectedItemCount={3} onClearSelection={clear}>
    <Button onPress={edit}>
      <Pencil /> Edit
    </Button>
  </ActionBar>
  ```

- 0b7f87f: chore(DST-1164): remove the unused `Breakout` component and the now-dead `align` API from `Container`.

  `Breakout` had 0% usage across all scanned production repositories, so it is removed entirely (component, stories, tests, and docs). `Container`'s `align` prop, together with its internal `gridColumn`/`gridColsAlign` grid setup, only ever took effect via a `[data-breakout]` child, so it became dead code once `Breakout` was gone and is removed as well.

  Migration: remove any `align` prop from `<Container>` usages. The `contentLength`, `alignItems`, and `space` props are unchanged.

- d72f464: feat(DST-1360): introduce `AppShell`, `Page`, `Page.Header`, and `Page.Content`; remove `AppLayout`

  Renames `AppLayout` to `AppShell` and removes its three pass-through subcomponents (`AppLayout.Sidebar`, `AppLayout.Header`, `AppLayout.Main`) — `<Sidebar>`, `<TopNavigation>`, and `<Page>` now sit directly inside `<AppShell>` (each owns its grid area, so child order does not matter). `AppShell` absorbs `Sidebar.Provider` via the `defaultSidebarOpen` prop; render your own `<Sidebar.Provider>` around `<AppShell>` for controlled state, `variant`, or `size` and it is detected and used instead of the internal one.

  Adds `<Page>` — the `<main>` landmark with page padding (`p`, or `px`/`py`; default `square-relaxed`) and vertical rhythm between sections (`space`; default `group`). The page's `<main>` is named by its `<h1>` via `aria-labelledby`; when there is no `<Title>`, pass `aria-label` (or your own `aria-labelledby`) instead. With none of these, `<Page>` warns in development so the landmark is never silently unnamed. Like `<Panel>`, `<Page>` forwards standard HTML attributes (`id`, `data-*`, event handlers) and a `ref` to its `<main>`.

  Adds `<Page.Header>` — a slot-based title/description/actions header that mirrors `Panel.Header` — and an optional `<Page.Content>` (with its own `space`) for when the rhythm between sections should differ from the header-to-content gap. The page heading outline now falls out of the defaults: `<Title>` in `Page.Header` is an `h1`, `<Title>` in `Panel.Header` an `h2`, `<Title>` in `Panel.Collapsible` an `h3` (override per `<Page>` with `headingLevel`).

  **Migration:**

  ```diff
  -<Sidebar.Provider defaultOpen>
  -  <AppLayout>
  -    <AppLayout.Sidebar>…</AppLayout.Sidebar>
  -    <AppLayout.Header>…</AppLayout.Header>
  -    <AppLayout.Main>{content}</AppLayout.Main>
  -  </AppLayout>
  -</Sidebar.Provider>
  +<AppShell defaultSidebarOpen>
  +  <Sidebar>…</Sidebar>
  +  <TopNavigation>…</TopNavigation>
  +  <Page>
  +    <Page.Header>
  +      <Title>Billing</Title>
  +      <Description>Manage your plan and invoices.</Description>
  +      <Button variant="primary">Upgrade plan</Button>
  +    </Page.Header>
  +    {content}
  +  </Page>
  +</AppShell>
  ```

- 8418ee7: refactor(DST-1548): rename `Card.Body` to `Card.Content`

  Aligns the Card body sub-component with `Panel.Content` and `Page.Content` so all three container primitives expose the main body region under one name.

  **Breaking change:** `Card.Body` (`CardBody`) is removed. Rename usages to `Card.Content`:

  ```diff
  - <Card.Body>...</Card.Body>
  + <Card.Content>...</Card.Content>
  ```

  The `bleed` prop and padding behavior are unchanged. The internal `data-card-body` attribute has been removed to match `Panel.Content`.

  The `Card` theme slot key is renamed from `body` to `content` in the `@marigold/system` `Theme` type and in `@marigold/theme-rui`. Theme authors overriding this slot must rename their key accordingly.

- fc8ca13: refa([DST-1549]): **Breaking change**: Rename compound member `Tabs.TabPanel` → `Tabs.Panel`

  `Tabs` now exposes `.List`, `.Item`, and `.Panel`, so every compound member follows
  one predictable naming rule. `<Tabs.TabPanel>` is removed (hard rename, no deprecated alias).

  **Migration:**

  | Before                   | After                 |
  | ------------------------ | --------------------- |
  | `<Tabs.TabPanel id="…">` | `<Tabs.Panel id="…">` |

- 2a275bb: fix(DST-1559): remove dead and mis-named props from `TextField`, `FileTrigger`, and `Loader`.

  - `TextField`: drop the `min`/`max` props. They were never forwarded to the underlying `<input>` (react-aria filters them out of both the input and wrapper props), so they had no effect. Numeric constraints belong on `NumberField`.
  - `FileTrigger`: remove the mis-named singular `acceptedFileType` prop. Its key did not match react-aria's `acceptedFileTypes`, so file-type filtering silently never applied. Use the inherited `acceptedFileTypes` instead.
  - `Loader`: fix the `loaderType` JSDoc, which documented a non-existent `cycle` value. The accepted values are `xloader` and `circle` (default `circle`).

- d0bb11c: fix(DST-1556): rename SectionMessage's controlled visibility prop from `close` to `open`

  `<SectionMessage>`'s controlled visibility prop was named `close` but its truthiness meant _visible_ , `close={true}` showed the message and `close={false}` hid it, the opposite of what the name and docs implied. It's now `open`, matching the polarity used by `<Dialog>`, `<Drawer>`, `<Tray>`, and `<Sidebar>`.

  | Before                                          | After                                                        |
  | ----------------------------------------------- | ------------------------------------------------------------ |
  | `close={isVisible}` (truthy = visible)          | `open={isVisible}` (truthy = visible)                        |
  | `close={!isDismissed}`                          | `open={!isDismissed}`                                        |
  | `onCloseChange={setX}` (receives current value) | `onOpenChange={(open) => ...}` (receives `false` on dismiss) |

  A new `defaultOpen` prop (default `true`) sets the initial visibility in uncontrolled mode. The uncontrolled default behavior (visible, self-dismisses via the close button) is unchanged.

### Minor Changes

- c789dee: feat(DST-1381): add `master`/`admin` access variants to `Link` and `MenuItem` that mark actions requiring elevated access rights with an icon (lock = master, key = admin). `Badge` renders its `master`/`admin` variants with the same icons.

  The components render the icon as a decorative `<svg>` colored by the theme's access foreground tokens (which also keeps it visible in forced-colors mode). On `Link` and `MenuItem` the restriction is exposed to assistive technology through a visually hidden "Master"/"Admin" text label rendered after the visible label, so restricted links and menu items carry the access level in their accessible name. `Badge` renders no extra label because its visible text already is the access level, which rules out double announcements by design.

  Note that `variant` is a single axis: an access variant cannot be combined with another variant (e.g. `destructive` on `MenuItem`). For destructive actions that are access-restricted, the access variant takes precedence (`variant="master"`), with the destructive nature conveyed by the action's label and confirmation flow. See the Admin & Master Mark pattern docs.

- f1990eb: feat(DST-1551): add `DateRangePicker` component

  New `<DateRangePicker>` lets users enter or select a start–end date range through a single field, mirroring `<DatePicker>`'s API and behaviour. Two date inputs (`start`/`end`) sit in one field group with a calendar button that opens a `<RangeCalendar>` in a popover on desktop and a tray on small screens. Supports per-input paste (ISO/EU/US formats), `granularity` (inline time segments), `visibleDuration` (up to three months), and the usual Marigold field props (`disabled`, `readOnly`, `required`, `error`, `errorMessage`, `description`, `minValue`, `maxValue`, `dateUnavailable`, `width`, `variant`, `size`). Adds a matching `DateRangePicker` theme entry to `theme-rui`.

- d72b30a: feat(DST-765): add `<SegmentedControl>` component

  Adds a new `<SegmentedControl>` for compact, single-select view switching and quick filters. It is built on react-aria's `RadioGroup` / `RadioField` / `RadioButton` with a `SelectionIndicator`, so it is a real form field: `value` / `defaultValue` / `onChange`, the `name` attribute (submits like a radio group), `required`, `error` + `errorMessage`, `description`, `readOnly`, and validation all work exactly like the other Marigold form components (label/description/error route through `<FieldBase>`). The selected segment is marked by an animated indicator that slides between options.

  Options are declared via the compound API `SegmentedControl.Option` (also exported as `SegmentedControlOption`), each with a `value`:

  ```jsx
  <SegmentedControl label="View" defaultValue="list">
    <SegmentedControl.Option value="list">List</SegmentedControl.Option>
    <SegmentedControl.Option value="grid">Grid</SegmentedControl.Option>
  </SegmentedControl>
  ```

  Two variants — `default` (a `bg-control` track with a raised `ui-surface` thumb, mirroring the `Switch`) and `ghost` (track-less, with a translucent ghost-Button-style indicator for dense toolbars) — at a single `default` size (matching the `h-control` Input height). Hover and focus reuse the shared `ui-*` utilities (`ui-state-focus`, `ui-state-hover-ghost`); the indicator slides between options (`ease-out-quint`) and respects `prefers-reduced-motion`.

  To make segments divide the available width equally, use the standard `width` prop — e.g. `width="full"`. There is no separate `fullWidth` prop.

  When the options exceed the available width the control scrolls horizontally instead of compressing the segments, keeping the selected option scrolled into view (reduced-motion aware). A scroll-driven edge fade signals there is more to scroll where supported, falling back to a native scrollbar otherwise.

  `ToggleButtonGroup` now logs a dev-only warning when used with `selectionMode`, steering single-select use cases towards `SegmentedControl` (it remains for independent on/off actions in toolbars).

  [DST-765](https://reservix.atlassian.net/browse/DST-765)

- 9b613e6: feat(DST-1369): adopt the slot-configuration pattern in `Dialog`, `Drawer`, and `Tray`

  The three overlay components now follow the same slot-configuration pattern as `Panel` and `Card`. Each publishes the slot contexts at its root, so the title, description, and action primitives pick up the overlay's theme classes wherever they are dropped:

  - `Dialog.Title` / `Drawer.Title` / `Tray.Title` are thin wrappers over `<Title slot="title">`.
  - New `Dialog.Description` / `Drawer.Description` / `Tray.Description` wrap `<Description slot="description">`.
  - New `Dialog.Header` / `Drawer.Header` / `Tray.Header` are **optional** layout wrappers that group a title and description. A bare `<Title slot="title">` (or `<*.Title>`) without a header is a first-class, accessible authoring form — `aria-labelledby` resolves to it automatically.

  The compound-component API is unchanged. The `<header>` element that previously wrapped the title is gone; the title now carries the header chrome directly, with no change to the rendered visuals.

- e9996ef: feat(DST-1635): add a `bleed` prop to `Drawer.Content` so edge-aware children can span the full Drawer width.

  **What changed:**

  - `<Drawer.Content bleed>` drops the Drawer's horizontal content padding and publishes a `--bleed-px` custom property, mirroring `Panel.Content`'s `bleed`.
  - The horizontal padding shared by the sectioned overlay surfaces (`ui-panel-header` / `ui-panel-content` / `ui-panel-actions`) now comes from a single `--ui-panel-px` token, and a bled `Drawer.Content` re-publishes that exact token as `--bleed-px` so the two can't drift.
  - Edge-aware children stay aligned with the Drawer title while their dividers/backgrounds reach the Drawer edges: `Accordion` reads `--bleed-px` directly, and `Table`'s edge-cell padding now falls back to `--bleed-px` (after the Panel-only `--panel-px`), so it aligns inside a bled Drawer too.

  **Why:**

  Placing an `<Accordion>` (or `Table`) inside `<Drawer.Content>` previously trapped it inside the content padding, so item dividers and hover/selection backgrounds could not reach the Drawer edges. `bleed` gives the same full-width alignment `Panel.Content bleed` already offered.

  **Impact:**

  - Default behavior is unchanged: without `bleed`, `Drawer.Content` keeps the padded `ui-panel-content` and `--bleed-px` stays unset (children resolve their inset to `0px`). The `--ui-panel-px` token resolves to the same `24px` the surfaces used before, so Dialog/Drawer/Tray are visually identical.

- c20abe3: feat(DST-1282): scroll the Tabs row horizontally when it overflows

  When more tabs are rendered than fit the available width, `Tabs.List` now scrolls
  horizontally instead of wrapping onto multiple lines or pushing the page wide. Tabs
  keep their natural width (`shrink-0`) and snap gently into place (`proximity`) as you
  scroll, with the adjacent tab kept peeking past the edge so the scrollability stays
  discoverable. A vertical mouse wheel scrolls the row horizontally (pointer users
  without a trackpad), without hijacking normal page scroll. Horizontal overscroll is
  contained so it does not trigger browser back/forward gestures, and scrolling is
  smooth for users who allow motion. On browsers that support scroll-driven animations
  the overflowing edges fade out (`ui-scroll-mask-x`); elsewhere it falls back to a
  plain scroll container. When all tabs fit, nothing changes visually.

  The sliding selection indicator stays correct while react-aria scrolls an off-screen
  tab into view (the scroll container is a `layoutScroll` motion element). No runtime
  API change.

  **Breaking change (`@marigold/system`):** the `Tabs` theme `Record` gains a new
  required `tabsListScroll` slot. It is deliberately required so a theme cannot ship
  `tabsList` (whose `w-max` triggers the overflow) without the scroll container that
  makes it behave. Custom themes that define a `Tabs` block must add a `tabsListScroll`
  entry to type-check.

- c799448: feat(DST-1509): add `collapseAt` to `Tag.Group`

  `Tag.Group` now accepts a `collapseAt={n}` prop: the first `n` tags render as usual, and the rest collapse behind a "Show N more" / "Show N less" toggle, matching the behavior already available on `Checkbox.Group` and `Radio.Group`.

  Unlike those groups, `Tag.Group`'s tags are a RAC collection (selection, removal, keyboard navigation), so collapsed tags stay mounted inside the `<TagList>` and are hidden via the native `hidden` attribute rather than being pulled out into a separate `<Collapsible>`. This keeps `onRemove`, `removeAll`, and `emptyState` working unchanged, and the collapsed count automatically shrinks as tags are removed. If a hidden tag is part of the initial selection, the group expands automatically.

  `collapseAt` only applies to static children; dynamic collections (`items` + a render function) are unaffected.

  When both `collapseAt` and `removeAll` are used together, "Show N more" bottom-aligns next to the last visible tag, while "Remove all" stays in its own trailing column so it never mixes into the tag wrap.

  [DST-1509](https://reservix.atlassian.net/browse/DST-1509)

- dd044be: Add relative date presets to `Calendar`, `RangeCalendar`, `DatePicker`, and `DateRangePicker` via a new `presets` prop. On desktop the presets render as a quick-selection list beside the calendar. On small screens the grid renders first with a "Quick selection" row: inline calendars open the preset list in a bottom sheet, while the pickers switch their existing sheet to the list in place. Ships built-in localized presets (`today`, `yesterday`, `tomorrow`, `this-week`, `next-7-days`, `next-30-days`, `last-7-days`, `last-30-days`, `this-month`, `this-quarter`), supports custom presets with value resolvers, and exports `useDatePresets`/`useDateRangePresets` for userland compositions.
- ecd739f: feat(DST-1533): add `Table.Footer` component

  New `<Table.Footer>` renders a semantic `<tfoot>` after `<Table.Body>` for summary rows like totals, counts, or averages, composed from `<Table.Row>` and `<Table.Cell>` just like the body. Supports a `sticky` prop that pins the footer to the bottom of the viewport while scrolling, mirroring sticky table headers. Adds a matching `footer` theme entry to `theme-rui`.

- c30f224: feat(DST-1568): add `error` and `errorMessage` support to `Switch` and `Checkbox`

  When `error` is set, the field is marked invalid and the `errorMessage` is shown in place of the `description`, wired to the input via `aria-describedby`. When both are unset, rendering is unchanged.

  Internally, `Switch` and `Checkbox` now render their `HelpText` inside the RAC field (`SwitchField`/`CheckboxField`), relying on RAC's native `aria-describedby` and `FieldErrorContext` wiring instead of re-plumbing it by hand. No other public API change.

- b6666b4: fix(DST-1621): keep `Accordion` `stickyHeader` pinned when the header has actions

  `Accordion.Header` now accepts an `actions` prop for content shown next to the title, such as buttons. Previously actions were added by wrapping `Accordion.Header` in a layout component, which shrank the sticky header's containing block to the header row so `stickyHeader` could no longer pin the header while scrolling. Passing actions through `actions` keeps the sticky wrapper a direct child of the item, so the header stays pinned together with its actions.

- e5701c4: feat(DST-1634): standardize `Input` trailing-action alignment and make `size="icon"` a public `Button` API.

  The `Input` leading icon is clamped to 16px so it no longer overlaps the placeholder. Every trailing action (clear button, chevron, loading spinner, or a custom icon button) now sits in a control-sized centered box flush to the edge, so its icon aligns at the same inset as the leading icon across `Input`, `SearchField`, `ComboBox`, `Autocomplete`, `TagField`, and `DatePicker`. `Button`'s `size="icon"` is now public and documented as the way to build an icon button, composing with any `variant` (for example `variant="ghost" size="icon"`).

  Migration: `variant="icon"` was never a real Button variant. It silently rendered a default button, so any usage from older docs should switch to `size="icon"` (with a variant, for example `variant="ghost" size="icon"`).

- 306fe23: feat(DST-1643): add a `fullscreen` size to `Dialog`

  `<Dialog size="fullscreen">` fills the viewport (minus a small margin) at every breakpoint, giving content-heavy picks room for search, filters, and a long scrollable list while the title and actions stay fixed. The existing `xsmall`/`small`/`medium`/`large` sizes are unchanged.

- 106821a: feat(DST-990): enrich `<Menu>` with selection visuals, keyboard shortcuts, and dividers

  `<Menu>` gains richer building blocks for advanced menus:

  - **Selected-item visuals.** In `selectionMode="single"` or `"multiple"`, items show a leading checkmark and a highlighted row, aligned like `<ListBox>`. Command menus (no `selectionMode`) render exactly as before.
  - **Keyboard-shortcut hints** via a new shared `<Keyboard>` primitive (a sibling to `<TextValue>` and `<Description>`). It renders a `<kbd>` key-cap on its own and adapts to its container, so inside a `Menu.Item` it becomes a muted, right-aligned hint wired to react-aria's `aria-describedby`.
  - **Dividers.** Drop the shared `<Divider>` between `<Menu.Item>`s to separate groups with a `role="separator"` line.

  **Breaking (`@marigold/system`):** the `Menu` record in the `Theme` type now requires a `keyboard` key. Custom themes implementing `Menu` must add it to keep compiling. All `@marigold/components` additions are backward compatible.

- 3231866: feat(DST-1587): share wheel-to-horizontal-scroll between `Tabs` and `SegmentedControl`

  The wheel handler that lets pointer users without a trackpad reach overflowing `Tabs` is now a shared `useWheelScrollX` hook, and `SegmentedControl` adopts it too. Wheeling vertically over an overflowing `SegmentedControl` track now scrolls it horizontally, matching `Tabs`. No public API change on either component.

- 867f3cc: fix(DST-1573): default `<Page>` and `<Page.Content>` spacing to `regular`

  The `space` prop on `<Page>` and `<Page.Content>` — which controls the vertical rhythm between a page's children (the `<Page.Header>` and the `<Panel>`s/sections below it) — now defaults to `regular` (`spacing(6)`, 24px) instead of `group` (`spacing(12)`, 48px). The previous default produced too much whitespace between sections. Consumers can opt back into the larger gap with `space="group"`.

- b41a3e3: feat(DST-1513): `<Select>`'s `renderValue` now receives a second `details` argument with the selection `count`, and works when options are provided as static `<Select.Option>` children (previously it was silently skipped unless the options came from the `items` prop).

  This makes it easy to summarise a multi-select trigger instead of listing every value, e.g. ``renderValue={(items, { count }) => `${count} selected`}``. The default trigger rendering is unchanged: without `renderValue`, a multi-select still lists the selected values.

- 766a46b: feat(DST-1370): migrate `ContextualHelp`, `SectionMessage`, and `EmptyState` to the slot-configuration pattern

  - `SectionMessage.Title` now renders a semantic heading (`<h3>` by default) instead of a `<div>`, fixing an a11y gap. The level is configurable via the new `headingLevel` prop on `<SectionMessage>`. When a title is present, the container becomes a `role="group"` labelled by the title via `aria-labelledby`.
  - New `<SectionMessage.Description>` sub-component for a short summary between title and content.
  - `ContextualHelp.Title` now uses `slot="title"`, so the popover dialog gets a proper `aria-labelledby`. The title tag changes from `<h3>` to `<h2>` (same as `Dialog.Title`); visual appearance is unchanged.
  - New `<ContextualHelp.Description>` sub-component.
  - The `Theme` type now requires a `description` key on the `SectionMessage` and `ContextualHelp` style records; themes defining styles for these components must add it.
  - `EmptyState`'s `title` now renders as a semantic heading (`<h3>` by default, configurable via the new `headingLevel` prop), and its `description` renders through the `<Description>` primitive (same DOM as before, now sitting 4px below the title to match the description rhythm of the other components). The flat-props API is unchanged.
  - All three roots now also publish a `ButtonContext`, completing the slot-configuration set. It scopes action buttons (e.g. those placed in `SectionMessage.Content`, the `EmptyState` `action`, or `ContextualHelp` content) to a clean baseline so they never inherit a surrounding container's button cascade (such as a `Panel.Header`'s ghost/small look). No variant or positioning is imposed, so existing usage renders unchanged.

### Patch Changes

- 28c4e40: feat(DST-1461): `Accordion` aligns like `Table` inside a bled `Panel`.

  **What changed:**

  - A bled `Panel.Content` / `Panel.CollapsibleContent` now publishes a `--bleed-px` custom property (set to the Panel's `--panel-px`). Non-bled content is unchanged and does not set it.
  - The `default` Accordion `header` and `content` inset themselves by `--bleed-px` (via `--accordion-x-padding`, which falls back to `0px`). So inside a **bled** Panel the item dividers span edge-to-edge while the header/content align with the Panel title.
  - In a bled Panel the full-width header (and its focus ring) is inset off the Panel border by one spacing step, matching `Panel.Collapsible`.

  **Why:**

  Dropping an `<Accordion>` into `<Panel.Content bleed>` now gives full-width item dividers _and_ header/content aligned with the Panel title — the same behavior `Table` already had, with no new Accordion prop or variant.

  **Impact:**

  - Standalone Accordions are unchanged (`--bleed-px` is only set by a bled Panel container, so the inset resolves to `0px`).
  - Accordions inside a **non-bled** `Panel.Content` are also unchanged — the inset stays `0px`, so header/content keep aligning with the dividers as before (no double indent).
  - Only Accordions inside a **bled** Panel gain the inset. The `card` variant is unaffected; it keeps its own `px-4`.

- be0eeb9: style(DST-1586): scale breadcrumb separators with the size variant and emphasize the current page

  The chevron separator now scales with the breadcrumb size (`small`/`default`/
  `large`) instead of rendering at a fixed 16px, so it stays a quiet mark between
  crumbs; gaps tighten on `small` accordingly. The current page reads a tier above
  the trail — medium weight in the `foreground` ink — matching how the sidebar
  marks the active item.

  The `<Breadcrumbs>` chevrons drop their hardcoded `size={16}` prop: the theme's
  `Breadcrumbs` `item` slot now owns the separator size (`[&_svg]:size-*`, which
  wins over the SVG's width/height), so the number in the component was dead and
  misleading. Themes that don't set a separator size fall back to the icon's
  default size.

- 13a1982: feat([DST-1339]): **FileField** gains a `size="small"` compact layout renders as a single-row input-height control (upload button + file list) instead of the full drop-zone, suited for space-constrained forms.
- 9fd4000: feat(DST-1439): give `SectionMessage` a neutral surface with a muted variant border

  `SectionMessage` no longer fills its background with a per-variant tint (`bg-info`, `bg-success`, `bg-warning`, `bg-destructive`). It now sits on a neutral `ui-surface` with neutral title and body text. The severity is carried by a muted per-variant colored border (the accent mixed halfway into the neutral border) plus the colored icon.

  This is a visible design change for every variant. Because the surface stays neutral, standard `<Button>` and `<Link>` actions placed inside read correctly instead of floating on a colored fill. On the old tint the default `<Button>` (variant `secondary`, which has its own `ui-surface` fill) rendered as a foreign chip on the colored container for every variant except error. The muted border sits at the container edge, away from the content, so it signals the variant without touching the actions. The border color is set through `ui-surface`'s `--ui-border-color` hook, which is registered as a non-inheriting custom property, so it stays scoped to the container and does not leak into nested action borders.

  Variants stay distinguishable without relying on color alone through the colored border, the distinct icon shape and color, and the title. The bordered, in-flow treatment keeps an inline message visually distinct from the floating, shadowed `<Toast>`. No API changes.

- f715905: fix(DST-1501): `<Panel p={number}>` now applies padding

  A numeric `p` (e.g. `p={4}`) silently produced no padding: the value was suffixed with `-x`/`-y` and resolved to a non-existent `var(--spacing-4-x)`. A scale value is now applied directly (`calc(var(--spacing) * 4)`) on both axes, matching `px`/`py` and `<Page>`. Named inset tokens are unchanged.

- 0637671: Extract `resolveInsetAxes` helper to centralise inset-padding axis resolution.

  The `p` → `px`/`py` resolution logic (branching on whether the value is a numeric scale or a named token) was copy-pasted across `Page`, `Panel`, and `Card`. This duplication caused the `<Card p={number}>` silent bug (resolving to a non-existent `var(--spacing-4-x)`), the same class of bug that had already been fixed independently in `Panel` (DST-1501) and `Page` (DST-1360).

  - Adds `resolveInsetAxes({ p, px, py, defaultInset })` to `@marigold/system` alongside `createSpacingVar`.
  - Adopts the helper in `Card`, `Panel`, and `Page`, fixing the live `<Card p={number}>` bug as part of the refactor.
  - Fixes the same numeric-`p` bug in `SelectList` (inline, since its conditional-axis pattern differs).

- e686474: chore(DST-1503): Migrate `Checkbox`, `Switch`, and `Radio` off the deprecated react-aria-components single-element exports (`Checkbox`/`Switch`/`Radio`) to the `*Field` + `*Button` composition introduced in `react-aria-components@1.18.0`. This removes the `ts(6385)` deprecation warnings with no change to the public API, behavior, or visual output.
- 50d8339: chore(DST-1517): HelpText renders the shared Description component

  `HelpText` now renders the description through the shared `Description` component
  instead of react-aria's raw `<Text slot="description">`. `Description` is just
  `<Text slot="description">`, so the rendered output and `aria-describedby` wiring
  are unchanged. The win is a single `Description` building block shared by both the
  slot-configuration containers and the form fields, so the two cannot drift apart.
  No names, output, or behaviour change.

- 2fc7b96: refactor(DST-1534): build the `Calendar` year dropdown on react-aria's `CalendarYearPicker`

  The year dropdown now consumes react-aria's `CalendarYearPicker` render-prop (mirroring how the month dropdown already uses `CalendarMonthPicker`), replacing the hand-rolled year list and its localized `aria-label` workaround. This was unblocked by react-aria's June 2026 fix that makes `maxValue` inclusive, so the boundary year is reachable. Unbounded calendars keep the ±20-year window and bounded ranges stay fully reachable at both ends. When only one bound is set, the open side now widens to keep that bound reachable instead of staying at a fixed ±20 years.

- 586ffd1: refactor(DST-1546): replace the bespoke TagGroup "Remove all" wrapper with a plain `<Button>` via a `ButtonContext` cascade

  `TagGroup` now provides a `link`/`small` `ButtonContext` around its internal
  `RemoveAll` render, so the "Remove all" action is a bare Marigold `<Button>`
  instead of the raw react-aria `Button` with hand-rolled link styling. This
  mirrors the cascade pattern already used by `ActionBar` and `Panel.Header`.

  The change is internal-only. `TagGroupRemoveAll` is not part of the public API
  (`TagGroup` renders it itself), the authoring API (`removeAll` / `onRemove`) is
  unchanged, and there is no behavioral or accessibility change.

  The redundant `removeAll` theme style is removed from `Tag.styles.ts` (the
  `link` variant at `size="small"` reproduces it), and the now-unused `removeAll`
  key is dropped from the `Tag` theme type.

- af7767c: chore(DST-1547): move z-index classes out of theme style files into component implementations

  Per the z-index management rule (`CLAUDE.md`), `z-*` utilities belong in component implementations, never in theme `*.styles.ts` files. The local focus/drop/sticky stacking classes for `Calendar`/`RangeCalendar`, `LegacyTable`, `ListBox`, `Table`, `ToggleButton` and `SegmentedControl` have been moved from their `theme-rui` styles into the matching component `className` (via `cn()`), preserving the exact modifiers and important flag. No visual or stacking change.

- 508ec2c: fix(DST-1553): drop the dead `'small' | 'medium' | 'large'` literals from `Tabs` `size`

  The `size` and `variant` props on `Tabs` resolved to nothing after the RUI theme
  size variants were removed (2025-03-04). `size` now accepts a plain `string`
  (matching `Label` and `HelpText`) instead of advertising specific values that no
  theme backs. The props stay in place as theme hooks, so a consumer theme can
  define its own `size`/`variant` variants without the misleading built-in union.

- 018c055: fix(DST-1565): stop the DatePicker and DateRangePicker popover from stretching to the trigger width

  The shared `Popover` forces its width to at least the trigger's via `min-w-(--trigger-width)`. That is right for field dropdowns (Select, ComboBox) whose list should line up with the field, but wrong for a calendar, whose width is its own. A new `matchTriggerWidth` prop (default `true`, so every existing popover is unchanged) lets DatePicker and DateRangePicker opt out, so the calendar sizes to its content instead of the full field width.

- 0e4b915: refactor(DST-1585): drive SegmentedControl's reduced-motion scroll from CSS

  SegmentedControl now gates its selection-reveal scroll animation with the same
  CSS approach as Tabs: the scroll container carries `motion-safe:scroll-smooth`
  and the component's `scrollTo` uses `behavior: 'auto'`, which follows that CSS —
  animating when motion is allowed and jumping instantly under reduced motion.
  This replaces the previous JS `window.matchMedia('(prefers-reduced-motion)')`
  check. Behavior is unchanged; the initial mount reveal stays instant. No API
  change.

- 51484fd: style(DST-1602): drop the removed elevation shadow from SelectionIndicator

  `SelectList`'s `SelectionIndicator` no longer applies `shadow-elevation-border`,
  which is removed from `theme-rui` in the accompanying change. The indicator keeps
  its `border` and surface fill.

- 7605d46: fix(DST-1629): apply a `SelectList` item's `action` slot styling to a trailing Marigold `Button`, `LinkButton`, or `ActionMenu` so the action spans both rows and stays centered. The action slot className was only provided on RAC's `ButtonContext`, which Marigold's `Button` ignores, so the action auto-placed into the title row and stretched it, pushing the description down. The className now flows through the Marigold `ButtonContext` that these components read.
- 40b006e: fix(DST-1630): match the Panel collapsible header caret to the Accordion chevron. It rendered at the default 24px in the foreground color, while Accordion uses a 16px `text-secondary` caret, so the two collapsible patterns looked inconsistent. The Panel caret now renders at 16px and its color is driven by a new themeable `collapsibleIcon` slot (defaulting to `text-secondary` in the RUI theme).
- 5d0b6c0: fix(DST-1632): center the section `Loader` together with its label and give the `Table` drag handle edge spacing.

  The section `Loader` sized its container to a fixed square, so a labelled loader overflowed the box and the section wrapper centered the box instead of the spinner-and-label group. The spinner now carries the fixed size and the container is content-sized, so the whole group centers as one. The `Table` drag cell had no padding, leaving the grip flush against the row edge. It now uses the shared cell edge padding and its column matches the checkbox column width, so the grip lines up with its header and the first cell.

- 199e066: fix(DST-1645): align preset quick-selection rows with the tray nav row on small screens. The preset listbox rows reuse the shared `ListBox` `p-1` focus-ring gutter, which insets them narrower than the full-width nav row. On small screens the list now negates that gutter (`-mx-1`) so rows span the tray edge-to-edge and line up with the nav row, while the gutter still keeps each row's focus outline from being clipped by the list's overflow.
- 40e6b21: fix: stop exposing `style` on `Label`

  `Label` only removed `className` from its react-aria props, leaving `style` in
  the public interface. It now omits both, matching the `className`/`style`
  removal convention used across the design system (e.g. `Description`,
  `TextValue`). Theme the label via `variant`/`size` instead.

- b954ab2: fix(DST-1622): `ProgressCircle` and `Loader` respect a consumer-provided `aria-label` / `aria-labelledby`.

  **What changed:**

  - `ProgressCircle` no longer overwrites a caller's accessible name. The built-in localized "loading" message is now only a fallback, applied solely when the consumer provides neither `aria-label` nor `aria-labelledby`.
  - `Loader` (`BaseLoader`) uses the same fallback: the localized message is applied only when there is no `aria-label`, `aria-labelledby`, or visible `children` label — and it no longer emits a redundant `aria-label` next to a consumer's `aria-labelledby`.
  - A fullscreen `Loader` now stays reliably named: when the consumer supplies their own `aria-labelledby`, the overlay `Dialog` references that element directly instead of the intermediate loader node (the accessible-name spec does not follow a second `aria-labelledby` hop, which otherwise left the modal unnamed).

  **Why:**

  Previously the `aria-label` was set _after_ `{...props}` was spread, so a caller passing `aria-label` (or `aria-labelledby`) had no effect and every progress circle announced the same generic "Loading…" string. This prevented labelling a spinner for its context (e.g. "Sending reminders" in a bulk-action flow).

  **Impact:**

  - Callers that pass no label (e.g. the spinners inside `Button`, `ComboBox`, `SearchInput`) are unchanged — they still get the localized fallback.
  - Callers that pass `aria-label`/`aria-labelledby` now get their own accessible name.

- 2b3e286: fix(ProgressCircle): resolve named `size` tokens to a numeric SVG dimension

  A named `size` token (`default` | `large` | `fit`) was forwarded unchanged to the
  underlying `<SVG>` element, which renders `width`/`height` as `` `${size}px` `` —
  producing invalid attribute values like `width="defaultpx"` and emitting console
  errors. The SVG now resolves named tokens to the pixel dimension of their theme
  `size-*` class (`default` → 80, `large` → 144) for its `width`/`height` attributes
  and stroke-width math, so the stroke stays proportionate and the rendered output is
  unchanged. `fit` is content-sized and has no intrinsic dimension, so it falls back to
  the `<SVG>` default of `24`.

  The stroke-width comparison also switched from a string compare (`size <= '24'`) to a
  numeric one, which additionally fixes multi-digit sizes that were previously
  mis-classified (e.g. `size="100"` computed a `strokeWidth` of `2` instead of `4`).

- be0eeb9: style(DST-1586): remove the overshoot from the sidebar toggle icon animation

  The sidebar toggle icon's panel/chevron animation eased with a spring-like
  overshoot bezier. It now settles on `ease-out-quint`, matching the theme's
  motion register — fast start, smooth stop, no bounce.

- ccd3bb3: fix(DST-1642): keep the Slider thumb from being clipped at the track ends

  The Slider thumb is centered on the track position, so at its min/max values it overhangs the track ends by half its width. Inside a scroll container such as `Drawer.Content` — whose `overflow-y: auto` promotes `overflow-x` to a clipping value — the overhang was sliced off, leaving a half-circle thumb (and it will be clipped unconditionally once `Drawer.Content` gains a `bleed` prop with no horizontal padding). The track is now inset by half the thumb width so the thumb always stays within the Slider's own box, independent of any ancestor padding.

- 0e3971a: `Title` `level` now accepts the string form (`level="2"`) in addition to a
  number, matching `Headline`. The two heading primitives now share one `level`
  type. Non-breaking: existing numeric `level={2}` usage is unaffected.
- 4d44517: fix: make Select and Menu overlay appear above Drawer on small screens

  On small screens, `Select` and `Menu` render their options in a `Tray` (bottom sheet). The `Tray` overlay had `z-40` in the theme while the `Drawer` overlay uses `z-50`, so the tray rendered behind an open drawer and was unreachable.

  Moved the `z-index` from the theme style file into the `TrayModal` component implementation (matching the project's z-index architecture rule), and raised it to `z-50`. Both the `Drawer` and `Tray` portal to `document.body`; at equal z-index, DOM order determines stacking. The `Tray` is always mounted after the `Drawer`, so it correctly appears on top.

- Updated dependencies [d72b30a]
- Updated dependencies [9b613e6]
- Updated dependencies [c20abe3]
- Updated dependencies [d72f464]
- Updated dependencies [0637671]
- Updated dependencies [dd044be]
- Updated dependencies [586ffd1]
- Updated dependencies [8418ee7]
- Updated dependencies [40b006e]
- Updated dependencies [106821a]
- Updated dependencies [766a46b]
  - @marigold/system@18.0.0-beta.4

## 18.0.0-beta.3

### Minor Changes

- 5945653: feat(DST-1460): animated open/close caret in `Accordion.Header`

  `Accordion.Header` now uses the new `MorphCaret` icon, which smoothly animates between the closed (down) and open (up) states by morphing its SVG `d` path. Respects `prefers-reduced-motion`. The unused `ChevronDown` icon has been removed.

- 141a2cc: feat(DST-1373): adopt the slot-configuration pattern in `Card`

  `Card.Header` is now a slot provider: drop a `<Title>` and an optional `<Description>` directly inside it and the header wires up the heading level, id, accessible name, and theme classes automatically. A bare `<Title>` placed directly inside `<Card>` (no `Card.Header` wrapper) is also picked up by the root, so title-only cards can skip the header and still get the right padding and `aria-labelledby` wiring. `<Card>` itself now renders an `<article>` landmark and is automatically labelled by its `<Title>` via `aria-labelledby`, or by an explicit `aria-label`. A new `headingLevel` prop (default `3`) controls the underlying heading tag for the document outline.

  The theme `Card` slot map gains `title` and `description` entries — the typography previously carried on the `header` slot has moved to `title`. Variant text color now flows through a new `--card-accent` CSS custom property, so `master` and `admin` cards pick up the matching accent automatically. Raw `<Stack>` / `<Headline>` composition inside `Card.Header` still renders but does not pick up the slot wiring; prefer `<Title>` / `<Description>` going forward.

- bd45aee: feat(DST-876): add Card usage guidelines

  Renames the `Card.Preview` slot to `Card.Media` across components, theme, and docs. This is a breaking change: consumers using `<Card.Preview>`, the `data-card-preview` selector, or the `preview` theme slot key must migrate to `Card.Media`, `data-card-media`, and the `media` slot key respectively.

  Adds a "Usage" section to the Card docs covering when to use cards, media slot guidance.

- 141a2cc: feat(DST-1480): forward arbitrary HTML attributes on `<Panel>`

  `<Panel>` now extends `HTMLAttributes<HTMLElement>` (minus `className`/`style`) and spreads the remaining props onto its root `<section>`, matching the `<Card>` API. Consumers can now pass `id`, `data-*`, event handlers, and other standard attributes directly to a Panel.

  A consumer-supplied `aria-labelledby` is preserved instead of being overwritten with `undefined` when no `<Title>` is present — the slot-owned `titleId` still wins when a `<Title>` renders. This mirrors the fallback adopted by `Card` in DST-1373.

  [DST-1480](https://reservix.atlassian.net/browse/DST-1480)

- 4d20fb6: feat(DST-1483): remove ActionButton in favor of a slot-aware Button (rename ActionGroup → ButtonGroup)

  The beta-only `<ActionButton>` is removed. `<Button>` is now slot-aware: it adapts
  automatically inside a button container, so you write `<Button>` everywhere instead
  of learning a second button component.
  - `<ActionButton>` is removed. Use `<Button>`; it adapts inside `<ButtonGroup>` and
    `<Panel.Header>`. Opt a button out of the cascade with `slot={null}`.
  - `<ActionGroup>` is renamed to `<ButtonGroup>`, mirroring the existing
    `ToggleButtonGroup → ToggleButtonContext → ToggleButton` trio.
  - A single Marigold-owned `ButtonContext` drives the cascade (replaces
    `ActionButtonContext` + `ActionGroupContext`). RAC's own `ButtonContext`
    (`close`/`increment`/`decrement` slots) is untouched.
  - **Uniform precedence:** a local prop (`variant`, `size`, `disabled`) always wins
    over the container. This drops the former `ActionGroup` `size`-group-wins outlier.
  - `<ButtonGroup>` cascades `variant: 'secondary'` when unset, the same baseline
    as a standalone `<Button>`. Slot-aware parents override it where they want
    lower emphasis: `<Panel.Header>` cascades `variant: 'ghost'` + `size: 'small'`,
    so a labelled header action stays readable. An icon-only action (a bare-icon
    `<Button>`, an `<ActionMenu>` kebab) sets `size="icon"` to render as a square.
  - `<ButtonGroup>` now owns a structural `flex gap-1` layout (orientation-aware), so
    a standalone cluster is spaced correctly — `<ActionGroup>` had no layout of its
    own. A container's positional className (e.g. Panel's `[grid-area:actions]`) still
    rides along and positions the group.
  - Overlays (`Popover`, `Modal`, `Tray`, `Drawer`) reset `ButtonContext` at their
    content root, so a header/group cascade can't leak through the portal into an
    overlay's `slot="close"` or `Dialog.Actions` buttons.
  - `<SelectList.Option>` cascades `variant: 'ghost'` to a nested `<Button>`,
    `<LinkButton>`, or `<ActionMenu>`, so a trailing in-row action reads as
    low-emphasis chrome without an explicit `variant`.

  **Migration**
  - `<ActionButton>` → `<Button>` (its `default` variant maps to `variant="ghost"`).
  - `<ActionGroup>` → `<ButtonGroup>`.
  - `ActionButtonContext` / `ActionGroupContext` → `ButtonContext`.
  - `<ActionMenu>` keeps its public name. Its trigger is now a slot-aware `<Button>`
    that inherits the cascade instead of hardcoding a variant: it renders `secondary`
    on its own (the standalone `<Button>` baseline, matching the pre-unification look)
    and `ghost` inside `<Panel.Header>`, `<SelectList.Option>`, or a `<ButtonGroup>`.
    A `variant` set on the `<ActionMenu>` still wins.

### Patch Changes

- 16bcb56: feat([DST-1395]): **SelectList** horizontal layouts now automatically flip to a vertical stack when the wrapping container is narrower than `40rem` (~640px).
- 75cab86: feat(DST-1286): Panel renders a `data-panel` attribute on its root

  The root `<section>` rendered by `<Panel>` now carries a valueless `data-panel` attribute. External stylesheets and host pages can use it as a stable selector (e.g. `:not(:has([data-panel]))`) to detect whether a Panel is present without depending on Tailwind utility classes.

- 0760ecc: refactor(DST-1374): use `<TextValue>` and `<Description>` for selection-container items

  Consumer-facing JSX in component stories and documentation demos for `<Select>`, `<SelectList>`, `<ListBox>`, `<Menu>`, `<ComboBox>`, and `<Autocomplete>` now composes item content with the `<TextValue>` and `<Description>` primitives instead of hand-written `<Text slot="label">` / `<Text slot="description">`. The primitives are drop-in replacements that render the same RAC `<Text>` with the same default slot values, so rendering, `aria-describedby` wiring, and accessibility are identical.

  `<Menu.Item>` gains first-class `label` and `description` theme slots, mirroring `<SelectList.Option>`. `MenuItem` merges the Marigold theme classNames into RAC's `TextContext` so nested `<TextValue>` / `<Description>` pick up Menu styling without losing RAC's slot wiring. Menu items adopt a two-column grid layout (icon column + content column) so descriptions render below labels; existing plain-text and icon+text menu items are unaffected.

  The `Menu` theme type in `@marigold/system` is extended with required `label` and `description` slot keys. Consumers maintaining a custom theme that overrides `Menu` will need to add these two slots to satisfy the type. `@marigold/theme-rui` is updated accordingly in this release.

  No public API change on `Select.Option`, `SelectList.Option`, `ListBox.Item`, `Menu.Item`, `ComboBox.Option`, or `Autocomplete.Option`.

- 14f1324: fix(DST-1467): make `MorphCaret` SSR-safe

  The shared `reducedMotion` constant in `utils/reducedMotion.ts` sampled `window.matchMedia` at module evaluation, so the server bundle always resolved to `false` while a client with `prefers-reduced-motion: reduce` resolved to `true` — producing a React 19 hydration mismatch (silently absorbed in production, logged as an error in dev). `MorphCaret` now reads the preference via `useReducedMotion()` from `motion/react`, matching `SidebarToggleIcon` and `TrayModal`. The obsolete `utils/reducedMotion.ts` has been removed.

- 431d4dd: fix(DST-1480): only set `aria-labelledby` on Panel when a Title is present

  `<Panel>` previously rendered `aria-labelledby={titleId}` whenever no `aria-label` was given, even if no `<Title>` was present. That left the `<section>` landmark pointing at an id no element carried, producing a broken/empty accessible name.

  The guard now also checks `hasTitle`, so `aria-labelledby` is only applied when a `<Title>` actually renders. This mirrors the stricter guard adopted by `Card` in DST-1373.

  [DST-1480](https://reservix.atlassian.net/browse/DST-1480)

- fc9ffb1: fix(DSTSUP-256): show `cursor-not-allowed` on disabled TagField

  The hidden trigger button inside TagField had `cursor-pointer` hardcoded, so hovering a
  disabled TagField showed the text/caret cursor instead of `not-allowed` — inconsistent with
  Select and ComboBox. Added `disabled:cursor-not-allowed` to the trigger button so the cursor
  now matches the rest of the form components.

- 334688e: chore(DST-1364): migrate `ListBox` item label/description styling off descendant selectors

  `ListBox` now exposes `label` and `description` as first-class theme entries, and `ListBox.Item` injects their classNames into react-aria's `TextContext` (merging rather than replacing, so RAC's `aria-describedby` wiring is preserved) instead of styling `[slot=description]` via a descendant selector on `item`. This also benefits `Select.Option`, `ComboBox.Option`, and `Autocomplete.Option`, which re-export `ListBox.Item`.

  The `Theme` type in `@marigold/system` now requires `label` and `description` keys on the `ListBox` record, so custom themes implementing `ListBox` must add these entries. No public API change in `@marigold/components`; visually identical except `description` now explicitly sets `font-normal` (parity with `SelectList`).

- 334688e: chore: extract shared `useMergedTextSlots` helper for RAC `TextContext` slot styling

  `ListBox.Item` and `SelectList.Option` both merged `label`/`description` theme classNames into react-aria's `TextContext` (spreading the parent slot first to preserve RAC's `aria-describedby` `id`). That accessibility-critical logic — and its `SlottedContextValue` type — now lives in a single `useMergedTextSlots` hook that both consume. No public API or visual change.

- 9cdb389: fix(DST-1464): keep wide content inside `<AppLayout.Main>` from overflowing the viewport. The shell grid uses `grid-cols-[auto_1fr]` and the main grid item defaulted to `min-width: auto`, so any content wider than the available track (most visibly a `<Select selectionMode="multiple">` with several long selected items) pushed the main column past the viewport and added a horizontal scrollbar. Adding `min-w-0` to `AppLayoutMain` lets the `1fr` track actually shrink, and children like `truncate` on the Select trigger can now clip at the right place.
- Updated dependencies [141a2cc]
- Updated dependencies [0760ecc]
- Updated dependencies [4d20fb6]
- Updated dependencies [334688e]
  - @marigold/system@18.0.0-beta.3

## 18.0.0-beta.2

### Major Changes

- 3a62175: feat([DST-1407]): `Drawer` enforces one open at a time.

  Opening a sibling `<Drawer>` while one is already open dismisses the first.
  Applies to desktop and mobile. The dismissed Drawer's `onOpenChange(false)`
  is invoked so controlled-state consumers stay in sync.

  A `<Drawer.Trigger>` nested _inside_ an already-open Drawer is treated as a
  sub-flow: the nested Drawer opens over its parent and the parent stays
  mounted. Dismissing the parent in that situation would also unmount the
  nested trigger and tear down the new Drawer.

  **Migration:** No API change. If a flow relied on multiple simultaneous
  sibling drawers, refactor to a single drawer with switchable content, or
  use `<Modal>` for layered interactions.

### Minor Changes

- d51416c: feat([DST-761]): export `useLandmark` from `@marigold/components`.

  Marigold now re-exports React Aria's `useLandmark` hook (and its `AriaLandmarkRole` / `AriaLandmarkProps` types) so consumers can register custom regions as ARIA landmarks without adding `@react-aria/landmark` as a direct dependency.

  ```tsx
  import { useRef } from 'react';
  import { useLandmark } from '@marigold/components';

  const ref = useRef<HTMLElement>(null);
  const { landmarkProps } = useLandmark(
    { role: 'search', 'aria-label': 'Site search' },
    ref
  );
  ```

  A new accessibility guide on landmarks and a dedicated `useLandmark` reference page have been added to the documentation.

- a59d2dd: fix([DST-1363]): make `<TagGroup>` `errorMessage` render and bridge it to form validation

  `<TagGroup>` accepted `errorMessage` via `<FieldBase>` but never rendered it because RAC's `TagGroup` does not populate `FieldErrorContext`. The internal `<HelpText>` short-circuits on a missing context, so the error path was a silent no-op and `<Form>`-level validation never reached the user.

  Bridges `<TagGroup>` to validation the same way `<SelectList>` does: `useFormValidationState` + `useFormValidation` on a hidden `<select>` (replacing the previous `<input type="checkbox">` shim), with `<FormContext>` inheritance for `validationBehavior`. The shared hidden control lives at `HiddenSelection/` and is now consumed by both `<SelectList>` and `<TagGroup>` so future fixes only happen once.

  New props on `<TagGroup>`: `error`, `required`, `disabled`, `validate`, `validationBehavior`, `form`. Public API normalised to Marigold's convention — `isInvalid` / `isRequired` / `isDisabled` are removed and `onSelectionChange` is renamed to `onChange`. `selectionMode` now defaults to `'multiple'`. `disabled` now propagates to each `<Tag>` via context so interaction is blocked alongside the form-disabled state.

  [DST-1363](https://reservix.atlassian.net/browse/DST-1363)

- 9a407ef: feat([DST-753]): `SectionMessage` exposes an `announce` prop and uses react-aria's `LiveAnnouncer` to notify assistive technology.

  **What changed (DST-753):**
  - `<SectionMessage>` accepts a new `announce?: boolean` prop. When set, the message text is sent to a shared, always-mounted live region maintained by `@react-aria/live-announcer`. Priority is `polite` for `info` / `success` / `warning` and `assertive` for `error`.
  - `announce` defaults to `true` for `variant="error"` and `false` for all other variants, preserving today's behavior for the common error case while letting consumers opt in for confirmations and informational updates.
  - The wrapper element no longer carries `role="alert"` for the error variant. Announcements are now delegated to the singleton live announcer instead.
  - Re-announcing the same message uses the React `key` pattern: pass a changing `key` to force a remount.

  **Why:**

  The previous implementation only announced the `error` variant, and it did so by adding `role="alert"` to a conditionally rendered element. Per the WAI-ARIA spec and MDN guidance, `role="alert"` should be on an element that already exists in the DOM before its content is injected, and it should not contain interactive elements. Marigold's `SectionMessage` violated both constraints (the alert was mounted together with its content, and it can contain close buttons and action links), making announcements unreliable on some screen reader / browser combinations.

  The new implementation uses `@react-aria/live-announcer`, which maintains persistent polite and assertive live regions at the document root. This is the same mechanism used across React Spectrum and avoids the conditional-rendering and interactive-content pitfalls of inline `role="alert"`. It also unifies the API: opt in to announcement for any variant with a single prop.

  **Additional cleanup bundled with this release (beyond DST-753):**
  - **Close button now matches the rest of the system.** The previous theme defined a `close` slot for `SectionMessage` with bespoke overrides (`size-8`, `[&_svg]:size-6`, `text-foreground`, negative margins) that produced a visibly larger close button than every other close button in the design system. The component now renders the shared `<CloseButton>` with no overrides, so it gets the same 16px icon, focus ring, hover-opacity, and rounded-full styling as Dialog, Drawer, etc. The `close` slot has been removed from the `SectionMessage` theme type.
  - **Component cleanup.** Dropped a stale `useButton(props, buttonRef)` call that was applying div-level props to a button, the unused `buttonRef`, and the `{...buttonProps}` spread on `<CloseButton>`. The `Button` inside `CloseButton` already provides all keyboard/press semantics.
  - **Theme variant order normalized.** `info` (the default) is now listed first across the `container`, `content`, and `icon` slots in `theme-rui`, matching the variant table in the docs and the existing `defaultVariants` setting.

  **Docs:**
  - New anatomy SVG matching the Card / Sidebar / SelectList style; title and close button marked as optional, with content rules (no period in title, don't repeat title in body).
  - Two realistic announcement demos: a bulk-archive form (polite, with RAC `validate` and the `key` re-announce pattern) and a server-availability save error (assertive).
  - Added focus-management guidance for dynamic appearance and post-dismiss.
  - Added form-summary placement rule pairing `<SectionMessage>` with field-level validation.
  - Added action constraints (one primary action, verb+noun labels, descriptive link text).
  - Added two-line body rule with a link-out overflow pattern for longer content.
  - Folded the previous Position subsection into Usage; removed redundant Do/Don't tiles; renamed subsections to Dismissal / Actions / Announcements.
  - Drive-by: typo fix in the `feedback-messages` pattern doc.

  **Migration:**
  - Code relying on `getByRole('alert')` or `[role="alert"]` selectors to find rendered `SectionMessage` error nodes needs to be updated. The message text itself is still rendered as before; only the wrapper role is gone.
  - Consumers who previously wrapped a dynamic `<SectionMessage>` in their own `<div role="status">` or `<div aria-live="polite">` can replace that wrapper with `<SectionMessage announce>`.
  - Custom themes that defined a `SectionMessage.close` slot will now see a type error. Remove the slot. Close button styling now flows entirely from the `CloseButton` theme.
  - The SectionMessage's close button is visually smaller after this release (matches every other close button in Marigold). If you previously relied on the larger size, that was an inconsistency, not a feature.

### Patch Changes

- 2a34a64: refactor(DST-1367): Panel adopts the slot-configuration pattern

  `Panel.Header` is now a single `<Provider>` that configures `HeadingContext`, `TextContext`, `ActionButtonContext`, and `ActionGroupContext` for everything nested inside it. Consumers drop slot-aware primitives directly into the header — `<Title>`, `<Description>`, and any of `<ActionButton>`, `<ActionGroup>`, `<ActionMenu>`, `<LinkButton>` — and the Panel injects level, ids, ref wiring, grid-area positioning, and the action cascade via context.

  The compound sub-components that paired with `Panel.Header` are removed because slot-aware role primitives subsume their responsibilities:
  - `<Panel.Title>` → use `<Title>`.
  - `<Panel.Description>` → use `<Description>`.
  - `<Panel.HeaderActions>` → drop the wrapper; the action primitives themselves (`<ActionButton>`, `<ActionGroup>`, `<ActionMenu>`, `<LinkButton>`) land in the actions grid cell via the context className that `Panel.Header` publishes.

  Multiple actions belong inside an `<ActionGroup>` — the cluster claims one cell and renders as a toolbar. A raw `<Button>` inside `Panel.Header` is intentionally _not_ slot-aware: it stays as a footgun so the action primitives are the obvious choice for header chrome.

  `Panel.CollapsibleHeader` adopts the same shape: `<Panel.CollapsibleTitle>` / `<Panel.CollapsibleDescription>` are removed in favour of plain `<Title>` and `<Description>` inside the header. `Panel.CollapsibleHeader` publishes slot-keyed `HeadingContext` and `TextContext` inside its disclosure trigger so the primitives render as spans (matching the heading-inside-button constraint), while the structural `<hN>` semantics come from `Panel.CollapsibleHeader` itself.

  `<Description>` now honours `elementType` from its surrounding `TextContext` slot config. `Panel.Header` delivers `elementType: 'p'` so the description renders as a paragraph; `Panel.CollapsibleHeader` delivers `elementType: 'span'` so it nests cleanly inside the disclosure trigger button. Elsewhere, `<Description>` continues to render as RAC's default `<span>`.

  `<Headline>` now defaults to opting out of any surrounding `HeadingContext` slot config (`slot` defaults to the no-slot opt-out instead of `undefined`). This avoids "A slot prop is required" runtime crashes when a bare `<Headline>` is rendered inside a container that publishes a slot-keyed `HeadingContext` — such as a `<Panel>` that publishes its `title` slot at the root. An explicit `slot` prop on `<Headline>` still overrides the default.

- 61f917f: fix(DST-1447): restore focus to the Tray trigger on close under `prefers-reduced-motion: reduce`. `TrayModal` now skips `AnimatePresence` in that branch and renders a plain RAC `ModalOverlay`, so `FocusScope.restoreFocus` runs synchronously and the trigger reliably regains focus. Users without the preference still hit the same race — a full fix is tracked as follow-up.
- Updated dependencies [9a407ef]
  - @marigold/system@18.0.0-beta.2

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

### Minor Changes

- 727163c: feat([DST-1134]): add `<RangeCalendar>` component (alpha)

  Adds a new `<RangeCalendar>` for selecting a contiguous or non-contiguous date range, built on react-aria's `<RangeCalendar>` with Marigold conventions (`disabled`, `readOnly`, `error`, `dateUnavailable`, `allowsNonContiguousRanges`). Supports up to three side-by-side months via `visibleDuration`, stacking vertically below the `sm` breakpoint; the same responsive stacking now applies to multi-month `<Calendar>` for parity. `description` and `errorMessage` route through `<FieldBase>` so the help/error UI matches the rest of the form-component family (TriangleAlert icon + HelpText container). Ships as an alpha component with a stub docs page under the form section.

  [DST-1134](https://reservix.atlassian.net/browse/DST-1134)

- cc568e3: feat([DST-1429]): `Card` now exposes a `Panel`-aligned padding API.

  **What changed:**
  - `Card` accepts `p` / `px` / `py` props (mutually exclusive `p` vs `px+py`), resolving to CSS custom properties `--card-px` and `--card-py` on the container. Defaults to `square-regular`.
  - A new `space` prop controls the gap between slots, resolving to `--card-gap`. Defaults to `regular`.
  - `Card.Body` and `Card.Footer` accept an opt-in `bleed` prop to skip horizontal padding for tables, media, or full-width action bars.
  - Internally, `Card` switched from CSS grid with `grid-template-areas` to a flex column with `gap-y`. JSX order now determines visual order — place `Card.Preview` first when used.
  - Slot theme styles (`header`, `body`, `footer`) no longer hardcode `px-4` / `py-*`; padding lives in the component layer and is driven by the CSS variables above.
  - `Card.Preview` automatically escapes the container's vertical padding when used as the first or last child via negative margins.

  **Why:**

  Cards previously had no consumer-controllable padding API and no default padding on the container — content rendered as direct children of `<Card>` was visually broken. The new API mirrors `Panel`'s padding model so the two surfaces behave consistently.

  **Migration:**
  - Wrap bare children in `<Card.Body>`. Bare children inside `<Card>` are no longer rendered with horizontal padding; this matches `Panel`'s composition contract.
  - If you used `Card.Preview` for media at the top, keep doing so — it stays edge-to-edge.
  - No changes needed for the canonical composition (`Preview` + `Header` + `Body` + `Footer`).

- 4742e8e: feat([DST-901]): styleProps for `width`, `maxWidth`, `height`, `space`, `spaceX`, `spaceY`, `pr`, `pl`, `pt`, `pb` now accept both numeric scale values (`4`) and their string equivalents (`"4"`). The public types are now declarative (`Scale | Fraction | WidthKeyword`, etc.) instead of being derived from the internal class-name maps.

  Components that previously resolved `width`, `maxWidth`, and `height` via class-name lookup (Form, Calendar, legacy Table column header / select-all cell, Slider, Scrollable, Switch, Grid) now resolve them through CSS custom properties (`createWidthVar` / `createHeightVar`) targeting `--width`, `--max-width`, `--height`. Those variables — along with `--container-width` and `--field-width` already used by `FieldBase` — are registered as non-inheriting (`@property … inherits: false`) in the RUI theme so they cannot leak into descendants.

  `createWidthVar` gained support for the previously missing keywords (`svh`, `lvh`, `dvh`, `px`, `container`), and a new `createHeightVar` helper was added. Both share a common factory and a base keyword set, so they remain trivially in sync.

  The runtime class-name maps `width`, `maxWidth`, `height`, `gapSpace`, `paddingSpace`, `paddingSpaceX`, `paddingSpaceY`, `paddingRight`, `paddingLeft`, `paddingTop`, `paddingBottom` are no longer exported from `@marigold/system`. These were internal utilities consumed only by `@marigold/components`. Use the prop types (`WidthProp`, `HeightProp`, …) and the CSS-var helpers (`createWidthVar`, `createHeightVar`, `createSpacingVar`) instead. The corresponding TypeScript prop types are unchanged.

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

- 8b754f0: feat(DST-1404): add `renderValue` prop to `<Select>` for custom trigger rendering. When provided, the callback receives the selected items and replaces the default trigger render. Useful when the trigger should look different from the option (e.g. avatar plus name in the trigger, avatar plus name plus role in the dropdown). The placeholder still renders when nothing is selected.
- 2ff7bda: feat(DST-1098): persistent idle sort indicator on sortable columns

  `Table.Column` with `allowsSorting` now shows a Lucide `arrow-down-up` icon when the column is sortable but not currently the active sort column. The active ascending/descending icons (`SortAscending` / `SortDescending`) are unchanged.

### Patch Changes

- 566c468: fix([DST-1295]): replace `gap` between `CheckboxGroup` and `RadioGroup` items with per-item padding so the full space between items is clickable. Vertical items now meet the 24px target-size minimum; horizontal spacing keeps visual parity. Standalone `Checkbox` is unaffected.

  Also align the label and icon: switched the inner row layout from `items-center` to `items-start` so the icon stays on the first line when the label wraps. `Radio` labels now use `leading-4` to match `Checkbox`, and `Radio`'s icon-to-label gap moves from an inline `gap-[1ch]` to the theme-driven `gap-x-2` for parity with `Checkbox`.

- 3c6a943: fix([DST-1410]): restore RangeCalendar build by using `createWidthVar` for the width prop. The component still imported the `width` runtime map from `@marigold/system`, which DST-901 removed when it migrated dimension props to CSS variables. This broke `main` for everyone — typecheck, unit tests, and Storybook tests all failed on every open PR. Apply the same migration pattern Calendar already uses: `w-(--width)` className plus `style={createWidthVar('width', width)}`.

  [DST-1410](https://reservix.atlassian.net/browse/DST-1410)

- 496a9f2: fix(FieldBase): forward `isInvalid`, `isRequired`, and `isDisabled` to RAC components passed via `as`

  When `FieldBase` renders through a React Aria Components element (e.g. `as={RACComponent}`), validation props are now forwarded so the underlying RAC element receives them. Plain DOM elements continue to skip these props to avoid unknown attribute warnings.

- 5744bbf: feat([DST-1396]): mobile-optimized pagination layout

  `Pagination` now hides the numbered page buttons on small viewports (`max-sm`) and spreads the previous/next navigation buttons across the full width using `justify-between`. This produces a cleaner, touch-friendly pagination on mobile while preserving the full layout on larger screens.

- 2d9d6fd: feat(DST-1366): introduce slot-configurable primitives

  Adds three text-bearing role primitives — `Title`, `Description`, `TextValue` — and three action primitives — `ActionButton`, `ActionGroup`, `ActionMenu` — that participate in slot-keyed context. Text/heading slots use React Aria's `HeadingContext` / `TextContext` directly; action slots use Marigold-owned contexts (`ActionButtonContext`, `ActionGroupContext`, `ActionMenuContext`) consumed via `useContextProps`.

  `Title` wraps RAC's `<Heading>` with `slot="title"` and `level={2}` as defaults, both overridable by `HeadingContext`. The `level` precedence is default ← context ← local, so a container can publish `{ level: 4 }` and drive a stretch of nested `<Title>`s to `<h4>` without each call site setting it. `Description` and `TextValue` forward straight to RAC's `<Text>` with `slot="description"` and `slot="label"` defaults respectively, letting `<Text>` consume `TextContext` on its own. None of the three carry typography props. Styling cascades from the surrounding container (or selection item) via `HeadingContext` / `TextContext`. Consumers drop these into containers without any `slot` wiring. The container provides level, layout (e.g. a grid area), size, variant, color, and any other styling through a single `Provider`.

  `ActionGroup` is its own top-level component (own folder, own docs page, own Storybook entry) — there is no `ActionButton.Group` compound. It cascades `size`, `variant`, and `disabled` to nested `<ActionButton>`, `<LinkButton>`, and `<ActionMenu>` triggers via `ActionGroupContext`, with explicit per-prop precedence:
  - `size`: group wins (visual uniformity within a cluster).
  - `variant`: local wins (so a single destructive action can sit inside an otherwise uniform group).
  - `disabled`: local wins; the group provides the default. Writing `disabled={false}` on a child re-enables it inside an otherwise-disabled group.

  `ActionMenu` is rebuilt to compose its own `MenuTrigger` + `<ActionButton>` + `Popover` / `Tray` + RAC `Menu` rather than delegating to Marigold's `Menu`. The trigger uses `<ActionButton>` so an outer `ActionButtonContext` cascades to it. Marigold's `Menu` is untouched.

  `LinkButton` is now slot-aware: it picks up `ActionButtonContext` and `ActionGroupContext` so a navigating action can sit alongside `<ActionButton>` inside an `<ActionGroup>` and inherit the same cascade. A `destructive-ghost` variant is added to match `<ActionButton>`. Context is consumed read-only (via `useSlottedContext`) to sidestep the anchor/button ref-type mismatch that `useContextProps` would have created. The read-only consumption now also absorbs `className` from `ActionButtonContext` (mirroring `<ActionButton>`'s `useContextProps`-driven className merge) so positional classes published by a parent container — e.g. a grid-area class injected via `ActionButtonContext` — reach the rendered anchor. This lets `<LinkButton>` participate in container-driven layouts the same way `<ActionButton>` does.

  The container-driven layout pattern this enables comes with a corresponding convention: **positional `className` flows through slot contexts and is absorbed at the first layout boundary**. `<ActionGroup>` enforces the convention at its own boundary by scrubbing `ActionButtonContext` for its descendants — it republishes an empty value so nested `<ActionButton>`s and `<LinkButton>`s do not individually re-claim a positional class that was meant for the group as a whole. Cascading props (`size`, `variant`, `disabled`) still reach the children via `ActionGroupContext`, which they read independently. This convention scales to every future container that adopts the slot-configuration pattern.

  `<ActionBar>`'s legacy top-level `ActionButton` slot is internalized and re-exposed as `ActionBar.Button`. Existing consumers that already use `<ActionBar.Button>` are unaffected.

  Typography prep: `Headline` exports `HeadlineSize`, `Text` exports `TextSize` and `TextVariant`. The aliases aren't yet consumed by other primitives, but exposing them now lets a future typography-token PR replace runtime classes without rewriting consumer-facing prop types.

- Updated dependencies [727163c]
- Updated dependencies [4742e8e]
- Updated dependencies [2d9d6fd]
  - @marigold/system@18.0.0-beta.1

## 18.0.0-beta.0

### Major Changes

- 326f707: feat(AppLayout): switch to page-level scroll

  `AppLayout` no longer owns an interior scroll container. The document
  (`<html>`/`<body>`) scrolls the whole page; the sidebar sticks via
  `position: sticky` and the top header stays pinned through
  `TopNavigation`'s own sticky positioning.

  **Why page-level scroll**
  - **Mobile URL bar collapses on scroll.** With interior scroll, Safari
    and Chrome mobile keep the URL bar expanded forever, wasting ~8% of
    the screen. Only document scroll lets the browser hide it.
  - **Pull-to-refresh works.** Interior scroll disables it.
  - **Browser scroll restoration** on back/forward only works reliably
    for the document, not interior containers. Interior scroll produces
    subtle "lost scroll position" bugs.
  - **`Cmd+F` find-in-page** scrolls the document, not an interior
    container, so matches outside the viewport scroll into view
    correctly.
  - **Anchor links (`#section`), iOS status-bar tap (scroll-to-top) and
    native keyboard nav** (`PgUp`/`PgDn`/`Space`/`Home`/`End`) all
    behave predictably.
  - **`IntersectionObserver` with default root, scroll-snap, sticky
    elements, `scroll-margin-top`** — all simpler when there is one
    scroll container.

  **Breaking changes**
  - Code reading `mainRef.current.scrollTop` (or similar) will no
    longer see user scroll. Read `window.scrollY` /
    `document.documentElement.scrollTop` instead.
  - Styles assuming a fixed-height main region (`height: 100%` on
    direct children of `<AppLayout.Main>`, for example) will no
    longer be bounded by the viewport. Use `min-h-dvh` or remove the
    constraint.

  **Known trade-offs**
  - Pure app-shell look via `position: sticky` can flicker on iOS
    Safari momentum scroll. Cosmetic, usually acceptable.
  - Sticky elements may show a brief re-paint when overlays close.
    Not a correctness bug.

- f629319: refactor([DST-1283]): **Breaking Change** — Remove `<Multiselect>` (and the `react-select` dependency) from `@marigold/components`.

  Use `<TagField>` instead.

- cddcfd3: fix(DST-1353): remove `width="fit"` from Select, ComboBox, and Autocomplete

  **BREAKING CHANGE:** The `fit` value for the `width` prop is no longer accepted on `Select`, `ComboBox`, and `Autocomplete`. These components use a popover with virtualized rendering, where the react-aria Virtualizer controls item sizing and ignores CSS layout. This caused dropdown content to be clipped when `width="fit"` was used. Affected usages should switch to an explicit width value instead.

- 00d93c8: feat(DST-1246): update Switch component layout and sizing to align with Checkbox and Radio

  The Switch component previously rendered its label on the left and toggle on the right, which was inconsistent with Checkbox and Radio where the control sits on the left. When used together in forms, this created a visually misaligned layout.

  **Layout**: Toggle now renders before the label (control on the left, label on the right), matching Checkbox and Radio. This ensures consistent visual alignment when Switch is used alongside other boolean controls in form layouts.

  **Sizing**: Reduced the default track size from 24x40px to 16x28px and thumb from 20px to 12px. This brings the Switch closer in visual weight to Checkbox/Radio (16px), making it fit better in the flow of forms.

  **Settings variant**: A new `variant="settings"` mirrors the default layout — label and description on the left, toggle on the far right. This is the common pattern used on settings/preferences pages. The variant is propagated to `BooleanField` so that grid columns and description placement adjust accordingly.

  **Description support**: Switch now accepts a `description` prop (help text rendered below the control), matching Checkbox's existing support. The description text aligns with the label text using CSS grid + subgrid, automatically adapting to any control size without hardcoded padding. Properly wired with `aria-describedby` for accessibility.

  **Form support**: The `name` prop passes through to the underlying input for HTML form submission.

  **Shared BooleanField**: Extracted a reusable `BooleanField` wrapper used by both Checkbox and Switch for consistent description rendering and `aria-describedby` wiring. Uses CSS grid with subgrid to align description text with label text across both components.

  ## Breaking changes

  ### Restoring the old Switch behavior

  The default Switch layout has changed: the toggle is now on the **left** and the label on the **right** (previously reversed). If you need the old layout (label left, toggle right), use the new `variant="settings"`:

  ```diff
  - <Switch label="Wi-Fi" />
  + <Switch label="Wi-Fi" variant="settings" />
  ```

  The `size="large"` prop has been removed. The default size is now smaller (16x28px track). There is no built-in way to get the old large dimensions (24x40px track) — if needed, create a custom size variant in your theme's `Switch.styles.ts`.

  ### Custom theme migration

  This release introduces a new required theme component `BooleanField` and changes the layout model of the `Checkbox` and `Switch` container slots from flexbox to CSS grid. **Custom themes must be updated or Checkbox/Switch will throw a runtime error.**

  ### 1. Add `BooleanField` to your theme (required)

  `BooleanField` is a new multi-slot theme component used internally by both `Checkbox` and `Switch` to render descriptions. If your theme does not include it, any `Checkbox` or `Switch` with a `description` prop will throw:

  ```
  Error: Component "BooleanField" is missing styles in the current theme.
  ```

  Add the following to your theme's component styles:

  ```ts
  import { cva } from '@marigold/system';

  export const BooleanField = {
    container: cva({
      base: 'grid gap-x-2',
      variants: {
        variant: {
          default: 'grid-cols-[auto_1fr]',
          settings: 'grid-cols-[1fr_auto]',
        },
      },
      defaultVariants: { variant: 'default' },
    }),
    description: cva({
      base: 'mt-0.5',
      variants: {
        variant: {
          default: 'col-start-2',
          settings: 'col-start-1',
        },
      },
      defaultVariants: { variant: 'default' },
    }),
  };
  ```

  - `container`: Defines the 2-column grid layout wrapping the control and its description. The `default` variant uses `grid-cols-[auto_1fr]` (control left, label right). The `settings` variant uses `grid-cols-[1fr_auto]` (label left, control right).
  - `description`: Styles the description text wrapper. Placed under the label column via `col-start-2` (default) or `col-start-1` (settings). `mt-0.5` adds vertical spacing between the label row and description.

  Then export it from your theme's component index file:

  ```ts
  export { BooleanField } from './BooleanField.styles';
  ```

  ### 2. Update `Checkbox` container slot (required if customized)

  The `Checkbox` container slot changed from flexbox to CSS grid with conditional subgrid support:

  **Before:**

  ```ts
  container: cva({ base: 'cursor-pointer read-only:cursor-default gap-2' }),
  ```

  **After:**

  ```ts
  container: cva({
    base: [
      'grid grid-cols-[auto_1fr] gap-x-2 items-center',
      'cursor-pointer read-only:cursor-default',
      'group-data-[booleanfield]/booleanfield:grid-cols-subgrid group-data-[booleanfield]/booleanfield:col-span-full',
    ],
  }),
  ```

  Key changes:
  - `gap-2` changed to `gap-x-2` (column gap only, since row gap is now handled by `BooleanField.description`)
  - `grid grid-cols-[auto_1fr] items-center` replaces the `flex items-center` that was previously hardcoded in the component
  - `group-data-[booleanfield]/booleanfield:grid-cols-subgrid` and `group-data-[booleanfield]/booleanfield:col-span-full` enable subgrid when inside a `BooleanField` wrapper, so the description aligns with the label

  ### 3. Update `Switch` container slot (required if customized)

  The `Switch` container slot also changed from minimal styles to CSS grid with subgrid:

  **Before:**

  ```ts
  container: cva({
    base: 'disabled:cursor-not-allowed disabled:text-disabled-foreground',
  }),
  ```

  **After:**

  ```ts
  container: cva({
    base: [
      'grid gap-x-2 items-center',
      'disabled:cursor-not-allowed disabled:text-disabled-foreground',
      'group-data-booleanfield/booleanfield:grid-cols-subgrid group-data-booleanfield/booleanfield:col-span-full',
    ],
    variants: {
      variant: {
        default: 'grid-cols-[auto_1fr]',
        settings: 'grid-cols-[1fr_auto]',
      },
    },
    defaultVariants: { variant: 'default' },
  }),
  ```

  Key changes:
  - Added `grid gap-x-2 items-center` (replaces `flex items-center gap-2` that was previously hardcoded in the component)
  - Grid columns moved to `variant` to support both default and settings layouts
  - Added subgrid support for BooleanField integration

- 724f0ce: refa([DST-1162]): **Breaking changes**: The `Card` component has been refactored into a compound component pattern.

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

- 62cca29: refa([DST-1281]): **Breaking change**: `<Tooltip>` no longer accepts `open`. Controlled visibility is only supported on `<Tooltip.Trigger>` (`open` / `onOpenChange`). Removes the internal React context that previously forwarded `open` from `<Tooltip>` to the trigger.

### Minor Changes

- 6587493: refa([DST-1298]): Refactor Divider component: API, styling, and docs

  We fixed the vertical orientation of the divider, which previously didn't work.
  Added new Divider stories and updated the Divider docs.

- 93f9ef1: feat(DST-1257): add universal `none` spacing token
  - Introduce `NoSpacingToken = 'none'` shared across all spacing token families
  - Add `'none'` to `SpacingTokens`, `PaddingSpacingTokens`, and `InsetSpacingTokens`
  - Add `--spacing-none: --spacing(0)` CSS custom property to the theme

  `'none'` now works wherever a spacing token is accepted: `Stack`/`Inline` gap (`space="none"`), `Inset` axis padding (`spaceX="none"` / `spaceY="none"`), and `Inset` recipes (`space="none"`) — useful for wrappers that should render without adding any spacing (e.g. an edge-to-edge `Table` inside a containing component).

- 8326bf7: feat(DST-1326): introduce `Panel.CollapsibleHeader`, `Panel.CollapsibleTitle`, and `Panel.CollapsibleDescription`. The collapsible mirrors `Panel.Header` — a header wrapper with a title plus an optional description — and the whole visual surface is a single click target: title and description render as spans inside the trigger `<button>`, with the accessible name wired via `aria-labelledby` and the description via `aria-describedby`. The chevron icon uses a reusable `MorphCaret` that animates via SVG path morphing (honours `prefers-reduced-motion`).
- e33a1e7: feat(DST-1322): add `current` prop to `Sidebar.Nav` for automatic active item detection

  `Sidebar.Nav` now accepts a `current` prop that resolves the active leaf automatically — pass the current pathname (string) for smart segment-aware matching, or a predicate `(href, key) => boolean` for full control. Removes the per-item `active={pathname === '/...'}` boilerplate. The per-item `active` prop on `Sidebar.Item` still works as a local override.

### Patch Changes

- b7c132d: fix(DST-1354): restore collapsing `Table.EditableCell` edit trigger

  The overlay/ring affordance introduced in #5250 (DST-1275) did not read as editable in user testing: sighted users did not associate the hover ring with inline editing, and there was no discoverable trigger for keyboard or touch. This change reverts that approach and restores the explicit pencil edit button.

  The trigger collapses to zero layout space at rest (`w-0 overflow-hidden`) and expands on row hover or keyboard focus, so static layout remains clean while the affordance is discoverable the moment the user interacts with the row. When expanded, the wrapper switches to `overflow-visible` so the button's focus outline is not clipped. The cell itself stays clickable as a touch target. Enabled editable cells always truncate their content to stay aligned with column headers and match the single-line editing controls; disabled cells behave like a regular `Table.Cell`.

- f16b887: fix(DST-1352): use correct outline for focus + error state in compound fields
- bfea9df: `Panel.Title` may now be used as a direct child of `Panel` when the Panel has only a title (no description, no actions) — `Panel.Header` is the layout wrapper for title + description + actions, but a title-only Panel doesn't need it. Accessibility (`aria-labelledby`) and horizontal panel padding still resolve correctly. `Panel.Description` and `Panel.HeaderActions` continue to require a `Panel.Header` wrapper. No change to existing usages.
- 8326bf7: test(DST-1329): add comprehensive unit and play-test coverage for `Panel` and its sub-components (Header, Title, Description, HeaderActions, Content, Footer, Collapsible, CollapsibleHeader, CollapsibleTitle, CollapsibleDescription, CollapsibleContent, Context). No runtime changes.
- 1cac70d: docs: improve `AutoTypeTable` prop rendering

  Centralizes the display of design-system aliases in the component docs'
  prop tables. Props whose types reference aliases from `@marigold/system`
  or `@marigold/types` (e.g. `SpacingTokens`, `Scale`, `WidthProp`,
  `NonZeroPercentage`) now render with a meaningful summary in the main
  cell **and** the full list of resolvable literal values on row expand —
  instead of a wall of literals in the cell and a redundant alias name on
  expand.

  Before:
  - Cell: `SpacingTokens<Tokens>` (a fabricated generic, inconsistent across components)
  - Expand: `SpacingTokens | Scale | undefined` (same alias names, no new info)

  After:
  - Cell: `SpacingTokens | Scale` (accurate, derived from the real type)
  - Expand: `"96" | "80" | ... | "tight" | "related" | 0` (every concrete value)

  Under the hood this replaces 27 per-prop `@remarks \`TypeName\``JSDoc
overrides with a single fumadocs-typescript transform in the docs site,
so future components pick up the same behavior automatically. A`@remarks` tag on a prop still wins as an escape hatch.

  `Multiselect.width` and `ComboBox.width` now use `WidthProp['width']`
  directly instead of `FieldBaseProps<'label'>['width']` — structurally
  identical, no runtime change.

- c2a1c72: fix: apply `alignX` from `Table.Column` to first column cells

  `TableCellContent` used a truthy check on `columnIndex`, causing it to skip the `alignX` lookup when `columnIndex` was `0` (first column). Replaced with a nullish check so all columns correctly inherit their alignment.

- de34b15: chore(deps): update `react-aria-components`, `@react-aria/*`, `@react-stately/*`, `@react-types/*`, and `@internationalized/*` packages to their latest versions.
- 04111ca: fix(DST-1355): widen `variant` and `size` prop types on `Loader` and `ProgressCircle` to accept arbitrary strings via `| (string & {})`. Matches the pattern already used by `Button`, `Panel`, and other components, and lets consumer themes register their own variant/size tokens without TypeScript errors while preserving IDE autocomplete for the built-in RUI values.
- Updated dependencies [adb8a18]
- Updated dependencies [f629319]
- Updated dependencies [93f9ef1]
- Updated dependencies [8326bf7]
- Updated dependencies [20a42b0]
- Updated dependencies [724f0ce]
- Updated dependencies [de34b15]
  - @marigold/system@18.0.0-beta.0

## 17.9.1

### Patch Changes

- 76fca24: fix(DSTSUP-267): `FileField` appends files across selections when `multiple` is set

  Previously, when `multiple` was set, selecting or dropping files in a second interaction replaced the existing selection instead of adding to it — only files chosen in a single action were kept. `FileField` now accumulates files across separate selections and drops, de-duplicating identical files (matched by name, size, and last-modified time). Behavior with `multiple` unset is unchanged: the latest single file still wins.
  - @marigold/system@17.9.1

## 17.9.0

### Minor Changes

- ed2d9ae: feat(DST-1551): add `DateRangePicker` component

  New `<DateRangePicker>` lets users enter or select a start–end date range through a single field, mirroring `<DatePicker>`'s API and behaviour. Two date inputs (`start`/`end`) sit in one field group with a calendar button that opens a `<RangeCalendar>` in a popover on desktop and a tray on small screens. Supports per-input paste (ISO/EU/US formats), `granularity` (inline time segments), `visibleDuration` (up to three months), and the usual Marigold field props (`disabled`, `readOnly`, `required`, `error`, `errorMessage`, `description`, `minValue`, `maxValue`, `dateUnavailable`, `width`, `variant`, `size`). Adds a matching `DateRangePicker` theme entry to `theme-rui`.

### Patch Changes

- e686474: chore(DST-1503): Migrate `Checkbox`, `Switch`, and `Radio` off the deprecated react-aria-components single-element exports (`Checkbox`/`Switch`/`Radio`) to the `*Field` + `*Button` composition introduced in `react-aria-components@1.18.0`. This removes the `ts(6385)` deprecation warnings with no change to the public API, behavior, or visual output.
- 2fc7b96: refactor(DST-1534): build the `Calendar` year dropdown on react-aria's `CalendarYearPicker`

  The year dropdown now consumes react-aria's `CalendarYearPicker` render-prop (mirroring how the month dropdown already uses `CalendarMonthPicker`), replacing the hand-rolled year list and its localized `aria-label` workaround. This was unblocked by react-aria's June 2026 fix that makes `maxValue` inclusive, so the boundary year is reachable. Unbounded calendars keep the ±20-year window and bounded ranges stay fully reachable at both ends. When only one bound is set, the open side now widens to keep that bound reachable instead of staying at a fixed ±20 years.

- 508ec2c: fix(DST-1553): drop the dead `'small' | 'medium' | 'large'` literals from `Tabs` `size`

  The `size` and `variant` props on `Tabs` resolved to nothing after the RUI theme
  size variants were removed (2025-03-04). `size` now accepts a plain `string`
  (matching `Label` and `HelpText`) instead of advertising specific values that no
  theme backs. The props stay in place as theme hooks, so a consumer theme can
  define its own `size`/`variant` variants without the misleading built-in union.

- 4d44517: fix: make Select and Menu overlay appear above Drawer on small screens

  On small screens, `Select` and `Menu` render their options in a `Tray` (bottom sheet). The `Tray` overlay had `z-40` in the theme while the `Drawer` overlay uses `z-50`, so the tray rendered behind an open drawer and was unreachable.

  Moved the `z-index` from the theme style file into the `TrayModal` component implementation (matching the project's z-index architecture rule), and raised it to `z-50`. Both the `Drawer` and `Tray` portal to `document.body`; at equal z-index, DOM order determines stacking. The `Tray` is always mounted after the `Drawer`, so it correctly appears on top.
  - @marigold/system@17.9.0

## 17.8.0

### Minor Changes

- bdda185: build(DST-1315): unbundle the build output for tree-shaking

  `@marigold/components` previously shipped its entire ESM build as a single concatenated barrel (`index.mjs` re-exporting 74+ components). Because every export lived in one module, bundlers could not statically prove which parts were unused, so importing a single leaf component (e.g. `Stack`) pulled in essentially the whole library. On rspack this meant ~57 kB (≈82% of the lib) for a `Stack + Text + Card` import.

  The build now emits **one file per source module** (`unbundle: true`, the `preserveModules` equivalent) while keeping the `.` barrel import fully backward compatible. Consumer bundlers (rspack, vite, esbuild) can now drop unused components: the same `Stack + Text + Card` import drops to **~0.8 kB**, and a single `Button` import drops from ~57 kB to **~1.7 kB**.

  ### Why a build flag alone wasn't enough (source changes explained)

  Flipping `unbundle: true` is necessary but not sufficient. The old single-barrel build **concatenated every module into one file**, which hid problems that only matter once each module stands on its own and a bundler starts deciding, per module, what it can safely drop. `unbundle` exposed those problems, so the following source changes were required to make tree-shaking actually work — without them the flag delivers little or no benefit:
  - **Toast queue: removed a module-scope side effect.** `ToastProvider` exported `const queue = new ToastQueue(...)` at module top level. That constructor runs the moment the module is imported and touches `document` (view-transition setup). The package declares `sideEffects: false`, which tells bundlers "importing any module here does nothing observable, so unused ones are safe to delete." A top-level `new` that touches `document` directly contradicts that promise: it's a real side effect on import, it can break SSR, and it makes the `sideEffects: false` claim dishonest (risking either dropped-needed-code or kept-unneeded-code depending on the bundler). Fix: construct the queue lazily on first use via `getToastQueue()`, keeping the singleton but making the module genuinely side-effect-free. (Tests, stories, and `ToastProvider` were updated to call `getToastQueue()`.)
  - **`motion`: switched off the non-shakeable `motion` proxy.** `import { motion } from 'motion/react'` pulls motion's entire feature set, and the `motion.*` proxy is by design not tree-shakeable — referencing `motion.div` drags in the whole renderer (~34 kB). In the old concatenated barrel this cost was paid once and amortized across the whole library, so it was easy to miss. Under `unbundle`, that cost attaches to **each** module that imports `motion` (`ActionBar`, `Tabs`, `Tray`), so importing any one of them would re-pull motion's full bundle — defeating the point. Fix: use the lightweight `m` components from `motion/react-m` (tiny core, no features) and load the `domMax` feature set through a `LazyMotion` boundary via a dynamic `import()` of a local module (`motionFeatures.ts`), so bundlers split it into its own async chunk that only loads when an animated component actually renders. (The dynamic import targets a _local_ file rather than `motion/react` directly because importing the dep dynamically made vite's optimizer re-bundle mid-run and drop named exports during tests.)
  - **`hooks` barrel: replaced `export *` with explicit named re-exports.** `export * from './hooks'` forces a bundler to pull in and consider the entire namespace of the re-exported module; explicit named re-exports let it trace precisely which symbols are reachable. Minor on its own, but `export *` chains are a classic way to silently anchor unused code.
  - **`react-select`: externalized and declared as a dependency.** Under `unbundle`, rolldown copies any non-externalized dependency into the output per-importing-module. `react-select` (~2 MB with `@emotion`) was being **bundled into the dist without even being a declared dependency** — invisible in the old barrel, but under unbundle it bloated every chunk that referenced it. Fix: mark it `external` in `tsdown.config.ts` and add it to `dependencies` so it resolves transitively at install time. It's used only by the deprecated `Multiselect`; drop both together in the next major.
  - **Test/mock updates that follow the source changes.** `Tray.test.tsx`'s `vi.mock('motion/react')` had to gain `LazyMotion`/`domMax`, plus a new `vi.mock('motion/react-m')` providing `create`, because `TrayModal` now imports `create` from `motion/react-m`. `Toast.test.tsx`/`Toast.stories.tsx` switched from the removed module-level `queue` export to `getToastQueue()`.
  - **A `size-limit` budget gate** (`pnpm --filter @marigold/components size`, run in CI) was added so these wins don't silently regress — e.g. someone re-introducing a `motion` proxy import or a module-scope side effect.

  No public API changes: all imports from `@marigold/components` continue to work exactly as before.

### Patch Changes

- a609642: chore(DST-1512): import `I18nProvider` from `react-aria-components` in remaining stories/tests/demos

  Follow-up to DST-1505. Migrates the remaining `I18nProvider` imports off the `@react-aria/i18n` shell package to stay consistent with the RAC-first principle (import an API from `react-aria-components` whenever it re-exports it, so provider and consumers share one `I18nContext`). Component stories/tests now import from `react-aria-components/I18nProvider`, and docs demos use the public `@marigold/components` export. The `packages/system` formatter tests intentionally stay on `@react-aria/i18n`, because the formatters under test read locale from that package directly and `packages/system` does not depend on `react-aria-components`.

- 60b6e03: fix(DST-1507): make `Table.EditableCell` inline editing work after SSR hydration

  In a server-rendered app (for example Next.js), editable cells were inert after hydration: clicking a cell did not open its inline editor until an unrelated re-render (such as a window resize) happened to occur. React Aria builds the table collection in a separate render pass, and the editing state previously lived in that build pass, so the rendered cell content stayed bound to the server pass's closures and never reconnected to the live component after hydration. The editing state and overlay now live in an inner component rendered inside the `Cell`, i.e. in the collection's content pass, so interaction reconnects on its own after hydration (the same structure React Spectrum's S2 `TableView` uses).
  - @marigold/system@17.8.0

## 17.7.0

### Minor Changes

- f4608c6: feat(DSTSUP-262): add `large` size to Dialog for wider layouts

  `Dialog` (and `ConfirmationDialog`, which inherits the prop) now accepts `size="large"`, which sets the dialog width to `1024px` — matching the Tailwind `lg` breakpoint. Use it for content that doesn't fit the previous `medium` cap of `768px`, e.g. multi-month calendars or wider forms. The existing `min()` width formula keeps the dialog viewport-safe on smaller screens.

- e0d5c7b: feat(DST-1500): default auto-dismiss timeout for toasts

  `addToast` now applies a default `timeout` based on `variant` when none is given: `success`, `info` and the default variant auto-dismiss after 5000ms, while `warning` and `error` stay until dismissed. Pass an explicit `timeout` to override it (values are clamped up to a 5000ms minimum), or `timeout: 0` to keep a toast on screen until it is manually dismissed.

  Behavior change: `success`, `info` and default toasts that previously stayed until dismissed now auto-dismiss after 5 seconds. Pass `timeout: 0` to restore the old behavior.

### Patch Changes

- a6a1cb3: fix(DSTSUP-260): `Pagination` follows the controlled `page` prop after mount

  Previously the `page` prop only seeded internal state, so external updates (e.g. resetting to page 1 on a filter change) were ignored — the page indicator and the accessible `<nav>` label kept showing the stale page. `Pagination` now uses `useControlledState` from react-stately: when `page` is set, it is the single source of truth and `onChange` reports requested page changes; `defaultPage` remains the uncontrolled initial value. As part of this, `onChange` no longer fires when the active page is selected again, and the reset-to-page-1 behavior on `pageSize` changes only triggers when `pageSize` actually changed.

- 4242aa1: fix(DST-1505): re-export `I18nProvider` from `react-aria-components` to prevent locale context splits

  `I18nProvider` was re-exported from `@react-aria/i18n`, which resolves `react-aria` via a caret range while `react-aria-components` pins it exactly. A consumer's lockfile can therefore install two `react-aria` copies, splitting the `I18nContext`: the locale set through Marigold's `I18nProvider` landed in one copy's context while the react-aria-components rendering Marigold's UI read the other — silently falling back to the default locale for aria labels, date/number formatting, and RTL detection.

  Re-exporting `I18nProvider` from `react-aria-components` makes provider and consumers share one context by construction, regardless of how the lockfile resolves `react-aria`. Same failure class as the mobile `Select` tray bug (DSTSUP-261).

- da46e58: fix(DSTSUP-261): make `Tray` immune to a split react-aria `HiddenContext` (mobile `Select` tray selecting nothing)

  On a touch/mobile viewport, `Select` (and other components that fall back to a `Tray`) could open an empty bottom sheet next to the real one: tapping an option selected nothing, the trigger kept showing the placeholder, and the page was left `inert` until reload.

  Root cause was a dependency-resolution split, not component logic. `Tray` guards the collection hidden pass with `useIsHidden()` from `@react-aria/collections` (which depends on `react-aria` via a caret range), while `react-aria-components` pins `react-aria` exactly and its `Select` (a `createHideableComponent`) sets the `HiddenContext` from its own copy. Both read that context from `react-aria/private/collections/Hidden`, so they only agree when `react-aria` resolves to a single version. When a consumer's lockfile resolves the two edges to different `react-aria` generations, the guard reads a context the collection renderer never sets: it never fires, a duplicate (empty) tray modal leaks into the DOM, and the two modals `inert` each other so options are no longer hit-testable.

  `Tray` now verifies the hidden pass through the DOM as well: react-aria renders the hidden pass into a `<template>` element, whose content lives in a detached `DocumentFragment`. A hidden probe element rendered alongside the modal is therefore never connected to the document during the hidden pass, and the tray skips mounting its modal whenever the probe is detached. This holds no matter how the consumer's lockfile resolves `react-aria` — including future react-aria releases that would re-arm the split (`@react-aria/collections`' caret range resolves to the newest `react-aria`, while `react-aria-components` stays pinned) — so no dependency pins are needed.

  The durable upstream fix is for react-aria-components' `Modal` to skip the collection hidden pass like its `Popover` already does (which is why the desktop `Popover` path was never affected), or for it to export `useIsHidden`. Once either lands, the guard in `Tray` can be reduced again.
  - @marigold/system@17.7.0

## 17.6.0

### Patch Changes

- 6f24f07: fix(DST-1447): restore focus to the Tray trigger on close under `prefers-reduced-motion: reduce`. `TrayModal` now skips `AnimatePresence` in that branch and renders a plain RAC `ModalOverlay`, so `FocusScope.restoreFocus` runs synchronously and the trigger reliably regains focus. Users without the preference still hit the same race — a full fix is tracked as follow-up.
- 9436cbc: fix(DST-1482): make the `width` prop size field components again

  Setting `width` on a field component (`<Select>`, `<TextField>`, `<NumberField>`, …) had no visible effect — the field sized to its content and consumers had to wrap it in an extra element. `FieldBase` sets the `--field-width` CSS variable for its child field element to consume via `w-(--field-width)`, but the variable was registered with `@property … { inherits: false }`, so it never reached the child and `width` fell back to `auto`.

  `--field-width` is now registered with `inherits: true`, restoring the intended parent→child handoff. The same-element layout variables (`--width`, `--max-width`, `--height`, `--container-width`) keep their non-inheriting leak protection.

  Also clarifies in the prop docs that numeric `width` values are spacing-scale tokens, not pixels: `width={64}` resolves to `calc(var(--spacing) * 64)` ≈ 16rem (256px).

- 737c0a9: fix(DSTSUP-255): honor minValue/maxValue in Calendar and RangeCalendar year picker

  The year picker used to always show 41 years (the focused year ±20) and just greyed out the
  ones outside the allowed range. With `minValue` set, it opened on a list of disabled past
  years that you had to scroll past first. The year list is now derived from `minValue`/`maxValue`
  (both bounds inclusive), so out-of-range years simply aren't shown, while the month picker still
  shows all twelve months with out-of-range ones disabled.

  When a picker opens, the selected option is now scrolled to the middle of the list instead of
  the bottom.

  The open year/month picker now exposes a localized accessible name ("year"/"month") instead of
  an internal identifier, so screen readers announce it correctly.

  This also fixes a follow-up problem with the RangeCalendar month/year dropdown (from
  DSTSUP-257): if you had started picking a range and then used the dropdown to jump to another
  month or year, that tap could wrongly finish the range. The dropdown now only changes the
  view, and picking an option still works on touch.

- c619ffd: fix(DSTSUP-257): commit RangeCalendar month/year dropdown selection on touch

  The dropdown overlay attached an unconditional `pointerup` `stopPropagation` listener to guard against react-aria's range-commit on overlay taps. On touch devices that also swallowed the event before react-aria's `usePress` click-completion fallback could run, so tapping a month or year never fired `onPress` and the selection was silently lost (the dropdown stayed open and the grid did not switch). The guard now skips `role="option"` targets, letting option taps bubble through while still protecting taps on empty overlay area. Desktop mouse behaviour is unchanged.

- 1c5c5fd: chore: single-source NonModal's overlay state to close a cross-copy react-aria seam

  `NonModal` previously created its overlay state and types from the umbrella `react-stately` while reading `OverlayTriggerStateContext` from `react-aria-components`. When a duplicate `react-aria`/`react-stately` is installed, those resolve to different copies and the overlay context silently splits — the same failure mode the `Calendar` fix addressed in this release. `useOverlayTriggerState`, `OverlayTriggerState`, and `OverlayTriggerProps` now come from the granular `@react-stately/overlays` package, matching the convention the rest of the package already follows. The umbrella `react-stately` direct dependency is dropped (its only remaining consumer, a Table story, now uses the local `useListData` re-export).

- a289d42: chore(deps): update react-aria

  Bumps the react-aria packages and `tailwindcss-react-aria-components` (theme-rui).

  Note: following the react-aria update, `Switch` now toggles with the Space key
  to match native checkbox behavior. It no longer toggles on Enter.

- Updated dependencies [9436cbc]
- Updated dependencies [a289d42]
  - @marigold/system@17.6.0

## 17.5.1

### Patch Changes

- 3b29d91: fix(DSTSUP-252): make `Drawer` content scroll on small screens. On the mobile breakpoint the `Drawer` falls back to a `Modal`/`Dialog` overlay, but the `Modal` wrapper had no defined height. That made `Dialog`'s `h-full` collapse to the content's intrinsic height, so the `grid-template-rows: auto 1fr auto` layout and `Drawer.Content`'s `overflow-y-auto` never engaged — long content extended the drawer past the viewport and clipped both the content tail and the action bar. The mobile wrapper now uses `h-(--visual-viewport-height)` (the React Aria-recommended approach, which tracks mobile browser chrome), so the dialog is constrained to the visible viewport and `Drawer.Content` scrolls correctly while title and actions stay pinned.
- Updated dependencies [c65d2a7]
  - @marigold/system@17.5.1

## 17.5.0

### Minor Changes

- 727163c: feat([DST-1134]): add `<RangeCalendar>` component (alpha)

  Adds a new `<RangeCalendar>` for selecting a contiguous or non-contiguous date range, built on react-aria's `<RangeCalendar>` with Marigold conventions (`disabled`, `readOnly`, `error`, `dateUnavailable`, `allowsNonContiguousRanges`). Supports up to three side-by-side months via `visibleDuration`, stacking vertically below the `sm` breakpoint; the same responsive stacking now applies to multi-month `<Calendar>` for parity. `description` and `errorMessage` route through `<FieldBase>` so the help/error UI matches the rest of the form-component family (TriangleAlert icon + HelpText container). Ships as an alpha component with a stub docs page under the form section.

  [DST-1134](https://reservix.atlassian.net/browse/DST-1134)

- 4742e8e: feat([DST-901]): styleProps for `width`, `maxWidth`, `height`, `space`, `spaceX`, `spaceY`, `pr`, `pl`, `pt`, `pb` now accept both numeric scale values (`4`) and their string equivalents (`"4"`). The public types are now declarative (`Scale | Fraction | WidthKeyword`, etc.) instead of being derived from the internal class-name maps.

  Components that previously resolved `width`, `maxWidth`, and `height` via class-name lookup (Form, Calendar, legacy Table column header / select-all cell, Slider, Scrollable, Switch, Grid) now resolve them through CSS custom properties (`createWidthVar` / `createHeightVar`) targeting `--width`, `--max-width`, `--height`. Those variables — along with `--container-width` and `--field-width` already used by `FieldBase` — are registered as non-inheriting (`@property … inherits: false`) in the RUI theme so they cannot leak into descendants.

  `createWidthVar` gained support for the previously missing keywords (`svh`, `lvh`, `dvh`, `px`, `container`), and a new `createHeightVar` helper was added. Both share a common factory and a base keyword set, so they remain trivially in sync.

  The runtime class-name maps `width`, `maxWidth`, `height`, `gapSpace`, `paddingSpace`, `paddingSpaceX`, `paddingSpaceY`, `paddingRight`, `paddingLeft`, `paddingTop`, `paddingBottom` are no longer exported from `@marigold/system`. These were internal utilities consumed only by `@marigold/components`. Use the prop types (`WidthProp`, `HeightProp`, …) and the CSS-var helpers (`createWidthVar`, `createHeightVar`, `createSpacingVar`) instead. The corresponding TypeScript prop types are unchanged.

- 6587493: refa([DST-1298]): Refactor Divider component: API, styling, and docs

  We fixed the vertical orientation of the divider, which previously didn't work.
  Added new Divider stories and updated the Divider docs.

- e33a1e7: feat(DST-1322): add `current` prop to `Sidebar.Nav` for automatic active item detection

  `Sidebar.Nav` now accepts a `current` prop that resolves the active leaf automatically — pass the current pathname (string) for smart segment-aware matching, or a predicate `(href, key) => boolean` for full control. Removes the per-item `active={pathname === '/...'}` boilerplate. The per-item `active` prop on `Sidebar.Item` still works as a local override.

- 2ff7bda: feat(DST-1098): persistent idle sort indicator on sortable columns

  `Table.Column` with `allowsSorting` now shows a Lucide `arrow-down-up` icon when the column is sortable but not currently the active sort column. The active ascending/descending icons (`SortAscending` / `SortDescending`) are unchanged.

### Patch Changes

- 3c6a943: fix([DST-1410]): restore RangeCalendar build by using `createWidthVar` for the width prop. The component still imported the `width` runtime map from `@marigold/system`, which DST-901 removed when it migrated dimension props to CSS variables. This broke `main` for everyone — typecheck, unit tests, and Storybook tests all failed on every open PR. Apply the same migration pattern Calendar already uses: `w-(--width)` className plus `style={createWidthVar('width', width)}`.

  [DST-1410](https://reservix.atlassian.net/browse/DST-1410)

- b7c132d: fix(DST-1354): restore collapsing `Table.EditableCell` edit trigger

  The overlay/ring affordance introduced in #5250 (DST-1275) did not read as editable in user testing: sighted users did not associate the hover ring with inline editing, and there was no discoverable trigger for keyboard or touch. This change reverts that approach and restores the explicit pencil edit button.

  The trigger collapses to zero layout space at rest (`w-0 overflow-hidden`) and expands on row hover or keyboard focus, so static layout remains clean while the affordance is discoverable the moment the user interacts with the row. When expanded, the wrapper switches to `overflow-visible` so the button's focus outline is not clipped. The cell itself stays clickable as a touch target. Enabled editable cells always truncate their content to stay aligned with column headers and match the single-line editing controls; disabled cells behave like a regular `Table.Cell`.

- f16b887: fix(DST-1352): use correct outline for focus + error state in compound fields
- 1cac70d: docs: improve `AutoTypeTable` prop rendering

  Centralizes the display of design-system aliases in the component docs'
  prop tables. Props whose types reference aliases from `@marigold/system`
  or `@marigold/types` (e.g. `SpacingTokens`, `Scale`, `WidthProp`,
  `NonZeroPercentage`) now render with a meaningful summary in the main
  cell **and** the full list of resolvable literal values on row expand —
  instead of a wall of literals in the cell and a redundant alias name on
  expand.

  Before:
  - Cell: `SpacingTokens<Tokens>` (a fabricated generic, inconsistent across components)
  - Expand: `SpacingTokens | Scale | undefined` (same alias names, no new info)

  After:
  - Cell: `SpacingTokens | Scale` (accurate, derived from the real type)
  - Expand: `"96" | "80" | ... | "tight" | "related" | 0` (every concrete value)

  Under the hood this replaces 27 per-prop `@remarks \`TypeName\``JSDoc
overrides with a single fumadocs-typescript transform in the docs site,
so future components pick up the same behavior automatically. A`@remarks` tag on a prop still wins as an escape hatch.

  `Multiselect.width` and `ComboBox.width` now use `WidthProp['width']`
  directly instead of `FieldBaseProps<'label'>['width']` — structurally
  identical, no runtime change.

- 5744bbf: feat([DST-1396]): mobile-optimized pagination layout

  `Pagination` now hides the numbered page buttons on small viewports (`max-sm`) and spreads the previous/next navigation buttons across the full width using `justify-between`. This produces a cleaner, touch-friendly pagination on mobile while preserving the full layout on larger screens.

- c2a1c72: fix: apply `alignX` from `Table.Column` to first column cells

  `TableCellContent` used a truthy check on `columnIndex`, causing it to skip the `alignX` lookup when `columnIndex` was `0` (first column). Replaced with a nullish check so all columns correctly inherit their alignment.

- de34b15: chore(deps): update `react-aria-components`, `@react-aria/*`, `@react-stately/*`, `@react-types/*`, and `@internationalized/*` packages to their latest versions.
- 04111ca: fix(DST-1355): widen `variant` and `size` prop types on `Loader` and `ProgressCircle` to accept arbitrary strings via `| (string & {})`. Matches the pattern already used by `Button`, `Panel`, and other components, and lets consumer themes register their own variant/size tokens without TypeScript errors while preserving IDE autocomplete for the built-in RUI values.
- Updated dependencies [727163c]
- Updated dependencies [4742e8e]
- Updated dependencies [de34b15]
  - @marigold/system@17.5.0

## 17.4.0

### Minor Changes

- f4f7a05: feat(DST-1306): migrate Card padding props to semantic spacing tokens
  - Refactor Card to use `createSpacingVar` instead of static padding class maps
  - `space` prop (gap between children) continues to accept relational `SpacingTokens` (`tight`, `related`, `regular`, `group`, `section`) and numeric scale values
  - `p` prop (all sides) now accepts `InsetSpacingTokens` (`square-*`, `squish-*`, `stretch-*`) and numeric scale values
  - `px`/`py`/`pt`/`pb`/`pl`/`pr` now accept `PaddingSpacingTokens` (`padding-tight`, `padding-snug`, `padding-regular`, `padding-relaxed`, `padding-loose`) and numeric scale values

- f560d95: feat(DST-1239): migrate Inset component to semantic spacing tokens
  - `space` prop accepts inset recipe tokens (`square-*`, `squish-*`, `stretch-*`) and numeric scale values
  - `spaceX`/`spaceY` props accept single-value padding tokens (`padding-tight`, `padding-snug`, `padding-regular`, `padding-relaxed`, `padding-loose`) and numeric scale values
  - Add `InsetSpacingTokens` type for multi-value inset recipes
  - Add `PaddingSpacingTokens` type for single-value per-axis padding
  - Add `--spacing-padding-*` CSS custom properties to theme

- a4b467f: feat(DST-1323): always-on virtualization for `<Select>`, `<ComboBox>`, and `<Autocomplete>` dropdowns

  Follow-up to #5307. Large datasets (hundreds to thousands of items) no longer freeze the browser when opening or filtering these components — the internal `<ListBox>` is now virtualized with `react-aria`'s `Virtualizer` + `ListLayout` (same pattern used by `<TagField>`).
  - `<Select>`, `<ComboBox>`, `<Autocomplete>`: virtualization is enabled by default on desktop, with no public API change
  - `<ListBox>`: the virtualized list now has a bounded height (`max-h: 24rem`) so the virtualizer has a viewport to clip against when used inside a `<Popover>`

### Patch Changes

- bbf0832: refactor([DSTSUP-245]): Clean up Calendar styles

  Move hardcoded Tailwind classes from Calendar component files into theme slots, reduce cell padding from `p-2` to `p-1`, and add new `calendarHeading` theme slot.

- 3f77810: Remove redundant subcomponent exports (`AccordionItem`, `ListBoxItem`, `SelectListItem`, `ProgressCircleSvg`) from the public index. These are already accessible via their parent compound components (e.g., `Accordion.Item`) or are internal implementation details.
- 85b2eb0: fix(DST-1275): improve EditableCell hover/focus affordance with data-editable attribute
- 50566a2: fix(DSTSUP-241): remove redundant label from mobile Menu tray

  The Menu component's `label` prop serves as trigger button text. On mobile,
  it was also rendered as `<Tray.Title>`, duplicating the label the user just
  tapped. Unlike form components (Select, ComboBox, DatePicker) where the label
  describes a field, the Menu label has no additional context value inside the
  tray. Removing it keeps the mobile tray clean and avoids showing non-text
  labels (e.g. icons from ActionMenu) as tray titles.

- 203baca: Replace local `useRenderProps` hook with the export from `react-aria-components`, removing redundant code.
- 969c8cc: chore([DST-1290]): Upgrade `lucide-react` from v0.575.0 to v1.x

  Upgraded `lucide-react` to the stable v1 API, which brings ~32% bundle size reduction and default `aria-hidden` on icons.
  No icon renames or removals affect the codebase since no brand icons from lucide are used.

- Updated dependencies [bbf0832]
- Updated dependencies [d341a9d]
- Updated dependencies [f560d95]
  - @marigold/system@17.4.0

## 17.3.1

### Patch Changes

- d3374cd: fix: Replace arbitrary Tailwind variant with built-in group variant in TableEditableCell to fix CSS parsing error in Next.js (LightningCSS)
  - @marigold/system@17.3.1

## 17.3.0

### Minor Changes

- a48059c: feat([DST-1208]): Introduce AppLayout Component
  - CSS Grid layout with `Sidebar`, `Header`, and `Main` slot sub-components
  - Full viewport height (`100dvh`) with scrollable main content area and fixed sidebar/header
  - Compound component pattern with ref support
  - Fixed header height of `3.5rem` (`h-14`)
  - App Shell pattern documentation with full-page demo
  - Updated TopNavigation demos to use `Sidebar.Toggle`
  - Aligned Sidebar header height with AppLayout header

### Patch Changes

- 6a29a6c: style([DST-1256]): Replace hardcoded values with semantic tokens
- 548dcb4: Wrap `useToast` return values (`addToast`, `clearToasts`, `removeToast`) in `useCallback` so they are referentially stable across renders and safe to use in `useEffect` dependency arrays
  - @marigold/system@17.3.0

## 17.2.1

### Patch Changes

- @marigold/system@17.2.1

## 17.2.0

### Minor Changes

- ed928a0: Update ActionBar with enter/exit animations, keyboard support, and built-in Table integration.
  - Add `useActionBar` hook and `ActionBarContext` for managing selection state between ActionBar and Table
  - Add `actionBar` render prop to Table for automatic selection wiring and ActionBar positioning
  - Add enter/exit animations using `motion/react` and react-aria `useEnterAnimation`/`useExitAnimation`
  - Add Escape key support to clear selection via `FocusScope` and `useKeyboard`
  - Add screen reader announcement when ActionBar appears
  - Add localized `selectedCount`/`selectedAll` messages (en-US, de-DE)
  - Update ActionBar theme slots: rename `actions` to `toolbar`, add `selection` slot
  - Update theme type definition to match new slot names

- 5d4c915: feat([DST-1240]): Add auto-collapse behavior to Breadcrumbs. The `maxVisibleItems` prop now defaults to `'auto'`, which uses a `ResizeObserver` to progressively show or hide breadcrumb items based on available container width.
- 61bfc60: Refactor relational spacing scale for better semantic clarity and visual rhythm.
  - Rename `--spacing-peer` token to `--spacing-regular`
  - Remove unused `--spacing-joined` and `--spacing-context` tokens
  - Adjust spacing scale values: tight (4px→6px), regular (16px→24px), group (32px→48px), section (64px→96px)
  - Move field-internal spacing from theme (`Field.styles` `space-y-2`) into component implementations using new `in-field` custom variant
  - Add `in-field:mb-1.5` to Label and `in-field:mt-1` to HelpText for consistent field layout
  - Update `SpacingTokens` type to reflect new scale

- 470d81c: feat(DST-979): Introduce a dedicated Sidebar component

  Add new `Sidebar` component for persistent app-level navigation. Features compound component API (`Sidebar.Header`, `Sidebar.Nav`, `Sidebar.Item`, `Sidebar.Footer`, `Sidebar.Toggle`, etc.), drill-down sub-navigation with animated transitions, collapse/expand with keyboard shortcut (Cmd+B / Ctrl+B) and localStorage persistence, mobile-responsive sheet overlay, full accessibility support, and i18n (EN/DE).

- c3bf8e4: feat([DST-1168]): Introduce TopNavigation Component
  - Three-slot grid layout (`Start`, `Middle`, `End`) using compound component pattern
  - Semantic HTML with `<header>` container and `<nav>` landmarks
  - Sticky by default, configurable alignment, and i18n ARIA labels
  - Theme styles for `theme-rui` and type definitions in `@marigold/system`

### Patch Changes

- 91eb222: Update ActionBar styling with surface contrast and dedicated button slot.
  - Apply `ui-surface-contrast` utility to ActionBar container for adaptive theming
  - Add `button` slot to ActionBar theme for properly styled action buttons (replaces `Button.ghost`)
  - Add `clearButton` hover/focus/disabled styles using theme-aware utilities
  - Update `ActionButton` to use `ActionBar.button` classNames instead of `Button.ghost`
  - Replace `CloseButton` with `IconButton` for the clear selection button
  - Update stories to use `lucide-react` icons directly

- b3c7085: fix: Breadcrumbs auto-collapse now works correctly inside flex containers (e.g. TopNavigation). The hidden measurement wrapper uses `min-w-0 w-full` to prevent a feedback loop where collapsed content would shrink the container, keeping breadcrumbs permanently collapsed.
- 3019d28: Add `z-50` to the non-modal (desktop) Drawer overlay so it renders above sticky table headers and other positioned content. The mobile modal path already had `z-50`.
- efbd292: fix: Add LayoutGroup in Tray test mock, and exclude stories when running unit tests
- 7ca2eb1: feat([DST-1227]): 💄 Implement Animated Transitions for Tabs Component, The active tab underline must slide smoothly between items
- 95c22b6: feat(DST-1214): Replace hardcoded English strings with centralized intl messages for proper i18n support. Components like Toast, Drawer, Pagination, SectionMessage, ProgressCircle, ActionBar, and TagField now use `useLocalizedStringFormatter` so their aria-labels are translated when the locale changes. Consolidates SearchInput's local intl messages into the shared `intl/messages.ts` file and converts parameterized messages to functions for clean variable interpolation.
- 4a24ad6: fix([DST-945]): Fix Tooltip controlled open prop positioning
- 600d09f: fix(DSTSUP-233): Added card shadows to master- and adminmark
- f63e57f: refactor(DST-1233): remove tailwindcss-animate, standardize overlay animations
- d963df2: chore: Update React Aria to newest version
- Updated dependencies [91eb222]
- Updated dependencies [ed928a0]
- Updated dependencies [cf56729]
- Updated dependencies [7ca2eb1]
- Updated dependencies [beebd7c]
- Updated dependencies [b115fda]
- Updated dependencies [61bfc60]
- Updated dependencies [c3bf8e4]
- Updated dependencies [d963df2]
  - @marigold/system@17.2.0

## 17.1.0

### Minor Changes

- fd1b092: feat(DST-1219): Improve click area of `<TagField>`

  Improves the click area of the TagField component so that clicking
  anywhere on the field (not just the chevron button) opens the dropdown.

### Patch Changes

- a3042ed: fix(DST-1220): Update to use ui classes instead of util classes in components
- Updated dependencies [fd1b092]
  - @marigold/system@17.1.0

## 17.0.1

### Patch Changes

- @marigold/system@17.0.1

## 17.0.0

### Major Changes

- 196172e: **BREAKING CHANGE**: Comprehensive Table component rewrite with modern features

  This release introduces a complete rewrite of the `Table` component built on react-aria-components, providing enhanced accessibility, modern features, and improved developer experience.

  ## Breaking Changes

  The old `Table` component has been moved to `@marigold/components/legacy`. The main `Table` export now refers to the new implementation.

  ### Changed API Structure

  **Migration Required:**

  ```typescript
  // Before (old Table)
  import { Table } from '@marigold/components';

  // After - Option 1: Use legacy export (temporary)
  import { Table } from '@marigold/components/legacy';

  // After - Option 2: Migrate to new Table API (recommended)
  import { Table } from '@marigold/components';

  <Table>
    <Table.Header>
      <Table.Column>Name</Table.Column>
      <Table.Column>Email</Table.Column>
    </Table.Header>
    <Table.Body>
      <Table.Row>
        <Table.Cell>John Doe</Table.Cell>
        <Table.Cell>john@example.com</Table.Cell>
      </Table.Row>
    </Table.Body>
  </Table>
  ```

  ### Empty State Prop Location

  The `emptyState` prop has been moved from the `Table` component to `Table.Body`. This change provides better composition and follows react-aria-components patterns.

  **Migration Required:**

  ```typescript
  // Before (old Table)
  <Table emptyState={<EmptyMessage />}>
    <Table.Header>
      <Table.Column>Name</Table.Column>
    </Table.Header>
    <Table.Body>
      {/* rows */}
    </Table.Body>
  </Table>

  // After (new Table)
  <Table>
    <Table.Header>
      <Table.Column>Name</Table.Column>
    </Table.Header>
    <Table.Body emptyState={<EmptyMessage />}>
      {/* rows */}
    </Table.Body>
  </Table>
  ```

  ### Form Fields in Table Cells

  Inlining form fields directly in table cells is no longer supported. This approach broke accessibility patterns and keyboard navigation as it created conflicting focus management between the table's row selection and form inputs.

  **Migration Required:**

  ```typescript
  // Before (old Table) - NOT ACCESSIBLE
  <Table>
    <Table.Header>
      <Table.Column>Name</Table.Column>
    </Table.Header>
    <Table.Body>
      <Table.Row>
        <Table.Cell>
          <TextField />  {/* This breaks keyboard navigation */}
        </Table.Cell>
      </Table.Row>
    </Table.Body>
  </Table>

  // After (new Table) - Use TableEditableCell
  <Table>
    <Table.Header>
      <Table.Column>Name</Table.Column>
    </Table.Header>
    <Table.Body>
      <Table.Row>
        <Table.EditableCell
          field={<TextField name="name" defaultValue={value} />}
          onSubmit={handleSubmit}
        >
          {value}
        </Table.EditableCell>
      </Table.Row>
    </Table.Body>
  </Table>
  ```

  ### Cell Alignment Props

  The `align` prop on `Table.Column`, `Table.Cell`, and `Table.EditableCell` has been renamed to `alignX` for consistency with other Marigold layout components.

  Vertical alignment (`alignY`) is only available on the `Table` component itself, not on individual cells. It controls the vertical alignment of all cell content.

  **Migration Required:**

  ```typescript
  // Before
  <Table.Column align="right">Balance</Table.Column>
  <Table.Cell align="right">{value}</Table.Cell>

  // After
  <Table.Column alignX="right">Balance</Table.Column>
  <Table.Cell alignX="right">{value}</Table.Cell>

  // Vertical alignment (table-level only)
  <Table alignY="top">
    {/* ... */}
  </Table>
  ```

  ### Column Width Values

  Tailwind CSS width classes are no longer supported on `Table.Column`. Column widths now use pixel values or CSS grid units, which provides better content-fitting behavior and more predictable layouts.

  **Migration Required:**

  ```typescript
  // Before (old Table)
  <Table.Column width="w-32">Name</Table.Column>
  <Table.Column width="w-full">Description</Table.Column>

  // After (new Table)
  <Table.Column width="200px">Name</Table.Column>
  <Table.Column width="1fr">Description</Table.Column>  {/* Default: 1fr */}
  ```

  By default, columns use `1fr` as their width, which distributes available space evenly. You can now specify exact pixel widths for columns that need fixed sizing, or use CSS grid units like `2fr` for proportional layouts.

  ## New Features

  The new `Table` component includes:

  ### Core Features
  - **Enhanced Accessibility**: Built on react-aria with full ARIA pattern compliance, keyboard navigation, and screen reader support
  - **Sorting**: Click column headers to sort ascending/descending with visual indicators (`SortAscending`, `SortDescending` icons)
  - **Selection**: Single or multiple row selection with checkboxes and keyboard support
  - **Row Actions**: Support for action menus and interactive elements within rows

  ### Advanced Features
  - **Editable Cells**: Inline cell editing with `TableEditableCell` component supporting text inputs, selects, and custom editors
  - **Drag and Drop**: Reorder rows with visual drag preview and drop indicators
  - **Sticky Headers**: Keep table headers visible while scrolling through data
  - **Empty States**: Built-in support for displaying empty state messages
  - **Links**: Clickable cells and proper link handling within table rows

  ### Layout & Styling
  - **Text Overflow Control**: Choose between truncation and wrapping for cell content
  - **Text Selection**: Enable/disable text selection within table cells
  - **Cell Alignment**: Flexible horizontal (`alignX`) and vertical (`alignY`) text alignment options
  - **Responsive Design**: Better handling of different viewport sizes
  - **Column Width Control**: Support for fixed and flexible column widths

  ## New Components

  This release adds several new subcomponents:
  - `Table.Column` - Define table columns with sorting, alignment, and width options
  - `Table.EditableCell` - Editable table cells with inline editing support
  - `Table.SelectableCell` - Checkbox cells for row selection
  - `Table.renderDropIndicator` - Render function for custom drop indicators
  - `Table.renderDragPreview` - Render function for custom drag previews

  ## New Icons
  - `Pencil` - Indicates editable cells
  - `SortAscending` - Ascending sort indicator
  - `SortDescending` - Descending sort indicator

  ## Theme Updates
  - New theme styles for the modern `Table` component in `@marigold/theme-rui`
  - Legacy `Table` styles preserved as `LegacyTable.styles.ts`
  - Updated documentation theme (`@marigold/theme-docs`) with new Table styles

  ## Documentation

  Comprehensive documentation updates including:
  - Complete API reference with all new props and features
  - Interactive demos for all features (sorting, selection, editing, drag-drop, etc.)
  - Anatomy diagram showing component structure
  - Migration guide from legacy Table
  - Accessibility guidelines

  ## Backward Compatibility

  The legacy `Table` component remains available at `@marigold/components/legacy` for backward compatibility. However, it is now considered deprecated and will receive maintenance updates only. We strongly recommend migrating to the new `Table` component to benefit from:
  - Better accessibility and ARIA compliance
  - Modern features (sorting, selection, editing)
  - Improved performance
  - Active development and new features
  - Better React 19 compatibility

  ## Examples

  ### Basic Table

  ```tsx
  <Table>
    <Table.Header>
      <Table.Column>Name</Table.Column>
      <Table.Column>Email</Table.Column>
    </Table.Header>
    <Table.Body>
      <Table.Row>
        <Table.Cell>John Doe</Table.Cell>
        <Table.Cell>john@example.com</Table.Cell>
      </Table.Row>
    </Table.Body>
  </Table>
  ```

  ### Sortable Table

  ```tsx
  <Table>
    <Table.Header>
      <Table.Column allowsSorting>Name</Table.Column>
      <Table.Column allowsSorting>Email</Table.Column>
    </Table.Header>
    <Table.Body>{/* rows */}</Table.Body>
  </Table>
  ```

  ### Selectable Table

  ```tsx
  <Table selectionMode="multiple">
    <Table.Header>
      <Table.Column>Name</Table.Column>
      <Table.Column>Email</Table.Column>
    </Table.Header>
    <Table.Body>{/* rows with selection */}</Table.Body>
  </Table>
  ```

  ### Editable Table

  ```tsx
  <Table>
    <Table.Header>
      <Table.Column>Name</Table.Column>
      <Table.Column>Email</Table.Column>
    </Table.Header>
    <Table.Body>
      <Table.Row>
        <Table.EditableCell>
          {name => <TextField value={name} />}
        </Table.EditableCell>
        <Table.EditableCell>
          {email => <TextField value={email} />}
        </Table.EditableCell>
      </Table.Row>
    </Table.Body>
  </Table>
  ```

  ## Technical Details
  - Built on `react-aria-components` v1.5.0+
  - Fully typed with TypeScript
  - Comprehensive test coverage (unit + browser tests)
  - Follows WCAG 2.1 AA accessibility standards
  - Compatible with React 19
  - Supports both controlled and uncontrolled modes

### Minor Changes

- d8ce791: feat([DST-1092]): Add TagField component and deprecate Multiselect
  - Add `<TagField>` component: a multi-select field that displays selected items as removable tags with a searchable dropdown, built on react-aria's Select, Autocomplete, and TagGroup
  - Support for controlled/uncontrolled selection, disabled state, error state, disabled keys, sections, and custom empty state
  - Deprecate `<Multiselect>` component with updated docs pointing to `<TagField>`

- 196172e: feat: Add ref forwarding support to Form component
- cfa9b99: feat([DST-1206]): Mobile support for `<TagField>`
- 6c071f0: refa(DST-1146): Migrate `<Center>` to semantic spacing tokens
- 44d01a6: feat(DST-1141): Update `<Card>` to use semantic spacing and add `stretch` property
  - `<Card>` uses semantic spacing
  - Added `stretch` in favor of `size="full"`
  - Updated test suite
  - Fixed that the `<Card>` always take full width

- 0c00d1d: ## 🎨 Changes

  ### 1. Refactored Surface Styling

  **What changed:**
  - Completely refactored the surface styling system to use `background-clip` and `background-origin` for gradient borders
  - Improved contrast and depth across all surface-based components (inputs, cards, dialogs, etc.)
  - **DateInput**: Added new `input` part for styling

  **Technical Details:**
  - New `ui-surface` utility class that works on single elements including `<input>`
  - Gradient borders transition from lighter (top) to darker (bottom) for improved depth perception
  - Removed deprecated utilities: `util-focus-*`, `util-disabled`
  - Introduced new state utilities: `ui-state-focus`, `ui-state-disabled`, `ui-state-error`, `ui-state-readonly`
  - New elevation system: `ui-elevation-raised`, `ui-elevation-overlay`

  ### 2. Semantic Spacing System (DST-1001)

  **New Relational Spacing Scale:**
  Introduced semantic tokens that describe the strength of relationships between elements:
  - `joined` (0.25rem) - Elements attached as a single unit
  - `tight` (1rem) - Packed containers for high-density scanning
  - `related` (2rem) - Minimal separation for related pairs (label + input)
  - `peer` (4rem) - Self-contained equals in the same flow
  - `group` (8rem) - Logical separation between content zones
  - `section` (16rem) - Distinct layout sections
  - `context` (32rem) - Complete contextual shift

  **New Inset (Padding) Scale:**
  - `tight`, `snug`, `regular`, `relaxed`, `loose` - with square, squish, and stretch variants
  - Example: `--spacing-squish-regular`, `--spacing-stretch-relaxed`

  **Benefits:**
  - Decouples intent from pixel values
  - Consistent rhythm across the interface
  - Improved scannability and hierarchy
  - Reduced reliance on explicit containers (cards/borders)

  ### 3. Component Improvements

  **FileField:**
  - Removed hardcoded unchangeable styles
  - Better grid-based layout for file items
  - Added `itemRemove` part for styling
  - Proper internationalization for remove button

  **DatePicker:**
  - Fixed dropdown sizing - now fits content instead of input width
  - Improved calendar popover positioning

  **Select & Input Components:**
  - Simplified container structure
  - Better icon and action placement
  - Improved accessibility with proper ARIA attributes

  **Dialog & Overlay Components:**
  - Consistent elevation styling
  - Better scrollbar styling
  - Improved focus management

  ## 📝 Documentation
  - **New Spacing Guide**: Comprehensive documentation explaining the semantic spacing system
  - Added visual examples for relational and inset spacing
  - Guidance on implicit vs. explicit grouping
  - Updated all example forms and patterns to use new spacing tokens

  ## 🔧 Technical Improvements
  - Replaced deprecated data attributes with proper CSS selectors
  - Better TypeScript typing for spacing tokens
  - Improved theme component definitions
  - Cleaner CSS with reduced specificity
  - Better support for different component states (disabled, readonly, error, focus)

  ## 📊 Statistics
  - **118 files changed**
  - **1,677 insertions**, **690 deletions**
  - Components affected: TextArea, Input, DateField, FileField, Select, Calendar, Card, Dialog, Menu, Toast, and many more

  ## ⚠️ Migration Notes

  ### Spacing Values

  ```tsx
  // Before
  <Stack space="fieldY">
  <Inline space="fieldX">

  // After
  <Stack space="peer">
  <Inline space="related">
  ```

  ### Surface Styling

  ```css
  /* Before */
  .util-surface-raised

  /* After */
  .ui-surface /* uses raised elevation by default */
  .ui-surface.ui-elevation-overlay /* for overlays */
  ```

- 59ed05f: feat([DST-900]): Introduce Internal `<Tray>` Component for Mobile Support. `<DatePicker>`, `<Menu>`, `<Autocomplete>`, `<Combobox>` and `<Select>` have a new mobile experience.
- 31a4e38: feat(DST-1184): Add `name` prop to `FileField`

### Patch Changes

- 34c785a: style([DST-1154]): Update Admin/Master Badge Styling
- 96e145a: fix(Container): Fix a regression which made `<Container>` not correctly work with `<Breakout>` anymore
- 00a3c81: fix(DST-1205): Fix visuals of `<NumberField>` stepper when disabled using min/max
- cc61968: refa(DST-1150): Remove `space` prop from `<TabList>`
- 01e6bdb: [DST-1157]: introduce new `<ActionBar>` alpha component
- 2244030: fix(DSTSUP-231): Scrolling when pointer hovers over `<Scrollable>` works as expected.
- 63f1603: style([DST-1143]): Improve ContextualHelp sizes

  **Breaking Change**: Sizes have been removed, the default has a new style.

- 7928a23: Refactor z-index implementation to move all z-index values from theme style files to component implementations. This ensures consistent stacking order across all themes and makes z-index behavior theme-independent.

  **Changes:**
  - Moved z-index classes from theme style files (`*.styles.ts`) to component implementations
  - Z-index values are now applied directly in component `className` props using Tailwind utilities
  - Updated 8 component files: ToastProvider, Popover, Tooltip, Underlay, DrawerModal, Drawer, ActionBar
  - Updated 7 theme style files to remove z-index classes
  - Added comprehensive z-index documentation to CLAUDE.md
  - ActionBar moved to floating layer (z-30) for better integration with content overlays

  **Benefits:**
  - Z-index stacking order is now consistent across all themes
  - Components control their own z-index, making it part of component behavior
  - Easier maintenance - developers only check component files to understand stacking
  - Future themes automatically inherit correct z-index stacking

- 5a90757: feat(DSTSUP-225): Introduce `<ToggleButton>` and `<ToggleButtonGroup>` as alpha components
- 4645c5d: style(DST-1197): Refine elevation shadows
- 8dd0455: feat([DSTSUP-222]): Introduce `<EmptyState>` Component as beta
- 1469268: [DST-1088]: add docs for `onAction` prop
- f916a20: fest(DST-1149): Allow to use semantic spacing with `<Grid>`
- 726239d: feat(DST-1148): Allow to use semantic spacing with `<Container>`.
- 1bd9f27: feat(DST-1147): Allow to use semantic spacing in `<Columns>`
- b7c64cc: fix(Checkbox): Correctly apply focus styling on checkboxes
- 8a70185: refa(DST-974): Refactoring width property on `FieldBase` and Form Elements like `Input`, `TextArea`, `DateInput` and `Select`. Labels and HelpText can now be wider as the actual input field.
- Updated dependencies [01e6bdb]
- Updated dependencies [5a90757]
- Updated dependencies [0c00d1d]
- Updated dependencies [8dd0455]
- Updated dependencies [8a70185]
  - @marigold/system@17.0.0

## 16.1.0

### Minor Changes

- c5bd98b: feat(DST-1136): Make clear that `"stretch"` is the default for `<Stack>`

### Patch Changes

- 89acee4: feat: Add a generic spacing scale that can be used with `createSpacingVar`
- 4ac589b: refa(DST-1130): Use CSS var instead of map for spacing in `<Stack>`
- d720c5e: feat(DST-1138): `<Inline>` uses spacing helper instead of style-props
- 0b8ca1e: feat(DST-1145): Use semantic tokens with `<Aside>`
- Updated dependencies [89acee4]
- Updated dependencies [4ac589b]
- Updated dependencies [c5bd98b]
  - @marigold/system@16.1.0

## 16.0.1

### Patch Changes

- 77a64e8: fix: Use relative imports & remove default React import usage
- b90a67e: fix(FileField): Use local svg instead from @marigold/icons
  - @marigold/system@16.0.1

## 16.0.0

### Major Changes

- b947276: style(DST-1089): Add expand/collapse animation to `<Accordion>`
- f10119a: refa(DST-1109): Remove required indicator from the label's text content

  **BREACKING CHANGE:** We removed the `indicator` styling from `<Label>`. The component is no longer a multi-part component. Rather than styling the required indicator through a dedicated part (previsouly `indicator`), you can now apply it anyway you want, for example by using `'group-required/field:after:content-["*"]'`.

- 4eebff4: [DSTSUP-191]:
  Breaking chnge: `<XLoader />` renamed to `<Loader />`
  Added a new prop `loaderType` which is by default `cycle`. New option `cycle` shows a spinning cycle.

### Minor Changes

- 98bf929: [DST-1075]: Introduce `<FileField>`component

### Patch Changes

- 832e3fa: fix(styles): Remove extra spacing when hidden/a11y elements are causing it
- 845f26c: feat([DST-1025]): Adding possibilty to paste date values in `<DatePicker>` component.
- 1e98c67: [DST-1103]: Added a new section "Placement and order" onto the `<Button>` component page.
- 9027ce9: feat([DST-973]): Select value on focus in `<NumberField>`
- 2ac63f7: fix([DSTSUP-196]): Fix Listbox layout when more than one element is used.
- 29494b4: fix(DST-1110): Remove extra whitespace from `<Container>`

  When there is no `<Breakout>` inside the container we do not have to apply the 3 column layout. Otherwise this causes 2 empty columns to be there.

- 57a2bd3: style([DST-1126]): Fix Breadcrumb styling
- 62692a6: style(DST-1086): Add a new destructive button variant
- Updated dependencies [b947276]
- Updated dependencies [98bf929]
- Updated dependencies [f10119a]
- Updated dependencies [4eebff4]
  - @marigold/system@16.0.0

## 15.4.3

### Patch Changes

- @marigold/system@15.4.3

## 15.4.2

### Patch Changes

- @marigold/system@15.4.2

## 15.4.1

### Patch Changes

- d710177: fix(drawer): Fix drawer styles for some enviroments
  - @marigold/system@15.4.1

## 15.4.0

### Minor Changes

- e985fe2: feat([DST-1091]): Add multiselection mode to `<Select>`

### Patch Changes

- f621653: feat([DSTSUP-187]): Enhance Toast component with action support
  - Introduced `action` property
  - Update description to support JSX

- 025d6e9: fix([DST-1095]): Don't break table header when sorting indicator is shown and use `cursor` when sortable
- ffbebd0: refa([DST-1099]): Adjust icons sizes in some components to bette fit their container.
- 9ec4620: fix([DSTSUP-193]): update Inline components `alignY=input` now also alignes with input elements regardless of description
- 77e0417: fix([DST-1078]): Fix scrolling within `<ContextualHelp>`
- Updated dependencies [f621653]
- Updated dependencies [e985fe2]
- Updated dependencies [77e0417]
  - @marigold/system@15.4.0
  - @marigold/types@1.4.0

## 15.3.0

### Minor Changes

- 95b55b8: feat([DST-1074]): Introduce a `useConfirmation` hook to conveniently open confirmation dialogs
- bad3ef4: feat([DST-1056]): Add a helper to conveniently parse form data
- 4395d2e: feat([DST-1047]): Improve `<List>` styles and add `small` variant
- 97adc14: feat([DST-1061]): Add more alignment options to `<Inline>`, `<Stack>` and `<Grid>`
- 91a5e7b: feat([DST-1044]): Introduce `LinkButton` component
- baf550b: feat([DST-940]): Introduce `<Drawer>` component

  Added `<Drawer>` component along with usage guideline and stories. The drawer offers a consisten way to present secondary content in a non-blocking way.

- 4ccbec2: feat([DST-1077]): Add white space control to `<Text>`
- 5e62b84: feat([DST-1051]): Introduce `ConfirmationDialog`
- beeba04: feat([DST-1042]): Add "destrutive" variant to `<Menu.Item>`

### Patch Changes

- c6fb6c2: feat: Expose `TimeValue` types
- ba5f502: feat([DST-1069]): Add `noWrap` prop to `<Inline>`
- 061b5e9: feat([DST-1050]): Card master and adminmark variant
- ce996ae: feat([DSTSUP-185]): added `stickyHeader`and `iconPosition`props to `Accordion`
- Updated dependencies [97adc14]
- Updated dependencies [4ccbec2]
  - @marigold/system@15.3.0

## 15.2.0

### Patch Changes

- @marigold/system@15.2.0

## 15.1.0

### Minor Changes

- a3ddf47: feat([DST-1037]): Add `description` (help text) to `<Checkbox>` component
- 0583b77: feat([DST-1039]): Allow `<Text>` to not wrap lines

### Patch Changes

- 7b3caca: feat([DST-1035]): Apply `data-rac` attribute to our table elements.
- Updated dependencies [a3ddf47]
- Updated dependencies [0583b77]
  - @marigold/system@15.1.0

## 15.0.2

### Patch Changes

- @marigold/system@15.0.2

## 15.0.1

### Patch Changes

- df57868: Fix([DSTSUP-181]): Adjust Accordion.Header styles to support full width
- 00d230a: chore: allow `react-aria` patch version range as dependencies
- b351484: feat([DST-981]): Drawer supports controlling the origin of the `<Drawer>` by using `placement` property (e.g. left, right, top, bottom), also supports configurable sizes to adapt to different sizes.
- Updated dependencies [00d230a]
  - @marigold/system@15.0.1

## 15.0.0

### Major Changes

- 9bac182: refa([DST-904]): **Breaking Changes**: Rename `noOptionsMessage` property to `emptyState` in `<Multiselect>` component.
- 62ac4b8: refa([DST-919]): Remove `<Image>` component

  ## Breaking Change

  The `<Image>` component has been removed from Marigold.
  Please replace it with the native `<img>` element.

  If you previously used the `fit` or `position` props, you can replicate the same behavior using the corresponding Tailwind CSS utility classes.

  ### Replacement table

  | Prop type    | Prop value    | Tailwind class        |
  | ------------ | ------------- | --------------------- |
  | **fit**      | `contain`     | `object-contain`      |
  |              | `cover`       | `object-cover`        |
  |              | `fill`        | `object-fill`         |
  |              | `none`        | `unset`               |
  |              | `scaleDown`   | `object-scale-down`   |
  | **position** | `none`        | — (no class)          |
  |              | `bottom`      | `object-bottom`       |
  |              | `center`      | `object-center`       |
  |              | `left`        | `object-left`         |
  |              | `leftBottom`  | `object-left-bottom`  |
  |              | `leftTop`     | `object-left-top`     |
  |              | `right`       | `object-right`        |
  |              | `rightBottom` | `object-right-bottom` |
  |              | `rightTop`    | `object-right-top`    |
  |              | `top`         | `object-top`          |

- 0585db1: refa([DST-1010]): Separate `aria-label` and `name` for slider's thumbs

  **Breaking Change:** The aria-label (`thumbLabels`) and `name` attributes for slider thumbs are now separate. Update implementations to set both explicitly if needed.

### Minor Changes

- 6d8358c: feat([DST-1003]): Improve type safety for component variants.
- 2a64b4f: feat([DST-1008]): Introduce a "remove all" function for `<Tag.Group>`
- 41da911: feat([DST-1005]): Add a "link" variant to `<Button>`
- 13d27bf: feat([DST-1006]): Introduce a collapsible section for long checkbox groups and radios

### Patch Changes

- 44ceb28: bugfix([DST-935]): Controlled `<Dialog>` now working correctly when dismissable is set to `true`
- 7e33a7f: docs: Add alpha to for top navigation (previously a recipe)
- 801e968: fix([DSTSUP-176]): Calendar - Hide, disable, limit the MonthListBox and YearListBox depening on minValue and maxValue
- 17318a8: fix([DSTSUP-172]): Fix alignment of buttons and inputs in `<Inline>` component.
- 6d2d2d4: refa([DST-916]): Remove `<Header>` component and replace with native `<header>`

  ## Breaking Change: `<Header>` component removed

  The `<Header>` component has been removed from Marigold.
  Please replace it with the native HTML `<header>` element.

  Example migration:

  **Before**

  ```tsx
  <Header>
    <h1>Page title</h1>
  </Header>
  ```

  **After**

  ```tsx
  <header>
    <h1>Page title</h1>
  </header>
  ```

- 5e06780: docs([DST-902]): Define asyncronous data loading patterns for components like `<Combobox>` and `<Autocomplete>`.

  Both `<Combobox>` and `<Autocomplete>` now accept a new prop called `emptyState` that allows you to provide custom content to display when there are no items in the list, such as a message

- 1ab48da: refa([DST-915]): Remove `Footer` component

  ## Breaking Change: `<Footer>` component removed

  The `<Footer>` component has been removed from Marigold.
  Please replace it with the native HTML `<footer>` element.

  **Before**

  ```tsx
  <Footer>
    <p>© 2025 Company Name</p>
  </Footer>
  ```

  After

  ```tsx
  <footer>
    <p>© 2025 Company Name</p>
  </footer>
  ```

- Updated dependencies [2a64b4f]
- Updated dependencies [82370d2]
- Updated dependencies [80a4427]
- Updated dependencies [62ac4b8]
  - @marigold/system@15.0.0

## 14.1.1

### Patch Changes

- 424e2f4: feat([DST-998]): prevent page bounce when `<Scrollable>` is used inside a page.
- 81f1c9d: fix broken release
- Updated dependencies [81f1c9d]
  - @marigold/system@14.1.1
  - @marigold/types@1.3.2

## 14.1.0

### Minor Changes

- cc493fc: feat([DST-737]): Add Toast component

  Added ToastProvider Component with corresponding documentation and stories. It's a small Temporary Notification on the edge of the screen, that should be used for messages that don’t need immediate interaction.

- 2163518: feat([DST-899]):Breadcrumb Component

  We added a new Breadcrumbs component to improve navigation and accessibility in the UI.
  It supports collapsing long breadcrumb lists, custom separators (chevron or slash), and integrates with react-aria-components for full accessibility and keyboard navigation.
  The component is flexible, supports links and custom content, and includes comprehensive documentation and usage examples.

### Patch Changes

- 930e633: chore: Update `react-aria` (Release 22/07/2025)
- 8f550ec: refa([DST-976]): Remove unused class names from `ContextualHelp`
- 69e7b61: refa([DST-978]): Add item and section as child component of `ActionMenu`
- ea0f758: fix(DST-968): Fix `<Tag>` styles and add multiselect tag filter to filter pattern example
- 8e178b7: fix([DST-942]): Fix `<Drawer>` on mobile and refactor `<OverlayContainerProvider>`
- 37f40ba: feat([DST-977]): Style icons inside `<Menu.Item>`
- Updated dependencies [cc493fc]
- Updated dependencies [930e633]
- Updated dependencies [2163518]
  - @marigold/system@14.1.0

## 14.0.0

### Major Changes

- 6d61be9: refa([DST-904]): **Breaking Changes**: Deprecate `className` prop from `<Button>` component.
  - Styling should now use `variant` or `size` props instead.
  - Added `SelectListAction` to `SelectList` for handing actions position.

### Minor Changes

- 29e6133: feat([DST-937]): Add master and admin mark variants

### Patch Changes

- a7ec9d3: fix[DSTSUP-169]: Fix width property on Calendar component
- 5e08185: docs([DST-925]): Introduce "admin- and master mark" pattern
  fix([DST-925]): Adjust styles of Tabs to work better with badges
  - @marigold/system@14.0.0

## 13.0.0

### Major Changes

- 9a5791c: docs([DST-914]): Update Divider docs to match new structure of component pages

  **Breaking Change**: Removed `className` property on this component.

- c33ad07: docs([DST-921]): Revise text component page to new component page structure.

  **Breaking Change**: Some propertys has been removed, including `className` and HtMLElement props.

- d224a2f: style([DST-721]): **Breaking Changes**: Deprecate B2B and Core themes
  - **_@marigold/theme-b2b_** and **_@marigold/theme-core_** are now deprecated and will no longer receive updates or maintenance. Please migrate to RUI theme package.
  - The **FieldGroup** component has been removed and is no longer available in `@marigold/components`.
  - All documentation and Storybook references to the B2B and Core themes, as well as FieldGroup, have been removed.
  - If you are using either of these themes , please update your project to our lates release.

### Minor Changes

- 854e00b: refa([DST-871]): Enhance Inline component to dynamically align buttons with input fields when descriptions are present.
- 430c266: feat([DSTSUP-158]): List accessibility for `<Stack>` component

  The `<Stack>` component supports a new property `asList` making it possible to provide accessibility when using a `<Stack>` which behaves as a list element. The `<List>` has an updated documentation.

### Patch Changes

- 98bea2e: docs([DST-917]): Revise Headline documentation
- 16f6dbb: fix[DST-812]: Migrate from UNSTABLE_portalContainer to UNSAFE_PortalProvider

  Changed UNSTABLE_portalContainer to UNSAFE_PortalProvider as UNSTABLE_portalContainer is deprecated.

- Updated dependencies [d224a2f]
  - @marigold/system@13.0.0

## 12.0.5

### Patch Changes

- a6bcd89: chore(deps): update react-aria
- Updated dependencies [a6bcd89]
  - @marigold/system@12.0.5

## 12.0.4

### Patch Changes

- 3e19b71: feat([DST-883]): New variant for RUI table. You can now use a new variant for RUI theme.
- ed72011: feat(DSTSUP-150): add `ghost` version to `<Menu>` + normalize svg sizes in buttons and menus
- 6c230c7: feat[DST-731]: Add ContextualHelp Component with Docs
  We added a new ContextualHelp component to provide inline help and guidance within the UI.
  It displays contextual information in a popover triggered by an icon button, with configurable placement, size, and icon variant (help or info).
  The component is accessible, supports both controlled and uncontrolled open states, and is designed for flexible content layout.
- 17d28b5: feat([DST-885]): update default `<Link>` styles and add link variant
- 5127d58: feat([DST-884]): add vertical alignment property (alignY) to table
- Updated dependencies [6c230c7]
  - @marigold/system@12.0.4

## 12.0.3

### Patch Changes

- 7451134: feat([DST-863]): Improve `Accordion.Header` when using additional content in the header.
- 12b00ed: feat[DST-856]: Add TimeField Component

  We added a new TimeField component to support time-based user input.
  It allows users to select and edit time values, with configurable granularity (hours, minutes, seconds) and optional 12/24-hour format.
  The component supports accessibility features like keyboard navigation.

- 73edbb0: feat([DST-866]): Support `alignX` and `alignY` properties for `<Grid>` component.
- Updated dependencies [12b00ed]
  - @marigold/system@12.0.3

## 12.0.2

### Patch Changes

- 0bca5d8: Update React aria components
- ca26659: refa([DST-715]): Refactor `<Calendar>` component, Fix resizing when open calendar listboxes
- Updated dependencies [0bca5d8]
- Updated dependencies [ca26659]
  - @marigold/system@12.0.2
  - @marigold/types@1.3.1

## 12.0.1

### Patch Changes

- 0e8211b: chore([DST-853]): Refa styles for `<Menu>` button
- af401e5: fix([DSTSUP-135]): Use correct padding on `<MultiSelect>` component
- 534ad77: refa([DST-738]): Adding checkmark icon as selection indicator in RUI theme for SelectList and Listbox components.
- Updated dependencies [0e8211b]
  - @marigold/system@12.0.1

## 12.0.0

### Major Changes

- 2ed500d: feat([DST-804]): Allow `Tag` to be used in forms and overhaul its docs

  BREACKING CHANGE: Remove the `allowsRemoving` prop. This didn't had an effect for a while and to make it more clear removing is enabled, if there is a function set on the `onRemove` prop.

- c30993e: refa([DST-816]): Remove children prop, only label is now available

  BREAKING CHANGE: The `children` prop is no longer supported in the `<Checkbox>`, `<Slider>` and `<Switch>` component to display a label. Use the dedicated `label? prop instead.

### Minor Changes

- 438b959: feat([DSTSUP-112]): Add sizes to RUI's `<Dialog>`
- fe4b9de: feat([DST-801]): Allow to format ranges with `<NumericFormat>`

### Patch Changes

- d7cfabd: fix([DST-808]): Don't render empty helptext when no description or error is present.
- 20ecd9c: fix([DST-803]): Span empty state over the whole table width.
- 4e510fb: [DST-763]: Migrate to eslint flat config.
- 9d57c1f: fix([DST-802]): remove unneeded classnames from `<Modal>`
- Updated dependencies [438b959]
- Updated dependencies [fe4b9de]
- Updated dependencies [4e0971e]
  - @marigold/system@12.0.0

## 11.5.0

### Minor Changes

- c9b95bc: feat([DST-799]): Add `unstyled` and `maxWidth` to `<Form>`

### Patch Changes

- 8dab2e6: chore: update `react-aria` (April 2025 release)
- 70399e4: style([DST-724]): Adjust required icon for form elements in RUI style
- 337f9ee: doc[DST-727]: add copyable examples to the pagination documentation.
- d24cee3: fix([DST-232]): Align icon in `<HelpText>` to the start of text begin.
- 4686a0d: refa([DST-754]): Add `<FocusScope>` to `<Pagination>` to improve focus state.
- c42767f: refa([DST-762]): support `label` prop for `<CheckBox>` and `<Switch>`.

  **Breaking Change**: Deprecate `children` property, use `label` instead. With the next major version `children` will be removed.

- 2a87f43: feat[DST-759]: Implement `<CloseButton>` component to be re-used into other components internally (e.g Dialog, Tag, Drawer and SectionMessage).
- Updated dependencies [8dab2e6]
- Updated dependencies [c9b95bc]
- Updated dependencies [2a87f43]
  - @marigold/system@11.5.0

## 11.4.1

### Patch Changes

- 81b2216: refa([DST-720]): Rename `option` to `item` in styles for `<ListBox>`

  **Breaking Change**: This change will break your styles if you use custom styles for the `<ListBox>` Component. `option` is now called `item`.

- 953cf3d: Making the dialog titles independant
- Updated dependencies [81b2216]
- Updated dependencies [953cf3d]
  - @marigold/system@11.4.1

## 11.4.0

### Patch Changes

- @marigold/system@11.4.0

## 11.3.0

### Minor Changes

- 611c2e8: feat(733): Introduce a `<Drawer>` component
- 7554cf9: refa([DST-755]): Cleanup `NumberField` styles for RUI + left align text when stepper is hidden

### Patch Changes

- 888e852: [DST-769]: use useId from `react-aria` utils to support React 17+
- 08ba5c7: chore([DSTSUP-109]): change visibility of icon to hidden when sorting…
- 8b404d2: fix([DST-750]): Do not set styles for content in `<Accordion>`
- Updated dependencies [611c2e8]
  - @marigold/system@11.3.0

## 11.2.3

### Patch Changes

- 3d1f8c6: feat(rui): Next version of RUI theme with small updates and styling fixes.
- Updated dependencies [3d1f8c6]
  - @marigold/system@11.2.3

## 11.2.2

### Patch Changes

- 9412037: RUI theme release 0.3.0
- 91c72e8: feat[DST-606]: Implement `<MultiSelect>` component

  Introcude `<MultiSelect>` as component!

- Updated dependencies [91c72e8]
  - @marigold/system@11.2.2

## 11.2.1

### Patch Changes

- 40db199: feat(rui): Add more styles to components
- 619b4b2: fix([DST-702]): add space for multiple selection mode in `<SelectList>`

  There were no space between `<Checkbox>` and `children` when using `<SelectList>` in multiple selection mode.
  - @marigold/system@11.2.1

## 11.2.0

### Minor Changes

- c387b43: feat: allow React >=17.0.0

### Patch Changes

- c387b43: feat: allow React >=17.0.0
- a31881d: fix(DST-696): Make it possible to only pass in the color name without a prefix
- Updated dependencies [c387b43]
- Updated dependencies [a31881d]
- Updated dependencies [c387b43]
  - @marigold/system@11.2.0
  - @marigold/types@1.3.0

## 11.1.1

### Patch Changes

- be665e7: fix(DST-691): Fix regression, allow to use custom color values with `<Text>`, `<Headline>` and `<SVG>`
- Updated dependencies [be665e7]
  - @marigold/system@11.1.1

## 11.1.0

### Minor Changes

- fd96b48: feat(DST-689): Allow to style body element and header row of a `<Table>`

### Patch Changes

- 300bfba: fix(DST-690): Rotate chevron when `Accordion.Item` is expanded + align header and content
- Updated dependencies [fd96b48]
  - @marigold/system@11.1.0

## 11.0.2

### Patch Changes

- 8e58923: fix([DSTSUP-104]): mobile behaviour for `<Popover>`

  `<Underlay>` stayed remaining open on small screens while `<Popover>` was correctly closing, fixed this and added styles for `<Popover>` back.
  - @marigold/system@11.0.2

## 11.0.1

### Patch Changes

- @marigold/system@11.0.1

## 11.0.0

### Major Changes

- 964e025: refa([DST-665]): Refactoring Accordion

  Added two Accordion components `Accordion.Header` and `Accordion.Content`.
  `Accordion.Header` replaces the title in `Accordion.Item`.
  `Accordion.Content` is now the place where the content needs to be.

  Reworked the `Accordion` Documentation Page.

- 82c869c: refa: improve `<Container>` and `<Breakout>` component

  **BREAKING CHANGE:** This PR includes breaking changes, because we removed and changed a lot ot the props API of `<Container>` and `<Breakout>`. The `<Container>` now only works with `<Text>` and `<Headline>` component. This allows for a smoother developer experience and prevents suprises.

  Make the `<Container>` and `<Breakout>` component more usable for real world scenarios.
  - `<Container>` supporst `space` style prop
  - simplify `<Container>` usage by removing unnecessary props
  - simplify `<Breakout>` and make it composable with other layout components
  - make `<Text>` and `<Headline>` adhere to a `<Container>` content length

- d96b809: refa(DST-629): Align `<XLoader>` modes with loading pattern naming convention

  **BREAKING CHANGE:** Rename `mode` prop to align with the "Loading state" pattern. Renamed `"fullsize"` to `"fullscreen"` and `"inline"` to `"section"`.

### Patch Changes

- Updated dependencies [964e025]
  - @marigold/system@11.0.0

## 10.2.1

### Patch Changes

- bb2049f: bugfix[DSTSUP-100]: Bug in pagination component
  - display of results counter fixed
  - when page size changed the first page will now be selected

- 7f0841d: fix(DSTSUP-102): Set dimensions of checkmark

  Fixes a bug in Safari where the checkmark was not displayed.
  - @marigold/system@10.2.1

## 10.2.0

### Minor Changes

- b89cd49: feat(DST-646): Improve a11y by translation fallback loading message

### Patch Changes

- dc53196: fix(DST-644): Make `<XLoader>` use underlay styles from theme in docs
  - @marigold/system@10.2.0

## 10.1.3

### Patch Changes

- Updated dependencies [8b7be8e]
  - @marigold/types@1.2.1
  - @marigold/system@10.1.3

## 10.1.2

### Patch Changes

- @marigold/system@10.1.2

## 10.1.1

### Patch Changes

- 17fd7b4: docs([DST-621]): Revise `<Tiles>` page

  Revised `<Tiles>` page according to our new structure of component pages.

- 93f783a: feat([DSTSUP-98]): introduce controlled dismissable `<SectionMessage>`

  Added possibility to control the dismissable state in `<SectionMessage>`, you can now use `onClose` and `close` to control the closing of a section message.

- d52e52f: docs([DST-624]): Revise `<Calendar>` page and change some properties
  - Revised the page according to our new template.
  - Rename `isDateUnavailable` to `dateUnavailable`.
  - Remove the props: `visibleDuration` and `pageBehavior`.
  - Added outline focus styles for keyboard navigation in both themes.

- d326823: bugfix([DST-627]): replace useState import from storybook

  Some controlled stories in Storybook were incorrect because the useState import from react was used, resulting in an error.

  The stories of the following component were affected:
  - Calendar
  - DateField
  - DatePicker
  - Dialog
  - HelpText
  - SearchField

- 85e8cba: feat(DST-608): Make `<XLoader>` accessible and update documentation
  - Refactored the `<XLoader>` component to be more accessible
  - Updated the `<XLoader>` documentation page
  - Adjusted styling to fit regular underlay styles when using "fullsize" mode

- 38d461d: docs([DST-628]): Revise `<SearchField>` page

  Revised `<SearchField>` documentation page according to the new structure.

- 425ce62: fix(`<Text>`): prevent `elementType` prop from being passed down into the DOM. This is a prop used interally to make `<Text>` polymorphic.
- Updated dependencies [85e8cba]
  - @marigold/system@10.1.1

## 10.1.0

### Minor Changes

- 83ad341: feat(dialog): Introduce a dedicated button to close a dialog

  Make it more convenient to have a button that closes the `<Dialog>`. With this, there is less need to use the child function to access the `close` method. Instead you can now use `<Button slot="close">` to render a close button.

### Patch Changes

- f2bae7e: fix: Remove `isOpen` from `<Select>`

  The `isOpen` prop was set by default. Remove it. Only required when controlled.

- 80a9f5b: fix(Text): Only apply `elementType` when RAC Text component is used.
- 2d701a6: docs[DST-611]: Revise `<Scrollable>` documentation page

  Revised the `<Scrollable>` page according to our new structure of component documentation pages.

- a917acf: refa: Remove icons dependency from components package

  Make `@marigold/components` not depend on `@marigold/icons` since this might bloat the bundling.

- 22200a0: docs([DST-581]): revise `<DateField>` page according to new component page structure

  Revised the `<DateField>` documentation page to our new layout of component pages.

- 222f674: refa[DST-607]: revise `<Badge>` page

  The `<Badge>` was revised according to our new component guidelines.

- ac29d40: refa[DST-610]: Revise `<Card>` page

  The `<Card>`is now revised according to our new component page guidelines.

- ebc53cb: refa[DST-598]: Improve `<Slider>` component

  The `<Slider>` component appears in a new guise. Functionalities and documentation have been significantly revised. So make sure to check out the Marigold documentation and storybook. It's worth it.

  Some key features are:
  - multithumb or range slider
  - visual indicator for selected track
  - use slider in forms

- 3bf3a8e: docs([DST-615]): Revise `<Center>` documentation

  Revised the `<Center>` page according to our new structure of component documentation.

- 2cb5d38: feat(DST-596): add loading indicator in `<Button>` component

  Introduced a new loading indicator for the `<Button>` component's loading state, enhancing the visibility of its loading status. The `<Button>` now supports a loading property for this functionality.

- 313f004: docs([DST-609]): Revise `<Columns>` documentation page

  Revised the `<Columns>` page according to our new structure of component documentation pages.

- Updated dependencies [ebc53cb]
  - @marigold/system@10.1.0

## 10.0.0

### Major Changes

- 65608b4: fix([DSTSUP-94]): Adjust date unavailable property from `<DatePicker>`

  **Breaking Change:** Adjusted `isDateUnavailable` prop to our code guidelines `dateUnavailable`

  Added disabled styles for `data-unavailable` in both b2b and core theme

- caefbe4: refa(listbox): Allow sections in `<Combobox>` and `<Autocomplete>`, adjust Section API in `<Select>`, `<Combobox>` and `<Autocomplete>`.
  - Added the possibility to use sections with `<Combobox>` and `<Autocomplete>`
  - Refactored the `<Section>` (from `<Listbox>`) to fit our API, no need for the extra `<Header>` anymore. Instead you can do `<Select.Section header="My header">`, same for the other components
  - Renamed `<Item>` to `<Option>` in `<Combobox>` and `<Autocomplete>` to align with `<Select>`
  - Updated the docs for `<Select>`, `<Combobox>` and `<Autocomplete>`
  - Updated Storybook for `<Select>`, `<Combobox>` and `<Autocomplete>` with section stories
  - Renamed the part of the `<ListBox>` accordingly (from `sectionTitle` to `header`)

    **BREAKING CHANGE:** We changed the API of the `<Section>` component that is used in `<Select>`, `<Combobox>` and `<Autocomplete>`. It is no longer necessary to add a `Header` within the `<Section>`.

    Use the newly added `header` prop instead. Additionally, to unify the APIs all choices of `<Select>`, `<Combobox>` and `<Autocomplete>` are now called `<Option>` instead of `<Item>`.

- 2d9917f: **Breaking changes**
  - `Dialog.Headline` has been renamed to `Dialog.Title`. Please update your code accordingly.
  - `<Dialog.Content>` and `<Dialog.Actions>` have been introduced for better organization and flexibility.
  - The internal layout now uses grid areas, ensuring consistent ordering and layout of the dialog elements.
  - Existing implementations of the `<Dialog>` component will need to be updated to use these new subcomponents.

### Minor Changes

- 6f8e3a2: style(dialog): make `<Dialog>` sizes responsive

  Using `size` with a `<Dialog>` will allow the dialog to be at most sm/md/lg wide. Will use full width on smaller screens.

- 6687af7: refa: remove footer from `<Dialog>` + allow styles
  - dialogs can only have action now
  - align buttons in `<Dialog.Actions>` correctly

- 2babc0b: feat(components): Mark layout components as regions for accessibility.

  Added the ability to mark layout components as regions (ARIA role). This improves accessibility by allowing assistive technologies to identify significant sections of the page, making navigation easier for users with disabilities.

- 956982a: feat(components): Make `<Text>` and `<Headline>` accessible by allowing ARIA labelling props

  `<Text>` and `<Headline>` will no longer cause type errors when ARIA labelling is used (`aria-label`, `id`, ...).

- df04623: Adding size to dialog component

### Patch Changes

- 7ea3838: feat(Menu): pass `aria-label` to menu button instead of menu
- f18c8aa: [DST-494]: add loading states pattern

  [DST-494]: added prop `mode`to the `<XLoader />` to support inline and full-section loading

- d5386e4: fix(components): Display `<Checkbox>` focus ring and adjust focus ring of `<Table>`

  Focus ring was not showing for the `<Checkbox>`. It does now!

- 5c029ec: feat(components): Expose `Selection` type for easy usage with `Table` and other components

  When working with a `<Table>` you can now use

  ```ts
  import type { Selection } from '@marigold/components';
  ```

  instead of creating the type.

- 2169b6f: bugfix([DSTSUP-92]): fixed variants in table stories

  At certain stories the control variants doesn't worked properly. Now it should work at least for all table stories.

- bfd2843: chore: refa `<Text>` component. Based on the slot property it now takes the RAC text or not. Needed to prevent other components breaking.
- 0e77996: docs([DST-572]): Adding a general form guideline in docs explaining different concepts such as when to use lable and help text
- b8cd92a: feat: `CheckboxGroup` can now be used as a compound component
  - Refactored the `CheckboxGroup` to be a compound component and align it with other components: `<CheckboxGroup>` -> `<Checkbox.Group>`
  - Adjusted the Checkbox appearance demo a bit

- 45fb3c4: chore(deps): update react-aria to 1.4
- f6a132c: docs([DST-582]): revise `<SectionMessage>` page according to new component page structure
  feat(components): add close button on `<SectionMessage>`

  Revised the `<SectionMessage>` documentation page to our new layout of component pages. And added a close button to allow the user to dismiss the `<SectionMessage>` this is now aligned with our feedback message pattern.

- Updated dependencies [caefbe4]
- Updated dependencies [6687af7]
- Updated dependencies [2babc0b]
- Updated dependencies [45fb3c4]
- Updated dependencies [956982a]
  - @marigold/system@10.0.0
  - @marigold/types@1.2.0
  - @marigold/icons@1.2.58

## 9.0.2

### Patch Changes

- [#4116](https://github.com/marigold-ui/marigold/pull/4116) [`de0c9e9`](https://github.com/marigold-ui/marigold/commit/de0c9e94584b3f1733bda09722b0e2eb2fc0a8eb) Thanks [@aromko](https://github.com/aromko)! - docs[DST-513]: Revise `<Autocomplete>` component page.

- [#4102](https://github.com/marigold-ui/marigold/pull/4102) [`d700af0`](https://github.com/marigold-ui/marigold/commit/d700af043a720a231cd4f6de03f59b62b945727f) Thanks [@sebald](https://github.com/sebald)! - feat: add `as` prop to Text to render different elements

- [#4071](https://github.com/marigold-ui/marigold/pull/4071) [`406fd1f`](https://github.com/marigold-ui/marigold/commit/406fd1fed939f75a6731d5e0ec4baa40751dedc8) Thanks [@sarahgm](https://github.com/sarahgm)! - docs[DST-503]:Revise Select and add slots to text component

- [#4125](https://github.com/marigold-ui/marigold/pull/4125) [`46f06db`](https://github.com/marigold-ui/marigold/commit/46f06dbb3cc38c17aeb1734fa0b8733c4055fcc4) Thanks [@aromko](https://github.com/aromko)! - docs[DST-517]: revise `<Tabs>` component

- [#4146](https://github.com/marigold-ui/marigold/pull/4146) [`66eae8f`](https://github.com/marigold-ui/marigold/commit/66eae8f4ba8949ebabfcfa26de36a147b7765d38) Thanks [@sarahgm](https://github.com/sarahgm)! - fix: adjust visibility for autocomplete clear button

- [#4143](https://github.com/marigold-ui/marigold/pull/4143) [`77fe4ad`](https://github.com/marigold-ui/marigold/commit/77fe4adb2a9184d52d375eeca4f0993e8d43b7de) Thanks [@aromko](https://github.com/aromko)! - Bugfix: fix datepicker storybook Controlled example

- [#4134](https://github.com/marigold-ui/marigold/pull/4134) [`d35cc6d`](https://github.com/marigold-ui/marigold/commit/d35cc6d7a66996e9da91936e736a7db57a4a2fd3) Thanks [@sarahgm](https://github.com/sarahgm)! - fix: fix DOM tree for empty tables

- [#4110](https://github.com/marigold-ui/marigold/pull/4110) [`b2b79d4`](https://github.com/marigold-ui/marigold/commit/b2b79d4daf0ab4950a255039729d216023af1764) Thanks [@aromko](https://github.com/aromko)! - docs[DST-511]: Revise switch component.

- [#4115](https://github.com/marigold-ui/marigold/pull/4115) [`0523f69`](https://github.com/marigold-ui/marigold/commit/0523f69e6bd370ae5be57a5b28cc341b3bb34b82) Thanks [@sarahgm](https://github.com/sarahgm)! - fix: fix SelectListItem layout

- [#4103](https://github.com/marigold-ui/marigold/pull/4103) [`b8c991f`](https://github.com/marigold-ui/marigold/commit/b8c991fc249f69fab09d9aa3c6a71923cf8324de) Thanks [@sarahgm](https://github.com/sarahgm)! - docs[DST-507]: revise `<Inline>` page

- Updated dependencies []:
  - @marigold/system@9.0.2
  - @marigold/icons@1.2.57

## 9.0.1

### Patch Changes

- [#4056](https://github.com/marigold-ui/marigold/pull/4056) [`5d53af4`](https://github.com/marigold-ui/marigold/commit/5d53af4ef32d8f70ae8d2d84db4fbfdd60998e79) Thanks [@aromko](https://github.com/aromko)! - [DST-504]: Sorting indicator is shown only on sorted column.

- [#4042](https://github.com/marigold-ui/marigold/pull/4042) [`965512c`](https://github.com/marigold-ui/marigold/commit/965512c113938cac629bb6cc518926f0d600b40f) Thanks [@sebald](https://github.com/sebald)! - feat: allow to render an empty state when collection of `<Table>` is empty

- [#4039](https://github.com/marigold-ui/marigold/pull/4039) [`9598df4`](https://github.com/marigold-ui/marigold/commit/9598df4ed6ac3fa72620d3b2b41d47a451a55d79) Thanks [@sarahgm](https://github.com/sarahgm)! - chore[DST-487]: align core styles to marigold

- Updated dependencies []:
  - @marigold/system@9.0.1
  - @marigold/icons@1.2.56

## 9.0.0

### Major Changes

- [#3994](https://github.com/marigold-ui/marigold/pull/3994) [`41428b3`](https://github.com/marigold-ui/marigold/commit/41428b3ac939ff970149e046cd31d1d8aacbd9bc) Thanks [@sebald](https://github.com/sebald)! - fix: remove `HTMLProps` from components

### Patch Changes

- [#4032](https://github.com/marigold-ui/marigold/pull/4032) [`0bf0940`](https://github.com/marigold-ui/marigold/commit/0bf0940842eca39810cb644e4b3b935eaf0f2f4c) Thanks [@sebald](https://github.com/sebald)! - fix([DST-501]): Pass down appearance props and use context from CheckboxGroup to apply label width

- [#4026](https://github.com/marigold-ui/marigold/pull/4026) [`94e9a1b`](https://github.com/marigold-ui/marigold/commit/94e9a1be5ec8ed56aabab335b4867903161c60b8) Thanks [@sebald](https://github.com/sebald)! - fix: correctly apply styles to `<Select>` icon

- [#4028](https://github.com/marigold-ui/marigold/pull/4028) [`db4fa1d`](https://github.com/marigold-ui/marigold/commit/db4fa1d08c80a90b05352bd4ec2e53b0084f843f) Thanks [@sebald](https://github.com/sebald)! - docs: Introduce an appearance demo

- [#4034](https://github.com/marigold-ui/marigold/pull/4034) [`6195189`](https://github.com/marigold-ui/marigold/commit/619518955f1a98046820d9a577355d07da3f819d) Thanks [@sebald](https://github.com/sebald)! - fix([DST-500]): fix popover placement

- [#4033](https://github.com/marigold-ui/marigold/pull/4033) [`449de9b`](https://github.com/marigold-ui/marigold/commit/449de9b61c95b1fd848dc31d33143f5e73197383) Thanks [@sebald](https://github.com/sebald)! - fix([DST-501]): Don't render helptext if there is no error and description.

- [#4027](https://github.com/marigold-ui/marigold/pull/4027) [`391dcd1`](https://github.com/marigold-ui/marigold/commit/391dcd18ea761494ac242ffbfe3e356ab6bbdea8) Thanks [@sebald](https://github.com/sebald)! - fix: pass down appearance props to `FieldBase` in `Select` and `TextField`

- Updated dependencies []:
  - @marigold/system@9.0.0
  - @marigold/icons@1.2.55

## 8.0.2

### Patch Changes

- [#3992](https://github.com/marigold-ui/marigold/pull/3992) [`ed3bd89`](https://github.com/marigold-ui/marigold/commit/ed3bd8975c535817ca904bd1f17b1a4009950e2b) Thanks [@sebald](https://github.com/sebald)! - refa: use `FieldErrorContext` in `<HelpText>` and fix `key` issue

- [#4005](https://github.com/marigold-ui/marigold/pull/4005) [`c64d71e`](https://github.com/marigold-ui/marigold/commit/c64d71e190ba7b361fefeb94e25daa8715050448) Thanks [@OsamaAbdellateef](https://github.com/OsamaAbdellateef)! - Add ref to datepicker

- [#3985](https://github.com/marigold-ui/marigold/pull/3985) [`864ed08`](https://github.com/marigold-ui/marigold/commit/864ed08bbc7305292e4777baad795b39e8c171f1) Thanks [@sarahgm](https://github.com/sarahgm)! - fix: adjust the triggerwidth of the autocomplete

- Updated dependencies []:
  - @marigold/system@8.0.2
  - @marigold/icons@1.2.54

## 8.0.1

### Patch Changes

- [#3979](https://github.com/marigold-ui/marigold/pull/3979) [`a02f284`](https://github.com/marigold-ui/marigold/commit/a02f284baa1e4bc78dbad960377810a1665a5c49) Thanks [@sarahgm](https://github.com/sarahgm)! - Fix: fix some props and add command to build step

- Updated dependencies [[`a02f284`](https://github.com/marigold-ui/marigold/commit/a02f284baa1e4bc78dbad960377810a1665a5c49)]:
  - @marigold/system@8.0.1
  - @marigold/icons@1.2.53

## 8.0.0

### Major Changes

- [#3939](https://github.com/marigold-ui/marigold/pull/3939) [`2cde433`](https://github.com/marigold-ui/marigold/commit/2cde433e21bc49e378b96c9d812baf21914cf382) Thanks [@sarahgm](https://github.com/sarahgm)! - feat[DST-481]: rename `<Message>` in `<SectionMessage>`

- [#3967](https://github.com/marigold-ui/marigold/pull/3967) [`0773aa8`](https://github.com/marigold-ui/marigold/commit/0773aa8cd6ee71faf4f0d04f80f33cbe7fc56202) Thanks [@sebald](https://github.com/sebald)! - refa: Update TypeScript and adjust `<NumericFormat>` props

- [#3940](https://github.com/marigold-ui/marigold/pull/3940) [`9c5b80c`](https://github.com/marigold-ui/marigold/commit/9c5b80c7a1dbfef5e1e7c2a557fc17f81640945c) Thanks [@sarahgm](https://github.com/sarahgm)! - [DST-461]: refactor `<Message>` component

### Minor Changes

- [#3942](https://github.com/marigold-ui/marigold/pull/3942) [`5977cba`](https://github.com/marigold-ui/marigold/commit/5977cba2ce729ea32f9db869e9c19e16032e58ec) Thanks [@OsamaAbdellateef](https://github.com/OsamaAbdellateef)! - Keep our documentation props table dynamic

### Patch Changes

- [#3959](https://github.com/marigold-ui/marigold/pull/3959) [`d053e37`](https://github.com/marigold-ui/marigold/commit/d053e37f49ef382ea33c7743d0d67d89153ccc9e) Thanks [@sebald](https://github.com/sebald)! - chore: make github linter happy

- Updated dependencies [[`2cde433`](https://github.com/marigold-ui/marigold/commit/2cde433e21bc49e378b96c9d812baf21914cf382), [`0773aa8`](https://github.com/marigold-ui/marigold/commit/0773aa8cd6ee71faf4f0d04f80f33cbe7fc56202), [`2658e2f`](https://github.com/marigold-ui/marigold/commit/2658e2f075c9aaae89b5817a864313f887c1a8fe), [`5977cba`](https://github.com/marigold-ui/marigold/commit/5977cba2ce729ea32f9db869e9c19e16032e58ec), [`3f7a4ec`](https://github.com/marigold-ui/marigold/commit/3f7a4ec80a4b56fea3c63e44b71ad86fa36e3d75)]:
  - @marigold/system@8.0.0
  - @marigold/types@1.1.1
  - @marigold/icons@1.2.52

## 7.8.2

### Patch Changes

- Updated dependencies []:
  - @marigold/system@7.8.2
  - @marigold/icons@1.2.51

## 7.8.1

### Patch Changes

- [#3924](https://github.com/marigold-ui/marigold/pull/3924) [`290dc0e`](https://github.com/marigold-ui/marigold/commit/290dc0e8b5b5fc1492d391d8e6156bd849f0b37d) Thanks [@sebald](https://github.com/sebald)! - fix: inconsistent naming of `SelectList`

- Updated dependencies []:
  - @marigold/system@7.8.1
  - @marigold/icons@1.2.50

## 7.8.0

### Minor Changes

- [#3913](https://github.com/marigold-ui/marigold/pull/3913) [`8c4631f`](https://github.com/marigold-ui/marigold/commit/8c4631f53744e9316f4d6ae325602de8287bbe86) Thanks [@sebald](https://github.com/sebald)! - feat: Introduce `Grid` component

### Patch Changes

- Updated dependencies [[`8c4631f`](https://github.com/marigold-ui/marigold/commit/8c4631f53744e9316f4d6ae325602de8287bbe86)]:
  - @marigold/system@7.8.0
  - @marigold/icons@1.2.49

## 7.7.2

### Patch Changes

- Updated dependencies []:
  - @marigold/system@7.7.2
  - @marigold/icons@1.2.48

## 7.7.1

### Patch Changes

- [#3893](https://github.com/marigold-ui/marigold/pull/3893) [`f57caec`](https://github.com/marigold-ui/marigold/commit/f57caecd8c964ba2012bf1fcab9b15a15a58080d) Thanks [@sarahgm](https://github.com/sarahgm)! - feat: add className to MarigoldProvider

- [#3898](https://github.com/marigold-ui/marigold/pull/3898) [`a54d186`](https://github.com/marigold-ui/marigold/commit/a54d186bf53da1a0afa6ee22a7711a803a155d6a) Thanks [@sebald](https://github.com/sebald)! - feat: Ensure datepicker shows only date by default

- Updated dependencies []:
  - @marigold/system@7.7.1
  - @marigold/icons@1.2.47

## 7.7.0

### Minor Changes

- [#3892](https://github.com/marigold-ui/marigold/pull/3892) [`3f02ea1`](https://github.com/marigold-ui/marigold/commit/3f02ea15fab7b27907b0b478d479d6f2766e3ab2) Thanks [@sebald](https://github.com/sebald)! - feat: Allow to disable keyboard navigation on `Table`

### Patch Changes

- [#3885](https://github.com/marigold-ui/marigold/pull/3885) [`72ece08`](https://github.com/marigold-ui/marigold/commit/72ece08fe8009ee19b05c2ad8796658dfa91ebb8) Thanks [@sebald](https://github.com/sebald)! - fix: `getColor` correctly works with deeply nested values

- [#3880](https://github.com/marigold-ui/marigold/pull/3880) [`4a59427`](https://github.com/marigold-ui/marigold/commit/4a59427fc1d4c14b1971c07778de1977cdde5dda) Thanks [@sebald](https://github.com/sebald)! - chore: cleanup peerdeeps

- Updated dependencies [[`72ece08`](https://github.com/marigold-ui/marigold/commit/72ece08fe8009ee19b05c2ad8796658dfa91ebb8), [`4a59427`](https://github.com/marigold-ui/marigold/commit/4a59427fc1d4c14b1971c07778de1977cdde5dda)]:
  - @marigold/system@7.7.0
  - @marigold/icons@1.2.46

## 7.6.0

### Minor Changes

- [#3841](https://github.com/marigold-ui/marigold/pull/3841) [`05d2ca0`](https://github.com/marigold-ui/marigold/commit/05d2ca03fbac80de9a1b6887932301b0d91691f2) Thanks [@sebald](https://github.com/sebald)! - feat: Allow configure position of menu popover

- [#3708](https://github.com/marigold-ui/marigold/pull/3708) [`af1807b`](https://github.com/marigold-ui/marigold/commit/af1807b4335022bcd12db0d454992ef8bf6b2cc7) Thanks [@aromko](https://github.com/aromko)! - Creating new component `SelectList`

### Patch Changes

- Updated dependencies []:
  - @marigold/system@7.6.0
  - @marigold/icons@1.2.45

## 7.5.4

### Patch Changes

- Updated dependencies []:
  - @marigold/system@7.5.4
  - @marigold/icons@1.2.44

## 7.5.3

### Patch Changes

- [#3834](https://github.com/marigold-ui/marigold/pull/3834) [`7fd7ad7`](https://github.com/marigold-ui/marigold/commit/7fd7ad7393ed524e5c72b4eecea896ffc67e7c86) Thanks [@OsamaAbdellateef](https://github.com/OsamaAbdellateef)! - Adding cursor hover for tag component in multiselect

- [#3824](https://github.com/marigold-ui/marigold/pull/3824) [`879a0e1`](https://github.com/marigold-ui/marigold/commit/879a0e12368318f4535792ed09917481fbd46f3b) Thanks [@OsamaAbdellateef](https://github.com/OsamaAbdellateef)! - Adding Multiselect guideline

- [#3829](https://github.com/marigold-ui/marigold/pull/3829) [`81a84e5`](https://github.com/marigold-ui/marigold/commit/81a84e520dc9021d2b813ee345e8af14368b237e) Thanks [@sarahgm](https://github.com/sarahgm)! - chore[DSTSUP-65]: fix demo and add overlayprovider to tooltip

- Updated dependencies []:
  - @marigold/system@7.5.3
  - @marigold/icons@1.2.43

## 7.5.2

### Patch Changes

- [#3828](https://github.com/marigold-ui/marigold/pull/3828) [`f996764`](https://github.com/marigold-ui/marigold/commit/f99676498dd62ffa671314b18be140967162b69b) Thanks [@aromko](https://github.com/aromko)! - BUGFIX: fix onClear on SearchInput.tsx

- [#3827](https://github.com/marigold-ui/marigold/pull/3827) [`95ce246`](https://github.com/marigold-ui/marigold/commit/95ce246e7367031ec2241c9dd40e89a56bbb3547) Thanks [@sebald](https://github.com/sebald)! - fix: restore default `collapseAt` for `<Columns>`

- Updated dependencies []:
  - @marigold/system@7.5.2
  - @marigold/icons@1.2.42

## 7.5.1

### Patch Changes

- [#3802](https://github.com/marigold-ui/marigold/pull/3802) [`d4479c7`](https://github.com/marigold-ui/marigold/commit/d4479c770b3833f0dbdaa488fabed5aee5d009ce) Thanks [@sarahgm](https://github.com/sarahgm)! - fix: changing the token back to z-40 from underlay

- [#3777](https://github.com/marigold-ui/marigold/pull/3777) [`02f1934`](https://github.com/marigold-ui/marigold/commit/02f1934f85d58ffd694e234a0b7e45dadc7e55cf) Thanks [@sarahgm](https://github.com/sarahgm)! - [DST-271]:feat: Column allow fit width of item

- [#3810](https://github.com/marigold-ui/marigold/pull/3810) [`dea175a`](https://github.com/marigold-ui/marigold/commit/dea175a3c3d848db98a8ab5664c35e2bbce41d74) Thanks [@aromko](https://github.com/aromko)! - [DSTSUP-60]: add examples using state in table with input fields
  [DSTSUP-60]: add `useListData` hook to docs

- [#3812](https://github.com/marigold-ui/marigold/pull/3812) [`3d1e813`](https://github.com/marigold-ui/marigold/commit/3d1e8135d6af203400b4610b128037bed05ab0b1) Thanks [@sarahgm](https://github.com/sarahgm)! - [DSTSUP-59]:fix if no label no gap style

- [#3803](https://github.com/marigold-ui/marigold/pull/3803) [`886ff54`](https://github.com/marigold-ui/marigold/commit/886ff5424e44e20f8e65551bde6e3d8373d849a7) Thanks [@sarahgm](https://github.com/sarahgm)! - fix: add possibility to align Checkbox to FieldGroups

- Updated dependencies [[`fba5e92`](https://github.com/marigold-ui/marigold/commit/fba5e92e8e70de0c3a65696cd2c462b6dfa7819e)]:
  - @marigold/system@7.5.1
  - @marigold/icons@1.2.41

## 7.5.0

### Minor Changes

- [#3767](https://github.com/marigold-ui/marigold/pull/3767) [`6de438b`](https://github.com/marigold-ui/marigold/commit/6de438b81cd21da9d57e1312692938817b359b16) Thanks [@sarahgm](https://github.com/sarahgm)! - [DSTSUP-53]:feat: text variant muted for b2b theme

### Patch Changes

- [#3764](https://github.com/marigold-ui/marigold/pull/3764) [`ade96cf`](https://github.com/marigold-ui/marigold/commit/ade96cf23f071140d8d935dc16c9096659b70bce) Thanks [@sarahgm](https://github.com/sarahgm)! - [DSTSUP-54]: feat: update link token in core theme

- [#3772](https://github.com/marigold-ui/marigold/pull/3772) [`d6c44fa`](https://github.com/marigold-ui/marigold/commit/d6c44fa342d1221f42a8d4f82889c70865b97b39) Thanks [@OsamaAbdellateef](https://github.com/OsamaAbdellateef)! - Fix Select component in small screens

- Updated dependencies [[`5643257`](https://github.com/marigold-ui/marigold/commit/5643257afd66f093b45ca303876085b4c2b80e32), [`07d9277`](https://github.com/marigold-ui/marigold/commit/07d927746893c846200c2ca6ee6977d50a4ed5a4)]:
  - @marigold/system@7.5.0
  - @marigold/icons@1.2.40

## 7.4.0

### Minor Changes

- [#3702](https://github.com/marigold-ui/marigold/pull/3702) [`dbaadeb`](https://github.com/marigold-ui/marigold/commit/dbaadeb54251f39f54c49ab9144f837711c764d5) Thanks [@sarahgm](https://github.com/sarahgm)! - [DST-279]: remove overlay provider

- [#3713](https://github.com/marigold-ui/marigold/pull/3713) [`2b9e03e`](https://github.com/marigold-ui/marigold/commit/2b9e03effbbcc63e50781448b89f4e9062c4d0e5) Thanks [@sebald](https://github.com/sebald)! - feat: Render empty state of `<Tag>`

### Patch Changes

- [#3750](https://github.com/marigold-ui/marigold/pull/3750) [`ebea32e`](https://github.com/marigold-ui/marigold/commit/ebea32e2e2d875de430eea07d7f31e2ed23fd21a) Thanks [@sebald](https://github.com/sebald)! - fix([DSTSUP-31]): prevent immediately selection is Select/Combobox/Autocomplete

- [#3722](https://github.com/marigold-ui/marigold/pull/3722) [`c61895d`](https://github.com/marigold-ui/marigold/commit/c61895db7fbc3cee7fd0d622518f64d881da7f9b) Thanks [@sebald](https://github.com/sebald)! - fix: core `linedTable` variant works again

- [#3674](https://github.com/marigold-ui/marigold/pull/3674) [`3d66a58`](https://github.com/marigold-ui/marigold/commit/3d66a58ca0843a9586e37a87cdfb41b6a6318fd6) Thanks [@sebald](https://github.com/sebald)! - docs: Add docs for `<Form>`

- [#3720](https://github.com/marigold-ui/marigold/pull/3720) [`4d2f94f`](https://github.com/marigold-ui/marigold/commit/4d2f94fcfe17d510298ef0e545736f6dfd6b5992) Thanks [@sarahgm](https://github.com/sarahgm)! - fix[DSTSUP-41]: Combobox styles for icon

- [#3715](https://github.com/marigold-ui/marigold/pull/3715) [`7969fd9`](https://github.com/marigold-ui/marigold/commit/7969fd9d38275c6dbad0d80d2b84c8e8e365dfa4) Thanks [@sebald](https://github.com/sebald)! - fix: add placeholder prop to `Combobox` types

- Updated dependencies [[`4d2f94f`](https://github.com/marigold-ui/marigold/commit/4d2f94fcfe17d510298ef0e545736f6dfd6b5992)]:
  - @marigold/system@7.4.0
  - @marigold/icons@1.2.39

## 7.3.3

### Patch Changes

- [#3690](https://github.com/marigold-ui/marigold/pull/3690) [`b37c3ee`](https://github.com/marigold-ui/marigold/commit/b37c3eebc8b859d7c6b6e35290203d0eb393a1eb) Thanks [@sebald](https://github.com/sebald)! - fix: unify clear buttons in search fields

- Updated dependencies []:
  - @marigold/system@7.3.3
  - @marigold/icons@1.2.38

## 7.3.2

### Patch Changes

- [#3683](https://github.com/marigold-ui/marigold/pull/3683) [`c2c7e71`](https://github.com/marigold-ui/marigold/commit/c2c7e71a405adabec937a5ff0b087b7a8b6c1c8d) Thanks [@sebald](https://github.com/sebald)! - fix: `placeholder` prop was missing on `TextArea`

- Updated dependencies []:
  - @marigold/system@7.3.2
  - @marigold/icons@1.2.37

## 7.3.1

### Patch Changes

- [#3660](https://github.com/marigold-ui/marigold/pull/3660) [`35ff260`](https://github.com/marigold-ui/marigold/commit/35ff26022c0815f37037ea1054471ac3a5302910) Thanks [@sarahgm](https://github.com/sarahgm)! - fix: fix `Switch` positioning in themes

- [#3668](https://github.com/marigold-ui/marigold/pull/3668) [`01148ac`](https://github.com/marigold-ui/marigold/commit/01148aca8c0dc0c236bc698b2fcc8980a5aa6470) Thanks [@OsamaAbdellateef](https://github.com/OsamaAbdellateef)! - [DSTSUP-30]: Fix-select-width

- [#3676](https://github.com/marigold-ui/marigold/pull/3676) [`63d407e`](https://github.com/marigold-ui/marigold/commit/63d407e11c8ec31ce5375868f174b306d5cda8f1) Thanks [@sebald](https://github.com/sebald)! - feat: use `size-` util (also fixes linting)

- Updated dependencies [[`f8ed8d1`](https://github.com/marigold-ui/marigold/commit/f8ed8d13ef4bfcbe150cf1ffcfefff0aee233e8a), [`63d407e`](https://github.com/marigold-ui/marigold/commit/63d407e11c8ec31ce5375868f174b306d5cda8f1)]:
  - @marigold/icons@1.2.36
  - @marigold/system@7.3.1

## 7.3.0

### Minor Changes

- [#3644](https://github.com/marigold-ui/marigold/pull/3644) [`b4999d8`](https://github.com/marigold-ui/marigold/commit/b4999d8ecc9118df94b57f03dd67a80df4af7576) Thanks [@sebald](https://github.com/sebald)! - feat: `getColor` util

- [#3651](https://github.com/marigold-ui/marigold/pull/3651) [`8b6f34a`](https://github.com/marigold-ui/marigold/commit/8b6f34abf562158ea4bfbd6ad7a8a33c143a929f) Thanks [@sebald](https://github.com/sebald)! - feat: Expose `I18nProvider`

- [#3621](https://github.com/marigold-ui/marigold/pull/3621) [`3c72997`](https://github.com/marigold-ui/marigold/commit/3c729971879d41543ef074bab6b9874a283039d4) Thanks [@sarahgm](https://github.com/sarahgm)! - DST-[266]:feat: use new b2b tokens in code

### Patch Changes

- [#3653](https://github.com/marigold-ui/marigold/pull/3653) [`34a7482`](https://github.com/marigold-ui/marigold/commit/34a748234747b91cb3b4fb9cb4c6708508ac05aa) Thanks [@sebald](https://github.com/sebald)! - fix([DSTSUP-23]): Correctly prefix days/months with zeroes

- [#3654](https://github.com/marigold-ui/marigold/pull/3654) [`fd16ef5`](https://github.com/marigold-ui/marigold/commit/fd16ef5f593d0bebaff24563edf663ad5a542feb) Thanks [@sebald](https://github.com/sebald)! - fix([DSTSUP-19]): Allow Popovers to outgrow their trigger element

- [#3645](https://github.com/marigold-ui/marigold/pull/3645) [`7e3aa28`](https://github.com/marigold-ui/marigold/commit/7e3aa287a2d3987ff82d2f7cda37194db3533cfa) Thanks [@OsamaAbdellateef](https://github.com/OsamaAbdellateef)! - Adding onClear prop over Autocomplete component

- [#3656](https://github.com/marigold-ui/marigold/pull/3656) [`c1fb6aa`](https://github.com/marigold-ui/marigold/commit/c1fb6aa690caa0bd316ad93a9ffa3ac045afeb2e) Thanks [@sarahgm](https://github.com/sarahgm)! - feat[DSTSUP-17]: add placeholder text styles for b2b theme

- [#3649](https://github.com/marigold-ui/marigold/pull/3649) [`299941b`](https://github.com/marigold-ui/marigold/commit/299941b52c027f8c203ba5b13335ab22b9441e13) Thanks [@sebald](https://github.com/sebald)! - feat([DSTSUP-22]): Disable `cmd+a` (open all items) in `<Accordion>`

- Updated dependencies [[`b4999d8`](https://github.com/marigold-ui/marigold/commit/b4999d8ecc9118df94b57f03dd67a80df4af7576)]:
  - @marigold/system@7.3.0
  - @marigold/icons@1.2.35

## 7.2.0

### Minor Changes

- [#3592](https://github.com/marigold-ui/marigold/pull/3592) [`0b23a25`](https://github.com/marigold-ui/marigold/commit/0b23a25efa8be6bf0dcc6cbb315b6fb4a0ad9dfd) Thanks [@sebald](https://github.com/sebald)! - feat: Enable built-in browser validation

- [#3596](https://github.com/marigold-ui/marigold/pull/3596) [`9f1ae32`](https://github.com/marigold-ui/marigold/commit/9f1ae32297f6e5d3c08ce861b4e497a15bf06b37) Thanks [@OsamaAbdellateef](https://github.com/OsamaAbdellateef)! - Added new Helpers components `NumericFormat` & `DateFormat`

- [#3589](https://github.com/marigold-ui/marigold/pull/3589) [`b228e09`](https://github.com/marigold-ui/marigold/commit/b228e099be8940b6ea50bdc6ad8ef6e52ddc4c3d) Thanks [@sarahgm](https://github.com/sarahgm)! - chore: Update `react-aria-components` to v1.0.0

- [#3575](https://github.com/marigold-ui/marigold/pull/3575) [`cba7099`](https://github.com/marigold-ui/marigold/commit/cba7099f1f89b30f23be0074134c224c7ba173b1) Thanks [@sarahgm](https://github.com/sarahgm)! - feat[DST-263]: new component `<Scrollable>`!!!

- [#3593](https://github.com/marigold-ui/marigold/pull/3593) [`46e1a41`](https://github.com/marigold-ui/marigold/commit/46e1a41551b9524668836dc4ed085a6780e10d10) Thanks [@OsamaAbdellateef](https://github.com/OsamaAbdellateef)! - Adding sticky header feature to tables

### Patch Changes

- [#3517](https://github.com/marigold-ui/marigold/pull/3517) [`7a8d40a`](https://github.com/marigold-ui/marigold/commit/7a8d40abdeb34d28cab0771269e1cfc6b7f4b1f0) Thanks [@sarahgm](https://github.com/sarahgm)! - chore[DST-220]: seperate data-theme attribute and classnames on provider (so you don't need any data-theme attribute anymore)

- [#3623](https://github.com/marigold-ui/marigold/pull/3623) [`6697a67`](https://github.com/marigold-ui/marigold/commit/6697a67c11f251b8361f8be522b8c4be608455dc) Thanks [@sarahgm](https://github.com/sarahgm)! - chore: [DSTSUP-13]: add disabled also on the `<ActionMenu>`

- [#3639](https://github.com/marigold-ui/marigold/pull/3639) [`d76a835`](https://github.com/marigold-ui/marigold/commit/d76a83587c3d839c50deceb7303ddb59fc38f4b1) Thanks [@OsamaAbdellateef](https://github.com/OsamaAbdellateef)! - Fixing Table Selectable header alignment

- Updated dependencies [[`7a8d40a`](https://github.com/marigold-ui/marigold/commit/7a8d40abdeb34d28cab0771269e1cfc6b7f4b1f0), [`9f1ae32`](https://github.com/marigold-ui/marigold/commit/9f1ae32297f6e5d3c08ce861b4e497a15bf06b37)]:
  - @marigold/system@7.2.0
  - @marigold/icons@1.2.34

## 7.1.0

### Minor Changes

- [#3551](https://github.com/marigold-ui/marigold/pull/3551) [`49a702446`](https://github.com/marigold-ui/marigold/commit/49a702446394e82c72df1691f53709a70a4be41a) Thanks [@OsamaAbdellateef](https://github.com/OsamaAbdellateef)! - Adding Table Column alignment feature

- [#3576](https://github.com/marigold-ui/marigold/pull/3576) [`08e89a407`](https://github.com/marigold-ui/marigold/commit/08e89a40738e78459be976b8c6f6a5d23ffd8720) Thanks [@sebald](https://github.com/sebald)! - feat: expose form from `react-aria-components`

### Patch Changes

- [#3571](https://github.com/marigold-ui/marigold/pull/3571) [`6a4d1e8d0`](https://github.com/marigold-ui/marigold/commit/6a4d1e8d0fbf2270d0b393f4c89a0d6187964037) Thanks [@sarahgm](https://github.com/sarahgm)! - fix[DSTSUP-10]: add min/max props to textfield

- [#3554](https://github.com/marigold-ui/marigold/pull/3554) [`b6cb6edce`](https://github.com/marigold-ui/marigold/commit/b6cb6edce3872cde0b49161b838147914b1976a3) Thanks [@sarahgm](https://github.com/sarahgm)! - RAC: DatePicker as react aria component

- [#3563](https://github.com/marigold-ui/marigold/pull/3563) [`4fa5dee85`](https://github.com/marigold-ui/marigold/commit/4fa5dee853c31cf81121ce1f9ff22fff0db0b415) Thanks [@sarahgm](https://github.com/sarahgm)! - fix: add placeholder property to autocomplete

- [#3564](https://github.com/marigold-ui/marigold/pull/3564) [`a984d90e2`](https://github.com/marigold-ui/marigold/commit/a984d90e2e8d937b600af72a895db934f9d6d674) Thanks [@sebald](https://github.com/sebald)! - refa: remov cloning children in `<Columns>`

- [#3562](https://github.com/marigold-ui/marigold/pull/3562) [`b3fd3e5e0`](https://github.com/marigold-ui/marigold/commit/b3fd3e5e09c044e52fcdeac19ebdd6d6361b7f6a) Thanks [@sarahgm](https://github.com/sarahgm)! - fix: `<Menu>` can contain disabled button

- [#3557](https://github.com/marigold-ui/marigold/pull/3557) [`47f300029`](https://github.com/marigold-ui/marigold/commit/47f3000292bb387cba4f904e729b55792864832b) Thanks [@aromko](https://github.com/aromko)! - [DSTSUP-5]: Bugfix: Loss of input values after collapsing accordion elements is now prevented by hiding the corresponding section.

- [#3577](https://github.com/marigold-ui/marigold/pull/3577) [`63b093ad8`](https://github.com/marigold-ui/marigold/commit/63b093ad8ca6d7bf1767db2b42c467016871ce49) Thanks [@OsamaAbdellateef](https://github.com/OsamaAbdellateef)! - Fixing Scrollable table story

- [#3552](https://github.com/marigold-ui/marigold/pull/3552) [`e2fa304a6`](https://github.com/marigold-ui/marigold/commit/e2fa304a6528c51a1f1ded1d954ae36d2113a70f) Thanks [@aromko](https://github.com/aromko)! - [DSTSUP-4] bugfix accordion item do not collapse and hide after first click

- Updated dependencies [[`47f300029`](https://github.com/marigold-ui/marigold/commit/47f3000292bb387cba4f904e729b55792864832b), [`535d1088b`](https://github.com/marigold-ui/marigold/commit/535d1088b5d0de60ec07e72d2b5faac7b918ad01)]:
  - @marigold/system@7.1.0
  - @marigold/icons@1.2.33

## 7.0.0

### Major Changes

- [#3542](https://github.com/marigold-ui/marigold/pull/3542) [`3952ee0e8`](https://github.com/marigold-ui/marigold/commit/3952ee0e893704e791bc6a51ed57b3dc80b78ece) Thanks [@sarahgm](https://github.com/sarahgm)! - RAC: Menu react aria components

  > ` [!WARNING] >` **BREAKCING CHANGE** `<Menu.Item>` no longer us the `key` prop as unique identifier, use the `id` prop instead. To migrate, rename all `<Menu.item key="something"/>` to `<Menu.item id="something"/>`.

- [#3535](https://github.com/marigold-ui/marigold/pull/3535) [`e4cfbc7d1`](https://github.com/marigold-ui/marigold/commit/e4cfbc7d1f07015532f359217d2b8d0d74f932bf) Thanks [@OsamaAbdellateef](https://github.com/OsamaAbdellateef)! - Migrate Select component to RAC

  > ` [!WARNING] >` **BREAKCING CHANGE** `<Select.Option>` no longer us the `key` prop as unique identifier, use the `id` prop instead. To migrate, rename all `<Select.Option key="something"/>` to `<Select.Option id="something"/>`.

- [#3546](https://github.com/marigold-ui/marigold/pull/3546) [`9c61ffe09`](https://github.com/marigold-ui/marigold/commit/9c61ffe09271c4f4b2ab9907472763d222d24f04) Thanks [@sebald](https://github.com/sebald)! - refa: Migrate `ComBox` to RAC

  > ` [!WARNING] >` **BREAKCING CHANGE** `<ComboBox.Item>` no longer us the `key` prop as unique identifier, use the `id` prop instead. To migrate, rename all `<ComboBox.item key="something"/>` to `<ComboBox.item id="something"/>`.

- [#3550](https://github.com/marigold-ui/marigold/pull/3550) [`30167bb78`](https://github.com/marigold-ui/marigold/commit/30167bb78f11c557c45c19dc25a7d66db805879b) Thanks [@sarahgm](https://github.com/sarahgm)! - RAC: Autocomplete

  > ` [!WARNING] >` **BREAKCING CHANGE** `<Autocomplete.Item>` no longer us the `key` prop as unique identifier, use the `id` prop instead. To migrate, rename all `<Autocomplete.item key="something"/>` to `<Autocomplete.item id="something"/>`.

### Patch Changes

- [#3544](https://github.com/marigold-ui/marigold/pull/3544) [`dc5c193e0`](https://github.com/marigold-ui/marigold/commit/dc5c193e02a71eb16a064b50dad5a51d4f9b0c2b) Thanks [@sarahgm](https://github.com/sarahgm)! - feat: new table variant borderedTable for b2b theme

- [#3527](https://github.com/marigold-ui/marigold/pull/3527) [`4ae97c004`](https://github.com/marigold-ui/marigold/commit/4ae97c004a68c4331cd8fa0fdbc276fc3f7f452d) Thanks [@aromko](https://github.com/aromko)! - chore[DST-258] `<Checkbox>` storybook improvements

- [#3540](https://github.com/marigold-ui/marigold/pull/3540) [`72125e114`](https://github.com/marigold-ui/marigold/commit/72125e11492d60f08665054e4427de24cde337be) Thanks [@aromko](https://github.com/aromko)! - RAC: migrate `<Calendar>`, `<DatePicker>`, `<DateField>` component

- [#3529](https://github.com/marigold-ui/marigold/pull/3529) [`f3a45c302`](https://github.com/marigold-ui/marigold/commit/f3a45c302852c460395411cdafa1558120227efb) Thanks [@aromko](https://github.com/aromko)! - RAC: use new `<Input>` component in all affected components

- Updated dependencies [[`72125e114`](https://github.com/marigold-ui/marigold/commit/72125e11492d60f08665054e4427de24cde337be)]:
  - @marigold/system@7.0.0
  - @marigold/icons@1.2.32

## 6.11.0

### Minor Changes

- [#3520](https://github.com/marigold-ui/marigold/pull/3520) [`bc96dda88`](https://github.com/marigold-ui/marigold/commit/bc96dda88894271bc7fdc4a01270932855337af8) Thanks [@OsamaAbdellateef](https://github.com/OsamaAbdellateef)! - Introduce RAC popover component

- [#3445](https://github.com/marigold-ui/marigold/pull/3445) [`91badb0e1`](https://github.com/marigold-ui/marigold/commit/91badb0e1da21d8cefa36c48c57d53c5abe54123) Thanks [@OsamaAbdellateef](https://github.com/OsamaAbdellateef)! - migrate ListBox component to RAC

### Patch Changes

- [#3522](https://github.com/marigold-ui/marigold/pull/3522) [`a748252c5`](https://github.com/marigold-ui/marigold/commit/a748252c5e233d37548dd0b9d9dd18cbbbd6fdb5) Thanks [@aromko](https://github.com/aromko)! - chore[DST-255]: `<Button>` storybook improvements

- [#3537](https://github.com/marigold-ui/marigold/pull/3537) [`148034202`](https://github.com/marigold-ui/marigold/commit/148034202a502f9c669c5c500c6dcae13924b409) Thanks [@sebald](https://github.com/sebald)! - feat: Make `Popover` at least as wide as trigger element

- [#3531](https://github.com/marigold-ui/marigold/pull/3531) [`071bd792a`](https://github.com/marigold-ui/marigold/commit/071bd792ac0ed9fc0adbb7aa9ae781ed7fa280fd) Thanks [@aromko](https://github.com/aromko)! - chore: add placeholder to TextFieldProps

- [#3530](https://github.com/marigold-ui/marigold/pull/3530) [`51611dbe0`](https://github.com/marigold-ui/marigold/commit/51611dbe075fa43aef219bf30a196b34b3ec7d73) Thanks [@sarahgm](https://github.com/sarahgm)! - fix: remove Dialog trigger out of Popover

- [#3521](https://github.com/marigold-ui/marigold/pull/3521) [`f972b3a25`](https://github.com/marigold-ui/marigold/commit/f972b3a2579483c5e8632cc13ce6d4dbacc18a73) Thanks [@sarahgm](https://github.com/sarahgm)! - chore[DST-256]: `<XLoader>` storybook improvements

- [#3525](https://github.com/marigold-ui/marigold/pull/3525) [`cf59ce1e4`](https://github.com/marigold-ui/marigold/commit/cf59ce1e4154e670b51ee43387e372e3f7ec8e60) Thanks [@aromko](https://github.com/aromko)! - chore[DST-257]: `<Card>`storybook improvements

- [#3536](https://github.com/marigold-ui/marigold/pull/3536) [`bc09a9ce1`](https://github.com/marigold-ui/marigold/commit/bc09a9ce1c917b0fc3cfbd3459a0c83cf804308e) Thanks [@sarahgm](https://github.com/sarahgm)! - RAC: add "Tray" behavior inside Popover

- [#3519](https://github.com/marigold-ui/marigold/pull/3519) [`849f4c534`](https://github.com/marigold-ui/marigold/commit/849f4c534f71ce64bb7181b2bdc60ff4864b3ce1) Thanks [@sarahgm](https://github.com/sarahgm)! - chore: remove unused `stretch` prop and improve storybook story

- [#3513](https://github.com/marigold-ui/marigold/pull/3513) [`cdc17ee83`](https://github.com/marigold-ui/marigold/commit/cdc17ee83771dc367d29126903feca831c43a421) Thanks [@aromko](https://github.com/aromko)! - RAC: migrate `<TagGroup>` component

- Updated dependencies [[`cdc17ee83`](https://github.com/marigold-ui/marigold/commit/cdc17ee83771dc367d29126903feca831c43a421)]:
  - @marigold/system@6.11.0
  - @marigold/icons@1.2.31

## 6.10.0

### Minor Changes

- [#3501](https://github.com/marigold-ui/marigold/pull/3501) [`14f5d5d30`](https://github.com/marigold-ui/marigold/commit/14f5d5d301f6e2dd49667439ecda54c2ce7d08a7) Thanks [@OsamaAbdellateef](https://github.com/OsamaAbdellateef)! - Migrate Tabs to RAC Tabs

- [#3514](https://github.com/marigold-ui/marigold/pull/3514) [`5a3d71cae`](https://github.com/marigold-ui/marigold/commit/5a3d71cae1b4243db94ff997313ceada2fa3bfeb) Thanks [@sebald](https://github.com/sebald)! - feat([DST-249]): Add feedback variants to `<Badge>`

### Patch Changes

- [#3512](https://github.com/marigold-ui/marigold/pull/3512) [`213d32f5b`](https://github.com/marigold-ui/marigold/commit/213d32f5b79ee9063e30fbe52c064560f771df21) Thanks [@sebald](https://github.com/sebald)! - fix([DST-243]): Fix `<Listbox>` overflowing the `<Popover>`

- [#3515](https://github.com/marigold-ui/marigold/pull/3515) [`aac41db30`](https://github.com/marigold-ui/marigold/commit/aac41db30bfb7613bf9ba537d1030cd5c8d1baa0) Thanks [@sebald](https://github.com/sebald)! - fix: SearchField is missing from export index

- [#3516](https://github.com/marigold-ui/marigold/pull/3516) [`71eb13b30`](https://github.com/marigold-ui/marigold/commit/71eb13b30b3d94a8bacb1f69f457c13d7e33fad2) Thanks [@aromko](https://github.com/aromko)! - chore: remove some unnecessary exports

- Updated dependencies [[`14f5d5d30`](https://github.com/marigold-ui/marigold/commit/14f5d5d301f6e2dd49667439ecda54c2ce7d08a7)]:
  - @marigold/system@6.10.0
  - @marigold/icons@1.2.30

## 6.9.1

### Patch Changes

- Updated dependencies []:
  - @marigold/system@6.9.1
  - @marigold/icons@1.2.29

## 6.9.0

### Minor Changes

- [#3505](https://github.com/marigold-ui/marigold/pull/3505) [`c068869a9`](https://github.com/marigold-ui/marigold/commit/c068869a98f3c7ceb91bd04b59342668d546f589) Thanks [@sebald](https://github.com/sebald)! - feat: add a success `<Message>` variant

- [#3482](https://github.com/marigold-ui/marigold/pull/3482) [`a16541314`](https://github.com/marigold-ui/marigold/commit/a165413142b6d64f9995678498c6d68091ce526e) Thanks [@OsamaAbdellateef](https://github.com/OsamaAbdellateef)! - Dialog & Modal migration

### Patch Changes

- [#3500](https://github.com/marigold-ui/marigold/pull/3500) [`79eaec78c`](https://github.com/marigold-ui/marigold/commit/79eaec78c8c1a5d99d4ad09f93f8b2ca39aaade2) Thanks [@aromko](https://github.com/aromko)! - RAC: migrate `<NumberField />`

- [#3498](https://github.com/marigold-ui/marigold/pull/3498) [`7507ac7f5`](https://github.com/marigold-ui/marigold/commit/7507ac7f52d9a6d0826534b4035bb0dce7f074aa) Thanks [@aromko](https://github.com/aromko)! - RAC: migrate searchfield

- [#3481](https://github.com/marigold-ui/marigold/pull/3481) [`729158c87`](https://github.com/marigold-ui/marigold/commit/729158c8799205cdc6a733cd01f6a2239850ac2a) Thanks [@aromko](https://github.com/aromko)! - RAC: migrate TextField component

- [#3486](https://github.com/marigold-ui/marigold/pull/3486) [`17ee74d46`](https://github.com/marigold-ui/marigold/commit/17ee74d4686e003b133dab2598eb2bbb6d87e948) Thanks [@aromko](https://github.com/aromko)! - RAC: migrate textarea

- [#3499](https://github.com/marigold-ui/marigold/pull/3499) [`f19a502d4`](https://github.com/marigold-ui/marigold/commit/f19a502d4badd559a27e86e6e74747dfccb0a6c2) Thanks [@sarahgm](https://github.com/sarahgm)! - RAC: `DateField` to react-aria-components

- [#3487](https://github.com/marigold-ui/marigold/pull/3487) [`75bad8b84`](https://github.com/marigold-ui/marigold/commit/75bad8b84c127cd38a30f70af26795aa8e8d4ae0) Thanks [@sarahgm](https://github.com/sarahgm)! - RAC: `<Tooltip>` to react aria components

- Updated dependencies []:
  - @marigold/system@6.9.0
  - @marigold/icons@1.2.28

## 6.8.0

### Minor Changes

- [#3471](https://github.com/marigold-ui/marigold/pull/3471) [`c76bd48a2`](https://github.com/marigold-ui/marigold/commit/c76bd48a2f12b488f58de09e38c4d78da62c2e3b) Thanks [@OsamaAbdellateef](https://github.com/OsamaAbdellateef)! - Adding a fixed-height scrollable table example

### Patch Changes

- [#3476](https://github.com/marigold-ui/marigold/pull/3476) [`30b94e542`](https://github.com/marigold-ui/marigold/commit/30b94e542fe3d60676b2e00868e48b28e8c12ff6) Thanks [@OsamaAbdellateef](https://github.com/OsamaAbdellateef)! - Fixing Scrollable table story

- [#3483](https://github.com/marigold-ui/marigold/pull/3483) [`3a21b538a`](https://github.com/marigold-ui/marigold/commit/3a21b538a5f72fb021bf7cb023f565d6e84e2ea7) Thanks [@aromko](https://github.com/aromko)! - chore: add data-required attribute for label

- [#3480](https://github.com/marigold-ui/marigold/pull/3480) [`4c76cf114`](https://github.com/marigold-ui/marigold/commit/4c76cf114adf3c2485518f386ebd14c0415df3ac) Thanks [@sarahgm](https://github.com/sarahgm)! - RAC: add `FieldError` in `HelpText`

- [#3477](https://github.com/marigold-ui/marigold/pull/3477) [`84c427dec`](https://github.com/marigold-ui/marigold/commit/84c427dec67be6ef488ece0afb179dc95c403447) Thanks [@aromko](https://github.com/aromko)! - RAC: migrate input

- Updated dependencies []:
  - @marigold/system@6.8.0
  - @marigold/icons@1.2.27

## 6.7.0

### Minor Changes

- [#3473](https://github.com/marigold-ui/marigold/pull/3473) [`22446fa66`](https://github.com/marigold-ui/marigold/commit/22446fa66d38b34d975ed88b4dcd0b1ca7190a57) Thanks [@sebald](https://github.com/sebald)! - refa: Update `react-aria-components` to `rc.0`, `CheckboxGroup` and `HelpText`

### Patch Changes

- Updated dependencies []:
  - @marigold/system@6.7.0
  - @marigold/icons@1.2.26

## 6.6.4

### Patch Changes

- [#3466](https://github.com/marigold-ui/marigold/pull/3466) [`174f534b5`](https://github.com/marigold-ui/marigold/commit/174f534b5bcb5c3d34284d7cdeb5bf6fd372a350) Thanks [@sarahgm](https://github.com/sarahgm)! - chore: adjust core switch

- [#3468](https://github.com/marigold-ui/marigold/pull/3468) [`cac5ef60d`](https://github.com/marigold-ui/marigold/commit/cac5ef60d36c2c7c0eea5cc9096a849315eefeed) Thanks [@OsamaAbdellateef](https://github.com/OsamaAbdellateef)! - Adding selected prop over Switch component

- Updated dependencies []:
  - @marigold/system@6.6.4
  - @marigold/icons@1.2.25

## 6.6.3

### Patch Changes

- Updated dependencies []:
  - @marigold/system@6.6.3
  - @marigold/icons@1.2.24

## 6.6.2

### Patch Changes

- Updated dependencies []:
  - @marigold/system@6.6.2
  - @marigold/icons@1.2.23

## 6.6.1

### Patch Changes

- Updated dependencies []:
  - @marigold/system@6.6.1
  - @marigold/icons@1.2.22

## 6.6.0

### Minor Changes

- [#3452](https://github.com/marigold-ui/marigold/pull/3452) [`43e792d6a`](https://github.com/marigold-ui/marigold/commit/43e792d6a55b60429a208e206f00cdab5bd23a9f) Thanks [@sarahgm](https://github.com/sarahgm)! - feat: expose `RouterProvider`

- [#3416](https://github.com/marigold-ui/marigold/pull/3416) [`7704debbe`](https://github.com/marigold-ui/marigold/commit/7704debbea339917eedf8182e2e5986798b34aff) Thanks [@OsamaAbdellateef](https://github.com/OsamaAbdellateef)! - [DST-38]: Implement mobile optimization for `DatePicker`

### Patch Changes

- [#3448](https://github.com/marigold-ui/marigold/pull/3448) [`547fca472`](https://github.com/marigold-ui/marigold/commit/547fca47212de69da8366988d2e7e1d29c3411ca) Thanks [@sarahgm](https://github.com/sarahgm)! - fix: nested lists

- [#3455](https://github.com/marigold-ui/marigold/pull/3455) [`4cb379e5a`](https://github.com/marigold-ui/marigold/commit/4cb379e5ac0a5ba36cc8de55a73b901c701f80c6) Thanks [@sarahgm](https://github.com/sarahgm)! - fix: link props type

- [#3451](https://github.com/marigold-ui/marigold/pull/3451) [`f2b764380`](https://github.com/marigold-ui/marigold/commit/f2b764380c3775c640b56e2a2fdd838762699318) Thanks [@sebald](https://github.com/sebald)! - fix: `<Checkbox>` "checked" state

- Updated dependencies [[`7704debbe`](https://github.com/marigold-ui/marigold/commit/7704debbea339917eedf8182e2e5986798b34aff)]:
  - @marigold/system@6.6.0
  - @marigold/icons@1.2.21

## 6.5.1

### Patch Changes

- [`80ac67eac`](https://github.com/marigold-ui/marigold/commit/80ac67eac8ad065c8c0f458e5f888c3f0e42a02b) Thanks [@sebald](https://github.com/sebald)! - fix: `FieldBase` renders empty element when no label is given

- Updated dependencies []:
  - @marigold/system@6.5.1
  - @marigold/icons@1.2.20

## 6.5.0

### Minor Changes

- [#3430](https://github.com/marigold-ui/marigold/pull/3430) [`1ce0cabbf`](https://github.com/marigold-ui/marigold/commit/1ce0cabbf8e04cab4345265dbe131d48be773d68) Thanks [@sarahgm](https://github.com/sarahgm)! - refa: refa `<Radio>` as react-aria-components

### Patch Changes

- [#3434](https://github.com/marigold-ui/marigold/pull/3434) [`5e1219c84`](https://github.com/marigold-ui/marigold/commit/5e1219c84810991be0253186a7f7ec19bd916689) Thanks [@sebald](https://github.com/sebald)! - fix([DST-228]): Hotfix `react-aria` so space works inside forms in an accordion

- Updated dependencies []:
  - @marigold/system@6.5.0
  - @marigold/icons@1.2.19

## 6.4.0

### Minor Changes

- [#3405](https://github.com/marigold-ui/marigold/pull/3405) [`1eb93352a`](https://github.com/marigold-ui/marigold/commit/1eb93352a8c08cac7903ac08fb91d8f9be8c0bfd) Thanks [@sarahgm](https://github.com/sarahgm)! - RAC: updated `Button` to react aria components

- [#3429](https://github.com/marigold-ui/marigold/pull/3429) [`3e328198c`](https://github.com/marigold-ui/marigold/commit/3e328198ca5ab18ef4218c8252463ea5d76091bd) Thanks [@sebald](https://github.com/sebald)! - feat: adjust `<SliderOutput>` position

- [#3422](https://github.com/marigold-ui/marigold/pull/3422) [`e5869b2f3`](https://github.com/marigold-ui/marigold/commit/e5869b2f3bf0f3b69a2e37f377d51786d23ccc56) Thanks [@sebald](https://github.com/sebald)! - refa: Make `<FieldBase>` work with RAC components

- [#3406](https://github.com/marigold-ui/marigold/pull/3406) [`e968e5eb5`](https://github.com/marigold-ui/marigold/commit/e968e5eb5ce58b37c364b01b7617b1bc108c5f74) Thanks [@sarahgm](https://github.com/sarahgm)! - RAC: Label as React aria Component

- [#3408](https://github.com/marigold-ui/marigold/pull/3408) [`78840aa04`](https://github.com/marigold-ui/marigold/commit/78840aa04e83dce5f8fbfa7357f7099eddf71126) Thanks [@sarahgm](https://github.com/sarahgm)! - RAC: Headline as React Aria Component

- [#3396](https://github.com/marigold-ui/marigold/pull/3396) [`60c7f1dc5`](https://github.com/marigold-ui/marigold/commit/60c7f1dc549e6b489a1852a18da849fcbb052f5c) Thanks [@sarahgm](https://github.com/sarahgm)! - RAC: Switch component

- [#3407](https://github.com/marigold-ui/marigold/pull/3407) [`0fbb7f963`](https://github.com/marigold-ui/marigold/commit/0fbb7f96327d0af6acb9c9d2f4e6bfa76cb5384d) Thanks [@sarahgm](https://github.com/sarahgm)! - RAC: Divider as React Aria Component

- [#3400](https://github.com/marigold-ui/marigold/pull/3400) [`700cdf296`](https://github.com/marigold-ui/marigold/commit/700cdf2963f7b0b46ed715599646fa7ed71e7c0b) Thanks [@OsamaAbdellateef](https://github.com/OsamaAbdellateef)! - Replace old `Slider` with the new RAC `slider`

- [#3424](https://github.com/marigold-ui/marigold/pull/3424) [`5a2a03ae0`](https://github.com/marigold-ui/marigold/commit/5a2a03ae0766a417c208c8624d8b6a0f370edcd9) Thanks [@sebald](https://github.com/sebald)! - feat: add styles to checkbox and radio groups

- [#3392](https://github.com/marigold-ui/marigold/pull/3392) [`5ed86abd0`](https://github.com/marigold-ui/marigold/commit/5ed86abd0643b0fcf4254a7a2fec74266085346d) Thanks [@sarahgm](https://github.com/sarahgm)! - RAC: Link as react aria component

### Patch Changes

- [#3432](https://github.com/marigold-ui/marigold/pull/3432) [`9b0ed3862`](https://github.com/marigold-ui/marigold/commit/9b0ed38624cbed0edde8a3cb502ba34259ed5bfc) Thanks [@sebald](https://github.com/sebald)! - fix: adjust chevrons in accordion

- [#3418](https://github.com/marigold-ui/marigold/pull/3418) [`dc2b1484c`](https://github.com/marigold-ui/marigold/commit/dc2b1484cd77141e5bc8c94d50ecfaf29a8a3571) Thanks [@sebald](https://github.com/sebald)! - refa: `<HelpText>` to RAC

- [#3423](https://github.com/marigold-ui/marigold/pull/3423) [`470d00c6d`](https://github.com/marigold-ui/marigold/commit/470d00c6d6be571d6fc9cb82cde7f4756b360b83) Thanks [@sebald](https://github.com/sebald)! - fix: add gap in checkbox group

- [#3425](https://github.com/marigold-ui/marigold/pull/3425) [`4be30b28a`](https://github.com/marigold-ui/marigold/commit/4be30b28a7bd64807c28bc8371d9162f922905f6) Thanks [@sarahgm](https://github.com/sarahgm)! - fix: numberfield width

- Updated dependencies [[`3e328198c`](https://github.com/marigold-ui/marigold/commit/3e328198ca5ab18ef4218c8252463ea5d76091bd), [`e5869b2f3`](https://github.com/marigold-ui/marigold/commit/e5869b2f3bf0f3b69a2e37f377d51786d23ccc56), [`5a2a03ae0`](https://github.com/marigold-ui/marigold/commit/5a2a03ae0766a417c208c8624d8b6a0f370edcd9)]:
  - @marigold/system@6.4.0
  - @marigold/types@1.1.0
  - @marigold/icons@1.2.18

## 6.3.1

### Patch Changes

- [#3402](https://github.com/marigold-ui/marigold/pull/3402) [`d8b3cca2d`](https://github.com/marigold-ui/marigold/commit/d8b3cca2dfe5ff199c5045c1e77cec7d6384c725) Thanks [@sarahgm](https://github.com/sarahgm)! - fix[DST-222]: Select width by item

- Updated dependencies []:
  - @marigold/system@6.3.1
  - @marigold/icons@1.2.17

## 6.3.0

### Minor Changes

- [#3383](https://github.com/marigold-ui/marigold/pull/3383) [`958477f43`](https://github.com/marigold-ui/marigold/commit/958477f43da2b599430d4bb91470673b8cf04608) Thanks [@sarahgm](https://github.com/sarahgm)! - feat: remove className prop from all components

### Patch Changes

- [#3394](https://github.com/marigold-ui/marigold/pull/3394) [`ea9db88fd`](https://github.com/marigold-ui/marigold/commit/ea9db88fdee91e3e9d912f58ae7a99e90633fa42) Thanks [@sarahgm](https://github.com/sarahgm)! - fix: width props for switch and slider

- Updated dependencies []:
  - @marigold/system@6.3.0
  - @marigold/icons@1.2.16

## 6.2.6

### Patch Changes

- [#3366](https://github.com/marigold-ui/marigold/pull/3366) [`1d305f963`](https://github.com/marigold-ui/marigold/commit/1d305f963af96b5ad7b087dbd3365550e2eaae6b) Thanks [@sarahgm](https://github.com/sarahgm)! - fix: allow width on datepicker

- Updated dependencies []:
  - @marigold/system@6.2.6
  - @marigold/icons@1.2.15

## 6.2.5

### Patch Changes

- [#3331](https://github.com/marigold-ui/marigold/pull/3331) [`b9e1d147a`](https://github.com/marigold-ui/marigold/commit/b9e1d147a0ab61393ba4704dc4bef6fce70fe854) Thanks [@sebald](https://github.com/sebald)! - fix: correctly apply spacing in `<Inset>`

- [#3339](https://github.com/marigold-ui/marigold/pull/3339) [`581702881`](https://github.com/marigold-ui/marigold/commit/5817028810f503d941be93b66e63ea545c4f17c3) Thanks [@sarahgm](https://github.com/sarahgm)! - chore: add `<Card>` size to b2b theme

- Updated dependencies []:
  - @marigold/system@6.2.5
  - @marigold/icons@1.2.14

## 6.2.4

### Patch Changes

- Updated dependencies []:
  - @marigold/system@6.2.4
  - @marigold/icons@1.2.13

## 6.2.3

### Patch Changes

- [#3273](https://github.com/marigold-ui/marigold/pull/3273) [`f7c475053`](https://github.com/marigold-ui/marigold/commit/f7c4750533aadc9119e2dfb4bb5745cb56684a86) Thanks [@renovate](https://github.com/apps/renovate)! - chore(deps): update react-aria

- Updated dependencies []:
  - @marigold/system@6.2.3
  - @marigold/icons@1.2.12

## 6.2.2

### Patch Changes

- [`46e86e2b3`](https://github.com/marigold-ui/marigold/commit/46e86e2b3969a4c95c9e49c202e922bfc22d28a2) Thanks [@sebald](https://github.com/sebald)! - fix: Resolve conflicting type dependencies in `react-aria`

- Updated dependencies []:
  - @marigold/system@6.2.2
  - @marigold/icons@1.2.11

## 6.2.1

### Patch Changes

- [#3314](https://github.com/marigold-ui/marigold/pull/3314) [`a5515f34b`](https://github.com/marigold-ui/marigold/commit/a5515f34b35e3c4677daf05d36a2ac1f2a45cfb4) Thanks [@sarahgm](https://github.com/sarahgm)! - change jsx compiler option to react-jsx

- Updated dependencies []:
  - @marigold/system@6.2.1
  - @marigold/icons@1.2.10

## 6.2.0

### Minor Changes

- [#3293](https://github.com/marigold-ui/marigold/pull/3293) [`3eba5fdd4`](https://github.com/marigold-ui/marigold/commit/3eba5fdd4dac255923b1063be8731c0e5924023f) Thanks [@OsamaAbdellateef](https://github.com/OsamaAbdellateef)! - fix with for checkbox in multi-select tables

### Patch Changes

- [#3311](https://github.com/marigold-ui/marigold/pull/3311) [`6329c32ac`](https://github.com/marigold-ui/marigold/commit/6329c32acb34ff963c0afbd85a76e7a788db45c8) Thanks [@OsamaAbdellateef](https://github.com/OsamaAbdellateef)! - [DST-96]: Improve sorting table

- Updated dependencies []:
  - @marigold/system@6.2.0
  - @marigold/icons@1.2.9

## 6.1.0

### Minor Changes

- [#3270](https://github.com/marigold-ui/marigold/pull/3270) [`c2629d7c8`](https://github.com/marigold-ui/marigold/commit/c2629d7c88ee5870ba78361bbfb4db11c8c1af48) Thanks [@OsamaAbdellateef](https://github.com/OsamaAbdellateef)! - Adding option to specify table column width

- [#3250](https://github.com/marigold-ui/marigold/pull/3250) [`989f094e7`](https://github.com/marigold-ui/marigold/commit/989f094e76510e9ff6f4f8d675a9dd6f768099da) Thanks [@OsamaAbdellateef](https://github.com/OsamaAbdellateef)! - [DST-111]: enhance styling tabs

- [#3268](https://github.com/marigold-ui/marigold/pull/3268) [`c61999892`](https://github.com/marigold-ui/marigold/commit/c619998923fec65d099c1a16b1d5d22601e97d22) Thanks [@sebald](https://github.com/sebald)! - feat: checkbox adheres labelwidth when inside `<FieldGroup>`

### Patch Changes

- Updated dependencies [[`566ec30e4`](https://github.com/marigold-ui/marigold/commit/566ec30e43454719b05adc3d3ca3864887280546), [`989f094e7`](https://github.com/marigold-ui/marigold/commit/989f094e76510e9ff6f4f8d675a9dd6f768099da), [`8a4ef1805`](https://github.com/marigold-ui/marigold/commit/8a4ef1805a57a878f2f050c5523af2f921111bfd)]:
  - @marigold/system@6.1.0
  - @marigold/icons@1.2.8

## 6.0.1

### Patch Changes

- [#3232](https://github.com/marigold-ui/marigold/pull/3232) [`fd10c294a`](https://github.com/marigold-ui/marigold/commit/fd10c294a352642f1f98a8c2d70eb4fbd7d93a22) Thanks [@OsamaAbdellateef](https://github.com/OsamaAbdellateef)! - [DST-65]: Spacing of Popover can me customized based on themes

- Updated dependencies [[`fd10c294a`](https://github.com/marigold-ui/marigold/commit/fd10c294a352642f1f98a8c2d70eb4fbd7d93a22)]:
  - @marigold/system@6.0.1
  - @marigold/icons@1.2.7

## 6.0.0

### Major Changes

- [#3117](https://github.com/marigold-ui/marigold/pull/3117) [`79be927e6`](https://github.com/marigold-ui/marigold/commit/79be927e6b2f73c9f75487dfe14a3ce56444afaa) Thanks [@sebald](https://github.com/sebald)! - Switch @marigold/styles to Tailwind CSS, replaces Emotion CSS & Theme-UI

### Patch Changes

- [#3227](https://github.com/marigold-ui/marigold/pull/3227) [`54416dc6c`](https://github.com/marigold-ui/marigold/commit/54416dc6c87a8de39893a23678d716553a0d991c) Thanks [@sarahgm](https://github.com/sarahgm)! - chore: unify switch api

- [#3137](https://github.com/marigold-ui/marigold/pull/3137) [`1d0fd2ac5`](https://github.com/marigold-ui/marigold/commit/1d0fd2ac5e45a9a05ef311fc811b9e6049535641) Thanks [@sebald](https://github.com/sebald)! - fix: `<Text>` component doesn't enforce defaults

- [#3229](https://github.com/marigold-ui/marigold/pull/3229) [`7b7348f30`](https://github.com/marigold-ui/marigold/commit/7b7348f30f62662ccb86930ac4bf65ef063d2065) Thanks [@sarahgm](https://github.com/sarahgm)! - chore[DST-60]: change depricated API

- [#3092](https://github.com/marigold-ui/marigold/pull/3092) [`44dd7408a`](https://github.com/marigold-ui/marigold/commit/44dd7408a27dc5031598ebbd818e911981b8c9d3) Thanks [@renovate](https://github.com/apps/renovate)! - Update `react-aria`

- [#3003](https://github.com/marigold-ui/marigold/pull/3003) [`9082cfe4f`](https://github.com/marigold-ui/marigold/commit/9082cfe4fd8d9cd848c185041dabcec46622822b) Thanks [@renovate](https://github.com/apps/renovate)! - chore(deps): update react-aria

- Updated dependencies [[`79be927e6`](https://github.com/marigold-ui/marigold/commit/79be927e6b2f73c9f75487dfe14a3ce56444afaa)]:
  - @marigold/system@6.0.0
  - @marigold/icons@1.2.6

## 5.6.0

### Minor Changes

- [#2947](https://github.com/marigold-ui/marigold/pull/2947) [`a35f82a13`](https://github.com/marigold-ui/marigold/commit/a35f82a13cbdf278cca526904ba0baaf87c30442) Thanks [@OsamaAbdellateef](https://github.com/OsamaAbdellateef)! - Releasing DateField component

- [#2953](https://github.com/marigold-ui/marigold/pull/2953) [`992d76d1b`](https://github.com/marigold-ui/marigold/commit/992d76d1b343bf8bb0be4919b0a26f9f71d0307b) Thanks [@OsamaAbdellateef](https://github.com/OsamaAbdellateef)! - Introducing DateField component

- [#2912](https://github.com/marigold-ui/marigold/pull/2912) [`3fbeb7b17`](https://github.com/marigold-ui/marigold/commit/3fbeb7b17b704813bb1218b04d781773e1d1dc92) Thanks [@OsamaAbdellateef](https://github.com/OsamaAbdellateef)! - Introducing Tabs component

- [#2951](https://github.com/marigold-ui/marigold/pull/2951) [`fc5411f39`](https://github.com/marigold-ui/marigold/commit/fc5411f39449664f375ea68526ccecc396c4a6ed) Thanks [@aromko](https://github.com/aromko)! - feat: Add tag group component `<Tag/>` + `<Tag.Group/>`

- [#2932](https://github.com/marigold-ui/marigold/pull/2932) [`85039a29c`](https://github.com/marigold-ui/marigold/commit/85039a29c59ba178005bed6e3c8f2b53753feecb) Thanks [@OsamaAbdellateef](https://github.com/OsamaAbdellateef)! - Introducing Calendar component

- [#2955](https://github.com/marigold-ui/marigold/pull/2955) [`e285e0c94`](https://github.com/marigold-ui/marigold/commit/e285e0c942622b34d58c32799647ec2707c712d5) Thanks [@OsamaAbdellateef](https://github.com/OsamaAbdellateef)! - Adding New ComboBox Component

### Patch Changes

- [#2928](https://github.com/marigold-ui/marigold/pull/2928) [`dc791efab`](https://github.com/marigold-ui/marigold/commit/dc791efabc696c7fdf1e3cd336860962b150c0df) Thanks [@renovate](https://github.com/apps/renovate)! - chore(deps): update react-aria

- Updated dependencies []:
  - @marigold/system@5.6.0
  - @marigold/icons@1.2.5

## 5.5.0

### Minor Changes

- [#2915](https://github.com/marigold-ui/marigold/pull/2915) [`4c2cd1b45`](https://github.com/marigold-ui/marigold/commit/4c2cd1b451a7987813e8e65ad6fa118a73359285) Thanks [@sarahgm](https://github.com/sarahgm)! - feat: new Accordion Component

- [#2921](https://github.com/marigold-ui/marigold/pull/2921) [`b07dab50c`](https://github.com/marigold-ui/marigold/commit/b07dab50c134a612061ccf8ef51f9aa332437e53) Thanks [@sebald](https://github.com/sebald)! - feat: let the `<Body>` flex 💪

- [#2920](https://github.com/marigold-ui/marigold/pull/2920) [`a56d83788`](https://github.com/marigold-ui/marigold/commit/a56d8378858cd75b42babc280ba19a446acfa2c0) Thanks [@sebald](https://github.com/sebald)! - feat: `<Card>` is no a flex col by default + configure gap via `space` prop

### Patch Changes

- [#2877](https://github.com/marigold-ui/marigold/pull/2877) [`862963f54`](https://github.com/marigold-ui/marigold/commit/862963f541fd57d2eaab03b1e9111c59241ffda6) Thanks [@OsamaAbdellateef](https://github.com/OsamaAbdellateef)! - feat: added menu section

- Updated dependencies []:
  - @marigold/system@5.5.0
  - @marigold/icons@1.2.4

## 5.4.0

### Minor Changes

- [#2892](https://github.com/marigold-ui/marigold/pull/2892) [`aaff48559`](https://github.com/marigold-ui/marigold/commit/aaff485594d34f878217f5906f7ee69e7f66c8f2) Thanks [@sarahgm](https://github.com/sarahgm)! - chore: add fontStyle to `<Text>` component

### Patch Changes

- [#2894](https://github.com/marigold-ui/marigold/pull/2894) [`b3d577339`](https://github.com/marigold-ui/marigold/commit/b3d577339e16e73185d2fb80707479ce689e7f7f) Thanks [@renovate](https://github.com/apps/renovate)! - chore(deps): update dependency @types/react to v18.0.29

- Updated dependencies [[`b3d577339`](https://github.com/marigold-ui/marigold/commit/b3d577339e16e73185d2fb80707479ce689e7f7f), [`8972cbaca`](https://github.com/marigold-ui/marigold/commit/8972cbaca29ccce9c17a15b772ab0c7a3e921d20)]:
  - @marigold/types@1.0.1
  - @marigold/system@5.4.0
  - @marigold/icons@1.2.3

## 5.3.0

### Minor Changes

- [#2826](https://github.com/marigold-ui/marigold/pull/2826) [`aaf6b55c6`](https://github.com/marigold-ui/marigold/commit/aaf6b55c6c2b07f7baea9e7af1cab69e70c333e8) Thanks [@sarahgm](https://github.com/sarahgm)! - refa: Improved `<Input>` with icons/actions

- [#2846](https://github.com/marigold-ui/marigold/pull/2846) [`3a766be9d`](https://github.com/marigold-ui/marigold/commit/3a766be9d83219e3295962cfc08d43c0e2556101) Thanks [@sebald](https://github.com/sebald)! - feat: Styles for `<Autocomplete>`

### Patch Changes

- [#2816](https://github.com/marigold-ui/marigold/pull/2816) [`cda6ac809`](https://github.com/marigold-ui/marigold/commit/cda6ac80984059035ec315481685dce1dbc6cc79) Thanks [@renovate](https://github.com/apps/renovate)! - chore(deps): update react-aria

- Updated dependencies [[`aaf6b55c6`](https://github.com/marigold-ui/marigold/commit/aaf6b55c6c2b07f7baea9e7af1cab69e70c333e8), [`80cdbe062`](https://github.com/marigold-ui/marigold/commit/80cdbe062445b6c4b8073cb72976ce9ce4bcefb1)]:
  - @marigold/system@5.3.0
  - @marigold/icons@1.2.2

## 5.2.0

### Minor Changes

- [#2807](https://github.com/marigold-ui/marigold/pull/2807) [`f9175829d`](https://github.com/marigold-ui/marigold/commit/f9175829db6ab268a6c9620430a99a69d0d57c7c) Thanks [@sarahgm](https://github.com/sarahgm)! - chore: update storybook to version 7 + fix coverage

- [#2824](https://github.com/marigold-ui/marigold/pull/2824) [`33329ace2`](https://github.com/marigold-ui/marigold/commit/33329ace2711b139938af05006ed6f00a65f6b99) Thanks [@sarahgm](https://github.com/sarahgm)! - chore: refa `<Input>` and `<Input.Field>` components and support icons

- [#2805](https://github.com/marigold-ui/marigold/pull/2805) [`c0609c0b3`](https://github.com/marigold-ui/marigold/commit/c0609c0b32bb8075fdeacf88f9c6ce5d8fdf781e) Thanks [@sebald](https://github.com/sebald)! - feat: introduce `<Inset>` component

### Patch Changes

- Updated dependencies [[`f11e2d7db`](https://github.com/marigold-ui/marigold/commit/f11e2d7dbb3d6b4ee4b8651f48b52736f64fd778)]:
  - @marigold/system@5.2.0
  - @marigold/icons@1.2.1

## 5.1.0

### Patch Changes

- Updated dependencies [[`f5ec10d93`](https://github.com/marigold-ui/marigold/commit/f5ec10d93112677b9a5b1c6f41a4b334591f8544), [`6d7d6f621`](https://github.com/marigold-ui/marigold/commit/6d7d6f621788dc42aadd2f38aa90abfdb9438364)]:
  - @marigold/icons@1.2.0
  - @marigold/system@5.1.0

## 5.0.0

### Major Changes

- [#2764](https://github.com/marigold-ui/marigold/pull/2764) [`1ff29cc0c`](https://github.com/marigold-ui/marigold/commit/1ff29cc0ca5416eed14b54d0dda8ec1aad762cda) Thanks [@sebald](https://github.com/sebald)! - refa: fix polymorph types + remove style props from `<Box>`

  **BREAKING CHANGE:**

  We deprecated the available short hands for styling on the `<Box>` component (also known as style props), for example `<Box p="small">`. This way it is more clear what to use when ->`always the`css` prop.

  _How to update your code:_ Basically move all style props to the `css` prop. E.g. `<Box p="small" bg="primary">` becomes `<Box css={{ p: "small, bg; "primary" }}>`.

- [#2740](https://github.com/marigold-ui/marigold/pull/2740) [`7a61d39f4`](https://github.com/marigold-ui/marigold/commit/7a61d39f4c34981cc57b13fdaef2bc73f201dc5c) Thanks [@sarahgm](https://github.com/sarahgm)! - chore: rename onSelect to onAction in Menu component

- [#2733](https://github.com/marigold-ui/marigold/pull/2733) [`9cb030c11`](https://github.com/marigold-ui/marigold/commit/9cb030c111f05f4dadc339f4f9fafe6591d2cd0b) Thanks [@sarahgm](https://github.com/sarahgm)! - chore: change prop onSelectionChange to onChange for select component

### Minor Changes

- [#2766](https://github.com/marigold-ui/marigold/pull/2766) [`6d9b36b6a`](https://github.com/marigold-ui/marigold/commit/6d9b36b6af7f8a82072485216612a9500da3ba33) Thanks [@sebald](https://github.com/sebald)! - feat: add `open` prop to `Dialog.Controller`

- [#2760](https://github.com/marigold-ui/marigold/pull/2760) [`fafc52cbb`](https://github.com/marigold-ui/marigold/commit/fafc52cbbbc48613a7bec52727664414c3f6b9d1) Thanks [@sarahgm](https://github.com/sarahgm)! - feat: Allow `<Dialog>` to be controlled via `<Dialog.Controller‚>`

- [#2759](https://github.com/marigold-ui/marigold/pull/2759) [`596b7b901`](https://github.com/marigold-ui/marigold/commit/596b7b9015dd32cd19a78ef2bc5e39fefa3e26ff) Thanks [@sarahgm](https://github.com/sarahgm)! - feat: update Menu.Trigger with open and onOpenChange property

### Patch Changes

- [#2741](https://github.com/marigold-ui/marigold/pull/2741) [`f65487486`](https://github.com/marigold-ui/marigold/commit/f65487486ef6849bc9850f5c13bc56ae7fe02b1f) Thanks [@sarahgm](https://github.com/sarahgm)! - chore: add `<ActionMenu>` Component with dots

- [#2756](https://github.com/marigold-ui/marigold/pull/2756) [`f9f71ed9d`](https://github.com/marigold-ui/marigold/commit/f9f71ed9d252f046e2c54d2614c683f62eb83afc) Thanks [@sebald](https://github.com/sebald)! - fix: `<Link>` whitespace

- [#2726](https://github.com/marigold-ui/marigold/pull/2726) [`0f539b788`](https://github.com/marigold-ui/marigold/commit/0f539b788a72654e834c374810ef677c307fdadb) Thanks [@renovate](https://github.com/apps/renovate)! - chore(deps): update dependency @types/react to v18.0.27

- Updated dependencies [[`1ff29cc0c`](https://github.com/marigold-ui/marigold/commit/1ff29cc0ca5416eed14b54d0dda8ec1aad762cda), [`0f539b788`](https://github.com/marigold-ui/marigold/commit/0f539b788a72654e834c374810ef677c307fdadb)]:
  - @marigold/system@5.0.0
  - @marigold/types@1.0.0
  - @marigold/icons@1.1.17

## 4.2.2

### Patch Changes

- [#2714](https://github.com/marigold-ui/marigold/pull/2714) [`55c7cd7e`](https://github.com/marigold-ui/marigold/commit/55c7cd7e3a5397f8845f9928c15d85e1bc418d10) Thanks [@benediktgrether](https://github.com/benediktgrether)! - fix: set max-height to ul instead of div

- [#2699](https://github.com/marigold-ui/marigold/pull/2699) [`c9725e77`](https://github.com/marigold-ui/marigold/commit/c9725e77025f8b2d750f0ecd71b4088e5db98691) Thanks [@renovate](https://github.com/apps/renovate)! - chore(deps): update react-aria

- Updated dependencies []:
  - @marigold/icons@1.1.16
  - @marigold/system@4.2.2
  - @marigold/tokens@3.1.0

## 4.2.1

### Patch Changes

- [#2694](https://github.com/marigold-ui/marigold/pull/2694) [`c7b919a3`](https://github.com/marigold-ui/marigold/commit/c7b919a334f6f5b0240361a7e6ce805650ca8d01) Thanks [@sarahgm](https://github.com/sarahgm)! - fix: fix on pointer event for menu and select

- Updated dependencies []:
  - @marigold/system@4.2.1
  - @marigold/icons@1.1.15

## 4.2.0

### Minor Changes

- [#2688](https://github.com/marigold-ui/marigold/pull/2688) [`1bfe10cf`](https://github.com/marigold-ui/marigold/commit/1bfe10cf7ec08136ca67e23a2dc2e97f9c027e59) Thanks [@sarahgm](https://github.com/sarahgm)! - feat: add `<Fieldbase>` to `<RadioGroup>` and `<CheckboxGroup>` to support errorMessage and helptext

### Patch Changes

- [#2689](https://github.com/marigold-ui/marigold/pull/2689) [`8675c5f2`](https://github.com/marigold-ui/marigold/commit/8675c5f2d609cddceff7661c2e6d173655adc813) Thanks [@benediktgrether](https://github.com/benediktgrether)! - fix: add in FieldBase component position relative to fix position absolute bug in HiddenSelect component

- [#2683](https://github.com/marigold-ui/marigold/pull/2683) [`7be11c1a`](https://github.com/marigold-ui/marigold/commit/7be11c1a8ba6bca9ac651da75569234b443fcae5) Thanks [@sarahgm](https://github.com/sarahgm)! - feat: add `<Tray>` for responsiveness in `<Menu>` and `<Select>`

- [#2684](https://github.com/marigold-ui/marigold/pull/2684) [`14463546`](https://github.com/marigold-ui/marigold/commit/144635460ee4c0eb44e1ce9d2cf12709262dc6e6) Thanks [@sarahgm](https://github.com/sarahgm)! - refa: removed icon dependency from @marigold/components

- [#2686](https://github.com/marigold-ui/marigold/pull/2686) [`bb0dea93`](https://github.com/marigold-ui/marigold/commit/bb0dea93c6c24e5271f18ceddc3699d07a53b56a) Thanks [@sarahgm](https://github.com/sarahgm)! - fix: required label

- [#2687](https://github.com/marigold-ui/marigold/pull/2687) [`7954ba24`](https://github.com/marigold-ui/marigold/commit/7954ba241a8ca3bc048177aa32c1fb0f3dd77a9c) Thanks [@sarahgm](https://github.com/sarahgm)! - fix: `<Radio>` tabs in default selected value instead of first

- Updated dependencies []:
  - @marigold/system@4.2.0
  - @marigold/icons@1.1.14

## 4.1.5

### Patch Changes

- [#2674](https://github.com/marigold-ui/marigold/pull/2674) [`832da2a6`](https://github.com/marigold-ui/marigold/commit/832da2a69f9bad5adcbcc57cba3cb215dfaa51e2) Thanks [@sarahgm](https://github.com/sarahgm)! - refa: refactoring Popover with usePopover

- Updated dependencies [[`832da2a6`](https://github.com/marigold-ui/marigold/commit/832da2a69f9bad5adcbcc57cba3cb215dfaa51e2)]:
  - @marigold/types@0.5.7
  - @marigold/icons@1.1.13
  - @marigold/system@4.1.5
  - @marigold/tokens@3.1.0

## 4.1.4

### Patch Changes

- Updated dependencies []:
  - @marigold/system@4.1.4
  - @marigold/icons@1.1.12

## 4.1.3

### Patch Changes

- Updated dependencies []:
  - @marigold/system@4.1.3
  - @marigold/icons@1.1.11

## 4.1.2

### Patch Changes

- Updated dependencies [[`fcc320db`](https://github.com/marigold-ui/marigold/commit/fcc320dba298105f5afa11fba624ee7eb50a78c1), [`de5df9b6`](https://github.com/marigold-ui/marigold/commit/de5df9b649d2b8ddc840846e83efa7a33d1d8a5e)]:
  - @marigold/icons@1.1.10
  - @marigold/system@4.1.2

## 4.1.1

### Patch Changes

- [#2655](https://github.com/marigold-ui/marigold/pull/2655) [`0208fb01`](https://github.com/marigold-ui/marigold/commit/0208fb0111f44ed2de78098c1cf4757a55302048) Thanks [@sarahgm](https://github.com/sarahgm)! - fix: fix fieldbase width

- Updated dependencies []:
  - @marigold/system@4.1.1
  - @marigold/icons@1.1.9

## 4.1.0

### Minor Changes

- [#2647](https://github.com/marigold-ui/marigold/pull/2647) [`f764d3a0`](https://github.com/marigold-ui/marigold/commit/f764d3a080f075fe4e9b0cea30ded53a460689b4) Thanks [@sebald](https://github.com/sebald)! - feat: add `fontWeight` style prop to `<Text>` component

- [#2576](https://github.com/marigold-ui/marigold/pull/2576) [`7a9129c1`](https://github.com/marigold-ui/marigold/commit/7a9129c1c2d2ada75fa5cd793874ab0b7db8d48b) Thanks [@sarahgm](https://github.com/sarahgm)! - feat: add side property to label

### Patch Changes

- [#2652](https://github.com/marigold-ui/marigold/pull/2652) [`40aeefd7`](https://github.com/marigold-ui/marigold/commit/40aeefd704e4ac23b36cb83ade928b19bdaf68c0) Thanks [@sebald](https://github.com/sebald)! - feat: Improve `<Message>` look

- [#2651](https://github.com/marigold-ui/marigold/pull/2651) [`2e98753d`](https://github.com/marigold-ui/marigold/commit/2e98753d80af8a00a2b8c9adb0d3e08ee631ea4b) Thanks [@sebald](https://github.com/sebald)! - fix: `<Menu>` width is adjusted by its content not the trigger

- [#2643](https://github.com/marigold-ui/marigold/pull/2643) [`473ae72b`](https://github.com/marigold-ui/marigold/commit/473ae72bc5ea11c8092a613b76500140f78cd12f) Thanks [@renovate](https://github.com/apps/renovate)! - chore(deps): update react-aria

- [#2619](https://github.com/marigold-ui/marigold/pull/2619) [`727460fc`](https://github.com/marigold-ui/marigold/commit/727460fcd2dce035b18a539512ecf89f1ab7a11b) Thanks [@sebald](https://github.com/sebald)! - fix: set `<Switch>` width in flex so it doesn't shrink below a certain threshold

- Updated dependencies [[`312a23cf`](https://github.com/marigold-ui/marigold/commit/312a23cf95352beba4b2798a479fa9e0cdbfa20a), [`080b1fed`](https://github.com/marigold-ui/marigold/commit/080b1fedc582511e0155a9199aa3b2b995cfb609), [`d250fc00`](https://github.com/marigold-ui/marigold/commit/d250fc0041f2beca498107d3e60e2d50e9ffb293)]:
  - @marigold/system@4.1.0
  - @marigold/types@0.5.6
  - @marigold/icons@1.1.8

## 4.0.0

### Major Changes

- [#2610](https://github.com/marigold-ui/marigold/pull/2610) [`eb35da96`](https://github.com/marigold-ui/marigold/commit/eb35da96a52dc4b2b47d57ea115897bd7ee3bc69) Thanks [@sebald](https://github.com/sebald)! - feat: `<Tiles>` can now be used as a grid with fixed widths or fully respsonsive.

  BREAKING CHANGE: Renamed the whole API. Please checkout the documentation at https://marigold-ui.io/components/tiles/#props

### Patch Changes

- [#2607](https://github.com/marigold-ui/marigold/pull/2607) [`41f60e3d`](https://github.com/marigold-ui/marigold/commit/41f60e3d3c95a21e4a3a1a167905270d6f5dc966) Thanks [@benediktgrether](https://github.com/benediktgrether)! - fix: add missing values for one point and set begin of first dot to 0.0s

- [#2612](https://github.com/marigold-ui/marigold/pull/2612) [`31e1219d`](https://github.com/marigold-ui/marigold/commit/31e1219dd684fde238aac17ef00c68cf7e458519) Thanks [@sarahgm](https://github.com/sarahgm)! - chore: add hover color and flex property

- Updated dependencies [[`02bd8efe`](https://github.com/marigold-ui/marigold/commit/02bd8efe1a5660910338a9f2cba39cc061588793), [`be3f2060`](https://github.com/marigold-ui/marigold/commit/be3f20600b195f62d8d5bc1b784329d7bf152d9a), [`f38ae20a`](https://github.com/marigold-ui/marigold/commit/f38ae20a23badf8cf141f582f0c20d85fdd6534b), [`4554b26e`](https://github.com/marigold-ui/marigold/commit/4554b26ef49986d2ebf457cc000284db5d8d85e8)]:
  - @marigold/icons@1.1.7
  - @marigold/system@4.0.0
  - @marigold/types@0.5.5

## 3.0.6

### Patch Changes

- Updated dependencies [[`d8fc387d`](https://github.com/marigold-ui/marigold/commit/d8fc387df8ce1afef229bc421ed5cee114e24190)]:
  - @marigold/system@3.0.6
  - @marigold/icons@1.1.6

## 3.0.5

### Patch Changes

- [#2575](https://github.com/marigold-ui/marigold/pull/2575) [`0441cd20`](https://github.com/marigold-ui/marigold/commit/0441cd20fcdfc1964b8854ae8910e52586b85a4a) Thanks [@sarahgm](https://github.com/sarahgm)! - feat: `<XLoader>` component for loading states

- Updated dependencies []:
  - @marigold/system@3.0.5
  - @marigold/icons@1.1.5

## 3.0.4

### Patch Changes

- [#2564](https://github.com/marigold-ui/marigold/pull/2564) [`09745fca`](https://github.com/marigold-ui/marigold/commit/09745fca3b285b88c11e129a4a34d5efef71a703) Thanks [@sarahgm](https://github.com/sarahgm)! - chore: add card, text style for core

- [#2569](https://github.com/marigold-ui/marigold/pull/2569) [`b20b0111`](https://github.com/marigold-ui/marigold/commit/b20b0111d645939b6210fad8b43690964186cd9c) Thanks [@sarahgm](https://github.com/sarahgm)! - chore: add gridAutoRows to `<Tiles>`

- [#2568](https://github.com/marigold-ui/marigold/pull/2568) [`51a95328`](https://github.com/marigold-ui/marigold/commit/51a95328331aa5d3f6d334ef3b205d6b70bf8f0f) Thanks [@sarahgm](https://github.com/sarahgm)! - feat: improve headline with align and color property

- Updated dependencies []:
  - @marigold/system@3.0.4
  - @marigold/icons@1.1.4

## 3.0.3

### Patch Changes

- [#2561](https://github.com/marigold-ui/marigold/pull/2561) [`04c7f2eb`](https://github.com/marigold-ui/marigold/commit/04c7f2eb3d52b3eebf755a58f6df2559c0acb3cd) Thanks [@sebald](https://github.com/sebald)! - fix: `<Table>` stretch works as expected

- [#2562](https://github.com/marigold-ui/marigold/pull/2562) [`74d47ba2`](https://github.com/marigold-ui/marigold/commit/74d47ba2ac4d28147c5052ffff9c7a287c001f2c) Thanks [@sebald](https://github.com/sebald)! - fix: `<Select>` chevron

- Updated dependencies []:
  - @marigold/system@3.0.3
  - @marigold/icons@1.1.3

## 3.0.2

### Patch Changes

- [#2560](https://github.com/marigold-ui/marigold/pull/2560) [`7368d457`](https://github.com/marigold-ui/marigold/commit/7368d457bf62dcd3fd99a95123fb4229a078982a) Thanks [@sebald](https://github.com/sebald)! - fix: allow `<NumberField>` with little width

- [#2551](https://github.com/marigold-ui/marigold/pull/2551) [`d9974f91`](https://github.com/marigold-ui/marigold/commit/d9974f91b03531ac46715a4cf85965141ee64dfd) Thanks [@sarahgm](https://github.com/sarahgm)! - chore: improve core theme

- Updated dependencies [[`e65171c6`](https://github.com/marigold-ui/marigold/commit/e65171c6b30f0091491a7e0394e5ddafc0d72bf4), [`d9974f91`](https://github.com/marigold-ui/marigold/commit/d9974f91b03531ac46715a4cf85965141ee64dfd)]:
  - @marigold/system@3.0.2
  - @marigold/icons@1.1.2

## 3.0.1

### Patch Changes

- [#2510](https://github.com/marigold-ui/marigold/pull/2510) [`690191b2`](https://github.com/marigold-ui/marigold/commit/690191b2cd8cbc980f5ff54a2dbc82a726782f36) Thanks [@sebald](https://github.com/sebald)! - update: @react-aria/focus

- [#2509](https://github.com/marigold-ui/marigold/pull/2509) [`fb7b1b9f`](https://github.com/marigold-ui/marigold/commit/fb7b1b9fb083f48b744c3873823865d63bf3dbd5) Thanks [@benediktgrether](https://github.com/benediktgrether)! - refa: improve usage of `fit` prop

- Updated dependencies [[`4af6c016`](https://github.com/marigold-ui/marigold/commit/4af6c01618922473fa126786550fba74475bf7da), [`eb7e453c`](https://github.com/marigold-ui/marigold/commit/eb7e453c23f310d70d58514c24e8fe0d0cd375d4)]:
  - @marigold/types@0.5.4
  - @marigold/system@3.0.1
  - @marigold/icons@1.1.1

## 3.0.0

### Major Changes

- [#2463](https://github.com/marigold-ui/marigold/pull/2463) [`fcb15230`](https://github.com/marigold-ui/marigold/commit/fcb15230d4565eba65c7164ffaa042d59ad02e7a) Thanks [@sebald](https://github.com/sebald)! - refa: Improve behavior of `<Stack>` and remove option to render it as a list (use `<List>` instead)
  - `<Stack>` will no longer align items by default, since this will cause children to not take all the available space
  - `<Stack as="ul|ol">` will no longer work, we have a `<List>` comopnent for that

### Minor Changes

- [#2490](https://github.com/marigold-ui/marigold/pull/2490) [`baf5bb57`](https://github.com/marigold-ui/marigold/commit/baf5bb573b5e2f4ff273f9436657a5e38ee866ea) Thanks [@sebald](https://github.com/sebald)! - feat: `Columns` can stretch to available height via `stretch` prop + don't collapse by default

- [#2470](https://github.com/marigold-ui/marigold/pull/2470) [`7b9c90ec`](https://github.com/marigold-ui/marigold/commit/7b9c90ecff94431a807d300015940e64fe240353) Thanks [@sebald](https://github.com/sebald)! - feat: introduce `extendTheme` helper, for more information see https://marigold-ui.io/introduction/theming/#extend-an-existing-theme

### Patch Changes

- [#2458](https://github.com/marigold-ui/marigold/pull/2458) [`20aeba63`](https://github.com/marigold-ui/marigold/commit/20aeba63b2bd7dceff3cb7324764dca2c4d8842b) Thanks [@sebald](https://github.com/sebald)! - fix: style props override theme in `<Text>`

- [#2460](https://github.com/marigold-ui/marigold/pull/2460) [`4495fcb1`](https://github.com/marigold-ui/marigold/commit/4495fcb12723261c61846d30ff09597e2da56f1f) Thanks [@sarahgm](https://github.com/sarahgm)! - chore: add height prop to Breakout and refactor docs page

- [#2462](https://github.com/marigold-ui/marigold/pull/2462) [`885e3ca4`](https://github.com/marigold-ui/marigold/commit/885e3ca477a6524855f7a62cb3568fec2b561cd4) Thanks [@sebald](https://github.com/sebald)! - fix: use 'initial' for default `Container` item alignment

- [#2496](https://github.com/marigold-ui/marigold/pull/2496) [`d10bb310`](https://github.com/marigold-ui/marigold/commit/d10bb310914deaa4a5b01ade1e783ad956483021) Thanks [@benediktgrether](https://github.com/benediktgrether)! - chore: change property names in breakout to alignX and AlignY

- Updated dependencies [[`87600058`](https://github.com/marigold-ui/marigold/commit/87600058a47831759fb5a55048ce07a33c173f1b), [`a795f29a`](https://github.com/marigold-ui/marigold/commit/a795f29ae0977ab5d386cba0e12be29457f748ff)]:
  - @marigold/icons@1.1.0
  - @marigold/system@3.0.0

## 2.2.0

### Minor Changes

- [#2411](https://github.com/marigold-ui/marigold/pull/2411) [`a4ccb92f`](https://github.com/marigold-ui/marigold/commit/a4ccb92f294129dce1dd050513044dbd7bd96e28) Thanks [@sebald](https://github.com/sebald)! - feat: `css` props supports array (again) + padding props for `<Card>`

- [#2415](https://github.com/marigold-ui/marigold/pull/2415) [`d5116b5d`](https://github.com/marigold-ui/marigold/commit/d5116b5d452f337fd2873e1a514da1cd571dc72e) Thanks [@sebald](https://github.com/sebald)! - refa: Improve `<Container>` API and make it reponsive

### Patch Changes

- [#2313](https://github.com/marigold-ui/marigold/pull/2313) [`75128374`](https://github.com/marigold-ui/marigold/commit/75128374e5209a24bd2b0914c1d9455c02fcfc92) Thanks [@renovate](https://github.com/apps/renovate)! - chore(deps): update dependency @types/react to v18.0.19

- [#2443](https://github.com/marigold-ui/marigold/pull/2443) [`fb76bbbe`](https://github.com/marigold-ui/marigold/commit/fb76bbbe5a7bdb2d124aac6c01be0db5434d589b) Thanks [@sarahgm](https://github.com/sarahgm)! - fix: downgrade aria-focus version

- [#2440](https://github.com/marigold-ui/marigold/pull/2440) [`515ea633`](https://github.com/marigold-ui/marigold/commit/515ea633312bf82a2f8446dd569d2765fcadaadd) Thanks [@sarahgm](https://github.com/sarahgm)! - fix: use useLocalizedStringFormatter instead of depricated useMessage…

- [#2437](https://github.com/marigold-ui/marigold/pull/2437) [`23a78264`](https://github.com/marigold-ui/marigold/commit/23a78264cf713ebf439c264a45ff946fd58472de) Thanks [@renovate](https://github.com/apps/renovate)! - chore(deps): update testing (major)

- [#2412](https://github.com/marigold-ui/marigold/pull/2412) [`44723f1c`](https://github.com/marigold-ui/marigold/commit/44723f1c6123fcac429a485804b610108ce7b846) Thanks [@sarahgm](https://github.com/sarahgm)! - refa: table scrollable

- [#2438](https://github.com/marigold-ui/marigold/pull/2438) [`535f80da`](https://github.com/marigold-ui/marigold/commit/535f80daf738c60e92855310bb96ba6ca054c19b) Thanks [@sebald](https://github.com/sebald)! - fix: `Columns` work with complex and different children types

- Updated dependencies [[`75128374`](https://github.com/marigold-ui/marigold/commit/75128374e5209a24bd2b0914c1d9455c02fcfc92), [`f76f4870`](https://github.com/marigold-ui/marigold/commit/f76f48703fc03f6ceae09ff5c0b8bd60ea811564), [`23a78264`](https://github.com/marigold-ui/marigold/commit/23a78264cf713ebf439c264a45ff946fd58472de), [`a4ccb92f`](https://github.com/marigold-ui/marigold/commit/a4ccb92f294129dce1dd050513044dbd7bd96e28)]:
  - @marigold/types@0.5.3
  - @marigold/system@2.2.0
  - @marigold/icons@1.0.5

## 2.1.3

### Patch Changes

- [#2371](https://github.com/marigold-ui/marigold/pull/2371) [`7bb83042`](https://github.com/marigold-ui/marigold/commit/7bb83042e608fbff1f58498e76172174d54f8960) Thanks [@sarahgm](https://github.com/sarahgm)! - fix: fix the links

- [#2399](https://github.com/marigold-ui/marigold/pull/2399) [`beea5b0b`](https://github.com/marigold-ui/marigold/commit/beea5b0bc67fe4a4c43e5d900d1cf59095b9c2fd) Thanks [@sebald](https://github.com/sebald)! - feat: Make text in non-interactive tables selectable

- [#2378](https://github.com/marigold-ui/marigold/pull/2378) [`d5fd75cb`](https://github.com/marigold-ui/marigold/commit/d5fd75cb0b83d76fece43f959fa4aa5bcdf3f4c1) Thanks [@sarahgm](https://github.com/sarahgm)! - docs: fix responsive layout and responsive table

- Updated dependencies [[`d3143f65`](https://github.com/marigold-ui/marigold/commit/d3143f65fd4dc207d21006f21078b03c6123ff62), [`f6b49c37`](https://github.com/marigold-ui/marigold/commit/f6b49c37a0293e4d060db292d22a085fcf0bbc65)]:
  - @marigold/icons@1.0.4
  - @marigold/system@2.1.3

## 2.1.2

### Patch Changes

- [#2361](https://github.com/marigold-ui/marigold/pull/2361) [`b84e6ff5`](https://github.com/marigold-ui/marigold/commit/b84e6ff56e124e2215278b11971269dba9a49bbe) Thanks [@sarahgm](https://github.com/sarahgm)! - chore: update table with compact and expanded

- Updated dependencies [[`630d8026`](https://github.com/marigold-ui/marigold/commit/630d80269e8bdff5c2900d6366c9fe5cbdaebe5d), [`294e31e3`](https://github.com/marigold-ui/marigold/commit/294e31e3c023cebd64f17a6e8cca97d78151f674)]:
  - @marigold/icons@1.0.3
  - @marigold/system@2.1.2

## 2.1.1

### Patch Changes

- Updated dependencies []:
  - @marigold/system@2.1.1
  - @marigold/icons@1.0.2

## 2.1.0

### Minor Changes

- [#2328](https://github.com/marigold-ui/marigold/pull/2328) [`22350f02`](https://github.com/marigold-ui/marigold/commit/22350f025932c871028ea1292cb13fbb5492865e) Thanks [@sebald](https://github.com/sebald)! - feat: add `fit` and `potision` props to `<Image>`

### Patch Changes

- [#2333](https://github.com/marigold-ui/marigold/pull/2333) [`92feeafe`](https://github.com/marigold-ui/marigold/commit/92feeafe7e9de8c4b685c9ed474f193cff747bf6) Thanks [@sebald](https://github.com/sebald)! - fix: justify content in `<Button>`

* [#2326](https://github.com/marigold-ui/marigold/pull/2326) [`6e236e78`](https://github.com/marigold-ui/marigold/commit/6e236e782b33a22c1fd1a8124ea8b6eb9be9ee6e) Thanks [@sebald](https://github.com/sebald)! - fix: correctly apply read only state to `<Checkbox>`

* Updated dependencies []:
  - @marigold/system@2.1.0
  - @marigold/icons@1.0.1

## 2.0.0

### Minor Changes

- [#2289](https://github.com/marigold-ui/marigold/pull/2289) [`13695db8`](https://github.com/marigold-ui/marigold/commit/13695db8db0d057afa68e1f93ad499c1096d969a) Thanks [@sebald](https://github.com/sebald)! - feat: `<SVG>` and Icons support refs and css prop

* [#2255](https://github.com/marigold-ui/marigold/pull/2255) [`e6d18a82`](https://github.com/marigold-ui/marigold/commit/e6d18a82bc55a051b53108e5856d00a18002953d) Thanks [@sebald](https://github.com/sebald)! - feat: export `useAsyncList` and `useListData`

- [#2247](https://github.com/marigold-ui/marigold/pull/2247) [`8e9ea3da`](https://github.com/marigold-ui/marigold/commit/8e9ea3daaa0b3ea666394badabcfc3e76eba5512) Thanks [@sebald](https://github.com/sebald)! - feat: improve theme type

* [#2285](https://github.com/marigold-ui/marigold/pull/2285) [`6f3b6949`](https://github.com/marigold-ui/marigold/commit/6f3b69498f6c09506867b1f20ee3a2a77112efdc) Thanks [@sebald](https://github.com/sebald)! - feat: `<Button>` correctly pass through all native props and option to take full width

### Patch Changes

- [#2320](https://github.com/marigold-ui/marigold/pull/2320) [`6656342b`](https://github.com/marigold-ui/marigold/commit/6656342b3622e4ad7fda47d11d38035228c779bf) Thanks [@sebald](https://github.com/sebald)! - fix: remove deprecated type from `<Aside>`

* [#2319](https://github.com/marigold-ui/marigold/pull/2319) [`7a43970e`](https://github.com/marigold-ui/marigold/commit/7a43970e4c32d74754722b8a8c24117ef4888a0e) Thanks [@renovate](https://github.com/apps/renovate)! - chore(deps): update react-aria

- [#2272](https://github.com/marigold-ui/marigold/pull/2272) [`fb9df312`](https://github.com/marigold-ui/marigold/commit/fb9df312e50a5d4be27a528e339f0d2c5768324d) Thanks [@renovate](https://github.com/apps/renovate)! - chore(deps): update testing

- Updated dependencies [[`13695db8`](https://github.com/marigold-ui/marigold/commit/13695db8db0d057afa68e1f93ad499c1096d969a), [`32353f56`](https://github.com/marigold-ui/marigold/commit/32353f56728ddc02e8b4ec848184b7dc5e5f9d19), [`4c63400f`](https://github.com/marigold-ui/marigold/commit/4c63400fef291181f29f994c7f8a8b020772cbee), [`f4f308e4`](https://github.com/marigold-ui/marigold/commit/f4f308e4ce390cf1a4f055042498fe6787dd6879), [`8e9ea3da`](https://github.com/marigold-ui/marigold/commit/8e9ea3daaa0b3ea666394badabcfc3e76eba5512), [`406f186c`](https://github.com/marigold-ui/marigold/commit/406f186c7f91cebbf3d17795361807e902a4dfab), [`88a3d4b0`](https://github.com/marigold-ui/marigold/commit/88a3d4b030e67e46a4af429b01a884195601b7a2), [`997ccfc1`](https://github.com/marigold-ui/marigold/commit/997ccfc1814a87b9f6b8b4f3716c88ec47554da2)]:
  - @marigold/icons@1.0.0
  - @marigold/tokens@3.1.0
  - @marigold/system@2.0.0

## 1.3.0

### Minor Changes

- [#2236](https://github.com/marigold-ui/marigold/pull/2236) [`a5b7e876`](https://github.com/marigold-ui/marigold/commit/a5b7e876c3a70351fc7fac889af9f89a1ab25f8c) Thanks [@sebald](https://github.com/sebald)! - feat: improve styling options of `<List>`

* [#2209](https://github.com/marigold-ui/marigold/pull/2209) [`c346ef60`](https://github.com/marigold-ui/marigold/commit/c346ef60aa4d64e66645ef5966fdf327a1d8337e) Thanks [@sarahgm](https://github.com/sarahgm)! - feat: support forwarding refs in `<Link>`

- [#2233](https://github.com/marigold-ui/marigold/pull/2233) [`3adfdeea`](https://github.com/marigold-ui/marigold/commit/3adfdeea7bb962b1d4241b4d05b8ff51fa65b584) Thanks [@sebald](https://github.com/sebald)! - feat: Introduce `<List>` component

### Patch Changes

- [#2211](https://github.com/marigold-ui/marigold/pull/2211) [`527b222f`](https://github.com/marigold-ui/marigold/commit/527b222f1776c30ffb887c72cef2c58b2392309c) Thanks [@sarahgm](https://github.com/sarahgm)! - chore: next link component

- Updated dependencies [[`c60f8527`](https://github.com/marigold-ui/marigold/commit/c60f8527cc4d61c3b7d8eeb2ec29a0cd7679e8dc)]:
  - @marigold/system@1.3.0
  - @marigold/icons@0.7.7

## 1.2.2

### Patch Changes

- [#2177](https://github.com/marigold-ui/marigold/pull/2177) [`51132dd8`](https://github.com/marigold-ui/marigold/commit/51132dd83ead1b5b5a89b1281ba1a2c2d4e17f04) Thanks [@renovate](https://github.com/apps/renovate)! - chore(deps): update react-aria

- Updated dependencies []:
  - @marigold/system@1.2.2
  - @marigold/icons@0.7.6

## 1.2.1

### Patch Changes

- [#2164](https://github.com/marigold-ui/marigold/pull/2164) [`b43464fc`](https://github.com/marigold-ui/marigold/commit/b43464fce6f7e2662b27313c6f74190e8c0f540f) Thanks [@sarahgm](https://github.com/sarahgm)! - refa: update to React 18

- Updated dependencies [[`b43464fc`](https://github.com/marigold-ui/marigold/commit/b43464fce6f7e2662b27313c6f74190e8c0f540f)]:
  - @marigold/icons@0.7.5
  - @marigold/system@1.2.1
  - @marigold/types@0.5.2

## 1.2.0

### Minor Changes

- [#2147](https://github.com/marigold-ui/marigold/pull/2147) [`2e688960`](https://github.com/marigold-ui/marigold/commit/2e6889600f9c2e50e58e928e09dadd61c5488fd8) Thanks [@sebald](https://github.com/sebald)! - feat: forward ref for `<FieldText>`

* [#2151](https://github.com/marigold-ui/marigold/pull/2151) [`1e512a48`](https://github.com/marigold-ui/marigold/commit/1e512a480bd9784525241fef7874c9e37c67d3e8) Thanks [@sebald](https://github.com/sebald)! - feat: forward ref for `<Slider>`

- [#2144](https://github.com/marigold-ui/marigold/pull/2144) [`82c376a9`](https://github.com/marigold-ui/marigold/commit/82c376a9c34c69104456e6e356231132f53c3efe) Thanks [@sebald](https://github.com/sebald)! - feat: Improve usage of Marigold when not used as a full page app

* [#2149](https://github.com/marigold-ui/marigold/pull/2149) [`1a0070a4`](https://github.com/marigold-ui/marigold/commit/1a0070a437304cb0ebc9a2a0e30082ba8deee821) Thanks [@sebald](https://github.com/sebald)! - feat: forward ref for `<Radio>`

- [#2148](https://github.com/marigold-ui/marigold/pull/2148) [`33c54b37`](https://github.com/marigold-ui/marigold/commit/33c54b37cd96b232c2f81a38af64143be4b02283) Thanks [@sebald](https://github.com/sebald)! - feat: forward ref for `<TextArea>`

* [#2150](https://github.com/marigold-ui/marigold/pull/2150) [`8f3c3e1b`](https://github.com/marigold-ui/marigold/commit/8f3c3e1b92eed5e432667ae8dae0a5f26a6dea3f) Thanks [@sebald](https://github.com/sebald)! - feat: forward ref for `<Select>`

- [#2146](https://github.com/marigold-ui/marigold/pull/2146) [`9e6e0671`](https://github.com/marigold-ui/marigold/commit/9e6e0671908491566ac9d5a2f1f316145e7c2d6a) Thanks [@sebald](https://github.com/sebald)! - feat: forward ref of `<Checkbox>`

### Patch Changes

- [#2152](https://github.com/marigold-ui/marigold/pull/2152) [`8980b645`](https://github.com/marigold-ui/marigold/commit/8980b64518f792c837776aea817e422ea0e3d658) Thanks [@sebald](https://github.com/sebald)! - feat: forward ref for `<Switch>`

- Updated dependencies [[`82c376a9`](https://github.com/marigold-ui/marigold/commit/82c376a9c34c69104456e6e356231132f53c3efe)]:
  - @marigold/system@1.2.0
  - @marigold/icons@0.7.4

## 1.1.1

### Patch Changes

- Updated dependencies []:
  - @marigold/system@1.1.1
  - @marigold/icons@0.7.3

## 1.1.0

### Minor Changes

- [#2106](https://github.com/marigold-ui/marigold/pull/2106) [`d0b3abfe`](https://github.com/marigold-ui/marigold/commit/d0b3abfe218e7b6d8b0d943836b4b17c0551a785) Thanks [@sebald](https://github.com/sebald)! - feat: Introduce `<Split>` component for `<Inline>` and `<Stack>`

* [#2116](https://github.com/marigold-ui/marigold/pull/2116) [`16f1459c`](https://github.com/marigold-ui/marigold/commit/16f1459c9bc19402b960fe8edb8662b632b1e583) Thanks [@sebald](https://github.com/sebald)! - feat: Add option to stretch `<Table>`

### Patch Changes

- [#2113](https://github.com/marigold-ui/marigold/pull/2113) [`5a32c4b4`](https://github.com/marigold-ui/marigold/commit/5a32c4b49482c961f93f0db74cfbdf083329ba1e) Thanks [@sebald](https://github.com/sebald)! - feat: Show sorting in `<Table>`

- Updated dependencies []:
  - @marigold/system@1.1.0
  - @marigold/icons@0.7.2

## 1.0.1

### Patch Changes

- [#2103](https://github.com/marigold-ui/marigold/pull/2103) [`68921616`](https://github.com/marigold-ui/marigold/commit/6892161681c8673dd94af8bbd4312f73a125cc68) Thanks [@sebald](https://github.com/sebald)! - fix: `Textarea` allows to set rows via prop

* [#2101](https://github.com/marigold-ui/marigold/pull/2101) [`52fdb7d2`](https://github.com/marigold-ui/marigold/commit/52fdb7d2d5ebf220b1800e639693276af62eb70e) Thanks [@sebald](https://github.com/sebald)! - fix: add `size` prop to `<Image>`

- [#2102](https://github.com/marigold-ui/marigold/pull/2102) [`23c1a5ce`](https://github.com/marigold-ui/marigold/commit/23c1a5cece356465f07b7206a0fe0f65512f3350) Thanks [@sebald](https://github.com/sebald)! - feat: Remove all occurances of `React.FC`

- Updated dependencies [[`23c1a5ce`](https://github.com/marigold-ui/marigold/commit/23c1a5cece356465f07b7206a0fe0f65512f3350), [`bfa0caea`](https://github.com/marigold-ui/marigold/commit/bfa0caeac9fdb817ceed7ee30dbcce0819460f30)]:
  - @marigold/system@1.0.1
  - @marigold/types@0.5.1
  - @marigold/icons@0.7.1

## 1.0.0

### Major Changes

- [#2096](https://github.com/marigold-ui/marigold/pull/2096) [`a41bb8a3`](https://github.com/marigold-ui/marigold/commit/a41bb8a39ace6006bfc2351f6d4649305bc1d286) Thanks [@sebald](https://github.com/sebald)! - feat: `<Stack>` can align on x and y axis

* [#2081](https://github.com/marigold-ui/marigold/pull/2081) [`93429e12`](https://github.com/marigold-ui/marigold/commit/93429e12e1f31c85fec0d92efd2a7b0013809b41) Thanks [@sebald](https://github.com/sebald)! - refa: separate selection/regular cell + use `<Checkbox>`

- [#2053](https://github.com/marigold-ui/marigold/pull/2053) [`759abe94`](https://github.com/marigold-ui/marigold/commit/759abe94648f7935723cfb47e2097ba918ce1255) Thanks [@sebald](https://github.com/sebald)! - refa: `<Dialog>`

* [#2054](https://github.com/marigold-ui/marigold/pull/2054) [`3c86c3b7`](https://github.com/marigold-ui/marigold/commit/3c86c3b7399a525c2743a1a42b806f862b050cd3) Thanks [@sebald](https://github.com/sebald)! - refa: Move &lt;Label&gt; and &lt;HelpText&gt; to components root

- [#2069](https://github.com/marigold-ui/marigold/pull/2069) [`c35afcf2`](https://github.com/marigold-ui/marigold/commit/c35afcf21c10bb043041e56e91f954efc2083eff) Thanks [@sebald](https://github.com/sebald)! - refa: `<Tooltip>`
  - with arrow pointer yay!
  - allows to change placement
  - uses `useComponentStyles`

* [#2092](https://github.com/marigold-ui/marigold/pull/2092) [`4d6da0bb`](https://github.com/marigold-ui/marigold/commit/4d6da0bb8171be6a2cacaa5caea4fc1e11043345) Thanks [@sebald](https://github.com/sebald)! - feat: `<Inline>` can align on x and y axis

- [#2074](https://github.com/marigold-ui/marigold/pull/2074) [`3aa2c100`](https://github.com/marigold-ui/marigold/commit/3aa2c100fce8884cf0e1ae8e848516923f0d8456) Thanks [@sebald](https://github.com/sebald)! - refa: Remove "variant" prop from `<Box>`, use `useComponentStyles` instead

### Minor Changes

- [#2029](https://github.com/marigold-ui/marigold/pull/2029) [`bbe8ad99`](https://github.com/marigold-ui/marigold/commit/bbe8ad99f64cea5cc25fa19bb7705c3f9f1b7104) Thanks [@sebald](https://github.com/sebald)! - feat: Accessible `<Radio>` and `<RadioGroup>`

* [#2036](https://github.com/marigold-ui/marigold/pull/2036) [`819dab0b`](https://github.com/marigold-ui/marigold/commit/819dab0bfe549f7fb6156cdb9938595ccbe32439) Thanks [@ti10le](https://github.com/ti10le)! - refa: remove align prop from Table

- [#2048](https://github.com/marigold-ui/marigold/pull/2048) [`2ab80ae6`](https://github.com/marigold-ui/marigold/commit/2ab80ae677be0785cfa6e2bdf9f7ff2f3d38baec) Thanks [@sebald](https://github.com/sebald)! - refa: `<Select>`

* [#2052](https://github.com/marigold-ui/marigold/pull/2052) [`bf12129c`](https://github.com/marigold-ui/marigold/commit/bf12129c6d5d21bf372fd6ee7e3a28f6a03326c9) Thanks [@sebald](https://github.com/sebald)! - refa: Remove `<ValidationMessage>`

- [#2034](https://github.com/marigold-ui/marigold/pull/2034) [`f761f1ef`](https://github.com/marigold-ui/marigold/commit/f761f1ef65a826eb8c70da2fa03e5caf3393c3b9) Thanks [@ti10le](https://github.com/ti10le)! - feat(comp): Slider rewrite with react-aria and new styling

* [#2056](https://github.com/marigold-ui/marigold/pull/2056) [`3abbc813`](https://github.com/marigold-ui/marigold/commit/3abbc8130c8b5156f3ca62f237dd59278354eb7c) Thanks [@sebald](https://github.com/sebald)! - feat: Introduce `<NumberFields>`

- [#2025](https://github.com/marigold-ui/marigold/pull/2025) [`2b5a0967`](https://github.com/marigold-ui/marigold/commit/2b5a0967707534a1650f1258bebdd176c934dedc) Thanks [@sebald](https://github.com/sebald)! - fix: `<TextField>`/`<TextArea>` support variant/size

* [#2070](https://github.com/marigold-ui/marigold/pull/2070) [`a4117230`](https://github.com/marigold-ui/marigold/commit/a4117230928f640938f4ce69098bb665b90fe194) Thanks [@sebald](https://github.com/sebald)! - feat: Add `width` prop to fields to control width

### Patch Changes

- [#2043](https://github.com/marigold-ui/marigold/pull/2043) [`6a369f5f`](https://github.com/marigold-ui/marigold/commit/6a369f5f8e9f637e8aa9a560e63443e3d821c075) Thanks [@sarahgm](https://github.com/sarahgm)! - refa: Message new styling

* [#2079](https://github.com/marigold-ui/marigold/pull/2079) [`04db9229`](https://github.com/marigold-ui/marigold/commit/04db922957c8731ea952ce123e6d63a15ec02a93) Thanks [@sebald](https://github.com/sebald)! - fix: Indeterminate is visual only + correctly render with checkbox only

- [#2049](https://github.com/marigold-ui/marigold/pull/2049) [`5f64c882`](https://github.com/marigold-ui/marigold/commit/5f64c88286c7248e881a7f5548aba2afbe82f728) Thanks [@sarahgm](https://github.com/sarahgm)! - refa: switch with new styling

- Updated dependencies [[`a41bb8a3`](https://github.com/marigold-ui/marigold/commit/a41bb8a39ace6006bfc2351f6d4649305bc1d286), [`02d13e84`](https://github.com/marigold-ui/marigold/commit/02d13e84a27ac075587f7278c8c858aeee884f64), [`6a369f5f`](https://github.com/marigold-ui/marigold/commit/6a369f5f8e9f637e8aa9a560e63443e3d821c075), [`2ab80ae6`](https://github.com/marigold-ui/marigold/commit/2ab80ae677be0785cfa6e2bdf9f7ff2f3d38baec), [`f5128944`](https://github.com/marigold-ui/marigold/commit/f512894439dff2b5769fe2e5aa23f61a28b3d14e), [`3abbc813`](https://github.com/marigold-ui/marigold/commit/3abbc8130c8b5156f3ca62f237dd59278354eb7c), [`3aa2c100`](https://github.com/marigold-ui/marigold/commit/3aa2c100fce8884cf0e1ae8e848516923f0d8456)]:
  - @marigold/tokens@3.0.0
  - @marigold/system@1.0.0
  - @marigold/types@0.5.0
  - @marigold/icons@0.7.0

## 1.0.0-beta.0

### Major Changes

- [#2053](https://github.com/marigold-ui/marigold/pull/2053) [`759abe94`](https://github.com/marigold-ui/marigold/commit/759abe94648f7935723cfb47e2097ba918ce1255) Thanks [@sebald](https://github.com/sebald)! - refa: `<Dialog>`

* [#2054](https://github.com/marigold-ui/marigold/pull/2054) [`3c86c3b7`](https://github.com/marigold-ui/marigold/commit/3c86c3b7399a525c2743a1a42b806f862b050cd3) Thanks [@sebald](https://github.com/sebald)! - refa: Move &lt;Label&gt; and &lt;HelpText&gt; to components root

### Minor Changes

- [#2029](https://github.com/marigold-ui/marigold/pull/2029) [`bbe8ad99`](https://github.com/marigold-ui/marigold/commit/bbe8ad99f64cea5cc25fa19bb7705c3f9f1b7104) Thanks [@sebald](https://github.com/sebald)! - feat: Accessible `<Radio>` and `<RadioGroup>`

* [#2036](https://github.com/marigold-ui/marigold/pull/2036) [`819dab0b`](https://github.com/marigold-ui/marigold/commit/819dab0bfe549f7fb6156cdb9938595ccbe32439) Thanks [@ti10le](https://github.com/ti10le)! - refa: remove align prop from Table

- [#2048](https://github.com/marigold-ui/marigold/pull/2048) [`2ab80ae6`](https://github.com/marigold-ui/marigold/commit/2ab80ae677be0785cfa6e2bdf9f7ff2f3d38baec) Thanks [@sebald](https://github.com/sebald)! - refa: `<Select>`

* [#2052](https://github.com/marigold-ui/marigold/pull/2052) [`bf12129c`](https://github.com/marigold-ui/marigold/commit/bf12129c6d5d21bf372fd6ee7e3a28f6a03326c9) Thanks [@sebald](https://github.com/sebald)! - refa: Remove `<ValidationMessage>`

- [#2034](https://github.com/marigold-ui/marigold/pull/2034) [`f761f1ef`](https://github.com/marigold-ui/marigold/commit/f761f1ef65a826eb8c70da2fa03e5caf3393c3b9) Thanks [@ti10le](https://github.com/ti10le)! - feat(comp): Slider rewrite with react-aria and new styling

* [#2056](https://github.com/marigold-ui/marigold/pull/2056) [`3abbc813`](https://github.com/marigold-ui/marigold/commit/3abbc8130c8b5156f3ca62f237dd59278354eb7c) Thanks [@sebald](https://github.com/sebald)! - feat: Introduce `<NumberFields>`

- [#2025](https://github.com/marigold-ui/marigold/pull/2025) [`2b5a0967`](https://github.com/marigold-ui/marigold/commit/2b5a0967707534a1650f1258bebdd176c934dedc) Thanks [@sebald](https://github.com/sebald)! - fix: `<TextField>`/`<TextArea>` support variant/size

### Patch Changes

- [#2043](https://github.com/marigold-ui/marigold/pull/2043) [`6a369f5f`](https://github.com/marigold-ui/marigold/commit/6a369f5f8e9f637e8aa9a560e63443e3d821c075) Thanks [@sarahgm](https://github.com/sarahgm)! - refa: Message new styling

* [#2049](https://github.com/marigold-ui/marigold/pull/2049) [`5f64c882`](https://github.com/marigold-ui/marigold/commit/5f64c88286c7248e881a7f5548aba2afbe82f728) Thanks [@sarahgm](https://github.com/sarahgm)! - refa: switch with new styling

* Updated dependencies [[`02d13e84`](https://github.com/marigold-ui/marigold/commit/02d13e84a27ac075587f7278c8c858aeee884f64), [`6a369f5f`](https://github.com/marigold-ui/marigold/commit/6a369f5f8e9f637e8aa9a560e63443e3d821c075), [`2ab80ae6`](https://github.com/marigold-ui/marigold/commit/2ab80ae677be0785cfa6e2bdf9f7ff2f3d38baec), [`f5128944`](https://github.com/marigold-ui/marigold/commit/f512894439dff2b5769fe2e5aa23f61a28b3d14e), [`3abbc813`](https://github.com/marigold-ui/marigold/commit/3abbc8130c8b5156f3ca62f237dd59278354eb7c)]:
  - @marigold/system@1.0.0-beta.0
  - @marigold/types@0.5.0-beta.0
  - @marigold/icons@0.7.0-beta.0

## 0.9.0

### Minor Changes

- [#2016](https://github.com/marigold-ui/marigold/pull/2016) [`d79a590a`](https://github.com/marigold-ui/marigold/commit/d79a590aeb7dcbda23ddb40e3f712385c2b11da0) Thanks [@sebald](https://github.com/sebald)! - refa: `<Checkbox>` and `<CheckboxGroup>`

* [#1987](https://github.com/marigold-ui/marigold/pull/1987) [`cc149c9a`](https://github.com/marigold-ui/marigold/commit/cc149c9aaaf11f78a58f0c6d51bc9f12720f18a4) Thanks [@ti10le](https://github.com/ti10le)! - feat(comp): introduce Table component v1

- [#1963](https://github.com/marigold-ui/marigold/pull/1963) [`872c7413`](https://github.com/marigold-ui/marigold/commit/872c7413f7dca317fc048437634c78d909cefd15) Thanks [@sebald](https://github.com/sebald)! - feat: Introduce a new input for text `<TextField>`

* [#1964](https://github.com/marigold-ui/marigold/pull/1964) [`08ee4bf5`](https://github.com/marigold-ui/marigold/commit/08ee4bf520779e1696b18d2959bed89e0bac2d39) Thanks [@sebald](https://github.com/sebald)! - refa: Use `<Field>` in `<TextArea>`

- [#1997](https://github.com/marigold-ui/marigold/pull/1997) [`37d2fd69`](https://github.com/marigold-ui/marigold/commit/37d2fd69aafedd288490410dc56be1ede43bd41d) Thanks [@sarahgm](https://github.com/sarahgm)! - feat: New component `<Content>`

### Patch Changes

- [#2000](https://github.com/marigold-ui/marigold/pull/2000) [`121e2b3a`](https://github.com/marigold-ui/marigold/commit/121e2b3aa2fd1d87c534c92a9665678abe031d20) Thanks [@sebald](https://github.com/sebald)! - refa: remove unsued elements from `<Aspect>`

* [#2017](https://github.com/marigold-ui/marigold/pull/2017) [`5dfe5f88`](https://github.com/marigold-ui/marigold/commit/5dfe5f8869c7cd9f5ca912575990b211ee9d3a69) Thanks [@sarahgm](https://github.com/sarahgm)! - Button restructure

- [#1991](https://github.com/marigold-ui/marigold/pull/1991) [`37b3b0e9`](https://github.com/marigold-ui/marigold/commit/37b3b0e93bc12ff93946a314d6128b2c50089157) Thanks [@sarahgm](https://github.com/sarahgm)! - refa: textarea restructure styles

* [#2018](https://github.com/marigold-ui/marigold/pull/2018) [`6e4f52cf`](https://github.com/marigold-ui/marigold/commit/6e4f52cf1f6d74d5c6464feab642187e5c9c2720) Thanks [@sarahgm](https://github.com/sarahgm)! - Menu component restructure

- [#2013](https://github.com/marigold-ui/marigold/pull/2013) [`f6c3263f`](https://github.com/marigold-ui/marigold/commit/f6c3263fc327478372069b7a3d6352e151af930c) Thanks [@sarahgm](https://github.com/sarahgm)! - feat:Footer component

* [#1999](https://github.com/marigold-ui/marigold/pull/1999) [`413df088`](https://github.com/marigold-ui/marigold/commit/413df088ed497a3dfb4221c31a1b68245f43e984) Thanks [@sarahgm](https://github.com/sarahgm)! - refa: divider restructure

- [#2008](https://github.com/marigold-ui/marigold/pull/2008) [`4ff1e2b6`](https://github.com/marigold-ui/marigold/commit/4ff1e2b6e668db90cfb7e2d04d9365c80dbf4cc2) Thanks [@sebald](https://github.com/sebald)! - refa: `<Checkbox>` (uses new styling)

* [#1992](https://github.com/marigold-ui/marigold/pull/1992) [`59f3e6f3`](https://github.com/marigold-ui/marigold/commit/59f3e6f31c00c422bc95b25fb0faf1b77bc9a273) Thanks [@sarahgm](https://github.com/sarahgm)! - refa: Link styles

- [#1990](https://github.com/marigold-ui/marigold/pull/1990) [`a98ddc11`](https://github.com/marigold-ui/marigold/commit/a98ddc11076150886d4384cc7a7e7cc12f4c2494) Thanks [@sarahgm](https://github.com/sarahgm)! - refa: Input Component restyled and restructure

* [#1994](https://github.com/marigold-ui/marigold/pull/1994) [`3dff2282`](https://github.com/marigold-ui/marigold/commit/3dff2282b75ca91547f478f3305b138d1d409670) Thanks [@sarahgm](https://github.com/sarahgm)! - Refa: card-styles-structur

- [#1982](https://github.com/marigold-ui/marigold/pull/1982) [`7fc15cb7`](https://github.com/marigold-ui/marigold/commit/7fc15cb7624b5ccb8c282f238fa6954947789731) Thanks [@sebald](https://github.com/sebald)! - refa: Badge uses new styling solution

* [#1988](https://github.com/marigold-ui/marigold/pull/1988) [`7c1129dc`](https://github.com/marigold-ui/marigold/commit/7c1129dc140d435e5312f80a57fd48f8498c33ee) Thanks [@sarahgm](https://github.com/sarahgm)! - refa: Field Component restructure

- [#2001](https://github.com/marigold-ui/marigold/pull/2001) [`b3246070`](https://github.com/marigold-ui/marigold/commit/b3246070c7bd3dcadb28e30140aead330a6b9ff1) Thanks [@sebald](https://github.com/sebald)! - refa: Use `<Headline>` instead of `<Text>`

* [#2014](https://github.com/marigold-ui/marigold/pull/2014) [`cc01f7dc`](https://github.com/marigold-ui/marigold/commit/cc01f7dc5e9aae665511374b1352efa9f2c942bf) Thanks [@sarahgm](https://github.com/sarahgm)! - Text component restructure

- [#2012](https://github.com/marigold-ui/marigold/pull/2012) [`f0ec4333`](https://github.com/marigold-ui/marigold/commit/f0ec433306319e6ed948bfa573a18aad6c41906c) Thanks [@sarahgm](https://github.com/sarahgm)! - feat: Header component

* [#1998](https://github.com/marigold-ui/marigold/pull/1998) [`6dd92ad6`](https://github.com/marigold-ui/marigold/commit/6dd92ad6e8ecc8bbf3d578413bd2b2c5fbe5a6f8) Thanks [@sarahgm](https://github.com/sarahgm)! - feat(comp): headline component

- [#1984](https://github.com/marigold-ui/marigold/pull/1984) [`733f5488`](https://github.com/marigold-ui/marigold/commit/733f54887393503fbdeb4fb6803d3bd267ec6138) Thanks [@sarahgm](https://github.com/sarahgm)! - refa: Image new styling solution

- Updated dependencies [[`424f1705`](https://github.com/marigold-ui/marigold/commit/424f1705159d7a03dce368adadbae152acc80687), [`dbc55934`](https://github.com/marigold-ui/marigold/commit/dbc55934775a6c2362525f0078ecf1595475ddc8), [`3dff2282`](https://github.com/marigold-ui/marigold/commit/3dff2282b75ca91547f478f3305b138d1d409670), [`7c1129dc`](https://github.com/marigold-ui/marigold/commit/7c1129dc140d435e5312f80a57fd48f8498c33ee)]:
  - @marigold/system@0.9.0
  - @marigold/types@0.4.1
  - @marigold/icons@0.6.1

## 0.8.0

### Minor Changes

- [#1928](https://github.com/marigold-ui/marigold/pull/1928) [`059e9324`](https://github.com/marigold-ui/marigold/commit/059e9324375b0dc67fef6ac84b65f997a930a345) Thanks [@ti10le](https://github.com/ti10le)! - feat(comp): improve Container component

* [#1892](https://github.com/marigold-ui/marigold/pull/1892) [`a91171f9`](https://github.com/marigold-ui/marigold/commit/a91171f96d0eed696f988e4fc45c13757ea1971e) Thanks [@sebald](https://github.com/sebald)! - feat(components): Normalize link variant

- [#1937](https://github.com/marigold-ui/marigold/pull/1937) [`a1f4796f`](https://github.com/marigold-ui/marigold/commit/a1f4796fafe476154e8e03cd4a336e5266a8950d) Thanks [@sebald](https://github.com/sebald)! - refa: Redo `<Field>` now called `<TextField>`

* [#1919](https://github.com/marigold-ui/marigold/pull/1919) [`5319745c`](https://github.com/marigold-ui/marigold/commit/5319745cbc20919a423dda49f4fb8ac4608009e1) Thanks [@sebald](https://github.com/sebald)! - feat: SVG supports size token from theme

- [#1930](https://github.com/marigold-ui/marigold/pull/1930) [`249b0c81`](https://github.com/marigold-ui/marigold/commit/249b0c81a5889e558d85e8f9214afa0897368dd8) Thanks [@ti10le](https://github.com/ti10le)! - feat(comp): Introduce Breakout component

* [#1898](https://github.com/marigold-ui/marigold/pull/1898) [`3cf378e9`](https://github.com/marigold-ui/marigold/commit/3cf378e9c80f700e78eaafcfc0701a20e29e37d0) Thanks [@sebald](https://github.com/sebald)! - feat: `<Stack>` supports rendering as list

- [#1925](https://github.com/marigold-ui/marigold/pull/1925) [`e3d62a22`](https://github.com/marigold-ui/marigold/commit/e3d62a22fdc42c394516d477ad8d477ae02bff1e) Thanks [@ti10le](https://github.com/ti10le)! - feat(comp): Rewrite Columns and remove Column

* [#1870](https://github.com/marigold-ui/marigold/pull/1870) [`e94a08d7`](https://github.com/marigold-ui/marigold/commit/e94a08d76d036754aa9237ee5b1ef52fb93aadab) Thanks [@ti10le](https://github.com/ti10le)! - feat(comp): Center component

### Patch Changes

- [#1926](https://github.com/marigold-ui/marigold/pull/1926) [`5e5e0fcc`](https://github.com/marigold-ui/marigold/commit/5e5e0fcc45aadf62f8c3b33e722e9132a7267cbc) Thanks [@ti10le](https://github.com/ti10le)! - feat(comp): Container with grid

- Updated dependencies [[`382ac6cc`](https://github.com/marigold-ui/marigold/commit/382ac6cca1865d033ba601ad269247f26ee0a13e), [`2f45aa5d`](https://github.com/marigold-ui/marigold/commit/2f45aa5d236f861ab8187a4a574a7113d6c1f1b8), [`5319745c`](https://github.com/marigold-ui/marigold/commit/5319745cbc20919a423dda49f4fb8ac4608009e1), [`74c91e28`](https://github.com/marigold-ui/marigold/commit/74c91e289ffadfc082a548fc55ab9bd315ac1d8a)]:
  - @marigold/system@0.8.0
  - @marigold/icons@0.6.0
  - @marigold/tokens@2.0.0

## 0.7.0

### Minor Changes

- [#1882](https://github.com/marigold-ui/marigold/pull/1882) [`d436930f`](https://github.com/marigold-ui/marigold/commit/d436930f7d88b572c4365a442a0914bba1147657) Thanks [@ti10le](https://github.com/ti10le)! - feat(comp): introduce Tiles component

* [#1881](https://github.com/marigold-ui/marigold/pull/1881) [`d2c3eb50`](https://github.com/marigold-ui/marigold/commit/d2c3eb50ceb9941926e7e658dcba7a74cb87e6d7) Thanks [@ti10le](https://github.com/ti10le)! - Component: Aspect

- [#1868](https://github.com/marigold-ui/marigold/pull/1868) [`ec4f8f22`](https://github.com/marigold-ui/marigold/commit/ec4f8f228f05e88f2b9f17784b59f3cfc8ceabe7) Thanks [@ti10le](https://github.com/ti10le)! - feat(comp): renew Container component

### Patch Changes

- Updated dependencies [[`af566de4`](https://github.com/marigold-ui/marigold/commit/af566de483e80bfedcd09b073be8559eebf17fca)]:
  - @marigold/tokens@1.0.0
  - @marigold/system@0.7.0
  - @marigold/icons@0.5.1

## 0.6.0

### Minor Changes

- [#1819](https://github.com/marigold-ui/marigold/pull/1819) [`d162a6a8`](https://github.com/marigold-ui/marigold/commit/d162a6a8d1f9d99bfc08d59f6dae294a6fa95310) Thanks [@ti10le](https://github.com/ti10le)! - feat(comp): add new Component Switch

* [#1842](https://github.com/marigold-ui/marigold/pull/1842) [`e053b7b9`](https://github.com/marigold-ui/marigold/commit/e053b7b903f02c56cf10e6b9aecbedd29399895d) Thanks [@ti10le](https://github.com/ti10le)! - feat: extend svg fill prop to handle theme color

- [#1822](https://github.com/marigold-ui/marigold/pull/1822) [`527ba94f`](https://github.com/marigold-ui/marigold/commit/527ba94fa1a3255dc6f846fcc9def978ec906bf3) Thanks [@ti10le](https://github.com/ti10le)! - feat(comp/docs): Alert update variant + docs

* [#1807](https://github.com/marigold-ui/marigold/pull/1807) [`b55e10bc`](https://github.com/marigold-ui/marigold/commit/b55e10bc7119554373d43f9d8872346c1e6d6c39) Thanks [@ti10le](https://github.com/ti10le)! - feat(comp): add Tooltip component v1

- [#1851](https://github.com/marigold-ui/marigold/pull/1851) [`9a95a6f5`](https://github.com/marigold-ui/marigold/commit/9a95a6f541dec34e27eac8557186f929e811c07c) Thanks [@ti10le](https://github.com/ti10le)! - feat(comp): make Inline accepting fragment + standard text

* [#1820](https://github.com/marigold-ui/marigold/pull/1820) [`f62033b6`](https://github.com/marigold-ui/marigold/commit/f62033b642a623a75f311af701febc4b54f77120) Thanks [@ti10le](https://github.com/ti10le)! - feat(comp): Checkbox add indeterminated state + doc update

### Patch Changes

- [#1849](https://github.com/marigold-ui/marigold/pull/1849) [`21f72b34`](https://github.com/marigold-ui/marigold/commit/21f72b3499c7ed2f88a0b96315f0374140e98e85) Thanks [@sarahgm](https://github.com/sarahgm)! - chore: remove Alert

* [#1852](https://github.com/marigold-ui/marigold/pull/1852) [`25c8675e`](https://github.com/marigold-ui/marigold/commit/25c8675ed470cc71f8f968a83b9781b66412c493) Thanks [@ti10le](https://github.com/ti10le)! - refa(comp): fill prop instead of css or \_\_basCSS

* Updated dependencies [[`4cc0ad3b`](https://github.com/marigold-ui/marigold/commit/4cc0ad3b85b993e01b4d85b6f30b1a81cdee2351), [`64b9089e`](https://github.com/marigold-ui/marigold/commit/64b9089ed2e1e35975472e342b02cda40f5de66f), [`539d4198`](https://github.com/marigold-ui/marigold/commit/539d41987118db125ee37a4a83231335ea15830a), [`e053b7b9`](https://github.com/marigold-ui/marigold/commit/e053b7b903f02c56cf10e6b9aecbedd29399895d)]:
  - @marigold/system@0.6.0
  - @marigold/icons@0.5.0

## 0.5.1

### Patch Changes

- [#1795](https://github.com/marigold-ui/marigold/pull/1795) [`a178eafe`](https://github.com/marigold-ui/marigold/commit/a178eafe8c8380ee23b4587d953ee52b231414ff) Thanks [@ti10le](https://github.com/ti10le)! - refa: use interface instead of type

* [#1798](https://github.com/marigold-ui/marigold/pull/1798) [`9939b743`](https://github.com/marigold-ui/marigold/commit/9939b743df4dfe40bfd5dd61a1a4b88641ef9559) Thanks [@sebald](https://github.com/sebald)! - fix(components): Use own `flattenChildren` helper to fix ESM build

* Updated dependencies [[`a178eafe`](https://github.com/marigold-ui/marigold/commit/a178eafe8c8380ee23b4587d953ee52b231414ff)]:
  - @marigold/system@0.5.1
  - @marigold/icons@0.4.2

## 0.5.0

### Minor Changes

- [#1784](https://github.com/marigold-ui/marigold/pull/1784) [`99af3b37`](https://github.com/marigold-ui/marigold/commit/99af3b37de24599138777ed90de0445571c3095e) Thanks [@ti10le](https://github.com/ti10le)! - refa(comp): use interface instead of type

* [#1727](https://github.com/marigold-ui/marigold/pull/1727) [`026300b1`](https://github.com/marigold-ui/marigold/commit/026300b1b539b57785c0eb0282a3d3fd763194bc) Thanks [@sebald](https://github.com/sebald)! - feat(components): `<Text>` add possibility to change font size via style props

### Patch Changes

- [#1774](https://github.com/marigold-ui/marigold/pull/1774) [`93480b63`](https://github.com/marigold-ui/marigold/commit/93480b6333a4d6231db35dbf12de5726533ebfc8) Thanks [@ti10le](https://github.com/ti10le)! - feat(comp): remove label prop and add children + refa

* [#1775](https://github.com/marigold-ui/marigold/pull/1775) [`6da8eba2`](https://github.com/marigold-ui/marigold/commit/6da8eba28c518c75758180697e5f0f5e5989c1f4) Thanks [@ti10le](https://github.com/ti10le)! - feat(comp): Checkbox remove label prop and add children + refa

* Updated dependencies [[`5936de75`](https://github.com/marigold-ui/marigold/commit/5936de75e5a0134584438117c53c5edfe15c6c5d)]:
  - @marigold/system@0.5.0
  - @marigold/icons@0.4.1

## 0.4.0

### Minor Changes

- [`f9526234`](https://github.com/marigold-ui/marigold/commit/f9526234257a149b12c14191a524691470da3942) Thanks [@sebald](https://github.com/sebald)! - chore: Use `tsup` to build packages

* [`f9526234`](https://github.com/marigold-ui/marigold/commit/f9526234257a149b12c14191a524691470da3942) Thanks [@sebald](https://github.com/sebald)! - Improved size in node_modules

### Patch Changes

- [`f9526234`](https://github.com/marigold-ui/marigold/commit/f9526234257a149b12c14191a524691470da3942) Thanks [@sebald](https://github.com/sebald)! - feat(comp): Rewrite Textarea with react-aria

* [`f9526234`](https://github.com/marigold-ui/marigold/commit/f9526234257a149b12c14191a524691470da3942) Thanks [@sebald](https://github.com/sebald)! - feat(comp): rewrite Field component with react-aria

* Updated dependencies [[`f9526234`](https://github.com/marigold-ui/marigold/commit/f9526234257a149b12c14191a524691470da3942), [`f9526234`](https://github.com/marigold-ui/marigold/commit/f9526234257a149b12c14191a524691470da3942)]:
  - @marigold/icons@0.4.0
  - @marigold/system@0.4.0
  - @marigold/types@0.4.0

## 0.3.2

### Patch Changes

- [#1701](https://github.com/marigold-ui/marigold/pull/1701) [`45b05af2`](https://github.com/marigold-ui/marigold/commit/45b05af2d93eb21d50ed21363d7177d9161865be) Thanks [@ti10le](https://github.com/ti10le)! - feat(comp): rewrite Divider and add react-aria

## 0.3.1

### Patch Changes

- [#1634](https://github.com/marigold-ui/marigold/pull/1634) [`26ff3618`](https://github.com/marigold-ui/marigold/commit/26ff361822fe31d466bfeae988b0193ac5999f3b) Thanks [@ti10le](https://github.com/ti10le)! - feat(comp): Radio component rewrite

* [#1676](https://github.com/marigold-ui/marigold/pull/1676) [`379041bc`](https://github.com/marigold-ui/marigold/commit/379041bc7d4502bca98029a95afe43ce693222cd) Thanks [@ti10le](https://github.com/ti10le)! - remove the last mdx stories

* Updated dependencies [[`379041bc`](https://github.com/marigold-ui/marigold/commit/379041bc7d4502bca98029a95afe43ce693222cd)]:
  - @marigold/icons@0.3.1
  - @marigold/system@0.3.1

## 0.3.0

### Patch Changes

- [#1269](https://github.com/marigold-ui/marigold/pull/1269) [`ebb704dd`](https://github.com/marigold-ui/marigold/commit/ebb704dd5fe1697482220face07bd4390ab34293) Thanks [@ti10le](https://github.com/ti10le)! - feature: section to select component

* [#1189](https://github.com/marigold-ui/marigold/pull/1189) [`be8dc989`](https://github.com/marigold-ui/marigold/commit/be8dc989a418884fe12b0c772db71d10657a661d) Thanks [@sebald](https://github.com/sebald)! - feat(components): `<Stack>` correctly uses whitespace and supports usage as list

- [#1378](https://github.com/marigold-ui/marigold/pull/1378) [`b0c967de`](https://github.com/marigold-ui/marigold/commit/b0c967de1097de50ff4de4c3b14a5bd6e236319b) Thanks [@ti10le](https://github.com/ti10le)! - feature: Textarea - make error boolean and add errorMessage

* [#1510](https://github.com/marigold-ui/marigold/pull/1510) [`a9b8b083`](https://github.com/marigold-ui/marigold/commit/a9b8b08316c0e9bf1308e64c78eb1ecc81f8febf) Thanks [@ti10le](https://github.com/ti10le)! - refa(comp): Stack

- [#1515](https://github.com/marigold-ui/marigold/pull/1515) [`8eda245f`](https://github.com/marigold-ui/marigold/commit/8eda245f01a918fcdaa9f0ac211889ed869aa375) Thanks [@sebald](https://github.com/sebald)! - feat: add normalization for body and html & fix emotion leak

* [#1651](https://github.com/marigold-ui/marigold/pull/1651) [`4452b39c`](https://github.com/marigold-ui/marigold/commit/4452b39c822fa82671530e4c475c0cf1df967c60) Thanks [@ti10le](https://github.com/ti10le)! - feat(comp): Checkbox component rewrite

- [#1316](https://github.com/marigold-ui/marigold/pull/1316) [`edfec8d9`](https://github.com/marigold-ui/marigold/commit/edfec8d9a7a4e4a0e45cc912838789804c0cace1) Thanks [@ti10le](https://github.com/ti10le)! - aria-label for all usages of select component
  use SSR Provider which is exported from package components/Provider in Gatsby wrapper

* [#1440](https://github.com/marigold-ui/marigold/pull/1440) [`c1da52c0`](https://github.com/marigold-ui/marigold/commit/c1da52c0f035b141608fd606e6ba3bc2b5482dc1) Thanks [@ti10le](https://github.com/ti10le)! - feature: use Element in Box + necessary fix changes

- [#1658](https://github.com/marigold-ui/marigold/pull/1658) [`af485505`](https://github.com/marigold-ui/marigold/commit/af4855058358e75a6ae9f8594f1b4d3d4d383f3c) Thanks [@ti10le](https://github.com/ti10le)! - feat(comp): refa + react-aria Hidden component

* [#1228](https://github.com/marigold-ui/marigold/pull/1228) [`ccebc98e`](https://github.com/marigold-ui/marigold/commit/ccebc98e4c27a597557e06ad32521249afd7c401) Thanks [@ti10le](https://github.com/ti10le)! - docs: Use Select component in ThemeSelect

- [#1514](https://github.com/marigold-ui/marigold/pull/1514) [`5107b943`](https://github.com/marigold-ui/marigold/commit/5107b943cb3085eb3137d84e79966acad6173a26) Thanks [@sebald](https://github.com/sebald)! - feat(system): Use emotion's context

* [#1631](https://github.com/marigold-ui/marigold/pull/1631) [`9d0e0b96`](https://github.com/marigold-ui/marigold/commit/9d0e0b961afc21ef7a649e8d4dbf584ece6f0e57) Thanks [@ti10le](https://github.com/ti10le)! - feat(comp): improve Label and add color prop

- [#1488](https://github.com/marigold-ui/marigold/pull/1488) [`5ea6ac42`](https://github.com/marigold-ui/marigold/commit/5ea6ac428b67e6802a640ac65ccaf79b07327d45) Thanks [@ti10le](https://github.com/ti10le)! - fix(comp): Select coverage

* [#1235](https://github.com/marigold-ui/marigold/pull/1235) [`657d508b`](https://github.com/marigold-ui/marigold/commit/657d508b00f13df6269228af396fd5ccebe2d0a4) Thanks [@ti10le](https://github.com/ti10le)! - feature: ActionGroup component

- [#1618](https://github.com/marigold-ui/marigold/pull/1618) [`bd51a81b`](https://github.com/marigold-ui/marigold/commit/bd51a81b4d961f3366c28f34732e13840e78b346) Thanks [@ti10le](https://github.com/ti10le)! - feat(comp): change Input default variant

* [#1660](https://github.com/marigold-ui/marigold/pull/1660) [`6f9a9d61`](https://github.com/marigold-ui/marigold/commit/6f9a9d61473b715cd492ef765815251c14575768) Thanks [@ti10le](https://github.com/ti10le)! - feat(storybook): rewrite stories from mdx to tsx

- [#1313](https://github.com/marigold-ui/marigold/pull/1313) [`2203155c`](https://github.com/marigold-ui/marigold/commit/2203155c406c91289e36f2a82c24bc6474b687bf) Thanks [@ti10le](https://github.com/ti10le)! - Slider component - design update

* [#1447](https://github.com/marigold-ui/marigold/pull/1447) [`29e4dcc5`](https://github.com/marigold-ui/marigold/commit/29e4dcc589f9bc97db56e554804b4cd78c0d2ec8) Thanks [@ti10le](https://github.com/ti10le)! - feature: Card component

- [#1556](https://github.com/marigold-ui/marigold/pull/1556) [`470f6e8d`](https://github.com/marigold-ui/marigold/commit/470f6e8d9a4c71f504a05f67b3b83d0554d7b480) Thanks [@ti10le](https://github.com/ti10le)! - feat(comp): remove span from button and add some styles to the button element, add space prop to button

* [#1521](https://github.com/marigold-ui/marigold/pull/1521) [`00588fef`](https://github.com/marigold-ui/marigold/commit/00588fef28270bdd0483701ffa8ec1f6bdbc3f01) Thanks [@ti10le](https://github.com/ti10le)! - feat(comp/docs): change Inline component default align + use it in DoAndDont

- [#1616](https://github.com/marigold-ui/marigold/pull/1616) [`ac186e8c`](https://github.com/marigold-ui/marigold/commit/ac186e8c6658bcd6a2892bbe4717c0d60c67e0b4) Thanks [@ti10le](https://github.com/ti10le)! - feat(comp): remove hardcoded variants in `<Dialog>`

* [#1639](https://github.com/marigold-ui/marigold/pull/1639) [`71551547`](https://github.com/marigold-ui/marigold/commit/71551547e8da4a65ccb69cd785f1be19256aac3c) Thanks [@ti10le](https://github.com/ti10le)! - feat(comp): remove hard coded label from Select

- [#1451](https://github.com/marigold-ui/marigold/pull/1451) [`6f24c585`](https://github.com/marigold-ui/marigold/commit/6f24c585d0f78fac0bf4037e13c53dfdb6138037) Thanks [@ti10le](https://github.com/ti10le)! - bugfix: change Stack that pt has higher priority than base

* [#1374](https://github.com/marigold-ui/marigold/pull/1374) [`90dd906c`](https://github.com/marigold-ui/marigold/commit/90dd906c0ba660ba695efbd39ff52ecc69f9a98f) Thanks [@ti10le](https://github.com/ti10le)! - feature: Field - make error boolean and add errorMessage

- [#1230](https://github.com/marigold-ui/marigold/pull/1230) [`ebd6e26f`](https://github.com/marigold-ui/marigold/commit/ebd6e26f71f675b98b663bc45c6a2d5badddcd47) Thanks [@viktoria-schwarz](https://github.com/viktoria-schwarz)! - feat: add GlobalStyles via theme

* [#1196](https://github.com/marigold-ui/marigold/pull/1196) [`d3a0698f`](https://github.com/marigold-ui/marigold/commit/d3a0698fc6503c208298537c1385a981af93d1d4) Thanks [@ti10le](https://github.com/ti10le)! - Add error and required prop to `<Select>`

- [#1513](https://github.com/marigold-ui/marigold/pull/1513) [`686c4572`](https://github.com/marigold-ui/marigold/commit/686c4572bc75a3e2016a1ecc49cba9f4307719af) Thanks [@ti10le](https://github.com/ti10le)! - feat(comp): inline Component

* [#1493](https://github.com/marigold-ui/marigold/pull/1493) [`45d022dc`](https://github.com/marigold-ui/marigold/commit/45d022dc2459f6e0053e8ba760dc7a6502cd52f1) Thanks [@ti10le](https://github.com/ti10le)! - feat(comp): remove useStyles from Slider

- [#1498](https://github.com/marigold-ui/marigold/pull/1498) [`9e46b437`](https://github.com/marigold-ui/marigold/commit/9e46b4376497b45445aefed138a14e9a82cff705) Thanks [@ti10le](https://github.com/ti10le)! - feat: add GlobalStyles

* [#1563](https://github.com/marigold-ui/marigold/pull/1563) [`6e485f5a`](https://github.com/marigold-ui/marigold/commit/6e485f5a8800094fe54c075a2b21f8abe726b3cd) Thanks [@sebald](https://github.com/sebald)! - feat: Introduce a `Theme` with all available scales

- [#1482](https://github.com/marigold-ui/marigold/pull/1482) [`bf19214e`](https://github.com/marigold-ui/marigold/commit/bf19214e3c1c75d7ba9fbd31bb7e02fb491f2af7) Thanks [@ti10le](https://github.com/ti10le)! - feat(comp): remove useStyles from Card

* [#1448](https://github.com/marigold-ui/marigold/pull/1448) [`ab879e66`](https://github.com/marigold-ui/marigold/commit/ab879e6645ccaf8f9671a8b0231ed4cdf3081753) Thanks [@ti10le](https://github.com/ti10le)! - feature: replace useStyles in Badge, Menu, Message and ValidationMessage

- [#1232](https://github.com/marigold-ui/marigold/pull/1232) [`4c32db13`](https://github.com/marigold-ui/marigold/commit/4c32db13dfc9d76e05e2c015fa99872a49bf920b) Thanks [@ti10le](https://github.com/ti10le)! - Field component redesign

* [#1579](https://github.com/marigold-ui/marigold/pull/1579) [`e13e3cc1`](https://github.com/marigold-ui/marigold/commit/e13e3cc1fc66b261209973b1fc90eb48117076e9) Thanks [@ti10le](https://github.com/ti10le)! - feat: remove Heading from marigold

- [#1234](https://github.com/marigold-ui/marigold/pull/1234) [`cf2a345d`](https://github.com/marigold-ui/marigold/commit/cf2a345d49aedfcea82f8030ba840bbcbf523ee8) Thanks [@ti10le](https://github.com/ti10le)! - fix Dialog component example + styles

* [#1622](https://github.com/marigold-ui/marigold/pull/1622) [`1829cf17`](https://github.com/marigold-ui/marigold/commit/1829cf17e16c574e5577b3e1709c34dc7ed4faaf) Thanks [@ti10le](https://github.com/ti10le)! - feat(comp): change Card default variant

- [#1619](https://github.com/marigold-ui/marigold/pull/1619) [`57d955ee`](https://github.com/marigold-ui/marigold/commit/57d955ee7c04350a4cdabc582f7d1a1937cb4802) Thanks [@ti10le](https://github.com/ti10le)! - feat(comp): change Textarea default variant

* [#1501](https://github.com/marigold-ui/marigold/pull/1501) [`1c1f8648`](https://github.com/marigold-ui/marigold/commit/1c1f864820a060214406ef711f4ed873746c16c4) Thanks [@ti10le](https://github.com/ti10le)! - feat(storybook): remove use styles stories

- [#1366](https://github.com/marigold-ui/marigold/pull/1366) [`78a8e5c8`](https://github.com/marigold-ui/marigold/commit/78a8e5c879760ba666be4566935dd773996159cf) Thanks [@ti10le](https://github.com/ti10le)! - feature: renew radio component

* [#1483](https://github.com/marigold-ui/marigold/pull/1483) [`f725277b`](https://github.com/marigold-ui/marigold/commit/f725277bf66a6e2d51b69608d1b2ebb55330a46e) Thanks [@ti10le](https://github.com/ti10le)! - feat(comp): remove useStyles from Checkbox + Radio

- [#1365](https://github.com/marigold-ui/marigold/pull/1365) [`6d1e47c1`](https://github.com/marigold-ui/marigold/commit/6d1e47c190c527f3a1ae014f87523c7fcc70c8c8) Thanks [@ti10le](https://github.com/ti10le)! - feature: redesign dialog component

* [#1492](https://github.com/marigold-ui/marigold/pull/1492) [`57a6d470`](https://github.com/marigold-ui/marigold/commit/57a6d47058eb1a5fc46b3ccaa831513b8806e257) Thanks [@ti10le](https://github.com/ti10le)! - feat(comp): remove useStyles from Columns

- [#1264](https://github.com/marigold-ui/marigold/pull/1264) [`c6c8f986`](https://github.com/marigold-ui/marigold/commit/c6c8f9860633570177a978719d5fbe4159415cf0) Thanks [@ti10le](https://github.com/ti10le)! - bugfix/feature: link + menu component

* [#1651](https://github.com/marigold-ui/marigold/pull/1651) [`4452b39c`](https://github.com/marigold-ui/marigold/commit/4452b39c822fa82671530e4c475c0cf1df967c60) Thanks [@ti10le](https://github.com/ti10le)! - feat(comp): refa + react-aria Hidden component

- [#1506](https://github.com/marigold-ui/marigold/pull/1506) [`7b2a0374`](https://github.com/marigold-ui/marigold/commit/7b2a0374b2ca4546a7e616d99313028da3ef412e) Thanks [@ti10le](https://github.com/ti10le)! - infra(packages): add icons package as dependency to component package

* [#1367](https://github.com/marigold-ui/marigold/pull/1367) [`902be38c`](https://github.com/marigold-ui/marigold/commit/902be38ca9efb3018a0f6c0cf981229c7ae2bf7f) Thanks [@ti10le](https://github.com/ti10le)! - feature: renew checkbox component

- [#1499](https://github.com/marigold-ui/marigold/pull/1499) [`ec5baf85`](https://github.com/marigold-ui/marigold/commit/ec5baf85a9a0f82a4fca5bbd1e1680316c186593) Thanks [@sebald](https://github.com/sebald)! - feat: Update and simplify normalization

* [#1375](https://github.com/marigold-ui/marigold/pull/1375) [`dd237e6d`](https://github.com/marigold-ui/marigold/commit/dd237e6d904826e8b3701f4a8470f75c88b0bd78) Thanks [@ti10le](https://github.com/ti10le)! - feature: Select - make error boolean and add errorMessage

- [#1221](https://github.com/marigold-ui/marigold/pull/1221) [`3885f64c`](https://github.com/marigold-ui/marigold/commit/3885f64c353a056ccb9a5368ac4f105b4b9efb62) Thanks [@viktoria-schwarz](https://github.com/viktoria-schwarz)! - feat(storybook): add Welcome stories and additional config

* [#1485](https://github.com/marigold-ui/marigold/pull/1485) [`1bb6f32e`](https://github.com/marigold-ui/marigold/commit/1bb6f32e69b5eac37d67357e46c868a87855bd6f) Thanks [@ti10le](https://github.com/ti10le)! - feat(comp): remove useStyles from Label

- [#1466](https://github.com/marigold-ui/marigold/pull/1466) [`80984f41`](https://github.com/marigold-ui/marigold/commit/80984f41391f42cc17928a8127190ea6fd9abe53) Thanks [@ti10le](https://github.com/ti10le)! - feat(docs): doAndDont + CodePreview component - e.g. button

* [#1131](https://github.com/marigold-ui/marigold/pull/1131) [`0ccc10de`](https://github.com/marigold-ui/marigold/commit/0ccc10dec290ed3e5ce042277a6c6e51c40ae4c3) Thanks [@sebald](https://github.com/sebald)! - feat(types): Clarify and improve polymorphic types by calling it by its actual name ... polymorphic! We also added types when no `ref` should be passed.

- [#1633](https://github.com/marigold-ui/marigold/pull/1633) [`ab786e92`](https://github.com/marigold-ui/marigold/commit/ab786e927ab1069a83aeed7bb3b223d0c0d1bd50) Thanks [@ti10le](https://github.com/ti10le)! - feat(comp): remove hard coded label variant in radio

* [#1617](https://github.com/marigold-ui/marigold/pull/1617) [`e5aed4bf`](https://github.com/marigold-ui/marigold/commit/e5aed4bffc4cb81ab531bb1ed8b5da871c9b8b00) Thanks [@ti10le](https://github.com/ti10le)! - feat(comp): change Slider default variant

- [#1621](https://github.com/marigold-ui/marigold/pull/1621) [`2f7b936f`](https://github.com/marigold-ui/marigold/commit/2f7b936f5b07eade00a51cb138c3c492f1e08c9d) Thanks [@ti10le](https://github.com/ti10le)! - feat(comp): change Badge default variant

* [#1589](https://github.com/marigold-ui/marigold/pull/1589) [`8cbcb91a`](https://github.com/marigold-ui/marigold/commit/8cbcb91a7b63ce8f10ee79ed76121e5022cbe07b) Thanks [@sebald](https://github.com/sebald)! - feat: normalize `<SVG>` and move to system package

  BREAKING: `<SVG>` moved from `@marigold/icons` to `@marigold/system`

- [#1641](https://github.com/marigold-ui/marigold/pull/1641) [`c49e5049`](https://github.com/marigold-ui/marigold/commit/c49e5049b1cb9621957ad14fa1e8b7bc8df9505d) Thanks [@sebald](https://github.com/sebald)! - chore(config): Update storyboook configuration and used CSF again

* [#1636](https://github.com/marigold-ui/marigold/pull/1636) [`4aeac33f`](https://github.com/marigold-ui/marigold/commit/4aeac33f619e6f9caee36a71223b312cfe1b9401) Thanks [@ti10le](https://github.com/ti10le)! - feat(comp): Field fix default variant + remove hardcoded variants

- [#1550](https://github.com/marigold-ui/marigold/pull/1550) [`846eb640`](https://github.com/marigold-ui/marigold/commit/846eb640ad035c7f3410b4a8a451f8de56e62339) Thanks [@sebald](https://github.com/sebald)! - feat: Merge `<Box>` and `<Element>`

* [#1509](https://github.com/marigold-ui/marigold/pull/1509) [`12b74338`](https://github.com/marigold-ui/marigold/commit/12b7433843c477ab722e464fde3aa1e1f058ee46) Thanks [@ti10le](https://github.com/ti10le)! - feat(comp): improve Column + Columns component

- [#1449](https://github.com/marigold-ui/marigold/pull/1449) [`a89bd85c`](https://github.com/marigold-ui/marigold/commit/a89bd85c349ef9d8098ccaeb0261bf09cefd22e1) Thanks [@ti10le](https://github.com/ti10le)! - Replace useStyles in ListBox, Textarea and Field.test

* [#1182](https://github.com/marigold-ui/marigold/pull/1182) [`f3f61456`](https://github.com/marigold-ui/marigold/commit/f3f61456afa65ddeec8c9f1346c439bd91f3aa12) Thanks [@ti10le](https://github.com/ti10le)! - improve Button component with react-aria

- [#1132](https://github.com/marigold-ui/marigold/pull/1132) [`b6614f1f`](https://github.com/marigold-ui/marigold/commit/b6614f1f54165bc295709fa2e7f1c50892163fc3) Thanks [@sebald](https://github.com/sebald)! - feat(compoents): Make `<Text>` and `<Link>` polymorphic

  **`<Text>`**
  - the `as` prop supports arbitrary inputs
  - supporst ref
  - supports style props (text-align, color, cursor, user-select)

  **`<Link>`**
  - the `as` prop supports arbitrary inputs
  - does not support `ref`!
  - improved accessibility (react-aria)

* [#1572](https://github.com/marigold-ui/marigold/pull/1572) [`4add22cc`](https://github.com/marigold-ui/marigold/commit/4add22ccf06313b79802919205643a859665c7f3) Thanks [@sebald](https://github.com/sebald)! - feat(components): Harden types in theme

- [#1474](https://github.com/marigold-ui/marigold/pull/1474) [`abdde032`](https://github.com/marigold-ui/marigold/commit/abdde0326428a1fa5db340197e71ca0190e7780e) Thanks [@sebald](https://github.com/sebald)! - refa: remove useStyles from `<Alert>`

* [#1484](https://github.com/marigold-ui/marigold/pull/1484) [`24367e63`](https://github.com/marigold-ui/marigold/commit/24367e63477a2345b856302115bb59d931da1ba4) Thanks [@ti10le](https://github.com/ti10le)! - feat(comp): remove useStyles from Select

- [#1632](https://github.com/marigold-ui/marigold/pull/1632) [`c96d54a2`](https://github.com/marigold-ui/marigold/commit/c96d54a21901a72aeb6af71837c9642ace394c78) Thanks [@ti10le](https://github.com/ti10le)! - feat(comp): remove hard coded label variant in checkbox

* [#1229](https://github.com/marigold-ui/marigold/pull/1229) [`bd00c6da`](https://github.com/marigold-ui/marigold/commit/bd00c6da6515a320c37ee48946f2ac9a505e6d36) Thanks [@ti10le](https://github.com/ti10le)! - Label component redesign

- [#1522](https://github.com/marigold-ui/marigold/pull/1522) [`6a82a490`](https://github.com/marigold-ui/marigold/commit/6a82a490865c709a354141f68d65b9af38184f24) Thanks [@ti10le](https://github.com/ti10le)! - feat(comp): use Inline in ActionGroup

- Updated dependencies [[`c030aa85`](https://github.com/marigold-ui/marigold/commit/c030aa85156356c294bafe9831024f6b6f2ce4db), [`8eda245f`](https://github.com/marigold-ui/marigold/commit/8eda245f01a918fcdaa9f0ac211889ed869aa375), [`5a04de11`](https://github.com/marigold-ui/marigold/commit/5a04de110637d004f5824679697ee4d6a90eaf34), [`c1da52c0`](https://github.com/marigold-ui/marigold/commit/c1da52c0f035b141608fd606e6ba3bc2b5482dc1), [`1448ddca`](https://github.com/marigold-ui/marigold/commit/1448ddcaa0f647f48b018fa74a8686af30eccc53), [`5107b943`](https://github.com/marigold-ui/marigold/commit/5107b943cb3085eb3137d84e79966acad6173a26), [`cd3a0d3e`](https://github.com/marigold-ui/marigold/commit/cd3a0d3edb3f2ddc1f561e8007e1c20000f7855a), [`ebd6e26f`](https://github.com/marigold-ui/marigold/commit/ebd6e26f71f675b98b663bc45c6a2d5badddcd47), [`6e485f5a`](https://github.com/marigold-ui/marigold/commit/6e485f5a8800094fe54c075a2b21f8abe726b3cd), [`80a2abe5`](https://github.com/marigold-ui/marigold/commit/80a2abe5804ba2c5a48cc6b05211245c37baf266), [`e13e3cc1`](https://github.com/marigold-ui/marigold/commit/e13e3cc1fc66b261209973b1fc90eb48117076e9), [`1829cf17`](https://github.com/marigold-ui/marigold/commit/1829cf17e16c574e5577b3e1709c34dc7ed4faaf), [`1c1f8648`](https://github.com/marigold-ui/marigold/commit/1c1f864820a060214406ef711f4ed873746c16c4), [`51af6693`](https://github.com/marigold-ui/marigold/commit/51af669330fd52e4e31fe5ad71d2b202ab8d2231), [`a00b7eb9`](https://github.com/marigold-ui/marigold/commit/a00b7eb971131634414d3912d059fb505bb7a370), [`7b2a0374`](https://github.com/marigold-ui/marigold/commit/7b2a0374b2ca4546a7e616d99313028da3ef412e), [`ec5baf85`](https://github.com/marigold-ui/marigold/commit/ec5baf85a9a0f82a4fca5bbd1e1680316c186593), [`0bb8f19e`](https://github.com/marigold-ui/marigold/commit/0bb8f19ebdec0e2f9dc3f6164f4373cac5c10880), [`c4ae5c5c`](https://github.com/marigold-ui/marigold/commit/c4ae5c5ca442f93034ff8f4c70adc295547951d4), [`a1ef2108`](https://github.com/marigold-ui/marigold/commit/a1ef2108dd6c8e6838b517dd58c82d38e71dae2b), [`2f7b936f`](https://github.com/marigold-ui/marigold/commit/2f7b936f5b07eade00a51cb138c3c492f1e08c9d), [`8cbcb91a`](https://github.com/marigold-ui/marigold/commit/8cbcb91a7b63ce8f10ee79ed76121e5022cbe07b), [`846eb640`](https://github.com/marigold-ui/marigold/commit/846eb640ad035c7f3410b4a8a451f8de56e62339), [`5d63cd9c`](https://github.com/marigold-ui/marigold/commit/5d63cd9c14578787083c82c85d93bbd2ff0efac6), [`46aede50`](https://github.com/marigold-ui/marigold/commit/46aede50c43e2dce0cacdc8f4c7da55fa18962b9)]:
  - @marigold/system@0.3.0
  - @marigold/icons@0.3.0
