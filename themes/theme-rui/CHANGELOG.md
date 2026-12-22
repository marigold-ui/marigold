# @marigold/theme-rui

## 7.0.0-beta.2

### Major Changes

- f56bafc: refactor(DST-1828): remove the `disabled-border` token

  `--color-disabled-border` and its utilities (`border-disabled-border`, `bg-disabled-border` and the rest) are removed. Use `control-edge-disabled` instead.

  The token was an opaque charcoal-300, the same step as the `selected` fill, so an edge drawn with it disappeared on a picked row (1.00:1) and was weak on the page ground (1.38:1). Nothing in Marigold read it any more. `control-edge-disabled` holds 1.53:1 to 1.57:1 on surface, page and `selected`.

### Minor Changes

- 83d3e3a: feat(DST-1983): importing the theme makes its `variant` and `size` values show up as suggestions

  `@marigold/theme-rui` now declares its values for the `variant` and `size` props of `@marigold/components`. They load automatically when you import the theme or `@marigold/theme-rui/appearances`. `Table`, for example, now suggests `admin` and `master` too, and `ButtonGroup`, `Link`, `List` and `Switch` suggest values where they took any string before.

- 83d3e3a: feat(DST-2057): add `DataList` for label and value pairs

  `DataList` shows facts about one record, such as a plan, a date or an amount, as real `<dl>`, `<dt>` and `<dd>` elements, so screen readers announce each label with its value. Write each pair as a `DataList.Item` holding a `DataList.Label` and one or more `DataList.Value`s. By default the label sits beside the value and values are pushed to the end of the row. `orientation="vertical"` puts the label above the value and lays the items out in columns, and `alignValue="left"` starts values right after the label column. The label column sizes itself to the widest label, up to a maximum, and longer labels wrap. Wrap several lists in `DataList.Group` to line up their label columns, and end a breakdown with `variant="total"` on its last item to set the total apart. `size="large"` turns values into key figures, for example a row of KPIs in a vertical list with a line between the columns. The component has no surface of its own, so put it in a `Panel` or another container. It needs this version of `@marigold/theme-rui`, so update both packages together.

  `Text` gets two new variants, `positive` and `negative`, for a change that is good or bad, such as "+9.4%" next to a key figure. They color an icon inside, such as an arrow for the direction, with the existing success and destructive accent colors, and leave the text itself readable. Render them with `as="span"`, because they are made to sit inside a line of text. Add "improvement" or "decline" for screen readers with `VisuallyHidden`, because color alone doesn't say which it is.

- 83d3e3a: feat(DST-766): add a `<Skeleton>` placeholder for content that is still loading

  `<Skeleton>` draws a pulsing shape where content will appear, so a page keeps its layout during the first load. Pick what it stands in for with `variant`: `text` (the default), `label`, `description`, `title`, `field`, `button`, `badge` or `tag`. Each variant takes that component's size from the theme, and `size="small"` or `size="large"` matches the button sizes. `width` (a spacing-scale value, a fraction or `"full"`) and `height` override the size, and `variant="rounded"` draws round images. Arrange several to mirror the content they stand in for, for example a card or a form. A table draws its own skeleton rows, so use `skeletonRowCount` on `<Table.Body>` instead.

  A skeleton is always hidden from screen readers. Announce the load once for the whole region instead: `loading` on a `<Table>` does this already, elsewhere add one status message. All skeletons on a page pulse in step, also ones that appear later, and the pulse stops when reduced motion is requested.

  If your app has its own skeleton component, you can replace it with this one. The docs page covers when to use a skeleton instead of a `<Loader>`, and the Loading States pattern now includes skeletons.

### Patch Changes

- 83d3e3a: fix(DST-1983): `<Popover>` suggests the `size` values of the theme you use

  `size` on `<Popover>` no longer carries a fixed list of values. It is typed from the new `PopoverSizes` interface, which `@marigold/theme-rui` fills with `small`, `medium`, `large` and `fit`. Declare your own values on `PopoverSizes` to get suggestions for them. Any other string still typechecks.

- 83d3e3a: fix(DST-2073): disabled tree rows no longer give their expand button a grey box

  A `Table` row that is disabled with `disabledBehavior="all"` disables its expand button as well. That button has no background, and disabled it now keeps none: the caret only fades, like a disabled ghost `Button`.

- Updated dependencies [83d3e3a]
- Updated dependencies [83d3e3a]
- Updated dependencies [83d3e3a]
- Updated dependencies [83d3e3a]
- Updated dependencies [83d3e3a]
- Updated dependencies [83d3e3a]
- Updated dependencies [83d3e3a]
- Updated dependencies [83d3e3a]
- Updated dependencies [b100133]
  - @marigold/components@19.0.0-beta.2
  - @marigold/system@19.0.0-beta.2

## 7.0.0-beta.1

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

- 080a4d4: feat(DST-2041): lay out two-line CommandPalette rows with trailing content

  A long label in a CommandPalette row now truncates at the end of its text instead of pushing the row out of the palette. A Badge in the label stays whole. Trailing content, any element in a row without a slot, sits at the end of the row. The icon and the trailing content line up with the label, and the description goes below them. Rows without a description keep their height.

### Patch Changes

- 2aef241: fix(DST-1615): scroll a `ToggleButton.Group` instead of overflowing narrow screens

  When the buttons of a `ToggleButton.Group` don't fit, the group stays as wide as its container and the buttons scroll horizontally inside it, with a fade at the edge that has more buttons. Moving focus with the arrow keys scrolls the focused button into view, and a vertical mouse wheel scrolls the row. Groups that fit look the same as before.

  The keyboard focus ring of a button inside a group now lines up with the group's border, so the scrolling group can't cut it off. A standalone `ToggleButton` keeps its current focus ring. Nothing changes in the component API or the rendered markup.

- 027dae8: style(DST-1995): unselected `SegmentedControl` options meet WCAG AA contrast

  Unselected options on the default track now use `text-secondary-bold`, so their labels reach at least 4.7:1 on every page background instead of 3.1–3.9:1. The ghost variant has no track and keeps `text-secondary`.

- 0ebd73f: fix(DST-2035): TopNavigation draws its bottom line inside the bar, so the bar stays `--spacing-topbar` tall

  The line was a `border-b`, which added 1px on top of full-height content. With a `SidebarRail`, whose height is the viewport minus `--spacing-topbar`, the page then scrolled by 1px and the rail sat 1px under the line. The line is now a border on a pseudo-element pinned to the bottom of the bar, so it looks the same as before and stays visible in forced-colors mode (Windows High Contrast). For that, a non-sticky TopNavigation (`sticky={false}`) is now `position: relative`.

- Updated dependencies [2aef241]
- Updated dependencies [3f1fdd1]
- Updated dependencies [4fa2823]
- Updated dependencies [e1c21d5]
- Updated dependencies [fb444fc]
- Updated dependencies [3c3b37e]
- Updated dependencies [adaed2c]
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
  - @marigold/components@19.0.0-beta.1
  - @marigold/system@19.0.0-beta.1

## 7.0.0-beta.0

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

- f46e8fa: style(DSTSUP-337): more space between rail entries, and sidebar group headings in full ink

  Users reported that the sidebar's entries run together and that the group headings in the panel read weaker than the links below them.

  - **Rail:** the entries, including the pinned footer entries, are now 6px apart instead of 2px, using the `tight` spacing token. The tiles and their hover and current fills keep their size, on the collapsed rail too. A rail with many sections is a few pixels taller per entry and starts to scroll sooner.
  - **Group headings:** `Sidebar.GroupLabel` captions now use `foreground` instead of `secondary`, the same ink as the links. Size, weight and the space above them still mark them as headings.

  Rail labels keep their size and colour.

- 1904db5: fix(DSTSUP-339): keep button outlines sharp while pressed, and ease the press

  A pressed primary, secondary or destructive button, or a menu trigger, shrank as a whole. That blurred its 1px outline whenever an edge landed between device pixels and left a light seam between outline and fill, so the button looked cut off. The label still shrinks, but the frame now stays in place and its outline moves inside, so the button reads 1px smaller on every side without blurring. The corners of these buttons and of the action bar also no longer show a faint light seam at rest.

  These surfaces now paint their fill and outline on a `::before` and form their own stacking context.

  The press also no longer jumps. Every button variant now eases into the pressed state in 90ms and back out in 180ms. Nothing to change on your side.

- 1904db5: fix(DSTSUP-339): keep the focus ring of a control in a truncated table cell visible

  In a `Table` with `overflow="truncate"`, or a cell with that override, the cell clipped the top and bottom of the focus ring of a button or link inside it. The ring now shows in full. Cell size and where text truncates are unchanged, and the expand chevron of an expandable row keeps its full click target. Nothing to change on your side.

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
- Updated dependencies [1904db5]
  - @marigold/system@19.0.0-beta.0
  - @marigold/components@19.0.0-beta.0

## 6.5.0

### Minor Changes

- 3f1fdd1: feat(DST-1801): `Accordion` takes `space`, `p`, `px` and `py` for the spacing of every item

  Set spacing once on the root instead of wrapping each panel's children in `Inset` or `Stack`. `space` sets the gap between the children of each `Accordion.Content`, `py` the content's vertical padding, and `px` the horizontal padding of header and content together, so the title stays aligned with the content. `p` takes an inset token and cannot be combined with `px` or `py`. An explicit `px` wins over the inset of a bled container. Without the props, Accordions render as before. The props need this version of `@marigold/theme-rui`, so update both packages together.

  `AccordionProps` is now a type alias instead of an interface, as `CardProps` is, because `p` and `px`/`py` are mutually exclusive. Using it as a type, or spreading it into `<Accordion>`, works as before. Code that declares `interface MyProps extends AccordionProps` needs `type MyProps = AccordionProps & { … }` instead.

- 4fa2823: feat(DST-1864): let a Divider run edge to edge in surface content

  A horizontal `Divider` placed between sections of `Dialog.Content`, `Drawer.Content`, `Tray.Content`, `Card.Content`, `Panel.Content` or `Panel.CollapsibleContent` now reaches the edges of the surface. This works when the divider is a direct child of the content, or of a `Stack` that is a direct child of it, also when both sit inside a full-width or `unstyled` form. Dividers nested deeper, in a `Stack` aligned left, center or right, in a form with a `maxWidth` other than `full`, or in bled content look the same as before.

  Existing dividers pick up the new look without code changes. There is no prop to opt out. To keep a divider inset, wrap it in its own element, for example a `div`. If you removed a divider because it stopped short of the edges, you can put it back.

### Patch Changes

- 2aef241: fix(DST-1615): scroll a `ToggleButton.Group` instead of overflowing narrow screens

  When the buttons of a `ToggleButton.Group` don't fit, the group stays as wide as its container and the buttons scroll horizontally inside it, with a fade at the edge that has more buttons. Moving focus with the arrow keys scrolls the focused button into view, and a vertical mouse wheel scrolls the row. Groups that fit look the same as before.

  The keyboard focus ring of a button inside a group now lines up with the group's border, so the scrolling group can't cut it off. A standalone `ToggleButton` keeps its current focus ring. Nothing changes in the component API or the rendered markup.

- 027dae8: style(DST-1995): unselected `SegmentedControl` options meet WCAG AA contrast

  Unselected options on the default track now use `text-secondary-bold`, so their labels reach at least 4.7:1 on every page background instead of 3.1–3.9:1. The ghost variant has no track and keeps `text-secondary`.

- cd90ada: style(DST-2017): remove stray space below the `Tabs` panel and between wrapped `Page` heading lines

  The `Tabs` panel keeps its top padding but no longer adds 16px below itself, so the gap to the next block is the one the surrounding layout sets. The `Page` title and description use a line height above 1, so their lines no longer touch when they wrap. The gap between a single-line title and its description stays 4px, as before. The header grows by 3px above the title and 3px below the description.

- 0ebd73f: fix(DST-2035): TopNavigation draws its bottom line inside the bar, so the bar stays `--spacing-topbar` tall

  The line was a `border-b`, which added 1px on top of full-height content. With a `SidebarRail`, whose height is the viewport minus `--spacing-topbar`, the page then scrolled by 1px and the rail sat 1px under the line. The line is now a border on a pseudo-element pinned to the bottom of the bar, so it looks the same as before and stays visible in forced-colors mode (Windows High Contrast). For that, a non-sticky TopNavigation (`sticky={false}`) is now `position: relative`.

- f76b344: fix(DST-2043): keep a Badge label on one line

  A Badge with a label of more than one word no longer wraps onto a second line inside the pill when its container is narrow. The label now stays on one line, so a Badge wider than its container overflows the container instead of growing taller.

- 158aff5: fix(DST-2056): stop disabled ghost buttons from showing a grey box

  A ghost button has no background, but when it was disabled or pending it got the grey fill of every other disabled button. A column of disabled row menus turned into a stack of grey squares. Disabled and pending ghost buttons now stay without a background and only dim their label and icon. This covers the ghost and destructive-ghost `Button` and `LinkButton`, the `ActionMenu` and ghost `Menu` triggers, the link `Button` and `LinkButton`, the month buttons of the `Calendar`, and the unusable Previous/Next and placeholder page buttons of `Pagination`. The other variants keep their disabled fill.

- 509dc48: fix(DST-2061): icons inside a `Tabs.Item` are sized to 16px

  An icon placed directly in a tab no longer renders at its default 24px. Like in `Button`, the theme now sets the size, so a size you set on the icon yourself is overridden. Remove any `className="size-4"` workaround. Icons inside a nested component, such as a `Badge`, keep their own size.

- a1632d8: fix(DST-2067): centre a Table's action bar in the visible width while the table scrolls sideways

  The bar used to centre on the full table, so on a narrow screen it started partly out of view and moved with the columns. It now sits in the middle of what the reader can see and stays there while the columns scroll. A bar wider than that space scrolls its own actions. It sits closer together while the table scrolls, so more of the actions show.

  In any `<ActionBar>` too narrow for its actions, you can now scroll to all of them. The first ones used to be cut off.

- Updated dependencies [2aef241]
- Updated dependencies [3f1fdd1]
- Updated dependencies [4fa2823]
- Updated dependencies [fb444fc]
- Updated dependencies [3c3b37e]
- Updated dependencies [52a8d98]
- Updated dependencies [99d4a5c]
- Updated dependencies [3950e5f]
- Updated dependencies [45f5af0]
- Updated dependencies [8648034]
- Updated dependencies [297b4ac]
- Updated dependencies [ca67814]
- Updated dependencies [0ebd73f]
- Updated dependencies [cdceea2]
- Updated dependencies [6a29db8]
- Updated dependencies [e834846]
- Updated dependencies [d92a084]
- Updated dependencies [a1632d8]
- Updated dependencies [673b952]
- Updated dependencies [c74bd79]
  - @marigold/components@18.8.0
  - @marigold/system@18.8.0

## 6.4.2

### Patch Changes

- Updated dependencies [aa416f0]
  - @marigold/components@18.7.0
  - @marigold/system@18.7.0

## 6.4.1

### Patch Changes

- f46e8fa: style(DSTSUP-337): more space between rail entries, and sidebar group headings in full ink

  Users reported that the sidebar's entries run together and that the group headings in the panel read weaker than the links below them.

  - **Rail:** the entries, including the pinned footer entries, are now 6px apart instead of 2px, using the `tight` spacing token. The tiles and their hover and current fills keep their size, on the collapsed rail too. A rail with many sections is a few pixels taller per entry and starts to scroll sooner.
  - **Group headings:** `Sidebar.GroupLabel` captions now use `foreground` instead of `secondary`, the same ink as the links. Size, weight and the space above them still mark them as headings.

  Rail labels keep their size and colour.

- 1904db5: fix(DSTSUP-339): keep button outlines sharp while pressed, and ease the press

  A pressed primary, secondary or destructive button, or a menu trigger, shrank as a whole. That blurred its 1px outline whenever an edge landed between device pixels and left a light seam between outline and fill, so the button looked cut off. The label still shrinks, but the frame now stays in place and its outline moves inside, so the button reads 1px smaller on every side without blurring. The corners of these buttons and of the action bar also no longer show a faint light seam at rest.

  These surfaces now paint their fill and outline on a `::before` and form their own stacking context.

  The press also no longer jumps. Every button variant now eases into the pressed state in 90ms and back out in 180ms. Nothing to change on your side.

- 1904db5: fix(DSTSUP-339): keep the focus ring of a control in a truncated table cell visible

  In a `Table` with `overflow="truncate"`, or a cell with that override, the cell clipped the top and bottom of the focus ring of a button or link inside it. The ring now shows in full. Cell size and where text truncates are unchanged, and the expand chevron of an expandable row keeps its full click target. Nothing to change on your side.

- Updated dependencies [3244580]
- Updated dependencies [1904db5]
  - @marigold/components@18.6.0
  - @marigold/system@18.6.0

## 6.4.0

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

- 898ad53: style(DST-1662): Table, ListView, SelectList and ghost SegmentedControl show a keyboard focus ring with at least 3:1 contrast

  Focused table rows, cells and column headers, ListView rows, SelectList options and ghost SegmentedControl segments used a half-opacity ring that measured about 2:1 against its background. They now use the full-opacity `ui-state-focus-item` ring, which reaches at least 3:1 on rest, hover and selected backgrounds.

  In Windows High Contrast and other forced-colors modes, focused rows, list items, tabs, menu items, table cells and ghost segments now show an outline. Their focus ring had been invisible there since v18.

- 36e9ad5: style(DST-2001): Stepper shows progress in neutral colours instead of success green

  A completed step is now a filled check in the primary colour, with a primary connector after it, so plain progress no longer reads as a success message. Connectors are a slightly thicker line with rounded ends. The current step is an outlined marker with a bold label. Disabled steps use the disabled colours, and every step that cannot be clicked shows a not-allowed cursor on hover.

  A step in both `completedKeys` and `disabledKeys` used to show its number and was announced only as "not available". It now shows the check and is announced as "completed, not available". It still cannot be clicked and its connector stays unfilled.

  The Stepper docs put Back on the far left and Continue on the far right in the multi-step form examples, without icons, and end on a "Place order" button that confirms the order. The Button page no longer lists wizards under right-to-left button order.

  Nothing to change in your code.

- Updated dependencies [04f4206]
- Updated dependencies [04f4206]
- Updated dependencies [923cef8]
- Updated dependencies [05e61f3]
- Updated dependencies [36e9ad5]
- Updated dependencies [224aca7]
- Updated dependencies [4c5665a]
- Updated dependencies [47f2879]
- Updated dependencies [fb9256b]
  - @marigold/components@18.5.0
  - @marigold/system@18.5.0

## 6.3.0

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

- 2588208: fix(DSTSUP-294): give read-only Checkbox, Radio and Switch a look of their own

  A read-only Checkbox, Radio or Switch used to be pixel for pixel an editable one. Its read-only state only turned off the hover edge and set `cursor-default`, so at rest the only way to find out a control could not be changed was to click it and watch nothing happen. `disabled` was no substitute: a disabled checked box draws its mark at about 2:1, and a disabled control cannot be focused, so people using a screen reader could not reach its value either.

  All three now paint their read-only state by **dropping the fill** rather than lightening it, which is how Carbon and Salt draw theirs. A quieter fill was tried first and read as a variant instead of a state.

  - **Checked, indeterminate, selected:** the box keeps its resting edge and loses its fill, and the mark paints `foreground` at about 17:1 instead of `selected-bold-foreground` on a dark ground. The outline against an editable control's solid `selected-bold` fill is the difference you see at a glance, and the value stays the most legible thing in the box.
  - **Switch, on and off:** the track empties in both positions and keeps the 2px rim it was already reserving for the thumb inset. With no track fill left to carry the value, the thumb paints `foreground`, so the position still reads at about 17:1.
  - **Unchecked, unselected:** unchanged. An empty box draws nothing but its edge, and read-only has no reason to repaint it. What tells it apart from an editable box is the missing hover and `cursor-default`, as before.
  - **Interaction:** no hover change and `cursor-default`, as before. The focus ring stays, because a read-only control is still focusable and still announces `aria-readonly`.

  No new token. An earlier iteration of this change added `--color-selected-readonly` and it is gone again, since the read-only state now reaches for `surface`, `control-edge` and `foreground`, which every theme already defines.

### Patch Changes

- 3b04f93: style(DST-1903): give the link Button variant room around its focus ring

  The `link` Button variant had no padding, so the focus ring `ui-state-focus` draws since DST-1733 sat directly on the label. It now has 4px of padding that a matching negative margin takes back, so the ring clears the text and the label stays where it was.

- 0da7449: style(DST-1905, DSTSUP-323): separate Sidebar groups with a wider gap and a caption that reads as a heading

  Groups in a long sidebar navigation now read as groups instead of one continuous list, and their labels stand apart from the rows below them.

  **Current:** a group label sat 16px below the previous row, about half a row's height, and was set in 11px bold uppercase with wide letter spacing. Once a navigation outgrew the screen, the groups ran together and every label drew the eye.

  **New:** a group label sits 24px below the previous row and is set in 12px semibold grey, in sentence case. Navigation rows now use the full text color instead of a slightly lighter one, so a label reads as a heading for its group and not as one more row, even when it shares a word with the first item, as "Module" does with "Modulbibliothek". The active row keeps its highlight and medium weight, and hovering a row now only fills its background. A label at the top of a list keeps its alignment with the text of the first item.

  The section panel of `Sidebar.Rail` uses the same group label and rows, and changes with them. Nothing changes in the component API. If you passed uppercase text to `Sidebar.GroupLabel` to match the old look, switch it to sentence case.

- 33c9960: style(DST-1954): add an alpha scale and make Keyboard key caps translucent

  The theme now has a five-step alpha scale (`--alpha-50` to `--alpha-400`: 5, 10, 14, 26 and 45%) for translucent edges, washes and veils. The ghost hover, `border`, `control-border` and the overlay backdrop read from it and look exactly as before.

  The `Keyboard` key cap takes its border and fill from its text colour instead of an opaque fill, so it blends into a highlighted or coloured row instead of showing as a white box.

  Key caps also inherit the surrounding font now. Before, they showed in the browser's monospace font.

- 8ea74cc: fix(DSTSUP-303): align Menu item labels when only some items have an icon

  Menu and ActionMenu items now share one set of columns. When any item has a leading icon, or is a `master` or `admin` item, every label in the menu starts at the same position, including items inside sections. Items whose text is a plain string, not wrapped in `TextValue`, also land in the label column now. A menu without any icons keeps its compact layout, and selection menus look the same as before.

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

- c5efe3c: fix(DST-1948): give a drilled-in Sidebar level a real heading

  The section name beside the back button is now a heading (an `h2` in a plain sidebar) instead of the button's label, so screen-reader heading navigation finds it on mobile and desktop. The back button keeps its "Back to …" name and still covers the whole row, and the level's region is named by the heading. Headings inside a nav now step down from the heading they sit under. Group labels on a drilled-in level move to level 3, under the section heading. In the desktop `Sidebar.Rail` panel, the nav's group labels and drill-down headings start at level 3, under the panel title. Nothing changes visually.

  For custom themes: the `backButton` slot now styles the back row, which holds the chevron `button` and the heading (`[data-slot=title]`). The row is not focusable, so move `focus-visible:` styles to `has-[:focus-visible]:` and reset the button's outline with `[&>button]:outline-none`, and point `span` selectors at `button` or `[data-slot=title]`. Until then the button keeps the browser's focus ring.

- Updated dependencies [110732b]
- Updated dependencies [0154b3a]
- Updated dependencies [3e3de96]
- Updated dependencies [94fcae4]
- Updated dependencies [9160448]
- Updated dependencies [9160448]
- Updated dependencies [a7bacf0]
- Updated dependencies [183d72c]
- Updated dependencies [3e77b24]
- Updated dependencies [c59fdc4]
- Updated dependencies [89e5b05]
- Updated dependencies [becef91]
- Updated dependencies [9882690]
- Updated dependencies [c5efe3c]
- Updated dependencies [a98043e]
  - @marigold/components@18.4.0
  - @marigold/system@18.4.0

