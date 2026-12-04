import type { ReactNode, Ref } from 'react';
import { cn, useClassNames } from '@marigold/system';
import { TopNavigationContext } from './Context';
import { TopNavigationEnd } from './TopNavigationEnd';
import { TopNavigationMiddle } from './TopNavigationMiddle';
import { TopNavigationStart } from './TopNavigationStart';

// Props
// ---------------
export interface TopNavigationProps {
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
   * If `true`, the navigation sticks to the top of the viewport on scroll.
   * @default true
   */
  sticky?: boolean;
  /**
   * Children of the component.
   */
  children?: ReactNode;
}

// Component
// ---------------
const TopNavigationBase = ({
  variant,
  size,
  sticky = true,
  children,
  ref,
  ...props
}: TopNavigationProps & { ref?: Ref<HTMLElement> }) => {
  const classNames = useClassNames({
    component: 'TopNavigation',
    variant,
    size,
  });

  return (
    <TopNavigationContext value={{ variant, size, classNames }}>
      <header
        ref={ref}
        className={cn(
          "grid grid-cols-[auto_1fr_auto] [grid-template-areas:'start_middle_end']",
          'w-full [grid-area:header]',
          // Positioned either way: the theme pins the bottom line to the bar
          // with an absolutely positioned pseudo-element.
          sticky ? 'bg-background sticky top-0 z-1' : 'relative',
          classNames.container
        )}
        {...props}
      >
        {children}
      </header>
    </TopNavigationContext>
  );
};

export const TopNavigation = Object.assign(TopNavigationBase, {
  Start: TopNavigationStart,
  Middle: TopNavigationMiddle,
  End: TopNavigationEnd,
});
