import type { ThemeComponent } from '@marigold/system';
import { cva } from '@marigold/system';

/**
 * Layout lives on `data-*` attributes the parts set themselves
 * (`data-orientation`, `data-align-value`), because `useClassNames` only
 * carries `variant` and `size`.
 *
 * Horizontal lists size their label column automatically: the widest label,
 * capped at 12rem, longer labels wrap. Items are subgrids of the list, so every
 * row shares that column. `DataList.Group` sets `--data-list-cols: subgrid`,
 * which turns each list inside it into a subgrid of the group, so the label
 * columns of several lists line up.
 */
export const DataList: ThemeComponent<'DataList'> = {
  container: cva({
    base: [
      'm-0 grid col-span-full',
      'data-[orientation=horizontal]:grid-cols-[var(--data-list-cols,fit-content(12rem)_minmax(0,1fr))]',
      'data-[orientation=horizontal]:gap-x-6 data-[orientation=horizontal]:gap-y-2',
      'data-[orientation=vertical]:grid-cols-[repeat(auto-fit,minmax(min(100%,8rem),1fr))]',
      'data-[orientation=vertical]:gap-x-6 data-[orientation=vertical]:gap-y-4',
    ],
  }),
  item: cva({
    base: [
      'data-[orientation=horizontal]:col-span-full data-[orientation=horizontal]:grid data-[orientation=horizontal]:grid-cols-subgrid data-[orientation=horizontal]:items-baseline',
      'data-[orientation=vertical]:flex data-[orientation=vertical]:flex-col data-[orientation=vertical]:gap-1.5',
    ],
  }),
  label: cva({
    base: 'm-0 col-start-1 text-sm text-secondary',
  }),
  value: cva({
    base: [
      'm-0 min-w-0 col-start-2 text-foreground tabular-nums',
      'data-[align-value=right]:justify-self-end data-[align-value=right]:text-right',
      'data-[align-value=left]:justify-self-start',
    ],
  }),
  group: cva({
    base: [
      'grid grid-cols-[fit-content(12rem)_minmax(0,1fr)] gap-x-6 gap-y-2',
      '[--data-list-cols:subgrid] *:col-span-full',
    ],
  }),
};
