import { useState } from 'react';
import type { Selection } from '@marigold/components';
import {
  ActionBar,
  Button,
  Checkbox,
  Divider,
  Drawer,
  Inline,
  NumberField,
  SectionMessage,
  Select,
  Stack,
  Table,
  Text,
  TextField,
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
  subtitle: string;
  hint: string;
}

const initialEvents: Event[] = [
  {
    id: '1',
    name: 'Jazz Night',
    venue: 'Cellar Lounge',
    category: 'Concert',
    price: 24,
    subtitle: 'With the Riverside Trio',
    hint: 'Doors open 30 minutes early',
  },
  {
    id: '2',
    name: 'Blues Session',
    venue: 'Maple Court Theatre',
    category: 'Concert',
    price: 19,
    subtitle: '',
    hint: 'Seated',
  },
  {
    id: '3',
    name: 'Swing Evening',
    venue: 'Oak Ridge Barn',
    category: 'Concert',
    price: 24,
    subtitle: 'Dance floor open',
    hint: '',
  },
  {
    id: '4',
    name: 'Wine Tasting',
    venue: 'Oak Ridge Barn',
    category: 'Culinary',
    price: 45,
    subtitle: 'Five regional wines',
    hint: '18+ only',
  },
];

type FieldId = Exclude<keyof Event, 'id' | 'name'>;

// [!code highlight:4]
// Every editable field, and whether it may be emptied. In a real list this
// runs to ten or more entries, which is what makes a form showing all of them
// too long to scan.
const fields: Record<
  FieldId,
  { label: string; clearable: boolean; options?: string[] }
> = {
  venue: {
    label: 'Venue',
    clearable: false,
    options: ['Cellar Lounge', 'Maple Court Theatre', 'Oak Ridge Barn'],
  },
  category: {
    label: 'Category',
    clearable: false,
    options: ['Concert', 'Culinary', 'Theater'],
  },
  price: { label: 'Ticket price', clearable: false },
  subtitle: { label: 'Subtitle', clearable: true },
  hint: { label: 'Booking hint', clearable: true },
};

/** One staged change. A `null` value clears the field. */
interface Change {
  field: FieldId;
  value: string | number | null;
}

const euro = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'EUR',
});

const formatValue = (field: FieldId, value: string | number) =>
  field === 'price' ? euro.format(Number(value)) : value;

const describe = ({ field, value }: Change) =>
  value === null
    ? `${fields[field].label} will be cleared`
    : `${fields[field].label}: ${formatValue(field, value)}`;

const scopeLabel = (count: number) =>
  count === 1 ? '1 event' : `${count} events`;

/** Names the selected records, capped so a long selection stays readable. */
const nameList = (names: string[], max = 3) =>
  names.length <= max
    ? names.join(', ')
    : `${names.slice(0, max).join(', ')} and ${names.length - max} more`;

