import { use, useState } from 'react';
import type { ReactNode, Ref } from 'react';
import type RAC from 'react-aria-components';
import { Button as RACButton } from 'react-aria-components/Button';
import {
  Select as ReactAriaSelect,
  SelectStateContext,
  SelectValue,
} from 'react-aria-components/Select';
import { useLocalizedStringFormatter } from '@react-aria/i18n';
import { WidthProp, cn, useClassNames, useSmallScreen } from '@marigold/system';
import { Button } from '../Button/Button';
import { FieldBase } from '../FieldBase/FieldBase';
import { IconButton } from '../IconButton/IconButton';
import { ListBox, type ListBoxProps } from '../ListBox/ListBox';
import { Popover } from '../Overlay/Popover';
import { Tray } from '../Tray/Tray';
import type { TrayTriggerProps } from '../Tray/TrayTrigger';
import { ChevronsVertical } from '../icons/ChevronsVertical';
import { intlMessages } from '../intl/messages';
import { openOnArrowKeys } from '../utils/openOnArrowKeys';

export type SelectionMode = 'single' | 'multiple';

/**
 * Details about the current selection, passed as the second argument to
 * `renderValue`. Useful for summarising a multi-select trigger, e.g.
 * `renderValue={(items, { count }) => \`${count} selected\`}`.
 */
export interface SelectValueDetails {
  /**
   * The number of selected items. Reflects the real selection even when the
   * options are static `<Select.Option>` children (whose value is `null`).
   */
  count: number;
}

type RemovedProps =
  | 'children'
  | 'isInvalid'
  | 'isDisabled'
  | 'isOpen'
  | 'isRequired'
  | 'style'
  | 'className';

export interface SelectProps<
  T extends object,
  M extends SelectionMode = 'single',
> extends Omit<RAC.SelectProps<T, M>, RemovedProps> {
  /**
   * Visual variant of the component. Which values exist is defined by the theme
   * and listed in the "Appearance" section of the component's documentation.
   */
  variant?: string;
  /**
   * Size of the component. Which values exist is defined by the theme and listed
   * in the "Appearance" section of the component's documentation.
   */
  size?: string;

  /**
   * Sets the width of the field. You can see allowed tokens here: https://tailwindcss.com/docs/width
   * Note: `"fit"` is not supported because the virtualizer controls item sizing.
   *
   * Numeric/scale values are spacing-scale tokens, not pixels: `width={64}`
   * resolves to `calc(var(--spacing) * 64)` ~= 16rem (256px), not 64px.
   * @remarks `WidthProp`
   */
  width?: Exclude<WidthProp['width'], 'fit'>;
  /**
   * Children of the select.
   */
  children?: ReactNode | ((item: T) => ReactNode);
  /**
   * Set a label for the select.
   */
  label?: ReactNode;

  /**
   * Content after the label, such as a `<Badge>` or `<ContextualHelp>`. Keeps
   * the label row's height, and a badge is read as the field's description.
   */
  addon?: ReactNode;
  /**
   * Set a description for the select.
   */
  description?: string;
  /**
   * Set a error message for the select.
   */
  errorMessage?: string | ((validation: RAC.ValidationResult) => string);
  /**
   * Items of the select.
   */
  items?: Iterable<T>;
  /**
   * Values that invalidate the cached items, like a hook's dependency array.
   * Only needed for `items` plus a render function: rendered items are cached
   * per item object, so anything the function reads from outside the item —
   * state, a lookup, a prop — has to be listed here or it renders stale.
   */
  dependencies?: ListBoxProps['dependencies'];
  /**
   * If the select should be required.
   *
   * @default false
   */
  required?: boolean;
  /**
   * If the select should be disabled.
   *
   * @default false
   */
  disabled?: boolean;
  /**
   * If the select list should be open.
   *
   * @default false
   */
  open?: boolean;
  /**
   * If the select should throw an error.
   *
   * @default false
   */
  error?: boolean;
  /**
   * Render the trigger value when one or more options are selected. Replaces
   * the default trigger render (which lists the selected values). The
   * placeholder still shows when nothing is selected. Receives the selected
   * items and a `details` object ({@link SelectValueDetails}) — use
   * `details.count` to summarise a multi-select, e.g.
   * `renderValue={(items, { count }) => \`${count} selected\`}`. Must not
   * contain focusable or interactive elements, since the trigger is itself a
   * button.
   */
  renderValue?: (selectedItems: T[], details: SelectValueDetails) => ReactNode;
}

