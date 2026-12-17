import { useState } from 'react';
import type { Selection } from '@marigold/components';
import {
  ActionBar,
  Button,
  Checkbox,
  Drawer,
  NumberField,
  SectionMessage,
  Select,
  Stack,
  Table,
  Text,
  useConfirmation,
  useToast,
} from '@marigold/components';
import { Pencil } from '@marigold/icons';

interface Event {
  id: string;
  name: string;
  venue: string;
  category: string;
  price: number;
}

const initialEvents: Event[] = [
  {
    id: '1',
    name: 'Jazz Night',
    venue: 'Cellar Lounge',
    category: 'Concert',
    price: 24,
  },
  {
    id: '2',
    name: 'Blues Session',
    venue: 'Maple Court Theatre',
    category: 'Concert',
    price: 19,
  },
  {
    id: '3',
    name: 'Swing Dance Social',
    venue: 'Oak Ridge Barn',
    category: 'Concert',
    price: 24,
  },
  {
    id: '4',
    name: 'Wine Tasting',
    venue: 'Oak Ridge Barn',
    category: 'Culinary',
    price: 45,
  },
];

/** The value shared by all records, or `undefined` when values differ. */
const sharedValue = <K extends keyof Event>(records: Event[], field: K) =>
  records.every(record => record[field] === records[0]?.[field])
    ? records[0]?.[field]
    : undefined;

/** Staged edits. `undefined` means "leave unchanged". */
interface Draft {
  venue?: string;
  category?: string;
  editPrice: boolean;
  price?: number;
}

const emptyDraft: Draft = { editPrice: false };

const scopeLabel = (count: number) =>
  count === 1 ? '1 event' : `${count} events`;

export default () => {
  const [events, setEvents] = useState(initialEvents);
  const [selected, setSelected] = useState<Selection>(
    () => new Set(['1', '2', '3'])
  );
  // [!code highlight:3]
  // Lifted above the bar and the drawer: closing parks the draft.
  const [open, setOpen] = useState(false);
  // The Edit button unmounts with the hidden bar, so focus is handed back to
  // it explicitly when the drawer closes.
  const [returnFocus, setReturnFocus] = useState(false);
  const [draft, setDraft] = useState(emptyDraft);
  // Whether the user pressed Update, so the error shows only after a try.
  const [attempted, setAttempted] = useState(false);
  const { addToast } = useToast();
  const confirm = useConfirmation();

  const affected =
    selected === 'all'
      ? events
      : events.filter(event => selected.has(event.id));
  const scope = scopeLabel(affected.length);

  // Recomputed from the current selection on every render. The draft is not.
  const sharedVenue = sharedValue(affected, 'venue');
  const sharedCategory = sharedValue(affected, 'category');
  const sharedPrice = sharedValue(affected, 'price');

  const changes: Partial<Event> = {};
  if (draft.venue !== undefined && draft.venue !== sharedVenue)
    changes.venue = draft.venue;
  if (draft.category !== undefined && draft.category !== sharedCategory)
    changes.category = draft.category;
  if (
    draft.editPrice &&
    draft.price !== undefined &&
    !Number.isNaN(draft.price)
  )
    changes.price = draft.price;
  const changedFields = Object.keys(changes);
  // Counts only changes that would take effect.
  const staged = changedFields.length;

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

  const close = () => {
    setDraft(emptyDraft);
    setAttempted(false);
    setOpen(false);
  };

  // [!code highlight:4]
  // The commit stays enabled and validates on press.
  const save = () => {
    setAttempted(true);
    if (problem) return;
    setEvents(current =>
      current.map(event =>
        affected.includes(event) ? { ...event, ...changes } : event
      )
    );
    addToast({ title: `${scope} updated`, variant: 'success' });
    setSelected(new Set());
    close();
  };

  // [!code highlight:3]
  // Only the explicit discard asks. X and Escape just park the draft.
  const discard = async () => {
    if (staged > 0) {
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
    setReturnFocus(affected.length > 0);
    close();
  };

  return (
    <>
      <Table
        aria-label="Events"
        selectionMode="multiple"
        selectedKeys={selected}
        onSelectionChange={setSelected}
        actionBar={() => (
          // [!code highlight:2]
          // Hidden while the drawer is open, so nothing else runs meanwhile.
          <ActionBar selectedItemCount={open ? 0 : undefined}>
            <Button
              autoFocus={returnFocus}
              onFocus={() => setReturnFocus(false)}
              onPress={() => setOpen(true)}
            >
              <Pencil />
              {staged === 0
                ? 'Edit'
                : `Edit (${staged} ${staged === 1 ? 'change' : 'changes'})`}
            </Button>
          </ActionBar>
        )}
      >
        <Table.Header>
          <Table.Column rowHeader>Event</Table.Column>
          <Table.Column>Venue</Table.Column>
          <Table.Column>Category</Table.Column>
          <Table.Column>Price</Table.Column>
        </Table.Header>
        <Table.Body>
          {events.map(event => (
            <Table.Row key={event.id} id={event.id}>
              <Table.Cell>{event.name}</Table.Cell>
              <Table.Cell>{event.venue}</Table.Cell>
              <Table.Cell>{event.category}</Table.Cell>
              <Table.Cell>{event.price.toFixed(2)} €</Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table>
      {/* [!code highlight:2] */}
      {/* Next to the table, not inside the bar, so an empty selection keeps it. */}
      <Drawer
        size="medium"
        closeButton
        open={open}
        onOpenChange={next => {
          // Park the draft, but drop the last attempt's error.
          setOpen(next);
          setReturnFocus(!next && affected.length > 0);
          setAttempted(false);
        }}
      >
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
              <SectionMessage.Content>
                {problem?.content}
              </SectionMessage.Content>
            </SectionMessage>
            <Select
              label="Venue"
              placeholder="Multiple values"
              value={draft.venue ?? sharedVenue ?? null}
              onChange={key => setDraft({ ...draft, venue: String(key) })}
            >
              <Select.Option id="Cellar Lounge">Cellar Lounge</Select.Option>
              <Select.Option id="Maple Court Theatre">
                Maple Court Theatre
              </Select.Option>
              <Select.Option id="Oak Ridge Barn">Oak Ridge Barn</Select.Option>
            </Select>
            <Select
              label="Category"
              placeholder="Multiple values"
              value={draft.category ?? sharedCategory ?? null}
              onChange={key => setDraft({ ...draft, category: String(key) })}
            >
              <Select.Option id="Concert">Concert</Select.Option>
              <Select.Option id="Culinary">Culinary</Select.Option>
              <Select.Option id="Theater">Theater</Select.Option>
            </Select>
            <Stack space="related">
              <Checkbox
                label="Change ticket price"
                checked={draft.editPrice}
                onChange={editPrice => setDraft({ ...draft, editPrice })}
              />
              {draft.editPrice && (
                <NumberField
                  label="New ticket price"
                  value={draft.price ?? sharedPrice ?? NaN}
                  onChange={price => setDraft({ ...draft, price })}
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
                ? 'No changes yet. Untouched fields stay as they are.'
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
      </Drawer>
    </>
  );
};
