import { Children, ReactNode } from 'react';
import type { SpaceProp, SpacingTokens } from '@marigold/system';
import { cn, createSpacingVar } from '@marigold/system';
import type { AriaRegionProps } from '@marigold/types';
import { alignment, hideClassNames } from '../utils/styleProps';
import type { HideProp } from '../utils/styleProps';

// Props
// ---------------
export interface StackProps extends AriaRegionProps, HideProp {
  /**
   * Set the spacing between child elements.
   */
  space?: SpaceProp<SpacingTokens>['space'];
  /**
   * Children of the component.
   */
  children?: ReactNode;

  /**
   * Stretch to fill space (vertical AND horizontal, useful if you want to change y alignment).
   * @default false
   */
  stretch?: boolean;

  /**
   * Horizontal alignment for the children.
   * @default 'stretch'
   */
  alignX?: keyof typeof alignment.vertical.alignmentX;

  /**
   * Vertical alignment for the children.
   */
  alignY?: keyof typeof alignment.vertical.alignmentY;
  /**
   * Prop to make the stack rendered as a list element.
   * Useful for screen readers and accessibility.
   * @default false
   */
  asList?: boolean;
}

// Component
// ---------------
export const Stack = ({
  children,
  space = '0',
  stretch = false,
  alignX = 'stretch',
  alignY,
  asList = false,
  hideBelow,
  hideAbove,
  ...props
}: StackProps) => {
  const Component = asList ? 'ul' : 'div';
  const stackChildren = asList
    ? Children.map(children, child => (child != null ? <li>{child}</li> : null))
    : children;

  return (
    <Component
      className={cn(
        'flex flex-col gap-y-(--space)',
        alignX && alignment?.vertical?.alignmentX[alignX],
        alignY && alignment?.vertical?.alignmentY[alignY],
        stretch && 'size-full',
        hideClassNames({ hideBelow, hideAbove })
      )}
      style={createSpacingVar('space', `${space}`)}
      // Read by the theme's `ui-content-divider` utility (ADR-0011).
      data-stack
      data-align-x={alignX}
      {...props}
    >
      {stackChildren}
    </Component>
  );
};
