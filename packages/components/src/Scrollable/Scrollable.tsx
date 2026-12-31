import { ReactNode, useLayoutEffect, useRef } from 'react';
import { useResizeObserver } from '@react-aria/utils';
import type { WidthProp } from '@marigold/system';
import { cn, createVar, createWidthVar, useTheme } from '@marigold/system';
import type { AriaRegionProps } from '@marigold/types';
import { hideClassNames } from '../utils/styleProps';
import type { HideProp } from '../utils/styleProps';

export interface ScrollableProps extends AriaRegionProps, HideProp {
  /**
   * Set the width of the container.
   */
  width?: WidthProp['width'];

  /**
   * Children of the layout.
   */
  children?: ReactNode;
  /**
   * Specifies the height of the scrollable container.
   */
  height?: string;
}

export const Scrollable = ({
  children,
  width = 'full',
  height,
  hideBelow,
  hideAbove,
  ...props
}: ScrollableProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const styles = useTheme().components.Scrollable;

  // CSS cannot read how much room a scrollbar takes. The theme needs it to fade
  // the content without the scrollbar.
  const measure = () => {
    const element = ref.current;
    if (!element) return;

    element.style.setProperty(
      '--scrollbar-width',
      `${element.offsetWidth - element.clientWidth}px`
    );
    element.style.setProperty(
      '--scrollbar-height',
      `${element.offsetHeight - element.clientHeight}px`
    );
  };

  useResizeObserver({ ref, onResize: measure });
  useLayoutEffect(measure, []);

  return (
    <div
      {...props}
      ref={ref}
      // Says this is a scroll area on both axes with a height of its own. CSS
      // computes `overflow-x` to `auto` whenever `overflow-y` is not `visible`,
      // so a child cannot tell that from a vertical-only scroller by style.
      data-scrollable
      className={cn(
        'sticky h-(--height) w-(--width) overflow-auto overscroll-auto',
        hideClassNames({ hideBelow, hideAbove }),
        styles?.()
      )}
      style={{
        ...createVar({ height }),
        ...createWidthVar('width', width),
      }}
    >
      {children}
    </div>
  );
};
