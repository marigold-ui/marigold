import type { RefObject } from 'react';
import { createContext } from 'react';

export interface AppShellContextValue {
  mainId: string;
  mainRef: RefObject<HTMLElement | null>;
  /** The shell's current `routeKey`. A change re-runs the page's claim. */
  routeKey?: string;
  /**
   * Returns `true` once after a navigation, so a single `<Page>` moves focus
   * for it. Returns `false` otherwise.
   */
  claimRouteFocus: () => boolean;
}

export const AppShellContext = createContext<AppShellContextValue | null>(null);
