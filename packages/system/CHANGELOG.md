# @marigold/system

## 19.0.0-beta.2

### Minor Changes

- 83d3e3a: feat(DST-2057): add `DataList` for label and value pairs

  `DataList` shows facts about one record, such as a plan, a date or an amount, as real `<dl>`, `<dt>` and `<dd>` elements, so screen readers announce each label with its value. Write each pair as a `DataList.Item` holding a `DataList.Label` and one or more `DataList.Value`s. By default the label sits beside the value and values are pushed to the end of the row. `orientation="vertical"` puts the label above the value and lays the items out in columns, and `alignValue="left"` starts values right after the label column. The label column sizes itself to the widest label, up to a maximum, and longer labels wrap. Wrap several lists in `DataList.Group` to line up their label columns, and end a breakdown with `variant="total"` on its last item to set the total apart. `size="large"` turns values into key figures, for example a row of KPIs in a vertical list with a line between the columns. The component has no surface of its own, so put it in a `Panel` or another container. It needs this version of `@marigold/theme-rui`, so update both packages together.

  `Text` gets two new variants, `positive` and `negative`, for a change that is good or bad, such as "+9.4%" next to a key figure. They color an icon inside, such as an arrow for the direction, with the existing success and destructive accent colors, and leave the text itself readable. Render them with `as="span"`, because they are made to sit inside a line of text. Add "improvement" or "decline" for screen readers with `VisuallyHidden`, because color alone doesn't say which it is.

### Patch Changes

- 83d3e3a: feat(DST-766): add a `<Skeleton>` placeholder for content that is still loading

  `<Skeleton>` draws a pulsing shape where content will appear, so a page keeps its layout during the first load. Pick what it stands in for with `variant`: `text` (the default), `label`, `description`, `title`, `field`, `button`, `badge` or `tag`. Each variant takes that component's size from the theme, and `size="small"` or `size="large"` matches the button sizes. `width` (a spacing-scale value, a fraction or `"full"`) and `height` override the size, and `variant="rounded"` draws round images. Arrange several to mirror the content they stand in for, for example a card or a form. A table draws its own skeleton rows, so use `skeletonRowCount` on `<Table.Body>` instead.

  A skeleton is always hidden from screen readers. Announce the load once for the whole region instead: `loading` on a `<Table>` does this already, elsewhere add one status message. All skeletons on a page pulse in step, also ones that appear later, and the pulse stops when reduced motion is requested.

  If your app has its own skeleton component, you can replace it with this one. The docs page covers when to use a skeleton instead of a `<Loader>`, and the Loading States pattern now includes skeletons.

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

## 19.0.0-beta.0

### Major Changes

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

- 3250bc7: refactor(DST-1869): remove the deprecated `fontWeight` and `textSize` exports from `@marigold/system`

  `@marigold/system` no longer exports the `fontWeight` and `textSize` class maps. They were deprecated in v18, when the style-prop maps moved into `@marigold/components`, and components no longer read them. The `FontWeightProp` and `FontSizeProp` types and the `weight` and `fontSize` props on `<Text>` are unchanged.

  ### Migration

  An app that still imports either map fails to build after the upgrade. Replace each use with one of these:

  - The `weight` or `fontSize` prop on `<Text>`, when the class styles text that `<Text>` can render.
  - The Tailwind class directly, for example `font-bold` for `fontWeight.bold` and `text-2xl` for `textSize['2xl']`.

  ```tsx
  // before
  import { cn, fontWeight, textSize } from '@marigold/system';

  <h1 className={cn(fontWeight.bold, textSize['2xl'])}>Title</h1>;

  // after, with the props on <Text>
  <Text weight="bold" fontSize="2xl">
    Title
  </Text>;

  // after, with the Tailwind classes
  <h1 className={cn('font-bold', 'text-2xl')}>Title</h1>;
  ```

  `marigold migrate v19` keeps your app building. It replaces the import with a copy of the map under the same name in each file that imports it, so the code keeps working unchanged. Replace the copy with the `<Text>` props or the Tailwind classes when you get to it. A re-export such as `export { fontWeight } from '@marigold/system'` or `export * from '@marigold/system'` and namespace access such as `system.fontWeight` get a warning and need a manual change.

- 0d96d86: feat(DSTSUP-299): NumberField can show its maximum next to the value

  Set `showMaxValue` on a `NumberField` with a `maxValue` to show the value and the maximum together, for example "1 / 2". Screen readers hear "of 2" as part of the field's description when focus enters the field. The maximum uses the field's `formatOptions`. Nothing is shown without a finite `maxValue` or without the prop. `NumberField` has a new required `maxValue` theme slot, and `marigold migrate v19` adds it to consumer themes.

### Minor Changes

- db282aa: feat(DST-1949): add CommandPalette

  `CommandPalette` is a searchable list of pages and actions that opens with ⌘K (Ctrl+K on Windows and Linux). It opens as a centred dialog on larger screens and as a tray on small ones. The first row is always active, so Enter runs the top match.

  `CommandPalette.Trigger` holds the open state and the shortcut, like `Dialog.Trigger`, and opens the palette from `CommandPalette.Button` or any other button inside it. The palette takes `CommandPalette.Group` and `CommandPalette.Item` as children, and props for the placeholder, the empty state and loading. Each `CommandPalette.Item` needs an `id`, which `onAction` receives. Results are filtered as the user types. Pass `filter={false}` to the palette to load all results yourself, or to a group whose rows come from a server search while the other groups keep the built-in match, and set `loading` while they load. `onSearchChange` hands the term to a server search once people pause typing. A group with a `prefix`, such as `e:` for events, narrows the search to that group when people type it, and the term arrives without the prefix. Enter pressed while server results are still on their way runs the first of the new rows. Screen readers hear when a search finds nothing and when loading takes longer than a second. With `more`, for example "More events…", the group ends with a row that narrows the search to it.

  `Menu.Item` now derives its `textValue` from plain-text children. Typeahead in a `Menu` therefore works without setting `textValue` by hand.

  The `Sidebar` shortcut now follows the same rules as the palette's. It listens for ⌘B on Apple devices and Ctrl+B elsewhere, no longer both, so Ctrl+B on a Mac moves the cursor in text fields again. It also leaves the key to a field that handles it first, for example a rich-text editor that binds it to bold.

  The theme adds a `--text-2xs` token (10px), a step below `text-xs`, used by the palette's key caps.

  The CLI knows the new component and its theme slots.

### Patch Changes

- Updated dependencies [2954f0c]
  - @marigold/types@1.4.1-beta.0

## 18.8.0

### Patch Changes

- e834846: fix(DST-2055): keep formatted numbers and dates on one line

  `NumericFormat` and `DateFormat` no longer break their value across lines, so numbers like `1.250.000` stay whole in narrow table columns. This also applies to values with spaces in them, which used to wrap at those spaces: long dates such as `dateStyle="full"`, ranges from an array `value`, and `currencyDisplay="name"`. A value wider than its column now runs past the cell edge, so give such columns enough width.

## 18.7.0

No changes in this release.

## 18.6.0

### Patch Changes

- Updated dependencies [2954f0c]
  - @marigold/types@1.4.1

## 18.5.0

### Patch Changes

- 04f4206: docs(DST-1981): give the published packages a real README

  The README of each package was a single line. It now says what the package is, how to install and set it up, and where the documentation lives: the docs site, the Markdown version of every page, and the `marigold` CLI. The `@marigold/components` README also lists the conventions that differ from other React libraries, such as `disabled` instead of `isDisabled`, `onPress` instead of `onClick`, and no `className`. This is the first file an AI coding agent reads in `node_modules`, so it no longer has to guess.

- 923cef8: fix(DST-1612): keep a Table inside its container when the columns no longer fit

  A `Table` whose column minimums add up to more than the space available painted outside its container instead of staying in it. At 320px, the minimum supported viewport width, that was every table with more than a couple of columns, and the rows ran across the edge of the surrounding `Panel`.

  **Current:** the columns never shrink below the sum of their minimum widths, and the table simply overflowed whatever box it was in. The content past the container's edge was only reachable by scrolling the page sideways, if the page scrolled at all.

  **New:** when less width than that is available, the table scrolls sideways inside its own container, so nothing paints over the container's edge and every column stays reachable. While it scrolls, whichever edge still has columns behind it fades out, and the fade clears at each end of the travel, so it also says which directions are left. A container that can give the columns their minimums is left alone, and nothing changes in the component API.

  While a table scrolls sideways, a sticky header or footer and the `actionBar` pin to that scroll area rather than to the page, because it is the nearest scrollport. A table wrapped in a `<Scrollable>` is left alone, since that scroll area already contains the table and has a height of its own to pin them to. Tables that fit keep following the page as before.

  The guard that leaves a table alone looks for a `Scrollable` rather than reading the scroll parent's `overflow-x`. CSS computes `overflow-x` to `auto` whenever `overflow-y` is not `visible`, so every vertically scrolling ancestor would otherwise report itself as a sideways scroll area: inside a `Dialog`, a `Drawer` or an app shell whose main region scrolls, the table would keep overflowing its panel.

  One new optional theme part carries the fade, `Table.container`, backed by the existing `ui-scroll-mask-x` utility in `theme-rui`. Set `--sc-mask-width` to change how far the fade reaches. A theme that defines the part as nothing still scrolls, it just shows a plain scrollbar. The same applies without support for CSS scroll-driven animations: there is no fade, only the scrollbar.

  `ui-scroll-mask-x` no longer hides the native scrollbar, because a scroll affordance should not take away the one the browser gives you. Hiding it is now a separate `ui-scrollbar-none` utility, which `Tabs` and `SegmentedControl` opt into so they look as they did. A horizontal scrollbar under a row of tabs is unconventional chrome a fade can replace, but under a table it is what a pointer user reaches for, so `Table.container` pairs the fade with `ui-scrollbar` and keeps it. If you used `ui-scroll-mask-x` in your own code and want no scrollbar, add `ui-scrollbar-none`.

  `ui-scrollbar` now sets `scrollbar-color` only in browsers without `::-webkit-scrollbar`, which today means Firefox. Safari ignores the `::-webkit-scrollbar` styling as soon as `scrollbar-color` is set and falls back to the macOS overlay scrollbar, which stays hidden until you scroll, so the Table's scrollbar never showed there. Chrome and Safari now both draw the styled 12px scrollbar, which also changes how it looks in `Dialog`, `Drawer`, `Sidebar` and `ContextualHelp`.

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

## 18.3.1

### Patch Changes

- 5288355: chore(DST-1309): move the style-prop class maps into `@marigold/components`

  The class names behind props such as `weight`, `align`, `verticalAlign`, `ratio` and `cursor` used to be defined only in `@marigold/system`. Tailwind generated CSS for them only when it scanned that package, so styling quietly depended on `@marigold/system` being installed directly. The 12 maps (`alignment`, `textAlign`, `verticalAlign`, `placeItems`, `aspect`, `fontWeight`, `textSize`, `textStyle`, `textWrap`, `whiteSpace`, `lineHeight`, `cursorStyle`) now live in `@marigold/components`, next to the components that use them.

  Component props and the classes they render are unchanged. The `*Prop` types stay exported from `@marigold/system`. `fontWeight` and `textSize` stay exported too, because apps import them directly, but they are deprecated and will be removed in the next major. The other 10 maps are no longer exported. They were marked internal, so no consumer code should depend on them.

- 164a8cd: fix(DST-1813): stop the Table's ActionBar from leaving an empty strip below it

  While rows were selected, the Table made room for its ActionBar twice: the bar's own slot below the last row and, on top of that, a bottom padding of the same height. The panel around the table grew by about 128px, and half of that was empty space below the bar. The padding is gone. The Table now keeps room for the bar and an 8px gap only, and that room slides open and closed, so the content after the table moves smoothly instead of jumping.

  The bar still never covers the rows or whatever follows the table, such as a pagination, and it still pins to the bottom of the screen or of a `Scrollable` while the table scrolls past. Keyboard focus now also keeps the focused row clear of the pinned bar on a scrolling page, where the previous `scroll-padding-bottom` on the table had no effect.

  The ActionBar and ListView docs describe the new behaviour, and the ListView bulk actions example drops its own bottom padding.

  The slide is themeable through the new `actionBarSpacer` slot on `Table`. `theme-rui` sets a 200ms height transition, and themes without the slot fall back to the room snapping into place.

## 18.3.0

No changes in this release.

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

- 0c56a11: feat(DST-1391): add `Stepper`, a progress indicator for multi-step tasks.

  `<Stepper>` shows where a user stands in a checkout, an onboarding flow, or a multi-page form, replacing the one-off "Step 1 of 4" widgets that several product flows had each built for themselves. It renders a `<nav>` landmark around an ordered list, announces each step's label, position, and state, and never relies on colour alone to convey which step is which.

  State is entirely consumer-owned. `completedKeys` is a set rather than a high-water mark, so non-contiguous completion coming from a server is expressible, and the component never infers that a step is finished: only your code knows whether validation passed. `selectableKeys` replaces the built-in "completed, errored, or current" rule when a backend decides what is reachable, and `disabledKeys` always wins over both. Errored steps stay clickable by default, so a user who is told a step failed has a way back to it, unless `selectableKeys` leaves them out.

  Steps with an `href` render as real links and route through `RouterProvider`. Steps without one render as buttons. Steps that are not reachable render as plain text rather than as disabled controls, since an unreachable step is not a disabled widget. `hideLabels` drops labels visually for flows with too many steps to label, keeping them for screen readers and adding a visible "Step 3 of 5" counter so sighted users still know how far along they are.