## 6.2.2

### Patch Changes

- c41a890: fix(DST-1616): stop Drawer and Toast losing their edges at 320px

  Both surfaces lost an edge at the smallest supported width, for two unrelated reasons.

  - **Drawer.** Below `sm` the Drawer renders as a full-screen modal, so its surface is flush with every viewport edge. It kept its `rounded-xl` corners there, which notched the four viewport corners and read as a cut-off edge. The radius is now dropped for that full-bleed variant, and kept everywhere else.
  - **Reserved scrollbar gutter.** The preflight reserves the scrollbar gutter on `html` so content does not reflow. Chrome subtracts that gutter from the initial containing block and from `100vw`, so with classic scrollbars a full-bleed `fixed inset-0` overlay stopped 15px short of the right viewport edge: the mobile Drawer was 305px wide at 320px, with its dividers ending short of the edge. The gutter is now given up below `sm`, where touch devices have no gutter to lose and the reflow it prevents costs less than the missing edge.
  - **Toast.** A toast region is anchored by a single inset (`bottom-4 right-4`), so its width is shrink-to-fit against all the space up to the opposite viewport edge. A toast wider than that space filled it and sat flush against the unanchored side: at 320px the default `bottom-right` region spanned 0 to 304 instead of 16 to 304. The corner regions are now capped at the viewport minus both insets, so the margin stays symmetric. Nothing changes above 416px, where the existing `max-w-sm` is the narrower bound.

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

- c60cb28: fix(DSTSUP-287): show Dialog dividers only where the content is cut off

  The divider under the Dialog title and the divider above `Dialog.Actions` now follow the same rule: each one shows only where the content is cut off by scrolling. Before, the title divider faded in once the content scrolled, but the actions divider was always shown, so a dialog that fit its content had a line above the actions and none under the title. Content that fits now shows no dividers. A fullscreen dialog always shows both, because it often scrolls an inner region, such as a table, which the dividers cannot detect. In browsers without scroll-driven animations (Firefox today), both dividers are always shown.

  A dialog with only a title and actions has no divider, a `ConfirmationDialog` without `children` no longer leaves a blank band, and a dialog without a title has no divider at its top edge. A bare `Dialog.Title` and a `Dialog.Header` now space the title the same way.

  Both dividers are scroll-revealed seams again: the title keeps `ui-scroll-seam-header` and `Dialog.Actions` now uses `ui-scroll-seam-footer`, like the Sidebar footer. `ui-scroll-seam-header` honors `--seam-fallback-color` like the footer seam. The header, content and actions of Dialog, Drawer and Tray carry a `data-slot` attribute (`header`, `content`, `actions`).

- e08584c: fix(Menu): make the trigger match ghost buttons inside button containers

  A labelled `Menu` in an `ActionBar` did not look or hover like the `Button`s next to it. Two things were off.

  The trigger's `ghost` variant hovered with the opaque `ui-state-hover`, a light fill with dark text, while a ghost `Button` uses the translucent `ui-state-hover-ghost`. On the dark ActionBar the trigger lit up as a light block. It now uses `ui-state-hover-ghost` as well.

  The trigger also ignored the context that button containers pass to their buttons, so it kept the default look unless `variant="ghost"` was set by hand. It now takes that context like `Button` and `ActionMenu` do: the `ghost` variant, the size, the disabled state and the container's placement class reach it inside `ActionBar`, `ButtonGroup`, `Panel.Header`, `Accordion` header actions, `SelectList` and `ListView`. A `variant` or `size` set on the `Menu` still wins. The trigger only has a `default` and a `ghost` look, so any other variant a container passes down, such as the `secondary` a `ButtonGroup` uses, keeps the default look.

- 117f12f: fix(DSTSUP-290): keep a gap between the header text and the actions in Panel and Page

  A `Panel.Header` or `Page.Header` with actions put no space between its title and description and the actions, so a wrapping description ran flush into the button. The actions now keep a 16px gap at every width. A header without actions is unchanged.

- b3d5ae0: fix(DSTSUP-293): keep long Dialog and Drawer titles clear of the close button

  With `closeButton`, the header now reserves the close button's width plus a gap on its end side, so a long title wraps before the button instead of running under it. Headers without a close button keep their even padding.

- Updated dependencies [5288355]
- Updated dependencies [fa1aa20]
- Updated dependencies [164a8cd]
- Updated dependencies [84c7a60]
- Updated dependencies [43b619c]
- Updated dependencies [c60cb28]
- Updated dependencies [e08584c]
- Updated dependencies [545a06b]
- Updated dependencies [b3d5ae0]
- Updated dependencies [3f4df0f]
  - @marigold/system@18.3.1
  - @marigold/components@18.3.1

## 6.2.1

### Patch Changes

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

- 44533cd: fix(DST-1817): derive the disabled state from the ink so it holds on every background

  A disabled or loading Button on the ActionBar rendered as a near-white pill on the dark bar. `ui-state-disabled` painted a fixed `charcoal-100` fill and a `charcoal-400` label, both calibrated for white. On the `charcoal-900` bar that became the brightest thing on screen, and on the `charcoal-100` page the fill matched the background exactly and disappeared.

  `ui-state-disabled` now derives label, fill and ring from `currentColor`. The label fades relative to the inherited text color, and fill and ring are faint washes of that faded label. The result is dark on light backgrounds and light on dark ones, with no new tokens:

  - **White surfaces** (Panel, Card): the fill matches the previous `charcoal-100` step (1.1:1 against the background).
  - **The page**: disabled controls gain the same faint fill instead of an invisible one.
  - **Dark backgrounds** (ActionBar): no light pill and no light outline. Actions recede into the bar.

  Because the state replaces the element's own color and background, every Button variant looks the same when disabled or loading. The loading spinner follows the label color, so it stays visible on a dark background. `NumberField` steppers and input, and `DateField` segments, inherit the field's disabled look instead of painting their own opaque fill on top of it.

  `ProgressCircle` now draws its arc in the current text color instead of a fixed `foreground` stroke, so a spinner inside a loading Button or a pending Menu item fades with its label. The `inverted` variant is unchanged. The ActionBar now leaves a small gap between its actions, so two adjacent disabled or loading Buttons no longer merge into one pill. Tags inside a disabled `TagField` drop their own opaque fill and sit on the field's wash, so they no longer show as lighter blocks on the page background. The `NumberField` stepper centers its glyph as intended, because a misspelled `place-items-center` class never applied.

- 8bf58b2: fix(DST-1831): inset Accordion header actions in a bled Panel

  Inside `Panel.Content bleed`, the actions passed to `Accordion.Header` now line up with the Panel's horizontal padding instead of sitting flush against its edge. Standalone and non-bled Accordions are unchanged.

- e9324b2: Fix the keyboard focus ring of `Breadcrumbs` and `Tabs`.

  Breadcrumb links, tabs and the tab panel now show the theme's full-contrast inset focus ring. Before, breadcrumb links fell back to the browser's default outline, and tabs showed a faint halo below the 3:1 contrast a focus indicator needs. Both were clipped by their scroll or overflow container.

  The tab panel gains 4px of inline padding, offset by a matching negative margin, so the ring clears its content without moving it. Breadcrumbs' auto-collapse now measures the link padding too, so it collapses at the right width.

- Updated dependencies [ab9b05e]
- Updated dependencies [b67903a]
- Updated dependencies [d6b5d77]
- Updated dependencies [d1b1f15]
- Updated dependencies [947b7a9]
- Updated dependencies [2319875]
- Updated dependencies [ec15520]
- Updated dependencies [e9df73e]
- Updated dependencies [25b45b3]
- Updated dependencies [e9324b2]
- Updated dependencies [f4e2236]
- Updated dependencies [c860eb4]
- Updated dependencies [ce5eaec]
  - @marigold/components@18.3.0
  - @marigold/system@18.3.0

## 6.2.0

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

- 741774f: fix(DST-1640): give the `Sidebar.Rail` an overflow affordance and a footer seam

  When a rail's top-level list outgrew the viewport it scrolled, but nothing except the scrollbar said so, and the pinned footer had no seam against the scrolling list, so the two ran together and the scrollbar ended against a hard footer edge. Two scroll-state-aware cues now sit on top of the scrollbar, and a rail that fits still shows no extra chrome:

  - The list fades its overflowing edges via a new `ui-scroll-mask-y` utility, the block-axis twin of `ui-scroll-mask-x` (already behind `Tabs` and `SegmentedControl`). `scroll-padding` keeps a focused tile clear of the fade so its focus ring is never half-erased.
  - The footer takes the `ui-scroll-seam-*` top hairline the single-column sidebar's footer already had, fading out as the list bottoms out. Being a following sibling of the list is not enough to see its named scroll timeline, so the rail column hoists the name with `ui-scroll-seam-scope`. That scope belongs on the column and no higher: the section panel's `nav` declares the same name, and two declarations in one scope are ambiguous, which kills the animation.

  `ui-scroll-mask-y` differs from the horizontal version in two ways. Its fade defaults narrower (1.25rem), because a row is shorter than a horizontal scroller is wide and 2.5rem would swallow a whole one. And it keeps the scrollbar, where `ui-scroll-mask-x` hides it: a horizontal scrollbar under a row of tabs is unconventional chrome a fade can replace outright, but down the block axis the scrollbar is the conventional affordance and the one a pointer user looks for, so the fade is additive. Pair it with `ui-scrollbar` to theme the scrollbar as usual.

  One caveat, since a mask applies to the whole element: the fade also thins the ends of the scrollbar track. The animation ranges keep the thumb clear of it where it matters (the top fade is 0 exactly when the thumb is at the top), and the narrow default keeps the rest subtle, but it is why the utility wants no border of its own on the masked element.

  Progressive enhancement follows the horizontal version: without scroll-driven animation support (Firefox as of 153) there is no fade, just the scrollbar. The seam now degrades the same way. Its `@supports not` branch pins a hairline on unconditionally, which suits the single-column sidebar, whose nav usually overflows, but not a rail of three to seven sections, which usually fits. Pinning it on there would put a permanent divider under a rail that never scrolls, the one thing a scroll-state-aware affordance exists to avoid. So `ui-scroll-seam-footer` gained a `--seam-fallback-color` hook, and the rail's footer sets it to `transparent`. The cost is that the footer-meets-scrollbar seam stays unfixed in that engine, exactly as it is today. Existing consumers are untouched: leave the property unset and the fallback hairline behaves as before.

  The rail's guidance is unchanged. It is still meant for a small, stable set of sections, and this only makes sure it never looks broken past that, on a short viewport, at high zoom, or with large text.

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

- 455eca2: fix(DST-1665): draw `<ListView>`'s row focus ring inside the row

  A focused row used `ui-state-focus`, which paints a 3px outline outside the border box. Rows are siblings painting in tree order, so the next row down covered the focused row's bottom edge with its own background. The divider did it faintly at rest. A selected neighbour did it across the full width. The ring looked cut off along the bottom.

  The row now uses an inset ring, `inset-ring-2 inset-ring-ring/50`, the same treatment `<SelectList>` applies to its options. An inset ring is painted within the border box, so no sibling can reach it and the four edges read the same weight.

  Selection is what made this systematic rather than occasional, which is why the fix ships here: before this release no `<ListView>` row had a selected background to paint over its neighbour.

  Two related notes. The theme documents `ui-state-focus` as carrying its weight only on something with a border to flip, naming `ui-state-focus-item` for borderless rows instead. That utility is the same inset mechanism at full opacity. This change matches `<SelectList>`'s `/50` for visual parity between the two, and the ring opacity question across both is tracked in DST-1590 and DST-1662.

  Expect a visual diff on every focused `<ListView>` row.

- 455eca2: fix(DST-1665): centre `<SelectList>`'s selection indicator against the text stack

  The `indicator` slot occupied `row-start-1` only, so on a two-line option the radio or checkbox aligned to the label row and sat high against the label-plus-description block. The `action` slot beside it already spanned both rows. The indicator now carries `row-span-2` to match.

  This lands here because `<ListView>` gained the same region in this release and had to pick a rule. Centring against the whole text stack is the one both wrappers now follow, so the two cannot be told apart on this point and neither needs a comment explaining why it differs. The alternative was shipping a divergence plus a ticket to undo it.

  Expect a visual diff on description-bearing options, where the indicator drops by roughly 8px. Single-line options are unchanged, since one row and two rows centre identically.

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

- 4b9631c: feat(DST-889): mark links that open in a new window

  A `<Link>` that opens a new window or tab now shows an external-link icon after its label plus a hidden, localized "opens in a new window" warning (WCAG G201). Targets that stay in the current window (`_self`, `_top`, `_parent`, in any casing) are untouched, and so are links that open nothing: `disabled` ones, ones with no `href`, and `download` ones, where the browser saves the file and ignores `target`.

  `target="_blank"` also defaults `rel` to `noopener`, which your own `rel` still overrides. A named window gets no default `rel`, because `noopener` makes the browser ignore the window name and open a new tab on every click instead of reusing the window. The cost is that a named window keeps a live `window.opener` handle on your page, which browsers still allow for named targets even though they severed it for `_blank`, so don't point one at an origin you don't control.

  **This is automatic and retroactive.** Every existing `target="_blank"` link gains the icon and a longer accessible name, so tests asserting an exact name need updating: `getByRole('link', { name: 'Terms' })` becomes `getByRole('link', { name: 'Terms opens in a new window' })`.

  An `aria-label` replaces a link's content in its accessible name, so the warning is appended to it rather than dropped. With `aria-labelledby` it is referenced by id instead. That also fixes the `master`/`admin` access label, which an `aria-label` used to swallow.

  There is no `external` prop and no opt-out. Deriving from `target` keeps the API unchanged and makes the indicator reliable, since an opt-in prop gets forgotten and a missing icon reads as "this one stays here". If a link should not carry the icon, do not force the new window.

  **Theme:** `master` and `admin` render slightly differently. They coloured every descendant `svg` with the access token, which would have painted the new-tab glyph too, so `AccessIcon` now carries an `access-icon` class for the theme to select instead. `Menu`'s `master` and `admin` items moved to that same selector. Nothing renders differently today, because an access item's only glyph is the access one, but a consumer icon dropped into such an item no longer picks up the access colour. They also placed their icon with `inline-flex items-center gap-1`, which puts a trailing icon beside a wrapped label instead of after its last word. Both icons are now inline and sized in `em`, so they follow `size="small"` instead of staying at 16px.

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

- Updated dependencies [d7cf7e4]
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
  - @marigold/system@18.2.0

## 6.1.0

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

- c7b5c1d: style(DST-1386): give `Checkbox`, `Radio` and `Switch` a hover affordance, and fix the indeterminate `Checkbox`.

  Hovering an unselected `Checkbox` or `Radio` now darkens its border, and hovering an off-state `Switch` darkens its track. These were the only interactive controls in the theme without a hover state, so the hit area DST-1295 widened moved silently under the cursor. Selected, indeterminate, disabled and read-only controls are unchanged on hover — the bold accent already carries those states, and a read-only control should not advertise that it can be changed.

  No new token. `Checkbox` and `Radio` step the alpha on `--color-control-border`, the idiom `ToggleButton` already uses, and the `Switch` steps `--color-control` — which has been alpha-based since DST-1672, so the opaque `--color-control-hover` the ticket originally proposed is not needed. All three land on the same perceived step: a ~1.4× contrast multiplier, matching `ToggleButton`'s.

  On `Checkbox` the hover rule also excludes `focus-visible`. Both declarations set `border-color`, and the hover one compiles to a higher specificity, so without the exclusion hovering a keyboard-focused checkbox would keep the hover border instead of flipping to `--color-ring` — leaving the soft halo as the only marker of focus, which is 2.08:1 on its own and below the 3:1 a focus indicator needs. `Radio` and `Switch` need no such clause: neither flips its border on focus, so there is nothing for hover to outrank.

  The `Switch` tint is a `background-image` rather than a `background-color`. The track keeps the `transition-colors` DST-1436 left it for the toggled state, and `background-image` is not a transitioned property, so hover lands instantly while switching on and off still eases.

  Separately, an indeterminate `Checkbox` now renders the filled box it was always meant to have. Its three state declarations used `group-[indeterminate]`, whose arbitrary-variant syntax takes a selector — the bare word compiled to a type selector for a nonexistent `<indeterminate>` element, so the rules never matched and the box rendered white with a resting border. They now use the `group-indeterminate` variant, which reads the `data-indeterminate` React Aria actually renders.

- 17f9158: fix(DST-1675): treat `collapsed` as axis-less when resolving inset padding

  `resolveInsetAxes` appended an axis suffix to every non-numeric inset token, including `collapsed` — the one token where an axis split is meaningless, since it means "no spacing" on both axes. So `<Panel p="collapsed">` resolved to `var(--spacing-collapsed-x)` rather than `var(--spacing-collapsed)`.

  That variable went undeclared until it was added to `@marigold/theme-rui`, so the declaration was invalid at computed-value time and `padding` fell back to its initial value of `0` — the right answer for the wrong reason. The cost was that every theme implementing this API had to ship three variables that all mean `0` (`--spacing-collapsed`, `-x`, `-y`) to make one documented prop value work, with nothing to tell it so.

  `collapsed` is now recognised as axis-less and passed through unsuffixed, so a theme declares `--spacing-collapsed` only. The same guard is applied to the deliberately-divergent copy of the axis logic in `SelectList`, which had the identical bug on its `p` prop. A new `isAxislessToken` predicate is exported from `@marigold/system` so the concept has one home instead of being inlined at both call sites.

  `isScale` is unchanged: `collapsed` stays non-numeric there, because `createWidthVar`, `createHeightVar` and `createSpacingVar` depend on that classification.

  **Theme:** `--spacing-collapsed-x` and `--spacing-collapsed-y` are removed from `@marigold/theme-rui`. They shipped in `theme-rui` 6.0.0 stable but existed only to satisfy the suffix that is no longer generated — nothing else referenced them, and the documented token has always been `collapsed`.

- 1dfe461: fix(DST-1489): an icon `Button` keeps its square in any flex container.

  `size="icon"` now carries `shrink-0`. An icon button is a fixed square, so in a tight flex row it could previously lose its aspect ratio to make room for a neighbour that won't compress — invisible until its hover fill revealed the squashed box.

  This replaces a `[&>*]:shrink-0` that briefly sat on `ButtonGroup`. Putting it on the control that needs it protects icon buttons everywhere (a `Panel.Header`, a `Table` cell, an `ActionBar`), not only inside a group, and stops `ButtonGroup` pinning children it knows nothing about. Text buttons are unaffected either way: `ui-button-base` sets `whitespace-nowrap`, so their min-content floor is their own label.

- eeb0a29: Fix the `Switch` cursor so it covers the whole control. Hovering the label text
  showed the default arrow instead of the pointer, because `cursor-pointer` sat
  only on the track. Moving it to the container also fixes the disabled and
  read-only cursors, which the track's own rule was overriding.
- f2dff15: fix(DST-1730): drop the duplicated focus z-index from `ToggleButton`'s theme styles.

  `in-[.group]:focus-visible:z-10` sat in both the theme's `button` slot and `ToggleButton` itself.
  Rendered output is unchanged — `cn()` was deduping the pair, which the component's inline class
  snapshots confirm by still passing untouched. What it removes is the drift: two copies of one
  stacking decision, either of which could be changed without the other.

  Stacking order is a guarantee the component makes, not something a theme should be able to
  reorder. `pnpm check:theme-zindex` now fails CI on any z-index in a `*.styles.ts`.

- Updated dependencies [1dfe461]
- Updated dependencies [17f9158]
- Updated dependencies [148ef97]
- Updated dependencies [1dfe461]
- Updated dependencies [1fd3f85]
- Updated dependencies [ce2720e]
- Updated dependencies [4a18a38]
- Updated dependencies [e41e633]
  - @marigold/components@18.1.0
  - @marigold/system@18.1.0

## 6.0.0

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

- b7122c0: feat(DST-1237): theme-owned breakpoints with CSS fallback

  Breakpoint resolution is now theme-driven: `useSmallScreen` and `useResponsiveValue` read `theme.screens` from the ThemeProvider context instead of relying on hardcoded values in `defaultTheme`. If no theme provides screens, the hooks fall back to reading Tailwind v4's `--breakpoint-*` CSS custom properties.

  - Added `screens` to `@marigold/theme-rui` (matches Tailwind v4 defaults)
  - Removed `screens` from `defaultTheme` in `@marigold/system`
  - Added `resolveScreens` utility for theme-first, CSS-fallback resolution

- b7122c0: refactor([DST-1283]): **Breaking Change** — Remove `<Multiselect>` (and the `react-select` dependency) from `@marigold/components`.

  Use `<TagField>` instead.

- b7122c0: DST-878: Polish design tokens and add token documentation.

  **New color palette:**
  - Replace default gray scale with warm neutral "charcoal" palette (oklch, hue 54, 11 steps from 50-950)

  **Token renames and restructuring:**
  - Rename `brand` to `primary`, `muted-foreground` to `secondary`, `focus` to `focus-highlight`
  - Rename status token structure from `*-muted`/`*-muted-foreground`/`*-muted-accent` to `*`/`*-foreground`/`*-accent`
  - Add `disabled-surface` token for disabled control backgrounds
  - Add `overlay-backdrop` token for modal/tray backdrops
  - Update page background colors

  **New hover utilities:**
  - Add `ui-state-hover` utility (solid hover for list items, table rows, menu items)
  - Add `ui-state-hover-ghost` utility (translucent hover for ghost buttons, tabs, action bar)
  - Migrate all components from raw `hover:bg-hover`/`hover:bg-current/10` to the new utilities

  **Documentation:**
  - Add new Token Overview page with complete token reference
  - Add annotated UI diagram, color palette demo, Do/Don't guidance, hover and selection pattern docs
  - Remove outdated `design-tokens.mdx` and `design-token-guidelines.mdx` pages

- b7122c0: DST-1209: Refactor elevation documentation and remove deprecated utilities.

  **Breaking: Remove `util-surface-*` utilities**
  - Delete `util-surface-sunken`, `util-surface-body`, `util-surface-raised`, `util-surface-overlay`
  - Remove `utils.css` from theme-rui build

  **Migration from legacy utilities:**

  | Old utility            | New replacement                                      |
  | ---------------------- | ---------------------------------------------------- |
  | `util-surface-sunken`  | Removed, use `bg-background` for the page base layer |
  | `util-surface-body`    | `bg-background` (no shadow needed)                   |
  | `util-surface-raised`  | `ui-surface shadow-elevation-raised`                 |
  | `util-surface-overlay` | `ui-surface shadow-elevation-overlay`                |

  **Documentation:**
  - Rewrite elevation page around the 3-tier shadow system (border, raised, overlay)
  - Add surfaces section explaining `bg-background`, `bg-surface`, `bg-muted`, and `ui-surface`
  - Add interactive demos, annotated SVG diagram, and per-tier Do/Don't guidelines
  - Add migration table from legacy `util-surface-*` to new tokens

  **Fixes:**
  - Fix broken `bg-bg-surface-*` tokens in card-elevation demo, inset-equal demo, and Columns story
  - Update Card docs elevation section to match new page structure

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

### Minor Changes

- b7122c0: feat(DST-1381): add `master`/`admin` access variants to `Link` and `MenuItem` that mark actions requiring elevated access rights with an icon (lock = master, key = admin). `Badge` renders its `master`/`admin` variants with the same icons.

  The components render the icon as a decorative `<svg>` colored by the theme's access foreground tokens (which also keeps it visible in forced-colors mode). On `Link` and `MenuItem` the restriction is exposed to assistive technology through a visually hidden "Master"/"Admin" text label rendered after the visible label, so restricted links and menu items carry the access level in their accessible name. `Badge` renders no extra label because its visible text already is the access level, which rules out double announcements by design.

  Note that `variant` is a single axis: an access variant cannot be combined with another variant (e.g. `destructive` on `MenuItem`). For destructive actions that are access-restricted, the access variant takes precedence (`variant="master"`), with the destructive nature conveyed by the action's label and confirmation flow. See the Admin & Master Mark pattern docs.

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

