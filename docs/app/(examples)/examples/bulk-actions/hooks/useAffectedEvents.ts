'use client';

import { useEvents } from './useEvents';
import { useSelection } from './useSelection';

// Resolve the selection to concrete records once. Every count, message and
// operation, in the bar and in the edit drawer alike, derives from this list.
// The selection is page-bounded, so 'all' means exactly the rows on this page.
export const useAffectedEvents = () => {
  const { items } = useEvents();
  const { selected } = useSelection();

  return selected === 'all'
    ? items
    : items.filter(event => selected.has(event.id));
};
