import { type ReactNode, useCallback, useState } from 'react';
import type RAC from 'react-aria-components';
import { MenuContext } from 'react-aria-components/Menu';
import { useSlottedContext } from 'react-aria-components/slots';
import { useLocalizedStringFormatter } from '@react-aria/i18n';
import { Button } from '../Button/Button';
import { Tray } from '../Tray/Tray';
import { intlMessages } from '../intl/messages';
import { MenuTrayContext } from './MenuTrayContext';

export interface MenuTrayProps {
  'aria-label'?: string;
  'aria-labelledby'?: string;
  /**
   * Fall back to the trigger button's content as the tray's name when neither
   * `aria-label` nor `aria-labelledby` is given. Only meaningful when the
   * trigger renders visible text (`<Menu label>`), not an icon-only trigger.
   */
  nameFromTrigger?: boolean;
  /**
   * The menu's selection mode and `shouldCloseOnSelect`. They decide, as in
   * React Aria, whether a pick closes the tray. When it stays open, the tray
   * keeps a close button below the list.
   */
  selectionMode?: RAC.MenuProps<object>['selectionMode'];
  shouldCloseOnSelect?: boolean;
  children?: ReactNode;
}

/**
 * Small-screen counterpart of the menu popover. Unlike `<Popover>`, a `<Tray>`
 * is a modal dialog and needs its own accessible name: the menu's label only
 * reaches the trigger button (DSTSUP-326). Must render inside `<MenuTrigger>`,
 * which publishes the trigger's id on `MenuContext`.
 *
 * Unlike the other Tray consumers (Select, DatePicker, ComboBox, …), this
 * deliberately renders no visible `<Tray.Title>`. Their `label` is always
 * text, while a Menu `label` is often an icon, which makes no usable heading.
 * Pointing `aria-labelledby` at the trigger names the tray from whatever the
 * trigger shows, without adding a visible title.
 *
 * Closing (DSTSUP-344, ADR-0013): there is no visible close. A menu closes
 * when an item is picked, on a press outside, a swipe or Escape, and screen
 * readers get the hidden dismiss buttons `<Tray>` renders at both ends. A menu
 * that stays open after a pick (multiple selection, or
 * `shouldCloseOnSelect={false}` on the menu or on a single item) keeps a close
 * button below the list. Items report themselves through `MenuTrayContext`.
 */
export const MenuTray = ({
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
  nameFromTrigger,
  selectionMode,
  shouldCloseOnSelect,
  children,
}: MenuTrayProps) => {
  const stringFormatter = useLocalizedStringFormatter(intlMessages);
  const triggerId = useSlottedContext(MenuContext)?.['aria-labelledby'];

  const labelledBy =
    ariaLabelledBy ?? (!ariaLabel && nameFromTrigger ? triggerId : undefined);

  // Items with `shouldCloseOnSelect={false}` count themselves in.
  const [openItems, setOpenItems] = useState(0);
  const keepsTrayOpen = useCallback(() => {
    setOpenItems(count => count + 1);
    return () => setOpenItems(count => count - 1);
  }, []);

  // Same default as React Aria: only a multiple selection menu stays open.
  const menuStaysOpen = !(shouldCloseOnSelect ?? selectionMode !== 'multiple');
  const staysOpen = menuStaysOpen || openItems > 0;

  return (
    <Tray aria-label={ariaLabel} aria-labelledby={labelledBy}>
      <Tray.Content>
        <MenuTrayContext value={menuStaysOpen ? null : keepsTrayOpen}>
          {children}
        </MenuTrayContext>
      </Tray.Content>
      {staysOpen && (
        <Tray.Actions>
          <Button slot="close">{stringFormatter.format('close')}</Button>
        </Tray.Actions>
      )}
    </Tray>
  );
};
