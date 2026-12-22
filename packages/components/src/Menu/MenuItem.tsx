import {
  Children,
  Fragment,
  type ReactNode,
  type Ref,
  cloneElement,
  isValidElement,
  use,
  useLayoutEffect,
} from 'react';
import type RAC from 'react-aria-components';
import { KeyboardContext } from 'react-aria-components/Keyboard';
import { MenuItem as RACMenuItem } from 'react-aria-components/Menu';
import { TextContext } from 'react-aria-components/Text';
import { Provider } from 'react-aria-components/slots';
import { useClassNames } from '@marigold/system';
import { TextValue } from '../TextValue/TextValue';
import { Check } from '../icons/Check';
import { AccessIcon } from '../utils/AccessIcon';
import { AccessLabel } from '../utils/AccessLabel';
import { ItemLabelContext } from '../utils/ItemLabelContext';
import { useMergedKeyboardSlot } from '../utils/useMergedKeyboardSlot';
import { useMergedTextSlots } from '../utils/useMergedTextSlots';
import type { MenuItemVariants } from '../variants';
import { MenuTrayContext } from './MenuTrayContext';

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

// Internal core
// ---------------
// Behaviour and structure of a menu item without a theme: `Menu.Item` styles
// it with the Menu theme, `CommandPalette.Item` with its own, larger one.
export interface MenuItemClassNames {
  item?: string;
  label?: string;
  description?: string;
  keyboard?: string;
}

// RAC gets a render function, so it cannot derive the text used for
// typeahead and filtering. Top-level text provides it, also next to an icon
// (`<Icon /> Events`).
export const getItemText = (children: MenuItemProps['children']) => {
  if (typeof children === 'function') return undefined;
  const parts: ReactNode[] = Array.isArray(children) ? children : [children];
  const text = parts
    .filter(part => typeof part === 'string' || typeof part === 'number')
    .join('')
    .trim();
  return text || undefined;
};

const isText = (part: ReactNode): part is string | number =>
  typeof part === 'string' || typeof part === 'number';

const isLabel = (part: ReactNode) =>
  isValidElement<{ slot?: unknown }>(part) &&
  (part.type === TextValue || part.props.slot === 'label');

// Children with fragments opened up, e.g. the content a render function
// returns in one fragment.
const flatten = (children: ReactNode): ReactNode[] =>
  Children.toArray(children).flatMap(part =>
    isValidElement<{ children?: ReactNode }>(part) && part.type === Fragment
      ? flatten(part.props.children)
      : [part]
  );

// RAC names the item by its label slot. Plain text has none, so the name
// would be computed from all the content and a description read twice. Wrap
// the text in a label, like `ListView.Item` does. Only one contiguous run of
// text, and only without a label of its own: anything else stays as it is.
// Fragments are opened up first, so their parts need new keys.
const wrapTextLabel = (children: ReactNode): ReactNode => {
  const parts = flatten(children);
  const first = parts.findIndex(isText);
  if (first === -1 || parts.some(isLabel)) return children;

  let end = first;
  while (end < parts.length && isText(parts[end])) end++;
  if (parts.slice(end).some(isText)) return children;

  const keyed = (part: ReactNode, index: number) =>
    isValidElement(part) ? cloneElement(part, { key: index }) : part;

  return [
    ...parts.slice(0, first).map(keyed),
    <TextValue key="label">
      {parts.slice(first, end).join('').trim()}
    </TextValue>,
    ...parts.slice(end).map((part, index) => keyed(part, end + index)),
  ];
};

export const MenuItemCore = ({
  children,
  variant,
  textValue,
  classNames,
  disabled,
  isDisabled,
  renderLabel,
  ...props
}: Omit<MenuItemProps, 'size'> & {
  classNames: MenuItemClassNames;
  /** Changes the label's content, e.g. to mark a search match. */
  renderLabel?: (children: ReactNode) => ReactNode;
  ref?: Ref<HTMLDivElement>;
}) => {
  // The access level belongs to the accessible name, which RAC takes from
  // the label slot alone, so it goes inside the label.
  const decorateLabel = (label: ReactNode) => (
    <>
      {renderLabel ? renderLabel(label) : label}
      <AccessLabel variant={variant} />
    </>
  );

  return (
    <RACMenuItem
      {...props}
      textValue={textValue ?? getItemText(children)}
      isDisabled={disabled ?? isDisabled}
      className={classNames.item}
    >
      {renderProps => {
        const content = wrapTextLabel(
          typeof children === 'function' ? children(renderProps) : children
        );
        return (
          <>
            <AccessIcon variant={variant} />
            {/* Checkmark only in selection mode; keeps command menus unchanged. */}
            {renderProps.selectionMode !== 'none' && (
              <Check
                size={16}
                strokeWidth="3"
                className="selection-indicator"
              />
            )}
            <ItemChildren
              labelClassName={classNames.label}
              descriptionClassName={classNames.description}
              keyboardClassName={classNames.keyboard}
            >
              <ItemLabelContext value={decorateLabel}>
                {content}
              </ItemLabelContext>
            </ItemChildren>
            {/* Without a label of its own, the name is the whole content. */}
            {!flatten(content).some(isLabel) && (
              <AccessLabel variant={variant} />
            )}
          </>
        );
      }}
    </RACMenuItem>
  );
};

// Component
// ---------------
const MenuItem = ({ variant, size, ...props }: MenuItemProps) => {
  const classNames = useClassNames({ component: 'Menu', variant, size });

  // An item that keeps the menu open tells the tray, which then keeps a close
  // button below the list. Before paint, so the footer does not pop in.
  const keepsTrayOpen = use(MenuTrayContext);
  const staysOpen = props.shouldCloseOnSelect === false;
  useLayoutEffect(
    () => (keepsTrayOpen && staysOpen ? keepsTrayOpen() : undefined),
    [keepsTrayOpen, staysOpen]
  );

  return <MenuItemCore {...props} variant={variant} classNames={classNames} />;
};

export { MenuItem };
