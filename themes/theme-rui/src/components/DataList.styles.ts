import type { ThemeComponent } from '@marigold/system';
import { cva } from '@marigold/system';

/**
 * Layout lives on `data-*` attributes the parts set themselves
 * (`data-orientation`, `data-align-value`), because `useClassNames` only
 * carries `variant` and `size`. `size` only changes the values.
 *
 * Horizontal lists size their label column automatically: the widest label,
 * capped at 12rem or 40% of the list, whichever is smaller. Longer labels wrap,
 * and labels without spaces break anywhere, so no label can push the values
 * out. Items are subgrids of the list, so every
 * row shares that column. `DataList.Group` turns the lists directly inside it
 * into subgrids of the group, so their label columns line up. A list wrapped in
 * something else, such as a `Stack`, can't reach the group's columns and keeps
 * its own.
 *
 * Key figures (`size="large"`, vertical) are separated by a line between the
 * columns. With `auto-fit` no item knows whether it starts a row, so every
 * item draws a line at its start and the list clips the lines of the first
 * column: it reaches one gap further out at the start and clips that edge. Only
 * that edge, so focus rings and a figure wider than its column stay visible.
 * `clip-path` has no logical sides, so right-to-left mirrors it by hand.
 *
 * `variant="total"` on an item is closed and styled through `data-variant` on
 * purpose. It says what the item is, and the component checks that it comes
 * last, so it is no look that a theme could add to.
 *
 * A list spans every column only inside `DataList.Group`, so on its own it can
 * sit in one cell of a parent grid.
 */
export const DataList: ThemeComponent<'DataList'> = {
  container: cva({
    base: [
      'm-0 grid',
      'data-[orientation=horizontal]:grid-cols-[fit-content(min(12rem,40%))_minmax(0,1fr)]',
      'data-[orientation=horizontal]:gap-x-6 data-[orientation=horizontal]:gap-y-2',
      'data-[orientation=vertical]:grid-cols-[repeat(auto-fit,minmax(min(100%,10rem),1fr))]',
      'data-[orientation=vertical]:gap-x-6 data-[orientation=vertical]:gap-y-4',
    ],
    variants: {
      size: {
        default: '',
        large: [
          // `NumericFormat` keeps a figure on one line, so the columns are wide
          // enough for an amount in the tens of millions.
          'data-[orientation=vertical]:grid-cols-[repeat(auto-fit,minmax(min(100%,14rem),1fr))]',
          'data-[orientation=vertical]:-ms-6 data-[orientation=vertical]:gap-x-0',
          'data-[orientation=vertical]:[clip-path:inset(-1rem_-100vw_-1rem_0)]',
          'data-[orientation=vertical]:rtl:[clip-path:inset(-1rem_0_-1rem_-100vw)]',
        ],
      },
    },
    defaultVariants: {
      size: 'default',
    },
  }),
  item: cva({
    base: [
      'data-[orientation=horizontal]:col-span-full data-[orientation=horizontal]:grid data-[orientation=horizontal]:grid-cols-subgrid data-[orientation=horizontal]:items-baseline',
      'data-[orientation=vertical]:flex data-[orientation=vertical]:flex-col data-[orientation=vertical]:gap-1',
      // A total is set apart from the items it sums by a divider above it and
      // its weight, so the line stays as quiet as the other dividers.
      'data-[variant=total]:mt-1 data-[variant=total]:border-t data-[variant=total]:border-border data-[variant=total]:pt-3',
    ],
    variants: {
      size: {
        default: '',
        large:
          'data-[orientation=vertical]:-ms-px data-[orientation=vertical]:border-s data-[orientation=vertical]:border-border data-[orientation=vertical]:ps-6',
      },
    },
    defaultVariants: {
      size: 'default',
    },
  }),
  label: cva({
    base: [
      'm-0 min-w-0 col-start-1 text-sm text-secondary wrap-anywhere',
      // A contextual help button sits on the middle of the text, as beside a field label.
      '[&>button]:align-middle',
      'in-data-[variant=total]:font-medium in-data-[variant=total]:text-foreground',
    ],
  }),
  value: cva({
    base: [
      'm-0 min-w-0 col-start-2 text-foreground tabular-nums wrap-anywhere',
      'data-[align-value=right]:justify-self-end data-[align-value=right]:text-end',
      'data-[align-value=left]:justify-self-start',
      'in-data-[variant=total]:font-semibold',
    ],
    variants: {
      size: {
        default: '',
        // Key figures. Only the first line is the figure: lines below it, such as what a
        // change compares against, keep the normal weight.
        large: [
          'text-2xl/tight font-semibold',
          '[&>:not(:first-child)]:mt-1 [&>:not(:first-child)]:font-normal',
        ],
      },
    },
    defaultVariants: {
      size: 'default',
    },
  }),
  group: cva({
    base: [
      'grid grid-cols-[fit-content(min(12rem,40%))_minmax(0,1fr)] gap-x-6 gap-y-2',
      '*:col-span-full [&>dl[data-orientation=horizontal]]:grid-cols-subgrid',
      // Headings and other content between the lists start a new section.
      '[&>:not(dl):not(:first-child)]:mt-4',
    ],
  }),
};