- b7122c0: feat(DST-1369): adopt the slot-configuration pattern in `Dialog`, `Drawer`, and `Tray`

  The three overlay components now follow the same slot-configuration pattern as `Panel` and `Card`. Each publishes the slot contexts at its root, so the title, description, and action primitives pick up the overlay's theme classes wherever they are dropped:

  - `Dialog.Title` / `Drawer.Title` / `Tray.Title` are thin wrappers over `<Title slot="title">`.
  - New `Dialog.Description` / `Drawer.Description` / `Tray.Description` wrap `<Description slot="description">`.
  - New `Dialog.Header` / `Drawer.Header` / `Tray.Header` are **optional** layout wrappers that group a title and description. A bare `<Title slot="title">` (or `<*.Title>`) without a header is a first-class, accessible authoring form — `aria-labelledby` resolves to it automatically.

  The compound-component API is unchanged. The `<header>` element that previously wrapped the title is gone; the title now carries the header chrome directly, with no change to the rendered visuals.

- b7122c0: feat(DST-1633): `Dialog` reveals a header seam once its body scrolls.

  **What changed:**

  - The `Dialog` header is borderless at rest and fades in a bottom hairline once the body scrolls beneath it, matching the `Sidebar`'s scroll-revealed seam. A short (non-scrolling) dialog stays seamless.
  - The scroll-seam mechanism is promoted from a private `Sidebar` utility to a reusable `ui-scroll-seam-*` primitive. It is the companion to `ui-scroll-edge` for the case where the header is a grid _sibling_ of the scrolling body rather than its ancestor. The seam color is a `--seam-color` custom property that defaults to `--color-border`.
  - The `Sidebar` is migrated onto the shared primitive with its color pinned to `--color-surface-border`, so it renders exactly as before.

  **Why:**

  A long dialog gave no cue that its body scrolled under the header. The `Sidebar` already had this affordance, and the `Dialog` is the second occurrence of the same header-over-scrolling-body structure, so the mechanism becomes a shared primitive instead of a copy.

  **Impact:**

  - `Dialog` gains the affordance automatically with no API change, covering both `<Dialog.Header>` and bare `<Title>` dialogs.
  - `Sidebar` is unchanged visually.
  - Browsers without CSS scroll-driven animations (for example Firefox) fall back to an always-on hairline, so every engine still shows a divider.

