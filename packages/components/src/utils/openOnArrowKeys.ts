import type RAC from 'react-aria-components';

/**
 * Key handler for a field's button that opens a `Tray`. Opens it with the arrow
 * keys.
 *
 * React Aria's `useMenuTrigger` handles the arrow keys by toggling the field's
 * own open state. The tray follows the state of `Tray.Trigger`, which only
 * reacts to a press, so the button would say it is expanded while nothing is
 * open. Enter and Space are presses and change both.
 */
export const openOnArrowKeys =
  (open: () => void): NonNullable<RAC.ButtonProps['onKeyDown']> =>
  event => {
    // The same keys `useMenuTrigger` reacts to: plain or with Alt.
    if (event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') open();
  };
