'use client';

import { eventCategories, eventVenues } from '@/lib/data/events';
import { useState } from 'react';
import {
  Button,
  Checkbox,
  Drawer,
  NumberField,
  SectionMessage,
  Select,
  Stack,
  Text,
  useConfirmation,
} from '@marigold/components';
import { Pencil } from '@marigold/icons';
import { useAffectedEvents } from './hooks/useAffectedEvents';
import { useBulkActions } from './hooks/useBulkActions';
import { changesFor, sharedValue, useBulkEdit } from './hooks/useBulkEdit';

// The multi-field bulk edit: an Edit action in the bar opens a Drawer,
// keeping the table and the selected rows visible behind it. The selected
// records rarely agree, so the form is honest about it: a field shows a value
// only when every record shares it, otherwise it stays empty with a
// "Multiple values" placeholder. Venue and category apply once changed. Price
// is gated behind an explicit opt-in because an accidental overwrite is
// expensive, and its field only appears once the user opts in.
//
// The drawer's lifecycle follows the bulk-actions pattern:
// - It is rendered next to the bar (see page.tsx), and the bar hides while it
//   is open, so the bar's other actions cannot run on the same selection.
// - The staged edits live in useBulkEdit, not in this form. Changing the
//   selection only recomputes the shared/"Multiple values" display.
// - Closing (X, Escape, another drawer opening) parks the edits. Only Cancel,
//   the explicit discard, asks before throwing them away.
// - "Update N events" stays enabled and validates on press, including an
//   empty selection, which keeps the drawer open and says so.

const scopeLabel = (count: number) =>
  count === 1 ? '1 event' : `${count} events`;

const BulkEditForm = () => {
  const affected = useAffectedEvents();
  const actions = useBulkActions();
  const edit = useBulkEdit();
  const confirm = useConfirmation();
  // Local, so it resets whenever the drawer closes: a parked edit reopens
  // without an error from the last attempt.
  const [attempted, setAttempted] = useState(false);

  const { draft, updateDraft, reset } = edit;
  const sharedVenue = sharedValue(affected, 'venue');
  const sharedCategory = sharedValue(affected, 'category');
  const sharedPrice = sharedValue(affected, 'price');

  const changes = changesFor(draft, affected);
  const changedFields = Object.keys(changes);
  const scope = scopeLabel(affected.length);

  // Checked on press, not by disabling the button (see the Pick pattern).
  // Each message disappears as soon as its cause is fixed.
  const problem =
    affected.length === 0
      ? {
          title: 'No events selected',
          content:
            'Select the events to update in the table. Your changes are kept.',
        }
      : changedFields.length === 0
        ? {
            title: 'Nothing to update yet',
            content: 'Change at least one field to update the selected events.',
          }
        : undefined;

  const save = () => {
    setAttempted(true);
    if (problem) return;
    actions.applyEdit(affected, changes);
    reset(false);
  };

  // The explicit discard. Closing the drawer any other way parks the edits,
  // so this is the only place that asks.
  const discard = async () => {
    if (changedFields.length > 0) {
      const result = await confirm({
        variant: 'destructive',
        title: 'Discard changes?',
        content: 'The changes you made for the selected events will be lost.',
        confirmationLabel: 'Discard changes',
        cancelLabel: 'Keep editing',
        autoFocusButton: 'cancel',
      });
      if (result !== 'confirmed') return;
    }
    reset(affected.length > 0);
  };

  return (
    <>
      <Drawer.Title>
        {affected.length === 0 ? 'Edit events' : `Edit ${scope}`}
      </Drawer.Title>
      <Drawer.Content>
        <Stack space="regular">
          {/* Keyed by the title, so a new reason is announced again. */}
          <SectionMessage
            key={problem?.title}
            variant="error"
            open={attempted && !!problem}
          >
            <SectionMessage.Title>{problem?.title}</SectionMessage.Title>
            <SectionMessage.Content>{problem?.content}</SectionMessage.Content>
          </SectionMessage>
          <Text fontSize="sm" variant="muted">
            Only changed fields are updated.
          </Text>
          <Select
            label="Venue"
            // `null` is a real agreement here (drafts without a venue), not a
            // mixed state, so say so instead of claiming "Multiple values".
            placeholder={
              sharedVenue === undefined
                ? 'Multiple values'
                : 'No venue assigned'
            }
            value={draft.venue ?? sharedVenue ?? null}
            onChange={key => updateDraft({ venue: String(key) })}
          >
            {eventVenues.map(candidate => (
              <Select.Option key={candidate} id={candidate}>
                {candidate}
              </Select.Option>
            ))}
          </Select>
          <Select
            label="Category"
            placeholder="Multiple values"
            value={draft.category ?? sharedCategory ?? null}
            onChange={key => updateDraft({ category: String(key) })}
          >
            {eventCategories.map(candidate => (
              <Select.Option key={candidate} id={candidate}>
                {candidate}
              </Select.Option>
            ))}
          </Select>
          <Stack space="related">
            <Checkbox
              label="Change ticket price"
              checked={draft.editPrice}
              onChange={editPrice => updateDraft({ editPrice })}
            />
            {draft.editPrice && (
              <NumberField
                label="New ticket price"
                value={draft.price ?? sharedPrice ?? NaN}
                onChange={price => updateDraft({ price })}
                description={
                  sharedPrice === undefined
                    ? 'The selected events have different prices today.'
                    : undefined
                }
                formatOptions={{ style: 'currency', currency: 'EUR' }}
              />
            )}
          </Stack>
          <Text fontSize="sm" variant="muted" aria-live="polite">
            {changedFields.length === 0
              ? 'No changes yet.'
              : `Will update ${changedFields.join(' and ')} on all selected events.`}
          </Text>
        </Stack>
      </Drawer.Content>
      <Drawer.Actions>
        <Button onPress={discard}>Cancel</Button>
        <Button variant="primary" onPress={save}>
          {affected.length === 0 ? 'Update events' : `Update ${scope}`}
        </Button>
      </Drawer.Actions>
    </>
  );
};

/** The drawer itself, rendered next to the table, never inside the bar. */
export const BulkEditDrawer = () => {
  const edit = useBulkEdit();
  // Focus only goes back to Edit when there is a bar to return to.
  const hasSelection = useAffectedEvents().length > 0;

  return (
    <Drawer
      size="medium"
      closeButton
      open={edit.isOpen}
      // X, Escape and another drawer opening all land here: park, don't ask.
      onOpenChange={open => edit.setOpen(open, hasSelection)}
    >
      <BulkEditForm />
    </Drawer>
  );
};

/** The bar's Edit action. It names parked edits so they are not forgotten. */
export const BulkEditButton = ({ disabled }: { disabled?: boolean }) => {
  const edit = useBulkEdit();
  const { draft, returnFocus, focusReturned } = edit;
  // Staged fields that would change the current selection.
  const staged = Object.keys(changesFor(draft, useAffectedEvents())).length;

  return (
    <Button
      disabled={disabled}
      // The bar remounts when the drawer closes, so focus comes back here.
      autoFocus={returnFocus}
      // Handed back once: later remounts of the bar leave focus alone.
      onFocus={focusReturned}
      onPress={() => edit.setOpen(true)}
    >
      <Pencil />
      {staged === 0
        ? 'Edit details'
        : `Edit details (${staged} ${staged === 1 ? 'change' : 'changes'})`}
    </Button>
  );
};
