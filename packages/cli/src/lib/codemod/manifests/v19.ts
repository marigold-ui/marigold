import { comboBoxValueProps } from '../transforms/combobox-value-props.js';
import { dateImports } from '../transforms/date-imports.js';
import { systemSvg } from '../transforms/system-svg.js';
import { systemTextClassMaps } from '../transforms/system-text-class-maps.js';
import { trayGroupSelector } from '../transforms/tray-group-selector.js';
import { v19PopoverOutsideTrigger } from '../transforms/v19-popover-outside-trigger.js';
import { v19TestQueries } from '../transforms/v19-test-queries.js';
import type { JsxUsageWarning, MigrationManifest } from '../types.js';
import { v18 } from './v18.js';

// Props of the v18 internal `Popover` primitive (`Overlay/Popover.tsx`) that
// the v19 compound `Popover` drops (its `RemovedProps`). The RAC animation
// flags `isEntering`/`isExiting` are left out: apps don't set them.
const POPOVER_PRIMITIVE_PROPS: [prop: string, hint: string][] = [
  ['open', 'The open state moved to `<Popover.Trigger open>`.'],
  [
    'keyboardDismissDisabled',
    'It becomes `keyboardDismissable={false}` on `Popover.Trigger`.',
  ],
  [
    'matchTriggerWidth',
    "Matching the trigger's width is gone. Pick a `size`, `fit` sizes it to its content.",
  ],
  ['isNonModal', 'Use `nonModal`.'],
  [
    'trigger',
    'It only set `data-trigger` for styling. Inside `Popover.Trigger` React Aria sets it to `DialogTrigger`, so update selectors that rely on it.',
  ],
  [
    'UNSTABLE_portalContainer',
    'Set the portal container for a subtree with `<OverlayContainerProvider container="<element id>">`.',
  ],
  ['render', 'The component renders its own dialog.'],
];

