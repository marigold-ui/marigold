import { type ThemeComponent, cva } from '@marigold/system';

export const SelectList: ThemeComponent<'SelectList'> = {
  container: cva({
    base: [
      'group/selectlist flex flex-col',
      'has-orientation-vertical:w-full',
      'has-orientation-horizontal:w-fit has-orientation-horizontal:max-w-full',
      // Container-query flip: below 40rem in the `@container/selectlist` scope a
      // horizontal list stacks into a vertical one. Keyboard navigation still
      // works on both axes thanks to `layout="grid"` on the underlying GridList.
      'has-orientation-horizontal:@max-[40rem]/selectlist:w-full',
      // Smallest tile width in grid layout. Tiles stretch to fill the row, so
      // this decides how many columns fit.
      '[--selectlist-tile-width:--spacing(40)]',
    ],
    variants: {
      variant: {
        default: [
          'ui-surface [--ui-border-color:var(--color-border)]',
          '[--selectlist-item-px:var(--spacing-stretch-regular-x)]',
          '[--selectlist-item-py:var(--spacing-stretch-regular-y)]',
          '[--selectlist-item-radius:calc(var(--radius-surface)-1px)]',
        ],
        bordered: [
          '[--selectlist-item-px:var(--spacing-square-relaxed-x)]',
          '[--selectlist-item-py:var(--spacing-square-relaxed-y)]',
          '[--selectlist-list-inset:calc(var(--spacing)*1)]',
          // Grid layout: a tile already has its own border and an image, so
          // the roomy row padding would shrink the image. Use the default
          // variant's padding instead, so both variants frame media alike.
          'data-[layout=grid]:[--selectlist-item-px:var(--spacing-stretch-regular-x)]',
          'data-[layout=grid]:[--selectlist-item-py:var(--spacing-stretch-regular-y)]',
        ],
      },
    },
    defaultVariants: { variant: 'default' },
  }),
  list: cva({
    base: [
      'outline-0 flex',
      'orientation-vertical:w-full orientation-vertical:flex-col orientation-vertical:overflow-x-hidden orientation-vertical:overflow-y-auto',
      'orientation-horizontal:w-fit orientation-horizontal:max-w-full orientation-horizontal:flex-row orientation-horizontal:overflow-x-auto orientation-horizontal:overflow-y-hidden',
      'orientation-horizontal:@max-[40rem]/selectlist:w-full',
      'orientation-horizontal:@max-[40rem]/selectlist:flex-col',
      'orientation-horizontal:@max-[40rem]/selectlist:overflow-x-hidden',
      'orientation-horizontal:@max-[40rem]/selectlist:overflow-y-auto',
      // Grid layout: tiles wrap into as many columns as fit.
      'group-data-[layout=grid]/selectlist:grid group-data-[layout=grid]/selectlist:gap-2',
      'group-data-[layout=grid]/selectlist:grid-cols-[repeat(auto-fill,minmax(min(var(--selectlist-tile-width),100%),1fr))]',
    ],
    variants: {
      variant: {
        // Grid: the padding leaves room for the focus outline (2px offset +
        // 2px width) around the outer tiles. Keep it when tightening.
        default: 'group-data-[layout=grid]/selectlist:p-2',
        bordered: ['gap-2', 'p-(--selectlist-list-inset)'],
      },
    },
    defaultVariants: { variant: 'default' },
  }),
  header: cva({
    base: [
      'flex items-center gap-2',
      'px-(--selectlist-item-px)',
      'max-sm:min-h-touch-target',
      'text-sm font-medium text-foreground',
    ],
    variants: {
      variant: {
        default: 'py-(--selectlist-item-py) border-b border-border',
        bordered: 'mx-(--selectlist-list-inset) mt-3 mb-2',
      },
    },
    defaultVariants: { variant: 'default' },
  }),
  count: cva({
    base: ["before:content-['·'_/_''] before:me-2", 'text-secondary'],
  }),
  item: cva({
    base: [
      'group/option relative grid items-start content-center gap-x-3',
      'grid-cols-[auto_1fr_auto]',
      'grid-rows-[minmax(1.25rem,auto)_auto]',
      'text-sm font-medium text-foreground outline-none',
      'cursor-default not-disabled:data-selection-mode:cursor-pointer',
      'focus-visible:ui-state-focus-item',
      'transition-[border,color]',
      'disabled:cursor-not-allowed disabled:text-disabled',
      'group-orientation-horizontal/list:min-w-40',
      'group-orientation-horizontal/list:@max-[40rem]/selectlist:min-w-0',
      // Grid layout: a tile stacks its children (image first, then label and
      // description). The selection mark sits over the top-left corner.
      'group-data-[layout=grid]/selectlist:flex group-data-[layout=grid]/selectlist:flex-col',
      'group-data-[layout=grid]/selectlist:items-stretch group-data-[layout=grid]/selectlist:gap-1.5',
      'group-data-[layout=grid]/selectlist:min-h-0',
      // A bleeding <Media> cancels the tile padding through these, and the
      // tile clips it to its rounded corners.
      'group-data-[layout=grid]/selectlist:[--media-bleed-x:var(--selectlist-item-px)] group-data-[layout=grid]/selectlist:[--media-bleed-y:var(--selectlist-item-py)]',
      'group-data-[layout=grid]/selectlist:overflow-hidden',
      // Selected: a 2px outer ring, drawn outside the tile so an image that
      // bleeds to the edges cannot cover it.
      'group-data-[layout=grid]/selectlist:selected:ring-2 group-data-[layout=grid]/selectlist:selected:ring-selected-bold',
      'group-data-[layout=grid]/selectlist:disabled:selected:ring-control-border',
      // Focus: an outline instead of the inset ring rows use, which a bled
      // image would paint over. The list padding leaves room for it.
      'group-data-[layout=grid]/selectlist:focus-visible:inset-ring-0',
      'group-data-[layout=grid]/selectlist:focus-visible:outline-solid group-data-[layout=grid]/selectlist:focus-visible:outline-2 group-data-[layout=grid]/selectlist:focus-visible:outline-offset-2 group-data-[layout=grid]/selectlist:focus-visible:outline-ring',
    ],
    variants: {
      variant: {
        default: [
          'min-h-14',
          'selected:bg-selected hover:ui-state-hover',
          // List layout only: rows share one surface, so only the outer rows
          // are rounded and dividers separate them. A grid passes vertical
          // orientation too, so these are gated off for it.
          'group-not-data-[layout=grid]/selectlist:group-orientation-vertical/list:first:rounded-t-(--selectlist-item-radius) group-not-data-[layout=grid]/selectlist:group-orientation-vertical/list:last:rounded-b-(--selectlist-item-radius)',
          'group-not-data-[layout=grid]/selectlist:group-has-[[data-select-all]]/selectlist:rounded-t-none!',
          // Grid layout: every tile is rounded on its own.
          'group-data-[layout=grid]/selectlist:rounded-(--selectlist-item-radius)',
          'group-orientation-horizontal/list:first:rounded-l-(--selectlist-item-radius) group-orientation-horizontal/list:last:rounded-r-(--selectlist-item-radius)',
          // Dividers use the opaque structural --color-border (like Table grid
          // lines): darker than every wash, so they stay crisp against rest,
          // hover, and the selected fill alike.
          'group-not-data-[layout=grid]/selectlist:group-orientation-vertical/list:not-last:border-b group-not-data-[layout=grid]/selectlist:group-orientation-vertical/list:not-last:border-border',
          'group-orientation-horizontal/list:not-last:border-r group-orientation-horizontal/list:not-last:border-border',
          'group-orientation-horizontal/list:@max-[40rem]/selectlist:first:rounded-bl-none',
          'group-orientation-horizontal/list:@max-[40rem]/selectlist:first:rounded-tr-(--selectlist-item-radius)',
          'group-orientation-horizontal/list:@max-[40rem]/selectlist:last:rounded-tr-none',
          'group-orientation-horizontal/list:@max-[40rem]/selectlist:last:rounded-bl-(--selectlist-item-radius)',
          'group-orientation-horizontal/list:@max-[40rem]/selectlist:not-last:border-r-0',
          'group-orientation-horizontal/list:@max-[40rem]/selectlist:not-last:border-b',
        ],
        bordered: [
          // Dense control-border ring, flat. The list pads itself so this ring
          // isn't clipped: tightening that padding has to keep the room.
          'ui-control min-h-14',
          // Selected just recolors the ring opaque, so its stroke keeps the same
          // geometry as the unselected rows.
          'selected:[--ui-border-color:var(--color-foreground)]',
          'disabled:selected:[--ui-border-color:var(--color-control-border)]',
          // Keyboard focus lands on the already-selected row (selection follows
          // focus): keep the inner ring in the selected border color instead of
          // flipping to the focus color, so the row still reads as selected.
          'selected:focus-visible:inset-ring-(color:--ui-border-color)',
          'hover:[--ui-background-color:var(--color-hover)]',
        ],
      },
    },
    defaultVariants: { variant: 'default' },
  }),
  label: cva({
    base: [
      'col-start-2 row-start-1',
      // A tile is narrow: keep the label to one line.
      'group-data-[layout=grid]/selectlist:truncate',
    ],
  }),
  description: cva({
    base: 'col-start-2 row-start-2 text-xs font-normal text-secondary group-disabled/option:text-disabled',
  }),
  indicator: cva({
    base: [
      'flex shrink-0 items-center justify-center row-span-2 row-start-1 col-start-1 self-center',
      // Grid layout: a check badge over the tile's top-left corner, inset
      // from the padding. The white ring and the dark backplate keep it
      // readable on light and dark photos alike; at rest it shows only the
      // ring so the tile reads as selectable on touch screens too.
      'group-data-[layout=grid]/selectlist:absolute',
      'group-data-[layout=grid]/selectlist:top-[calc(var(--selectlist-item-py)+--spacing(1.5))]',
      'group-data-[layout=grid]/selectlist:start-[calc(var(--selectlist-item-px)+--spacing(1.5))]',
      'group-data-[layout=grid]/selectlist:size-5 group-data-[layout=grid]/selectlist:rounded-full',
      'group-data-[layout=grid]/selectlist:border-2 group-data-[layout=grid]/selectlist:border-white group-data-[layout=grid]/selectlist:shadow-sm',
      // No overlay token exists: a fixed dark wash keeps the white ring
      // readable on light photos in every theme mode.
      'group-data-[layout=grid]/selectlist:bg-charcoal-950/(--alpha-300) group-data-[layout=grid]/selectlist:text-transparent',
      'group-data-[layout=grid]/selectlist:transition-colors',
      'group-data-[layout=grid]/selectlist:group-selected/option:bg-selected-bold group-data-[layout=grid]/selectlist:group-selected/option:text-selected-bold-foreground',
      'group-data-[layout=grid]/selectlist:group-disabled/option:opacity-50',
    ],
  }),
  media: cva({
    base: [
      // Grid layout: the image always leads the tile, whatever the source
      // order, at a fixed ratio so a row of tiles lines up.
      'group-data-[layout=grid]/selectlist:order-first group-data-[layout=grid]/selectlist:aspect-4/3',
      'group-data-[layout=grid]/selectlist:data-bleed:rounded-none',
      // A disabled tile fades its media, its text stays readable for the reason.
      'group-data-[layout=grid]/selectlist:group-disabled/option:opacity-50',
    ],
  }),
  action: cva({
    base: 'row-span-2 row-start-1 col-start-3 self-center flex items-center justify-end',
  }),
};
