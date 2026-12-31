import { useState } from 'react';
import type { ReactNode } from 'react';
import { I18nProvider } from 'react-aria-components/I18nProvider';
import { expect, fn, waitFor } from 'storybook/test';
import preview from '.storybook/preview';
import { Copy, Pencil, Trash2 } from '@marigold/icons';
import { NumericFormat } from '@marigold/system';
import { Badge } from '../Badge/Badge';
import { Button } from '../Button/Button';
import { Checkbox } from '../Checkbox/Checkbox';
import { ListView } from '../ListView/ListView';
import { Menu } from '../Menu/Menu';
import { Pagination } from '../Pagination/Pagination';
import { Panel } from '../Panel/Panel';
import { Scrollable } from '../Scrollable/Scrollable';
import { Stack } from '../Stack/Stack';
import { Table } from '../Table/Table';
import { Text } from '../Text/Text';
import { TextField } from '../TextField/TextField';
import { TextValue } from '../TextValue/TextValue';
import { Title } from '../Title/Title';
import { expectFocusRingContrast } from '../contrast.utils';
import type { Selection } from '../types';
import { ActionBar } from './ActionBar';

const meta = preview.meta({
  title: 'Components/ActionBar',
  component: ActionBar,
  parameters: {
    // Known violations: DST-2092
    a11y: { config: { rules: [{ id: 'color-contrast', enabled: false }] } },
    surface: false,
  },
  decorators: [
    Story => (
      <I18nProvider locale="en-US">
        <Story />
      </I18nProvider>
    ),
  ],
  argTypes: {
    selectedItemCount: {
      control: { type: 'number' },
      description: 'Number of selected items',
      table: {
        type: { summary: 'number | "all"' },
        defaultValue: { summary: '0' },
        disable: true,
      },
    },
    onClearSelection: {
      description: 'Handler for clear button press',
      table: {
        disable: true,
      },
    },
    children: {
      table: {
        disable: true,
      },
    },
    id: {
      table: {
        disable: true,
      },
    },
  },
  args: {
    onClearSelection: fn(),
  },
});

export const Basic = meta.story({
  tags: ['component-test'],
  parameters: { chromatic: { disableSnapshot: true } },
  args: {
    selectedItemCount: 3,
  },
  render: args => (
    <ActionBar {...args}>
      <Button onPress={() => alert('Edit action')}>
        <Pencil />
        Edit
      </Button>
      <Button onPress={() => alert('Copy action')}>
        <Copy />
        Copy
      </Button>
      <Button onPress={() => alert('Delete action')}>
        <Trash2 />
        Delete
      </Button>
    </ActionBar>
  ),
});

Basic.test(
  'Shows the selected item count and its actions',
  async ({ canvas }) => {
    await expect(canvas.getByText('3 selected')).toBeInTheDocument();
    await expect(canvas.getByText('Edit')).toBeInTheDocument();
  }
);

Basic.test(
  'Calls onClearSelection when the clear button is pressed',
  { parameters: { chromatic: { disableSnapshot: false } } },
  async ({ args, canvas, userEvent }) => {
    const clearButton = canvas.getByRole('button', {
      name: /clear selection/i,
    });

    await userEvent.click(clearButton);

    await expect(args.onClearSelection).toHaveBeenCalled();
  }
);

export const WithoutClearButton = meta.story({
  tags: ['component-test'],
  args: {
    selectedItemCount: 4,
    onClearSelection: undefined,
  },
  render: args => (
    <ActionBar {...args}>
      <Button>
        <Pencil />
        Edit
      </Button>
      <Button>
        <Trash2 />
        Delete
      </Button>
    </ActionBar>
  ),
});

/**
 * A labelled `<Menu>` next to plain `<Button>`s. Its trigger takes the bar's
 * cascaded `ghost` variant, so it reads and hovers like its siblings.
 */
export const WithMenu = meta.story({
  tags: ['component-test'],
  args: {
    selectedItemCount: 2,
  },
  render: args => (
    <ActionBar {...args}>
      <Button>
        <Pencil />
        Edit
      </Button>
      <Menu label="More actions">
        <Menu.Item id="copy">Copy</Menu.Item>
        <Menu.Item id="delete">Delete</Menu.Item>
      </Menu>
    </ActionBar>
  ),
});

