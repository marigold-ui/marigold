'use client';

import { useToast } from '@marigold/components';

// One confirmation per panel, named after the panel, so a user who saves two
// tabs in a row can tell the toasts apart. The values themselves are on screen,
// so the toast does not repeat them.
export const useSavedToast = () => {
  const { addToast } = useToast();
  return (panel: string) =>
    addToast({
      title: `${panel} saved`,
      variant: 'success',
    });
};
