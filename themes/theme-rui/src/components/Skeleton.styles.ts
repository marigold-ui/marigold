import { type ThemeComponent, cva } from '@marigold/system';

// Each variant takes the size of the component it stands in for, from the same
// tokens where there are some. Fixed widths don't shrink in a row, because an
// empty box has no content to keep its size. `width` and `height` override.
export const Skeleton: ThemeComponent<'Skeleton'> = cva({
  // Fill derives from the text colour, so it stays visible on any ground.
  base: 'h-4 w-full rounded bg-current/(--alpha-100) motion-safe:animate-pulse',
  variants: {
    variant: {
      // A bar slightly thinner than a line of body text.
      text: '',
      // Label: text-sm, leading-none.
      label: 'h-3.5 w-32 shrink-0',
      // Field description: text-xs, 15px tall.
      description: 'h-3.75 w-2/3',
      // Card title: text-lg, leading-none.
      title: 'h-4.5 w-1/2',
      field: 'h-(--spacing-control)',
      button: 'h-(--spacing-control) w-24 shrink-0',
      // Bordered badge: text-xs at leading-normal, plus the border.
      badge: 'h-5 w-16 shrink-0 rounded-full',
      tag: 'h-6 w-20 shrink-0',
      // Fully rounded ends, for round images and pills.
      rounded: 'rounded-full',
    },
    size: {
      default: '',
      small: '',
      large: '',
    },
  },
  compoundVariants: [
    { variant: 'button', size: 'small', class: 'h-(--spacing-control-small)' },
    { variant: 'button', size: 'large', class: 'h-(--spacing-control-large)' },
  ],
  defaultVariants: {
    variant: 'text',
    size: 'default',
  },
});