// Fixture for the "local variant wins" unit test, so not snapshotted.
export const MenuLocalVariant = meta.story({
  tags: ['component-test'],
  parameters: { chromatic: { disableSnapshot: true } },
  args: {
    selectedItemCount: 2,
  },
  render: args => (
    <ActionBar {...args}>
      <Menu label="More actions" variant="default">
        <Menu.Item id="copy">Copy</Menu.Item>
      </Menu>
    </ActionBar>
  ),
});

/**
 * Inactive states on the ActionBar's dark `ui-contrast` ground.
 *
 * The bar cascades `variant="ghost"` onto its plain `<Button>` children, and a
 * ghost Button takes its disabled/pending look from `ui-state-disabled`. That
 * state derives label and fill from the ink, so the actions recede into the dark
 * ground instead of painting a light block.
 */
export const DisabledAndLoading = meta.story({
  tags: ['component-test'],
  args: {
    selectedItemCount: 2,
  },
  render: args => (
    <ActionBar {...args}>
      <Button onPress={fn()}>
        <Pencil />
        Edit
      </Button>
      <Button disabled>
        <Copy />
        Copy
      </Button>
      <Button loading>
        <Trash2 />
        Delete
      </Button>
    </ActionBar>
  ),
});

const users = [
  {
    name: 'Hans Müller',
    email: 'hans.mueller@example.de',
    handle: '@schnitzelmeister',
    location: 'Berlin, BE',
    status: 'active',
    balance: 1250.75,
  },
  {
    name: 'Fritz Schneider',
    email: 'fritz.schneider@example.de',
    handle: '@wurstwhiz',
    location: 'München, BY',
    status: 'inactive',
    balance: 980.5,
  },
  {
    name: 'Klaus Becker',
    email: 'klaus.becker@example.de',
    handle: '@pretzelpirate',
    location: 'Hamburg, HH',
    status: 'suspended',
    balance: 0.0,
  },
  {
    name: 'Helga Fischer',
    email: 'helga.fischer@example.de',
    handle: '@bavarianbanter',
    location: 'Stuttgart, BW',
    status: 'active',
    balance: 2300.1,
  },
  {
    name: 'Ursula Weber',
    email: 'ursula.weber@example.de',
    handle: '@bratwurstbabe',
    location: 'Frankfurt, HE',
    status: 'active',
    balance: 150.25,
  },
  {
    name: 'Dieter Koch',
    email: 'dieter.koch@example.de',
    handle: '@sauerkrautsmile',
    location: 'Düsseldorf, NW',
    status: 'inactive',
    balance: 450.6,
  },
  {
    name: 'Ingrid Richter',
    email: 'ingrid.richter@example.de',
    handle: '@schnitzeljester',
    location: 'Dortmund, NW',
    status: 'active',
    balance: 1025.0,
  },
  {
    name: 'Werner Hoffmann',
    email: 'werner.hoffmann@example.de',
    handle: '@krankenclown',
    location: 'Leipzig, SN',
    status: 'suspended',
    balance: 0.0,
  },
  {
    name: 'Gisela Braun',
    email: 'gisela.braun@example.de',
    handle: '@ludwiglaughs',
    location: 'Bremen, HB',
    status: 'active',
    balance: 750.85,
  },
  {
    name: 'Matthias Wolf',
    email: 'matthias.wolf@example.de',
    handle: '@funktastisch',
    location: 'Dresden, SN',
    status: 'inactive',
    balance: 500.0,
  },
  {
    name: 'Petra Zimmermann',
    email: 'petra.zimmermann@example.de',
    handle: '@zwiebelzauber',
    location: 'Hannover, NI',
    status: 'active',
    balance: 1875.3,
  },
  {
    name: 'Jürgen Krause',
    email: 'juergen.krause@example.de',
    handle: '@kartoffelkönig',
    location: 'Nürnberg, BY',
    status: 'active',
    balance: 620.0,
  },
  {
    name: 'Monika Lehmann',
    email: 'monika.lehmann@example.de',
    handle: '@lebkuchenlady',
    location: 'Köln, NW',
    status: 'inactive',
    balance: 310.45,
  },
  {
    name: 'Ralf Schäfer',
    email: 'ralf.schaefer@example.de',
    handle: '@rheinrocker',
    location: 'Bonn, NW',
    status: 'active',
    balance: 2100.0,
  },
  {
    name: 'Sabine Hartmann',
    email: 'sabine.hartmann@example.de',
    handle: '@schwarzwaldfee',
    location: 'Freiburg, BW',
    status: 'suspended',
    balance: 0.0,
  },
  {
    name: 'Thomas Lang',
    email: 'thomas.lang@example.de',
    handle: '@technotom',
    location: 'Essen, NW',
    status: 'active',
    balance: 890.15,
  },
  {
    name: 'Claudia Neumann',
    email: 'claudia.neumann@example.de',
    handle: '@currywurstqueen',
    location: 'Potsdam, BB',
    status: 'active',
    balance: 1540.6,
  },
  {
    name: 'Andreas Fuchs',
    email: 'andreas.fuchs@example.de',
    handle: '@foxyfuchs',
    location: 'Mainz, RP',
    status: 'inactive',
    balance: 275.0,
  },
  {
    name: 'Birgit Schröder',
    email: 'birgit.schroeder@example.de',
    handle: '@bierbotschafterin',
    location: 'Rostock, MV',
    status: 'active',
    balance: 1680.9,
  },
  {
    name: 'Markus Vogel',
    email: 'markus.vogel@example.de',
    handle: '@vogelvibes',
    location: 'Kiel, SH',
    status: 'active',
    balance: 420.75,
  },
];