### Patch Changes

- 165377c: fix(DST-1789): adapt the `cva` configuration to the 1.0.0-beta.12 API

  `cva@1.0.0-beta.12` moved `defineConfig` off the package root onto a `cva/config`
  subpath, replaced its `hooks.onComplete` option with a direct `cx` concatenator,
  and stopped returning the `compose` helper. `@marigold/system` still built its
  `cva` and `cn` exports from the old shape, so the bump broke every build and test
  job at once: esbuild and Vite both reported that `cva` provides no export named
  `defineConfig`, and TypeScript added an implicit `any` on `className`, which had
  taken its type from the option that disappeared.

  The new `cx` option owns the class name grammar rather than just post-processing
  the result, so handing `twMerge` to it directly would have narrowed what `cn`
  accepts to tailwind-merge's `ClassNameValue`. That rejects the object form and
  render props, both of which components pass today. `cx` is therefore cva's own
  clsx-flavored one with `twMerge` run over its output, which is what
  `hooks.onComplete` did before.

  Nothing to change in consuming code. `cva` and `cn` keep the same signatures and
  the same tailwind-merge behavior. The removed `compose` was never re-exported
  from the package barrel.

- 23a7323: fix(DST-1816): pin `cva` to 1.0.0-beta.12

  `@marigold/system@18.1.0` declared `cva` as `^1.0.0-beta.1`. Because `cva` is still in beta, that range picks up breaking releases: a fresh install now resolves `1.0.0-beta.12`, which no longer exports `defineConfig` from the package root, and the build fails. The dependency is now pinned to the exact version the package is written against, so a future `cva` beta can't break an install again.

## 18.1.0

### Patch Changes

- 17f9158: fix(DST-1675): treat `collapsed` as axis-less when resolving inset padding

  `resolveInsetAxes` appended an axis suffix to every non-numeric inset token, including `collapsed` — the one token where an axis split is meaningless, since it means "no spacing" on both axes. So `<Panel p="collapsed">` resolved to `var(--spacing-collapsed-x)` rather than `var(--spacing-collapsed)`.

  That variable went undeclared until it was added to `@marigold/theme-rui`, so the declaration was invalid at computed-value time and `padding` fell back to its initial value of `0` — the right answer for the wrong reason. The cost was that every theme implementing this API had to ship three variables that all mean `0` (`--spacing-collapsed`, `-x`, `-y`) to make one documented prop value work, with nothing to tell it so.

  `collapsed` is now recognised as axis-less and passed through unsuffixed, so a theme declares `--spacing-collapsed` only. The same guard is applied to the deliberately-divergent copy of the axis logic in `SelectList`, which had the identical bug on its `p` prop. A new `isAxislessToken` predicate is exported from `@marigold/system` so the concept has one home instead of being inlined at both call sites.

  `isScale` is unchanged: `collapsed` stays non-numeric there, because `createWidthVar`, `createHeightVar` and `createSpacingVar` depend on that classification.

  **Theme:** `--spacing-collapsed-x` and `--spacing-collapsed-y` are removed from `@marigold/theme-rui`. They shipped in `theme-rui` 6.0.0 stable but existed only to satisfy the suffix that is no longer generated — nothing else referenced them, and the documented token has always been `collapsed`.

## 18.0.0

### Major Changes

- b7122c0: feat(DST-1237): theme-owned breakpoints with CSS fallback

  Breakpoint resolution is now theme-driven: `useSmallScreen` and `useResponsiveValue` read `theme.screens` from the ThemeProvider context instead of relying on hardcoded values in `defaultTheme`. If no theme provides screens, the hooks fall back to reading Tailwind v4's `--breakpoint-*` CSS custom properties.

  - Added `screens` to `@marigold/theme-rui` (matches Tailwind v4 defaults)
  - Removed `screens` from `defaultTheme` in `@marigold/system`
  - Added `resolveScreens` utility for theme-first, CSS-fallback resolution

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

- b7122c0: refactor(DST-1548): rename `Card.Body` to `Card.Content`

  Aligns the Card body sub-component with `Panel.Content` and `Page.Content` so all three container primitives expose the main body region under one name.

  **Breaking change:** `Card.Body` (`CardBody`) is removed. Rename usages to `Card.Content`:

  ```diff
  - <Card.Body>...</Card.Body>
  + <Card.Content>...</Card.Content>
  ```

  The `bleed` prop and padding behavior are unchanged. The internal `data-card-body` attribute has been removed to match `Panel.Content`.

  The `Card` theme slot key is renamed from `body` to `content` in the `@marigold/system` `Theme` type and in `@marigold/theme-rui`. Theme authors overriding this slot must rename their key accordingly.

- b7122c0: feat(DST-990): enrich `<Menu>` with selection visuals, keyboard shortcuts, and dividers

  `<Menu>` gains richer building blocks for advanced menus:

  - **Selected-item visuals.** In `selectionMode="single"` or `"multiple"`, items show a leading checkmark and a highlighted row, aligned like `<ListBox>`. Command menus (no `selectionMode`) render exactly as before.
  - **Keyboard-shortcut hints** via a new shared `<Keyboard>` primitive (a sibling to `<TextValue>` and `<Description>`). It renders a `<kbd>` key-cap on its own and adapts to its container, so inside a `Menu.Item` it becomes a muted, right-aligned hint wired to react-aria's `aria-describedby`.
  - **Dividers.** Drop the shared `<Divider>` between `<Menu.Item>`s to separate groups with a `role="separator"` line.

  **Breaking (`@marigold/system`):** the `Menu` record in the `Theme` type now requires a `keyboard` key. Custom themes implementing `Menu` must add it to keep compiling. All `@marigold/components` additions are backward compatible.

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

- b7122c0: feat(DST-1373): adopt the slot-configuration pattern in `Card`

  `Card.Header` is now a slot provider: drop a `<Title>` and an optional `<Description>` directly inside it and the header wires up the heading level, id, accessible name, and theme classes automatically. A bare `<Title>` placed directly inside `<Card>` (no `Card.Header` wrapper) is also picked up by the root, so title-only cards can skip the header and still get the right padding and `aria-labelledby` wiring. `<Card>` itself now renders an `<article>` landmark and is automatically labelled by its `<Title>` via `aria-labelledby`, or by an explicit `aria-label`. A new `headingLevel` prop (default `3`) controls the underlying heading tag for the document outline.

  The theme `Card` slot map gains `title` and `description` entries — the typography previously carried on the `header` slot has moved to `title`. Variant text color now flows through a new `--card-accent` CSS custom property, so `master` and `admin` cards pick up the matching accent automatically. Raw `<Stack>` / `<Headline>` composition inside `Card.Header` still renders but does not pick up the slot wiring; prefer `<Title>` / `<Description>` going forward.

- b7122c0: feat(DST-1369): adopt the slot-configuration pattern in `Dialog`, `Drawer`, and `Tray`

  The three overlay components now follow the same slot-configuration pattern as `Panel` and `Card`. Each publishes the slot contexts at its root, so the title, description, and action primitives pick up the overlay's theme classes wherever they are dropped:

  - `Dialog.Title` / `Drawer.Title` / `Tray.Title` are thin wrappers over `<Title slot="title">`.
  - New `Dialog.Description` / `Drawer.Description` / `Tray.Description` wrap `<Description slot="description">`.
  - New `Dialog.Header` / `Drawer.Header` / `Tray.Header` are **optional** layout wrappers that group a title and description. A bare `<Title slot="title">` (or `<*.Title>`) without a header is a first-class, accessible authoring form — `aria-labelledby` resolves to it automatically.

  The compound-component API is unchanged. The `<header>` element that previously wrapped the title is gone; the title now carries the header chrome directly, with no change to the rendered visuals.

- b7122c0: refactor(DST-1374): use `<TextValue>` and `<Description>` for selection-container items

  Consumer-facing JSX in component stories and documentation demos for `<Select>`, `<SelectList>`, `<ListBox>`, `<Menu>`, `<ComboBox>`, and `<Autocomplete>` now composes item content with the `<TextValue>` and `<Description>` primitives instead of hand-written `<Text slot="label">` / `<Text slot="description">`. The primitives are drop-in replacements that render the same RAC `<Text>` with the same default slot values, so rendering, `aria-describedby` wiring, and accessibility are identical.

  `<Menu.Item>` gains first-class `label` and `description` theme slots, mirroring `<SelectList.Option>`. `MenuItem` merges the Marigold theme classNames into RAC's `TextContext` so nested `<TextValue>` / `<Description>` pick up Menu styling without losing RAC's slot wiring. Menu items adopt a two-column grid layout (icon column + content column) so descriptions render below labels; existing plain-text and icon+text menu items are unaffected.

  The `Menu` theme type in `@marigold/system` is extended with required `label` and `description` slot keys. Consumers maintaining a custom theme that overrides `Menu` will need to add these two slots to satisfy the type. `@marigold/theme-rui` is updated accordingly in this release.

  No public API change on `Select.Option`, `SelectList.Option`, `ListBox.Item`, `Menu.Item`, `ComboBox.Option`, or `Autocomplete.Option`.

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

- b7122c0: Extract `resolveInsetAxes` helper to centralise inset-padding axis resolution.

  The `p` → `px`/`py` resolution logic (branching on whether the value is a numeric scale or a named token) was copy-pasted across `Page`, `Panel`, and `Card`. This duplication caused the `<Card p={number}>` silent bug (resolving to a non-existent `var(--spacing-4-x)`), the same class of bug that had already been fixed independently in `Panel` (DST-1501) and `Page` (DST-1360).

  - Adds `resolveInsetAxes({ p, px, py, defaultInset })` to `@marigold/system` alongside `createSpacingVar`.
  - Adopts the helper in `Card`, `Panel`, and `Page`, fixing the live `<Card p={number}>` bug as part of the refactor.
  - Fixes the same numeric-`p` bug in `SelectList` (inline, since its conditional-axis pattern differs).

- b7122c0: Add relative date presets to `Calendar`, `RangeCalendar`, `DatePicker`, and `DateRangePicker` via a new `presets` prop. On desktop the presets render as a quick-selection list beside the calendar. On small screens the grid renders first with a "Quick selection" row: inline calendars open the preset list in a bottom sheet, while the pickers switch their existing sheet to the list in place. Ships built-in localized presets (`today`, `yesterday`, `tomorrow`, `this-week`, `next-7-days`, `next-30-days`, `last-7-days`, `last-30-days`, `this-month`, `this-quarter`), supports custom presets with value resolvers, and exports `useDatePresets`/`useDateRangePresets` for userland compositions.
- b7122c0: fix(DST-1630): match the Panel collapsible header caret to the Accordion chevron. It rendered at the default 24px in the foreground color, while Accordion uses a 16px `text-secondary` caret, so the two collapsible patterns looked inconsistent. The Panel caret now renders at 16px and its color is driven by a new themeable `collapsibleIcon` slot (defaulting to `text-secondary` in the RUI theme).
- b7122c0: feat([DST-901]): styleProps for `width`, `maxWidth`, `height`, `space`, `spaceX`, `spaceY`, `pr`, `pl`, `pt`, `pb` now accept both numeric scale values (`4`) and their string equivalents (`"4"`). The public types are now declarative (`Scale | Fraction | WidthKeyword`, etc.) instead of being derived from the internal class-name maps.

  Components that previously resolved `width`, `maxWidth`, and `height` via class-name lookup (Form, Calendar, legacy Table column header / select-all cell, Slider, Scrollable, Switch, Grid) now resolve them through CSS custom properties (`createWidthVar` / `createHeightVar`) targeting `--width`, `--max-width`, `--height`. Those variables — along with `--container-width` and `--field-width` already used by `FieldBase` — are registered as non-inheriting (`@property … inherits: false`) in the RUI theme so they cannot leak into descendants.

  `createWidthVar` gained support for the previously missing keywords (`svh`, `lvh`, `dvh`, `px`, `container`), and a new `createHeightVar` helper was added. Both share a common factory and a base keyword set, so they remain trivially in sync.

  The runtime class-name maps `width`, `maxWidth`, `height`, `gapSpace`, `paddingSpace`, `paddingSpaceX`, `paddingSpaceY`, `paddingRight`, `paddingLeft`, `paddingTop`, `paddingBottom` are no longer exported from `@marigold/system`. These were internal utilities consumed only by `@marigold/components`. Use the prop types (`WidthProp`, `HeightProp`, …) and the CSS-var helpers (`createWidthVar`, `createHeightVar`, `createSpacingVar`) instead. The corresponding TypeScript prop types are unchanged.

