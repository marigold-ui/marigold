import { cva } from '@marigold/system';
import type { ThemeComponent } from '@marigold/system';

export const Page: ThemeComponent<'Page'> = {
  root: cva({}),
  header: cva({}),
  title: cva({
    base: 'text-2xl font-bold leading-tight text-foreground',
  }),
  // The line heights add half-leading around the text: 3px below the title
  // (24px at 1.25) and 3px above the description (16px at 1.375). `-mt-0.5`
  // takes 2px back, so the visible gap between them stays 4px (`mt-1` with
  // `leading-none`, as before DST-2017).
  description: cva({
    base: '-mt-0.5 text-base leading-snug text-secondary',
  }),
  // Spacing sits on the actions, not as a column gap on the header grid, so
  // a header without actions gets no phantom inset (as in ListView).
  actions: cva({ base: 'ms-4' }),
  content: cva({}),
};