// Hand-written v19 manifest.
// - `CommandPalette` is new in v19 (DST-1949). No consumer theme has it yet, so
//   its slots are only stubbed.
// - `Popover` became slotted (DST-1485), so the compound `<Popover>` can add
//   its parts next to the surface every popover shares. The consumer's single
//   style moves into `container`, the new slots are stubbed.
// - `Tray` renders inside a new `Sheet` (DST-1865), which is scaffolded, and
//   its `overlay` slot is gone. Its `group/tray` moved off the dialog, so
//   `tray-group-selector` rewrites the old theme selector. Its `dragHandle`
//   moved to `Sheet.dragHandle` (DST-1866), which every bottom sheet shares.
// - The mobile `Sidebar` renders through the same `Sheet` from the start edge
//   (DST-1867), so its `overlay` and `modal` slots are gone.
// - The mobile `Drawer` renders through `Sheet` from the bottom (DST-1866). Its
//   `container` is layout only below `sm`, the handle comes from `Sheet`.
// - `Stepper` gained the slots of its small-screen layout (DST-1839). The
//   component hides the new parts by default, so only `summary` needs a
//   `slotDefaults` entry: it keeps the `hideLabels` counter visible.
// - `@marigold/system` dropped the `fontWeight`/`textSize` maps (DST-1869),
//   which `system-text-class-maps` replaces in application code.
// - `@marigold/system` dropped `<SVG>` (DST-1393), which `system-svg` turns
//   into a native `<svg>` that renders the same.
// - `@marigold/components` re-exports the date values and helpers
//   (DST-1994), so `date-imports` moves those imports off
//   `@internationalized/date`. Optional: the old imports keep working.
//
// `slots` mirrors the v19 `Theme` type: the v18 sets plus the new Popover,
// Stepper, Tray, Sheet, Sidebar, Drawer and CommandPalette shapes. `theme-drift.test.ts` pins
// this file against the live type. `stylesReferenceUrl` is left out until the
// v19 release tag exists, rather than pointing reports at a moving branch.
export const v19: MigrationManifest = {
  schemaVersion: 1,
  version: 'v19',
  guide: 'getting-started/migration-v19',
  // The docs site serves the guide from 19.0.0 on. Until then link its
  // source, so beta testers don't land on a 404. Remove with the release.
  prereleaseGuideUrl:
    'https://github.com/marigold-ui/marigold/blob/v19/docs/content/getting-started/migration-v19/index.mdx',
  slots: {
    ...v18.slots,
    Popover: ['container', 'body', 'title', 'description', 'search', 'content'],
    Stepper: [
      'root',
      'summary',
      'count',
      'currentLabel',
      'container',
      'item',
      'link',
      'marker',
      'label',
      'connector',
      'segment',
      'progressFill',
      'currentIndicator',
    ],
    Tray: ['container', 'header', 'title', 'description', 'content', 'actions'],
    Sheet: ['backdrop', 'container', 'content', 'dragHandle'],
    Sidebar: (v18.slots.Sidebar ?? []).filter(
      slot => slot !== 'overlay' && slot !== 'modal'
    ),
    // New in v19, so no consumer theme has it yet: only stubs, no move.
    CommandPalette: [
      'button',
      'container',
      'header',
      'input',
      'list',
      'group',
      'item',
      'label',
      'description',
      'keyboard',
      'match',
      'empty',
      'footer',
      'prefixes',
      'legend',
      'tray',
    ],
    NumberField: ['group', 'stepper', 'input', 'maxValue'],
  },
  restructures: [{ component: 'Popover', primarySlot: 'container' }],
  scaffolds: [
    {
      name: 'Sheet',
      requiredBy: ['Tray', 'Sidebar', 'Drawer'],
      reason:
        'new in v19: `Tray` (DST-1865), the mobile `Sidebar` (DST-1867) and the mobile `Drawer` (DST-1866) render inside a `Sheet`, which owns the backdrop and the surface, and a theme without its styles throws at runtime',
      // Without these the tray renders see-through over an undimmed page.
      loadBearing: {
        backdrop: `{
  base: "data-[stack-index='0']:bg-overlay-backdrop",
}`,
        container: `{
  base: [
    'w-full border-0 ui-surface shadow-elevation-overlay outline-hidden',
    'data-[position=bottom]:rounded-b-none',
    'data-[position=bottom]:inset-shadow-black data-[position=bottom]:inset-shadow-sm/20',
    'data-[position=left]:rounded-none data-[position=right]:rounded-none',
  ],
}`,
        content: `{ base: 'outline-hidden' }`,
        // The swipe cue on every bottom sheet (Tray, the mobile Drawer).
        dragHandle: `{
  base: 'bg-border mx-auto mt-2 h-1.5 w-12 rounded-full',
}`,
      },
    },
  ],
  removedComponents: [],
  swaps: [],
  structureWarnings: [
    {
      component: 'Tray',
      text: "v19 builds Tray on a `Sheet` (DST-1865). `Tray.overlay` is gone: the backdrop moved to `Sheet.backdrop` and the surface (background, shadow, rounding) to `Sheet.container`. `Tray.container` is layout only now. Move customized overlay or surface styles to `Sheet` and remove them from `Tray`. `Tray.dragHandle` moved to `Sheet.dragHandle` too, and the handle no longer sits in the container's grid: move a customized handle to `Sheet` and give `Tray.container` three rows (title, content, actions), for example `grid-rows-[auto_1fr_auto]`, or the content row stops stretching. The backdrop fades through the theme's `@keyframes fade-in`, kept in the CSS by `--animate-fade-in`.",
    },
    {
      component: 'Sidebar',
      text: "v19 renders the mobile Sidebar drawer through `Sheet` from the start edge (DST-1867). `Sidebar.overlay` and `Sidebar.modal` are gone: the backdrop, surface, shadow and slide-in come from `Sheet`, and the slide follows the swipe and mirrors in right-to-left layouts. Remove both slots, along with any `animate-slide-in-left`/`animate-slide-out-left` classes, which theme-rui no longer defines. Style the drawer's contents through `Sidebar.root` as before, and its surface through `Sheet.container` with `data-[position=left]:`/`data-[position=right]:`.",
    },
    {
      component: 'Drawer',
      text: "v19 renders the Drawer on small screens as a bottom sheet through `Sheet` (DST-1866). `Sheet.container` draws its surface there, so keep the surface styles of `Drawer.container` (background, ring, rounding, shadow, height, the `size` widths) behind `sm:`, or the sheet shows a second frame inside it. The bar above the title on small screens is `Sheet.dragHandle`, the same as the Tray's. The desktop Drawer is unchanged.",
    },
    {
      component: 'Stepper',
      text: "v19 gives Stepper a compact layout below the small-screen breakpoint. The migration adds its new slots with styles that keep your current row on every screen size. To get the compact layout, copy `root`, `summary`, `currentLabel`, `segment`, `progressFill` and `currentIndicator` from theme-rui's `Stepper.styles.ts`, and the `max-sm:` rules it adds to the existing slots.",
    },
    {
      component: 'Stepper',
      text: "v19 glides the current step's indicator with CSS (DST-1977), and the theme owns the transition. Once your theme styles `currentIndicator`, add `transition-[translate] duration-250 ease-out motion-reduce:transition-none` to it. Without a transition the indicator jumps to the new step.",
    },
    {
      component: 'Tabs',
      text: 'v19 glides the tab indicator with CSS (DST-1977), and the theme owns the transition. In `Tabs.tabIndicator`, replace `inset-x-0` with `left-0 w-full`, because an `auto` width does not transition, and add `transition-[translate,width] duration-250 ease-out motion-reduce:transition-none`. Without a transition the indicator jumps to the new tab.',
    },
  ],
  slotDefaults: {
    Stepper: {
      summary: `{
  base: 'items-center gap-x-2 in-data-hide-labels:flex',
}`,
    },
  },
  jsx: {
    renames: [],
    memberRenames: [],
    removals: [],
    importRenames: [],
    // Not rewritten: each needs a decision, see the guide entries A2.1/A2.2.
    warnings: [
      {
        component: 'Tray',
        prop: 'keyboardDismissable',
        text: 'removed in v19, Tray renders on `Sheet` (DST-1865). Drop it if it was `true`, the default. Otherwise use `dismissable`, which turns the swipe, Escape and a press outside on or off together: `dismissable={false}` now also blocks Escape, so keep a button that closes the tray (guide A2.2)',
      },
      // Still accepted by the compound, so a type error doesn't catch it, but
      // a `<Popover>` with its own `triggerRef` is the primitive used standalone.
      {
        component: 'Popover',
        prop: 'triggerRef',
        text: 'looks like the old internal `Popover` primitive used without a trigger. In v19 `<Popover>` is a compound component (DST-1485): it renders a modal dialog, a tray on small screens, and is no longer as wide as its trigger. Rebuild the panel with `Popover.Trigger` and `Popover` (guide A2.1)',
      },
      ...POPOVER_PRIMITIVE_PROPS.map(([prop, hint]): JsxUsageWarning => ({
        component: 'Popover',
        prop,
        text: `the internal overlay primitive \`Popover\` is gone in v19, the name now belongs to a compound component (DST-1485) without this prop. ${hint} Rebuild the panel with \`Popover.Trigger\` and \`Popover\` (guide A2.1)`,
      })),
    ],
  },
  tokens: {
    renamed: {},
    // The opaque charcoal-300 edge vanished on the `selected` fill and nothing
    // read it any more (DST-1828). Its job is `control-edge-disabled`'s, a
    // translucent edge, so it is a successor rather than a rename.
    replaced: { 'disabled-border': 'control-edge-disabled' },
    added: [],
    repurposed: {},
    componentDependencies: {},
  },
  transforms: [
    comboBoxValueProps,
    trayGroupSelector,
    systemTextClassMaps,
    systemSvg,
    dateImports,
  ],
  reports: [v19PopoverOutsideTrigger, v19TestQueries],
};
