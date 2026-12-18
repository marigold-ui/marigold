import { type ThemeComponent, cva } from '@marigold/system';

export const ActionBar: ThemeComponent<'ActionBar'> = {
  container: cva({
    base: [
      'relative w-fit',
      'flex items-center justify-between justify-items-center gap-16',
      'px-6 py-3',
      'shadow-elevation-overlay',
      'ui-contrast',
      'rounded-full [--cap-radius:calc(infinity*1px)] font-medium',
      'focus-visible:ui-state-focus outline-none disabled:ui-state-disabled',
      '[&_svg]:pointer-events-none [&_svg]:shrink-0',
      'entering:animate-slide-in',
      'exiting:animate-slide-out',
    ],
  }),
  selection: cva({ base: 'flex items-center gap-1' }),
  count: cva({
    base: 'flex items-center text-sm font-medium whitespace-nowrap',
  }),
  toolbar: cva({
    base: [
      'flex items-center gap-1',
      'flex-1 justify-center-safe',
      'overflow-x-auto',
      'p-1 -m-1',
    ],
  }),
  clearButton: cva({
    base: [
      'inline-flex items-center justify-center',
      'shrink-0 size-8 rounded-full cursor-pointer transition-[color]',
      'hover:ui-state-hover-ghost',
      'focus-visible:ui-state-focus outline-none',
      'disabled:ui-state-disabled',
      '[&_svg]:size-4 [&_svg]:pointer-events-none [&_svg]:shrink-0',
    ],
  }),
};
