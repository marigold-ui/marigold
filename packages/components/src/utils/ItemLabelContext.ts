import { type ReactNode, createContext } from 'react';

/**
 * Adds to the label of a menu-like row: the access level a screen reader
 * names, the part of the label a search matched. Only a `TextValue` in the
 * label slot reads it, because RAC names the row by that slot alone, so
 * anything outside it never reaches the accessible name.
 */
export const ItemLabelContext = createContext<
  ((children: ReactNode) => ReactNode) | null
>(null);
