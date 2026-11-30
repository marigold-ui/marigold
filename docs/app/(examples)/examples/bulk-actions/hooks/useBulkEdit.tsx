'use client';

import type { Event } from '@/lib/data/events';
import type { EventChanges } from '@/lib/data/events-query';
import { type PropsWithChildren, createContext, use, useState } from 'react';
import { useAffectedEvents } from './useAffectedEvents';

// The bulk edit's state, lifted above both the action bar and the drawer.
//
// Two rules from the bulk-actions pattern ("Edit drawer lifecycle") shape it:
//
// - The drawer is rendered next to the bar, not inside it. `<ActionBar>`
//   renders nothing once the selection is empty, so a drawer nested in it
//   would unmount, input and all, the moment the user unticks the last row.
// - Closing parks the work. X, Escape or another drawer opening only flips
//   `isOpen`. The staged edits live here, outside the drawer's content, so
//   they survive the close and the selection changes while the drawer is
//   open. Only an explicit discard (or a successful save) clears them.

export interface BulkEditDraft {
  /** `undefined` means "leave unchanged". */
  venue?: string;
  category?: string;
  /** Explicit opt-in: price only applies while this is true. */
  editPrice: boolean;
  price?: number;
}

const emptyDraft: BulkEditDraft = { editPrice: false };

/** The value shared by all records, or `undefined` when values differ. */
export const sharedValue = <K extends keyof Event>(
  records: Event[],
  field: K
) =>
  records.every(record => record[field] === records[0]?.[field])
    ? records[0]?.[field]
    : undefined;

/** The staged edits that differ from what the selection already shares. */
export const changesFor = (draft: BulkEditDraft, affected: Event[]) => {
  const changes: EventChanges = {};
  if (
    draft.venue !== undefined &&
    draft.venue !== sharedValue(affected, 'venue')
  )
    changes.venue = draft.venue;
  if (
    draft.category !== undefined &&
    draft.category !== sharedValue(affected, 'category')
  )
    changes.category = draft.category;
  if (
    draft.editPrice &&
    draft.price !== undefined &&
    !Number.isNaN(draft.price)
  )
    changes.price = draft.price;
  return changes;
};

interface BulkEditApi {
  isOpen: boolean;
  setOpen: (open: boolean) => void;
  draft: BulkEditDraft;
  updateDraft: (patch: Partial<BulkEditDraft>) => void;
  /** Number of staged fields that would change the current selection. */
  staged: number;
  /**
   * Drop the staged edits and close (after a discard or a save). A save
   * passes `false`: its selection clears, so there is no bar to return to.
   */
  reset: (returnFocus?: boolean) => void;
  /** True right after the drawer closed, so the bar's Edit can take focus. */
  returnFocus: boolean;
  /** Called once the Edit button took focus, so later remounts don't. */
  focusReturned: () => void;
}

const BulkEditContext = createContext<BulkEditApi | null>(null);

export const BulkEditProvider = ({ children }: PropsWithChildren) => {
  const [isOpen, setIsOpen] = useState(false);
  const [draft, setDraft] = useState(emptyDraft);
  const [returnFocus, setReturnFocus] = useState(false);
  // Focus only goes back to Edit when there is a bar to return to.
  const affected = useAffectedEvents();
  const hasSelection = affected.length > 0;

  const setOpen = (open: boolean) => {
    setIsOpen(open);
    setReturnFocus(!open && hasSelection);
  };

  const value: BulkEditApi = {
    isOpen,
    setOpen,
    draft,
    updateDraft: patch => setDraft(current => ({ ...current, ...patch })),
    staged: Object.keys(changesFor(draft, affected)).length,
    reset: (returnFocus = true) => {
      setDraft(emptyDraft);
      setIsOpen(false);
      setReturnFocus(returnFocus && hasSelection);
    },
    returnFocus,
    focusReturned: () => setReturnFocus(false),
  };

  return <BulkEditContext value={value}>{children}</BulkEditContext>;
};

export const useBulkEdit = () => {
  const context = use(BulkEditContext);
  if (context === null) {
    throw new Error('useBulkEdit must be used within a <BulkEditProvider>');
  }
  return context;
};