const TriggerValue = <T extends object>({
  renderValue,
}: {
  renderValue?: (selectedItems: T[], details: SelectValueDetails) => ReactNode;
}) => {
  // No custom render: use react-aria's default trigger, which shows the
  // placeholder, the single value, or a list of all selected values.
  if (!renderValue) {
    return (
      <SelectValue className="truncate text-nowrap **:[[slot=description]]:hidden" />
    );
  }

  return (
    <SelectValue<T> className="truncate text-nowrap">
      {({ selectedItems, defaultChildren, isPlaceholder }) => {
        // Gate on the raw selection (via `isPlaceholder`), not the non-null
        // filtered length: options driven by static children expose a `null`
        // value, which would otherwise skip `renderValue` entirely.
        if (isPlaceholder) {
          return defaultChildren;
        }

        // `selectedItems` are option *values*, which are `null` for static
        // children — filter them for callers that map over real values, but
        // take the count from the raw selection so it is always correct.
        const values = selectedItems.filter((item): item is T => item != null);

        return renderValue(values, { count: selectedItems.length });
      }}
    </SelectValue>
  );
};

/**
 * `Tray.Trigger` has its own open state next to the one of React Aria's
 * `Select`. Closing the tray closes both, otherwise the button still says it is
 * expanded.
 */
const SelectTrayTrigger = ({ onOpenChange, ...props }: TrayTriggerProps) => {
  const state = use(SelectStateContext);

  return (
    <Tray.Trigger
      {...props}
      onOpenChange={isOpen => {
        if (!isOpen) state?.close();
        onOpenChange?.(isOpen);
      }}
    />
  );
};

function SelectBase<T extends object, M extends SelectionMode = 'single'>({
  disabled,
  required,
  items,
  dependencies,
  variant,
  size,
  error,
  open,
  label,
  addon,
  children,
  selectionMode,
  onChange,
  renderValue,
  ref,
  ...rest
}: SelectProps<T, M> & { ref?: Ref<HTMLButtonElement> }) {
  const isSingleSelect = !selectionMode || selectionMode === 'single';
  const [trayOpen, setTrayOpen] = useState(false);

  const props: RAC.SelectProps<T, M> = {
    isDisabled: disabled,
    isInvalid: error,
    isOpen: open,
    isRequired: required,
    selectionMode,
    onChange: (...args) => {
      onChange?.(...args);
      if (isSingleSelect) {
        setTrayOpen(false);
      }
    },
    ...rest,
  };
  const classNames = useClassNames({ component: 'Select', variant, size });
  const isSmallScreen = useSmallScreen();
  const stringFormatter = useLocalizedStringFormatter(intlMessages);

  return (
    <FieldBase
      as={ReactAriaSelect}
      ref={ref as any}
      variant={variant}
      size={size}
      label={label}
      addon={addon}
      {...props}
    >
      {isSmallScreen ? (
        <SelectTrayTrigger open={trayOpen} onOpenChange={setTrayOpen}>
          <IconButton
            onKeyDown={openOnArrowKeys(() => setTrayOpen(true))}
            className={cn(
              'flex w-(--field-width) max-w-full min-w-0 items-center justify-between gap-1 overflow-hidden',
              classNames.select
            )}
          >
            <TriggerValue<T> renderValue={renderValue} />
            <ChevronsVertical size="16" className={classNames.icon} />
          </IconButton>
          <Tray>
            <Tray.Title>{label}</Tray.Title>
            <Tray.Content>
              <ListBox items={items} dependencies={dependencies}>
                {children}
              </ListBox>
            </Tray.Content>
            <Tray.Actions>
              <Button slot="close">{stringFormatter.format('close')}</Button>
            </Tray.Actions>
          </Tray>
        </SelectTrayTrigger>
      ) : (
        <>
          <RACButton
            className={cn(
              'flex w-(--field-width) max-w-full min-w-0 items-center justify-between gap-1',
              classNames.select
            )}
          >
            <TriggerValue<T> renderValue={renderValue} />
            <ChevronsVertical size="16" className={classNames.icon} />
          </RACButton>
          <Popover>
            <ListBox items={items} dependencies={dependencies} virtualized>
              {children}
            </ListBox>
          </Popover>
        </>
      )}
    </FieldBase>
  );
}

export const Select = Object.assign(SelectBase, {
  Option: ListBox.Item,
  Section: ListBox.Section,
});
