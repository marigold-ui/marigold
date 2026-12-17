import { createContext } from 'react';

/**
 * Lets a `Menu.Item` with `shouldCloseOnSelect={false}` tell the menu tray
 * that picking it keeps the menu open, so the tray keeps a close button
 * below the list (DSTSUP-344). Returns the cleanup that withdraws the item.
 * `null` outside a menu tray, e.g. in the popover on larger screens.
 */
export const MenuTrayContext = createContext<(() => () => void) | null>(null);
