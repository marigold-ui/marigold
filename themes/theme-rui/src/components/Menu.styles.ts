import { ThemeComponent, cva } from '@marigold/system';

export const menuItemBase = 'text-foreground focus:bg-focus-highlight';

// Muted treatment for regular item icons. Access variants don't share it:
// their (only) icon is the access glyph, which keeps the full-opacity access
// foreground color instead.
export const menuItemIconMuted = '[&_svg]:text-secondary [&_svg]:opacity-60';

// Column layout every menu-like row shares (Menu, CommandPalette).
export const menuItemLayout = [
  // Keep col 1 occupied, so plain-text children (no <Text> slot) auto-place
  // into the label column instead of the icon column.
  "before:content-[''] before:col-start-1 before:row-start-1",
  'disabled:cursor-not-allowed disabled:text-disabled',
  // The icon's margin, not a column gap, separates it from the label: a gap
  // would also open next to an empty icon column.
  '[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg]:size-4 [&_svg]:row-span-full [&_svg]:self-center',
  // Only the leading icon (the first child) goes into the icon column, so a
  // trailing icon still places after the label.
  '[&>svg:first-child]:col-start-1 [&>svg:first-child]:me-2',
];

export const Menu: ThemeComponent<'Menu'> = {
  container: cva({
    base: [
      // The surrounding Popover (or Tray) paints the overlay surface; the menu
      // renders flat inside it.
      'w-full',
      'text-foreground overflow-x-hidden p-1 outline-none overflow-y-auto',
      // The menu owns the columns (icon, label, keyboard) and items/sections
      // subgrid into them, so every label starts at the same x. The icon
      // column is `auto`: as wide as the widest icon, 0 when there is none.
      'grid grid-cols-[auto_1fr_auto] gap-y-px *:col-span-full',
      '[&>section]:grid [&>section]:grid-cols-subgrid [&>section]:gap-y-px [&>section>*]:col-span-full',
      // Breathing room around dividers (the shared <Divider> rendered between items).
      '[&_[role=separator]]:my-1',
    ],
  }),
  // Subgrid of the container: col 1 = icon/checkmark, col 2 = label/description, col 3 = keyboard.
  item: cva({
    base: [
      'group/option relative grid grid-cols-subgrid items-center cursor-pointer rounded-[calc(var(--radius-surface)-3px)] p-2 text-sm outline-none select-none text-nowrap max-sm:min-h-touch-target',
      ...menuItemLayout,
      // On item, not itemBase: `destructive` doesn't share itemBase, and every
      // variant needs the ring. The variants' focus background is the roving
      // cursor (in a menu, focus follows the mouse, so it doubles as hover);
      // this is the part that only appears for real keyboard focus.
      'focus-visible:ui-state-focus-item',
      // Selection visuals like ListBox: checkmark reserves col 1, row highlights on select. Don't also add a leading icon.
      '[&_.selection-indicator]:invisible [&_.selection-indicator]:text-foreground [&_.selection-indicator]:opacity-100',
      'selected:bg-selected selected:[&_.selection-indicator]:visible',
    ],
    variants: {
      variant: {
        default: `${menuItemBase} ${menuItemIconMuted}`,
        destructive: 'text-destructive-accent focus:bg-destructive-accent/10',
        master: `${menuItemBase} [&_.access-icon]:text-access-master-foreground`,
        admin: `${menuItemBase} [&_.access-icon]:text-access-admin-foreground`,
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }),
  section: cva({
    base: 'text-secondary p-2 text-xs font-medium border-t border-t-surface-border in-first:border-t-0',
  }),
  label: cva({ base: 'col-start-2 row-start-1' }),
  description: cva({
    base: 'col-start-2 row-start-2 text-secondary text-xs whitespace-normal group-disabled/option:text-disabled',
  }),
  keyboard: cva({
    base: 'col-start-3 row-span-full self-center justify-self-end ps-4 text-secondary text-xs',
  }),
  button: cva({
    base: [
      'ui-button-base gap-2',
      'ease-out-quint duration-180 active:scale-[0.97] active:duration-90',
      'pressed:not-aria-expanded:scale-[0.97] pressed:not-aria-expanded:duration-90',
    ],
    variants: {
      variant: {
        default: [
          // Neutral trigger = the secondary Button look. Disabled comes from
          // ui-button-base; pending is set here, per variant, as on Button.
          'ui-soft',
          'pending:ui-state-disabled',
          'hover:[--ui-background-color:var(--color-soft-hover)] hover:[--soft-edge:var(--color-soft-edge-hover)]',
          'expanded:[--ui-background-color:var(--color-soft-hover)] expanded:[--soft-edge:var(--color-soft-edge-hover)]',
          // Same conditions as the scale above, see ui-cap-pressed.
          'active:ui-cap-pressed pressed:not-aria-expanded:ui-cap-pressed',
        ],
        ghost:
          'hover:ui-state-hover-ghost disabled:ui-state-disabled-ghost pending:ui-state-disabled-ghost',
      },
      size: {
        default: 'text-sm',
        small: 'text-xs',
        large: '',
        icon: '',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
    compoundVariants: [
      {
        variant: ['default', 'ghost'],
        class: 'items-center justify-center',
      },
      {
        variant: ['default', 'ghost'],
        size: 'default',
        class: 'h-control p-squish-relaxed [&_svg]:size-4',
      },
      {
        variant: ['default', 'ghost'],
        size: 'small',
        class: 'h-control-small px-3 [&_svg]:size-3.5',
      },
      {
        variant: ['default', 'ghost'],
        size: 'large',
        class: 'h-control-large px-8 [&_svg]:size-5',
      },
      {
        variant: ['default', 'ghost'],
        size: 'icon',
        class: 'size-control [&_svg]:size-4',
      },
    ],
  }),
};
