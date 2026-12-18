import type { ReactNode } from 'react';
import { use } from 'react';
import { Button as RACButton } from 'react-aria-components/Button';
import { ComboBoxStateContext } from 'react-aria-components/ComboBox';
import { useLocalizedStringFormatter } from '@react-aria/i18n';
import { cn, useClassNames } from '@marigold/system';
import { Button } from '../Button/Button';
import { Center } from '../Center/Center';
import { Input } from '../Input/Input';
import { ListBox, type ListBoxProps } from '../ListBox/ListBox';
import { Tray } from '../Tray/Tray';
import { ChevronsVertical } from '../icons/ChevronsVertical';
import { intlMessages } from '../intl/messages';
import { useComboBoxTrayCommit } from '../utils/useComboBoxTrayCommit';
import { useComboBoxTrayRef } from '../utils/useComboBoxTrayRef';
import { useComboBoxTrayTrigger } from '../utils/useComboBoxTrayTrigger';

// Props
// ---------------
interface MobileComboBoxTriggerProps {
  valueProps: { id: string };
  placeholder?: string;
}

interface MobileComboBoxProps {
  placeholder?: string;
  label?: ReactNode;
  emptyState?: ReactNode;
  children?: ReactNode | ((item: object) => ReactNode);
  dependencies?: ListBoxProps['dependencies'];
}

// Trigger Display (for Mobile mode)
// ---------------
const MobileComboBoxTrigger = ({
  placeholder,
  valueProps,
}: MobileComboBoxTriggerProps) => {
  const state = use(ComboBoxStateContext);
  const inputClassNames = useClassNames({ component: 'Input' });
  const comboBoxClassNames = useClassNames({ component: 'ComboBox' });
  const displayText = state?.inputValue;

  return (
    <div className={comboBoxClassNames.mobileTrigger}>
      <span
        {...valueProps}
        className={cn(
          'w-full flex-1 text-left',
          // Error state: targets when parent FieldBase has data-error attribute
          'group-data-error/field:ui-state-error',
          // Focus state: targets when parent Button has data-focus-visible attribute
          'group-data-focus-visible/trigger:ui-state-focus',
          inputClassNames.input
        )}
      >
        {displayText || <span className="text-secondary">{placeholder}</span>}
      </span>
      <span
        className={cn(
          'absolute cursor-pointer',
          inputClassNames.action,
          comboBoxClassNames.icon
        )}
      >
        <ChevronsVertical size="16" />
      </span>
    </div>
  );
};

// Component
// ---------------
const MobileComboBox = ({
  placeholder,
  label,
  emptyState,
  children,
  dependencies,
}: MobileComboBoxProps) => {
  const stringFormatter = useLocalizedStringFormatter(intlMessages);
  const trayRef = useComboBoxTrayRef();
  const { trayProps, triggerProps, valueProps } = useComboBoxTrayTrigger();
  const commit = useComboBoxTrayCommit();
  const onOpenChange = (isOpen: boolean) => {
    trayProps.onOpenChange?.(isOpen);
    commit(isOpen);
  };

  return (
    <Tray.Trigger open={trayProps.open} onOpenChange={onOpenChange}>
      <RACButton {...triggerProps} className="group/trigger outline-none">
        <MobileComboBoxTrigger
          placeholder={placeholder}
          valueProps={valueProps}
        />
      </RACButton>
      <Tray ref={trayRef}>
        <Tray.Title>{label}</Tray.Title>
        <Tray.Content className={'flex flex-col gap-2'}>
          <Input autoFocus />
          <ListBox
            dependencies={dependencies}
            renderEmptyState={() =>
              emptyState ?? (
                <Center>{stringFormatter.format('noResultsFound')}</Center>
              )
            }
          >
            {children}
          </ListBox>
        </Tray.Content>
        <Tray.Actions>
          <Button slot="close">{stringFormatter.format('close')}</Button>
        </Tray.Actions>
      </Tray>
    </Tray.Trigger>
  );
};

export { MobileComboBox, MobileComboBoxTrigger };