export const IntegratedWithTable = meta.story({
  tags: ['component-test'],
  parameters: {
    chromatic: { disableSnapshot: true },
    controls: { exclude: ['selectedItemCount', 'onClearSelection'] },
  },
  render: () => (
    <div className="border border-black">
      <Scrollable height="400px">
        <Table
          aria-label="User accounts"
          selectionMode="multiple"
          defaultSelectedKeys={
            new Set(['fritz.schneider@example.de', 'klaus.becker@example.de'])
          }
          actionBar={() => (
            <ActionBar>
              <Button onPress={() => alert('Edit')}>
                <Pencil />
                Edit
              </Button>
              <Button onPress={() => alert('Copy')}>
                <Copy />
                Copy
              </Button>
              <Button onPress={() => alert('Delete')}>
                <Trash2 />
                Delete
              </Button>
            </ActionBar>
          )}
        >
          <Table.Header sticky>
            <Table.Column rowHeader>Name</Table.Column>
            <Table.Column>Email</Table.Column>
            <Table.Column>Location</Table.Column>
            <Table.Column>Status</Table.Column>
            <Table.Column alignX="right">Balance</Table.Column>
          </Table.Header>
          <Table.Body>
            {users.map(user => (
              <Table.Row key={user.email} id={user.email}>
                <Table.Cell textValue={user.name}>
                  <Stack space="0.5">
                    <Text weight="medium">{user.name}</Text>
                    <Text size="xs" color="secondary">
                      {user.handle}
                    </Text>
                  </Stack>
                </Table.Cell>
                <Table.Cell>{user.email}</Table.Cell>
                <Table.Cell>{user.location}</Table.Cell>
                <Table.Cell>
                  <Badge>{user.status}</Badge>
                </Table.Cell>
                <Table.Cell>
                  <NumericFormat
                    style="currency"
                    currency="EUR"
                    value={user.balance}
                  />
                </Table.Cell>
              </Table.Row>
            ))}
          </Table.Body>
        </Table>
      </Scrollable>
    </div>
  ),
});

IntegratedWithTable.test(
  'Shows the count of the rows selected by default',
  async ({ canvas }) => {
    await expect(canvas.getByText('2 selected')).toBeInTheDocument();
  }
);

IntegratedWithTable.test(
  'Increments the count when an additional row is selected',
  async ({ canvas, userEvent }) => {
    const uncheckedCheckbox = canvas
      .getAllByRole('checkbox')
      .slice(1)
      .find(cb => !(cb as HTMLInputElement).checked)!;

    await userEvent.click(uncheckedCheckbox);

    await waitFor(() => {
      expect(canvas.getByText('3 selected')).toBeInTheDocument();
    });
  }
);

IntegratedWithTable.test(
  'Hides the ActionBar when the selection is cleared',
  async ({ canvas, userEvent }) => {
    const clearButton = canvas.getByRole('button', {
      name: /clear selection/i,
    });

    await userEvent.click(clearButton);

    await waitFor(() => {
      expect(
        canvas.queryByRole('toolbar', { name: /bulk actions/i })
      ).not.toBeInTheDocument();
    });
  }
);