- b7122c0: feat(DST-1641): add `ErrorState`, the error sibling of `EmptyState`: same anatomy (`title`, `description`, `action`, `headingLevel`), plus typed DOM passthrough (`role`, `tabIndex`, `ref`) for error-boundary fallbacks.
- b7122c0: chore(DST-1364): migrate `ListBox` item label/description styling off descendant selectors

  `ListBox` now exposes `label` and `description` as first-class theme entries, and `ListBox.Item` injects their classNames into react-aria's `TextContext` (merging rather than replacing, so RAC's `aria-describedby` wiring is preserved) instead of styling `[slot=description]` via a descendant selector on `item`. This also benefits `Select.Option`, `ComboBox.Option`, and `Autocomplete.Option`, which re-export `ListBox.Item`.

  The `Theme` type in `@marigold/system` now requires `label` and `description` keys on the `ListBox` record, so custom themes implementing `ListBox` must add these entries. No public API change in `@marigold/components`; visually identical except `description` now explicitly sets `font-normal` (parity with `SelectList`).

- b7122c0: feat(DST-1257): add universal `none` spacing token

  - Introduce `NoSpacingToken = 'none'` shared across all spacing token families
  - Add `'none'` to `SpacingTokens`, `PaddingSpacingTokens`, and `InsetSpacingTokens`
  - Add `--spacing-none: --spacing(0)` CSS custom property to the theme

  `'none'` now works wherever a spacing token is accepted: `Stack`/`Inline` gap (`space="none"`), `Inset` axis padding (`spaceX="none"` / `spaceY="none"`), and `Inset` recipes (`space="none"`) — useful for wrappers that should render without adding any spacing (e.g. an edge-to-edge `Table` inside a containing component).

- b7122c0: feat(DST-1326): introduce `Panel.CollapsibleHeader`, `Panel.CollapsibleTitle`, and `Panel.CollapsibleDescription`. The collapsible mirrors `Panel.Header` — a header wrapper with a title plus an optional description — and the whole visual surface is a single click target: title and description render as spans inside the trigger `<button>`, with the accessible name wired via `aria-labelledby` and the description via `aria-describedby`. The chevron icon uses a reusable `MorphCaret` that animates via SVG path morphing (honours `prefers-reduced-motion`).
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

- b7122c0: feat(DST-1370): migrate `ContextualHelp`, `SectionMessage`, and `EmptyState` to the slot-configuration pattern

  - `SectionMessage.Title` now renders a semantic heading (`<h3>` by default) instead of a `<div>`, fixing an a11y gap. The level is configurable via the new `headingLevel` prop on `<SectionMessage>`. When a title is present, the container becomes a `role="group"` labelled by the title via `aria-labelledby`.
  - New `<SectionMessage.Description>` sub-component for a short summary between title and content.
  - `ContextualHelp.Title` now uses `slot="title"`, so the popover dialog gets a proper `aria-labelledby`. The title tag changes from `<h3>` to `<h2>` (same as `Dialog.Title`); visual appearance is unchanged.
  - New `<ContextualHelp.Description>` sub-component.
  - The `Theme` type now requires a `description` key on the `SectionMessage` and `ContextualHelp` style records; themes defining styles for these components must add it.
  - `EmptyState`'s `title` now renders as a semantic heading (`<h3>` by default, configurable via the new `headingLevel` prop), and its `description` renders through the `<Description>` primitive (same DOM as before, now sitting 4px below the title to match the description rhythm of the other components). The flat-props API is unchanged.

  - All three roots now also publish a `ButtonContext`, completing the slot-configuration set. It scopes action buttons (e.g. those placed in `SectionMessage.Content`, the `EmptyState` `action`, or `ContextualHelp` content) to a clean baseline so they never inherit a surrounding container's button cascade (such as a `Panel.Header`'s ghost/small look). No variant or positioning is imposed, so existing usage renders unchanged.

### Patch Changes

- b7122c0: fix(DST-1666): `DateFormat` applies its documented `tabular` default.

  **What changed:**

  - `tabular` now defaults to `true`, so `<DateFormat value={date} />` renders with `tabular-nums`. Previously the prop was destructured without a default, so it was `undefined` unless passed explicitly and the class was never applied.
  - Opting out with `tabular={false}` no longer leaves an empty `class=""` attribute behind, matching `NumericFormat`.

  **Why:**

  Three places already documented the default as `true` — the `@default true` JSDoc that feeds the docs site props table, the prose in the `DateFormat` docs ("To disable it, set `tabular={false}`"), and `NumericFormat`, which has always defaulted it correctly. Only the implementation disagreed, so consumers reading the docs and relying on the default got misaligned digits in table columns with no indication why.

  **Impact:**

  This is a visible rendering change anywhere `DateFormat` is used without an explicit `tabular` prop, which in practice is everywhere — no call site in this repo passed it. Digits shift to uniform width, which is what the documentation always promised. Pass `tabular={false}` to keep proportional digits.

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

- b7122c0: fix(DST-1434): suppress React hydration warnings for `DateFormat` and `NumericFormat` output. Intl formatting can legitimately differ between server and client (locale detection, ICU version differences in range separators), so the mismatch is expected and no longer fails hydration.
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

- b7122c0: Rename universal spacing token from `none` to `collapsed` to avoid a Tailwind v4 collision. `--spacing-none` inside `@theme static` caused `leading-none` to resolve to `0` instead of `line-height: 1`. The new name `collapsed` is a semantic design term (cf. CSS margin collapse) that reads naturally in both gap (`space="collapsed"`) and padding (`inset="collapsed"`) contexts.
- b7122c0: chore(deps): update `react-aria-components`, `@react-aria/*`, `@react-stately/*`, `@react-types/*`, and `@internationalized/*` packages to their latest versions.

## 18.0.0-rc.5

### Minor Changes

- b7122c0: feat(DST-1641): add `ErrorState`, the error sibling of `EmptyState`: same anatomy (`title`, `description`, `action`, `headingLevel`), plus typed DOM passthrough (`role`, `tabIndex`, `ref`) for error-boundary fallbacks.

### Patch Changes

- b7122c0: fix(DST-1666): `DateFormat` applies its documented `tabular` default.

  **What changed:**

  - `tabular` now defaults to `true`, so `<DateFormat value={date} />` renders with `tabular-nums`. Previously the prop was destructured without a default, so it was `undefined` unless passed explicitly and the class was never applied.
  - Opting out with `tabular={false}` no longer leaves an empty `class=""` attribute behind, matching `NumericFormat`.

  **Why:**

  Three places already documented the default as `true` — the `@default true` JSDoc that feeds the docs site props table, the prose in the `DateFormat` docs ("To disable it, set `tabular={false}`"), and `NumericFormat`, which has always defaulted it correctly. Only the implementation disagreed, so consumers reading the docs and relying on the default got misaligned digits in table columns with no indication why.

  **Impact:**

  This is a visible rendering change anywhere `DateFormat` is used without an explicit `tabular` prop, which in practice is everywhere — no call site in this repo passed it. Digits shift to uniform width, which is what the documentation always promised. Pass `tabular={false}` to keep proportional digits.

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

- b7122c0: fix(DST-1434): suppress React hydration warnings for `DateFormat` and `NumericFormat` output. Intl formatting can legitimately differ between server and client (locale detection, ICU version differences in range separators), so the mismatch is expected and no longer fails hydration.

## 18.0.0-beta.4

### Major Changes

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

- 8418ee7: refactor(DST-1548): rename `Card.Body` to `Card.Content`

  Aligns the Card body sub-component with `Panel.Content` and `Page.Content` so all three container primitives expose the main body region under one name.

  **Breaking change:** `Card.Body` (`CardBody`) is removed. Rename usages to `Card.Content`:

  ```diff
  - <Card.Body>...</Card.Body>
  + <Card.Content>...</Card.Content>
  ```

  The `bleed` prop and padding behavior are unchanged. The internal `data-card-body` attribute has been removed to match `Panel.Content`.

  The `Card` theme slot key is renamed from `body` to `content` in the `@marigold/system` `Theme` type and in `@marigold/theme-rui`. Theme authors overriding this slot must rename their key accordingly.

- 106821a: feat(DST-990): enrich `<Menu>` with selection visuals, keyboard shortcuts, and dividers

  `<Menu>` gains richer building blocks for advanced menus:

  - **Selected-item visuals.** In `selectionMode="single"` or `"multiple"`, items show a leading checkmark and a highlighted row, aligned like `<ListBox>`. Command menus (no `selectionMode`) render exactly as before.
  - **Keyboard-shortcut hints** via a new shared `<Keyboard>` primitive (a sibling to `<TextValue>` and `<Description>`). It renders a `<kbd>` key-cap on its own and adapts to its container, so inside a `Menu.Item` it becomes a muted, right-aligned hint wired to react-aria's `aria-describedby`.
  - **Dividers.** Drop the shared `<Divider>` between `<Menu.Item>`s to separate groups with a `role="separator"` line.

  **Breaking (`@marigold/system`):** the `Menu` record in the `Theme` type now requires a `keyboard` key. Custom themes implementing `Menu` must add it to keep compiling. All `@marigold/components` additions are backward compatible.

### Minor Changes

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

- 0637671: Extract `resolveInsetAxes` helper to centralise inset-padding axis resolution.

  The `p` → `px`/`py` resolution logic (branching on whether the value is a numeric scale or a named token) was copy-pasted across `Page`, `Panel`, and `Card`. This duplication caused the `<Card p={number}>` silent bug (resolving to a non-existent `var(--spacing-4-x)`), the same class of bug that had already been fixed independently in `Panel` (DST-1501) and `Page` (DST-1360).

  - Adds `resolveInsetAxes({ p, px, py, defaultInset })` to `@marigold/system` alongside `createSpacingVar`.
  - Adopts the helper in `Card`, `Panel`, and `Page`, fixing the live `<Card p={number}>` bug as part of the refactor.
  - Fixes the same numeric-`p` bug in `SelectList` (inline, since its conditional-axis pattern differs).

- dd044be: Add relative date presets to `Calendar`, `RangeCalendar`, `DatePicker`, and `DateRangePicker` via a new `presets` prop. On desktop the presets render as a quick-selection list beside the calendar. On small screens the grid renders first with a "Quick selection" row: inline calendars open the preset list in a bottom sheet, while the pickers switch their existing sheet to the list in place. Ships built-in localized presets (`today`, `yesterday`, `tomorrow`, `this-week`, `next-7-days`, `next-30-days`, `last-7-days`, `last-30-days`, `this-month`, `this-quarter`), supports custom presets with value resolvers, and exports `useDatePresets`/`useDateRangePresets` for userland compositions.
- 40b006e: fix(DST-1630): match the Panel collapsible header caret to the Accordion chevron. It rendered at the default 24px in the foreground color, while Accordion uses a 16px `text-secondary` caret, so the two collapsible patterns looked inconsistent. The Panel caret now renders at 16px and its color is driven by a new themeable `collapsibleIcon` slot (defaulting to `text-secondary` in the RUI theme).
- 766a46b: feat(DST-1370): migrate `ContextualHelp`, `SectionMessage`, and `EmptyState` to the slot-configuration pattern

  - `SectionMessage.Title` now renders a semantic heading (`<h3>` by default) instead of a `<div>`, fixing an a11y gap. The level is configurable via the new `headingLevel` prop on `<SectionMessage>`. When a title is present, the container becomes a `role="group"` labelled by the title via `aria-labelledby`.
  - New `<SectionMessage.Description>` sub-component for a short summary between title and content.
  - `ContextualHelp.Title` now uses `slot="title"`, so the popover dialog gets a proper `aria-labelledby`. The title tag changes from `<h3>` to `<h2>` (same as `Dialog.Title`); visual appearance is unchanged.
  - New `<ContextualHelp.Description>` sub-component.
  - The `Theme` type now requires a `description` key on the `SectionMessage` and `ContextualHelp` style records; themes defining styles for these components must add it.
  - `EmptyState`'s `title` now renders as a semantic heading (`<h3>` by default, configurable via the new `headingLevel` prop), and its `description` renders through the `<Description>` primitive (same DOM as before, now sitting 4px below the title to match the description rhythm of the other components). The flat-props API is unchanged.
  - All three roots now also publish a `ButtonContext`, completing the slot-configuration set. It scopes action buttons (e.g. those placed in `SectionMessage.Content`, the `EmptyState` `action`, or `ContextualHelp` content) to a clean baseline so they never inherit a surrounding container's button cascade (such as a `Panel.Header`'s ghost/small look). No variant or positioning is imposed, so existing usage renders unchanged.

### Patch Changes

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

## 18.0.0-beta.3

### Minor Changes

- 141a2cc: feat(DST-1373): adopt the slot-configuration pattern in `Card`

  `Card.Header` is now a slot provider: drop a `<Title>` and an optional `<Description>` directly inside it and the header wires up the heading level, id, accessible name, and theme classes automatically. A bare `<Title>` placed directly inside `<Card>` (no `Card.Header` wrapper) is also picked up by the root, so title-only cards can skip the header and still get the right padding and `aria-labelledby` wiring. `<Card>` itself now renders an `<article>` landmark and is automatically labelled by its `<Title>` via `aria-labelledby`, or by an explicit `aria-label`. A new `headingLevel` prop (default `3`) controls the underlying heading tag for the document outline.

  The theme `Card` slot map gains `title` and `description` entries — the typography previously carried on the `header` slot has moved to `title`. Variant text color now flows through a new `--card-accent` CSS custom property, so `master` and `admin` cards pick up the matching accent automatically. Raw `<Stack>` / `<Headline>` composition inside `Card.Header` still renders but does not pick up the slot wiring; prefer `<Title>` / `<Description>` going forward.

