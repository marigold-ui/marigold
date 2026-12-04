import type { ReactNode } from 'react';
import type { HeightProp, SpaceProp, SpacingTokens } from '@marigold/system';
import { cn, createHeightVar, createSpacingVar } from '@marigold/system';
import type { AriaRegionProps } from '@marigold/types';
import { alignment, hideClassNames } from '../utils/styleProps';
import type { HideProp } from '../utils/styleProps';
import { GridArea } from './GridArea';

// Helpers
// ---------------
export type TemplateValue =
  | 'none'
  | 'auto'
  | 'min-content'
  | 'max-content'
  // Allow autocomplete with fixed template strings (see https://github.com/microsoft/TypeScript/issues/29729)
  | (string & {})
  | number;

const parseGridAreas = (areas: string[]) =>
  areas.map(area => `"${area}"`).join('\n');

const parseTemplateValue = (values: TemplateValue[]) =>
  values.map(val => (typeof val === 'number' ? `${val}fr` : val)).join(' ');

// Props
// ---------------
export interface GridProps extends AriaRegionProps, HideProp {
  /**
   * Set the spacing between child elements.
   */
  space?: SpaceProp<SpacingTokens>['space'];
  /**
   * The height of the grid container.
   */
  height?: HeightProp['height'];
  /**
   * Specifies the named grid areas, much like `grid-template-areas`.
   */
  areas: string[];
  /**
   * Specifies the width of each column in the grid.
   */
  columns: TemplateValue[];
  /**
   * Specifies the height of each rows in the grid.
   */
  rows: TemplateValue[];
  /**
   * Children of the layout.
   */
  children?: ReactNode;
  /**
   * Horizontal alignment for the children.
   */
  alignX?: keyof typeof alignment.horizontal.alignmentX;

  /**
   * Vertical alignment for the children.
   */
  alignY?: keyof typeof alignment.horizontal.alignmentY;
}

// Component
// ---------------
export const Grid = ({
  children,
  areas,
  columns,
  rows,
  alignX,
  alignY,
  height = 'auto',
  space = 0,
  hideBelow,
  hideAbove,
  ...props
}: GridProps) => {
  return (
    <div
      className={cn(
        'grid h-(--height) gap-(--space)',
        alignX && alignment?.horizontal?.alignmentX[alignX],
        alignY && alignment?.horizontal?.alignmentY[alignY],
        hideClassNames({ hideBelow, hideAbove })
      )}
      style={{
        gridTemplateAreas: parseGridAreas(areas),
        gridTemplateColumns: parseTemplateValue(columns),
        gridTemplateRows: parseTemplateValue(rows),
        ...createSpacingVar('space', `${space}`),
        ...createHeightVar('height', height),
      }}
      {...props}
    >
      {children}
    </div>
  );
};

Grid.Area = GridArea;
