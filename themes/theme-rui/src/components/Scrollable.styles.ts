import { ThemeComponent, cva } from '@marigold/system';

export const Scrollable: ThemeComponent<'Scrollable'> = {
  container: cva({ base: 'scroll-p-6' }),
  edge: cva({ base: 'ui-scroll-shadow' }),
};