- b7122c0: feat(DST-1238): align Dialog with the shared `ui-panel-*` pattern

  Dialog now adopts the `ui-panel-content` and `ui-panel-actions` utilities already used by Drawer, Tray, and Sidebar. Visible changes are scoped to Dialog:

  - Actions gain a `border-t` divider as the interaction-zone marker
  - Content gains consistent `py-4` vertical padding (was `py-1`)
  - Actions padding becomes symmetric `py-4` (was `pt-4 pb-6`)
  - Responsive button stacking (`flex-col-reverse sm:flex-row`) remains Dialog-specific identity

  Dialog's header keeps its original treatment (`px-6 pt-6`, no border). It's a conversational opener that sits close to the message body, not a section divider above scrollable content — the ticket's "maintain unique identity where functionally necessary" guidance applies.

  New `ui-panel-content` utility (`overflow-y-auto outline-none px-6 py-4`) added; adopted by Dialog and Drawer. Tray retains its compact `p-2` content padding and Sidebar retains its tighter `px-3 py-1` nav padding because those areas have intentionally tighter densities.

  The `ui-panel-*` utilities are now documented with an inline docstring in `ui.css` clarifying they're for modal-style panels (Dialog/Drawer/Tray/Sidebar) and distinct from the `Panel` component.

  Drawer, Tray, and Sidebar have no visual change — Drawer migrates inline padding/scroll classes to the new `ui-panel-content` utility (identical CSS output); Tray and Sidebar style files are untouched.

  [DST-1238](https://reservix.atlassian.net/browse/DST-1238)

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

- b7122c0: feat(DST-1439): give `SectionMessage` a neutral surface with a muted variant border

  `SectionMessage` no longer fills its background with a per-variant tint (`bg-info`, `bg-success`, `bg-warning`, `bg-destructive`). It now sits on a neutral `ui-surface` with neutral title and body text. The severity is carried by a muted per-variant colored border (the accent mixed halfway into the neutral border) plus the colored icon.

  This is a visible design change for every variant. Because the surface stays neutral, standard `<Button>` and `<Link>` actions placed inside read correctly instead of floating on a colored fill. On the old tint the default `<Button>` (variant `secondary`, which has its own `ui-surface` fill) rendered as a foreign chip on the colored container for every variant except error. The muted border sits at the container edge, away from the content, so it signals the variant without touching the actions. The border color is set through `ui-surface`'s `--ui-border-color` hook, which is registered as a non-inheriting custom property, so it stays scoped to the container and does not leak into nested action borders.

  Variants stay distinguishable without relying on color alone through the colored border, the distinct icon shape and color, and the title. The bordered, in-flow treatment keeps an inline message visually distinct from the floating, shadowed `<Toast>`. No API changes.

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

- b7122c0: Add relative date presets to `Calendar`, `RangeCalendar`, `DatePicker`, and `DateRangePicker` via a new `presets` prop. On desktop the presets render as a quick-selection list beside the calendar. On small screens the grid renders first with a "Quick selection" row: inline calendars open the preset list in a bottom sheet, while the pickers switch their existing sheet to the list in place. Ships built-in localized presets (`today`, `yesterday`, `tomorrow`, `this-week`, `next-7-days`, `next-30-days`, `last-7-days`, `last-30-days`, `this-month`, `this-quarter`), supports custom presets with value resolvers, and exports `useDatePresets`/`useDateRangePresets` for userland compositions.
- b7122c0: feat(DST-1533): add `Table.Footer` component

  New `<Table.Footer>` renders a semantic `<tfoot>` after `<Table.Body>` for summary rows like totals, counts, or averages, composed from `<Table.Row>` and `<Table.Cell>` just like the body. Supports a `sticky` prop that pins the footer to the bottom of the viewport while scrolling, mirroring sticky table headers. Adds a matching `footer` theme entry to `theme-rui`.

- b7122c0: style(DST-1602): quiet surfaces — one shadow tier, raised caps, tonal panels

  The next iteration of the surface/elevation model: nothing in normal document
  flow casts a shadow anymore.

  - **One shadow tier.** `shadow-elevation-overlay` is the only remaining tier and
    means one thing — a surface floats above the page (Dialog, Drawer, Menu,
    Popover, Toast, ActionBar). `shadow-elevation-border` and
    `shadow-elevation-raised` are **removed**.
  - **Raised caps, not shadows.** Secondary Button and Menu trigger move to the new
    `ui-soft` cap; the cap itself is the lift, no drop shadow.
  - **Flat controls, tonal panels.** Fields become flat wells; Card, Panel, and the
    Accordion card variant separate from the gray page by fill instead of elevation.
  - **Softer structural lines & lighter backdrop.** `--color-border` and the modal
    backdrop are quieted to match the flatter surfaces.

  No component API changes — components using the removed shadow tokens are migrated
  in this release. Consumers referencing `--shadow-elevation-border` or
  `--shadow-elevation-raised` directly should move to `shadow-elevation-overlay` or
  a flat surface.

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

- b7122c0: feat(DST-1643): add a `fullscreen` size to `Dialog`

  `<Dialog size="fullscreen">` fills the viewport (minus a small margin) at every breakpoint, giving content-heavy picks room for search, filters, and a long scrollable list while the title and actions stay fixed. The existing `xsmall`/`small`/`medium`/`large` sizes are unchanged.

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
- b7122c0: feat(DST-1257): add universal `none` spacing token

  - Introduce `NoSpacingToken = 'none'` shared across all spacing token families
  - Add `'none'` to `SpacingTokens`, `PaddingSpacingTokens`, and `InsetSpacingTokens`
  - Add `--spacing-none: --spacing(0)` CSS custom property to the theme

  `'none'` now works wherever a spacing token is accepted: `Stack`/`Inline` gap (`space="none"`), `Inset` axis padding (`spaceX="none"` / `spaceY="none"`), and `Inset` recipes (`space="none"`) — useful for wrappers that should render without adding any spacing (e.g. an edge-to-edge `Table` inside a containing component).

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

- b7122c0: style(DST-1586): quieter sidebar navigation hierarchy and a seamless app shell

  The sidebar navigation now carries hierarchy with semantic tokens instead of raw
  charcoal values. The current page is an inset rounded pill (`selected` fill,
  `foreground` text); idle rows sit a step lighter on `secondary` and preview the
  pill in the `hover` charcoal. Section labels stay on `secondary` so they meet
  WCAG AA contrast and read as their own tier through treatment — uppercase,
  smaller, heavier, tracked — with an even gap opening above every section. The
  drill-in back action shares the nav-row pill geometry, so it aligns to the same
  content column and reads at the same weight as a nav item.

  The navigation is also denser: rows sit at a fixed 30px height with a tighter
  horizontal inset, section labels keep one even rhythm, and the sidebar toggle
  steps down to the small control size with a lighter icon — more rows per screen
  without losing the pill affordance.

  The app shell keeps exactly one structural line: the sidebar divider, now at
  full surface-hairline strength (it bounds the nav column so the branch rows'
  trailing chevrons anchor against it, and it stays perceivable at low vision).
  Every other shell line is gone — the sidebar header/footer hairlines and the
  `TopNavigation` bottom border — so regions separate on whitespace and the
  content panels carry the structure. The sticky `TopNavigation` reveals a bottom
  hairline only once page content scrolls underneath it (`ui-scroll-edge`, a
  scroll-driven progressive enhancement; non-supporting browsers simply stay
  borderless). The mobile sidebar drawer wears the overlay elevation,
  `Sidebar.Separator` steps up to the full-strength surface hairline, and the
  sidebar footer now sits on the same content column as the nav and quiets its
  links (secondary color, normal weight, nav-row pill on hover) so escape hatches
  read as a continuation of the nav rather than competing with it.

  When the nav scrolls, the sidebar's own sticky header and footer reveal a seam
  so mid-list rows never butt against them without a divider. Because the nav is
  a grid sibling between the two (not their ancestor), the seam is driven by a
  named scroll timeline the nav declares, hoisted into scope for the header via
  `timeline-scope` — a set of `ui-sidebar-seam-*` utilities marked non-reusable
  since they are specific to this layout. The header seam fades in as content
  scrolls under it; the footer seam shows while content remains below and fades
  out as the list bottoms out. Without scroll-driven animation support it falls
  back to an always-on hairline.

- b7122c0: feat(theme-rui): preflight fixes, file layout refactor, token and export corrections

  A cohesive set of changes that (1) adds peer-dependency fixes needed
  for page-level scroll, (2) splits the theme's CSS into files with
  unambiguous roles, and (3) fixes a prefixer bug that stranded design
  tokens inside the scoped bundle.

  **New: `preflight.css`**

  Two peer-dependency fixes on the real `<html>` / `<body>`:

  - `html { scrollbar-gutter: stable }` — prevents a 1 px reflow when
    `@react-aria/overlays` locks the page (it sets `overflow: hidden`
    on `<html>` and compensates scrollbar width).
  - `body { position: relative; overflow-x: clip }` — contains the
    `@react-aria/live-announcer` portal (mounted at `top: -10000px;
left: -10000px`) so it cannot expand the document's scrollable
    area. `clip` (not `hidden`) keeps `position: sticky` on
    descendants working.

  These rules ship inside both entry points; the prefixer excludes
  `html`/`body` so the rules reach the document root while the rest
  of the bundle stays scoped to `[data-theme="rui"]`.

  **Scrollbar track**

  `ui-scrollbar`'s track is now transparent so the themed scrollbar
  blends into any surface.

  **File layout refactor**

  - `tokens.css` (new) — `@plugin` declaration and every design token
    in one place. Easy to find, easy to extend.
  - `theme.css` (Tailwind-native entry) — imports `preflight.css` +
    `tokens.css` + `ui.css` + `variants.css` and paints `<body>`
    directly. A Marigold-first app needs zero extra markup to get the
    theme's page background, text color, and font.
  - `styles.css` (pre-compiled entry) — imports the same base and
    paints `[data-theme="rui"]`. The consumer places the attribute on
    `<html>`, `<body>`, or a wrapper `<div>` to control where Marigold
    paints — whole-app or island.
  - `global.css` (removed, never released) — the body paint now lives
    inline in the two entry points that actually need it, so a shared
    file with ambiguous semantics is no longer necessary.

  **Two clean mental models**

  - Use `theme.css` with your own Tailwind build when Marigold is the
    whole app. Body paints automatically, tokens live at `:root`,
    utilities tree-shake against your content.
  - Use `styles.css` as a pre-compiled drop-in when Marigold is an
    island or you are not running Tailwind. Place `data-theme="rui"`
    wherever Marigold should paint.

  **Tokens at `:root`**

  `postcss-prefix-selector` previously rewrote `@theme`'s output from
  `:root, :host` to `[data-theme="rui"], [data-theme="rui"] :host`,
  which meant any unscoped rule could not resolve
  `var(--color-background)` because the variables were only declared
  inside the `[data-theme="rui"]` scope. The prefixer now excludes
  `:root`, `:host`, and `[data-theme="rui"]` in addition to
  `html`/`body`, so design tokens are emitted globally while utility
  classes remain scoped. The `[data-theme="rui"]` exclude uses a
  quote-agnostic regex so prettier round-trips don't reintroduce
  double-prefixing.

  **CSS exports carry a `style` condition**

  Tailwind v4's CSS resolver uses `conditionNames: ["style"]`.
  Bare-string export entries without a matching condition fail under
  strict resolvers, so every `.css` subpath now declares both `style`
  and `default` targets. The unused `./*` JS catchall is removed. New
  subpath exports: `./tokens.css`, `./preflight.css`.

  Existing documented imports (`theme.css`, `styles.css`) continue to
  work.

### Patch Changes

- b7122c0: fix(DST-1359): align `ActionBar` action button spacing with the regular `Button`. The `actionButton` style in `theme-rui` was missing `gap-2 items-center justify-center`, which caused icons and labels inside ActionBar buttons to render without the proper spacing/alignment used by the ghost/default `Button`. Adding these utilities restores visual parity across the design system.
- b7122c0: Paint `Checkbox` and `Radio` controls with `bg-surface` so the inner area follows the theme surface token. Keeps the controls visually distinct over containers that paint a non-default background — e.g. a hovered or selected `SelectList` row. `Radio` already used `bg-surface` (added in DST-878 token polish); this brings `Checkbox` in parity.
- b7122c0: feat([DST-1395]): **SelectList** horizontal layouts now automatically flip to a vertical stack when the wrapping container is narrower than `40rem` (~640px).
- b7122c0: feat(DST-1635): add a `bleed` prop to `Drawer.Content` so edge-aware children can span the full Drawer width.

  **What changed:**

  - `<Drawer.Content bleed>` drops the Drawer's horizontal content padding and publishes a `--bleed-px` custom property, mirroring `Panel.Content`'s `bleed`.
  - The horizontal padding shared by the sectioned overlay surfaces (`ui-panel-header` / `ui-panel-content` / `ui-panel-actions`) now comes from a single `--ui-panel-px` token, and a bled `Drawer.Content` re-publishes that exact token as `--bleed-px` so the two can't drift.
  - Edge-aware children stay aligned with the Drawer title while their dividers/backgrounds reach the Drawer edges: `Accordion` reads `--bleed-px` directly, and `Table`'s edge-cell padding now falls back to `--bleed-px` (after the Panel-only `--panel-px`), so it aligns inside a bled Drawer too.

  **Why:**

  Placing an `<Accordion>` (or `Table`) inside `<Drawer.Content>` previously trapped it inside the content padding, so item dividers and hover/selection backgrounds could not reach the Drawer edges. `bleed` gives the same full-width alignment `Panel.Content bleed` already offered.

  **Impact:**

  - Default behavior is unchanged: without `bleed`, `Drawer.Content` keeps the padded `ui-panel-content` and `--bleed-px` stays unset (children resolve their inset to `0px`). The `--ui-panel-px` token resolves to the same `24px` the surfaces used before, so Dialog/Drawer/Tray are visually identical.

- b7122c0: fix([DST-1295]): replace `gap` between `CheckboxGroup` and `RadioGroup` items with per-item padding so the full space between items is clickable. Vertical items now meet the 24px target-size minimum; horizontal spacing keeps visual parity. Standalone `Checkbox` is unaffected.

  Also align the label and icon: switched the inner row layout from `items-center` to `items-start` so the icon stays on the first line when the label wraps. `Radio` labels now use `leading-4` to match `Checkbox`, and `Radio`'s icon-to-label gap moves from an inline `gap-[1ch]` to the theme-driven `gap-x-2` for parity with `Checkbox`.

- b7122c0: feat([DST-1339]): **FileField** gains a `size="small"` compact layout renders as a single-row input-height control (upload button + file list) instead of the full drop-zone, suited for space-constrained forms.
- b7122c0: refactor(DST-1374): use `<TextValue>` and `<Description>` for selection-container items

  Consumer-facing JSX in component stories and documentation demos for `<Select>`, `<SelectList>`, `<ListBox>`, `<Menu>`, `<ComboBox>`, and `<Autocomplete>` now composes item content with the `<TextValue>` and `<Description>` primitives instead of hand-written `<Text slot="label">` / `<Text slot="description">`. The primitives are drop-in replacements that render the same RAC `<Text>` with the same default slot values, so rendering, `aria-describedby` wiring, and accessibility are identical.

  `<Menu.Item>` gains first-class `label` and `description` theme slots, mirroring `<SelectList.Option>`. `MenuItem` merges the Marigold theme classNames into RAC's `TextContext` so nested `<TextValue>` / `<Description>` pick up Menu styling without losing RAC's slot wiring. Menu items adopt a two-column grid layout (icon column + content column) so descriptions render below labels; existing plain-text and icon+text menu items are unaffected.

  The `Menu` theme type in `@marigold/system` is extended with required `label` and `description` slot keys. Consumers maintaining a custom theme that overrides `Menu` will need to add these two slots to satisfy the type. `@marigold/theme-rui` is updated accordingly in this release.

  No public API change on `Select.Option`, `SelectList.Option`, `ListBox.Item`, `Menu.Item`, `ComboBox.Option`, or `Autocomplete.Option`.

- b7122c0: fix(DST-1406): restore focus outline on virtualized ListBox items. RAC's virtualizer wrapper sets an inline `z-index: 0` per item, creating a stacking context the option's `focus-visible:z-1` cannot escape — adjacent wrappers paint on top in DOM order and clip the focused outline (most visible when the next item is `selected`). Lift the wrapper containing the focused option above its siblings so the outline is fully visible. Affects all virtualized listboxes (`Select`, `ComboBox`, `Autocomplete`).
- b7122c0: fix([DST-1412]): fix multi-month Calendar/RangeCalendar layout at non-default widths. With three months at `width="1/2"` the third month overflowed the calendar wrapper because `min-w-[250px]` only sized for a single month; with `width="full"` the date grids stayed at content size while their columns expanded, leaving header text floating over empty space. Switch the calendar minimum to `min-w-fit` so multi-month grows to fit its natural content, and add `w-full` to `calendarGrid` so the date table fills its column.

  [DST-1412](https://reservix.atlassian.net/browse/DST-1412)

- b7122c0: fix(DST-1436): drop `background` from hover transitions across `ui-surface`, `ui-surface-contrast`, `Button`, `Tabs`, `Table` (row + edit buttons), `LegacyTable`, `Sidebar` (navLink + backButton), `Calendar` cells, `SelectList`, and `ActionBar.clearButton`. Hover background flips now happen instantly, making high-frequency controls feel snappier and aligning Button variants (primary/secondary previously transitioned the background while ghost/destructive were already instant). Color, border, box-shadow, and transform transitions are preserved.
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

- b7122c0: refactor(DST-1548): rename `Card.Body` to `Card.Content`

  Aligns the Card body sub-component with `Panel.Content` and `Page.Content` so all three container primitives expose the main body region under one name.

  **Breaking change:** `Card.Body` (`CardBody`) is removed. Rename usages to `Card.Content`:

  ```diff
  - <Card.Body>...</Card.Body>
  + <Card.Content>...</Card.Content>
  ```

  The `bleed` prop and padding behavior are unchanged. The internal `data-card-body` attribute has been removed to match `Panel.Content`.

  The `Card` theme slot key is renamed from `body` to `content` in the `@marigold/system` `Theme` type and in `@marigold/theme-rui`. Theme authors overriding this slot must rename their key accordingly.

- b7122c0: fix(DST-1551): round the `RangeCalendar` hover and focus highlight on days outside the selected range

  Days outside the selected range now round their hover and focus highlight to match the selected state, instead of showing a square highlight against the rounded endpoints. In-range cells stay square so the range fill still connects seamlessly.

- b7122c0: fix(DST-1560): align IconButton and Pagination to the control sizing token

  IconButton and Pagination hardcoded `h-9`/`size-9` instead of the `h-control`/`size-control` token that every other `ui-button-base` button uses. The values are identical today (`--spacing-control` = `2.25rem` = `h-9`), so there is no rendered change, but the literals would silently drift if the token were retuned. Also dropped IconButton's redundant `disabled:text-disabled disabled:cursor-not-allowed` classes, which `ui-button-base` already applies via `disabled:ui-state-disabled`.

- b7122c0: fix(DST-1560): correct the `@source inline` padding safelist to the real spacing tokens

  The padding safelist in `styles.css` still used the pre-rename vocabulary `{compact, tight, regular, relaxed, spacious}`, but the spacing tokens were long ago renamed to `{tight, snug, regular, relaxed, loose}`. As a result `compact`/`spacious` force-generated dead utility classes (resolving to undefined `--spacing-*` vars), while the real `snug`/`loose` tokens were never safelisted and so were unavailable in scanner-excluded stories and in the (unscanned) docs app. The leading family-less line was also stale — it predates the `square`/`squish`/`stretch` split.

  Replaced the three lines with the three inset-padding families (`square`/`squish`/`stretch`) using the real size names, so utility classes like `p-squish-relaxed` resolve to a concrete value and the full inset vocabulary is available where the scanner can't see it.

- b7122c0: fix(DST-1560): restore the `Toast` close-button hover state

  The Toast close button kept its `transition-[color,box-shadow]` but lost its hover declaration, so it animated nothing on hover. Added `hover:text-foreground` so the icon darkens on hover, consistent with the system-wide convention that color (not background) animates on interactive controls.

- b7122c0: fix(DST-1560): align Tray content padding and Card radius to the shared surface tokens

  `Tray` content used `p-2` while its own header and actions (and Dialog/Drawer content) follow the `ui-panel-content` rhythm (`px-6 py-4`), leaving the content visually out of step within the same component. Switched it to `ui-panel-content`.

  `Card` hardcoded `rounded-md` while the rest of the raised surface tier (`Panel`, `Accordion`) uses `rounded-surface`. Moved Card to `rounded-surface` in its `base` so every variant (`default`, `master`, `admin`) shares the same 8px corner, making the raised tier consistent.

- b7122c0: fix(DST-1560): use the defined `ui-scrollbar` utility on Drawer and Sidebar

  `Drawer` and `Sidebar` referenced `util-scrollbar`, which is not defined in the theme (only `ui-scrollbar` exists in `ui.css`), so they rendered without the themed scrollbar while Dialog, Tray, and ContextualHelp got it. Corrected both to `ui-scrollbar`.

- b7122c0: fix(DST-1565): restore the ToggleButtonGroup divider, fix segment focus, and match Pagination hover

  Three polish fixes on the control surfaces:

  - **ToggleButtonGroup divider.** Segments in a group had a transparent right border, so no line separated them. The divider is restored with the opaque `border` token (the structural-line token, opaque on purpose so it never doubles up), removed on the last segment.
  - **ToggleButtonGroup focus (DST-1597).** The group was `overflow-hidden`, which clipped the focus outline of a full-height segment so it was hard to tell which segment was focused. The group no longer clips. The end segments round their own outer corners to match the frame, so the standard focus outline now renders unclipped around any segment.
  - **Pagination hover.** Unselected page numbers now pick up the same translucent ghost hover as the prev/next arrows. The selected page keeps its control fill and is left untouched.

- b7122c0: refa(DST-1565): unify surfaces and controls on one boundary and elevation model

  `theme-rui` drew edges two different ways with no rule for which to use: a `background-clip` gradient border on surfaces, and an opaque `border` on controls. Both are replaced with a single model built on two independent axes.

  - The **boundary encodes role**. Both roles compose one role-neutral primitive, `ui-frame` (a fill, a 1px ring, and a radius). `ui-surface` and `ui-control` are siblings of it that differ only in the boundary token, so a control is never modeled as "a kind of surface". Surfaces (Card, Panel, Dialog, Menu) wear `ui-surface`, a quiet translucent hairline. Controls (Input, Select, fields, the neutral Button family, SegmentedControl) wear `ui-control`, the same charcoal stroke about 2.5× denser, reading as something to operate. Both are translucent, so the edge composites over its ground and stays consistent on white, the page background, or a tinted panel.
  - **Elevation encodes depth**, independently. Now that the ring owns the crisp edge, the three `shadow-elevation-*` tiers carry only lift, and controls sit on the lowest tier.

  Mechanics:

  - The surface boundary is a 1px Tailwind `ring` in the `box-shadow` chain, replacing the `1px solid transparent` plus `border-box` gradient that hijacked `background` and got covered by edge-to-edge children. `ui-state-error` swaps `--ui-border-color`, and the theming contract is unchanged.
  - New `--color-surface-border` (decorative surface rim) and `--color-control-border` (functional control edge). `--color-border` narrows to structural lines (dividers, grid lines, table rules) and stays opaque, because crossing translucent strokes double-darken at their intersections.
  - `ui-contrast` (primary Button, ActionBar) uses the same model inverted: a crisp dark ring plus light on the face (top glow, top-down gradient, top-edge highlight), all derived from `--ui-background-color`. `ui-contrast-destructive` is that recipe retinted red.
  - Elevation shadows retuned: the contact layer is cut and spread across lighter, warm-tinted, contained layers so dense fields stay calm.
  - The `Popover` owns the overlay surface. ListBox, Calendar, Menu, and Dialog render flat inside it and keep their own surface only when standalone.

  No breaking changes: visual refinement plus additive tokens.

- b7122c0: refactor(DST-1585): drive SegmentedControl's reduced-motion scroll from CSS

  SegmentedControl now gates its selection-reveal scroll animation with the same
  CSS approach as Tabs: the scroll container carries `motion-safe:scroll-smooth`
  and the component's `scrollTo` uses `behavior: 'auto'`, which follows that CSS —
  animating when motion is allowed and jumping instantly under reduced motion.
  This replaces the previous JS `window.matchMedia('(prefers-reduced-motion)')`
  check. Behavior is unchanged; the initial mount reveal stays instant. No API
  change.

- b7122c0: fix(DST-1628): apply the disabled state to the `Slider` track, fill, thumb, and value, dim the description text of disabled `SelectList`, `ListBox`, and `Menu` items, and show the not-allowed cursor on disabled items. The Slider slots drove their disabled styles off the bare `disabled:` variant on plain `<div>`s, where it never matches, so they now key off `group-disabled/field:`. The item description slots hardcoded `text-secondary`, which overrode the inherited disabled color, so they now add `group-disabled/option:text-disabled`. Disabled `SelectList` and `ListBox` items still showed the pointer cursor because the interactive `data-selection-mode:cursor-pointer` utility outranked `disabled:cursor-not-allowed` on source order, so the selectable cursor is now gated behind `not-disabled:`. `Menu` gained the `disabled:cursor-not-allowed` it was missing.
- b7122c0: fix(DST-1630): match the Panel collapsible header caret to the Accordion chevron. It rendered at the default 24px in the foreground color, while Accordion uses a 16px `text-secondary` caret, so the two collapsible patterns looked inconsistent. The Panel caret now renders at 16px and its color is driven by a new themeable `collapsibleIcon` slot (defaulting to `text-secondary` in the RUI theme).
- b7122c0: fix(DST-1631): keep the `RangeCalendar` within its container on small screens. Each month carried a hard `min-w-[250px]` with no breakpoint guard, so below `sm` (where the months stack) the calendar could not shrink and overflowed a narrow Panel. The floor is now gated to `sm` and up (`min-w-0 sm:min-w-[250px]`), letting the flexible-cell grid shrink to fit while the desktop two-across layout is unchanged.
- b7122c0: fix(DST-1632): center the section `Loader` together with its label and give the `Table` drag handle edge spacing.

  The section `Loader` sized its container to a fixed square, so a labelled loader overflowed the box and the section wrapper centered the box instead of the spinner-and-label group. The spinner now carries the fixed size and the container is content-sized, so the whole group centers as one. The `Table` drag cell had no padding, leaving the grip flush against the row edge. It now uses the shared cell edge padding and its column matches the checkbox column width, so the grip lines up with its header and the first cell.

- b7122c0: feat(DST-1634): standardize `Input` trailing-action alignment and make `size="icon"` a public `Button` API.

  The `Input` leading icon is clamped to 16px so it no longer overlaps the placeholder. Every trailing action (clear button, chevron, loading spinner, or a custom icon button) now sits in a control-sized centered box flush to the edge, so its icon aligns at the same inset as the leading icon across `Input`, `SearchField`, `ComboBox`, `Autocomplete`, `TagField`, and `DatePicker`. `Button`'s `size="icon"` is now public and documented as the way to build an icon button, composing with any `variant` (for example `variant="ghost" size="icon"`).

  Migration: `variant="icon"` was never a real Button variant. It silently rendered a default button, so any usage from older docs should switch to `size="icon"` (with a variant, for example `variant="ghost" size="icon"`).

- b7122c0: fix(DST-1636): simplify the Accordion `icon` slot to `pointer-events-none text-secondary`, matching Panel's `collapsibleIcon`. Drops the redundant `shrink-0` (already baked into `MorphCaret`) and the obsolete `transition-transform duration-250` (the caret morphs its path `d` rather than rotating). No visual change.
- b7122c0: feat([DST-901]): styleProps for `width`, `maxWidth`, `height`, `space`, `spaceX`, `spaceY`, `pr`, `pl`, `pt`, `pb` now accept both numeric scale values (`4`) and their string equivalents (`"4"`). The public types are now declarative (`Scale | Fraction | WidthKeyword`, etc.) instead of being derived from the internal class-name maps.

  Components that previously resolved `width`, `maxWidth`, and `height` via class-name lookup (Form, Calendar, legacy Table column header / select-all cell, Slider, Scrollable, Switch, Grid) now resolve them through CSS custom properties (`createWidthVar` / `createHeightVar`) targeting `--width`, `--max-width`, `--height`. Those variables — along with `--container-width` and `--field-width` already used by `FieldBase` — are registered as non-inheriting (`@property … inherits: false`) in the RUI theme so they cannot leak into descendants.

  `createWidthVar` gained support for the previously missing keywords (`svh`, `lvh`, `dvh`, `px`, `container`), and a new `createHeightVar` helper was added. Both share a common factory and a base keyword set, so they remain trivially in sync.

  The runtime class-name maps `width`, `maxWidth`, `height`, `gapSpace`, `paddingSpace`, `paddingSpaceX`, `paddingSpaceY`, `paddingRight`, `paddingLeft`, `paddingTop`, `paddingBottom` are no longer exported from `@marigold/system`. These were internal utilities consumed only by `@marigold/components`. Use the prop types (`WidthProp`, `HeightProp`, …) and the CSS-var helpers (`createWidthVar`, `createHeightVar`, `createSpacingVar`) instead. The corresponding TypeScript prop types are unchanged.

- b7122c0: fix(DST-1354): restore collapsing `Table.EditableCell` edit trigger

  The overlay/ring affordance introduced in #5250 (DST-1275) did not read as editable in user testing: sighted users did not associate the hover ring with inline editing, and there was no discoverable trigger for keyboard or touch. This change reverts that approach and restores the explicit pencil edit button.

  The trigger collapses to zero layout space at rest (`w-0 overflow-hidden`) and expands on row hover or keyboard focus, so static layout remains clean while the affordance is discoverable the moment the user interacts with the row. When expanded, the wrapper switches to `overflow-visible` so the button's focus outline is not clipped. The cell itself stays clickable as a touch target. Enabled editable cells always truncate their content to stay aligned with column headers and match the single-line editing controls; disabled cells behave like a regular `Table.Cell`.

- b7122c0: fix(DST-1352): use correct outline for focus + error state in compound fields
- 7a122c7: fix(DSTSUP-269): wrap long unbreakable option labels inside the list instead of letting them widen the item

  A listbox item is a grid, so a label without any break opportunity (a long word with no spaces) set the automatic minimum of the label track to its own width and pushed the item out of a narrow `Select`, `ComboBox`, `Autocomplete`, `TagField`, `ListBox` or the Calendar's preset list. Items now break anywhere, matching how labels with spaces already wrapped.

- b7122c0: chore(DST-1364): migrate `ListBox` item label/description styling off descendant selectors

  `ListBox` now exposes `label` and `description` as first-class theme entries, and `ListBox.Item` injects their classNames into react-aria's `TextContext` (merging rather than replacing, so RAC's `aria-describedby` wiring is preserved) instead of styling `[slot=description]` via a descendant selector on `item`. This also benefits `Select.Option`, `ComboBox.Option`, and `Autocomplete.Option`, which re-export `ListBox.Item`.

  The `Theme` type in `@marigold/system` now requires `label` and `description` keys on the `ListBox` record, so custom themes implementing `ListBox` must add these entries. No public API change in `@marigold/components`; visually identical except `description` now explicitly sets `font-normal` (parity with `SelectList`).

- b7122c0: Give Menu items and the FileField drop zone a real keyboard focus indicator.

  Both signalled focus with a background wash alone — 1.11:1 for a menu item, ~1.05:1 for the drop zone — well under the 3:1 WCAG 1.4.11 asks of a state indicator. In a menu the wash is doubly unreliable, since focus follows the mouse there and the same wash fires on hover.

  Adds `ui-state-focus-item`, the missing counterpart to `ui-state-focus`. `ui-state-focus` is a two-part indicator: the border flips to full-opacity `--color-ring` and the outline is a soft halo around it. On an element with no border to flip it degrades to the halo alone, which measures 2.08:1. `ui-state-focus-item` is for those borderless rows — a full-opacity inset ring (4.97:1 over the focus wash, 3.14:1 on the contrast ground), inset so overflow-hidden overlays like Popover cannot clip it.

  Only keyboard focus changes. Hover, selection and pointer interaction are untouched.

- b7122c0: fix([DST-1408]): drop `position: relative` from body in theme-rui preflight

  `themes/theme-rui/src/preflight.css` previously set
  `body { position: relative; overflow-x: clip }` to contain
  `@react-aria/live-announcer`'s portal. Empirically that containment
  isn't needed: the live-announcer node is a 1×1 px element with
  `overflow: hidden` and `clip-path: inset(50%)`, so its content cannot
  expand the document's scrollable area in any state — a synthetic
  test toggling `body.position` between `relative` and `static` with
  the announcer mounted produces identical `body.scrollWidth/scrollHeight`.

  Meanwhile, `position: relative` on `<body>` makes it the containing
  block for absolute portals (Tooltip, Popover, Menu, Select dropdown).
  React-aria's `useOverlayPosition` then takes a special-case branch
  that adds the page's scroll offset on top of itself when computing
  "available space above the trigger", producing a near-zero number
  even when the viewport has hundreds of pixels of headroom. Every
  overlay with a `top` placement (notably `<Tooltip>`) flips to
  `bottom`, and forcing `placement="top"` positions the overlay far
  off-screen because the same math is broken in both directions.

  Removing `position: relative` while keeping `overflow-x: clip`
  restores correct overlay placement without losing the defensive
  horizontal-scroll guard. `clip` does not establish a containing
  block for absolute descendants (per CSS Overflow Module Level 3), so
  the bug cannot reappear from this rule alone — but the file's
  comment now warns that `position`, `transform`, `contain`,
  `filter`, `backdrop-filter`, or `will-change: transform` on `<body>`
  would re-introduce it.

- b7122c0: Restructure `tokens.css` and fix three token defects. The public token surface is unchanged — every token consumers can reference still resolves to the same computed value.

  - **Fix: the pre-compiled bundle force-generated the wrong palette.** `styles.css` declared `@source inline('{bg}-{stone}-…')`, but the theme's palette is `charcoal`. Consumers writing `bg-stone-500` were getting Tailwind's default stone, never a theme color, and `bg-charcoal-*` did not exist in the bundle at all. The line went stale when `charcoal` was introduced and the theme's own `stone` utility usages were migrated without updating it. The bundle now ships the 11 `bg-charcoal-*` utilities and no longer ships the 9 `bg-stone-*` ones — the only consumer-visible removal in this release.
  - **Fix: `<Panel p="collapsed">` referenced an undefined variable.** `collapsed` is a member of `InsetSpacingTokens` and `resolveInsetAxes` appends an axis suffix to every non-numeric token, so it resolved to `var(--spacing-collapsed-x)`, which was never declared — leaving padding at `0` by accident rather than by design. Adds `--spacing-collapsed-x` / `--spacing-collapsed-y`.
  - **`--color-border` is now translucent (`charcoal-950 / 14%`) instead of a fixed lightness.** This is the one visual change in the release. A fixed lightness made a divider's weight depend on its ground: the same token measured 1.352:1 on `surface`, 1.297:1 on `muted` and 1.222:1 on `background`, so a rule in the Sidebar read 11% weaker than the same rule in a Table. At 14% alpha the three land within 0.003 of each other and within 0.007 of the old value on `surface`, so dividers on white are unchanged to the eye and the ones on tinted grounds tighten up. Alpha picked by sweeping 0.04–0.30 and sampling rendered pixels on all three grounds. Adds a private `--ui-divider-solid` (no utility, not a Tailwind namespace) for the two recipes that read the divider's channels rather than its appearance — Drawer's `calc(l - 0.1)` and SectionMessage's status-accent `color-mix` — so both render exactly as before rather than inheriting an alpha that would compound.
  - **`--color-soft` and `--shadow-elevation-overlay` now take their hue from the palette** via relative color syntax instead of hardcoding `54`. Computed values are identical today; a rebrand now carries the divider color, the soft cap and the shadow's warm cast with it instead of leaving them behind. Note this covers the _token_ definitions: on the pre-compiled path `tokens.css` is imported with `theme(inline)`, so palette utilities such as `bg-charcoal-500` compile to inlined literals rather than `var(--color-charcoal-500)` and are not retinted by overriding the token at runtime.
  - **`--contrast-*` (7 vars) are no longer theme tokens.** They are single-use arguments to the `ui-contrast` utility and now live inside it. They were never in a Tailwind namespace, so they never generated a utility — private implementation detail sitting on the public `:root` surface.
  - Regroups the file so the five boundary tokens sit together, splits radius out of the surface section, renames the `TYPOGRAPHY` section to `FONT FAMILIES` (it holds no type scale), and trims comments that restated their own values or had gone stale.

- 6cfcea4: fix(DST-1686): make `control` a ground-adaptive track fill, and give the `Slider` rail the same token as `Switch` and `SegmentedControl`

  **The Slider rail was the wrong token, painted twice.** It used `bg-border` — the token for structural lines (dividers, grid lines, table rules) — where the `Switch` groove and the `SegmentedControl` track both use `bg-control`. On top of that, `Slider` applied its `track` style to two exactly-overlapping elements (the `SliderTrack` and an inner rail `div`), so the translucent `bg-border` composited with itself and the rail rendered at ~0.26 effective alpha instead of 0.14 — measuring `#c0bfbe` on white where the token specifies `#dddddc`. The redundant inner element is gone; the `SliderTrack` itself is the rail. Geometry is unchanged (both were `h-2` at the same position) and `touch-none`, `select-none` and the disabled cursor stay on the interactive track element.

  **`control` is now translucent** (`charcoal-950 / 16%`, was the opaque `charcoal-300`). A track is not painted on one known background — it appears on a white Card, the gray page ground, a `muted` fill, and inside a hovered Table or ListBox row — and a fixed palette step drifts across those. charcoal-300 measured 1.53:1 on white but only 1.21:1 inside a hovered row, where the groove half-dissolved into the row it sits in. At 16% the four grounds land within 0.02 of each other (1.41–1.43:1), so a track weighs the same wherever it goes. Same rationale as `border` in DST-1672.

  The three tracks (`Switch`, `SegmentedControl`, `Slider`) read a touch lighter on white surfaces as a result: `#d8d8d7` rather than `#d4d0ce`. The trade-off is that the white Switch thumb and SegmentedControl indicator now vary against the track by ground (1.43:1 on white, 1.79:1 on a hovered row) where the opaque step held a flat 1.53:1 — track-vs-ground and thumb-vs-track cannot both be constant while the thumb is opaque, and ground legibility wins because it decides whether the control reads as a control at all.

  **The `SegmentedControl` indicator is larger.** The frame around the selected thumb went from 4px to 3px (`inset-y-[3px]` on the indicator, `p-[3px]` on the list), so the thumb is 30px tall instead of 28px. Since the thumb's own 1px rim occupies the innermost pixel of that frame, 2px of bare track is what you see.

  **The `SegmentedControl` thumb's focus ring is now the shared `ui-state-focus`.** It previously hand-rolled only the outline, so it missed the other half of that utility — firming `--ui-border-color` to the opaque ring colour — and read noticeably lighter than every other focused control. A focused thumb and a focused `Input` now resolve identically: 3px `outline-ring/50` at `outline-offset-0`, plus a 1px opaque `oklch(0.52 0.008 54)` rim. The ring stays outside the thumb, and 3px is the minimum frame that clears it: the list is a scroll container clipping at its padding box, so that padding is the only room an outset ring can grow into. Below 3px the first and last thumbs get a visibly shaved ring.

  **The `SegmentedControl` track's corners are now concentric with the indicator's.** Both used the shared `rounded-surface`, but two rounded rectangles nested with a gap only look like parallel arcs when the outer radius is the inner radius plus that gap. With the thumb at 8px and 3px of frame around it, the track needs 11px; at 8px its corner read visibly tighter than the arc it frames. The track is now `calc(var(--radius-surface) + 3px)` — derived from the token, so it stays concentric if the radius is retuned. This is a deliberate exception to using `rounded-surface` everywhere.

  **The `SegmentedControl` indicator's resting rim is re-derived from the track.** `ui-frame` draws its rim as an _outset_ ring, so the indicator's rim lands on the track and composites over `bg-control` — it reads denser than the same `control-border` token does on a field. The old compensation subtracted a flat 0.08, hand-tuned against the previous opaque `charcoal-300` track, which left the rim at an effective 0.31 against a field's 0.26. It is now derived from the track's own alpha (`--control-alpha`, newly exposed on the token), so a resting indicator rim and a resting `Input` edge render the same on every ground, and retuning the track cannot silently detune the rim.

  If you use `bg-control` in your own code, note that it is now translucent: two stacked elements that both carry it composite into a darker track than the token specifies, and anything that paints a translucent edge _over_ a track has to account for the track underneath it.

- b7122c0: feat(DST-1370): migrate `ContextualHelp`, `SectionMessage`, and `EmptyState` to the slot-configuration pattern

  - `SectionMessage.Title` now renders a semantic heading (`<h3>` by default) instead of a `<div>`, fixing an a11y gap. The level is configurable via the new `headingLevel` prop on `<SectionMessage>`. When a title is present, the container becomes a `role="group"` labelled by the title via `aria-labelledby`.
  - New `<SectionMessage.Description>` sub-component for a short summary between title and content.
  - `ContextualHelp.Title` now uses `slot="title"`, so the popover dialog gets a proper `aria-labelledby`. The title tag changes from `<h3>` to `<h2>` (same as `Dialog.Title`); visual appearance is unchanged.
  - New `<ContextualHelp.Description>` sub-component.
  - The `Theme` type now requires a `description` key on the `SectionMessage` and `ContextualHelp` style records; themes defining styles for these components must add it.
  - `EmptyState`'s `title` now renders as a semantic heading (`<h3>` by default, configurable via the new `headingLevel` prop), and its `description` renders through the `<Description>` primitive (same DOM as before, now sitting 4px below the title to match the description rhythm of the other components). The flat-props API is unchanged.

  - All three roots now also publish a `ButtonContext`, completing the slot-configuration set. It scopes action buttons (e.g. those placed in `SectionMessage.Content`, the `EmptyState` `action`, or `ContextualHelp` content) to a clean baseline so they never inherit a surrounding container's button cascade (such as a `Panel.Header`'s ghost/small look). No variant or positioning is imposed, so existing usage renders unchanged.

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
- b7122c0: fix: make Select and Menu overlay appear above Drawer on small screens

  On small screens, `Select` and `Menu` render their options in a `Tray` (bottom sheet). The `Tray` overlay had `z-40` in the theme while the `Drawer` overlay uses `z-50`, so the tray rendered behind an open drawer and was unreachable.

  Moved the `z-index` from the theme style file into the `TrayModal` component implementation (matching the project's z-index architecture rule), and raised it to `z-50`. Both the `Drawer` and `Tray` portal to `document.body`; at equal z-index, DOM order determines stacking. The `Tray` is always mounted after the `Drawer`, so it correctly appears on top.

- b7122c0: fix: register `--ui-background-color`, `--ui-border-color`, and `--ui-highlight-color` as non-inheriting custom properties

  Previously, setting one of these variables on a themed surface (e.g. a destructive Panel overriding `--ui-border-color`) would cascade the value into every nested element that also reads `ui-surface`, tinting Inputs, Buttons, Cards, etc. with the parent's color.

  These three custom properties are now registered via `@property { inherits: false }`, so each surface resolves its own fallback via the existing `var(..., var(--color-…))` pattern and nested surfaces keep their defaults.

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
- Updated dependencies [68122ff]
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
- Updated dependencies [0e2c676]
- Updated dependencies [f331a41]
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
  - @marigold/components@18.0.0
  - @marigold/system@18.0.0

## 6.0.0-rc.5

### Minor Changes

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

### Patch Changes

- 7a122c7: fix(DSTSUP-269): wrap long unbreakable option labels inside the list instead of letting them widen the item

  A listbox item is a grid, so a label without any break opportunity (a long word with no spaces) set the automatic minimum of the label track to its own width and pushed the item out of a narrow `Select`, `ComboBox`, `Autocomplete`, `TagField`, `ListBox` or the Calendar's preset list. Items now break anywhere, matching how labels with spaces already wrapped.

- b7122c0: Give Menu items and the FileField drop zone a real keyboard focus indicator.

  Both signalled focus with a background wash alone — 1.11:1 for a menu item, ~1.05:1 for the drop zone — well under the 3:1 WCAG 1.4.11 asks of a state indicator. In a menu the wash is doubly unreliable, since focus follows the mouse there and the same wash fires on hover.

  Adds `ui-state-focus-item`, the missing counterpart to `ui-state-focus`. `ui-state-focus` is a two-part indicator: the border flips to full-opacity `--color-ring` and the outline is a soft halo around it. On an element with no border to flip it degrades to the halo alone, which measures 2.08:1. `ui-state-focus-item` is for those borderless rows — a full-opacity inset ring (4.97:1 over the focus wash, 3.14:1 on the contrast ground), inset so overflow-hidden overlays like Popover cannot clip it.

  Only keyboard focus changes. Hover, selection and pointer interaction are untouched.

- b7122c0: Restructure `tokens.css` and fix three token defects. The public token surface is unchanged — every token consumers can reference still resolves to the same computed value.

  - **Fix: the pre-compiled bundle force-generated the wrong palette.** `styles.css` declared `@source inline('{bg}-{stone}-…')`, but the theme's palette is `charcoal`. Consumers writing `bg-stone-500` were getting Tailwind's default stone, never a theme color, and `bg-charcoal-*` did not exist in the bundle at all. The line went stale when `charcoal` was introduced and the theme's own `stone` utility usages were migrated without updating it. The bundle now ships the 11 `bg-charcoal-*` utilities and no longer ships the 9 `bg-stone-*` ones — the only consumer-visible removal in this release.
  - **Fix: `<Panel p="collapsed">` referenced an undefined variable.** `collapsed` is a member of `InsetSpacingTokens` and `resolveInsetAxes` appends an axis suffix to every non-numeric token, so it resolved to `var(--spacing-collapsed-x)`, which was never declared — leaving padding at `0` by accident rather than by design. Adds `--spacing-collapsed-x` / `--spacing-collapsed-y`.
  - **`--color-border` is now translucent (`charcoal-950 / 14%`) instead of a fixed lightness.** This is the one visual change in the release. A fixed lightness made a divider's weight depend on its ground: the same token measured 1.352:1 on `surface`, 1.297:1 on `muted` and 1.222:1 on `background`, so a rule in the Sidebar read 11% weaker than the same rule in a Table. At 14% alpha the three land within 0.003 of each other and within 0.007 of the old value on `surface`, so dividers on white are unchanged to the eye and the ones on tinted grounds tighten up. Alpha picked by sweeping 0.04–0.30 and sampling rendered pixels on all three grounds. Adds a private `--ui-divider-solid` (no utility, not a Tailwind namespace) for the two recipes that read the divider's channels rather than its appearance — Drawer's `calc(l - 0.1)` and SectionMessage's status-accent `color-mix` — so both render exactly as before rather than inheriting an alpha that would compound.
  - **`--color-soft` and `--shadow-elevation-overlay` now take their hue from the palette** via relative color syntax instead of hardcoding `54`. Computed values are identical today; a rebrand now carries the divider color, the soft cap and the shadow's warm cast with it instead of leaving them behind. Note this covers the _token_ definitions: on the pre-compiled path `tokens.css` is imported with `theme(inline)`, so palette utilities such as `bg-charcoal-500` compile to inlined literals rather than `var(--color-charcoal-500)` and are not retinted by overriding the token at runtime.
  - **`--contrast-*` (7 vars) are no longer theme tokens.** They are single-use arguments to the `ui-contrast` utility and now live inside it. They were never in a Tailwind namespace, so they never generated a utility — private implementation detail sitting on the public `:root` surface.
  - Regroups the file so the five boundary tokens sit together, splits radius out of the surface section, renames the `TYPOGRAPHY` section to `FONT FAMILIES` (it holds no type scale), and trims comments that restated their own values or had gone stale.

- 6cfcea4: fix(DST-1686): make `control` a ground-adaptive track fill, and give the `Slider` rail the same token as `Switch` and `SegmentedControl`

  **The Slider rail was the wrong token, painted twice.** It used `bg-border` — the token for structural lines (dividers, grid lines, table rules) — where the `Switch` groove and the `SegmentedControl` track both use `bg-control`. On top of that, `Slider` applied its `track` style to two exactly-overlapping elements (the `SliderTrack` and an inner rail `div`), so the translucent `bg-border` composited with itself and the rail rendered at ~0.26 effective alpha instead of 0.14 — measuring `#c0bfbe` on white where the token specifies `#dddddc`. The redundant inner element is gone; the `SliderTrack` itself is the rail. Geometry is unchanged (both were `h-2` at the same position) and `touch-none`, `select-none` and the disabled cursor stay on the interactive track element.

  **`control` is now translucent** (`charcoal-950 / 16%`, was the opaque `charcoal-300`). A track is not painted on one known background — it appears on a white Card, the gray page ground, a `muted` fill, and inside a hovered Table or ListBox row — and a fixed palette step drifts across those. charcoal-300 measured 1.53:1 on white but only 1.21:1 inside a hovered row, where the groove half-dissolved into the row it sits in. At 16% the four grounds land within 0.02 of each other (1.41–1.43:1), so a track weighs the same wherever it goes. Same rationale as `border` in DST-1672.

  The three tracks (`Switch`, `SegmentedControl`, `Slider`) read a touch lighter on white surfaces as a result: `#d8d8d7` rather than `#d4d0ce`. The trade-off is that the white Switch thumb and SegmentedControl indicator now vary against the track by ground (1.43:1 on white, 1.79:1 on a hovered row) where the opaque step held a flat 1.53:1 — track-vs-ground and thumb-vs-track cannot both be constant while the thumb is opaque, and ground legibility wins because it decides whether the control reads as a control at all.

  **The `SegmentedControl` indicator is larger.** The frame around the selected thumb went from 4px to 3px (`inset-y-[3px]` on the indicator, `p-[3px]` on the list), so the thumb is 30px tall instead of 28px. Since the thumb's own 1px rim occupies the innermost pixel of that frame, 2px of bare track is what you see.

  **The `SegmentedControl` thumb's focus ring is now the shared `ui-state-focus`.** It previously hand-rolled only the outline, so it missed the other half of that utility — firming `--ui-border-color` to the opaque ring colour — and read noticeably lighter than every other focused control. A focused thumb and a focused `Input` now resolve identically: 3px `outline-ring/50` at `outline-offset-0`, plus a 1px opaque `oklch(0.52 0.008 54)` rim. The ring stays outside the thumb, and 3px is the minimum frame that clears it: the list is a scroll container clipping at its padding box, so that padding is the only room an outset ring can grow into. Below 3px the first and last thumbs get a visibly shaved ring.

  **The `SegmentedControl` track's corners are now concentric with the indicator's.** Both used the shared `rounded-surface`, but two rounded rectangles nested with a gap only look like parallel arcs when the outer radius is the inner radius plus that gap. With the thumb at 8px and 3px of frame around it, the track needs 11px; at 8px its corner read visibly tighter than the arc it frames. The track is now `calc(var(--radius-surface) + 3px)` — derived from the token, so it stays concentric if the radius is retuned. This is a deliberate exception to using `rounded-surface` everywhere.

  **The `SegmentedControl` indicator's resting rim is re-derived from the track.** `ui-frame` draws its rim as an _outset_ ring, so the indicator's rim lands on the track and composites over `bg-control` — it reads denser than the same `control-border` token does on a field. The old compensation subtracted a flat 0.08, hand-tuned against the previous opaque `charcoal-300` track, which left the rim at an effective 0.31 against a field's 0.26. It is now derived from the track's own alpha (`--control-alpha`, newly exposed on the token), so a resting indicator rim and a resting `Input` edge render the same on every ground, and retuning the track cannot silently detune the rim.

  If you use `bg-control` in your own code, note that it is now translucent: two stacked elements that both carry it composite into a darker track than the token specifies, and anything that paints a translucent edge _over_ a track has to account for the track underneath it.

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
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [0e2c676]
- Updated dependencies [6cfcea4]
  - @marigold/components@18.0.0-rc.5
  - @marigold/system@18.0.0-rc.5

## 6.0.0-beta.4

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

### Minor Changes

- c789dee: feat(DST-1381): add `master`/`admin` access variants to `Link` and `MenuItem` that mark actions requiring elevated access rights with an icon (lock = master, key = admin). `Badge` renders its `master`/`admin` variants with the same icons.

  The components render the icon as a decorative `<svg>` colored by the theme's access foreground tokens (which also keeps it visible in forced-colors mode). On `Link` and `MenuItem` the restriction is exposed to assistive technology through a visually hidden "Master"/"Admin" text label rendered after the visible label, so restricted links and menu items carry the access level in their accessible name. `Badge` renders no extra label because its visible text already is the access level, which rules out double announcements by design.

  Note that `variant` is a single axis: an access variant cannot be combined with another variant (e.g. `destructive` on `MenuItem`). For destructive actions that are access-restricted, the access variant takes precedence (`variant="master"`), with the destructive nature conveyed by the action's label and confirmation flow. See the Admin & Master Mark pattern docs.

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

- 9b613e6: feat(DST-1369): adopt the slot-configuration pattern in `Dialog`, `Drawer`, and `Tray`

  The three overlay components now follow the same slot-configuration pattern as `Panel` and `Card`. Each publishes the slot contexts at its root, so the title, description, and action primitives pick up the overlay's theme classes wherever they are dropped:

  - `Dialog.Title` / `Drawer.Title` / `Tray.Title` are thin wrappers over `<Title slot="title">`.
  - New `Dialog.Description` / `Drawer.Description` / `Tray.Description` wrap `<Description slot="description">`.
  - New `Dialog.Header` / `Drawer.Header` / `Tray.Header` are **optional** layout wrappers that group a title and description. A bare `<Title slot="title">` (or `<*.Title>`) without a header is a first-class, accessible authoring form — `aria-labelledby` resolves to it automatically.

  The compound-component API is unchanged. The `<header>` element that previously wrapped the title is gone; the title now carries the header chrome directly, with no change to the rendered visuals.

- cff8f37: feat(DST-1633): `Dialog` reveals a header seam once its body scrolls.

  **What changed:**

  - The `Dialog` header is borderless at rest and fades in a bottom hairline once the body scrolls beneath it, matching the `Sidebar`'s scroll-revealed seam. A short (non-scrolling) dialog stays seamless.
  - The scroll-seam mechanism is promoted from a private `Sidebar` utility to a reusable `ui-scroll-seam-*` primitive. It is the companion to `ui-scroll-edge` for the case where the header is a grid _sibling_ of the scrolling body rather than its ancestor. The seam color is a `--seam-color` custom property that defaults to `--color-border`.
  - The `Sidebar` is migrated onto the shared primitive with its color pinned to `--color-surface-border`, so it renders exactly as before.

  **Why:**

  A long dialog gave no cue that its body scrolled under the header. The `Sidebar` already had this affordance, and the `Dialog` is the second occurrence of the same header-over-scrolling-body structure, so the mechanism becomes a shared primitive instead of a copy.

  **Impact:**

  - `Dialog` gains the affordance automatically with no API change, covering both `<Dialog.Header>` and bare `<Title>` dialogs.
  - `Sidebar` is unchanged visually.
  - Browsers without CSS scroll-driven animations (for example Firefox) fall back to an always-on hairline, so every engine still shows a divider.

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

- 9fd4000: feat(DST-1439): give `SectionMessage` a neutral surface with a muted variant border

  `SectionMessage` no longer fills its background with a per-variant tint (`bg-info`, `bg-success`, `bg-warning`, `bg-destructive`). It now sits on a neutral `ui-surface` with neutral title and body text. The severity is carried by a muted per-variant colored border (the accent mixed halfway into the neutral border) plus the colored icon.

  This is a visible design change for every variant. Because the surface stays neutral, standard `<Button>` and `<Link>` actions placed inside read correctly instead of floating on a colored fill. On the old tint the default `<Button>` (variant `secondary`, which has its own `ui-surface` fill) rendered as a foreign chip on the colored container for every variant except error. The muted border sits at the container edge, away from the content, so it signals the variant without touching the actions. The border color is set through `ui-surface`'s `--ui-border-color` hook, which is registered as a non-inheriting custom property, so it stays scoped to the container and does not leak into nested action borders.

  Variants stay distinguishable without relying on color alone through the colored border, the distinct icon shape and color, and the title. The bordered, in-flow treatment keeps an inline message visually distinct from the floating, shadowed `<Toast>`. No API changes.

- dd044be: Add relative date presets to `Calendar`, `RangeCalendar`, `DatePicker`, and `DateRangePicker` via a new `presets` prop. On desktop the presets render as a quick-selection list beside the calendar. On small screens the grid renders first with a "Quick selection" row: inline calendars open the preset list in a bottom sheet, while the pickers switch their existing sheet to the list in place. Ships built-in localized presets (`today`, `yesterday`, `tomorrow`, `this-week`, `next-7-days`, `next-30-days`, `last-7-days`, `last-30-days`, `this-month`, `this-quarter`), supports custom presets with value resolvers, and exports `useDatePresets`/`useDateRangePresets` for userland compositions.
- ecd739f: feat(DST-1533): add `Table.Footer` component

  New `<Table.Footer>` renders a semantic `<tfoot>` after `<Table.Body>` for summary rows like totals, counts, or averages, composed from `<Table.Row>` and `<Table.Cell>` just like the body. Supports a `sticky` prop that pins the footer to the bottom of the viewport while scrolling, mirroring sticky table headers. Adds a matching `footer` theme entry to `theme-rui`.

- 51484fd: style(DST-1602): quiet surfaces — one shadow tier, raised caps, tonal panels

  The next iteration of the surface/elevation model: nothing in normal document
  flow casts a shadow anymore.

  - **One shadow tier.** `shadow-elevation-overlay` is the only remaining tier and
    means one thing — a surface floats above the page (Dialog, Drawer, Menu,
    Popover, Toast, ActionBar). `shadow-elevation-border` and
    `shadow-elevation-raised` are **removed**.
  - **Raised caps, not shadows.** Secondary Button and Menu trigger move to the new
    `ui-soft` cap; the cap itself is the lift, no drop shadow.
  - **Flat controls, tonal panels.** Fields become flat wells; Card, Panel, and the
    Accordion card variant separate from the gray page by fill instead of elevation.
  - **Softer structural lines & lighter backdrop.** `--color-border` and the modal
    backdrop are quieted to match the flatter surfaces.

  No component API changes — components using the removed shadow tokens are migrated
  in this release. Consumers referencing `--shadow-elevation-border` or
  `--shadow-elevation-raised` directly should move to `shadow-elevation-overlay` or
  a flat surface.

- 306fe23: feat(DST-1643): add a `fullscreen` size to `Dialog`

  `<Dialog size="fullscreen">` fills the viewport (minus a small margin) at every breakpoint, giving content-heavy picks room for search, filters, and a long scrollable list while the title and actions stay fixed. The existing `xsmall`/`small`/`medium`/`large` sizes are unchanged.

- 106821a: feat(DST-990): enrich `<Menu>` with selection visuals, keyboard shortcuts, and dividers

  `<Menu>` gains richer building blocks for advanced menus:

  - **Selected-item visuals.** In `selectionMode="single"` or `"multiple"`, items show a leading checkmark and a highlighted row, aligned like `<ListBox>`. Command menus (no `selectionMode`) render exactly as before.
  - **Keyboard-shortcut hints** via a new shared `<Keyboard>` primitive (a sibling to `<TextValue>` and `<Description>`). It renders a `<kbd>` key-cap on its own and adapts to its container, so inside a `Menu.Item` it becomes a muted, right-aligned hint wired to react-aria's `aria-describedby`.
  - **Dividers.** Drop the shared `<Divider>` between `<Menu.Item>`s to separate groups with a `role="separator"` line.

  **Breaking (`@marigold/system`):** the `Menu` record in the `Theme` type now requires a `keyboard` key. Custom themes implementing `Menu` must add it to keep compiling. All `@marigold/components` additions are backward compatible.

- be0eeb9: style(DST-1586): quieter sidebar navigation hierarchy and a seamless app shell

  The sidebar navigation now carries hierarchy with semantic tokens instead of raw
  charcoal values. The current page is an inset rounded pill (`selected` fill,
  `foreground` text); idle rows sit a step lighter on `secondary` and preview the
  pill in the `hover` charcoal. Section labels stay on `secondary` so they meet
  WCAG AA contrast and read as their own tier through treatment — uppercase,
  smaller, heavier, tracked — with an even gap opening above every section. The
  drill-in back action shares the nav-row pill geometry, so it aligns to the same
  content column and reads at the same weight as a nav item.

  The navigation is also denser: rows sit at a fixed 30px height with a tighter
  horizontal inset, section labels keep one even rhythm, and the sidebar toggle
  steps down to the small control size with a lighter icon — more rows per screen
  without losing the pill affordance.

  The app shell keeps exactly one structural line: the sidebar divider, now at
  full surface-hairline strength (it bounds the nav column so the branch rows'
  trailing chevrons anchor against it, and it stays perceivable at low vision).
  Every other shell line is gone — the sidebar header/footer hairlines and the
  `TopNavigation` bottom border — so regions separate on whitespace and the
  content panels carry the structure. The sticky `TopNavigation` reveals a bottom
  hairline only once page content scrolls underneath it (`ui-scroll-edge`, a
  scroll-driven progressive enhancement; non-supporting browsers simply stay
  borderless). The mobile sidebar drawer wears the overlay elevation,
  `Sidebar.Separator` steps up to the full-strength surface hairline, and the
  sidebar footer now sits on the same content column as the nav and quiets its
  links (secondary color, normal weight, nav-row pill on hover) so escape hatches
  read as a continuation of the nav rather than competing with it.

  When the nav scrolls, the sidebar's own sticky header and footer reveal a seam
  so mid-list rows never butt against them without a divider. Because the nav is
  a grid sibling between the two (not their ancestor), the seam is driven by a
  named scroll timeline the nav declares, hoisted into scope for the header via
  `timeline-scope` — a set of `ui-sidebar-seam-*` utilities marked non-reusable
  since they are specific to this layout. The header seam fades in as content
  scrolls under it; the footer seam shows while content remains below and fades
  out as the list bottoms out. Without scroll-driven animation support it falls
  back to an always-on hairline.

### Patch Changes

- e9996ef: feat(DST-1635): add a `bleed` prop to `Drawer.Content` so edge-aware children can span the full Drawer width.

  **What changed:**

  - `<Drawer.Content bleed>` drops the Drawer's horizontal content padding and publishes a `--bleed-px` custom property, mirroring `Panel.Content`'s `bleed`.
  - The horizontal padding shared by the sectioned overlay surfaces (`ui-panel-header` / `ui-panel-content` / `ui-panel-actions`) now comes from a single `--ui-panel-px` token, and a bled `Drawer.Content` re-publishes that exact token as `--bleed-px` so the two can't drift.
  - Edge-aware children stay aligned with the Drawer title while their dividers/backgrounds reach the Drawer edges: `Accordion` reads `--bleed-px` directly, and `Table`'s edge-cell padding now falls back to `--bleed-px` (after the Panel-only `--panel-px`), so it aligns inside a bled Drawer too.

  **Why:**

  Placing an `<Accordion>` (or `Table`) inside `<Drawer.Content>` previously trapped it inside the content padding, so item dividers and hover/selection backgrounds could not reach the Drawer edges. `bleed` gives the same full-width alignment `Panel.Content bleed` already offered.

  **Impact:**

  - Default behavior is unchanged: without `bleed`, `Drawer.Content` keeps the padded `ui-panel-content` and `--bleed-px` stays unset (children resolve their inset to `0px`). The `--ui-panel-px` token resolves to the same `24px` the surfaces used before, so Dialog/Drawer/Tray are visually identical.

- 13a1982: feat([DST-1339]): **FileField** gains a `size="small"` compact layout renders as a single-row input-height control (upload button + file list) instead of the full drop-zone, suited for space-constrained forms.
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

- 8418ee7: refactor(DST-1548): rename `Card.Body` to `Card.Content`

  Aligns the Card body sub-component with `Panel.Content` and `Page.Content` so all three container primitives expose the main body region under one name.

  **Breaking change:** `Card.Body` (`CardBody`) is removed. Rename usages to `Card.Content`:

  ```diff
  - <Card.Body>...</Card.Body>
  + <Card.Content>...</Card.Content>
  ```

  The `bleed` prop and padding behavior are unchanged. The internal `data-card-body` attribute has been removed to match `Panel.Content`.

  The `Card` theme slot key is renamed from `body` to `content` in the `@marigold/system` `Theme` type and in `@marigold/theme-rui`. Theme authors overriding this slot must rename their key accordingly.

- f1990eb: fix(DST-1551): round the `RangeCalendar` hover and focus highlight on days outside the selected range

  Days outside the selected range now round their hover and focus highlight to match the selected state, instead of showing a square highlight against the rounded endpoints. In-range cells stay square so the range fill still connects seamlessly.

- ae6644d: fix(DST-1560): align IconButton and Pagination to the control sizing token

  IconButton and Pagination hardcoded `h-9`/`size-9` instead of the `h-control`/`size-control` token that every other `ui-button-base` button uses. The values are identical today (`--spacing-control` = `2.25rem` = `h-9`), so there is no rendered change, but the literals would silently drift if the token were retuned. Also dropped IconButton's redundant `disabled:text-disabled disabled:cursor-not-allowed` classes, which `ui-button-base` already applies via `disabled:ui-state-disabled`.

- e911844: fix(DST-1560): correct the `@source inline` padding safelist to the real spacing tokens

  The padding safelist in `styles.css` still used the pre-rename vocabulary `{compact, tight, regular, relaxed, spacious}`, but the spacing tokens were long ago renamed to `{tight, snug, regular, relaxed, loose}`. As a result `compact`/`spacious` force-generated dead utility classes (resolving to undefined `--spacing-*` vars), while the real `snug`/`loose` tokens were never safelisted and so were unavailable in scanner-excluded stories and in the (unscanned) docs app. The leading family-less line was also stale — it predates the `square`/`squish`/`stretch` split.

  Replaced the three lines with the three inset-padding families (`square`/`squish`/`stretch`) using the real size names, so utility classes like `p-squish-relaxed` resolve to a concrete value and the full inset vocabulary is available where the scanner can't see it.

- f69ba1c: fix(DST-1560): restore the `Toast` close-button hover state

  The Toast close button kept its `transition-[color,box-shadow]` but lost its hover declaration, so it animated nothing on hover. Added `hover:text-foreground` so the icon darkens on hover, consistent with the system-wide convention that color (not background) animates on interactive controls.

- 90d8af7: fix(DST-1560): align Tray content padding and Card radius to the shared surface tokens

  `Tray` content used `p-2` while its own header and actions (and Dialog/Drawer content) follow the `ui-panel-content` rhythm (`px-6 py-4`), leaving the content visually out of step within the same component. Switched it to `ui-panel-content`.

  `Card` hardcoded `rounded-md` while the rest of the raised surface tier (`Panel`, `Accordion`) uses `rounded-surface`. Moved Card to `rounded-surface` in its `base` so every variant (`default`, `master`, `admin`) shares the same 8px corner, making the raised tier consistent.

- 136a4be: fix(DST-1560): use the defined `ui-scrollbar` utility on Drawer and Sidebar

  `Drawer` and `Sidebar` referenced `util-scrollbar`, which is not defined in the theme (only `ui-scrollbar` exists in `ui.css`), so they rendered without the themed scrollbar while Dialog, Tray, and ContextualHelp got it. Corrected both to `ui-scrollbar`.

- 018c055: fix(DST-1565): restore the ToggleButtonGroup divider, fix segment focus, and match Pagination hover

  Three polish fixes on the control surfaces:

  - **ToggleButtonGroup divider.** Segments in a group had a transparent right border, so no line separated them. The divider is restored with the opaque `border` token (the structural-line token, opaque on purpose so it never doubles up), removed on the last segment.
  - **ToggleButtonGroup focus (DST-1597).** The group was `overflow-hidden`, which clipped the focus outline of a full-height segment so it was hard to tell which segment was focused. The group no longer clips. The end segments round their own outer corners to match the frame, so the standard focus outline now renders unclipped around any segment.
  - **Pagination hover.** Unselected page numbers now pick up the same translucent ghost hover as the prev/next arrows. The selected page keeps its control fill and is left untouched.

- 018c055: refa(DST-1565): unify surfaces and controls on one boundary and elevation model

  `theme-rui` drew edges two different ways with no rule for which to use: a `background-clip` gradient border on surfaces, and an opaque `border` on controls. Both are replaced with a single model built on two independent axes.

  - The **boundary encodes role**. Both roles compose one role-neutral primitive, `ui-frame` (a fill, a 1px ring, and a radius). `ui-surface` and `ui-control` are siblings of it that differ only in the boundary token, so a control is never modeled as "a kind of surface". Surfaces (Card, Panel, Dialog, Menu) wear `ui-surface`, a quiet translucent hairline. Controls (Input, Select, fields, the neutral Button family, SegmentedControl) wear `ui-control`, the same charcoal stroke about 2.5× denser, reading as something to operate. Both are translucent, so the edge composites over its ground and stays consistent on white, the page background, or a tinted panel.
  - **Elevation encodes depth**, independently. Now that the ring owns the crisp edge, the three `shadow-elevation-*` tiers carry only lift, and controls sit on the lowest tier.

  Mechanics:

  - The surface boundary is a 1px Tailwind `ring` in the `box-shadow` chain, replacing the `1px solid transparent` plus `border-box` gradient that hijacked `background` and got covered by edge-to-edge children. `ui-state-error` swaps `--ui-border-color`, and the theming contract is unchanged.
  - New `--color-surface-border` (decorative surface rim) and `--color-control-border` (functional control edge). `--color-border` narrows to structural lines (dividers, grid lines, table rules) and stays opaque, because crossing translucent strokes double-darken at their intersections.
  - `ui-contrast` (primary Button, ActionBar) uses the same model inverted: a crisp dark ring plus light on the face (top glow, top-down gradient, top-edge highlight), all derived from `--ui-background-color`. `ui-contrast-destructive` is that recipe retinted red.
  - Elevation shadows retuned: the contact layer is cut and spread across lighter, warm-tinted, contained layers so dense fields stay calm.
  - The `Popover` owns the overlay surface. ListBox, Calendar, Menu, and Dialog render flat inside it and keep their own surface only when standalone.

  No breaking changes: visual refinement plus additive tokens.

- 0e4b915: refactor(DST-1585): drive SegmentedControl's reduced-motion scroll from CSS

  SegmentedControl now gates its selection-reveal scroll animation with the same
  CSS approach as Tabs: the scroll container carries `motion-safe:scroll-smooth`
  and the component's `scrollTo` uses `behavior: 'auto'`, which follows that CSS —
  animating when motion is allowed and jumping instantly under reduced motion.
  This replaces the previous JS `window.matchMedia('(prefers-reduced-motion)')`
  check. Behavior is unchanged; the initial mount reveal stays instant. No API
  change.

- 66a22e8: fix(DST-1628): apply the disabled state to the `Slider` track, fill, thumb, and value, dim the description text of disabled `SelectList`, `ListBox`, and `Menu` items, and show the not-allowed cursor on disabled items. The Slider slots drove their disabled styles off the bare `disabled:` variant on plain `<div>`s, where it never matches, so they now key off `group-disabled/field:`. The item description slots hardcoded `text-secondary`, which overrode the inherited disabled color, so they now add `group-disabled/option:text-disabled`. Disabled `SelectList` and `ListBox` items still showed the pointer cursor because the interactive `data-selection-mode:cursor-pointer` utility outranked `disabled:cursor-not-allowed` on source order, so the selectable cursor is now gated behind `not-disabled:`. `Menu` gained the `disabled:cursor-not-allowed` it was missing.
- 40b006e: fix(DST-1630): match the Panel collapsible header caret to the Accordion chevron. It rendered at the default 24px in the foreground color, while Accordion uses a 16px `text-secondary` caret, so the two collapsible patterns looked inconsistent. The Panel caret now renders at 16px and its color is driven by a new themeable `collapsibleIcon` slot (defaulting to `text-secondary` in the RUI theme).
- f817023: fix(DST-1631): keep the `RangeCalendar` within its container on small screens. Each month carried a hard `min-w-[250px]` with no breakpoint guard, so below `sm` (where the months stack) the calendar could not shrink and overflowed a narrow Panel. The floor is now gated to `sm` and up (`min-w-0 sm:min-w-[250px]`), letting the flexible-cell grid shrink to fit while the desktop two-across layout is unchanged.
- 5d0b6c0: fix(DST-1632): center the section `Loader` together with its label and give the `Table` drag handle edge spacing.

  The section `Loader` sized its container to a fixed square, so a labelled loader overflowed the box and the section wrapper centered the box instead of the spinner-and-label group. The spinner now carries the fixed size and the container is content-sized, so the whole group centers as one. The `Table` drag cell had no padding, leaving the grip flush against the row edge. It now uses the shared cell edge padding and its column matches the checkbox column width, so the grip lines up with its header and the first cell.

- e5701c4: feat(DST-1634): standardize `Input` trailing-action alignment and make `size="icon"` a public `Button` API.

  The `Input` leading icon is clamped to 16px so it no longer overlaps the placeholder. Every trailing action (clear button, chevron, loading spinner, or a custom icon button) now sits in a control-sized centered box flush to the edge, so its icon aligns at the same inset as the leading icon across `Input`, `SearchField`, `ComboBox`, `Autocomplete`, `TagField`, and `DatePicker`. `Button`'s `size="icon"` is now public and documented as the way to build an icon button, composing with any `variant` (for example `variant="ghost" size="icon"`).

  Migration: `variant="icon"` was never a real Button variant. It silently rendered a default button, so any usage from older docs should switch to `size="icon"` (with a variant, for example `variant="ghost" size="icon"`).

- a34b353: fix(DST-1636): simplify the Accordion `icon` slot to `pointer-events-none text-secondary`, matching Panel's `collapsibleIcon`. Drops the redundant `shrink-0` (already baked into `MorphCaret`) and the obsolete `transition-transform duration-250` (the caret morphs its path `d` rather than rotating). No visual change.
- 766a46b: feat(DST-1370): migrate `ContextualHelp`, `SectionMessage`, and `EmptyState` to the slot-configuration pattern

  - `SectionMessage.Title` now renders a semantic heading (`<h3>` by default) instead of a `<div>`, fixing an a11y gap. The level is configurable via the new `headingLevel` prop on `<SectionMessage>`. When a title is present, the container becomes a `role="group"` labelled by the title via `aria-labelledby`.
  - New `<SectionMessage.Description>` sub-component for a short summary between title and content.
  - `ContextualHelp.Title` now uses `slot="title"`, so the popover dialog gets a proper `aria-labelledby`. The title tag changes from `<h3>` to `<h2>` (same as `Dialog.Title`); visual appearance is unchanged.
  - New `<ContextualHelp.Description>` sub-component.
  - The `Theme` type now requires a `description` key on the `SectionMessage` and `ContextualHelp` style records; themes defining styles for these components must add it.
  - `EmptyState`'s `title` now renders as a semantic heading (`<h3>` by default, configurable via the new `headingLevel` prop), and its `description` renders through the `<Description>` primitive (same DOM as before, now sitting 4px below the title to match the description rhythm of the other components). The flat-props API is unchanged.
  - All three roots now also publish a `ButtonContext`, completing the slot-configuration set. It scopes action buttons (e.g. those placed in `SectionMessage.Content`, the `EmptyState` `action`, or `ContextualHelp` content) to a clean baseline so they never inherit a surrounding container's button cascade (such as a `Panel.Header`'s ghost/small look). No variant or positioning is imposed, so existing usage renders unchanged.