IntegratedWithTable.test(
  'Shows "All items selected" when select-all is pressed',
  { parameters: { chromatic: { disableSnapshot: false } } },
  async ({ canvas, userEvent }) => {
    const selectAllCheckbox = canvas.getAllByRole('checkbox')[0];

    await userEvent.click(selectAllCheckbox);

    await waitFor(() => {
      expect(canvas.getByText('All items selected')).toBeInTheDocument();
    });
  }
);

// A small users table with a bar, shared by the layout stories below (DST-1813).
const UsersTable = ({ label, rows }: { label: string; rows: typeof users }) => (
  <Table
    aria-label={label}
    selectionMode="multiple"
    defaultSelectedKeys={new Set([rows[0].email])}
    actionBar={() => (
      <ActionBar>
        <Button>
          <Pencil />
          Edit
        </Button>
        <Button>
          <Trash2 />
          Delete
        </Button>
      </ActionBar>
    )}
  >
    <Table.Header>
      <Table.Column rowHeader>Name</Table.Column>
      <Table.Column>Email</Table.Column>
      <Table.Column>Status</Table.Column>
    </Table.Header>
    <Table.Body>
      {rows.map(user => (
        <Table.Row key={user.email} id={user.email}>
          <Table.Cell>{user.name}</Table.Cell>
          <Table.Cell>{user.email}</Table.Cell>
          <Table.Cell>
            <Badge>{user.status}</Badge>
          </Table.Cell>
        </Table.Row>
      ))}
    </Table.Body>
  </Table>
);

// The most common layout: a Pagination right after the table. The bar keeps its
// own room in the flow, so it never covers the controls below.
export const TableWithPagination = meta.story({
  parameters: {
    controls: { exclude: ['selectedItemCount', 'onClearSelection'] },
  },
  render: () => (
    <Panel>
      <Panel.Header>
        <Title>User accounts</Title>
      </Panel.Header>
      <Panel.Content>
        <Stack space={4}>
          <UsersTable label="User accounts" rows={users.slice(0, 4)} />
          <Pagination totalItems={users.length} pageSize={4} />
        </Stack>
      </Panel.Content>
    </Panel>
  ),
});

// A table tall enough to scroll the page, then a small one. Each bar pins to the
// screen while its table scrolls past and keeps its own room below the table,
// so neither covers the other panel.
export const TablesOnPage = meta.story({
  // No snapshot: what this story shows is the pinning while scrolling, which a
  // full-page capture can't. `TableWithPagination` guards the layout.
  parameters: {
    chromatic: { disableSnapshot: true },
    controls: { exclude: ['selectedItemCount', 'onClearSelection'] },
  },
  render: () => (
    <Stack space={6}>
      {[
        { title: 'User accounts', rows: users },
        { title: 'Suspended accounts', rows: users.slice(0, 4) },
      ].map(({ title, rows }) => (
        <Panel key={title}>
          <Panel.Header>
            <Title>{title}</Title>
          </Panel.Header>
          <Panel.Content>
            <UsersTable label={title} rows={rows} />
          </Panel.Content>
        </Panel>
      ))}
    </Stack>
  ),
});

const venues = Array.from({ length: 30 }, (_, i) => ({
  id: `venue-${i + 1}`,
  name: `Venue ${i + 1}`,
}));

// The bar is a sibling the consumer renders, not a prop of the collection.
const VenuesWithActionBar = ({ children }: { children?: ReactNode }) => {
  const [selected, setSelected] = useState<Selection>(
    () => new Set(['venue-1', 'venue-2'])
  );
  const count = selected === 'all' ? 'all' : selected.size;

  return (
    <div>
      <ListView
        aria-label="Venues"
        selectionMode="multiple"
        selectedKeys={selected}
        onSelectionChange={setSelected}
        items={venues}
      >
        {venue => (
          <ListView.Item id={venue.id} textValue={venue.name}>
            <TextValue>{venue.name}</TextValue>
          </ListView.Item>
        )}
      </ListView>
      <ActionBar
        selectedItemCount={count}
        onClearSelection={() => setSelected(new Set())}
      >
        <Button onPress={() => alert('Delete')}>
          <Trash2 />
          Delete
        </Button>
      </ActionBar>
      {children}
    </div>
  );
};

