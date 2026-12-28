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
const edges = {
  top: 'inset-x-0 -top-(--scrollable-height) max-h-(--scrollable-height)',
  bottom: 'inset-x-0 bottom-0 max-h-(--scrollable-height)',
  start: 'start-0 bottom-0 h-(--scrollable-height) max-w-full',
  end: 'end-0 bottom-0 h-(--scrollable-height) max-w-full',
};

export const Scrollable = ({
  children,
  width = 'full',
  height,
  hideBelow,
  hideAbove,
  ...props
}: ScrollableProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const edgesRef = useRef<HTMLDivElement>(null);
  const styles = useTheme().components.Scrollable;

  const measure = () => {
    if (!ref.current || !edgesRef.current) return;

    edgesRef.current.style.setProperty(
      '--scrollable-height',
      `${ref.current.clientHeight}px`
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
        styles?.container()
      )}
      style={{
        ...createVar({ height }),
        ...createWidthVar('width', width),
      }}
    >
      {styles && (
        <div
          ref={edgesRef}
          aria-hidden="true"
          className="pointer-events-none sticky start-0 top-(--scrollable-height) z-10 h-0"
        >
          {Object.entries(edges).map(([edge, position]) => (
            <div
              key={edge}
              data-edge={edge}
              className={cn('absolute', position, styles.edge())}
            />
          ))}
        </div>
      )}
      {children}
    </div>
  );
};
