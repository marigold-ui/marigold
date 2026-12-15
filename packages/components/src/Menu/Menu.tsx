import { Key, ReactNode } from 'react';
import type RAC from 'react-aria-components';
import { Button as RACButton } from 'react-aria-components/Button';
import { MenuTrigger, Menu as RACMenu } from 'react-aria-components/Menu';
import { useContextProps } from 'react-aria-components/slots';
import { cn, useClassNames, useSmallScreen } from '@marigold/system';
import { ButtonContext, type ButtonContextValue } from '../Button/Context';
import type { PopoverProps } from '../Overlay/Popover';
import { Popover } from '../Overlay/Popover';
import { MenuItem } from './MenuItem';
import { MenuSection } from './MenuSection';
import { MenuTray } from './MenuTray';

type RemovedProps = 'isOpen' | 'className' | 'style' | 'children';

export interface MenuProps
  extends
    Omit<RAC.MenuTriggerProps, RemovedProps>,
    Omit<RAC.MenuProps<object>, RemovedProps> {
  /**
   * Whether the menu is open.
   * @default false
   */
  open?: RAC.MenuTriggerProps['isOpen'];

  /**
   * Placement of the popover.
   * @default 'bottom'
   */
  placement?: PopoverProps['placement'];

  /**
   * The label for the menu trigger button.
   */
  label?: ReactNode;

  /**
   * Visual variant of the component. Which values exist is defined by the theme
   * and listed in the "Appearance" section of the component's documentation.
   */
  variant?: 'default' | 'ghost' | (string & {});
  /**
   * Size of the component. Which values exist is defined by the theme and listed
   * in the "Appearance" section of the component's documentation.
   */
  size?: 'default' | 'small' | 'large' | 'icon' | (string & {});

  /**
   * Handler that is called when an action is performed on an item.
   */
  onAction?: (key: Key) => void;

  /**
   * The contents of the menu.
   */
  children?: ReactNode;

  /**
   * Show a close button (X) in the header of the tray the menu opens as on
   * small screens. Without it the tray has no visible close: it closes when
   * an item is picked, on a press outside, a swipe or Escape. A menu that stays
   * open after a pick (`selectionMode="multiple"`, or
   * `shouldCloseOnSelect={false}` on the menu or on any item) keeps a close
   * button below the list instead. Has no effect on larger screens.
   * @default false
   */
  closeButton?: boolean;

  /**
   * Whether the menu trigger is disabled.
   */
  disabled?: boolean;
}

const Menu = ({
  children,
  label,
  variant,
  size,
  disabled,
  open,
  placement,
  closeButton,
  'aria-label': ariaLabel,
  ...props
}: MenuProps) => {
  const [trigger, triggerRef] = useContextProps(
    { variant, size, disabled } as ButtonContextValue,
    undefined,
    ButtonContext
  );
  const {
    variant: cascadedVariant,
    size: triggerSize,
    disabled: triggerDisabled,
    className: triggerClassName,
    ...triggerProps
  } = trigger;

  const triggerVariant =
    variant ?? (cascadedVariant === 'ghost' ? 'ghost' : undefined);

  const classNames = useClassNames({
    component: 'Menu',
    variant: triggerVariant,
    size: triggerSize,
  });
  const isSmallScreen = useSmallScreen();

  return (
    <MenuTrigger {...props}>
      <RACButton
        {...triggerProps}
        ref={triggerRef}
        className={cn(triggerClassName, classNames.button)}
        aria-label={ariaLabel}
        isDisabled={triggerDisabled}
      >
        {label}
      </RACButton>
      {isSmallScreen ? (
        <MenuTray
          aria-label={ariaLabel}
          aria-labelledby={props['aria-labelledby']}
          nameFromTrigger
          closeButton={closeButton}
          selectionMode={props.selectionMode}
          shouldCloseOnSelect={props.shouldCloseOnSelect}
        >
          <RACMenu {...props} className={classNames.container}>
            {children}
          </RACMenu>
        </MenuTray>
      ) : (
        <Popover open={open} placement={placement}>
          <RACMenu {...props} className={classNames.container}>
            {children}
          </RACMenu>
        </Popover>
      )}
    </MenuTrigger>
  );
};

export { Menu };

Menu.Item = MenuItem;
Menu.Section = MenuSection;
