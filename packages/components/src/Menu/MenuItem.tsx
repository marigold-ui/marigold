import type { ReactNode } from 'react';
import type RAC from 'react-aria-components';
import { KeyboardContext } from 'react-aria-components/Keyboard';
import { MenuItem as RACMenuItem } from 'react-aria-components/Menu';
import { TextContext } from 'react-aria-components/Text';
import { Provider } from 'react-aria-components/slots';
import { useClassNames } from '@marigold/system';
import { Check } from '../icons/Check';
import { AccessIcon } from '../utils/AccessIcon';
import { AccessLabel } from '../utils/AccessLabel';
import { useMergedKeyboardSlot } from '../utils/useMergedKeyboardSlot';
import { useMergedTextSlots } from '../utils/useMergedTextSlots';
import type { MenuItemVariants } from '../variants';

// Props
// ---------------
type RemovedProps = 'style' | 'className' | 'isDisabled';
export interface MenuItemProps extends Omit<RAC.MenuItemProps, RemovedProps> {
  /**
   * Visual variant of the component. Which values exist is defined by the theme
   * and listed in the "Appearance" section of the component's documentation.
   */
  variant?: keyof MenuItemVariants | (string & {});
  /**
   * Size of the component. Which values exist is defined by the theme and listed
   * in the "Appearance" section of the component's documentation.
   */
  size?: string;
  /**
   * If `true`, the item is disabled and cannot be selected or pressed.
   * @default false
   */
  disabled?: boolean;
  /**
   * @deprecated Use `disabled` instead.
   */
  isDisabled?: boolean;
}

interface ItemChildrenProps {
  children: ReactNode;
  labelClassName?: string;
  descriptionClassName?: string;
  keyboardClassName?: string;
}

// Inject label/description/keyboard theme classNames into RAC's Text and
// Keyboard contexts (merge, not replace, to keep aria-describedby wiring).
const ItemChildren = ({
  children,
  labelClassName,
  descriptionClassName,
  keyboardClassName,
}: ItemChildrenProps) => {
  const textValue = useMergedTextSlots({
    label: labelClassName,
    description: descriptionClassName,
  });
  const keyboardValue = useMergedKeyboardSlot(keyboardClassName);

  return (
    <Provider
      values={[
        [TextContext, textValue],
        [KeyboardContext, keyboardValue],
      ]}
    >
      {children}
    </Provider>
  );
};

// Component
// ---------------
const MenuItem = ({
  children,
  variant,
  size,
  disabled,
  isDisabled,
  ...props
}: MenuItemProps) => {
  const classNames = useClassNames({ component: 'Menu', variant, size });
  return (
    <RACMenuItem
      {...props}
      isDisabled={disabled ?? isDisabled}
      className={classNames.item}
    >
      {renderProps => (
        <>
          <AccessIcon variant={variant} />
          {/* Checkmark only in selection mode; keeps command menus unchanged. */}
          {renderProps.selectionMode !== 'none' && (
            <Check size={16} strokeWidth="3" className="selection-indicator" />
          )}
          <ItemChildren
            labelClassName={classNames.label}
            descriptionClassName={classNames.description}
            keyboardClassName={classNames.keyboard}
          >
            {typeof children === 'function' ? children(renderProps) : children}
          </ItemChildren>
          <AccessLabel variant={variant} />
        </>
      )}
    </RACMenuItem>
  );
};

export { MenuItem };
