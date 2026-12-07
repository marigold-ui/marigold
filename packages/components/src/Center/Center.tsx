import { ReactNode } from 'react';
import type { SpaceProp, SpacingTokens } from '@marigold/system';
import { cn, createSpacingVar, createVar } from '@marigold/system';
import type { AriaRegionProps } from '@marigold/types';
import { hideClassNames } from '../utils/styleProps';
import type { HideProp } from '../utils/styleProps';

export interface CenterProps extends AriaRegionProps, HideProp {
  /**
   * Set the spacing between child elements.
   */
  space?: SpaceProp<SpacingTokens>['space'];

  /** Children of the component. */
  children?: ReactNode;
  /**
   * The maximum width of the container.
   * @default 100%
   */
  maxWidth?: string;
}

export const Center = ({
  maxWidth = '100%',
  space = 0,
  children,
  hideBelow,
  hideAbove,
  ...props
}: CenterProps) => {
  return (
    <div
      {...props}
      className={cn(
        'mx-auto box-content flex flex-col items-center justify-center gap-y-(--space)',
        'max-w-(--maxWidth)',
        hideClassNames({ hideBelow, hideAbove })
      )}
      style={{
        ...createVar({ maxWidth }),
        ...createSpacingVar('space', `${space}`),
      }}
    >
      {children}
    </div>
  );
};
