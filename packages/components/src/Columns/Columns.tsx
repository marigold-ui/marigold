import { Children, ReactNode } from 'react';
import type { SpaceProp, SpacingTokens } from '@marigold/system';
import { cn, createSpacingVar, createVar } from '@marigold/system';
import type { AriaRegionProps } from '@marigold/types';
import { hideClassNames } from '../utils/styleProps';
import type { HideProp } from '../utils/styleProps';

export interface ColumnsProps extends AriaRegionProps, HideProp {
  /**
   * Set the spacing between child elements.
   */
  space?: SpaceProp<SpacingTokens>['space'];
  /**
   * Children of the component.
   */
  children?: ReactNode;
  /**
   * An array of numbers to set the size of the children. The columns array length and the count of children must be the same. Write "fit" for the column you want to have it fitting the contents width and height.
   */
  columns: Array<number | 'fit'>;
  /**
   * Collapse children into a vertical layout at given width. Note that `collapseAt` is based on the total element width, and not the window width. With a default value of "0" columns will not collapse by default. Ratio columns never wrap on their own: below `collapseAt` all columns stack, above it ratio columns stay in one row in their ratio. A `fit` column without room left in the row still moves onto its own line.
   */
  collapseAt?: string;
  /**
   * Stretch to height of parent container.
   * @default false
   */
  stretch?: boolean;
}

export const Columns = ({
  space = 0,
  columns,
  collapseAt = '0em',
  stretch,
  children,
  hideBelow,
  hideAbove,
  ...props
}: ColumnsProps) => {
  if (Children.count(children) !== columns.length) {
    throw new Error(
      `Columns: expected ${columns.length} children, got ${Children.count(children)}`
    );
  }

  return (
    <div
      className={cn(
        'flex flex-wrap gap-(--space)',
        stretch && 'h-full',
        hideClassNames({ hideBelow, hideAbove })
      )}
      style={createSpacingVar('space', `${space}`)}
      {...props}
    >
      {Children.map(children, (child, idx) => (
        <div
          className={cn(
            // A ratio column must be allowed below its content's width, or wide
            // content breaks the ratio, wraps single columns and overflows the
            // row. A `fit` column has no grow, so `min-width: auto` is the only
            // thing giving it its content's width: cap it, never zero it.
            columns[idx] === 'fit'
              ? 'flex h-fit w-fit max-w-full'
              : 'min-w-0 grow-(--columnSize)',
            'basis-[calc((var(--collapseAt)-100%)*999)]'
          )}
          style={createVar({
            collapseAt,
            columnSize: columns[idx],
          })}
        >
          {child}
        </div>
      ))}
    </div>
  );
};
