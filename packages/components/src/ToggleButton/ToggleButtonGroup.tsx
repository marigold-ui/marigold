import { useEffect, useRef } from 'react';
import type RAC from 'react-aria-components';
import { ToggleButtonGroup as RACToggleButtonGroup } from 'react-aria-components/ToggleButtonGroup';
import { isFocusVisible } from '@react-aria/interactions';
import { useEvent } from '@react-aria/utils';
import { useClassNames } from '@marigold/system';
import { useWheelScrollX } from '../utils/useWheelScrollX';
import type { ToggleButtonSizes } from '../variants';
import { ToggleButtonContext } from './Context';

type RemovedProps = 'className' | 'style' | 'isDisabled' | 'orientation';

// Warn (once, in dev) when `ToggleButtonGroup` is used as a selection control.
// It is meant for independent on/off actions in toolbars; single-select
// segmented/filter use cases belong to `SegmentedControl` (DST-765 / DST-1430).
let hasWarnedSelectionMode = false;

export interface ToggleButtonGroupProps extends Omit<
  RAC.ToggleButtonGroupProps,
  RemovedProps
> {
  /**
   * Whether the toggle button group is disabled.
   */
  disabled?: RAC.ToggleButtonGroupProps['isDisabled'];
  /**
   * Visual variant of the component. Which values exist is defined by the theme
   * and listed in the "Appearance" section of the component's documentation.
   */
  variant?: string;
  /**
   * Size of the component. Which values exist is defined by the theme and listed
   * in the "Appearance" section of the component's documentation.
   */
  size?: keyof ToggleButtonSizes | (string & {});
}

const ToggleButtonGroup = ({
  children,
  disabled,
  variant,
  size,
  ...props
}: ToggleButtonGroupProps) => {
  const classNames = useClassNames({
    component: 'ToggleButton',
    variant,
    size,
  });

  // The group scrolls its buttons when they don't fit (DST-1615).
  const scrollRef = useRef<HTMLDivElement>(null);
  useWheelScrollX(scrollRef);
  // Reveal a keyboard-focused button inside the group only, clear of the edge fade.
  useEvent(scrollRef, 'focusin', event => {
    const container = scrollRef.current;
    if (
      !container ||
      !isFocusVisible() ||
      !(event.target instanceof HTMLElement)
    ) {
      return;
    }

    const style = getComputedStyle(container);
    const view = container.getBoundingClientRect();
    const target = event.target.getBoundingClientRect();
    // Computed scroll padding is `auto` (NaN) when a theme sets none.
    const padLeft = parseFloat(style.scrollPaddingLeft) || 0;
    const padRight = parseFloat(style.scrollPaddingRight) || 0;
    const start = target.left - view.left - padLeft;
    const end = target.right - view.right + padRight;

    if (start < 0) container.scrollBy({ left: start });
    else if (end > 0) container.scrollBy({ left: end });
  });

  // Warn from an effect: render must stay pure, and the module-level flag is a side effect.
  const hasSelectionMode = 'selectionMode' in props;
  useEffect(() => {
    if (
      process.env.NODE_ENV !== 'production' &&
      !hasWarnedSelectionMode &&
      hasSelectionMode
    ) {
      hasWarnedSelectionMode = true;
      console.warn(
        'Marigold: `ToggleButtonGroup` is for independent on/off actions. ' +
          'For a single-select segmented/filter control, use `SegmentedControl` instead.'
      );
    }
  }, [hasSelectionMode]);

  return (
    <ToggleButtonContext value={{ variant, size }}>
      <RACToggleButtonGroup
        className={classNames.group}
        isDisabled={disabled}
        {...props}
        ref={scrollRef}
      >
        {children}
      </RACToggleButtonGroup>
    </ToggleButtonContext>
  );
};

export { ToggleButtonGroup };
