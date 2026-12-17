import { useState } from 'react';
import type { DrawerProps, Selection } from '@marigold/components';
import {
  ActionBar,
  Badge,
  Button,
  Checkbox,
  Drawer,
  SectionMessage,
  Select,
  Stack,
  Table,
  Text,
  useConfirmation,
} from '@marigold/components';
import { Pencil } from '@marigold/icons';

const events = [
  { id: '1', name: 'Spring Gala', venue: 'Freiburg', status: 'Confirmed' },
  { id: '2', name: 'Jazz Night', venue: 'Berlin', status: 'Confirmed' },
  { id: '3', name: 'Open Air Theater', venue: 'Hamburg', status: 'On Sale' },
  { id: '4', name: 'Summer Festival', venue: 'Berlin', status: 'Confirmed' },
];

export default function (props: DrawerProps) {
  const [selected, setSelected] = useState<Selection>(
    () => new Set(['1', '2', '3'])
  );
  // The drawer's state and the staged input live here, above the bar and the
  // drawer, so closing the drawer or emptying the selection loses nothing.
  const [open, setOpen] = useState(false);
  const [venue, setVenue] = useState<string | null>(null);
  const [notify, setNotify] = useState(false);
  // The Edit button unmounts with the hidden bar, so focus is handed back to
  // it explicitly when the drawer closes.
  const [returnFocus, setReturnFocus] = useState(false);
  // Set by a press of the submit button, cleared when the drawer closes.
  const [attempted, setAttempted] = useState(false);
  const confirm = useConfirmation();

  const count = selected === 'all' ? events.length : selected.size;

  // Checked on press, not by disabling the button. The message disappears
  // as soon as its cause is fixed.
  const problem =
    count === 0
      ? {
          title: 'No events selected',
          content:
            'Select the events to update in the table. Your changes are kept.',
        }
      : venue === null && !notify
        ? {
            title: 'Nothing to update yet',
            content: 'Change at least one field to update the selected events.',
          }
        : undefined;

  const close = () => {
    setVenue(null);
    setNotify(false);
    setAttempted(false);
    setOpen(false);
    setReturnFocus(count > 0);
  };

  // The selection is kept after a save, so the bar comes back and focus
  // returns to its Edit action.
  const save = () => {
    setAttempted(true);
    if (problem) return;
    close();
  };

  // Cancel is the explicit discard, so it is the one place that asks.
  const discard = async () => {
    if (venue !== null || notify) {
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
          // Hidden while the drawer is open.
          <ActionBar selectedItemCount={open ? 0 : undefined}>
            <Button
              autoFocus={returnFocus}
              onFocus={() => setReturnFocus(false)}
              onPress={() => setOpen(true)}
            >
              <Pencil />
              Edit
            </Button>
          </ActionBar>
        )}
      >
        <Table.Header>
          <Table.Column rowHeader>Event</Table.Column>
          <Table.Column>Venue</Table.Column>
          <Table.Column>Status</Table.Column>
        </Table.Header>
        <Table.Body>
          {events.map(event => (
            <Table.Row key={event.id} id={event.id}>
              <Table.Cell>{event.name}</Table.Cell>
              <Table.Cell>{event.venue}</Table.Cell>
              <Table.Cell>
                <Badge>{event.status}</Badge>
              </Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table>
      {/* Rendered next to the table, not inside the bar. Closing it with the
          close button or Escape keeps the input. */}
      <Drawer
        {...props}
        size="medium"
        closeButton
        open={open}
        onOpenChange={next => {
          setOpen(next);
          setAttempted(false);
          setReturnFocus(!next && count > 0);
        }}
      >
        <Drawer.Title>Edit selected events</Drawer.Title>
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
            <Text>
              Changes apply to every selected event. Fields you leave empty stay
              unchanged.
            </Text>
            <Select
              label="Venue"
              placeholder="Choose a venue"
              value={venue}
              onChange={key => setVenue(String(key))}
            >
              <Select.Option id="freiburg">Freiburg</Select.Option>
              <Select.Option id="berlin">Berlin</Select.Option>
              <Select.Option id="hamburg">Hamburg</Select.Option>
              <Select.Option id="online">Online</Select.Option>
            </Select>
            <Checkbox
              label="Notify attendees of changes"
              checked={notify}
              onChange={setNotify}
            />
          </Stack>
        </Drawer.Content>
        <Drawer.Actions>
          <Button onPress={discard}>Cancel</Button>
          <Button variant="primary" onPress={save}>
            {/* The bare verb at 0, never a clickable "Update 0 events". */}
            {count === 0
              ? 'Update'
              : count === 1
                ? 'Update 1 event'
                : `Update ${count} events`}
          </Button>
        </Drawer.Actions>
      </Drawer>
    </>
  );
}