- 0760ecc: refactor(DST-1374): use `<TextValue>` and `<Description>` for selection-container items

  Consumer-facing JSX in component stories and documentation demos for `<Select>`, `<SelectList>`, `<ListBox>`, `<Menu>`, `<ComboBox>`, and `<Autocomplete>` now composes item content with the `<TextValue>` and `<Description>` primitives instead of hand-written `<Text slot="label">` / `<Text slot="description">`. The primitives are drop-in replacements that render the same RAC `<Text>` with the same default slot values, so rendering, `aria-describedby` wiring, and accessibility are identical.

  `<Menu.Item>` gains first-class `label` and `description` theme slots, mirroring `<SelectList.Option>`. `MenuItem` merges the Marigold theme classNames into RAC's `TextContext` so nested `<TextValue>` / `<Description>` pick up Menu styling without losing RAC's slot wiring. Menu items adopt a two-column grid layout (icon column + content column) so descriptions render below labels; existing plain-text and icon+text menu items are unaffected.

  The `Menu` theme type in `@marigold/system` is extended with required `label` and `description` slot keys. Consumers maintaining a custom theme that overrides `Menu` will need to add these two slots to satisfy the type. `@marigold/theme-rui` is updated accordingly in this release.

  No public API change on `Select.Option`, `SelectList.Option`, `ListBox.Item`, `Menu.Item`, `ComboBox.Option`, or `Autocomplete.Option`.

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

- 334688e: chore(DST-1364): migrate `ListBox` item label/description styling off descendant selectors

  `ListBox` now exposes `label` and `description` as first-class theme entries, and `ListBox.Item` injects their classNames into react-aria's `TextContext` (merging rather than replacing, so RAC's `aria-describedby` wiring is preserved) instead of styling `[slot=description]` via a descendant selector on `item`. This also benefits `Select.Option`, `ComboBox.Option`, and `Autocomplete.Option`, which re-export `ListBox.Item`.

  The `Theme` type in `@marigold/system` now requires `label` and `description` keys on the `ListBox` record, so custom themes implementing `ListBox` must add these entries. No public API change in `@marigold/components`; visually identical except `description` now explicitly sets `font-normal` (parity with `SelectList`).

## 18.0.0-beta.2

### Minor Changes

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

## 18.0.0-beta.1

### Minor Changes

