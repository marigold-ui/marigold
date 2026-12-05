import { ThemeComponent, cva } from '@marigold/system';

export const ToggleButton: ThemeComponent<'ToggleButton'> = {
  group: cva({
    // Scrolls its buttons when they don't fit (DST-1615), padded by the fade width
    // so a focused button scrolls clear of it. The fade is a mask,
    // which clips anything outside the box, so the frame is an inset outline
    // instead of `ui-control`'s outer ring. Outlines paint above the buttons.
    base: [
      'group relative inline-flex max-w-full rounded-surface bg-surface',
      'outline-1 -outline-offset-1 outline-solid outline-control-border',
      'ui-scroll-mask-x ui-scrollbar-none scroll-px-10 overscroll-x-contain motion-safe:scroll-smooth',
    ],
    variants: {
      size: {
        default: 'text-sm',
        small: 'text-xs',
        icon: '',
      },
    },
    defaultVariants: {
      size: 'default',
    },
  }),
  button: cva({
    base: [
      'ui-button-base gap-2',
      // Standalone toggle = a control surface. In a group the group owns the
      // control boundary, so the segment drops its own ring (below).
      'ui-control',

      'hover:[--ui-background-color:var(--color-hover)] hover:[--ui-border-color:oklch(from_var(--color-control-border)_l_c_h_/_calc(alpha_+_0.12))] hover:text-foreground',
      'selected:[--ui-background-color:var(--color-selected-bold)] selected:text-selected-bold-foreground',
      // Disabled comes from ui-button-base (disabled:ui-state-disabled), same as Button.

      // In a group, segments sit inside the group's frame, so they drop their own ring.
      // An opaque `--color-border` draws the 1px separator, removed on the last. End
      // segments round their outer corners to match the frame. Border lives here, not
      // ui-button-base.
      'in-[.group]:rounded-none in-[.group]:first:rounded-l-surface in-[.group]:last:rounded-r-surface in-[.group]:ring-0 in-[.group]:shadow-none in-[.group]:border-r in-[.group]:border-r-border in-[.group]:last:border-r-0 in-[.group]:hover:[--ui-border-color:initial]',
      // The scrolling group clips an outer ring, so segments use the inset one (as Tabs).
      // Transparent, not none: forced colors repaints it, the ring's only trace there.
      'in-[.group]:focus-visible:outline-transparent in-[.group]:focus-visible:ring-0 in-[.group]:focus-visible:ui-state-focus-item',
    ],
    variants: {
      size: {
        default: 'text-sm',
        small: 'text-xs',
        icon: '',
      },
    },
    defaultVariants: {
      size: 'default',
    },
    compoundVariants: [
      {
        size: 'default',
        class: 'h-control px-4 py-2 [&_svg]:size-4',
      },
      {
        size: 'small',
        class: 'h-control-small px-3 [&_svg]:size-3.5',
      },
      {
        size: 'icon',
        class: 'size-control [&_svg]:size-4',
      },
    ],
  }),
};
