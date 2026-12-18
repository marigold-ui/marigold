import type { RefObject } from 'react';
import { useEffect, useRef } from 'react';
import type { AppShellContextValue } from '../AppShell/Context';
import { focusPage } from './focusPage';

/**
 * Lets a `<Page>` take the focus move for a navigation its `<AppShell>`
 * noticed (`<AppShell routeKey>`). The first page whose effect claims it moves
 * focus. That covers a page that stays mounted, one that remounts per route,
 * and one that only appears after a loading state.
 */
export const useShellRouteFocus = (
  shell: AppShellContextValue | null,
  titleId: string,
  mainRef: RefObject<HTMLElement | null>
) => {
  const addedTabIndexRef = useRef(false);
  const routeKey = shell?.routeKey;
  const claimRouteFocus = shell?.claimRouteFocus;

  // `routeKey` re-runs the claim for a page that stays mounted. A claim
  // succeeds once, so StrictMode's second setup does nothing.
  useEffect(() => {
    if (claimRouteFocus?.()) {
      focusPage(titleId, mainRef.current, addedTabIndexRef);
    }
  }, [claimRouteFocus, routeKey, titleId, mainRef]);
};
