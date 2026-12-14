import { type ThemeComponent, cva } from '@marigold/system';

export const Text: ThemeComponent<'Text'> = cva({
  variants: {
    variant: {
      default: '',
      muted: 'text-secondary',
      // A good or bad change, such as "+9.4%" next to a key figure. Only an
      // icon inside is coloured: the accent tokens meet the 3:1 contrast that
      // icons need, but not the 4.5:1 of small text (green about 3.2:1 on
      // white). Colour alone does not say good or bad, so pair it with text
      // for screen readers.
      positive:
        'inline-flex items-center gap-0.5 font-medium [&_svg]:shrink-0 [&_svg]:text-success-accent',
      negative:
        'inline-flex items-center gap-0.5 font-medium [&_svg]:shrink-0 [&_svg]:text-destructive-accent',
    },
    size: {
      // Adding a default here, which beasically acts as an inherit
      default: '',
      xs: 'text-xs',
      sm: 'text-sm',
      base: 'text-base',
      lg: 'text-lg',
      xl: 'text-xl',
      '2xl': 'text-2xl',
      '3xl': 'text-3xl',
      '4xl': 'text-4xl',
      '5xl': 'text-5xl',
      '6xl': 'text-6xl',
      '7xl': 'text-7xl',
      '8xl': 'text-8xl',
      '9xl': 'text-9xl',
    },
  },
  defaultVariants: {
    variant: 'default',
    size: 'default',
  },
});