- 4d44517: fix: make Select and Menu overlay appear above Drawer on small screens

  On small screens, `Select` and `Menu` render their options in a `Tray` (bottom sheet). The `Tray` overlay had `z-40` in the theme while the `Drawer` overlay uses `z-50`, so the tray rendered behind an open drawer and was unreachable.

  Moved the `z-index` from the theme style file into the `TrayModal` component implementation (matching the project's z-index architecture rule), and raised it to `z-50`. Both the `Drawer` and `Tray` portal to `document.body`; at equal z-index, DOM order determines stacking. The `Tray` is always mounted after the `Drawer`, so it correctly appears on top.

- Updated dependencies [c789dee]
- Updated dependencies [28c4e40]
- Updated dependencies [9918172]
- Updated dependencies [f1990eb]
- Updated dependencies [d72b30a]
- Updated dependencies [be0eeb9]
- Updated dependencies [9b613e6]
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
- Updated dependencies [508ec2c]
- Updated dependencies [2a275bb]
- Updated dependencies [018c055]
- Updated dependencies [c30f224]
- Updated dependencies [0e4b915]
- Updated dependencies [51484fd]
- Updated dependencies [b6666b4]
- Updated dependencies [7605d46]
- Updated dependencies [40b006e]
- Updated dependencies [5d0b6c0]
- Updated dependencies [e5701c4]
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
- Updated dependencies [ccd3bb3]
- Updated dependencies [766a46b]
- Updated dependencies [0e3971a]
- Updated dependencies [4d44517]
  - @marigold/components@18.0.0-beta.4
  - @marigold/system@18.0.0-beta.4

## 6.0.0-beta.3

### Minor Changes

- 141a2cc: feat(DST-1373): adopt the slot-configuration pattern in `Card`

  `Card.Header` is now a slot provider: drop a `<Title>` and an optional `<Description>` directly inside it and the header wires up the heading level, id, accessible name, and theme classes automatically. A bare `<Title>` placed directly inside `<Card>` (no `Card.Header` wrapper) is also picked up by the root, so title-only cards can skip the header and still get the right padding and `aria-labelledby` wiring. `<Card>` itself now renders an `<article>` landmark and is automatically labelled by its `<Title>` via `aria-labelledby`, or by an explicit `aria-label`. A new `headingLevel` prop (default `3`) controls the underlying heading tag for the document outline.

  The theme `Card` slot map gains `title` and `description` entries — the typography previously carried on the `header` slot has moved to `title`. Variant text color now flows through a new `--card-accent` CSS custom property, so `master` and `admin` cards pick up the matching accent automatically. Raw `<Stack>` / `<Headline>` composition inside `Card.Header` still renders but does not pick up the slot wiring; prefer `<Title>` / `<Description>` going forward.

- bd45aee: feat(DST-876): add Card usage guidelines

  Renames the `Card.Preview` slot to `Card.Media` across components, theme, and docs. This is a breaking change: consumers using `<Card.Preview>`, the `data-card-preview` selector, or the `preview` theme slot key must migrate to `Card.Media`, `data-card-media`, and the `media` slot key respectively.

  Adds a "Usage" section to the Card docs covering when to use cards, media slot guidance.

- 263c5e6: feat(DST-1238): align Dialog with the shared `ui-panel-*` pattern

  Dialog now adopts the `ui-panel-content` and `ui-panel-actions` utilities already used by Drawer, Tray, and Sidebar. Visible changes are scoped to Dialog:
  - Actions gain a `border-t` divider as the interaction-zone marker
  - Content gains consistent `py-4` vertical padding (was `py-1`)
  - Actions padding becomes symmetric `py-4` (was `pt-4 pb-6`)
  - Responsive button stacking (`flex-col-reverse sm:flex-row`) remains Dialog-specific identity

  Dialog's header keeps its original treatment (`px-6 pt-6`, no border). It's a conversational opener that sits close to the message body, not a section divider above scrollable content — the ticket's "maintain unique identity where functionally necessary" guidance applies.

  New `ui-panel-content` utility (`overflow-y-auto outline-none px-6 py-4`) added; adopted by Dialog and Drawer. Tray retains its compact `p-2` content padding and Sidebar retains its tighter `px-3 py-1` nav padding because those areas have intentionally tighter densities.

  The `ui-panel-*` utilities are now documented with an inline docstring in `ui.css` clarifying they're for modal-style panels (Dialog/Drawer/Tray/Sidebar) and distinct from the `Panel` component.

  Drawer, Tray, and Sidebar have no visual change — Drawer migrates inline padding/scroll classes to the new `ui-panel-content` utility (identical CSS output); Tray and Sidebar style files are untouched.

  [DST-1238](https://reservix.atlassian.net/browse/DST-1238)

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
- 0760ecc: refactor(DST-1374): use `<TextValue>` and `<Description>` for selection-container items

  Consumer-facing JSX in component stories and documentation demos for `<Select>`, `<SelectList>`, `<ListBox>`, `<Menu>`, `<ComboBox>`, and `<Autocomplete>` now composes item content with the `<TextValue>` and `<Description>` primitives instead of hand-written `<Text slot="label">` / `<Text slot="description">`. The primitives are drop-in replacements that render the same RAC `<Text>` with the same default slot values, so rendering, `aria-describedby` wiring, and accessibility are identical.

  `<Menu.Item>` gains first-class `label` and `description` theme slots, mirroring `<SelectList.Option>`. `MenuItem` merges the Marigold theme classNames into RAC's `TextContext` so nested `<TextValue>` / `<Description>` pick up Menu styling without losing RAC's slot wiring. Menu items adopt a two-column grid layout (icon column + content column) so descriptions render below labels; existing plain-text and icon+text menu items are unaffected.

  The `Menu` theme type in `@marigold/system` is extended with required `label` and `description` slot keys. Consumers maintaining a custom theme that overrides `Menu` will need to add these two slots to satisfy the type. `@marigold/theme-rui` is updated accordingly in this release.

  No public API change on `Select.Option`, `SelectList.Option`, `ListBox.Item`, `Menu.Item`, `ComboBox.Option`, or `Autocomplete.Option`.

- 6430567: fix(DST-1436): drop `background` from hover transitions across `ui-surface`, `ui-surface-contrast`, `Button`, `Tabs`, `Table` (row + edit buttons), `LegacyTable`, `Sidebar` (navLink + backButton), `Calendar` cells, `SelectList`, and `ActionBar.clearButton`. Hover background flips now happen instantly, making high-frequency controls feel snappier and aligning Button variants (primary/secondary previously transitioned the background while ghost/destructive were already instant). Color, border, box-shadow, and transform transitions are preserved.
- 334688e: chore(DST-1364): migrate `ListBox` item label/description styling off descendant selectors

  `ListBox` now exposes `label` and `description` as first-class theme entries, and `ListBox.Item` injects their classNames into react-aria's `TextContext` (merging rather than replacing, so RAC's `aria-describedby` wiring is preserved) instead of styling `[slot=description]` via a descendant selector on `item`. This also benefits `Select.Option`, `ComboBox.Option`, and `Autocomplete.Option`, which re-export `ListBox.Item`.

  The `Theme` type in `@marigold/system` now requires `label` and `description` keys on the `ListBox` record, so custom themes implementing `ListBox` must add these entries. No public API change in `@marigold/components`; visually identical except `description` now explicitly sets `font-normal` (parity with `SelectList`).

- Updated dependencies [5945653]
- Updated dependencies [141a2cc]
- Updated dependencies [bd45aee]
- Updated dependencies [16bcb56]
- Updated dependencies [75cab86]
- Updated dependencies [0760ecc]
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

## 6.0.0-beta.2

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

### Patch Changes

- Updated dependencies [3a62175]
- Updated dependencies [2a34a64]
- Updated dependencies [61f917f]
- Updated dependencies [d51416c]
- Updated dependencies [a59d2dd]
- Updated dependencies [9a407ef]
  - @marigold/components@18.0.0-beta.2
  - @marigold/system@18.0.0-beta.2

## 6.0.0-beta.1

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

### Patch Changes

- 566c468: fix([DST-1295]): replace `gap` between `CheckboxGroup` and `RadioGroup` items with per-item padding so the full space between items is clickable. Vertical items now meet the 24px target-size minimum; horizontal spacing keeps visual parity. Standalone `Checkbox` is unaffected.

  Also align the label and icon: switched the inner row layout from `items-center` to `items-start` so the icon stays on the first line when the label wraps. `Radio` labels now use `leading-4` to match `Checkbox`, and `Radio`'s icon-to-label gap moves from an inline `gap-[1ch]` to the theme-driven `gap-x-2` for parity with `Checkbox`.

- 2014edf: fix(DST-1406): restore focus outline on virtualized ListBox items. RAC's virtualizer wrapper sets an inline `z-index: 0` per item, creating a stacking context the option's `focus-visible:z-1` cannot escape — adjacent wrappers paint on top in DOM order and clip the focused outline (most visible when the next item is `selected`). Lift the wrapper containing the focused option above its siblings so the outline is fully visible. Affects all virtualized listboxes (`Select`, `ComboBox`, `Autocomplete`).
- f8fbef9: fix([DST-1412]): fix multi-month Calendar/RangeCalendar layout at non-default widths. With three months at `width="1/2"` the third month overflowed the calendar wrapper because `min-w-[250px]` only sized for a single month; with `width="full"` the date grids stayed at content size while their columns expanded, leaving header text floating over empty space. Switch the calendar minimum to `min-w-fit` so multi-month grows to fit its natural content, and add `w-full` to `calendarGrid` so the date table fills its column.

  [DST-1412](https://reservix.atlassian.net/browse/DST-1412)

- 4742e8e: feat([DST-901]): styleProps for `width`, `maxWidth`, `height`, `space`, `spaceX`, `spaceY`, `pr`, `pl`, `pt`, `pb` now accept both numeric scale values (`4`) and their string equivalents (`"4"`). The public types are now declarative (`Scale | Fraction | WidthKeyword`, etc.) instead of being derived from the internal class-name maps.

  Components that previously resolved `width`, `maxWidth`, and `height` via class-name lookup (Form, Calendar, legacy Table column header / select-all cell, Slider, Scrollable, Switch, Grid) now resolve them through CSS custom properties (`createWidthVar` / `createHeightVar`) targeting `--width`, `--max-width`, `--height`. Those variables — along with `--container-width` and `--field-width` already used by `FieldBase` — are registered as non-inheriting (`@property … inherits: false`) in the RUI theme so they cannot leak into descendants.

  `createWidthVar` gained support for the previously missing keywords (`svh`, `lvh`, `dvh`, `px`, `container`), and a new `createHeightVar` helper was added. Both share a common factory and a base keyword set, so they remain trivially in sync.

  The runtime class-name maps `width`, `maxWidth`, `height`, `gapSpace`, `paddingSpace`, `paddingSpaceX`, `paddingSpaceY`, `paddingRight`, `paddingLeft`, `paddingTop`, `paddingBottom` are no longer exported from `@marigold/system`. These were internal utilities consumed only by `@marigold/components`. Use the prop types (`WidthProp`, `HeightProp`, …) and the CSS-var helpers (`createWidthVar`, `createHeightVar`, `createSpacingVar`) instead. The corresponding TypeScript prop types are unchanged.

- 5f2e9a0: fix([DST-1408]): drop `position: relative` from body in theme-rui preflight

  `themes/theme-rui/src/preflight.css` previously set
  `body { position: relative; overflow-x: clip }` to contain
  `@react-aria/live-announcer`'s portal. Empirically that containment
  isn't needed: the live-announcer node is a 1×1 px element with
  `overflow: hidden` and `clip-path: inset(50%)`, so its content cannot
  expand the document's scrollable area in any state — a synthetic
  test toggling `body.position` between `relative` and `static` with
  the announcer mounted produces identical `body.scrollWidth/scrollHeight`.

  Meanwhile, `position: relative` on `<body>` makes it the containing
  block for absolute portals (Tooltip, Popover, Menu, Select dropdown).
  React-aria's `useOverlayPosition` then takes a special-case branch
  that adds the page's scroll offset on top of itself when computing
  "available space above the trigger", producing a near-zero number
  even when the viewport has hundreds of pixels of headroom. Every
  overlay with a `top` placement (notably `<Tooltip>`) flips to
  `bottom`, and forcing `placement="top"` positions the overlay far
  off-screen because the same math is broken in both directions.

  Removing `position: relative` while keeping `overflow-x: clip`
  restores correct overlay placement without losing the defensive
  horizontal-scroll guard. `clip` does not establish a containing
  block for absolute descendants (per CSS Overflow Module Level 3), so
  the bug cannot reappear from this rule alone — but the file's
  comment now warns that `position`, `transform`, `contain`,
  `filter`, `backdrop-filter`, or `will-change: transform` on `<body>`
  would re-introduce it.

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
- Updated dependencies [cc568e3]
- Updated dependencies [566c468]
- Updated dependencies [9f4dc97]
- Updated dependencies [3c6a943]
- Updated dependencies [4742e8e]
- Updated dependencies [496a9f2]
- Updated dependencies [496a9f2]
- Updated dependencies [8b754f0]
- Updated dependencies [5744bbf]
- Updated dependencies [2d9d6fd]
- Updated dependencies [2ff7bda]
  - @marigold/components@18.0.0-beta.1
  - @marigold/system@18.0.0-beta.1

## 6.0.0-beta.0

### Major Changes

- adb8a18: feat(DST-1237): theme-owned breakpoints with CSS fallback

  Breakpoint resolution is now theme-driven: `useSmallScreen` and `useResponsiveValue` read `theme.screens` from the ThemeProvider context instead of relying on hardcoded values in `defaultTheme`. If no theme provides screens, the hooks fall back to reading Tailwind v4's `--breakpoint-*` CSS custom properties.
  - Added `screens` to `@marigold/theme-rui` (matches Tailwind v4 defaults)
  - Removed `screens` from `defaultTheme` in `@marigold/system`
  - Added `resolveScreens` utility for theme-first, CSS-fallback resolution

- f629319: refactor([DST-1283]): **Breaking Change** — Remove `<Multiselect>` (and the `react-select` dependency) from `@marigold/components`.

  Use `<TagField>` instead.

- d35022b: DST-878: Polish design tokens and add token documentation.

  **New color palette:**
  - Replace default gray scale with warm neutral "charcoal" palette (oklch, hue 54, 11 steps from 50-950)

  **Token renames and restructuring:**
  - Rename `brand` to `primary`, `muted-foreground` to `secondary`, `focus` to `focus-highlight`
  - Rename status token structure from `*-muted`/`*-muted-foreground`/`*-muted-accent` to `*`/`*-foreground`/`*-accent`
  - Add `disabled-surface` token for disabled control backgrounds
  - Add `overlay-backdrop` token for modal/tray backdrops
  - Update page background colors

  **New hover utilities:**
  - Add `ui-state-hover` utility (solid hover for list items, table rows, menu items)
  - Add `ui-state-hover-ghost` utility (translucent hover for ghost buttons, tabs, action bar)
  - Migrate all components from raw `hover:bg-hover`/`hover:bg-current/10` to the new utilities

  **Documentation:**
  - Add new Token Overview page with complete token reference
  - Add annotated UI diagram, color palette demo, Do/Don't guidance, hover and selection pattern docs
  - Remove outdated `design-tokens.mdx` and `design-token-guidelines.mdx` pages

- 968bc0b: DST-1209: Refactor elevation documentation and remove deprecated utilities.

  **Breaking: Remove `util-surface-*` utilities**
  - Delete `util-surface-sunken`, `util-surface-body`, `util-surface-raised`, `util-surface-overlay`
  - Remove `utils.css` from theme-rui build

  **Migration from legacy utilities:**

  | Old utility            | New replacement                                      |
  | ---------------------- | ---------------------------------------------------- |
  | `util-surface-sunken`  | Removed, use `bg-background` for the page base layer |
  | `util-surface-body`    | `bg-background` (no shadow needed)                   |
  | `util-surface-raised`  | `ui-surface shadow-elevation-raised`                 |
  | `util-surface-overlay` | `ui-surface shadow-elevation-overlay`                |

  **Documentation:**
  - Rewrite elevation page around the 3-tier shadow system (border, raised, overlay)
  - Add surfaces section explaining `bg-background`, `bg-surface`, `bg-muted`, and `ui-surface`
  - Add interactive demos, annotated SVG diagram, and per-tier Do/Don't guidelines
  - Add migration table from legacy `util-surface-*` to new tokens

  **Fixes:**
  - Fix broken `bg-bg-surface-*` tokens in card-elevation demo, inset-equal demo, and Columns story
  - Update Card docs elevation section to match new page structure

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
- 326f707: feat(theme-rui): preflight fixes, file layout refactor, token and export corrections

  A cohesive set of changes that (1) adds peer-dependency fixes needed
  for page-level scroll, (2) splits the theme's CSS into files with
  unambiguous roles, and (3) fixes a prefixer bug that stranded design
  tokens inside the scoped bundle.

  **New: `preflight.css`**

  Two peer-dependency fixes on the real `<html>` / `<body>`:
  - `html { scrollbar-gutter: stable }` — prevents a 1 px reflow when
    `@react-aria/overlays` locks the page (it sets `overflow: hidden`
    on `<html>` and compensates scrollbar width).
  - `body { position: relative; overflow-x: clip }` — contains the
    `@react-aria/live-announcer` portal (mounted at `top: -10000px;
left: -10000px`) so it cannot expand the document's scrollable
    area. `clip` (not `hidden`) keeps `position: sticky` on
    descendants working.

  These rules ship inside both entry points; the prefixer excludes
  `html`/`body` so the rules reach the document root while the rest
  of the bundle stays scoped to `[data-theme="rui"]`.

  **Scrollbar track**

  `ui-scrollbar`'s track is now transparent so the themed scrollbar
  blends into any surface.

  **File layout refactor**
  - `tokens.css` (new) — `@plugin` declaration and every design token
    in one place. Easy to find, easy to extend.
  - `theme.css` (Tailwind-native entry) — imports `preflight.css` +
    `tokens.css` + `ui.css` + `variants.css` and paints `<body>`
    directly. A Marigold-first app needs zero extra markup to get the
    theme's page background, text color, and font.
  - `styles.css` (pre-compiled entry) — imports the same base and
    paints `[data-theme="rui"]`. The consumer places the attribute on
    `<html>`, `<body>`, or a wrapper `<div>` to control where Marigold
    paints — whole-app or island.
  - `global.css` (removed, never released) — the body paint now lives
    inline in the two entry points that actually need it, so a shared
    file with ambiguous semantics is no longer necessary.

  **Two clean mental models**
  - Use `theme.css` with your own Tailwind build when Marigold is the
    whole app. Body paints automatically, tokens live at `:root`,
    utilities tree-shake against your content.
  - Use `styles.css` as a pre-compiled drop-in when Marigold is an
    island or you are not running Tailwind. Place `data-theme="rui"`
    wherever Marigold should paint.

  **Tokens at `:root`**

  `postcss-prefix-selector` previously rewrote `@theme`'s output from
  `:root, :host` to `[data-theme="rui"], [data-theme="rui"] :host`,
  which meant any unscoped rule could not resolve
  `var(--color-background)` because the variables were only declared
  inside the `[data-theme="rui"]` scope. The prefixer now excludes
  `:root`, `:host`, and `[data-theme="rui"]` in addition to
  `html`/`body`, so design tokens are emitted globally while utility
  classes remain scoped. The `[data-theme="rui"]` exclude uses a
  quote-agnostic regex so prettier round-trips don't reintroduce
  double-prefixing.

  **CSS exports carry a `style` condition**

  Tailwind v4's CSS resolver uses `conditionNames: ["style"]`.
  Bare-string export entries without a matching condition fail under
  strict resolvers, so every `.css` subpath now declares both `style`
  and `default` targets. The unused `./*` JS catchall is removed. New
  subpath exports: `./tokens.css`, `./preflight.css`.

  Existing documented imports (`theme.css`, `styles.css`) continue to
  work.

### Patch Changes

- 5cd5290: fix(DST-1359): align `ActionBar` action button spacing with the regular `Button`. The `actionButton` style in `theme-rui` was missing `gap-2 items-center justify-center`, which caused icons and labels inside ActionBar buttons to render without the proper spacing/alignment used by the ghost/default `Button`. Adding these utilities restores visual parity across the design system.
- 84d3213: Paint `Checkbox` and `Radio` controls with `bg-surface` so the inner area follows the theme surface token. Keeps the controls visually distinct over containers that paint a non-default background — e.g. a hovered or selected `SelectList` row. `Radio` already used `bg-surface` (added in DST-878 token polish); this brings `Checkbox` in parity.
- b7c132d: fix(DST-1354): restore collapsing `Table.EditableCell` edit trigger

  The overlay/ring affordance introduced in #5250 (DST-1275) did not read as editable in user testing: sighted users did not associate the hover ring with inline editing, and there was no discoverable trigger for keyboard or touch. This change reverts that approach and restores the explicit pencil edit button.

  The trigger collapses to zero layout space at rest (`w-0 overflow-hidden`) and expands on row hover or keyboard focus, so static layout remains clean while the affordance is discoverable the moment the user interacts with the row. When expanded, the wrapper switches to `overflow-visible` so the button's focus outline is not clipped. The cell itself stays clickable as a touch target. Enabled editable cells always truncate their content to stay aligned with column headers and match the single-line editing controls; disabled cells behave like a regular `Table.Cell`.

- f16b887: fix(DST-1352): use correct outline for focus + error state in compound fields
- 20a42b0: Rename universal spacing token from `none` to `collapsed` to avoid a Tailwind v4 collision. `--spacing-none` inside `@theme static` caused `leading-none` to resolve to `0` instead of `line-height: 1`. The new name `collapsed` is a semantic design term (cf. CSS margin collapse) that reads naturally in both gap (`space="collapsed"`) and padding (`inset="collapsed"`) contexts.
- 8902b10: fix: register `--ui-background-color`, `--ui-border-color`, and `--ui-highlight-color` as non-inheriting custom properties

  Previously, setting one of these variables on a themed surface (e.g. a destructive Panel overriding `--ui-border-color`) would cascade the value into every nested element that also reads `ui-surface`, tinting Inputs, Buttons, Cards, etc. with the parent's color.

  These three custom properties are now registered via `@property { inherits: false }`, so each surface resolves its own fallback via the existing `var(..., var(--color-…))` pattern and nested surfaces keep their defaults.

- Updated dependencies [adb8a18]
- Updated dependencies [326f707]
- Updated dependencies [b7c132d]
- Updated dependencies [6587493]
- Updated dependencies [f16b887]
- Updated dependencies [f629319]
- Updated dependencies [93f9ef1]
- Updated dependencies [8326bf7]
- Updated dependencies [bfea9df]
- Updated dependencies [8326bf7]
- Updated dependencies [1cac70d]
- Updated dependencies [cddcfd3]
- Updated dependencies [e33a1e7]
- Updated dependencies [20a42b0]
- Updated dependencies [00d93c8]
- Updated dependencies [c2a1c72]
- Updated dependencies [724f0ce]
- Updated dependencies [62cca29]
- Updated dependencies [de34b15]
- Updated dependencies [04111ca]
  - @marigold/system@18.0.0-beta.0
  - @marigold/components@18.0.0-beta.0

## 5.5.1

### Patch Changes

- cd9dd4d: fix(DSTSUP-266): render the required-field asterisk via a `ui-required-indicator` utility

  The required indicator (the red `*` after a label) was defined inline as `after:content-["*"]`. That quoted arbitrary value does not survive JS compilation into an extractable class name (`content-["*"]` becomes `content-[\"*\"]`), so consumers that regenerate Tailwind by scanning the compiled theme packages (the Marigold starter, StackBlitz, `@reservix/core`) never generated a rule for it and the asterisk was invisible. It kept working in Storybook and the docs because those read the source or the pre-built CSS.

  The indicator is now a named `ui-required-indicator` utility with its value defined in CSS (`ui.css`). The class name is quote-free, so it survives compilation and renders regardless of how a consumer builds its styles.

- Updated dependencies [76fca24]
  - @marigold/components@17.9.1
  - @marigold/system@17.9.1

## 5.5.0

### Minor Changes

- ed2d9ae: feat(DST-1551): add `DateRangePicker` component

  New `<DateRangePicker>` lets users enter or select a start–end date range through a single field, mirroring `<DatePicker>`'s API and behaviour. Two date inputs (`start`/`end`) sit in one field group with a calendar button that opens a `<RangeCalendar>` in a popover on desktop and a tray on small screens. Supports per-input paste (ISO/EU/US formats), `granularity` (inline time segments), `visibleDuration` (up to three months), and the usual Marigold field props (`disabled`, `readOnly`, `required`, `error`, `errorMessage`, `description`, `minValue`, `maxValue`, `dateUnavailable`, `width`, `variant`, `size`). Adds a matching `DateRangePicker` theme entry to `theme-rui`.

### Patch Changes

- ed2d9ae: fix(DST-1551): round the `RangeCalendar` hover and focus highlight on days outside the selected range

  Days outside the selected range now round their hover and focus highlight to match the selected state, instead of showing a square highlight against the rounded endpoints. In-range cells stay square so the range fill still connects seamlessly.

- 24354a9: fix(DST-1560): correct the `@source inline` padding safelist to the real spacing tokens

  The padding safelist in `styles.css` still used the pre-rename vocabulary `{compact, tight, regular, relaxed, spacious}`, but the spacing tokens were long ago renamed to `{tight, snug, regular, relaxed, loose}`. As a result `compact`/`spacious` force-generated dead utility classes (resolving to undefined `--spacing-*` vars), while the real `snug`/`loose` tokens were never safelisted and so were unavailable in scanner-excluded stories and in the (unscanned) docs app. The leading family-less line was also stale — it predates the `square`/`squish`/`stretch` split.

  Replaced the three lines with the three inset-padding families (`square`/`squish`/`stretch`) using the real size names, so utility classes like `p-squish-relaxed` resolve to a concrete value and the full inset vocabulary is available where the scanner can't see it.

- 4d44517: fix: make Select and Menu overlay appear above Drawer on small screens

  On small screens, `Select` and `Menu` render their options in a `Tray` (bottom sheet). The `Tray` overlay had `z-40` in the theme while the `Drawer` overlay uses `z-50`, so the tray rendered behind an open drawer and was unreachable.

  Moved the `z-index` from the theme style file into the `TrayModal` component implementation (matching the project's z-index architecture rule), and raised it to `z-50`. Both the `Drawer` and `Tray` portal to `document.body`; at equal z-index, DOM order determines stacking. The `Tray` is always mounted after the `Drawer`, so it correctly appears on top.

- Updated dependencies [ed2d9ae]
- Updated dependencies [e686474]
- Updated dependencies [2fc7b96]
- Updated dependencies [508ec2c]
- Updated dependencies [4d44517]
  - @marigold/components@17.9.0
  - @marigold/system@17.9.0

## 5.4.1

### Patch Changes

- Updated dependencies [bdda185]
- Updated dependencies [a609642]
- Updated dependencies [60b6e03]
  - @marigold/components@17.8.0
  - @marigold/system@17.8.0

## 5.4.0

### Minor Changes

- f4608c6: feat(DSTSUP-262): add `large` size to Dialog for wider layouts

  `Dialog` (and `ConfirmationDialog`, which inherits the prop) now accepts `size="large"`, which sets the dialog width to `1024px` — matching the Tailwind `lg` breakpoint. Use it for content that doesn't fit the previous `medium` cap of `768px`, e.g. multi-month calendars or wider forms. The existing `min()` width formula keeps the dialog viewport-safe on smaller screens.

### Patch Changes

- Updated dependencies [a6a1cb3]
- Updated dependencies [f4608c6]
- Updated dependencies [4242aa1]
- Updated dependencies [da46e58]
- Updated dependencies [e0d5c7b]
  - @marigold/components@17.7.0
  - @marigold/system@17.7.0

## 5.3.2

### Patch Changes

- 9436cbc: fix(DST-1482): make the `width` prop size field components again

  Setting `width` on a field component (`<Select>`, `<TextField>`, `<NumberField>`, …) had no visible effect — the field sized to its content and consumers had to wrap it in an extra element. `FieldBase` sets the `--field-width` CSS variable for its child field element to consume via `w-(--field-width)`, but the variable was registered with `@property … { inherits: false }`, so it never reached the child and `width` fell back to `auto`.

  `--field-width` is now registered with `inherits: true`, restoring the intended parent→child handoff. The same-element layout variables (`--width`, `--max-width`, `--height`, `--container-width`) keep their non-inheriting leak protection.

  Also clarifies in the prop docs that numeric `width` values are spacing-scale tokens, not pixels: `width={64}` resolves to `calc(var(--spacing) * 64)` ≈ 16rem (256px).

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
  - @marigold/system@17.6.0

## 5.3.1

### Patch Changes

- 6517e25: fix(DST-1447): honor `prefers-reduced-motion: reduce` globally. The theme now disables every CSS transition when the user (or Chromatic during VRT) requests reduced motion. CSS `@keyframes` animations are left alone so intentional motion (Sidebar slide-in, Drawer entrance, spinners) keeps working, and real users without the preference see no change. Side effect: stabilizes Chromatic visual regression snapshots that previously flickered when a focus-color transition was captured mid-frame on Autocomplete, Select, ComboBox, and Tray stories.
- Updated dependencies [3b29d91]
- Updated dependencies [c65d2a7]
  - @marigold/components@17.5.1
  - @marigold/system@17.5.1

## 5.3.0

### Minor Changes

- 727163c: feat([DST-1134]): add `<RangeCalendar>` component (alpha)

  Adds a new `<RangeCalendar>` for selecting a contiguous or non-contiguous date range, built on react-aria's `<RangeCalendar>` with Marigold conventions (`disabled`, `readOnly`, `error`, `dateUnavailable`, `allowsNonContiguousRanges`). Supports up to three side-by-side months via `visibleDuration`, stacking vertically below the `sm` breakpoint; the same responsive stacking now applies to multi-month `<Calendar>` for parity. `description` and `errorMessage` route through `<FieldBase>` so the help/error UI matches the rest of the form-component family (TriangleAlert icon + HelpText container). Ships as an alpha component with a stub docs page under the form section.

  [DST-1134](https://reservix.atlassian.net/browse/DST-1134)

- 6587493: refa([DST-1298]): Refactor Divider component: API, styling, and docs

  We fixed the vertical orientation of the divider, which previously didn't work.
  Added new Divider stories and updated the Divider docs.

### Patch Changes

- 5cd5290: fix(DST-1359): align `ActionBar` action button spacing with the regular `Button`. The `actionButton` style in `theme-rui` was missing `gap-2 items-center justify-center`, which caused icons and labels inside ActionBar buttons to render without the proper spacing/alignment used by the ghost/default `Button`. Adding these utilities restores visual parity across the design system.
- f8fbef9: fix([DST-1412]): fix multi-month Calendar/RangeCalendar layout at non-default widths. With three months at `width="1/2"` the third month overflowed the calendar wrapper because `min-w-[250px]` only sized for a single month; with `width="full"` the date grids stayed at content size while their columns expanded, leaving header text floating over empty space. Switch the calendar minimum to `min-w-fit` so multi-month grows to fit its natural content, and add `w-full` to `calendarGrid` so the date table fills its column.

  [DST-1412](https://reservix.atlassian.net/browse/DST-1412)

- 4742e8e: feat([DST-901]): styleProps for `width`, `maxWidth`, `height`, `space`, `spaceX`, `spaceY`, `pr`, `pl`, `pt`, `pb` now accept both numeric scale values (`4`) and their string equivalents (`"4"`). The public types are now declarative (`Scale | Fraction | WidthKeyword`, etc.) instead of being derived from the internal class-name maps.

  Components that previously resolved `width`, `maxWidth`, and `height` via class-name lookup (Form, Calendar, legacy Table column header / select-all cell, Slider, Scrollable, Switch, Grid) now resolve them through CSS custom properties (`createWidthVar` / `createHeightVar`) targeting `--width`, `--max-width`, `--height`. Those variables — along with `--container-width` and `--field-width` already used by `FieldBase` — are registered as non-inheriting (`@property … inherits: false`) in the RUI theme so they cannot leak into descendants.

  `createWidthVar` gained support for the previously missing keywords (`svh`, `lvh`, `dvh`, `px`, `container`), and a new `createHeightVar` helper was added. Both share a common factory and a base keyword set, so they remain trivially in sync.

  The runtime class-name maps `width`, `maxWidth`, `height`, `gapSpace`, `paddingSpace`, `paddingSpaceX`, `paddingSpaceY`, `paddingRight`, `paddingLeft`, `paddingTop`, `paddingBottom` are no longer exported from `@marigold/system`. These were internal utilities consumed only by `@marigold/components`. Use the prop types (`WidthProp`, `HeightProp`, …) and the CSS-var helpers (`createWidthVar`, `createHeightVar`, `createSpacingVar`) instead. The corresponding TypeScript prop types are unchanged.

- b7c132d: fix(DST-1354): restore collapsing `Table.EditableCell` edit trigger

  The overlay/ring affordance introduced in #5250 (DST-1275) did not read as editable in user testing: sighted users did not associate the hover ring with inline editing, and there was no discoverable trigger for keyboard or touch. This change reverts that approach and restores the explicit pencil edit button.

  The trigger collapses to zero layout space at rest (`w-0 overflow-hidden`) and expands on row hover or keyboard focus, so static layout remains clean while the affordance is discoverable the moment the user interacts with the row. When expanded, the wrapper switches to `overflow-visible` so the button's focus outline is not clipped. The cell itself stays clickable as a touch target. Enabled editable cells always truncate their content to stay aligned with column headers and match the single-line editing controls; disabled cells behave like a regular `Table.Cell`.

- f16b887: fix(DST-1352): use correct outline for focus + error state in compound fields
- 8902b10: fix: register `--ui-background-color`, `--ui-border-color`, and `--ui-highlight-color` as non-inheriting custom properties

  Previously, setting one of these variables on a themed surface (e.g. a destructive Panel overriding `--ui-border-color`) would cascade the value into every nested element that also reads `ui-surface`, tinting Inputs, Buttons, Cards, etc. with the parent's color.

  These three custom properties are now registered via `@property { inherits: false }`, so each surface resolves its own fallback via the existing `var(..., var(--color-…))` pattern and nested surfaces keep their defaults.

- Updated dependencies [727163c]
- Updated dependencies [3c6a943]
- Updated dependencies [4742e8e]
- Updated dependencies [b7c132d]
- Updated dependencies [6587493]
- Updated dependencies [f16b887]
- Updated dependencies [1cac70d]
- Updated dependencies [5744bbf]
- Updated dependencies [e33a1e7]
- Updated dependencies [c2a1c72]
- Updated dependencies [2ff7bda]
- Updated dependencies [de34b15]
- Updated dependencies [04111ca]
  - @marigold/components@17.5.0
  - @marigold/system@17.5.0

## 5.2.4

### Patch Changes

- 5dfb6da: Remove muted text color from Dialog content slot for better readability
- bbf0832: refactor([DSTSUP-245]): Clean up Calendar styles

  Move hardcoded Tailwind classes from Calendar component files into theme slots, reduce cell padding from `p-2` to `p-1`, and add new `calendarHeading` theme slot.

- 85b2eb0: fix(DST-1275): improve EditableCell hover/focus affordance with data-editable attribute
- d341a9d: Fix CJS export paths pointing to non-existent `.js` files. Since tsdown 0.16.0, output uses `.cjs` extensions but `main`, `types`, and `exports` fields were never updated to match.
- d6507d5: Switch focus ring implementation from `box-shadow` (`ring-*`) to CSS `outline` to prevent clipping in scrollable containers and improve Windows High Contrast Mode accessibility. Replace `transition-all` and `transition-colors` with explicit `transition-[color,background-color]` to prevent outline-color from animating on focus. Redistribute padding from compound component containers to individual sub-components (Dialog, ContextualHelp, Accordion) so focus outlines have breathing room inside overflow boundaries.
- 27d13b7: fix([DSTSUP-245]): Calendar Days alinged centered through class
- 49fc2e2: fix(DST-1278): unify Table row hover styles for href and selectionMode rows
- Updated dependencies [f4f7a05]
- Updated dependencies [bbf0832]
- Updated dependencies [3f77810]
- Updated dependencies [85b2eb0]
- Updated dependencies [d341a9d]
- Updated dependencies [f560d95]
- Updated dependencies [a4b467f]
- Updated dependencies [50566a2]
- Updated dependencies [203baca]
- Updated dependencies [969c8cc]
  - @marigold/components@17.4.0
  - @marigold/system@17.4.0

## 5.2.3

### Patch Changes

- Updated dependencies [d3374cd]
  - @marigold/components@17.3.1
  - @marigold/system@17.3.1

## 5.2.2

### Patch Changes

- 6a29a6c: style([DST-1256]): Replace hardcoded values with semantic tokens
- f3068d7: fix([DST-1255]): Use correct semantic tokens in Tag and Slider style files
- Updated dependencies [a48059c]
- Updated dependencies [6a29a6c]
- Updated dependencies [548dcb4]
  - @marigold/components@17.3.0
  - @marigold/system@17.3.0

## 5.2.1

### Patch Changes

- fd6f323: bugfix[DST-1250]: fix broken style in `<Menu>`
  - @marigold/system@17.2.1
  - @marigold/components@17.2.1

## 5.2.0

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

- e6091b6: Export `appearances` map from `@marigold/theme-rui/appearances`

  The theme package now exports a typed `appearances` object (and `Appearances` type) via `@marigold/theme-rui/appearances`. This map is auto-generated during the build from component style files and contains the available `variant`/`size` keys for each themed component.

  This removes the duplicated `build-appearances.mjs` scripts that previously existed in `docs`, replacing them with a single source of truth in the theme package.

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

- cf56729: Add explicit `types` condition to package exports for reliable type resolution.
- 5d4c915: feat([DST-1240]): Add auto-collapse behavior to Breadcrumbs. The `maxVisibleItems` prop now defaults to `'auto'`, which uses a `ResizeObserver` to progressively show or hide breadcrumb items based on available container width.
- 28eba72: Improve color contrast ratios to meet WCAG AA standards.

  **Token changes (theme.css):**
  - Bump `muted-foreground` from stone-500 to stone-600 (4.71:1 → 7.55:1)
  - Bump `disabled-foreground` from stone-400 to stone-500 (2.37:1 → 4.71:1)
  - Bump `placeholder` from stone-500 to stone-600 (4.71:1 → 7.55:1)

  **Component fixes:**
  - Remove opacity modifiers (`/80`, `/70`) on muted-foreground in Calendar, ComboBox, Select, DatePicker, and Input
  - Replace `text-foreground/60` in Table editable cells with `text-muted-foreground`
  - Replace `marker:text-foreground/50` in List with `marker:text-muted-foreground`
  - Replace `opacity-60` in Accordion icon and Menu item SVGs with `text-muted-foreground`
  - Replace `disabled:opacity-50` in Tabs with `disabled:text-disabled-foreground`
  - Replace hardcoded `bg-stone-300`/`bg-stone-800` in Table drop indicator with `bg-border`/`bg-brand` tokens
  - Fix bug where `disabled:text-gray-50` made Input icons nearly invisible

- b61ba43: Refined elevation shadow tokens: `shadow-elevation-border` is slightly more subtle with symmetric spread; `shadow-elevation-raised` softens the crisp first layer and is a touch darker overall.
- 7ca2eb1: feat([DST-1227]): 💄 Implement Animated Transitions for Tabs Component, The active tab underline must slide smoothly between items
- f7870ce: Reinforce floating Drawer panel boundary with darker border and spread shadow
- a3e3e8e: Replace fixed `hover:bg-hover hover:text-foreground` with `hover:bg-current/10` on ghost-style buttons. The new value uses `currentColor` at 10% opacity so the hover background adapts to any container (light or dark) without forcing a fixed stone-100 background or overriding text color. Applied consistently to `Button` (ghost, destructive-ghost), `IconButton`, `Pagination`, `Tabs`, and `Table` editable-cell action buttons.
- beebd7c: Improve ListBox and Menu usability on mobile screens (DST-1210).
  - Align `useSmallScreen` hook with Tailwind's `sm` breakpoint by deriving the value from `defaultTheme.screens.sm` using CSS Media Queries Level 4 range syntax (`width < 640px`)
  - Add `max-sm:min-h-11` (44px) to ListBox and Menu items for WCAG 2.1 touch targets on mobile
  - Replace `min-[600px]:` with `sm:` in Table editable cell styles for breakpoint consistency
  - Refactor `useSmallScreen` to use `MediaQueryList.addEventListener('change')` instead of `window.resize`
  - Extract shared `mockMatchMedia` test helper into `test.utils`

- 9de007c: Align `Menu` button styles with `Button` by reusing `buttonBase` — consistent sizing, hover, disabled, and pending states across both components.
- ed2baef: fix(NumberField): prevent group from appearing disabled when stepper hits min/max boundary
- a715f08: Add shared CSS utilities `ui-interactive`, `ui-press`, `ui-panel-header`, and `ui-panel-actions` to reduce repeated style patterns across component theme files.
- 600d09f: fix(DSTSUP-233): Added card shadows to master- and adminmark
- 1ec6788: Set explicit `py-0` on table column headers to prevent external systems from overriding vertical padding
- f63e57f: refactor(DST-1233): remove tailwindcss-animate, standardize overlay animations
- Updated dependencies [91eb222]
- Updated dependencies [ed928a0]
- Updated dependencies [cf56729]
- Updated dependencies [5d4c915]
- Updated dependencies [b3c7085]
- Updated dependencies [3019d28]
- Updated dependencies [efbd292]
- Updated dependencies [7ca2eb1]
- Updated dependencies [95c22b6]
- Updated dependencies [4a24ad6]
- Updated dependencies [beebd7c]
- Updated dependencies [b115fda]
- Updated dependencies [61bfc60]
- Updated dependencies [470d81c]
- Updated dependencies [600d09f]
- Updated dependencies [c3bf8e4]
- Updated dependencies [f63e57f]
- Updated dependencies [d963df2]
  - @marigold/components@17.2.0
  - @marigold/system@17.2.0

## 5.1.0

### Minor Changes

- fd1b092: feat(DST-1219): Improve click area of `<TagField>`

  Improves the click area of the TagField component so that clicking
  anywhere on the field (not just the chevron button) opens the dropdown.

### Patch Changes

- a3042ed: fix(DST-1220): Update to use ui classes instead of util classes in components
- Updated dependencies [fd1b092]
- Updated dependencies [a3042ed]
  - @marigold/components@17.1.0
  - @marigold/system@17.1.0

## 5.0.1

### Patch Changes

- fb32888: Add `ui.css` with reusable UI component utilities (input, surface, state styles) to the theme build output.
  - @marigold/system@17.0.1
  - @marigold/components@17.0.1

## 5.0.0

### Major Changes

- 44d01a6: feat(DST-1141): Update `<Card>` to use semantic spacing and add `stretch` property
  - `<Card>` uses semantic spacing
  - Added `stretch` in favor of `size="full"`
  - Updated test suite
  - Fixed that the `<Card>` always take full width

- 63f1603: style([DST-1143]): Improve ContextualHelp sizes

  **Breaking Change**: Sizes have been removed, the default has a new style.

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

### Minor Changes

- d8ce791: feat([DST-1092]): Add TagField component and deprecate Multiselect
  - Add `<TagField>` component: a multi-select field that displays selected items as removable tags with a searchable dropdown, built on react-aria's Select, Autocomplete, and TagGroup
  - Support for controlled/uncontrolled selection, disabled state, error state, disabled keys, sections, and custom empty state
  - Deprecate `<Multiselect>` component with updated docs pointing to `<TagField>`

- 0c00d1d: refa(DST-1001): Added a set of relational spacing tokens for future use. Provided documentation explaining the semantic spacing system.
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

### Patch Changes

- 34c785a: style([DST-1154]): Update Admin/Master Badge Styling
- f756051: fix(DST-1192): Do not show button as pressed when used to "expand" something
- 2e3f7d2: fix(DST-1188): Correctly apply elevation shadows
- 00a3c81: fix(DST-1205): Fix visuals of `<NumberField>` stepper when disabled using min/max
- 01e6bdb: [DST-1157]: introduce new `<ActionBar>` alpha component
- a0564dc: style(DST-1158): Set table background color to white.
- 282b330: fix([DST-1170]): Update Drawer styles to take full height on small screens when position top or bottom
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
- b7c64cc: fix(Checkbox): Correctly apply focus styling on checkboxes
- 8a70185: refa(DST-974): Refactoring width property on `FieldBase` and Form Elements like `Input`, `TextArea`, `DateInput` and `Select`. Labels and HelpText can now be wider as the actual input field.
- Updated dependencies [d8ce791]
- Updated dependencies [34c785a]
- Updated dependencies [96e145a]
- Updated dependencies [196172e]
- Updated dependencies [cfa9b99]
- Updated dependencies [00a3c81]
- Updated dependencies [cc61968]
- Updated dependencies [01e6bdb]
- Updated dependencies [2244030]
- Updated dependencies [6c071f0]
- Updated dependencies [44d01a6]
- Updated dependencies [63f1603]
- Updated dependencies [7928a23]
- Updated dependencies [5a90757]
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
- Updated dependencies [b7c64cc]
- Updated dependencies [8a70185]
  - @marigold/components@17.0.0
  - @marigold/system@17.0.0

## 4.0.2

### Patch Changes

- 89acee4: feat: Add a generic spacing scale that can be used with `createSpacingVar`
- Updated dependencies [89acee4]
- Updated dependencies [4ac589b]
- Updated dependencies [d720c5e]
- Updated dependencies [0b8ca1e]
- Updated dependencies [c5bd98b]
  - @marigold/components@16.1.0
  - @marigold/system@16.1.0

## 4.0.1

### Patch Changes

- Updated dependencies [77a64e8]
- Updated dependencies [b90a67e]
  - @marigold/components@16.0.1
  - @marigold/system@16.0.1

## 4.0.0

### Major Changes

- b947276: style(DST-1089): Add expand/collapse animation to `<Accordion>`
- f10119a: refa(DST-1109): Remove required indicator from the label's text content

  **BREACKING CHANGE:** We removed the `indicator` styling from `<Label>`. The component is no longer a multi-part component. Rather than styling the required indicator through a dedicated part (previsouly `indicator`), you can now apply it anyway you want, for example by using `'group-required/field:after:content-["*"]'`.

### Minor Changes

- 98bf929: [DST-1075]: Introduce `<FileField>`component

### Patch Changes

- 832e3fa: fix(styles): Remove extra spacing when hidden/a11y elements are causing it
- 13b5c4b: fix(DST-1112): Show focus ring of `<CloseButton>` only when focused with keyboard
- 2ac63f7: fix([DSTSUP-196]): Fix Listbox layout when more than one element is used.
- 57a2bd3: style([DST-1126]): Fix Breadcrumb styling
- 0040853: fix(docs): Remove old broken Tailwind plugins
- 62692a6: style(DST-1086): Add a new destructive button variant
- 4eebff4: [DSTSUP-191]:
  Breaking chnge: `<XLoader />` renamed to `<Loader />`
  Added a new prop `loaderType` which is by default `cycle`. New option `cycle` shows a spinning cycle.
- Updated dependencies [832e3fa]
- Updated dependencies [845f26c]
- Updated dependencies [1e98c67]
- Updated dependencies [9027ce9]
- Updated dependencies [b947276]
- Updated dependencies [2ac63f7]
- Updated dependencies [29494b4]
- Updated dependencies [98bf929]
- Updated dependencies [57a2bd3]
- Updated dependencies [62692a6]
- Updated dependencies [f10119a]
- Updated dependencies [4eebff4]
  - @marigold/components@16.0.0
  - @marigold/system@16.0.0

## 3.0.3

### Patch Changes

- 2d7f163: fix(SectionMessage): Fix Section Message Styles
  - @marigold/system@15.4.3
  - @marigold/components@15.4.3

## 3.0.2

### Patch Changes

- 961eaf5: fix: Make `grid-templates-areas` class more robust
  - @marigold/system@15.4.2
  - @marigold/components@15.4.2

## 3.0.1

### Patch Changes

- Updated dependencies [d710177]
  - @marigold/components@15.4.1
  - @marigold/system@15.4.1

## 3.0.0

### Major Changes

- 77e0417: fix([DST-1078]): Fix scrolling within `<ContextualHelp>`

### Minor Changes

- e985fe2: feat([DST-1091]): Add multiselection mode to `<Select>`

### Patch Changes

- f621653: feat([DSTSUP-187]): Enhance Toast component with action support
  - Introduced `action` property
  - Update description to support JSX

- 35df36a: style([DST-1082]): Use correct accordion font-size
- Updated dependencies [f621653]
- Updated dependencies [025d6e9]
- Updated dependencies [ffbebd0]
- Updated dependencies [e985fe2]
- Updated dependencies [9ec4620]
- Updated dependencies [77e0417]
  - @marigold/components@15.4.0
  - @marigold/system@15.4.0

## 2.3.0

### Minor Changes

- 4395d2e: feat([DST-1047]): Improve `<List>` styles and add `small` variant
- 5e62b84: feat([DST-1051]): Introduce `ConfirmationDialog`
- beeba04: feat([DST-1042]): Add "destrutive" variant to `<Menu.Item>`

### Patch Changes

- fa1f489: fix(Link): Add 'text-sm' class to Link component styles
- 217d415: fix([DST-1054]): Add missing font color in accordion component
- f22bfdd: fix([DST-1053]): Add missing background-color for Accordion
- 061b5e9: feat([DST-1050]): Card master and adminmark variant
- 89e2b70: fix(Tag): Adjust tag styles (no extra padding if empty state is small, e.g. only text)
- 8fa6736: fix([DST-1057]): Add missing background color for master and admin badge
- ce13acf: fix([DST-1046]): Remove extra padding at the bottom of `<Select>`.
- Updated dependencies [95b55b8]
- Updated dependencies [c6fb6c2]
- Updated dependencies [bad3ef4]
- Updated dependencies [ba5f502]
- Updated dependencies [4395d2e]
- Updated dependencies [97adc14]
- Updated dependencies [061b5e9]
- Updated dependencies [91a5e7b]
- Updated dependencies [baf550b]
- Updated dependencies [4ccbec2]
- Updated dependencies [5e62b84]
- Updated dependencies [ce996ae]
- Updated dependencies [beeba04]
  - @marigold/components@15.3.0
  - @marigold/system@15.3.0

## 2.2.0

### Minor Changes

- 6147cf9: style(DST-1041): Switch Master and Admin Colors

### Patch Changes

- @marigold/system@15.2.0
- @marigold/components@15.2.0

## 2.1.0

### Minor Changes

- a3ddf47: feat([DST-1037]): Add `description` (help text) to `<Checkbox>` component

### Patch Changes

- e46a11d: fix(Drawer): Apply `z-index` to prevent overlap
- Updated dependencies [7b3caca]
- Updated dependencies [a3ddf47]
- Updated dependencies [0583b77]
  - @marigold/components@15.1.0
  - @marigold/system@15.1.0

## 2.0.2

### Patch Changes

- 16ae83d: style([DST-1034]): update styles for headline levels
  - @marigold/system@15.0.2
  - @marigold/components@15.0.2

## 2.0.1

### Patch Changes

- df57868: Fix([DSTSUP-181]): Adjust Accordion.Header styles to support full width
- 00d230a: chore: allow `react-aria` patch version range as dependencies
- b351484: feat([DST-981]): Drawer supports controlling the origin of the `<Drawer>` by using `placement` property (e.g. left, right, top, bottom), also supports configurable sizes to adapt to different sizes.
- Updated dependencies [df57868]
- Updated dependencies [00d230a]
- Updated dependencies [b351484]
  - @marigold/components@15.0.1
  - @marigold/system@15.0.1

## 2.0.0

### Major Changes

- cd21a2c: refa([DST-1007]): Rename "secondary" to "default" variant and fix appearance demo

  **Breaking Change:** If you used `<Menu variant="secondary">` remove the variant prop.

### Minor Changes

- 2a64b4f: feat([DST-1008]): Introduce a "remove all" function for `<Tag.Group>`
- 41da911: feat([DST-1005]): Add a "link" variant to `<Button>`

### Patch Changes

- 9881913: feat([DST-728]): Animate `<Button>` on press
- bbed52e: fix: correct broken classnames in `<Pagination>` and `<Slider>`
- Updated dependencies [6d8358c]
- Updated dependencies [44ceb28]
- Updated dependencies [2a64b4f]
- Updated dependencies [7e33a7f]
- Updated dependencies [82370d2]
- Updated dependencies [80a4427]
- Updated dependencies [801e968]
- Updated dependencies [9bac182]
- Updated dependencies [62ac4b8]
- Updated dependencies [0585db1]
- Updated dependencies [17318a8]
- Updated dependencies [6d2d2d4]
- Updated dependencies [5e06780]
- Updated dependencies [41da911]
- Updated dependencies [13d27bf]
- Updated dependencies [1ab48da]
  - @marigold/components@15.0.0
  - @marigold/system@15.0.0

## 1.4.1

### Patch Changes

- 81f1c9d: fix broken release
- Updated dependencies [424e2f4]
- Updated dependencies [81f1c9d]
  - @marigold/components@14.1.1
  - @marigold/system@14.1.1
  - @marigold/theme-plugins@1.0.2

## 1.4.0

### Minor Changes

- cc493fc: feat([DST-737]): Add Toast component

  Added ToastProvider Component with corresponding documentation and stories. It's a small Temporary Notification on the edge of the screen, that should be used for messages that don’t need immediate interaction.

- 2163518: feat([DST-899]):Breadcrumb Component

  We added a new Breadcrumbs component to improve navigation and accessibility in the UI.
  It supports collapsing long breadcrumb lists, custom separators (chevron or slash), and integrates with react-aria-components for full accessibility and keyboard navigation.
  The component is flexible, supports links and custom content, and includes comprehensive documentation and usage examples.

### Patch Changes

- ea0f758: fix(DST-968): Fix `<Tag>` styles and add multiselect tag filter to filter pattern example
- 906c84f: refa([DST-969]): Remove obsolete "text" variant from `<Button>`
- 37f40ba: feat([DST-977]): Style icons inside `<Menu.Item>`
- Updated dependencies [cc493fc]
- Updated dependencies [930e633]
- Updated dependencies [8f550ec]
- Updated dependencies [69e7b61]
- Updated dependencies [ea0f758]
- Updated dependencies [8e178b7]
- Updated dependencies [2163518]
- Updated dependencies [37f40ba]
  - @marigold/components@14.1.0
  - @marigold/system@14.1.0

## 1.3.0

### Minor Changes

- 29e6133: feat([DST-937]): Add master and admin mark variants

### Patch Changes

- a7ec9d3: fix[DSTSUP-169]: Fix width property on Calendar component
- 5e08185: docs([DST-925]): Introduce "admin- and master mark" pattern
  fix([DST-925]): Adjust styles of Tabs to work better with badges
- 9311338: docs([DST-936]): Update tooltip page
- Updated dependencies [a7ec9d3]
- Updated dependencies [5e08185]
- Updated dependencies [6d61be9]
- Updated dependencies [29e6133]
  - @marigold/components@14.0.0
  - @marigold/system@14.0.0

## 1.2.0

### Minor Changes

- 0d7f9db: docs([DST-815]):Updated token display to use RUI theme structure. Replaced deprecated Core and B2B token references with RUI semantic tokens that align with the current design system.

### Patch Changes

- 9a5791c: docs([DST-914]): Update Divider docs to match new structure of component pages

  **Breaking Change**: Removed `className` property on this component.

- e31a116: [DSTSUP-161]: The `<Multiselect>` matches now our default `<input>` styles in RUI.
- 854e00b: refa([DST-871]): Enhance Inline component to dynamically align buttons with input fields when descriptions are present.
- c33ad07: docs([DST-921]): Revise text component page to new component page structure.

  **Breaking Change**: Some propertys has been removed, including `className` and HtMLElement props.

- Updated dependencies [9a5791c]
- Updated dependencies [854e00b]
- Updated dependencies [430c266]
- Updated dependencies [c33ad07]
- Updated dependencies [98bea2e]
- Updated dependencies [16f6dbb]
- Updated dependencies [d224a2f]
  - @marigold/components@13.0.0
  - @marigold/system@13.0.0

## 1.1.5

### Patch Changes

- Updated dependencies [a6bcd89]
  - @marigold/components@12.0.5
  - @marigold/system@12.0.5

## 1.1.4

### Patch Changes

- 3e19b71: feat([DST-883]): New variant for RUI table. You can now use a new variant for RUI theme.
- ed72011: feat(DSTSUP-150): add `ghost` version to `<Menu>` + normalize svg sizes in buttons and menus
- 6c230c7: feat[DST-731]: Add ContextualHelp Component with Docs
  We added a new ContextualHelp component to provide inline help and guidance within the UI.
  It displays contextual information in a popover triggered by an icon button, with configurable placement, size, and icon variant (help or info).
  The component is accessible, supports both controlled and uncontrolled open states, and is designed for flexible content layout.
- befd17d: chore([DST-882]): Remove default right alignment in RUI table
- 17d28b5: feat([DST-885]): update default `<Link>` styles and add link variant
- 5127d58: feat([DST-884]): add vertical alignment property (alignY) to table
- Updated dependencies [3e19b71]
- Updated dependencies [ed72011]
- Updated dependencies [6c230c7]
- Updated dependencies [17d28b5]
- Updated dependencies [5127d58]
  - @marigold/components@12.0.4
  - @marigold/system@12.0.4

## 1.1.3

### Patch Changes

- 12b00ed: feat[DST-856]: Add TimeField Component

  We added a new TimeField component to support time-based user input.
  It allows users to select and edit time values, with configurable granularity (hours, minutes, seconds) and optional 12/24-hour format.
  The component supports accessibility features like keyboard navigation.

- be782c3: feat([DST-864]): Add `full` to `size` options to `Card` so that it spans the availble width
- Updated dependencies [7451134]
- Updated dependencies [12b00ed]
- Updated dependencies [73edbb0]
  - @marigold/components@12.0.3
  - @marigold/system@12.0.3

## 1.1.2

### Patch Changes

- ca26659: refa([DST-715]): Refactor `<Calendar>` component, Fix resizing when open calendar listboxes
- Updated dependencies [0bca5d8]
- Updated dependencies [ca26659]
  - @marigold/components@12.0.2
  - @marigold/system@12.0.2

## 1.1.1

### Patch Changes

- 0e8211b: chore([DST-853]): Refa styles for `<Menu>` button
- af401e5: fix([DSTSUP-135]): Use correct padding on `<MultiSelect>` component
- 2a96627: ([DST-862]): Update RUI link styles and remove empty variants
- f2cbc72: refa([DST-858]): remove border and circle from badges
- 534ad77: refa([DST-738]): Adding checkmark icon as selection indicator in RUI theme for SelectList and Listbox components.
- Updated dependencies [0e8211b]
- Updated dependencies [af401e5]
- Updated dependencies [534ad77]
  - @marigold/components@12.0.1
  - @marigold/system@12.0.1

## 1.1.0

### Minor Changes

- 438b959: feat([DSTSUP-112]): Add sizes to RUI's `<Dialog>`
- 2ed500d: feat([DST-804]): Allow `Tag` to be used in forms and overhaul its docs

  BREACKING CHANGE: Remove the `allowsRemoving` prop. This didn't had an effect for a while and to make it more clear removing is enabled, if there is a function set on the `onRemove` prop.

### Patch Changes

- beaa990: styles([DSTSUP-128]): Fix `disabled` styles for `Radio` and `Checkbox`
- 15b844d: fix([DST-811]): Add color to tabs separator
- d71d9ab: styles([DST-823]): adjust RUI `<NumberField>` background styles
- Updated dependencies [d7cfabd]
- Updated dependencies [438b959]
- Updated dependencies [20ecd9c]
- Updated dependencies [fe4b9de]
- Updated dependencies [4e510fb]
- Updated dependencies [9d57c1f]
- Updated dependencies [2ed500d]
- Updated dependencies [4e0971e]
- Updated dependencies [c30993e]
  - @marigold/components@12.0.0
  - @marigold/system@12.0.0

## 1.0.1

### Patch Changes

- 70399e4: style([DST-724]): Adjust required icon for form elements in RUI style
- 25c37c6: refa([DST-800]): Simplify animation in `<Drawer>`
- 798e410: fix([DST-794]): Set correct outline on focus for input and textarea
- 87e7f4d: feat:([DSTSUP-110]): Add surface tokens to the theme and creates Tailwind utils to apply the (`utils-surface-{sunken,body,raised,overlay}`)
- 1e5ce6e: refa([DST-681]): Simplify label required classes
- 16b9e54: fix([DSTSUP-123]): Adjust z-index of table styles for sticky header
- 2a87f43: feat[DST-759]: Implement `<CloseButton>` component to be re-used into other components internally (e.g Dialog, Tag, Drawer and SectionMessage).
- Updated dependencies [8dab2e6]
- Updated dependencies [70399e4]
- Updated dependencies [c9b95bc]
- Updated dependencies [337f9ee]
- Updated dependencies [d24cee3]
- Updated dependencies [4686a0d]
- Updated dependencies [c42767f]
- Updated dependencies [2a87f43]
  - @marigold/components@11.5.0
  - @marigold/system@11.5.0

## 1.0.0

### Major Changes

- 81b2216: refa([DST-720]): Rename `option` to `item` in styles for `<ListBox>`

  **Breaking Change**: This change will break your styles if you use custom styles for the `<ListBox>` Component. `option` is now called `item`.

### Patch Changes

- 953cf3d: Making the dialog titles independant
- 334abb9: chore([DSTSUP-111]): Icon size in `<SectionMessage>`
- Updated dependencies [81b2216]
- Updated dependencies [953cf3d]
  - @marigold/components@11.4.1
  - @marigold/system@11.4.1

## 0.5.0

### Minor Changes

- 0e1e515: feat: adding multiselect rui styles

### Patch Changes

- @marigold/system@11.4.0
- @marigold/components@11.4.0

## 0.4.0

### Minor Changes

- 611c2e8: feat(733): Introduce a `<Drawer>` component
- 7554cf9: refa([DST-755]): Cleanup `NumberField` styles for RUI + left align text when stepper is hidden

### Patch Changes

- 599ef6b: fix([DST-752]): use `rgba` instead of `alpha` value in our theme.css
- a7a9e2c: fix: Use stone value without rgba to keep oklch color
- 8b404d2: fix([DST-750]): Do not set styles for content in `<Accordion>`
- Updated dependencies [888e852]
- Updated dependencies [08ba5c7]
- Updated dependencies [611c2e8]
- Updated dependencies [8b404d2]
- Updated dependencies [7554cf9]
  - @marigold/components@11.3.0
  - @marigold/system@11.3.0

## 0.3.2

### Patch Changes

- 3d1f8c6: feat(rui): Next version of RUI theme with small updates and styling fixes.
- Updated dependencies [3d1f8c6]
  - @marigold/components@11.2.3
  - @marigold/system@11.2.3

## 0.3.1

### Patch Changes

- f775048: Fix mixins

## 0.3.0

### Minor Changes

- 9412037: RUI theme release 0.3.0

### Patch Changes

- 933b49a: fix(rui): Correctly apply padding when `<Input>` has an icon/action
- ec860e7: fix(rui): Correctly apply error styles in fields
- 3b734cc: fix(rui): Correctly display readonly state
- Updated dependencies [9412037]
- Updated dependencies [91c72e8]
  - @marigold/components@11.2.2
  - @marigold/system@11.2.2

## 0.2.0

### Minor Changes

- 40db199: feat(rui): Add more styles to components

### Patch Changes

- Updated dependencies [40db199]
- Updated dependencies [619b4b2]
  - @marigold/components@11.2.1
  - @marigold/system@11.2.1

## 0.1.1

### Patch Changes

- Updated dependencies [c387b43]
- Updated dependencies [a31881d]
- Updated dependencies [c387b43]
  - @marigold/components@11.2.0
  - @marigold/system@11.2.0

## 0.1.0

### Minor Changes

- 3d7aaad: feat(DST-693): Expose `theme.css` files from packages

### Patch Changes

- Updated dependencies [be665e7]
  - @marigold/components@11.1.1
  - @marigold/system@11.1.1

## 0.0.5

### Patch Changes

- Updated dependencies [fd96b48]
- Updated dependencies [300bfba]
  - @marigold/components@11.1.0
  - @marigold/system@11.1.0

## 0.0.4

### Patch Changes

- Updated dependencies [8e58923]
  - @marigold/components@11.0.2
  - @marigold/system@11.0.2

## 0.0.3

### Patch Changes

- @marigold/system@11.0.1
- @marigold/components@11.0.1

## 0.0.2

### Patch Changes

- Updated dependencies [964e025]
- Updated dependencies [82c869c]
- Updated dependencies [d96b809]
  - @marigold/components@11.0.0
  - @marigold/system@11.0.0

## 0.0.1
