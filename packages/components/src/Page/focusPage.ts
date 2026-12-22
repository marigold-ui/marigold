import type { RefObject } from 'react';
import { focusLandmark } from './focusLandmark';

/**
 * Move focus to the top of a page: its `<h1>`, or its `<main>` landmark when
 * it has none. `addedTabIndexRef` remembers whether the landmark was made
 * focusable here, so a later route with a heading can undo it.
 */
export const focusPage = (
  titleId: string,
  main: HTMLElement | null,
  addedTabIndexRef: RefObject<boolean>
) => {
  const heading = document.getElementById(titleId);
  if (heading) {
    if (addedTabIndexRef.current) {
      main?.removeAttribute('tabindex');
      addedTabIndexRef.current = false;
    }
    // Headings are not focusable by default.
    heading.tabIndex = -1;
    heading.focus();
    return;
  }

  if (main && focusLandmark(main)) {
    addedTabIndexRef.current = true;
  }
};