export default () => {
  const [events, setEvents] = useState(initialEvents);
  const [selected, setSelected] = useState<Selection>(
    () => new Set(['1', '2', '3'])
  );
  const [open, setOpen] = useState(false);
  // The Edit button unmounts with the hidden bar, so focus is handed back to
  // it explicitly when the drawer closes.
  const [returnFocus, setReturnFocus] = useState(false);
  // [!code highlight:2]
  // The staged list. Lives outside the drawer, so closing parks it.
  const [changes, setChanges] = useState<Change[]>([]);
  // The picker: one field at a time.
  const [field, setField] = useState<FieldId | null>(null);
  const [value, setValue] = useState<string | number | null>(null);
  const [clear, setClear] = useState(false);
  const [pickerError, setPickerError] = useState(false);
  const [attempted, setAttempted] = useState(false);
  // Bumped by Edit and Remove to remount the Field select with focus.
  const [focusPicker, setFocusPicker] = useState(0);
  const { addToast } = useToast();
  const confirm = useConfirmation();

  const affected =
    selected === 'all'
      ? events
      : events.filter(event => selected.has(event.id));
  const scope = scopeLabel(affected.length);
  const current = field ? fields[field] : undefined;
  const isEditingStaged = changes.some(change => change.field === field);

  const resetPicker = () => {
    setField(null);
    setValue(null);
    setClear(false);
    setPickerError(false);
  };

  const pickField = (next: FieldId) => {
    // Picking a field that is already staged loads it for editing.
    const staged = changes.find(change => change.field === next);
    setField(next);
    setValue(staged?.value ?? null);
    setClear(staged !== undefined && staged.value === null);
    setPickerError(false);
  };

  // [!code highlight:13]
  const stage = () => {
    const hasValue =
      typeof value === 'number' ? !Number.isNaN(value) : !!value?.trim();
    if (!field || (!clear && !hasValue)) {
      setPickerError(true);
      return;
    }
    setChanges(list => [
      ...list.filter(change => change.field !== field),
      { field, value: clear ? null : value },
    ]);
    resetPicker();
  };

  const problem =
    affected.length === 0
      ? {
          title: 'No events selected',
          content:
            'Select the events to update in the table. Your changes are kept.',
        }
      : current
        ? {
            title: 'Change not added yet',
            content: `Add the ${current.label.toLowerCase()} change to the list, or cancel it.`,
          }
        : changes.length === 0
          ? {
              title: 'Nothing to update yet',
              content: 'Add at least one change to update the selected events.',
            }
          : undefined;

  const close = () => {
    setChanges([]);
    resetPicker();
    setAttempted(false);
    setOpen(false);
  };

  const save = () => {
    setAttempted(true);
    if (problem) return;
    const patch: Partial<Event> = Object.fromEntries(
      changes.map(change => [change.field, change.value ?? ''])
    );
    setEvents(list =>
      list.map(event =>
        affected.includes(event) ? { ...event, ...patch } : event
      )
    );
    addToast({ title: `${scope} updated`, variant: 'success' });
    setSelected(new Set());
    close();
  };

  const discard = async () => {
    // A change still in the picker is unsaved input too, the same as on save.
    if (changes.length > 0 || current) {
      const lost = [
        changes.length === 1
          ? '1 staged change'
          : changes.length > 1
            ? `${changes.length} staged changes`
            : '',
        current
          ? `the ${current.label.toLowerCase()} change not added yet`
          : '',
      ].filter(Boolean);
      const result = await confirm({
        variant: 'destructive',
        title: 'Discard changes?',
        content: `${lost.join(' and ').replace(/^./, c => c.toUpperCase())} will be lost.`,
        confirmationLabel: 'Discard changes',
        cancelLabel: 'Keep editing',
        autoFocusButton: 'cancel',
      });
      if (result !== 'confirmed') return;
    }
    setReturnFocus(affected.length > 0);
    close();
  };

  const valueInput = () => {
    if (!current) return null;
    const common = {
      label: 'New value',
      disabled: clear,
      error: pickerError && !clear,
      errorMessage: 'Enter a value or choose to clear the field.',
    };
    if (current.options) {
      return (
        <Select
          {...common}
          value={typeof value === 'string' ? value : null}
          onChange={key => setValue(String(key))}
        >
          {current.options.map(option => (
            <Select.Option key={option} id={option}>
              {option}
            </Select.Option>
          ))}
        </Select>
      );
    }
    if (field === 'price') {
      return (
        <NumberField
          {...common}
          value={typeof value === 'number' ? value : NaN}
          onChange={setValue}
          formatOptions={{ style: 'currency', currency: 'EUR' }}
        />
      );
    }
    return (
      <TextField
        {...common}
        value={typeof value === 'string' ? value : ''}
        onChange={setValue}
      />
    );
  };

  return (
    <>
      <Table
        aria-label="Events"
        selectionMode="multiple"
        selectedKeys={selected}
        onSelectionChange={setSelected}
        actionBar={() => (
          <ActionBar selectedItemCount={open ? 0 : undefined}>
            <Button
              autoFocus={returnFocus}
              onFocus={() => setReturnFocus(false)}
              onPress={() => setOpen(true)}
            >
              <Pencil />
              {changes.length === 0
                ? 'Edit'
                : `Edit (${changes.length} ${changes.length === 1 ? 'change' : 'changes'})`}
            </Button>
          </ActionBar>
        )}
      >
        <Table.Header>
          <Table.Column rowHeader>Event</Table.Column>
          <Table.Column>Venue</Table.Column>
          <Table.Column>Category</Table.Column>
          <Table.Column>Price</Table.Column>
          <Table.Column>Subtitle</Table.Column>
          <Table.Column>Booking hint</Table.Column>
        </Table.Header>
        <Table.Body>
          {events.map(event => (
            <Table.Row key={event.id} id={event.id}>
              <Table.Cell>{event.name}</Table.Cell>
              <Table.Cell>{event.venue}</Table.Cell>
              <Table.Cell>{event.category}</Table.Cell>
              <Table.Cell>{euro.format(event.price)}</Table.Cell>
              <Table.Cell>{event.subtitle || '–'}</Table.Cell>
              <Table.Cell>{event.hint || '–'}</Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table>
      <Drawer
        size="medium"
        closeButton
        open={open}
        onOpenChange={next => {
          // Park the staged list, but drop the last attempt's errors.
          setOpen(next);
          setReturnFocus(!next && affected.length > 0);
          setAttempted(false);
          setPickerError(false);
        }}
      >
        <Drawer.Header>
          <Drawer.Title>
            {affected.length === 0 ? 'Edit events' : `Edit ${scope}`}
          </Drawer.Title>
          <Drawer.Description>
            {nameList(affected.map(event => event.name)) ||
              'No events selected'}
          </Drawer.Description>
        </Drawer.Header>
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
            <Stack space="related">
              <Select
                // Edit and Remove move focus here, so it never lands on a
                // removed row or stays behind in the list.
                key={focusPicker}
                autoFocus={focusPicker > 0}
                label="Field"
                placeholder="Choose a field"
                value={field}
                onChange={key => pickField(key as FieldId)}
                error={pickerError && !field}
                errorMessage="Choose the field to change."
              >
                {Object.entries(fields).map(([id, option]) => (
                  <Select.Option key={id} id={id}>
                    {option.label}
                  </Select.Option>
                ))}
              </Select>
              {valueInput()}
              {/* [!code highlight:11] */}
              {current &&
                (current.clearable ? (
                  <Checkbox
                    label={`Clear ${current.label.toLowerCase()}`}
                    checked={clear}
                    onChange={setClear}
                  />
                ) : (
                  <Text fontSize="sm" variant="muted">
                    {current.label} is required and cannot be cleared.
                  </Text>
                ))}
              <Inline space="related">
                <Button onPress={stage}>
                  {isEditingStaged ? 'Update change' : 'Add change'}
                </Button>
                {current && (
                  <Button variant="ghost" onPress={resetPicker}>
                    Cancel change
                  </Button>
                )}
              </Inline>
            </Stack>
            <Divider />
            <Stack space="related">
              <Text weight="medium">Changes ({changes.length})</Text>
              {changes.length === 0 ? (
                <Text fontSize="sm" variant="muted">
                  No changes yet. Fields you do not add stay as they are.
                </Text>
              ) : (
                <Stack space="related" asList>
                  {changes.map(change => (
                    <Inline
                      key={change.field}
                      space="related"
                      alignX="between"
                      alignY="center"
                    >
                      <Text>{describe(change)}</Text>
                      <Inline space="tight">
                        <Button
                          size="small"
                          variant="ghost"
                          aria-label={`Edit ${fields[change.field].label}`}
                          onPress={() => {
                            pickField(change.field);
                            setFocusPicker(count => count + 1);
                          }}
                        >
                          Edit
                        </Button>
                        <Button
                          size="small"
                          variant="ghost"
                          aria-label={`Remove ${fields[change.field].label}`}
                          onPress={() => {
                            setChanges(list =>
                              list.filter(c => c.field !== change.field)
                            );
                            setFocusPicker(count => count + 1);
                          }}
                        >
                          Remove
                        </Button>
                      </Inline>
                    </Inline>
                  ))}
                </Stack>
              )}
            </Stack>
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
