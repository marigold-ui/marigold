import type { ThemeComponent } from '@marigold/system';
import { cva } from '@marigold/system';

export const Button: ThemeComponent<'Button'> = cva({
  base: [
    'ui-button-base gap-2',
    'ease-out-quint duration-180 active:scale-[0.97] active:duration-90',
    'pressed:not-aria-expanded:scale-[0.97] pressed:not-aria-expanded:duration-90',
  ],
  variants: {
    // A new variant needs a pending look: add it to the `pending:ui-state-disabled`
    // compound below, or give it `pending:ui-state-disabled-ghost` if it has no surface.
    variant: {
      primary: [
        'ui-contrast',
        'hover:[--ui-background-color:oklch(from_var(--color-primary)_calc(l-0.15)_c_h)]',
      ],
      secondary: [
        'ui-soft',
        'hover:[--ui-background-color:var(--color-soft-hover)] hover:[--soft-edge:var(--color-soft-edge-hover)]',
        'expanded:[--ui-background-color:var(--color-soft-hover)] expanded:[--soft-edge:var(--color-soft-edge-hover)]',
      ],
      ghost:
        'hover:ui-state-hover-ghost disabled:ui-state-disabled-ghost pending:ui-state-disabled-ghost',
      destructive: [
        'ui-contrast-destructive',
        'hover:[--ui-background-color:oklch(from_var(--color-destructive-bold)_calc(l-0.15)_c_h)]',
      ],
      'destructive-ghost':
        'text-destructive-accent hover:ui-state-hover-ghost disabled:ui-state-disabled-ghost pending:ui-state-disabled-ghost',
      // Room for the focus ring, layout unchanged. No surface, so inactive it
      // keeps none either, like the ghosts.
      link: 'text-link ui-touch-hitbox p-1 -m-1 disabled:ui-state-disabled-ghost pending:ui-state-disabled-ghost',
    },
    size: {
      default: 'text-sm',
      small: 'text-xs',
      large: '',
      icon: '',
    },
  },
  defaultVariants: {
    variant: 'secondary',
    size: 'default',
  },
  compoundVariants: [
    {
      // Pending looks disabled. Ghost and link set their own pending state; two
      // `pending:` utilities would race on sort order.
      variant: ['primary', 'secondary', 'destructive'],
      class: 'pending:ui-state-disabled',
    },
    {
      // Must match the scale's conditions, see ui-cap-pressed.
      variant: ['primary', 'secondary', 'destructive'],
      class: 'active:ui-cap-pressed pressed:not-aria-expanded:ui-cap-pressed',
    },
    {
      variant: [
        'primary',
        'secondary',
        'destructive',
        'ghost',
        'destructive-ghost',
      ],
      class: 'items-center justify-center',
    },
    {
      variant: [
        'primary',
        'secondary',
        'destructive',
        'ghost',
        'destructive-ghost',
      ],
      size: 'default',
      class: 'h-control p-squish-relaxed [&_svg]:size-4',
    },
    {
      variant: [
        'primary',
        'secondary',
        'destructive',
        'ghost',
        'destructive-ghost',
      ],
      size: 'small',
      class: 'h-control-small px-3 [&_svg]:size-3.5',
    },
    {
      variant: [
        'primary',
        'secondary',
        'destructive',
        'ghost',
        'destructive-ghost',
      ],
      size: 'large',
      class: 'h-control-large px-8 [&_svg]:size-5',
    },
    {
      variant: [
        'primary',
        'secondary',
        'destructive',
        'ghost',
        'destructive-ghost',
      ],
      size: 'icon',
      // `shrink-0`: an icon button is a fixed square, so it has to keep its
      // aspect ratio in any flex container — a `ButtonGroup`, a `Panel.Header`,
      // an `ActionBar`. Text buttons don't need it (`ui-button-base` sets
      // `whitespace-nowrap`, so their min-content floor is the label).
      class: 'size-control shrink-0 [&_svg]:size-4',
    },
  ],
});
