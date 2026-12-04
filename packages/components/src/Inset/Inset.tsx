import type { ReactNode } from 'react';
import type {
  InsetSpacingTokens,
  PaddingSpacingTokens,
  SpaceProp,
} from '@marigold/system';
import { cn, createSpacingVar } from '@marigold/system';
import type { AriaRegionProps } from '@marigold/types';
import { hideClassNames } from '../utils/styleProps';
import type { HideProp } from '../utils/styleProps';

export type InsetProps =
  | (AriaRegionProps &
      HideProp & {
        /**
         * Children of the component.
         */
        children: ReactNode;
        p?: never;
        /**
         * Horizontal padding for the children. You can see allowed tokens [here](../../foundations/design-tokens?theme=core#spacing).
         */
        px?: SpaceProp<PaddingSpacingTokens>['space'];
        /**
         * Vertical padding for the children. You can see allowed tokens [here](../../foundations/design-tokens?theme=core#spacing).
         */
        py?: SpaceProp<PaddingSpacingTokens>['space'];
      })
  | (AriaRegionProps &
      HideProp & {
        /** Children of the component. */
        children: ReactNode;
        /**
         * The padding of the children. You can see allowed tokens [here](../../foundations/design-tokens?theme=core#spacing).
         */
        p?: SpaceProp<InsetSpacingTokens>['space'];
        px?: never;
        py?: never;
      });

export const Inset = ({
  p,
  px,
  py,
  hideBelow,
  hideAbove,
  children,
  ...props
}: InsetProps) => (
  <div
    {...props}
    className={cn(
      p !== undefined && 'p-(--inset-p)',
      px !== undefined && 'px-(--inset-px)',
      py !== undefined && 'py-(--inset-py)',
      hideClassNames({ hideBelow, hideAbove })
    )}
    style={{
      ...(p !== undefined ? createSpacingVar('inset-p', `${p}`) : {}),
      ...(px !== undefined ? createSpacingVar('inset-px', `${px}`) : {}),
      ...(py !== undefined ? createSpacingVar('inset-py', `${py}`) : {}),
    }}
  >
    {children}
  </div>
);
