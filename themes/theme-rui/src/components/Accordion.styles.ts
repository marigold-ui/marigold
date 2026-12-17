import { ThemeComponent, cva } from '@marigold/system';

export const Accordion: ThemeComponent<'Accordion'> = {
  container: cva({
    // `--accordion-x-padding` is the inset of a bled container (`--bleed-px`,
    // from a bled `Panel.Content`, `Drawer.Content` or `Card.Content`), or
    // `0px`. Inside one, item dividers stay edge-to-edge while header and
    // content align with the container's title, mirroring Table.
    // `--accordion-px`/`-pt`/`-pb` are the item padding. The `px`, `py` and `p`
    // props override them inline on this element. Declaring the defaults here
    // also resets them for a nested Accordion.
    base: [
      'flex-col [--accordion-x-padding:var(--bleed-px,0px)]',
      '[--accordion-pt:calc(var(--spacing)*1)] [--accordion-pb:calc(var(--spacing)*2)]',
    ],
    variants: {
      variant: {
        // The bleed inset, or two steps unbled, so the focus ring has room
        // inside the header instead of overhanging the column.
        default:
          '[--accordion-px:max(var(--accordion-x-padding),calc(var(--spacing)*2))]',
        card: 'space-y-2 [--accordion-px:calc(var(--spacing)*4)]',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }),
  item: cva({
    variants: {
      variant: {
        default: ['bg-surface border-b last:border-b-0 border-border'],
        card: [
          'ui-surface py-1 outline-none',
          'has-[[slot=trigger]:focus-visible]:ui-state-focus outline-none',
        ],
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }),
  header: cva({
    base: [
      'flex w-full items-center justify-between gap-4 py-2 rounded-md cursor-pointer text-foreground',
      'text-left text-base font-semibold leading-6',
      'hover:no-underline',
      'disabled:cursor-not-allowed disabled:text-disabled',
    ],
    variants: {
      variant: {
        default: [
          'focus-visible:ui-state-focus-item outline-none',
          // In a bled Panel the header spans the full width, so inset it and its focus
          // ring off the Panel border by one spacing step, like `Panel.Collapsible`.
          // Capped at `--accordion-px`, so a smaller explicit `px` still lines the
          // title up with the content.
          '[--accordion-ring-inset:min(var(--accordion-x-padding),var(--spacing),var(--accordion-px))]',
          'mx-(--accordion-ring-inset)',
          'w-[calc(100%-var(--accordion-ring-inset)-var(--accordion-ring-inset))]',
          'px-[calc(var(--accordion-px)-var(--accordion-ring-inset))]',
        ],
        card: 'px-(--accordion-px) outline-none',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }),
  panel: cva({
    base: [
      'overflow-clip h-(--disclosure-panel-height) transition-[height,padding] duration-250 px-1 -mx-1',
      // While a child has keyboard focus, stop clipping, so `py="collapsed"`
      // does not cut off the top or bottom of its ring. Safe: a panel with
      // focus inside is expanded and not animating. Not `overflow-clip-margin`,
      // which Safari does not support.
      'data-focus-visible-within:overflow-visible',
    ],
  }),
  content: cva({
    base: 'pt-(--accordion-pt) pb-(--accordion-pb) px-(--accordion-px)',
  }),
  icon: cva({ base: 'pointer-events-none text-secondary' }),
  actions: cva({
    base: 'shrink-0 pe-(--accordion-px)',
  }),
};
