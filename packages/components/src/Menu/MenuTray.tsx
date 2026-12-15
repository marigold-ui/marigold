import { type ReactNode, useCallback, useState } from 'react';
import type RAC from 'react-aria-components';
import { MenuContext } from 'react-aria-components/Menu';
import { useSlottedContext } from 'react-aria-components/slots';
import { useLocalizedStringFormatter } from '@react-aria/i18n';
import { cn } from '@marigold/system';
import { Button } from '../Button/Button';
import { CloseButton } from '../CloseButton/CloseButton';
import { useTrayContext } from '../Tray/Context';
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
   * Show a close button in the tray's header. Without it the tray has no
   * visible close, except for multiple selection (see below).
   */
  closeButton?: boolean;
  /**
   * The menu's selection mode and `shouldCloseOnSelect`. They decide, as in
   * React Aria, whether a pick closes the tray. When it stays open, the tray
   * keeps a close button below the list unless `closeButton` puts one in the
   * header.
   */
  selectionMode?: RAC.MenuProps<object>['selectionMode'];
  shouldCloseOnSelect?: boolean;
  children?: ReactNode;
}

/**
 * The X in the header. A part of its own, so it reads the theme's classes from
 * the `<Tray>` it renders in.
 */
const MenuTrayCloseButton = () => {
  const stringFormatter = useLocalizedStringFormatter(intlMessages);
  const { classNames } = useTrayContext();

  return (
    <CloseButton
      slot="close"
      aria-label={stringFormatter.format('close')}
      data-slot="close"
      // Sits in the title row, which a menu tray leaves empty otherwise.
      className={cn(
        'justify-self-end [grid-area:title]',
        classNames.closeButton
      )}
    />
  );
};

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
 * Closing (DSTSUP-344): by default there is no visible close. A short menu
 * closes when an item is picked, on a press outside, a swipe or Escape, and
 * screen readers get the hidden dismiss buttons `<Tray>` renders at both ends.
 * `closeButton` adds an X in the header. A menu that stays open after a pick
 * (multiple selection, or `shouldCloseOnSelect={false}`) keeps the close
 * button below the list without `closeButton`. So does a menu with a single
 * item that sets `shouldCloseOnSelect={false}`: the item reports itself
 * through `MenuTrayContext`.
 */
export const MenuTray = ({
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
  nameFromTrigger,
  closeButton = false,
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
  const staysOpen =
    !(shouldCloseOnSelect ?? selectionMode !== 'multiple') || openItems > 0;

  return (
    <Tray aria-label={ariaLabel} aria-labelledby={labelledBy}>
      {closeButton && <MenuTrayCloseButton />}
      <Tray.Content>
        <MenuTrayContext value={keepsTrayOpen}>{children}</MenuTrayContext>
      </Tray.Content>
      {!closeButton && staysOpen && (
        <Tray.Actions>
          <Button slot="close">{stringFormatter.format('close')}</Button>
        </Tray.Actions>
      )}
    </Tray>
  );
};
