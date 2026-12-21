import type RAC from 'react-aria-components';
import { Separator } from 'react-aria-components/Separator';
import { cn, useClassNames } from '@marigold/system';
import type { DividerVariants } from '../variants';

type RemovedProps = 'className' | 'style';
export interface DividerProps extends Omit<RAC.SeparatorProps, RemovedProps> {
  /**
   * Visual variant of the component. Which values exist is defined by the theme
   * and listed in the "Appearance" section of the component's documentation.
   */
  variant?: keyof DividerVariants | (string & {});
  /**
   * Size of the component. Which values exist is defined by the theme and listed
   * in the "Appearance" section of the component's documentation.
   */
  size?: string & {};
}

const Divider = ({ variant, size, orientation, ...props }: DividerProps) => {
  const classNames = useClassNames({
    component: 'Divider',
    variant,
    size,
  });

  const orientationStyles =
    orientation === 'vertical'
      ? 'min-h-8 w-px'
      : // A content part sets `--divider-mx` to reach its edges.
        'mx-[calc(-1*var(--divider-mx,0px))] h-px min-w-[calc(100%+2*var(--divider-mx,0px))]';

  return (
    <Separator
      orientation={orientation}
      data-divider
      data-orientation={orientation ?? 'horizontal'}
      className={cn('border-none', orientationStyles, classNames)}
      {...props}
    />
  );
};

export { Divider };
