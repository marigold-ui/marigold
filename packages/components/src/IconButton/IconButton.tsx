import type RAC from 'react-aria-components';
import { Button } from 'react-aria-components/Button';
import { cn, useClassNames } from '@marigold/system';
import type { IconButtonVariants } from '../variants';

interface IconButtonProps extends Omit<
  RAC.ButtonProps,
  'isDisabled' | 'isPending'
> {
  className?: string;
  variant?: keyof IconButtonVariants | (string & {});
  size?: string;
  /**
   * Disables the button.
   * @default false
   */
  disabled?: boolean;
  /**
   * @deprecated Use `disabled` instead.
   */
  isDisabled?: boolean;
  /**
   * Whether the button is in a loading state.
   * This blocks presses and sets `data-pending`, but draws no spinner (unlike `Button`).
   * Render the indicator yourself, e.g. `{loading ? <ProgressCircle /> : icon}` as the child.
   * @default false
   */
  loading?: boolean;
  /**
   * @deprecated Use `loading` instead.
   */
  isPending?: boolean;
}

export const IconButton = ({
  className,
  children,
  variant,
  size,
  disabled,
  isDisabled,
  loading,
  isPending,
  ...props
}: IconButtonProps) => {
  const classNames = useClassNames({
    component: 'IconButton',
    variant,
    size,
  });

  return (
    <Button
      className={cn('shrink-0 cursor-pointer outline-0', classNames, className)}
      {...props}
      isDisabled={disabled ?? isDisabled}
      isPending={loading ?? isPending}
    >
      {children}
    </Button>
  );
};
