/**
 * An app that imports only `@marigold/theme-rui/appearances`, never the theme
 * itself, still gets the theme's values. A program of its own, so the main
 * entry cannot bring them in instead.
 */
import type { ButtonProps, ButtonVariants } from '@marigold/components';
import '@marigold/theme-rui/appearances';
import type { Equal, Expect, Literals } from '../equal';

export type Checks = [
  Expect<
    Equal<
      keyof ButtonVariants,
      | 'primary'
      | 'secondary'
      | 'ghost'
      | 'destructive'
      | 'destructive-ghost'
      | 'link'
    >
  >,
  Expect<Equal<Literals<ButtonProps['variant']>, keyof ButtonVariants>>,
];