- 727163c: feat([DST-1134]): add `<RangeCalendar>` component (alpha)

  Adds a new `<RangeCalendar>` for selecting a contiguous or non-contiguous date range, built on react-aria's `<RangeCalendar>` with Marigold conventions (`disabled`, `readOnly`, `error`, `dateUnavailable`, `allowsNonContiguousRanges`). Supports up to three side-by-side months via `visibleDuration`, stacking vertically below the `sm` breakpoint; the same responsive stacking now applies to multi-month `<Calendar>` for parity. `description` and `errorMessage` route through `<FieldBase>` so the help/error UI matches the rest of the form-component family (TriangleAlert icon + HelpText container). Ships as an alpha component with a stub docs page under the form section.

  [DST-1134](https://reservix.atlassian.net/browse/DST-1134)

- 4742e8e: feat([DST-901]): styleProps for `width`, `maxWidth`, `height`, `space`, `spaceX`, `spaceY`, `pr`, `pl`, `pt`, `pb` now accept both numeric scale values (`4`) and their string equivalents (`"4"`). The public types are now declarative (`Scale | Fraction | WidthKeyword`, etc.) instead of being derived from the internal class-name maps.

  Components that previously resolved `width`, `maxWidth`, and `height` via class-name lookup (Form, Calendar, legacy Table column header / select-all cell, Slider, Scrollable, Switch, Grid) now resolve them through CSS custom properties (`createWidthVar` / `createHeightVar`) targeting `--width`, `--max-width`, `--height`. Those variables — along with `--container-width` and `--field-width` already used by `FieldBase` — are registered as non-inheriting (`@property … inherits: false`) in the RUI theme so they cannot leak into descendants.

  `createWidthVar` gained support for the previously missing keywords (`svh`, `lvh`, `dvh`, `px`, `container`), and a new `createHeightVar` helper was added. Both share a common factory and a base keyword set, so they remain trivially in sync.

  The runtime class-name maps `width`, `maxWidth`, `height`, `gapSpace`, `paddingSpace`, `paddingSpaceX`, `paddingSpaceY`, `paddingRight`, `paddingLeft`, `paddingTop`, `paddingBottom` are no longer exported from `@marigold/system`. These were internal utilities consumed only by `@marigold/components`. Use the prop types (`WidthProp`, `HeightProp`, …) and the CSS-var helpers (`createWidthVar`, `createHeightVar`, `createSpacingVar`) instead. The corresponding TypeScript prop types are unchanged.

### Patch Changes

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

## 18.0.0-beta.0

### Major Changes

- adb8a18: feat(DST-1237): theme-owned breakpoints with CSS fallback

  Breakpoint resolution is now theme-driven: `useSmallScreen` and `useResponsiveValue` read `theme.screens` from the ThemeProvider context instead of relying on hardcoded values in `defaultTheme`. If no theme provides screens, the hooks fall back to reading Tailwind v4's `--breakpoint-*` CSS custom properties.
  - Added `screens` to `@marigold/theme-rui` (matches Tailwind v4 defaults)
  - Removed `screens` from `defaultTheme` in `@marigold/system`
  - Added `resolveScreens` utility for theme-first, CSS-fallback resolution

- f629319: refactor([DST-1283]): **Breaking Change** — Remove `<Multiselect>` (and the `react-select` dependency) from `@marigold/components`.

  Use `<TagField>` instead.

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

### Minor Changes

- 93f9ef1: feat(DST-1257): add universal `none` spacing token
  - Introduce `NoSpacingToken = 'none'` shared across all spacing token families
  - Add `'none'` to `SpacingTokens`, `PaddingSpacingTokens`, and `InsetSpacingTokens`
  - Add `--spacing-none: --spacing(0)` CSS custom property to the theme

  `'none'` now works wherever a spacing token is accepted: `Stack`/`Inline` gap (`space="none"`), `Inset` axis padding (`spaceX="none"` / `spaceY="none"`), and `Inset` recipes (`space="none"`) — useful for wrappers that should render without adding any spacing (e.g. an edge-to-edge `Table` inside a containing component).

- 8326bf7: feat(DST-1326): introduce `Panel.CollapsibleHeader`, `Panel.CollapsibleTitle`, and `Panel.CollapsibleDescription`. The collapsible mirrors `Panel.Header` — a header wrapper with a title plus an optional description — and the whole visual surface is a single click target: title and description render as spans inside the trigger `<button>`, with the accessible name wired via `aria-labelledby` and the description via `aria-describedby`. The chevron icon uses a reusable `MorphCaret` that animates via SVG path morphing (honours `prefers-reduced-motion`).

### Patch Changes

- 20a42b0: Rename universal spacing token from `none` to `collapsed` to avoid a Tailwind v4 collision. `--spacing-none` inside `@theme static` caused `leading-none` to resolve to `0` instead of `line-height: 1`. The new name `collapsed` is a semantic design term (cf. CSS margin collapse) that reads naturally in both gap (`space="collapsed"`) and padding (`inset="collapsed"`) contexts.
- de34b15: chore(deps): update `react-aria-components`, `@react-aria/*`, `@react-stately/*`, `@react-types/*`, and `@internationalized/*` packages to their latest versions.

## 17.9.1

## 17.9.0

## 17.8.0

## 17.7.0

## 17.6.0

### Patch Changes

- 9436cbc: fix(DST-1482): make the `width` prop size field components again

  Setting `width` on a field component (`<Select>`, `<TextField>`, `<NumberField>`, …) had no visible effect — the field sized to its content and consumers had to wrap it in an extra element. `FieldBase` sets the `--field-width` CSS variable for its child field element to consume via `w-(--field-width)`, but the variable was registered with `@property … { inherits: false }`, so it never reached the child and `width` fell back to `auto`.

  `--field-width` is now registered with `inherits: true`, restoring the intended parent→child handoff. The same-element layout variables (`--width`, `--max-width`, `--height`, `--container-width`) keep their non-inheriting leak protection.

  Also clarifies in the prop docs that numeric `width` values are spacing-scale tokens, not pixels: `width={64}` resolves to `calc(var(--spacing) * 64)` ≈ 16rem (256px).

- a289d42: chore(deps): update react-aria

  Bumps the react-aria packages and `tailwindcss-react-aria-components` (theme-rui).

  Note: following the react-aria update, `Switch` now toggles with the Space key
  to match native checkbox behavior. It no longer toggles on Enter.

## 17.5.1

### Patch Changes

- c65d2a7: fix(DSTSUP-253): make `cva` results assignable to `ComponentStyleFunction` under default strict TypeScript. `@marigold/system@17.5.0` shipped `cva@1.0.0-beta.4`, whose narrowed return type stopped satisfying `ComponentStyleFunction<Variants, Sizes>` once consumers enabled `strictFunctionTypes` (implied by `strict: true`). Function-parameter contravariance rejected both the dead `variant?: Variants | null` slot and the `string` vs literal-union variant mismatch, breaking every consumer theme that followed the documented `cva(...) as ThemeComponent<'Foo'>` pattern. `ComponentStyleFunction` now types `variant`/`size` as `any` — honestly reflecting the runtime contract (`useClassNames` passes `string | undefined`, `cva` falls back to base styles for unknown values) and letting narrower `cva` returns satisfy the wider theme contract. `Variants`/`Sizes`/`Additional` generics stay for backward source-compatibility. A dedicated type-level regression test (`packages/system/src/types/theme.test-d.ts`) uses a `StrictlyAssignable<Source, Target>` conditional-type helper to verify the contract under TypeScript's structural function checking, so this class of bug is caught by the regular `pnpm typecheck` even though the monorepo's base config keeps `strictFunctionTypes: false`.

## 17.5.0

### Minor Changes

- 727163c: feat([DST-1134]): add `<RangeCalendar>` component (alpha)

  Adds a new `<RangeCalendar>` for selecting a contiguous or non-contiguous date range, built on react-aria's `<RangeCalendar>` with Marigold conventions (`disabled`, `readOnly`, `error`, `dateUnavailable`, `allowsNonContiguousRanges`). Supports up to three side-by-side months via `visibleDuration`, stacking vertically below the `sm` breakpoint; the same responsive stacking now applies to multi-month `<Calendar>` for parity. `description` and `errorMessage` route through `<FieldBase>` so the help/error UI matches the rest of the form-component family (TriangleAlert icon + HelpText container). Ships as an alpha component with a stub docs page under the form section.

  [DST-1134](https://reservix.atlassian.net/browse/DST-1134)

- 4742e8e: feat([DST-901]): styleProps for `width`, `maxWidth`, `height`, `space`, `spaceX`, `spaceY`, `pr`, `pl`, `pt`, `pb` now accept both numeric scale values (`4`) and their string equivalents (`"4"`). The public types are now declarative (`Scale | Fraction | WidthKeyword`, etc.) instead of being derived from the internal class-name maps.

  Components that previously resolved `width`, `maxWidth`, and `height` via class-name lookup (Form, Calendar, legacy Table column header / select-all cell, Slider, Scrollable, Switch, Grid) now resolve them through CSS custom properties (`createWidthVar` / `createHeightVar`) targeting `--width`, `--max-width`, `--height`. Those variables — along with `--container-width` and `--field-width` already used by `FieldBase` — are registered as non-inheriting (`@property … inherits: false`) in the RUI theme so they cannot leak into descendants.

  `createWidthVar` gained support for the previously missing keywords (`svh`, `lvh`, `dvh`, `px`, `container`), and a new `createHeightVar` helper was added. Both share a common factory and a base keyword set, so they remain trivially in sync.

  The runtime class-name maps `width`, `maxWidth`, `height`, `gapSpace`, `paddingSpace`, `paddingSpaceX`, `paddingSpaceY`, `paddingRight`, `paddingLeft`, `paddingTop`, `paddingBottom` are no longer exported from `@marigold/system`. These were internal utilities consumed only by `@marigold/components`. Use the prop types (`WidthProp`, `HeightProp`, …) and the CSS-var helpers (`createWidthVar`, `createHeightVar`, `createSpacingVar`) instead. The corresponding TypeScript prop types are unchanged.

### Patch Changes

- de34b15: chore(deps): update `react-aria-components`, `@react-aria/*`, `@react-stately/*`, `@react-types/*`, and `@internationalized/*` packages to their latest versions.

## 17.4.0

### Minor Changes

- f560d95: feat(DST-1239): migrate Inset component to semantic spacing tokens
  - `space` prop accepts inset recipe tokens (`square-*`, `squish-*`, `stretch-*`) and numeric scale values
  - `spaceX`/`spaceY` props accept single-value padding tokens (`padding-tight`, `padding-snug`, `padding-regular`, `padding-relaxed`, `padding-loose`) and numeric scale values
  - Add `InsetSpacingTokens` type for multi-value inset recipes
  - Add `PaddingSpacingTokens` type for single-value per-axis padding
  - Add `--spacing-padding-*` CSS custom properties to theme

### Patch Changes

- bbf0832: refactor([DSTSUP-245]): Clean up Calendar styles

  Move hardcoded Tailwind classes from Calendar component files into theme slots, reduce cell padding from `p-2` to `p-1`, and add new `calendarHeading` theme slot.

- d341a9d: Fix CJS export paths pointing to non-existent `.js` files. Since tsdown 0.16.0, output uses `.cjs` extensions but `main`, `types`, and `exports` fields were never updated to match.

## 17.3.1

## 17.3.0

## 17.2.1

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

- b115fda: Migrate from `class-variance-authority` to `cva` and simplify `extendTheme` via function composition.
  - Replace `class-variance-authority` dependency with `cva` (v1 beta), which has built-in Tailwind merge support via `defineConfig`
  - Refactor the custom `cva` wrapper to use `cva`'s `defineConfig` with a `twMerge` hook, storing variant configs in a WeakMap (for docs introspection) instead of a `.variants` property
  - Simplify `extendTheme` to compose style functions directly (`cn(existingFn(props), newFn(props))`) instead of extracting and merging variant configs — this preserves `defaultVariants` and `compoundVariants` that were previously lost during merging
  - Update all theme style files in `theme-rui` to the new `cva` API (object config with `base`/`variants`/`compoundVariants` keys)

- 61bfc60: Refactor relational spacing scale for better semantic clarity and visual rhythm.
  - Rename `--spacing-peer` token to `--spacing-regular`
  - Remove unused `--spacing-joined` and `--spacing-context` tokens
  - Adjust spacing scale values: tight (4px→6px), regular (16px→24px), group (32px→48px), section (64px→96px)
  - Move field-internal spacing from theme (`Field.styles` `space-y-2`) into component implementations using new `in-field` custom variant
  - Add `in-field:mb-1.5` to Label and `in-field:mt-1` to HelpText for consistent field layout
  - Update `SpacingTokens` type to reflect new scale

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

- cf56729: Add explicit `types` condition to package exports for reliable type resolution.
- 7ca2eb1: feat([DST-1227]): 💄 Implement Animated Transitions for Tabs Component, The active tab underline must slide smoothly between items
- beebd7c: Improve ListBox and Menu usability on mobile screens (DST-1210).
  - Align `useSmallScreen` hook with Tailwind's `sm` breakpoint by deriving the value from `defaultTheme.screens.sm` using CSS Media Queries Level 4 range syntax (`width < 640px`)
  - Add `max-sm:min-h-11` (44px) to ListBox and Menu items for WCAG 2.1 touch targets on mobile
  - Replace `min-[600px]:` with `sm:` in Table editable cell styles for breakpoint consistency
  - Refactor `useSmallScreen` to use `MediaQueryList.addEventListener('change')` instead of `window.resize`
  - Extract shared `mockMatchMedia` test helper into `test.utils`

- d963df2: chore: Update React Aria to newest version

## 17.1.0

### Minor Changes

- fd1b092: feat(DST-1219): Improve click area of `<TagField>`

  Improves the click area of the TagField component so that clicking
  anywhere on the field (not just the chevron button) opens the dropdown.

## 17.0.1

## 17.0.0

### Minor Changes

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

### Patch Changes

- 01e6bdb: [DST-1157]: introduce new `<ActionBar>` alpha component
- 5a90757: feat(DSTSUP-225): Introduce `<ToggleButton>` and `<ToggleButtonGroup>` as alpha components
- 8dd0455: feat([DSTSUP-222]): Introduce `<EmptyState>` Component as beta
- 8a70185: refa(DST-974): Refactoring width property on `FieldBase` and Form Elements like `Input`, `TextArea`, `DateInput` and `Select`. Labels and HelpText can now be wider as the actual input field.

## 16.1.0

### Minor Changes

- c5bd98b: feat(DST-1136): Make clear that `"stretch"` is the default for `<Stack>`

### Patch Changes

- 89acee4: feat: Add a generic spacing scale that can be used with `createSpacingVar`
- 4ac589b: refa(DST-1130): Use CSS var instead of map for spacing in `<Stack>`

## 16.0.1

## 16.0.0

### Major Changes

- b947276: style(DST-1089): Add expand/collapse animation to `<Accordion>`
- f10119a: refa(DST-1109): Remove required indicator from the label's text content

  **BREACKING CHANGE:** We removed the `indicator` styling from `<Label>`. The component is no longer a multi-part component. Rather than styling the required indicator through a dedicated part (previsouly `indicator`), you can now apply it anyway you want, for example by using `'group-required/field:after:content-["*"]'`.

### Minor Changes

- 98bf929: [DST-1075]: Introduce `<FileField>`component

### Patch Changes

- 4eebff4: [DSTSUP-191]:
  Breaking chnge: `<XLoader />` renamed to `<Loader />`
  Added a new prop `loaderType` which is by default `cycle`. New option `cycle` shows a spinning cycle.

## 15.4.3

## 15.4.2

## 15.4.1

## 15.4.0

### Patch Changes

- f621653: feat([DSTSUP-187]): Enhance Toast component with action support
  - Introduced `action` property
  - Update description to support JSX

- 77e0417: fix([DST-1078]): Fix scrolling within `<ContextualHelp>`
- Updated dependencies [e985fe2]
  - @marigold/types@1.4.0

## 15.3.0

### Minor Changes

- 97adc14: feat([DST-1061]): Add more alignment options to `<Inline>`, `<Stack>` and `<Grid>`
- 4ccbec2: feat([DST-1077]): Add white space control to `<Text>`

## 15.2.0

## 15.1.0

### Minor Changes

- a3ddf47: feat([DST-1037]): Add `description` (help text) to `<Checkbox>` component
- 0583b77: feat([DST-1039]): Allow `<Text>` to not wrap lines

## 15.0.2

## 15.0.1

### Patch Changes

- 00d230a: chore: allow `react-aria` patch version range as dependencies

## 15.0.0

### Major Changes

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

### Minor Changes

- 2a64b4f: feat([DST-1008]): Introduce a "remove all" function for `<Tag.Group>`
- 82370d2: feat([DST-1004]): Format ranges with `DateFormat`

### Patch Changes

- 80a4427: fix: remove deprecated components from theme type

## 14.1.1

### Patch Changes

- 81f1c9d: fix broken release
- Updated dependencies [81f1c9d]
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

## 14.0.0

## 13.0.0

### Major Changes

- d224a2f: style([DST-721]): **Breaking Changes**: Deprecate B2B and Core themes
  - **_@marigold/theme-b2b_** and **_@marigold/theme-core_** are now deprecated and will no longer receive updates or maintenance. Please migrate to RUI theme package.
  - The **FieldGroup** component has been removed and is no longer available in `@marigold/components`.
  - All documentation and Storybook references to the B2B and Core themes, as well as FieldGroup, have been removed.
  - If you are using either of these themes , please update your project to our lates release.

## 12.0.5

### Patch Changes

- a6bcd89: chore(deps): update react-aria

## 12.0.4

### Patch Changes

- 6c230c7: feat[DST-731]: Add ContextualHelp Component with Docs
  We added a new ContextualHelp component to provide inline help and guidance within the UI.
  It displays contextual information in a popover triggered by an icon button, with configurable placement, size, and icon variant (help or info).
  The component is accessible, supports both controlled and uncontrolled open states, and is designed for flexible content layout.

## 12.0.3

### Patch Changes

- 12b00ed: feat[DST-856]: Add TimeField Component

  We added a new TimeField component to support time-based user input.
  It allows users to select and edit time values, with configurable granularity (hours, minutes, seconds) and optional 12/24-hour format.
  The component supports accessibility features like keyboard navigation.

## 12.0.2

### Patch Changes

- 0bca5d8: Update React aria components
- ca26659: refa([DST-715]): Refactor `<Calendar>` component, Fix resizing when open calendar listboxes
- Updated dependencies [0bca5d8]
  - @marigold/types@1.3.1

## 12.0.1

### Patch Changes

- 0e8211b: chore([DST-853]): Refa styles for `<Menu>` button

## 12.0.0

### Minor Changes

- 438b959: feat([DSTSUP-112]): Add sizes to RUI's `<Dialog>`
- fe4b9de: feat([DST-801]): Allow to format ranges with `<NumericFormat>`

### Patch Changes

- 4e0971e: Extend useClassNames to automatically pick up styles from context.

## 11.5.0

### Minor Changes

- c9b95bc: feat([DST-799]): Add `unstyled` and `maxWidth` to `<Form>`

### Patch Changes

- 8dab2e6: chore: update `react-aria` (April 2025 release)
- 2a87f43: feat[DST-759]: Implement `<CloseButton>` component to be re-used into other components internally (e.g Dialog, Tag, Drawer and SectionMessage).

## 11.4.1

### Patch Changes

- 81b2216: refa([DST-720]): Rename `option` to `item` in styles for `<ListBox>`

  **Breaking Change**: This change will break your styles if you use custom styles for the `<ListBox>` Component. `option` is now called `item`.

- 953cf3d: Making the dialog titles independant

## 11.4.0

## 11.3.0

### Minor Changes

- 611c2e8: feat(733): Introduce a `<Drawer>` component

## 11.2.3

### Patch Changes

- 3d1f8c6: feat(rui): Next version of RUI theme with small updates and styling fixes.

## 11.2.2

### Patch Changes

- 91c72e8: feat[DST-606]: Implement `<MultiSelect>` component

  Introcude `<MultiSelect>` as component!

## 11.2.1

## 11.2.0

### Minor Changes

- c387b43: feat: allow React >=17.0.0

### Patch Changes

- c387b43: feat: allow React >=17.0.0
- a31881d: fix(DST-696): Make it possible to only pass in the color name without a prefix
- Updated dependencies [c387b43]
- Updated dependencies [c387b43]
  - @marigold/types@1.3.0

## 11.1.1

### Patch Changes

- be665e7: fix(DST-691): Fix regression, allow to use custom color values with `<Text>`, `<Headline>` and `<SVG>`

## 11.1.0

### Minor Changes

- fd96b48: feat(DST-689): Allow to style body element and header row of a `<Table>`

## 11.0.2

## 11.0.1

## 11.0.0

### Major Changes

- 964e025: refa([DST-665]): Refactoring Accordion

  Added two Accordion components `Accordion.Header` and `Accordion.Content`.
  `Accordion.Header` replaces the title in `Accordion.Item`.
  `Accordion.Content` is now the place where the content needs to be.

  Reworked the `Accordion` Documentation Page.

## 10.2.1

## 10.2.0

## 10.1.3

### Patch Changes

- Updated dependencies [8b7be8e]
  - @marigold/types@1.2.1

## 10.1.2

## 10.1.1

### Patch Changes

- 85e8cba: feat(DST-608): Make `<XLoader>` accessible and update documentation
  - Refactored the `<XLoader>` component to be more accessible
  - Updated the `<XLoader>` documentation page
  - Adjusted styling to fit regular underlay styles when using "fullsize" mode

## 10.1.0

### Patch Changes

- ebc53cb: refa[DST-598]: Improve `<Slider>` component

  The `<Slider>` component appears in a new guise. Functionalities and documentation have been significantly revised. So make sure to check out the Marigold documentation and storybook. It's worth it.

  Some key features are:
  - multithumb or range slider
  - visual indicator for selected track
  - use slider in forms

## 10.0.0

### Major Changes

- caefbe4: refa(listbox): Allow sections in `<Combobox>` and `<Autocomplete>`, adjust Section API in `<Select>`, `<Combobox>` and `<Autocomplete>`.
  - Added the possibility to use sections with `<Combobox>` and `<Autocomplete>`
  - Refactored the `<Section>` (from `<Listbox>`) to fit our API, no need for the extra `<Header>` anymore. Instead you can do `<Select.Section header="My header">`, same for the other components
  - Renamed `<Item>` to `<Option>` in `<Combobox>` and `<Autocomplete>` to align with `<Select>`
  - Updated the docs for `<Select>`, `<Combobox>` and `<Autocomplete>`
  - Updated Storybook for `<Select>`, `<Combobox>` and `<Autocomplete>` with section stories
  - Renamed the part of the `<ListBox>` accordingly (from `sectionTitle` to `header`)

    **BREAKING CHANGE:** We changed the API of the `<Section>` component that is used in `<Select>`, `<Combobox>` and `<Autocomplete>`. It is no longer necessary to add a `Header` within the `<Section>`.

    Use the newly added `header` prop instead. Additionally, to unify the APIs all choices of `<Select>`, `<Combobox>` and `<Autocomplete>` are now called `<Option>` instead of `<Item>`.

### Minor Changes

- 6687af7: refa: remove footer from `<Dialog>` + allow styles
  - dialogs can only have action now
  - align buttons in `<Dialog.Actions>` correctly

### Patch Changes

- 45fb3c4: chore(deps): update react-aria to 1.4
- Updated dependencies [2babc0b]
- Updated dependencies [956982a]
  - @marigold/types@1.2.0

## 9.0.2

## 9.0.1

## 9.0.0

## 8.0.2

## 8.0.1

### Patch Changes

- [#3979](https://github.com/marigold-ui/marigold/pull/3979) [`a02f284`](https://github.com/marigold-ui/marigold/commit/a02f284baa1e4bc78dbad960377810a1665a5c49) Thanks [@sarahgm](https://github.com/sarahgm)! - Fix: fix some props and add command to build step

## 8.0.0

### Major Changes

- [#3967](https://github.com/marigold-ui/marigold/pull/3967) [`0773aa8`](https://github.com/marigold-ui/marigold/commit/0773aa8cd6ee71faf4f0d04f80f33cbe7fc56202) Thanks [@sebald](https://github.com/sebald)! - refa: Update TypeScript and adjust `<NumericFormat>` props

### Minor Changes

- [#3942](https://github.com/marigold-ui/marigold/pull/3942) [`5977cba`](https://github.com/marigold-ui/marigold/commit/5977cba2ce729ea32f9db869e9c19e16032e58ec) Thanks [@OsamaAbdellateef](https://github.com/OsamaAbdellateef)! - Keep our documentation props table dynamic

### Patch Changes

- [#3939](https://github.com/marigold-ui/marigold/pull/3939) [`2cde433`](https://github.com/marigold-ui/marigold/commit/2cde433e21bc49e378b96c9d812baf21914cf382) Thanks [@sarahgm](https://github.com/sarahgm)! - feat[DST-481]: rename `<Message>` in `<SectionMessage>`

- [#3941](https://github.com/marigold-ui/marigold/pull/3941) [`3f7a4ec`](https://github.com/marigold-ui/marigold/commit/3f7a4ec80a4b56fea3c63e44b71ad86fa36e3d75) Thanks [@sarahgm](https://github.com/sarahgm)! - [DSTSUP-78]fix: fix extendTheme function

- Updated dependencies [[`0773aa8`](https://github.com/marigold-ui/marigold/commit/0773aa8cd6ee71faf4f0d04f80f33cbe7fc56202)]:
  - @marigold/types@1.1.1

## 7.8.2

## 7.8.1

## 7.8.0

### Minor Changes

- [#3913](https://github.com/marigold-ui/marigold/pull/3913) [`8c4631f`](https://github.com/marigold-ui/marigold/commit/8c4631f53744e9316f4d6ae325602de8287bbe86) Thanks [@sebald](https://github.com/sebald)! - feat: Introduce `Grid` component

## 7.7.2

## 7.7.1

## 7.7.0

### Patch Changes

- [#3885](https://github.com/marigold-ui/marigold/pull/3885) [`72ece08`](https://github.com/marigold-ui/marigold/commit/72ece08fe8009ee19b05c2ad8796658dfa91ebb8) Thanks [@sebald](https://github.com/sebald)! - fix: `getColor` correctly works with deeply nested values

- [#3880](https://github.com/marigold-ui/marigold/pull/3880) [`4a59427`](https://github.com/marigold-ui/marigold/commit/4a59427fc1d4c14b1971c07778de1977cdde5dda) Thanks [@sebald](https://github.com/sebald)! - chore: cleanup peerdeeps

## 7.6.0

## 7.5.4

## 7.5.3

## 7.5.2

## 7.5.1

### Patch Changes

- [#3809](https://github.com/marigold-ui/marigold/pull/3809) [`fba5e92`](https://github.com/marigold-ui/marigold/commit/fba5e92e8e70de0c3a65696cd2c462b6dfa7819e) Thanks [@OsamaAbdellateef](https://github.com/OsamaAbdellateef)! - Preventing to override our theme variants in extendTheme

## 7.5.0

### Minor Changes

- [#3748](https://github.com/marigold-ui/marigold/pull/3748) [`5643257`](https://github.com/marigold-ui/marigold/commit/5643257afd66f093b45ca303876085b4c2b80e32) Thanks [@OsamaAbdellateef](https://github.com/OsamaAbdellateef)! - Adding the option to customize marigold components using `extendTheme function"`

### Patch Changes

- [#3785](https://github.com/marigold-ui/marigold/pull/3785) [`07d9277`](https://github.com/marigold-ui/marigold/commit/07d927746893c846200c2ca6ee6977d50a4ed5a4) Thanks [@aromko](https://github.com/aromko)! - chore: added missing half space tokens. See [tailwind](https://tailwindcss.com/docs/padding).

## 7.4.0

### Patch Changes

- [#3720](https://github.com/marigold-ui/marigold/pull/3720) [`4d2f94f`](https://github.com/marigold-ui/marigold/commit/4d2f94fcfe17d510298ef0e545736f6dfd6b5992) Thanks [@sarahgm](https://github.com/sarahgm)! - fix[DSTSUP-41]: Combobox styles for icon

## 7.3.3

## 7.3.2

## 7.3.1

### Patch Changes

- [#3676](https://github.com/marigold-ui/marigold/pull/3676) [`63d407e`](https://github.com/marigold-ui/marigold/commit/63d407e11c8ec31ce5375868f174b306d5cda8f1) Thanks [@sebald](https://github.com/sebald)! - feat: use `size-` util (also fixes linting)

## 7.3.0

### Minor Changes

- [#3644](https://github.com/marigold-ui/marigold/pull/3644) [`b4999d8`](https://github.com/marigold-ui/marigold/commit/b4999d8ecc9118df94b57f03dd67a80df4af7576) Thanks [@sebald](https://github.com/sebald)! - feat: `getColor` util

## 7.2.0

### Minor Changes

- [#3596](https://github.com/marigold-ui/marigold/pull/3596) [`9f1ae32`](https://github.com/marigold-ui/marigold/commit/9f1ae32297f6e5d3c08ce861b4e497a15bf06b37) Thanks [@OsamaAbdellateef](https://github.com/OsamaAbdellateef)! - Added new Helpers components `NumericFormat` & `DateFormat`

### Patch Changes

- [#3517](https://github.com/marigold-ui/marigold/pull/3517) [`7a8d40a`](https://github.com/marigold-ui/marigold/commit/7a8d40abdeb34d28cab0771269e1cfc6b7f4b1f0) Thanks [@sarahgm](https://github.com/sarahgm)! - chore[DST-220]: seperate data-theme attribute and classnames on provider (so you don't need any data-theme attribute anymore)

## 7.1.0

### Patch Changes

- [#3557](https://github.com/marigold-ui/marigold/pull/3557) [`47f300029`](https://github.com/marigold-ui/marigold/commit/47f3000292bb387cba4f904e729b55792864832b) Thanks [@aromko](https://github.com/aromko)! - [DSTSUP-5]: Bugfix: Loss of input values after collapsing accordion elements is now prevented by hiding the corresponding section.

- [#3548](https://github.com/marigold-ui/marigold/pull/3548) [`535d1088b`](https://github.com/marigold-ui/marigold/commit/535d1088b5d0de60ec07e72d2b5faac7b918ad01) Thanks [@aromko](https://github.com/aromko)! - [DST-254]: use new tokens in core theme

## 7.0.0

### Patch Changes

- [#3540](https://github.com/marigold-ui/marigold/pull/3540) [`72125e114`](https://github.com/marigold-ui/marigold/commit/72125e11492d60f08665054e4427de24cde337be) Thanks [@aromko](https://github.com/aromko)! - RAC: migrate `<Calendar>`, `<DatePicker>`, `<DateField>` component

## 6.11.0

### Patch Changes

- [#3513](https://github.com/marigold-ui/marigold/pull/3513) [`cdc17ee83`](https://github.com/marigold-ui/marigold/commit/cdc17ee83771dc367d29126903feca831c43a421) Thanks [@aromko](https://github.com/aromko)! - RAC: migrate `<TagGroup>` component

## 6.10.0

### Minor Changes

- [#3501](https://github.com/marigold-ui/marigold/pull/3501) [`14f5d5d30`](https://github.com/marigold-ui/marigold/commit/14f5d5d301f6e2dd49667439ecda54c2ce7d08a7) Thanks [@OsamaAbdellateef](https://github.com/OsamaAbdellateef)! - Migrate Tabs to RAC Tabs

## 6.9.1

## 6.9.0

## 6.8.0

## 6.7.0

## 6.6.4

## 6.6.3

## 6.6.2

## 6.6.1

## 6.6.0

### Minor Changes

- [#3416](https://github.com/marigold-ui/marigold/pull/3416) [`7704debbe`](https://github.com/marigold-ui/marigold/commit/7704debbea339917eedf8182e2e5986798b34aff) Thanks [@OsamaAbdellateef](https://github.com/OsamaAbdellateef)! - [DST-38]: Implement mobile optimization for `DatePicker`

## 6.5.1

## 6.5.0

## 6.4.0

### Minor Changes

- [#3429](https://github.com/marigold-ui/marigold/pull/3429) [`3e328198c`](https://github.com/marigold-ui/marigold/commit/3e328198ca5ab18ef4218c8252463ea5d76091bd) Thanks [@sebald](https://github.com/sebald)! - feat: adjust `<SliderOutput>` position

- [#3424](https://github.com/marigold-ui/marigold/pull/3424) [`5a2a03ae0`](https://github.com/marigold-ui/marigold/commit/5a2a03ae0766a417c208c8624d8b6a0f370edcd9) Thanks [@sebald](https://github.com/sebald)! - feat: add styles to checkbox and radio groups

### Patch Changes

- Updated dependencies [[`e5869b2f3`](https://github.com/marigold-ui/marigold/commit/e5869b2f3bf0f3b69a2e37f377d51786d23ccc56)]:
  - @marigold/types@1.1.0

## 6.3.1

## 6.3.0

## 6.2.6

## 6.2.5

## 6.2.4

## 6.2.3

## 6.2.2

## 6.2.1

## 6.2.0

## 6.1.0

### Minor Changes

- [#3250](https://github.com/marigold-ui/marigold/pull/3250) [`989f094e7`](https://github.com/marigold-ui/marigold/commit/989f094e76510e9ff6f4f8d675a9dd6f768099da) Thanks [@OsamaAbdellateef](https://github.com/OsamaAbdellateef)! - [DST-111]: enhance styling tabs

### Patch Changes

- [#3297](https://github.com/marigold-ui/marigold/pull/3297) [`566ec30e4`](https://github.com/marigold-ui/marigold/commit/566ec30e43454719b05adc3d3ca3864887280546) Thanks [@sarahgm](https://github.com/sarahgm)! - chore[DST-143]: rename token name

- [#3295](https://github.com/marigold-ui/marigold/pull/3295) [`8a4ef1805`](https://github.com/marigold-ui/marigold/commit/8a4ef1805a57a878f2f050c5523af2f921111bfd) Thanks [@sarahgm](https://github.com/sarahgm)! - chore[DST-145]:update fontsize

## 6.0.1

### Patch Changes

- [#3232](https://github.com/marigold-ui/marigold/pull/3232) [`fd10c294a`](https://github.com/marigold-ui/marigold/commit/fd10c294a352642f1f98a8c2d70eb4fbd7d93a22) Thanks [@OsamaAbdellateef](https://github.com/OsamaAbdellateef)! - [DST-65]: Spacing of Popover can me customized based on themes

## 6.0.0

### Major Changes

- [#3117](https://github.com/marigold-ui/marigold/pull/3117) [`79be927e6`](https://github.com/marigold-ui/marigold/commit/79be927e6b2f73c9f75487dfe14a3ce56444afaa) Thanks [@sebald](https://github.com/sebald)! - Switch @marigold/styles to Tailwind CSS, replaces Emotion CSS & Theme-UI

## 5.6.0

## 5.5.0

## 5.4.0

### Patch Changes

- Updated dependencies [[`b3d577339`](https://github.com/marigold-ui/marigold/commit/b3d577339e16e73185d2fb80707479ce689e7f7f), [`8972cbaca`](https://github.com/marigold-ui/marigold/commit/8972cbaca29ccce9c17a15b772ab0c7a3e921d20)]:
  - @marigold/types@1.0.1

## 5.3.0

### Minor Changes

- [#2826](https://github.com/marigold-ui/marigold/pull/2826) [`aaf6b55c6`](https://github.com/marigold-ui/marigold/commit/aaf6b55c6c2b07f7baea9e7af1cab69e70c333e8) Thanks [@sarahgm](https://github.com/sarahgm)! - refa: Improved `<Input>` with icons/actions

- [#2845](https://github.com/marigold-ui/marigold/pull/2845) [`80cdbe062`](https://github.com/marigold-ui/marigold/commit/80cdbe062445b6c4b8073cb72976ce9ce4bcefb1) Thanks [@sebald](https://github.com/sebald)! - refa: `<SVG>` css prop can overrde size (height/width)

## 5.2.0

### Minor Changes

- [#2806](https://github.com/marigold-ui/marigold/pull/2806) [`f11e2d7db`](https://github.com/marigold-ui/marigold/commit/f11e2d7dbb3d6b4ee4b8651f48b52736f64fd778) Thanks [@sebald](https://github.com/sebald)! - feat: expose `keyframes` helper

## 5.1.0

### Patch Changes

- [#2773](https://github.com/marigold-ui/marigold/pull/2773) [`6d7d6f621`](https://github.com/marigold-ui/marigold/commit/6d7d6f621788dc42aadd2f38aa90abfdb9438364) Thanks [@sebald](https://github.com/sebald)! - fix: `<Global>` selector prop applies styles from `body`

## 5.0.0

### Major Changes

- [#2764](https://github.com/marigold-ui/marigold/pull/2764) [`1ff29cc0c`](https://github.com/marigold-ui/marigold/commit/1ff29cc0ca5416eed14b54d0dda8ec1aad762cda) Thanks [@sebald](https://github.com/sebald)! - refa: fix polymorph types + remove style props from `<Box>`

  **BREAKING CHANGE:**

  We deprecated the available short hands for styling on the `<Box>` component (also known as style props), for example `<Box p="small">`. This way it is more clear what to use when ->`always the`css` prop.

  _How to update your code:_ Basically move all style props to the `css` prop. E.g. `<Box p="small" bg="primary">` becomes `<Box css={{ p: "small, bg; "primary" }}>`.

### Patch Changes

- Updated dependencies [[`1ff29cc0c`](https://github.com/marigold-ui/marigold/commit/1ff29cc0ca5416eed14b54d0dda8ec1aad762cda), [`0f539b788`](https://github.com/marigold-ui/marigold/commit/0f539b788a72654e834c374810ef677c307fdadb)]:
  - @marigold/types@1.0.0

## 4.2.2

## 4.2.1

## 4.2.0

## 4.1.5

### Patch Changes

- Updated dependencies [[`832da2a6`](https://github.com/marigold-ui/marigold/commit/832da2a69f9bad5adcbcc57cba3cb215dfaa51e2)]:
  - @marigold/types@0.5.7

## 4.1.4

## 4.1.3

## 4.1.2

### Patch Changes

- [#2659](https://github.com/marigold-ui/marigold/pull/2659) [`de5df9b6`](https://github.com/marigold-ui/marigold/commit/de5df9b649d2b8ddc840846e83efa7a33d1d8a5e) Thanks [@sarahgm](https://github.com/sarahgm)! - fix: icon size in button

## 4.1.1

## 4.1.0

### Patch Changes

- [#2628](https://github.com/marigold-ui/marigold/pull/2628) [`312a23cf`](https://github.com/marigold-ui/marigold/commit/312a23cf95352beba4b2798a479fa9e0cdbfa20a) Thanks [@renovate](https://github.com/apps/renovate)! - chore(deps): update dependency @theme-ui/css to v0.15.4

- [#2627](https://github.com/marigold-ui/marigold/pull/2627) [`d250fc00`](https://github.com/marigold-ui/marigold/commit/d250fc0041f2beca498107d3e60e2d50e9ffb293) Thanks [@renovate](https://github.com/apps/renovate)! - chore(deps): update babel monorepo

- Updated dependencies [[`080b1fed`](https://github.com/marigold-ui/marigold/commit/080b1fedc582511e0155a9199aa3b2b995cfb609)]:
  - @marigold/types@0.5.6

## 4.0.0

### Patch Changes

- [#2591](https://github.com/marigold-ui/marigold/pull/2591) [`be3f2060`](https://github.com/marigold-ui/marigold/commit/be3f20600b195f62d8d5bc1b784329d7bf152d9a) Thanks [@renovate](https://github.com/apps/renovate)! - chore(deps): update dependency @babel/core to v7.19.6

- [#2609](https://github.com/marigold-ui/marigold/pull/2609) [`4554b26e`](https://github.com/marigold-ui/marigold/commit/4554b26ef49986d2ebf457cc000284db5d8d85e8) Thanks [@renovate](https://github.com/apps/renovate)! - chore(deps): update dependency @emotion/react to v11.10.5

- Updated dependencies [[`f38ae20a`](https://github.com/marigold-ui/marigold/commit/f38ae20a23badf8cf141f582f0c20d85fdd6534b)]:
  - @marigold/types@0.5.5

## 3.0.6

### Patch Changes

- [#2593](https://github.com/marigold-ui/marigold/pull/2593) [`d8fc387d`](https://github.com/marigold-ui/marigold/commit/d8fc387df8ce1afef229bc421ed5cee114e24190) Thanks [@renovate](https://github.com/apps/renovate)! - chore(deps): update dependency csstype to v3.1.1

## 3.0.5

## 3.0.4

## 3.0.3

## 3.0.2

### Patch Changes

- [#2545](https://github.com/marigold-ui/marigold/pull/2545) [`e65171c6`](https://github.com/marigold-ui/marigold/commit/e65171c6b30f0091491a7e0394e5ddafc0d72bf4) Thanks [@renovate](https://github.com/apps/renovate)! - chore(deps): update dependency @babel/core to v7.19.3

- [#2551](https://github.com/marigold-ui/marigold/pull/2551) [`d9974f91`](https://github.com/marigold-ui/marigold/commit/d9974f91b03531ac46715a4cf85965141ee64dfd) Thanks [@sarahgm](https://github.com/sarahgm)! - chore: improve core theme

## 3.0.1

### Patch Changes

- Updated dependencies [[`4af6c016`](https://github.com/marigold-ui/marigold/commit/4af6c01618922473fa126786550fba74475bf7da), [`eb7e453c`](https://github.com/marigold-ui/marigold/commit/eb7e453c23f310d70d58514c24e8fe0d0cd375d4)]:
  - @marigold/types@0.5.4

## 3.0.0

### Patch Changes

- [#2478](https://github.com/marigold-ui/marigold/pull/2478) [`a795f29a`](https://github.com/marigold-ui/marigold/commit/a795f29ae0977ab5d386cba0e12be29457f748ff) Thanks [@sebald](https://github.com/sebald)! - feat: improve `&:hover` selector to adhere CSS specificity

## 2.2.0

### Minor Changes

- [#2411](https://github.com/marigold-ui/marigold/pull/2411) [`a4ccb92f`](https://github.com/marigold-ui/marigold/commit/a4ccb92f294129dce1dd050513044dbd7bd96e28) Thanks [@sebald](https://github.com/sebald)! - feat: `css` props supports array (again) + padding props for `<Card>`

### Patch Changes

- [#2416](https://github.com/marigold-ui/marigold/pull/2416) [`f76f4870`](https://github.com/marigold-ui/marigold/commit/f76f48703fc03f6ceae09ff5c0b8bd60ea811564) Thanks [@sebald](https://github.com/sebald)! - fix: correctly interpret design tokens in `<SVG>`

- [#2437](https://github.com/marigold-ui/marigold/pull/2437) [`23a78264`](https://github.com/marigold-ui/marigold/commit/23a78264cf713ebf439c264a45ff946fd58472de) Thanks [@renovate](https://github.com/apps/renovate)! - chore(deps): update testing (major)

- Updated dependencies [[`75128374`](https://github.com/marigold-ui/marigold/commit/75128374e5209a24bd2b0914c1d9455c02fcfc92)]:
  - @marigold/types@0.5.3

## 2.1.3

### Patch Changes

- [#2391](https://github.com/marigold-ui/marigold/pull/2391) [`d3143f65`](https://github.com/marigold-ui/marigold/commit/d3143f65fd4dc207d21006f21078b03c6123ff62) Thanks [@sebald](https://github.com/sebald)! - fix: remove responsivness from SVGs by default

- [#2400](https://github.com/marigold-ui/marigold/pull/2400) [`f6b49c37`](https://github.com/marigold-ui/marigold/commit/f6b49c37a0293e4d060db292d22a085fcf0bbc65) Thanks [@sarahgm](https://github.com/sarahgm)! - refa: improve useResponsiveStyle and add story

## 2.1.2

## 2.1.1

## 2.1.0

## 2.0.0

### Minor Changes

- [#2247](https://github.com/marigold-ui/marigold/pull/2247) [`8e9ea3da`](https://github.com/marigold-ui/marigold/commit/8e9ea3daaa0b3ea666394badabcfc3e76eba5512) Thanks [@sebald](https://github.com/sebald)! - feat: improve theme type

### Patch Changes

- [#2273](https://github.com/marigold-ui/marigold/pull/2273) [`4c63400f`](https://github.com/marigold-ui/marigold/commit/4c63400fef291181f29f994c7f8a8b020772cbee) Thanks [@renovate](https://github.com/apps/renovate)! - chore(deps): update dependency @emotion/react to v11.10.0

* [#2265](https://github.com/marigold-ui/marigold/pull/2265) [`88a3d4b0`](https://github.com/marigold-ui/marigold/commit/88a3d4b030e67e46a4af429b01a884195601b7a2) Thanks [@renovate](https://github.com/apps/renovate)! - chore(deps): update dependency @babel/core to v7.18.10

## 1.3.0

### Patch Changes

- [#2221](https://github.com/marigold-ui/marigold/pull/2221) [`c60f8527`](https://github.com/marigold-ui/marigold/commit/c60f8527cc4d61c3b7d8eeb2ec29a0cd7679e8dc) Thanks [@renovate](https://github.com/apps/renovate)! - chore(deps): update dependency @babel/core to v7.18.9

## 1.2.2

## 1.2.1

### Patch Changes

- [#2164](https://github.com/marigold-ui/marigold/pull/2164) [`b43464fc`](https://github.com/marigold-ui/marigold/commit/b43464fce6f7e2662b27313c6f74190e8c0f540f) Thanks [@sarahgm](https://github.com/sarahgm)! - refa: update to React 18

- Updated dependencies [[`b43464fc`](https://github.com/marigold-ui/marigold/commit/b43464fce6f7e2662b27313c6f74190e8c0f540f)]:
  - @marigold/types@0.5.2

## 1.2.0

### Minor Changes

- [#2144](https://github.com/marigold-ui/marigold/pull/2144) [`82c376a9`](https://github.com/marigold-ui/marigold/commit/82c376a9c34c69104456e6e356231132f53c3efe) Thanks [@sebald](https://github.com/sebald)! - feat: Improve usage of Marigold when not used as a full page app

## 1.1.1

## 1.1.0

## 1.0.1

### Patch Changes

- [#2102](https://github.com/marigold-ui/marigold/pull/2102) [`23c1a5ce`](https://github.com/marigold-ui/marigold/commit/23c1a5cece356465f07b7206a0fe0f65512f3350) Thanks [@sebald](https://github.com/sebald)! - feat: Remove all occurances of `React.FC`

- Updated dependencies [[`23c1a5ce`](https://github.com/marigold-ui/marigold/commit/23c1a5cece356465f07b7206a0fe0f65512f3350), [`bfa0caea`](https://github.com/marigold-ui/marigold/commit/bfa0caeac9fdb817ceed7ee30dbcce0819460f30)]:
  - @marigold/types@0.5.1

## 1.0.0

### Major Changes

- [#2074](https://github.com/marigold-ui/marigold/pull/2074) [`3aa2c100`](https://github.com/marigold-ui/marigold/commit/3aa2c100fce8884cf0e1ae8e848516923f0d8456) Thanks [@sebald](https://github.com/sebald)! - refa: Remove "variant" prop from `<Box>`, use `useComponentStyles` instead

### Minor Changes

- [#2041](https://github.com/marigold-ui/marigold/pull/2041) [`02d13e84`](https://github.com/marigold-ui/marigold/commit/02d13e84a27ac075587f7278c8c858aeee884f64) Thanks [@sebald](https://github.com/sebald)! - feat: Support for `:focus-visible` and `:selected` pseudos

* [#2048](https://github.com/marigold-ui/marigold/pull/2048) [`2ab80ae6`](https://github.com/marigold-ui/marigold/commit/2ab80ae677be0785cfa6e2bdf9f7ff2f3d38baec) Thanks [@sebald](https://github.com/sebald)! - refa: `<Select>`

- [#2063](https://github.com/marigold-ui/marigold/pull/2063) [`f5128944`](https://github.com/marigold-ui/marigold/commit/f512894439dff2b5769fe2e5aa23f61a28b3d14e) Thanks [@sebald](https://github.com/sebald)! - feat: Add shorthands for group selectors

* [#2056](https://github.com/marigold-ui/marigold/pull/2056) [`3abbc813`](https://github.com/marigold-ui/marigold/commit/3abbc8130c8b5156f3ca62f237dd59278354eb7c) Thanks [@sebald](https://github.com/sebald)! - feat: Introduce `<NumberFields>`

### Patch Changes

- Updated dependencies [[`02d13e84`](https://github.com/marigold-ui/marigold/commit/02d13e84a27ac075587f7278c8c858aeee884f64)]:
  - @marigold/types@0.5.0

## 1.0.0-beta.0

### Minor Changes

- [#2041](https://github.com/marigold-ui/marigold/pull/2041) [`02d13e84`](https://github.com/marigold-ui/marigold/commit/02d13e84a27ac075587f7278c8c858aeee884f64) Thanks [@sebald](https://github.com/sebald)! - feat: Support for `:focus-visible` and `:selected` pseudos

* [#2048](https://github.com/marigold-ui/marigold/pull/2048) [`2ab80ae6`](https://github.com/marigold-ui/marigold/commit/2ab80ae677be0785cfa6e2bdf9f7ff2f3d38baec) Thanks [@sebald](https://github.com/sebald)! - refa: `<Select>`

- [#2063](https://github.com/marigold-ui/marigold/pull/2063) [`f5128944`](https://github.com/marigold-ui/marigold/commit/f512894439dff2b5769fe2e5aa23f61a28b3d14e) Thanks [@sebald](https://github.com/sebald)! - feat: Add shorthands for group selectors

* [#2056](https://github.com/marigold-ui/marigold/pull/2056) [`3abbc813`](https://github.com/marigold-ui/marigold/commit/3abbc8130c8b5156f3ca62f237dd59278354eb7c) Thanks [@sebald](https://github.com/sebald)! - feat: Introduce `<NumberFields>`

### Patch Changes

- Updated dependencies [[`02d13e84`](https://github.com/marigold-ui/marigold/commit/02d13e84a27ac075587f7278c8c858aeee884f64)]:
  - @marigold/types@0.5.0-beta.0

## 0.9.0

### Patch Changes

- [#1979](https://github.com/marigold-ui/marigold/pull/1979) [`424f1705`](https://github.com/marigold-ui/marigold/commit/424f1705159d7a03dce368adadbae152acc80687) Thanks [@sebald](https://github.com/sebald)! - feat: transform state to corresponding css selector and data-attr

* [#1972](https://github.com/marigold-ui/marigold/pull/1972) [`dbc55934`](https://github.com/marigold-ui/marigold/commit/dbc55934775a6c2362525f0078ecf1595475ddc8) Thanks [@sebald](https://github.com/sebald)! - feat: introduce `useComponentStyles` hook

- [#1994](https://github.com/marigold-ui/marigold/pull/1994) [`3dff2282`](https://github.com/marigold-ui/marigold/commit/3dff2282b75ca91547f478f3305b138d1d409670) Thanks [@sarahgm](https://github.com/sarahgm)! - Refa: card-styles-structur

* [#1988](https://github.com/marigold-ui/marigold/pull/1988) [`7c1129dc`](https://github.com/marigold-ui/marigold/commit/7c1129dc140d435e5312f80a57fd48f8498c33ee) Thanks [@sarahgm](https://github.com/sarahgm)! - refa: Field Component restructure

* Updated dependencies [[`7c1129dc`](https://github.com/marigold-ui/marigold/commit/7c1129dc140d435e5312f80a57fd48f8498c33ee)]:
  - @marigold/types@0.4.1

## 0.8.0

### Minor Changes

- [#1935](https://github.com/marigold-ui/marigold/pull/1935) [`382ac6cc`](https://github.com/marigold-ui/marigold/commit/382ac6cca1865d033ba601ad269247f26ee0a13e) Thanks [@ti10le](https://github.com/ti10le)! - feat(comp): improve SVG to handle width and height prop

* [#1915](https://github.com/marigold-ui/marigold/pull/1915) [`2f45aa5d`](https://github.com/marigold-ui/marigold/commit/2f45aa5d236f861ab8187a4a574a7113d6c1f1b8) Thanks [@sebald](https://github.com/sebald)! - feat(system): theme getter

- [#1919](https://github.com/marigold-ui/marigold/pull/1919) [`5319745c`](https://github.com/marigold-ui/marigold/commit/5319745cbc20919a423dda49f4fb8ac4608009e1) Thanks [@sebald](https://github.com/sebald)! - feat: SVG supports size token from theme

## 0.7.0

## 0.6.0

### Minor Changes

- [#1817](https://github.com/marigold-ui/marigold/pull/1817) [`4cc0ad3b`](https://github.com/marigold-ui/marigold/commit/4cc0ad3b85b993e01b4d85b6f30b1a81cdee2351) Thanks [@sebald](https://github.com/sebald)! - feat(system): Add textSizeAdjust to globals

* [#1842](https://github.com/marigold-ui/marigold/pull/1842) [`e053b7b9`](https://github.com/marigold-ui/marigold/commit/e053b7b903f02c56cf10e6b9aecbedd29399895d) Thanks [@ti10le](https://github.com/ti10le)! - feat: extend svg fill prop to handle theme color

### Patch Changes

- [#1809](https://github.com/marigold-ui/marigold/pull/1809) [`539d4198`](https://github.com/marigold-ui/marigold/commit/539d41987118db125ee37a4a83231335ea15830a) Thanks [@sebald](https://github.com/sebald)! - feat(create-theme): Introduce helper package to create themes with sensible defaults

## 0.5.1

### Patch Changes

- [#1795](https://github.com/marigold-ui/marigold/pull/1795) [`a178eafe`](https://github.com/marigold-ui/marigold/commit/a178eafe8c8380ee23b4587d953ee52b231414ff) Thanks [@ti10le](https://github.com/ti10le)! - refa: use interface instead of type

## 0.5.0

### Minor Changes

- [#1723](https://github.com/marigold-ui/marigold/pull/1723) [`5936de75`](https://github.com/marigold-ui/marigold/commit/5936de75e5a0134584438117c53c5edfe15c6c5d) Thanks [@sebald](https://github.com/sebald)! - feat(system): add hook that allows to use values based on screen size

## 0.4.0

### Minor Changes

- [`f9526234`](https://github.com/marigold-ui/marigold/commit/f9526234257a149b12c14191a524691470da3942) Thanks [@sebald](https://github.com/sebald)! - chore: Use `tsup` to build packages

* [`f9526234`](https://github.com/marigold-ui/marigold/commit/f9526234257a149b12c14191a524691470da3942) Thanks [@sebald](https://github.com/sebald)! - Improved size in node_modules

### Patch Changes

- Updated dependencies [[`f9526234`](https://github.com/marigold-ui/marigold/commit/f9526234257a149b12c14191a524691470da3942)]:
  - @marigold/types@0.4.0

## 0.3.1

### Patch Changes

- [#1676](https://github.com/marigold-ui/marigold/pull/1676) [`379041bc`](https://github.com/marigold-ui/marigold/commit/379041bc7d4502bca98029a95afe43ce693222cd) Thanks [@ti10le](https://github.com/ti10le)! - remove the last mdx stories

## 0.3.0

### Minor Changes

- [#1163](https://github.com/marigold-ui/marigold/pull/1163) [`51af6693`](https://github.com/marigold-ui/marigold/commit/51af669330fd52e4e31fe5ad71d2b202ab8d2231) Thanks [@sebald](https://github.com/sebald)! - feat(system): Expose helper to transpile style object

### Patch Changes

- [#1549](https://github.com/marigold-ui/marigold/pull/1549) [`c030aa85`](https://github.com/marigold-ui/marigold/commit/c030aa85156356c294bafe9831024f6b6f2ce4db) Thanks [@sebald](https://github.com/sebald)! - refa: use emotion's theme function in `<Element>`

* [#1515](https://github.com/marigold-ui/marigold/pull/1515) [`8eda245f`](https://github.com/marigold-ui/marigold/commit/8eda245f01a918fcdaa9f0ac211889ed869aa375) Thanks [@sebald](https://github.com/sebald)! - feat: add normalization for body and html & fix emotion leak

- [#1491](https://github.com/marigold-ui/marigold/pull/1491) [`5a04de11`](https://github.com/marigold-ui/marigold/commit/5a04de110637d004f5824679697ee4d6a90eaf34) Thanks [@ti10le](https://github.com/ti10le)! - remove useStyles from Element

* [#1440](https://github.com/marigold-ui/marigold/pull/1440) [`c1da52c0`](https://github.com/marigold-ui/marigold/commit/c1da52c0f035b141608fd606e6ba3bc2b5482dc1) Thanks [@ti10le](https://github.com/ti10le)! - feature: use Element in Box + necessary fix changes

- [#1591](https://github.com/marigold-ui/marigold/pull/1591) [`1448ddca`](https://github.com/marigold-ui/marigold/commit/1448ddcaa0f647f48b018fa74a8686af30eccc53) Thanks [@sebald](https://github.com/sebald)! - feat(jest): Improve snapshot readability

* [#1514](https://github.com/marigold-ui/marigold/pull/1514) [`5107b943`](https://github.com/marigold-ui/marigold/commit/5107b943cb3085eb3137d84e79966acad6173a26) Thanks [@sebald](https://github.com/sebald)! - feat(system): Use emotion's context

- [#1647](https://github.com/marigold-ui/marigold/pull/1647) [`cd3a0d3e`](https://github.com/marigold-ui/marigold/commit/cd3a0d3edb3f2ddc1f561e8007e1c20000f7855a) Thanks [@ti10le](https://github.com/ti10le)! - feat: conditional function to allow state props in variants

* [#1230](https://github.com/marigold-ui/marigold/pull/1230) [`ebd6e26f`](https://github.com/marigold-ui/marigold/commit/ebd6e26f71f675b98b663bc45c6a2d5badddcd47) Thanks [@viktoria-schwarz](https://github.com/viktoria-schwarz)! - feat: add GlobalStyles via theme

- [#1563](https://github.com/marigold-ui/marigold/pull/1563) [`6e485f5a`](https://github.com/marigold-ui/marigold/commit/6e485f5a8800094fe54c075a2b21f8abe726b3cd) Thanks [@sebald](https://github.com/sebald)! - feat: Introduce a `Theme` with all available scales

* [#1620](https://github.com/marigold-ui/marigold/pull/1620) [`80a2abe5`](https://github.com/marigold-ui/marigold/commit/80a2abe5804ba2c5a48cc6b05211245c37baf266) Thanks [@ti10le](https://github.com/ti10le)! - feat(comp): extend Box to handle \_\_default variants

- [#1579](https://github.com/marigold-ui/marigold/pull/1579) [`e13e3cc1`](https://github.com/marigold-ui/marigold/commit/e13e3cc1fc66b261209973b1fc90eb48117076e9) Thanks [@ti10le](https://github.com/ti10le)! - feat: remove Heading from marigold

* [#1622](https://github.com/marigold-ui/marigold/pull/1622) [`1829cf17`](https://github.com/marigold-ui/marigold/commit/1829cf17e16c574e5577b3e1709c34dc7ed4faaf) Thanks [@ti10le](https://github.com/ti10le)! - feat(comp): change Card default variant

- [#1501](https://github.com/marigold-ui/marigold/pull/1501) [`1c1f8648`](https://github.com/marigold-ui/marigold/commit/1c1f864820a060214406ef711f4ed873746c16c4) Thanks [@ti10le](https://github.com/ti10le)! - feat(storybook): remove use styles stories

* [#1190](https://github.com/marigold-ui/marigold/pull/1190) [`a00b7eb9`](https://github.com/marigold-ui/marigold/commit/a00b7eb971131634414d3912d059fb505bb7a370) Thanks [@sebald](https://github.com/sebald)! - fix(system): List reset should not remove the enumeration

- [#1499](https://github.com/marigold-ui/marigold/pull/1499) [`ec5baf85`](https://github.com/marigold-ui/marigold/commit/ec5baf85a9a0f82a4fca5bbd1e1680316c186593) Thanks [@sebald](https://github.com/sebald)! - feat: Update and simplify normalization

* [#1652](https://github.com/marigold-ui/marigold/pull/1652) [`0bb8f19e`](https://github.com/marigold-ui/marigold/commit/0bb8f19ebdec0e2f9dc3f6164f4373cac5c10880) Thanks [@sebald](https://github.com/sebald)! - refa(system): Groupt variant related fns in own file

- [#1436](https://github.com/marigold-ui/marigold/pull/1436) [`c4ae5c5c`](https://github.com/marigold-ui/marigold/commit/c4ae5c5ca442f93034ff8f4c70adc295547951d4) Thanks [@ti10le](https://github.com/ti10le)! - create Element component + normalize file

* [#1508](https://github.com/marigold-ui/marigold/pull/1508) [`a1ef2108`](https://github.com/marigold-ui/marigold/commit/a1ef2108dd6c8e6838b517dd58c82d38e71dae2b) Thanks [@sebald](https://github.com/sebald)! - feat: Add default styling to `<Element>`

- [#1621](https://github.com/marigold-ui/marigold/pull/1621) [`2f7b936f`](https://github.com/marigold-ui/marigold/commit/2f7b936f5b07eade00a51cb138c3c492f1e08c9d) Thanks [@ti10le](https://github.com/ti10le)! - feat(comp): change Badge default variant

* [#1550](https://github.com/marigold-ui/marigold/pull/1550) [`846eb640`](https://github.com/marigold-ui/marigold/commit/846eb640ad035c7f3410b4a8a451f8de56e62339) Thanks [@sebald](https://github.com/sebald)! - feat: Merge `<Box>` and `<Element>`

- [#1614](https://github.com/marigold-ui/marigold/pull/1614) [`5d63cd9c`](https://github.com/marigold-ui/marigold/commit/5d63cd9c14578787083c82c85d93bbd2ff0efac6) Thanks [@ti10le](https://github.com/ti10le)! - remove all purple color things
