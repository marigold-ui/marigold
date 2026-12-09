import { ThemeComponent, cva } from '@marigold/system';

export const TopNavigation: ThemeComponent<'TopNavigation'> = {
  container: cva({
    base: [
      'w-full min-h-topbar',
      // Bottom edge: the shell's structural line under the sticky bar, always
      // on (the `border` hue, matching the sidebar's edge). A border on a
      // pseudo-element pinned to the bottom, not `border-b` on the bar: it sits
      // inside `min-h-topbar`, so full-height content keeps the bar at
      // `--spacing-topbar`, which the SidebarRail's height and sticky offset
      // assume. A border, not an inset shadow, because forced-colors mode drops
      // shadows. The bar is positioned (`sticky`, else `relative`) by the
      // component.
      'after:pointer-events-none after:absolute after:inset-x-0 after:bottom-0 after:border-b after:border-border',
      'gap-4 px-3 sm:gap-6 md:gap-8 lg:gap-12',
    ],
  }),
  // gap-6: no vertical dividers, so the start zones (brand · toggle ·
  // breadcrumbs) separate by rhythm alone — 1.5rem reads larger than any
  // within-zone gap.
  start: cva({ base: 'flex justify-start gap-6' }),
  middle: cva({
    base: 'flex items-end',
  }),
  end: cva({ base: 'flex justify-end gap-4' }),
};
