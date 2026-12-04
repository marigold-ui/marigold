import type { CSSProperties, ReactNode } from 'react';
import { cn, useClassNames } from '@marigold/system';
import { useDrawerContext } from './Context';

// Props
// ---------------
export interface DrawerContentProps {
  /**
   * Visual variant of the component. Which values exist is defined by the theme
   * and listed in the "Appearance" section of the component's documentation.
   */
  variant?: string;
  /**
   * Size of the component. Which values exist is defined by the theme and listed
   * in the "Appearance" section of the component's documentation.
   */
  size?: string;
  /**
   * Children of the component.
   */
  children?: ReactNode;
  /**
   * Render the content edge-to-edge horizontally, skipping the Drawer's
   * horizontal padding. Publishes `--bleed-px` so edge-aware children
   * (Accordion, Table) inset their own content to stay aligned with the
   * Drawer title while backgrounds/dividers reach the Drawer border. Mirrors
   * `Panel.Content`'s `bleed`.
   *
   * Note: the bled branch replaces the themed content class entirely, so
   * `variant`/`size` on `Drawer.Content` have no effect when `bleed` is set.
   * @default false
   */
  bleed?: boolean;
}

// Component
// ---------------
export const DrawerContent = ({
  variant,
  size,
  children,
  bleed,
}: DrawerContentProps) => {
  const ctx = useDrawerContext();
  const classNames = useClassNames({
    component: 'Drawer',
    variant: variant ?? ctx.variant,
    size: size ?? ctx.size,
  });

  return (
    <div
      data-slot="content"
      className={cn(
        '[grid-area:content]',
        // Bled: drop the padding and re-publish `--ui-surface-px` as `--bleed-px`
        // so edge-aware children inset to align with the title. Non-bled clears
        // it, as in Panel.Content. `overflow-x-hidden`: with no padding left,
        // a child that reaches past the edge (the Accordion panel's focus-ring
        // margin) would otherwise add a horizontal scrollbar.
        bleed
          ? 'overflow-x-hidden overflow-y-auto py-4 outline-none [--bleed-px:var(--ui-surface-px)] [--content-px:0px]'
          : cn(classNames.content, '[--bleed-px:initial]'),
        'ui-content-divider'
      )}
      style={{ '--i': 1 } as CSSProperties}
    >
      {children}
    </div>
  );
};