// No snapshot: what these show is focus staying clear of the bar while scrolling.
export const ListViewInScrollable = meta.story({
  parameters: {
    chromatic: { disableSnapshot: true },
    controls: { exclude: ['selectedItemCount', 'onClearSelection'] },
  },
  render: () => (
    <Scrollable height="300px">
      <VenuesWithActionBar />
    </Scrollable>
  ),
});

export const ListViewOnPage = meta.story({
  parameters: {
    chromatic: { disableSnapshot: true },
    controls: { exclude: ['selectedItemCount', 'onClearSelection'] },
  },
  render: () => <VenuesWithActionBar />,
});

// Content after the bar shares its parent, but the bar never covers it.
export const ListViewWithFieldAfter = meta.story({
  parameters: {
    chromatic: { disableSnapshot: true },
    controls: { exclude: ['selectedItemCount', 'onClearSelection'] },
  },
  render: () => (
    <Stack space={8}>
      <VenuesWithActionBar>
        <TextField label="Note" />
      </VenuesWithActionBar>
      <Text>The page goes on, so it could still scroll past the field.</Text>
      <div className="h-[100vh]" />
    </Stack>
  ),
});

// A collection with no rows at all: the bar clears whatever has focus.
const CardsWithActionBar = () => {
  const [selected, setSelected] = useState<Set<string>>(
    () => new Set(['venue-1'])
  );
  const toggle = (id: string, checked: boolean) =>
    setSelected(prev => {
      const next = new Set(prev);
      if (checked) {
        next.add(id);
      } else {
        next.delete(id);
      }
      return next;
    });

  return (
    <div>
      <div className="grid grid-cols-3 gap-4">
        {venues.map(venue => (
          <div key={venue.id} className="rounded-md border p-6">
            <Checkbox
              label={venue.name}
              checked={selected.has(venue.id)}
              onChange={checked => toggle(venue.id, checked)}
            />
          </div>
        ))}
      </div>
      <ActionBar
        selectedItemCount={selected.size}
        onClearSelection={() => setSelected(new Set())}
      >
        <Button onPress={() => alert('Delete')}>
          <Trash2 />
          Delete
        </Button>
      </ActionBar>
    </div>
  );
};

export const CardGridInScrollable = meta.story({
  parameters: {
    chromatic: { disableSnapshot: true },
    controls: { exclude: ['selectedItemCount', 'onClearSelection'] },
  },
  render: () => (
    <Scrollable height="300px">
      <CardsWithActionBar />
    </Scrollable>
  ),
});

// No snapshot: with nothing selected the bar renders nothing, so the baseline
// is the surrounding paragraph alone. The absence is asserted below instead.
export const NoSelection = meta.story({
  tags: ['component-test'],
  parameters: { chromatic: { disableSnapshot: true } },
  render: args => (
    <div>
      <p>No items selected no action bar will show up</p>
      <ActionBar {...args}>
        <Button size="icon" aria-label="Edit">
          <Pencil />
        </Button>
        <Button size="icon" aria-label="Copy">
          <Copy />
        </Button>
        <Button size="icon" aria-label="Delete">
          <Trash2 />
        </Button>
      </ActionBar>
    </div>
  ),
});

NoSelection.test(
  'Renders no toolbar when nothing is selected',
  async ({ canvas }) => {
    await expect(
      canvas.queryByRole('toolbar', { name: /bulk actions/i })
    ).not.toBeInTheDocument();
  }
);

// Clear and ghost actions share one ring. The halo alone is 1.72:1 here.
Basic.test(
  'Keyboard focus draws a 1px ring that clears 3:1 on the clear button and actions',
  { parameters: { chromatic: { disableSnapshot: false } } },
  async ({ canvas, userEvent, step }) => {
    const clear = await canvas.findByRole('button', {
      name: 'Clear selection',
    });
    const edit = await canvas.findByRole('button', { name: 'Edit' });

    await step('clear button', async () => {
      clear.focus();
      await userEvent.tab();
      await userEvent.tab({ shift: true });

      await expect(clear).toHaveFocus();
      await waitFor(() => expectFocusRingContrast(clear));
    });

    await step('ghost action', async () => {
      await userEvent.tab();

      await expect(edit).toHaveFocus();
      await waitFor(() => expectFocusRingContrast(edit));
    });
  }
);
