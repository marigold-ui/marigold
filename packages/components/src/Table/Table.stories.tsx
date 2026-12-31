import { useEffect, useRef, useState } from 'react';
import { I18nProvider } from 'react-aria-components/I18nProvider';
import { useDragAndDrop } from 'react-aria-components/useDragAndDrop';
import { expect, fn, mocked, screen, waitFor, within } from 'storybook/test';
import preview from '.storybook/preview';
import { SortDescriptor } from '@react-types/shared';
import { DateFormat, NumericFormat } from '@marigold/system';
import { ActionBar } from '../ActionBar/ActionBar';
import { Badge } from '../Badge/Badge';
import { Button } from '../Button/Button';
import { Checkbox } from '../Checkbox/Checkbox';
import { Columns } from '../Columns/Columns';
import { Dialog } from '../Dialog/Dialog';
import { EmptyState } from '../EmptyState/EmptyState';
import { ActionMenu } from '../Menu/ActionMenu';
import { NumberField } from '../NumberField/NumberField';
import { Panel } from '../Panel/Panel';
import { Scrollable } from '../Scrollable/Scrollable';
import { Select } from '../Select/Select';
import { Slider } from '../Slider/Slider';
import { Stack } from '../Stack/Stack';
import { Switch } from '../Switch/Switch';
import { Text } from '../Text/Text';
import { TextField } from '../TextField/TextField';
import { Title } from '../Title/Title';
import { VisuallyHidden } from '../VisuallyHidden/VisuallyHidden';
import {
  alpha,
  expectFocusRingContrast,
  expectInsetFocusRingContrast,
  expectRowRingContrast,
} from '../contrast.utils';
import { useListData } from '../hooks';
import { skeletonsIn } from '../skeletonQuery.utils';
import type { Selection } from '../types';
import type { TableBodyProps, TableProps } from './Table';
import { Table } from './Table';
import { TableDragPreview } from './TableDragPreview';

const meta = preview.meta({
  title: 'Components/Table',
  parameters: { bleed: true },
  decorators: [
    Story => (
      <div id="storybook-root">
        <Story />
      </div>
    ),
  ],
  component: Table,
  argTypes: {
    selectionMode: {
      control: {
        type: 'select',
      },
      options: ['none', 'single', 'multiple'],
      description: 'selection mode',
    },
    variant: {
      control: {
        type: 'select',
      },
      options: ['default', 'muted', 'grid', 'master', 'admin'],
      description: 'variant for the table',
    },
    size: {
      control: {
        type: 'select',
      },
      options: ['default', 'compact', 'spacious'],
      description: 'size for the table',
    },
  },
  args: {
    variant: 'default',
    size: 'default',
    selectionMode: 'none',
    alignY: 'middle',
  },
});

// Data
// ---------------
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
];
// Stories
// ---------------
export const Basic = meta.story({
  tags: ['component-test'],
  render: args => (
    <Table aria-label="label" {...args}>
      <Table.Header>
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
  ),
});

Basic.test(
  'Renders the table structure, headers and rows',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas, step }) => {
    await step('Verify table renders with correct structure', async () => {
      const table = canvas.getByRole('grid');
      expect(table).toBeInTheDocument();
    });

    await step('Verify column headers are present', async () => {
      expect(canvas.getByText('Name')).toBeInTheDocument();
      expect(canvas.getByText('Email')).toBeInTheDocument();
      expect(canvas.getByText('Location')).toBeInTheDocument();
      expect(canvas.getByText('Status')).toBeInTheDocument();
      expect(canvas.getByText('Balance')).toBeInTheDocument();
    });

    await step('Verify first user data is rendered', async () => {
      expect(canvas.getByText('Hans Müller')).toBeInTheDocument();
      expect(canvas.getByText('hans.mueller@example.de')).toBeInTheDocument();
      expect(canvas.getByText('Berlin, BE')).toBeInTheDocument();
    });

    await step('Verify all rows are rendered', async () => {
      const rows = canvas.getAllByRole('row');
      // 10 users + 1 header row = 11 rows
      expect(rows).toHaveLength(11);
    });
  }
);

const selectedRows = (rows: HTMLElement[]) =>
  rows.flatMap((row, i) =>
    row.getAttribute('aria-selected') === 'true' ? [i] : []
  );

Basic.test(
  'Shift+click on a row selects the range from the last selected row',
  {
    parameters: { chromatic: { disableSnapshot: true } },
    args: { selectionMode: 'multiple' },
  },
  async ({ canvas, userEvent }) => {
    const rows = canvas.getAllByRole('row').slice(1);

    await userEvent.click(rows[1]);
    await userEvent.keyboard('{Shift>}');
    await userEvent.click(rows[4]);
    await userEvent.keyboard('{/Shift}');

    expect(selectedRows(rows)).toEqual([1, 2, 3, 4]);
  }
);

Basic.test(
  'Shift+click on a checkbox selects the range from the last selected row',
  {
    parameters: { chromatic: { disableSnapshot: true } },
    args: { selectionMode: 'multiple' },
  },
  async ({ canvas, userEvent }) => {
    const rows = canvas.getAllByRole('row').slice(1);

    await userEvent.click(within(rows[1]).getByRole('checkbox'));
    await userEvent.keyboard('{Shift>}');
    await userEvent.click(within(rows[4]).getByRole('checkbox'));
    await userEvent.keyboard('{/Shift}');

    expect(selectedRows(rows)).toEqual([1, 2, 3, 4]);
  }
);

Basic.test(
  'Shift+ArrowDown extends the selection',
  {
    parameters: { chromatic: { disableSnapshot: true } },
    args: { selectionMode: 'multiple' },
  },
  async ({ canvas, userEvent }) => {
    const rows = canvas.getAllByRole('row').slice(1);

    await userEvent.click(rows[1]);
    await userEvent.keyboard('{Shift>}{ArrowDown}{ArrowDown}{/Shift}');

    expect(selectedRows(rows)).toEqual([1, 2, 3]);
  }
);

Basic.test(
  'Shift+ArrowDown continues from a Shift+clicked checkbox',
  {
    parameters: { chromatic: { disableSnapshot: true } },
    args: { selectionMode: 'multiple' },
  },
  async ({ canvas, userEvent }) => {
    const rows = canvas.getAllByRole('row').slice(1);

    await userEvent.click(within(rows[1]).getByRole('checkbox'));
    await userEvent.keyboard('{Shift>}');
    await userEvent.click(within(rows[4]).getByRole('checkbox'));
    await userEvent.keyboard('{ArrowDown}{/Shift}');

    expect(selectedRows(rows)).toEqual([1, 2, 3, 4, 5]);
  }
);

Basic.test(
  'Shift+click on a checkbox inside the range shrinks it to that row',
  {
    parameters: { chromatic: { disableSnapshot: true } },
    args: { selectionMode: 'multiple' },
  },
  async ({ canvas, userEvent }) => {
    const rows = canvas.getAllByRole('row').slice(1);

    await userEvent.click(within(rows[1]).getByRole('checkbox'));
    await userEvent.keyboard('{Shift>}');
    await userEvent.click(within(rows[5]).getByRole('checkbox'));
    await userEvent.click(within(rows[3]).getByRole('checkbox'));
    await userEvent.keyboard('{/Shift}');

    expect(selectedRows(rows)).toEqual([1, 2, 3]);
  }
);

Basic.test(
  'Shift+Space on a focused checkbox still toggles only its row',
  {
    parameters: { chromatic: { disableSnapshot: true } },
    args: { selectionMode: 'multiple' },
  },
  async ({ canvas, userEvent }) => {
    const rows = canvas.getAllByRole('row').slice(1);

    await userEvent.click(within(rows[1]).getByRole('checkbox'));
    await userEvent.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}');
    await userEvent.keyboard('{Shift>}{ }{/Shift}');

    expect(selectedRows(rows)).toEqual([1, 4]);
  }
);

Basic.test(
  'A plain click on a checkbox still toggles only its row',
  {
    parameters: { chromatic: { disableSnapshot: true } },
    args: { selectionMode: 'multiple' },
  },
  async ({ canvas, userEvent }) => {
    const rows = canvas.getAllByRole('row').slice(1);

    await userEvent.click(within(rows[1]).getByRole('checkbox'));
    await userEvent.click(within(rows[4]).getByRole('checkbox'));

    expect(selectedRows(rows)).toEqual([1, 4]);
  }
);

Basic.test(
  'Shift+click on a disabled row checkbox changes nothing',
  {
    parameters: { chromatic: { disableSnapshot: true } },
    args: { selectionMode: 'multiple', disabledKeys: [users[4].email] },
  },
  async ({ canvas, userEvent }) => {
    const rows = canvas.getAllByRole('row').slice(1);

    await userEvent.click(within(rows[1]).getByRole('checkbox'));
    await userEvent.keyboard('{Shift>}');
    await userEvent.click(within(rows[4]).getByRole('checkbox'));
    await userEvent.keyboard('{/Shift}');

    expect(selectedRows(rows)).toEqual([1]);
  }
);

Basic.test(
  'Shift+click on a checkbox skips disabled rows inside the range',
  {
    parameters: { chromatic: { disableSnapshot: true } },
    args: { selectionMode: 'multiple', disabledKeys: [users[2].email] },
  },
  async ({ canvas, userEvent }) => {
    const rows = canvas.getAllByRole('row').slice(1);

    await userEvent.click(within(rows[1]).getByRole('checkbox'));
    await userEvent.keyboard('{Shift>}');
    await userEvent.click(within(rows[4]).getByRole('checkbox'));
    await userEvent.keyboard('{/Shift}');

    expect(selectedRows(rows)).toEqual([1, 3, 4]);
  }
);

Basic.test(
  'Shift+click on a checkbox after select-all still toggles its row',
  {
    parameters: { chromatic: { disableSnapshot: true } },
    args: { selectionMode: 'multiple' },
  },
  async ({ canvas, userEvent }) => {
    const rows = canvas.getAllByRole('row').slice(1);
    const [selectAll] = canvas.getAllByRole('checkbox');

    await userEvent.click(selectAll);
    await userEvent.keyboard('{Shift>}');
    await userEvent.click(within(rows[4]).getByRole('checkbox'));
    await userEvent.keyboard('{/Shift}');

    expect(selectedRows(rows)).toEqual([0, 1, 2, 3, 5, 6, 7, 8, 9]);
  }
);

Basic.test(
  'Shift+click on a checkbox in single selection still deselects',
  {
    parameters: { chromatic: { disableSnapshot: true } },
    args: { selectionMode: 'single' },
  },
  async ({ canvas, userEvent }) => {
    const rows = canvas.getAllByRole('row').slice(1);

    await userEvent.click(within(rows[1]).getByRole('checkbox'));
    await userEvent.keyboard('{Shift>}');
    await userEvent.click(within(rows[1]).getByRole('checkbox'));
    await userEvent.keyboard('{/Shift}');

    expect(selectedRows(rows)).toEqual([]);
  }
);

Basic.test(
  'Keyboard focus on a row, cell and column header clears 3:1',
  {
    // Only selectable rows hover.
    args: { selectionMode: 'multiple' },
    parameters: { chromatic: { disableSnapshot: false } },
  },
  async ({ canvas, userEvent, step }) => {
    const [header, first, second, third] = canvas.getAllByRole('row');
    const firstCell = (row: HTMLElement) => within(row).getByRole('rowheader');

    await step('row at rest', async () => {
      first!.focus();

      await userEvent.keyboard('{ArrowDown}');

      await expect(second).toHaveFocus();
      await waitFor(() => expectRowRingContrast(firstCell(second!)));
    });

    await step('row hovered', async () => {
      await userEvent.hover(third!);

      await userEvent.keyboard('{ArrowDown}');

      await expect(third).toHaveAttribute('data-hovered', 'true');
      await waitFor(() => expectRowRingContrast(firstCell(third!)));
    });

    await step('cell hovered', async () => {
      // Past the checkbox cell.
      await userEvent.keyboard('{ArrowRight}{ArrowRight}');

      await expect(firstCell(third!)).toHaveFocus();
      await waitFor(() => expectInsetFocusRingContrast(firstCell(third!)));
    });

    await step('cell at rest', async () => {
      await userEvent.keyboard('{ArrowUp}{ArrowUp}');

      await expect(firstCell(first!)).toHaveFocus();
      await waitFor(() => expectInsetFocusRingContrast(firstCell(first!)));
    });

    // Focus lands on the header's content, not the header, so this covers
    // `has-focus-visible:`. Only the empty drag header takes focus itself.
    await step('column header', async () => {
      await userEvent.keyboard('{ArrowUp}');

      const name = within(header!).getByRole('columnheader', { name: 'Name' });
      await expect(name).not.toHaveFocus();
      await expect(name.contains(document.activeElement)).toBe(true);
      await waitFor(() => expectInsetFocusRingContrast(name));
    });
  }
);

/**
 * A row's `textValue` comes from its `rowHeader` cell, and it is what type to
 * select matches and what selection announcements read. Plain string and number
 * content is read automatically. Composite content is not, so it declares a
 * `textValue` of its own.
 */
export const RowTypeahead = meta.story({
  tags: ['component-test'],
  parameters: { chromatic: { disableSnapshot: true } },
  args: {
    selectionMode: 'single',
  },
  render: args => (
    <Table aria-label="Seats" {...args}>
      <Table.Header>
        <Table.Column rowHeader>Guest</Table.Column>
        <Table.Column>Seat</Table.Column>
        <Table.Column>Note</Table.Column>
      </Table.Header>
      <Table.Body>
        {/* Plain string, read automatically. */}
        <Table.Row id="alma">
          <Table.Cell>Alma Fischer</Table.Cell>
          <Table.Cell>12</Table.Cell>
          <Table.Cell>Aisle</Table.Cell>
        </Table.Row>
        {/* Composite content cannot be read as text, so it says what it is. */}
        <Table.Row id="bruno">
          <Table.Cell textValue="Bruno Weiss">
            <Stack space="0.5">
              <Text weight="medium">Bruno Weiss</Text>
              <Text size="xs" color="secondary">
                Wheelchair space
              </Text>
            </Stack>
          </Table.Cell>
          <Table.Cell>4</Table.Cell>
          <Table.Cell>Front row</Table.Cell>
        </Table.Row>
        {/* A number is read too, so a numeric row header stays findable. */}
        <Table.Row id="group">
          <Table.Cell>{4711}</Table.Cell>
          <Table.Cell>20-28</Table.Cell>
          <Table.Cell>Group booking</Table.Cell>
        </Table.Row>
        <Table.Row id="zoe">
          <Table.Cell>Zoe Novak</Table.Cell>
          <Table.Cell>7</Table.Cell>
          <Table.Cell>Late arrival</Table.Cell>
        </Table.Row>
      </Table.Body>
    </Table>
  ),
});

RowTypeahead.test(
  'Type to select finds a row by its derived name',
  async ({ canvas, userEvent, step }) => {
    const rowOf = (name: string) =>
      canvas.getByRole('row', { name: new RegExp(name) });

    await step('Focus the first row', async () => {
      await userEvent.click(rowOf('Alma Fischer'));
      await expect(rowOf('Alma Fischer')).toHaveFocus();
    });

    await step('Typing moves focus to the matching row', async () => {
      await userEvent.keyboard('Z');
      await expect(rowOf('Zoe Novak')).toHaveFocus();
    });
  }
);

export const DynamicData = meta.story({
  tags: ['component-test'],
  args: {
    selectionMode: 'single',
  },
  render: function Render(args) {
    const columns = [
      { name: 'Name', id: 'name', rowHeader: true },
      { name: 'Firstname', id: 'firstname', rowHeader: false },
      { name: 'House', id: 'house', rowHeader: false },
      { name: 'Year of birth', id: 'year', rowHeader: false },
    ] as const;

    const rows = [
      {
        id: '1',
        name: 'Potter',
        firstname: 'Harry',
        house: 'Gryffindor',
        year: '1980',
      },
      {
        id: '2',
        name: 'Malfoy',
        firstname: 'Draco',
        house: 'Slytherin',
        year: '1980',
      },
      {
        id: '3',
        name: 'Diggory',
        firstname: 'Cedric',
        house: 'Hufflepuff',
        year: '1977',
      },
      {
        id: '4',
        name: 'Lovegood',
        firstname: 'Luna',
        house: 'Ravenclaw',
        year: '1981',
      },
    ] as const;

    const [selectedKeys, setSelectedKeys] = useState<Selection>(
      () => new Set(['2'])
    );

    return (
      <Stack space={3}>
        <Table
          aria-label="Example dynamic collection table"
          selectionMode="multiple"
          {...args}
          selectedKeys={selectedKeys}
          onSelectionChange={setSelectedKeys}
        >
          <Table.Header columns={columns}>
            {column => (
              <Table.Column rowHeader={column.rowHeader} id={column.id}>
                {column.name}
              </Table.Column>
            )}
          </Table.Header>
          <Table.Body items={rows}>
            {item => (
              <Table.Row columns={columns}>
                {column => <Table.Cell>{item[column.id]}</Table.Cell>}
              </Table.Row>
            )}
          </Table.Body>
        </Table>
        <div>Selected rows: {selectedKeys}</div>
      </Stack>
    );
  },
});

DynamicData.test(
  'Renders dynamic data and updates the selection',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas, userEvent, step }) => {
    await step('Verify dynamic data renders correctly', async () => {
      expect(canvas.getByText('Potter')).toBeInTheDocument();
      expect(canvas.getByText('Harry')).toBeInTheDocument();
      expect(canvas.getByText('Gryffindor')).toBeInTheDocument();
    });

    await step(
      'Verify initial selection (Malfoy row is selected)',
      async () => {
        expect(canvas.getByText('Selected rows: 2')).toBeInTheDocument();
      }
    );

    await step('Select another row', async () => {
      const potterRow = canvas.getByText('Potter').closest('tr');
      const checkbox = within(potterRow!).getByRole('checkbox');

      await userEvent.click(checkbox);
    });

    await step('Verify multiple selection', async () => {
      await waitFor(() => {
        const selectedText = canvas.getByText(/Selected rows:/);
        expect(selectedText).toBeInTheDocument();
      });
    });
  }
);

export const WidthsAndOverflow = meta.story({
  tags: ['component-test'],
  render: function Render(args) {
    const [overflow, setOverflow] = useState<'truncate' | 'wrap'>('wrap');

    return (
      <Stack space={3}>
        <div
          data-testid="table-container"
          className="max-w-2xl resize-x overflow-x-auto border border-stone-800"
        >
          <Table
            key={overflow}
            {...args}
            aria-label="Table with custom column widths"
            overflow={overflow}
          >
            <Table.Header>
              <Table.Column width={40} rowHeader>
                ID
              </Table.Column>
              <Table.Column minWidth={100}>Name</Table.Column>
              <Table.Column width={100}>Status</Table.Column>
              <Table.Column minWidth={100}>Location</Table.Column>
              <Table.Column minWidth={80} alignX="right">
                Balance
              </Table.Column>
            </Table.Header>
            <Table.Body>
              {users.slice(0, 5).map((user, index) => (
                <Table.Row key={user.email}>
                  <Table.Cell>{index + 1}</Table.Cell>
                  <Table.Cell>{user.name}</Table.Cell>
                  <Table.Cell>
                    <Badge
                      variant={user.status === 'active' ? 'success' : 'warning'}
                    >
                      {user.status}
                    </Badge>
                  </Table.Cell>
                  <Table.Cell>{user.location}</Table.Cell>
                  <Table.Cell alignX="right">
                    <NumericFormat
                      value={user.balance}
                      style="currency"
                      currency="EUR"
                    />
                  </Table.Cell>
                </Table.Row>
              ))}
              <Table.Row>
                <Table.Cell colSpan={4}>Total</Table.Cell>
                <Table.Cell alignX="right">
                  <NumericFormat
                    value={users
                      .slice(0, 5)
                      .reduce((sum, user) => sum + user.balance, 0)}
                    style="currency"
                    currency="EUR"
                  />
                </Table.Cell>
              </Table.Row>
            </Table.Body>
          </Table>
        </div>
        <p className="text-secondary block text-xs">
          Column widths: ID 40px, Name min 100px, Status 100px, Location min
          100px, Balance min 80px.
        </p>
        <Switch
          label="Truncate cell content"
          selected={overflow === 'truncate'}
          onChange={selected => setOverflow(selected ? 'truncate' : 'wrap')}
        />
      </Stack>
    );
  },
});

WidthsAndOverflow.test(
  'Applies custom widths and toggles truncation',
  async ({ canvas, userEvent, step }) => {
    await step('Verify table with custom widths renders', async () => {
      expect(canvas.getByText('ID')).toBeInTheDocument();
      expect(canvas.getByText('Ursula Weber')).toBeInTheDocument();
    });

    await step('Verify Total row with colspan is displayed', async () => {
      expect(canvas.getByText('Total')).toBeInTheDocument();
    });

    await step('Reduce table container width', async () => {
      const container = canvas.getByTestId('table-container');
      // Simulate resize by setting width style
      container.style.width = '300px';
    });

    await step('Toggle truncate switch', async () => {
      const switchElement = canvas.getByLabelText('Truncate cell content');
      await userEvent.click(switchElement);
    });

    await step('Verify truncated text', async () => {
      const ursulaText = canvas.getByText('Ursula Weber');
      // The text should be inside the TableCellContent div
      const ursulaContentDiv = ursulaText.closest('div');
      const styles = window.getComputedStyle(ursulaContentDiv!);

      // Check CSS properties (no way to check otherwise...)
      expect(styles.textOverflow).toBe('ellipsis');
      expect(styles.overflow).toBe('hidden');
    });
  }
);

/**
 * Numbers, prices and dates stay on one line in narrow columns. Text still wraps.
 */
export const NarrowNumericColumns = meta.story({
  tags: ['component-test'],
  render: args => (
    <I18nProvider locale="de-DE">
      <Table {...args} aria-label="Venues with narrow columns">
        <Table.Header>
          <Table.Column rowHeader width={110}>
            Venue
          </Table.Column>
          <Table.Column width={64} alignX="right">
            Capacity
          </Table.Column>
          <Table.Column width={60} alignX="right">
            Price
          </Table.Column>
          <Table.Column width={88}>Available</Table.Column>
        </Table.Header>
        <Table.Body>
          <Table.Row>
            <Table.Cell textValue="Konzerthaus Freiburg im Breisgau">
              {/* Inline, so the test can count its lines. */}
              <span>Konzerthaus Freiburg im Breisgau</span>
            </Table.Cell>
            <Table.Cell>
              <NumericFormat value={1250000} />
            </Table.Cell>
            <Table.Cell>
              <NumericFormat value={1200} style="currency" currency="EUR" /> to{' '}
              <NumericFormat value={3400} style="currency" currency="EUR" />
            </Table.Cell>
            <Table.Cell>
              <DateFormat value={new Date(2026, 11, 11)} dateStyle="medium" />
            </Table.Cell>
          </Table.Row>
          <Table.Row>
            <Table.Cell textValue="Donaudampfschifffahrtsgesellschaftshalle">
              <span>Donaudampfschifffahrtsgesellschaftshalle</span>
            </Table.Cell>
            <Table.Cell>
              <NumericFormat value={980} />
            </Table.Cell>
            <Table.Cell>
              <NumericFormat value={45.5} style="currency" currency="EUR" />
            </Table.Cell>
            <Table.Cell>
              <DateFormat value={new Date(2027, 0, 3)} dateStyle="medium" />
            </Table.Cell>
          </Table.Row>
        </Table.Body>
      </Table>
    </I18nProvider>
  ),
});

NarrowNumericColumns.test(
  'Keeps numbers on one line while text still wraps',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas, step }) => {
    // An inline element that wraps returns one client rect per line.
    const lines = (text: string | RegExp) =>
      canvas.getByText(text).getClientRects().length;

    await step('Numbers, prices and dates stay on one line', async () => {
      for (const value of [
        '1.250.000',
        '1.200,00 €',
        '3.400,00 €',
        '45,50 €',
        '11.12.2026',
        '03.01.2027',
      ]) {
        await expect(lines(value), value).toBe(1);
      }
    });

    await step('Text still wraps at spaces', async () => {
      await expect(lines('Konzerthaus Freiburg im Breisgau')).toBeGreaterThan(
        1
      );
    });

    await step('A long single word still breaks', async () => {
      await expect(
        lines('Donaudampfschifffahrtsgesellschaftshalle')
      ).toBeGreaterThan(1);
    });
  }
);

export const Empty = meta.story({
  tags: ['component-test'],
  render: args => (
    <Table aria-label="Example table for nested columns" {...args}>
      <Table.Header>
        <Table.Column rowHeader>First Name</Table.Column>
        <Table.Column>Last Name</Table.Column>
        <Table.Column>Age</Table.Column>
        <Table.Column>Birthday</Table.Column>
      </Table.Header>
      <Table.Body
        emptyState={() => (
          <EmptyState
            title="No results found."
            description="Try adjusting your search or filters."
          />
        )}
      >
        {[]}
      </Table.Body>
    </Table>
  ),
});

Empty.test(
  'Shows the empty state with headers and no data rows',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas, step }) => {
    await step('Verify empty state message is displayed', async () => {
      expect(canvas.getByText('No results found.')).toBeInTheDocument();
      expect(
        canvas.getByText('Try adjusting your search or filters.')
      ).toBeInTheDocument();
    });

    await step('Verify table headers are still present', async () => {
      expect(canvas.getByText('First Name')).toBeInTheDocument();
      expect(canvas.getByText('Last Name')).toBeInTheDocument();
      expect(canvas.getByText('Age')).toBeInTheDocument();
      expect(canvas.getByText('Birthday')).toBeInTheDocument();
    });

    await step('Verify no data rows are present', async () => {
      const rows = canvas.getAllByRole('row');
      expect(rows).toHaveLength(2);
    });
  }
);

Empty.test(
  'Keeps the empty state while loading without skeletonRowCount',
  {
    parameters: { chromatic: { disableSnapshot: true } },
    args: { loading: true },
  },
  async ({ canvas }) => {
    await expect(canvas.getByText('No results found.')).toBeInTheDocument();
    await expect(canvas.getAllByRole('row')).toHaveLength(2);
  }
);

Empty.test(
  'Disables select-all while there are no rows',
  {
    parameters: { chromatic: { disableSnapshot: true } },
    args: { selectionMode: 'multiple' },
  },
  async ({ canvas }) => {
    await expect(canvas.getByRole('checkbox')).toBeDisabled();
  }
);

export const Loading = meta.story({
  tags: ['component-test'],
  // `loading` changes no pixels, the tests below guard it instead.
  parameters: { chromatic: { disableSnapshot: true } },
  args: {
    loading: true,
  },
  render: args => (
    <Table aria-label="Orders" {...args}>
      <Table.Header>
        <Table.Column rowHeader>Name</Table.Column>
        <Table.Column>Email</Table.Column>
        <Table.Column>Status</Table.Column>
      </Table.Header>
      <Table.Body>
        {users.slice(0, 3).map(user => (
          <Table.Row key={user.email}>
            <Table.Cell>{user.name}</Table.Cell>
            <Table.Cell>{user.email}</Table.Cell>
            <Table.Cell>
              <Badge>{user.status}</Badge>
            </Table.Cell>
          </Table.Row>
        ))}
      </Table.Body>
    </Table>
  ),
});

Loading.test(
  'Marks the grid busy and announces loading on the first render',
  async ({ canvas }) => {
    expect(canvas.getByRole('grid')).toHaveAttribute('aria-busy', 'true');

    // The announcer lives outside the canvas, at the start of `<body>`.
    await waitFor(() => {
      const polite = screen
        .getAllByRole('log', { hidden: true })
        .find(log => log.getAttribute('aria-live') === 'polite');

      expect(polite).toHaveTextContent('Loading...');
    });
  }
);

Loading.test(
  'Leaves a single status region when an ActionBar is open',
  {
    args: {
      selectionMode: 'multiple',
      actionBar: () => (
        <ActionBar>
          <Button>Delete</Button>
        </ActionBar>
      ),
    },
  },
  async ({ canvas, userEvent }) => {
    const [firstRow] = canvas.getAllByRole('row').slice(1);
    await userEvent.click(within(firstRow).getByRole('checkbox'));

    await waitFor(() => {
      expect(screen.getByRole('toolbar')).toBeInTheDocument();
    });
    expect(screen.getAllByRole('status')).toHaveLength(1);
  }
);

// Rendered skeletons: decorative, so hidden, and sized through `--width`.
// Firefox reports `rounded-full` as `calc(infinity * 1px)`.
const isPill = (el: HTMLElement) => {
  const radius = getComputedStyle(el).borderTopLeftRadius;
  return (
    /infinity/i.test(radius) ||
    parseFloat(radius) >= el.getBoundingClientRect().height / 2
  );
};

/**
 * The first load: `skeletonRowCount` fills an empty, loading body with skeleton
 * rows that follow the columns, until the data arrives.
 */
const SkeletonRowsTable = (args: TableProps) => {
  const [rows, setRows] = useState<typeof users>([]);
  const loading = rows.length === 0;

  return (
    <Stack space={4}>
      <Table aria-label="Orders" loading={loading} {...args}>
        <Table.Header>
          <Table.Column rowHeader>Name</Table.Column>
          <Table.Column>Email</Table.Column>
          <Table.Column alignX="right">Status</Table.Column>
        </Table.Header>
        <Table.Body
          lang="en"
          items={rows}
          skeletonRowCount={3}
          emptyState={() => <Text>No orders.</Text>}
        >
          {user => (
            <Table.Row id={user.email}>
              <Table.Cell>{user.name}</Table.Cell>
              <Table.Cell>{user.email}</Table.Cell>
              <Table.Cell alignX="right">{user.status}</Table.Cell>
            </Table.Row>
          )}
        </Table.Body>
      </Table>
      <Button onPress={() => setRows(users.slice(0, 2))}>Finish load</Button>
    </Stack>
  );
};

export const SkeletonRows = meta.story({
  tags: ['component-test'],
  args: { selectionMode: 'multiple' },
  render: args => <SkeletonRowsTable {...args} />,
});

SkeletonRows.test(
  'Renders the skeleton rows with one skeleton per column',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas, canvasElement }) => {
    // Header plus three skeleton rows.
    await expect(canvas.getAllByRole('row')).toHaveLength(4);
    await expect(skeletonsIn(canvasElement)).toHaveLength(9);
    await expect(canvas.queryByText('No orders.')).not.toBeInTheDocument();
  }
);

SkeletonRows.test(
  'Keeps the skeleton rows out of selection',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas, userEvent }) => {
    const [selectAll, ...rowCheckboxes] = canvas.getAllByRole('checkbox');

    await expect(selectAll).toBeDisabled();
    // Focus stays on the cell, so it says so as well.
    await expect(canvas.getAllByRole('columnheader')[0]).toHaveAttribute(
      'aria-disabled',
      'true'
    );
    for (const checkbox of rowCheckboxes) {
      await expect(checkbox).toBeDisabled();
    }

    await userEvent.click(selectAll);

    await expect(selectAll).not.toBeChecked();
  }
);

SkeletonRows.test(
  'Ignores select-all by keyboard',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas, userEvent }) => {
    // Disabled rows take no focus, so the grid itself receives it.
    await userEvent.tab();
    await expect(canvas.getByRole('grid')).toHaveFocus();
    // React Aria reads Cmd on macOS and Ctrl elsewhere.
    const mod = /Mac/.test(navigator.platform) ? 'Meta' : 'Control';
    await userEvent.keyboard(`{${mod}>}a{/${mod}}`);

    await expect(canvas.getAllByRole('checkbox')[0]).not.toBeChecked();
    for (const row of canvas.getAllByRole('row').slice(1)) {
      await expect(row).not.toHaveAttribute('aria-selected', 'true');
    }
  }
);

SkeletonRows.test(
  'Keeps keyboard focus out of the skeleton rows',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas, userEvent }) => {
    const skeletonRows = canvas.getAllByRole('row').slice(1);

    await userEvent.tab();
    await expect(canvas.getByRole('grid')).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}{ArrowDown}');

    for (const row of skeletonRows) {
      await expect(row.contains(document.activeElement)).toBe(false);
    }
  }
);

SkeletonRows.test(
  'Aligns a skeleton like its column',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvasElement }) => {
    // The last skeleton sits in the right-aligned "Status" column.
    const skeleton = skeletonsIn(canvasElement).at(-1)!;
    const cell = skeleton.closest<HTMLElement>('[data-cell-content]')!;

    await expect(cell).toHaveClass('text-right');
  }
);

SkeletonRows.test(
  'Replaces the skeletons with the data, nothing selected',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas, canvasElement, userEvent, step }) => {
    await step('Finish the load', async () => {
      await userEvent.click(
        canvas.getByRole('button', { name: 'Finish load' })
      );

      await expect(skeletonsIn(canvasElement)).toHaveLength(0);
      const [selectAll, ...rowCheckboxes] = canvas.getAllByRole('checkbox');
      await expect(rowCheckboxes).toHaveLength(2);
      await expect(selectAll).toBeEnabled();
      await expect(canvas.getAllByRole('columnheader')[0]).not.toHaveAttribute(
        'aria-disabled'
      );
      await expect(selectAll).not.toBeChecked();
    });

    await step('Select all the real rows', async () => {
      await userEvent.click(canvas.getAllByRole('checkbox')[0]);

      for (const checkbox of canvas.getAllByRole('checkbox')) {
        await expect(checkbox).toBeChecked();
      }
    });
  }
);

SkeletonRows.test(
  'Keeps the body props while the skeleton rows show',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas }) => {
    const [, body] = canvas.getAllByRole('rowgroup');

    await expect(body).toHaveAttribute('lang', 'en');
  }
);

SkeletonRows.test(
  'Keeps the skeleton rows out of onRowAction when disabled rows stay actionable',
  {
    parameters: { chromatic: { disableSnapshot: true } },
    args: { disabledBehavior: 'selection', onRowAction: fn() },
  },
  async ({ args, canvas, step, userEvent }) => {
    await step('A skeleton row does not reach the handler', async () => {
      const [, skeletonRow] = canvas.getAllByRole('row');
      await userEvent.click(
        within(skeletonRow).getAllByRole('gridcell').at(-1)!
      );

      await expect(args.onRowAction).not.toHaveBeenCalled();
    });

    await step('A real row does, once the data has arrived', async () => {
      await userEvent.click(
        canvas.getByRole('button', { name: 'Finish load' })
      );
      await userEvent.click(canvas.getByText(users[0].email));

      await expect(args.onRowAction).toHaveBeenCalledWith(users[0].email);
    });
  }
);

const composedColumns = ['Name', 'Email', 'Status'];

// A wrapper of the kind apps write: the table can't see through it.
const StatusColumn = () => <Table.Column>Status</Table.Column>;

const ComposedSkeletonTable = ({
  header,
  ...args
}: TableProps & { header: 'fragment' | 'wrapper' }) => {
  const loading = true;

  return (
    <Table aria-label="Orders" loading={loading} {...args}>
      <Table.Header>
        {header === 'fragment' ? (
          <>
            {composedColumns.map((name, i) => (
              <Table.Column key={name} rowHeader={i === 0}>
                {name}
              </Table.Column>
            ))}
          </>
        ) : (
          [
            <Table.Column key="name" rowHeader>
              Name
            </Table.Column>,
            <Table.Column key="email">Email</Table.Column>,
            <StatusColumn key="status" />,
          ]
        )}
      </Table.Header>
      <Table.Body
        skeletonRowCount={3}
        emptyState={() => <Text>No orders.</Text>}
      >
        {/* Children as apps often write them: `false` while loading. */}
        {!loading &&
          users.map(user => (
            <Table.Row key={user.email}>
              <Table.Cell>{user.name}</Table.Cell>
              <Table.Cell>{user.email}</Table.Cell>
              <Table.Cell>{user.status}</Table.Cell>
            </Table.Row>
          ))}
      </Table.Body>
    </Table>
  );
};

// A wrapper of the kind apps write around the body.
const WrappedBody = <T extends object>(props: TableBodyProps<T>) => (
  <Table.Body {...props} />
);

/**
 * The button swaps the rows for skeleton rows and back, so you can compare
 * both: the skeleton rows take the real rows' average height. Cells of two and
 * three lines make the real rows differ.
 */
const SkeletonRowsToggleTable = ({
  Body = Table.Body,
  initialLoading = false,
  items = users,
  ...args
}: TableProps & {
  Body?: typeof Table.Body;
  initialLoading?: boolean;
  items?: typeof users;
}) => {
  const [loading, setLoading] = useState(initialLoading);

  return (
    <Stack space={4} alignX="left">
      <Button onPress={() => setLoading(!loading)}>
        {loading ? 'Show data' : 'Show skeleton'}
      </Button>
      <Table aria-label="Users" loading={loading} {...args}>
        <Table.Header>
          <Table.Column rowHeader>User</Table.Column>
          <Table.Column>Contact</Table.Column>
          <Table.Column>Status</Table.Column>
          <Table.Column alignX="right">Balance</Table.Column>
          <Table.Column alignX="right">
            <VisuallyHidden>Actions</VisuallyHidden>
          </Table.Column>
        </Table.Header>
        <Body items={loading ? [] : items} skeletonRowCount={items.length}>
          {user => (
            <Table.Row id={user.email}>
              <Table.Cell textValue={user.name}>
                <Stack>
                  <Text weight="medium">{user.name}</Text>
                  <Text color="secondary">{user.handle}</Text>
                </Stack>
              </Table.Cell>
              <Table.Cell>
                <Stack>
                  <Text>{user.email}</Text>
                  {user.location !== '' && (
                    <Text color="secondary">{user.location}</Text>
                  )}
                  {/* Only some rows have a third line. */}
                  {user.balance > 1000 && (
                    <Text color="secondary">Key account</Text>
                  )}
                </Stack>
              </Table.Cell>
              <Table.Cell>
                <Badge>{user.status}</Badge>
              </Table.Cell>
              <Table.Cell alignX="right">
                <NumericFormat
                  style="currency"
                  currency="EUR"
                  value={user.balance}
                />
              </Table.Cell>
              <Table.Cell alignX="right">
                <ActionMenu
                  aria-label={`Actions for ${user.name}`}
                  variant="ghost"
                  size="small"
                >
                  <ActionMenu.Item id="edit">Edit</ActionMenu.Item>
                  <ActionMenu.Item id="delete">Delete</ActionMenu.Item>
                </ActionMenu>
              </Table.Cell>
            </Table.Row>
          )}
        </Body>
      </Table>
    </Stack>
  );
};

/**
 * Starts loading, so it shows both loads in turn: the first with one line per
 * cell, as nothing was measured yet, and every later one with the lines and
 * height of the real rows.
 */
export const SkeletonRowsToggleMultiLine = meta.story({
  tags: ['component-test'],
  parameters: { chromatic: { disableSnapshot: true } },
  args: { selectionMode: 'multiple' },
  render: args => <SkeletonRowsToggleTable {...args} initialLoading />,
});

SkeletonRowsToggleMultiLine.test(
  'Gives each skeleton cell one line on the first load',
  async ({ canvas }) => {
    const row = within(canvas.getAllByRole('row')[1]);
    const user = row.getByRole('rowheader');
    const [, contact] = row.getAllByRole('gridcell');

    await expect(skeletonsIn(user)).toHaveLength(1);
    await expect(skeletonsIn(contact)).toHaveLength(1);
  }
);

SkeletonRowsToggleMultiLine.test(
  'Gives each skeleton cell as many lines as its column had',
  async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Show data' }));
    await userEvent.click(
      canvas.getByRole('button', { name: 'Show skeleton' })
    );

    const row = within(canvas.getAllByRole('row')[1]);
    const user = row.getByRole('rowheader');
    const [, contact, status] = row.getAllByRole('gridcell');
    await expect(skeletonsIn(user)).toHaveLength(2);
    await expect(skeletonsIn(contact)).toHaveLength(2);
    await expect(skeletonsIn(status)).toHaveLength(1);
  }
);

SkeletonRowsToggleMultiLine.test(
  'Keeps the size and shape of one-line content',
  async ({ canvas, userEvent }) => {
    // The first gridcell holds the checkbox.
    const cellsOf = (row: HTMLElement) => within(row).getAllByRole('gridcell');
    const contentOf = (cell: HTMLElement) =>
      cell.querySelector<HTMLElement>('[data-cell-content]')!;
    await userEvent.click(canvas.getByRole('button', { name: 'Show data' }));
    const rows = canvas.getAllByRole('row').slice(1);
    const badgeWidths = rows.map(
      row =>
        contentOf(cellsOf(row)[2]).firstElementChild!.getBoundingClientRect()
          .width
    );
    const menuWidth = contentOf(
      cellsOf(rows[0])[4]
    ).firstElementChild!.getBoundingClientRect().width;

    await userEvent.click(
      canvas.getByRole('button', { name: 'Show skeleton' })
    );

    const [, , status, balance, actions] = cellsOf(
      canvas.getAllByRole('row')[1]
    );
    const [pill] = skeletonsIn(status);
    const pillWidth = pill.getBoundingClientRect().width;
    await expect(pillWidth).toBeGreaterThanOrEqual(
      Math.floor(Math.min(...badgeWidths))
    );
    await expect(pillWidth).toBeLessThanOrEqual(
      Math.ceil(Math.max(...badgeWidths))
    );
    await expect(isPill(pill)).toBe(true);
    const [button] = skeletonsIn(actions);
    await expect(button.getBoundingClientRect().width).toBeCloseTo(
      menuWidth,
      0
    );
    // The amount is short and stays right-aligned, as the text was.
    const [amount] = skeletonsIn(balance);
    const content = contentOf(balance);
    await expect(amount.getBoundingClientRect().right).toBeCloseTo(
      content.getBoundingClientRect().right -
        parseFloat(getComputedStyle(content).paddingRight),
      0
    );
    await expect(amount.getBoundingClientRect().width).toBeLessThan(
      content.getBoundingClientRect().width / 2
    );
  }
);

SkeletonRowsToggleMultiLine.test(
  'Keeps the table as tall as the data while the skeleton shows',
  async ({ canvas, userEvent }) => {
    const bodyHeight = () =>
      canvas.getAllByRole('rowgroup')[1].getBoundingClientRect().height;
    await userEvent.click(canvas.getByRole('button', { name: 'Show data' }));
    const loaded = bodyHeight();

    await userEvent.click(
      canvas.getByRole('button', { name: 'Show skeleton' })
    );

    await expect(bodyHeight()).toBeCloseTo(loaded, 0);
  }
);

SkeletonRowsToggleMultiLine.test(
  'Keeps the table as tall as the data when half the rows have a line more',
  {
    // Contact has three lines in two rows and two in the others.
    render: args => (
      <SkeletonRowsToggleTable
        {...args}
        items={users.slice(0, 4)}
        initialLoading
      />
    ),
  },
  async ({ canvas, userEvent }) => {
    const bodyHeight = () =>
      canvas.getAllByRole('rowgroup')[1].getBoundingClientRect().height;
    await userEvent.click(canvas.getByRole('button', { name: 'Show data' }));
    const loaded = bodyHeight();

    await userEvent.click(
      canvas.getByRole('button', { name: 'Show skeleton' })
    );

    await expect(bodyHeight()).toBeCloseTo(loaded, 0);
  }
);

SkeletonRowsToggleMultiLine.test(
  'Gives a column as many lines as fit the average row when one row is short',
  {
    // Contact has one line in the first row and three in the others. The user
    // column keeps that row two lines tall, so the average row has room for
    // two and three quarter lines: two bars.
    render: args => (
      <SkeletonRowsToggleTable
        {...args}
        items={[{ ...users[1], location: '' }, users[0], users[3], users[6]]}
        initialLoading
      />
    ),
  },
  async ({ canvas, userEvent }) => {
    const bodyHeight = () =>
      canvas.getAllByRole('rowgroup')[1].getBoundingClientRect().height;
    await userEvent.click(canvas.getByRole('button', { name: 'Show data' }));
    const loaded = bodyHeight();

    await userEvent.click(
      canvas.getByRole('button', { name: 'Show skeleton' })
    );

    const [, contact] = within(canvas.getAllByRole('row')[1]).getAllByRole(
      'gridcell'
    );
    await expect(skeletonsIn(contact)).toHaveLength(2);
    await expect(bodyHeight()).toBeCloseTo(loaded, 0);
  }
);

SkeletonRowsToggleMultiLine.test(
  'Sets the skeleton row height only while the skeleton shows',
  async ({ canvas, userEvent }) => {
    const rowHeight = () =>
      canvas.getByRole('grid').style.getPropertyValue('--skeleton-row-height');
    await userEvent.click(canvas.getByRole('button', { name: 'Show data' }));
    await userEvent.click(
      canvas.getByRole('button', { name: 'Show skeleton' })
    );
    await expect(rowHeight()).not.toBe('');

    await userEvent.click(canvas.getByRole('button', { name: 'Show data' }));

    await expect(rowHeight()).toBe('');
  }
);

SkeletonRowsToggleMultiLine.test(
  'Measures again after a resize rewraps the rows',
  async ({ canvas, canvasElement, userEvent }) => {
    const bodyHeight = () =>
      canvas.getAllByRole('rowgroup')[1].getBoundingClientRect().height;
    await userEvent.click(canvas.getByRole('button', { name: 'Show data' }));
    const wide = bodyHeight();

    try {
      // Narrower columns wrap the text onto more lines.
      canvasElement.style.width = '480px';
      await waitFor(() => expect(bodyHeight()).toBeGreaterThan(wide));
      const narrow = bodyHeight();

      await userEvent.click(
        canvas.getByRole('button', { name: 'Show skeleton' })
      );

      await expect(bodyHeight()).toBeCloseTo(narrow, 0);
    } finally {
      canvasElement.style.width = '';
    }
  }
);

/** A body inside a wrapper component, which the table can't see through. */
export const SkeletonRowsWrappedBody = meta.story({
  tags: ['component-test'],
  parameters: { chromatic: { disableSnapshot: true } },
  args: { selectionMode: 'multiple' },
  render: args => <SkeletonRowsToggleTable {...args} Body={WrappedBody} />,
});

SkeletonRowsWrappedBody.test(
  'Sizes the skeleton rows like the real rows behind a wrapper',
  async ({ canvas, userEvent }) => {
    const bodyHeight = () =>
      canvas.getAllByRole('rowgroup')[1].getBoundingClientRect().height;
    const loaded = bodyHeight();

    await userEvent.click(
      canvas.getByRole('button', { name: 'Show skeleton' })
    );

    await expect(bodyHeight()).toBeCloseTo(loaded, 0);
  }
);

SkeletonRowsWrappedBody.test(
  'Keeps the skeleton rows out of selection behind a wrapper',
  async ({ canvas, userEvent, step }) => {
    await step('Show the skeleton', async () => {
      await userEvent.click(
        canvas.getByRole('button', { name: 'Show skeleton' })
      );

      await expect(canvas.getAllByRole('checkbox')[0]).toBeDisabled();
    });

    await step('Select all once the data is back', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Show data' }));
      await userEvent.click(canvas.getAllByRole('checkbox')[0]);

      await expect(canvas.getAllByRole('checkbox')[0]).toBeChecked();
    });
  }
);

/** Columns inside a Fragment, and body children that are `false` while loading. */
export const SkeletonRowsInFragment = meta.story({
  tags: ['component-test'],
  parameters: { chromatic: { disableSnapshot: true } },
  args: { selectionMode: 'multiple' },
  render: args => <ComposedSkeletonTable {...args} header="fragment" />,
});

SkeletonRowsInFragment.test(
  'Shows skeleton rows when the children are false',
  async ({ canvas, canvasElement }) => {
    await expect(canvas.queryByText('No orders.')).not.toBeInTheDocument();
    await expect(canvas.getAllByRole('row')).toHaveLength(4);
    await expect(skeletonsIn(canvasElement)).toHaveLength(9);
  }
);

/** A column behind a wrapper component, which the table can't see through. */
export const SkeletonRowsWrappedColumn = meta.story({
  tags: ['component-test'],
  parameters: { chromatic: { disableSnapshot: true } },
  args: { selectionMode: 'multiple' },
  render: args => <ComposedSkeletonTable {...args} header="wrapper" />,
});

SkeletonRowsWrappedColumn.test(
  'Fills every column behind a wrapper component',
  async ({ canvas, canvasElement }) => {
    await expect(canvas.getAllByRole('row')).toHaveLength(4);
    await expect(skeletonsIn(canvasElement)).toHaveLength(9);
  }
);

const venues = [
  { id: 1, name: 'Concert hall' },
  { id: 2, name: 'Jazz club' },
];

const NumericIdSkeletonTable = ({
  skeletonRowCount = 3,
  ...args
}: TableProps & { skeletonRowCount?: number }) => {
  const [rows, setRows] = useState<typeof venues>([]);

  return (
    <Stack space={4}>
      <Table aria-label="Venues" loading={rows.length === 0} {...args}>
        <Table.Header>
          <Table.Column rowHeader>Name</Table.Column>
        </Table.Header>
        <Table.Body
          items={rows}
          skeletonRowCount={skeletonRowCount}
          emptyState={() => <Text>No venues.</Text>}
        >
          {venue => (
            <Table.Row id={venue.id}>
              <Table.Cell>{venue.name}</Table.Cell>
            </Table.Row>
          )}
        </Table.Body>
      </Table>
      <Button onPress={() => setRows(venues)}>Finish load</Button>
    </Stack>
  );
};

/** Rows with numeric ids, which must not collide with the skeleton rows' ids. */
export const SkeletonRowsNumericIds = meta.story({
  tags: ['component-test'],
  parameters: { chromatic: { disableSnapshot: true } },
  render: args => <NumericIdSkeletonTable {...args} />,
});

SkeletonRowsNumericIds.test(
  'Swaps the skeleton rows for rows with numeric ids',
  async ({ canvas, canvasElement, userEvent }) => {
    await expect(skeletonsIn(canvasElement)).toHaveLength(3);

    await userEvent.click(canvas.getByRole('button', { name: 'Finish load' }));

    await expect(canvas.getByText('Concert hall')).toBeInTheDocument();
    await expect(canvas.getAllByRole('row')).toHaveLength(3);
  }
);

SkeletonRowsNumericIds.test(
  'Shows the empty state for a negative count',
  {
    render: args => <NumericIdSkeletonTable {...args} skeletonRowCount={-3} />,
  },
  async ({ canvas }) => {
    await expect(canvas.getByText('No venues.')).toBeInTheDocument();
  }
);

SkeletonRowsNumericIds.test(
  'Rounds a fractional count down',
  {
    render: args => <NumericIdSkeletonTable {...args} skeletonRowCount={2.7} />,
  },
  async ({ canvas }) => {
    // Header plus two skeleton rows.
    await expect(canvas.getAllByRole('row')).toHaveLength(3);
  }
);

function* venueItems() {
  yield { id: 'hall', name: 'Concert hall' };
  yield { id: 'club', name: 'Jazz club' };
  yield { id: 'arena', name: 'Arena' };
}

/** Items from a generator, which can be read only once. */
export const SkeletonRowsGeneratorItems = meta.story({
  tags: ['component-test'],
  parameters: { chromatic: { disableSnapshot: true } },
  args: { loading: true },
  render: args => (
    <Table aria-label="Venues" {...args}>
      <Table.Header>
        <Table.Column rowHeader>Name</Table.Column>
      </Table.Header>
      <Table.Body items={venueItems()} skeletonRowCount={3}>
        {venue => (
          <Table.Row id={venue.id}>
            <Table.Cell>{venue.name}</Table.Cell>
          </Table.Row>
        )}
      </Table.Body>
    </Table>
  ),
});

SkeletonRowsGeneratorItems.test(
  'Keeps every row of a one-shot iterable while loading',
  async ({ canvas }) => {
    await expect(canvas.getByText('Concert hall')).toBeInTheDocument();
    await expect(canvas.getAllByRole('row')).toHaveLength(4);
  }
);

export const Sorting = meta.story({
  tags: ['component-test'],
  render: function Render(args) {
    const columns = [
      { name: 'Name', id: 'name', alignX: 'left', rowHeader: true },
      { name: 'Height', id: 'height', alignX: 'right', rowHeader: false },
      { name: 'Mass', id: 'mass', alignX: 'right', rowHeader: false },
      {
        name: 'Birth Year',
        id: 'birth_year',
        alignX: 'left',
        rowHeader: false,
      },
    ] as const;

    const data = [
      {
        id: '1',
        name: 'Luke Skywalker',
        height: '172',
        mass: '77',
        birth_year: '19BBY',
      },
      {
        id: '2',
        name: 'C-3PO',
        height: '167',
        mass: '75',
        birth_year: '112BBY',
      },
      {
        id: '3',
        name: 'R2-D2',
        height: '96',
        mass: '32',
        birth_year: '33BBY',
      },
      {
        id: '4',
        name: 'Darth Vader',
        height: '202',
        mass: '136',
        birth_year: '41.9BBY',
      },
      {
        id: '5',
        name: 'Leia Organa',
        height: '150',
        mass: '49',
        birth_year: '19BBY',
      },
      {
        id: '6',
        name: 'Owen Lars',
        height: '178',
        mass: '120',
        birth_year: '52BBY',
      },
      {
        id: '7',
        name: 'Beru Whitesun lars',
        height: '165',
        mass: '75',
        birth_year: '47BBY',
      },
      {
        id: '8',
        name: 'R5-D4',
        height: '97',
        mass: '32',
        birth_year: 'unknown',
      },
      {
        id: '9',
        name: 'Biggs Darklighter',
        height: '183',
        mass: '84',
        birth_year: '24BBY',
      },
      {
        id: '10',
        name: 'Obi-Wan Kenobi',
        height: '182',
        mass: '77',
        birth_year: '57BBY',
      },
    ];
    const [list, setList] = useState(data);
    const [descriptor, setDescriptor] = useState<SortDescriptor>({
      column: '',
      direction: 'ascending',
    });
    const sort = ({ column, direction }: SortDescriptor) => {
      const result = list.sort((a: any, b: any) => {
        const first = a[column!];
        const second = b[column!];
        let cmp =
          (parseInt(first) || first) < (parseInt(second) || second) ? -1 : 1;
        if (direction === 'descending') {
          cmp *= -1;
        }
        return cmp;
      });
      setDescriptor({ column, direction });
      setList(result);
    };

    return (
      <>
        <Table
          aria-label="Example table with client side sorting"
          sortDescriptor={descriptor}
          onSortChange={sort}
          selectionMode="multiple"
          {...args}
        >
          <Table.Header columns={columns}>
            {column => (
              <Table.Column
                rowHeader={column.rowHeader}
                id={column.id}
                alignX={column.alignX}
                allowsSorting
              >
                {column.name}
              </Table.Column>
            )}
          </Table.Header>
          <Table.Body items={list}>
            {item => (
              <Table.Row columns={columns}>
                {column => (
                  <Table.Cell alignX={column.alignX}>
                    {item[column.id]}
                  </Table.Cell>
                )}
              </Table.Row>
            )}
          </Table.Body>
        </Table>
        <br />
        <div>
          Sort: {descriptor.column} / {descriptor.direction}
        </div>
      </>
    );
  },
});

Sorting.test(
  'Sorts by column ascending, descending and by other columns',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas, userEvent, step }) => {
    await step('Verify initial state (no sorting)', async () => {
      expect(canvas.getByText(/Sort:.*\/ ascending/)).toBeInTheDocument();
    });

    await step('Verify idle sort icon is visible', async () => {
      const nameHeader = canvas.getByRole('columnheader', { name: /Name/i });
      expect(nameHeader.querySelector('svg')).toBeInTheDocument();
    });

    await step('Click Name column header to sort', async () => {
      const nameHeader = canvas.getByRole('columnheader', { name: /Name/i });
      await userEvent.click(nameHeader);
    });

    await step('Verify sorting is applied (ascending)', async () => {
      await waitFor(() => {
        expect(canvas.getByText(/Sort: name \/ ascending/)).toBeInTheDocument();
      });
    });

    await step('Click Name column header again to reverse sort', async () => {
      const nameHeader = canvas.getByRole('columnheader', { name: /Name/i });
      await userEvent.click(nameHeader);
    });

    await step('Verify sorting direction changed (descending)', async () => {
      await waitFor(() => {
        expect(
          canvas.getByText(/Sort: name \/ descending/)
        ).toBeInTheDocument();
      });
    });

    await step('Sort by different column (Height)', async () => {
      const heightHeader = canvas.getByRole('columnheader', {
        name: /Height/i,
      });
      await userEvent.click(heightHeader);
    });

    await step('Verify Height column is sorted', async () => {
      await waitFor(() => {
        expect(
          canvas.getByText(/Sort: height \/ ascending/)
        ).toBeInTheDocument();
      });
    });
  }
);

export const WithActions = meta.story({
  tags: ['component-test'],
  args: {
    selectionMode: 'multiple',
  },
  render: args => (
    <Table aria-label="Table with actions" {...args}>
      <Table.Header>
        <Table.Column rowHeader>Name</Table.Column>
        <Table.Column>Email</Table.Column>
        <Table.Column>Location</Table.Column>
        <Table.Column>Status</Table.Column>
        <Table.Column alignX="right">Balance</Table.Column>
        <Table.Column width={72} alignX="right">
          Actions
        </Table.Column>
      </Table.Header>
      <Table.Body>
        {users.map(user => (
          <Table.Row key={user.email}>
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
            <Table.Cell alignX="right">
              <NumericFormat
                style="currency"
                currency="EUR"
                value={user.balance}
              />
            </Table.Cell>
            <Table.Cell alignX="right">
              <ActionMenu aria-label="Actions">
                <ActionMenu.Item key="view">View</ActionMenu.Item>
                <ActionMenu.Item key="edit">Edit</ActionMenu.Item>
                <ActionMenu.Item key="delete" variant="destructive">
                  Delete
                </ActionMenu.Item>
              </ActionMenu>
            </Table.Cell>
          </Table.Row>
        ))}
      </Table.Body>
    </Table>
  ),
});

WithActions.test(
  'Opens and uses the row action menu',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas, userEvent, step }) => {
    await step('Verify table renders with data', async () => {
      expect(canvas.getByText('Hans Müller')).toBeInTheDocument();
      expect(canvas.getByText('@schnitzelmeister')).toBeInTheDocument();
    });

    await step('Verify ActionMenu is present in each row', async () => {
      const actionMenus = canvas.getAllByLabelText('Actions');
      expect(actionMenus).toHaveLength(10);
    });

    await step('Open ActionMenu', async () => {
      const firstActionMenu = canvas.getAllByLabelText('Actions')[0];
      await userEvent.click(firstActionMenu);

      expect(canvas.getByText('View')).toBeVisible();
      expect(canvas.getByText('Edit')).toBeVisible();
      expect(canvas.getByText('Delete')).toBeVisible();
    });

    await step('Use ActionMenu', async () => {
      await userEvent.click(canvas.getByText('Edit'));

      expect(canvas.queryByText('View')).not.toBeInTheDocument();
      expect(canvas.queryByText('Edit')).not.toBeInTheDocument();
      expect(canvas.queryByText('Delete')).not.toBeInTheDocument();
    });
  }
);

type Queries = ReturnType<typeof within>;

const scrollerOf = (canvas: Queries, role: 'grid' | 'treegrid' = 'grid') =>
  canvas.getByRole(role).closest('.overflow-auto') as HTMLElement;

export const ScrollableAndSticky = meta.story({
  tags: ['component-test'],
  parameters: { chromatic: { disableSnapshot: true } },
  render: args => {
    const todos = Array.from({ length: 30 }, (_, i) => ({
      id: i + 1,
      title: `Todo item ${i + 1}`,
      userId: (i % 5) + 1,
      completed: i % 3 === 0,
    }));

    return (
      <Stack>
        <Scrollable height="400px">
          <Table aria-label="Todos Table" selectionMode="multiple" {...args}>
            <Table.Header sticky>
              <Table.Column rowHeader minWidth={80}>
                ID
              </Table.Column>
              <Table.Column minWidth={200}>Title</Table.Column>
              <Table.Column minWidth={100}>User</Table.Column>
              <Table.Column minWidth={100}>Completed</Table.Column>
            </Table.Header>
            <Table.Body>
              {todos.map(todo => (
                <Table.Row key={todo.id}>
                  <Table.Cell>{todo.id}</Table.Cell>
                  <Table.Cell>{todo.title}</Table.Cell>
                  <Table.Cell>{todo.userId}</Table.Cell>
                  <Table.Cell>{todo.completed ? 'Yes' : 'No'}</Table.Cell>
                </Table.Row>
              ))}
            </Table.Body>
          </Table>
        </Scrollable>
        <div className="h-px w-full bg-black" />
        <div>Content below the scrollable area.</div>
      </Stack>
    );
  },
});

// Keep the snapshot so Chromatic captures the scrolled state with the header
// pinned to the top of the viewport.
ScrollableAndSticky.test(
  'Keeps the header sticky while scrolling',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas, step }) => {
    const scrollContainer = scrollerOf(canvas);

    await step('Scroll the container down', async () => {
      // The 30 rows overflow the fixed 400px height, so it can scroll.
      expect(scrollContainer.scrollHeight).toBeGreaterThan(
        scrollContainer.clientHeight
      );

      scrollContainer.scrollTop = 150;
      expect(scrollContainer.scrollTop).toBeGreaterThan(0);
    });

    await step('Header stays pinned to the top of the viewport', async () => {
      const thead = canvas
        .getByRole('columnheader', { name: 'ID' })
        .closest('thead') as HTMLElement;

      expect(thead).toHaveClass('sticky', 'top-0');

      // After scrolling, the sticky header should sit at the top edge of the
      // scroll viewport rather than scrolling away with the rows.
      const headerTop = thead.getBoundingClientRect().top;
      const containerTop = scrollContainer.getBoundingClientRect().top;
      expect(Math.abs(headerTop - containerTop)).toBeLessThan(5);
    });
  }
);

ScrollableAndSticky.test(
  'Keeps the header sticky where the Scrollable takes the overflow',
  {
    parameters: { chromatic: { disableSnapshot: true } },
    decorators: [
      Story => (
        <div className="w-[360px]">
          <Story />
        </div>
      ),
    ],
  },
  async ({ canvas, step }) => {
    const table = canvas.getByRole('grid');
    const scroll = table.closest<HTMLElement>('[data-scrollable]')!;
    const header = canvas
      .getByRole('columnheader', { name: 'ID' })
      .closest('thead')!;

    await step('the Table adds no scroll area of its own', async () => {
      await waitFor(() =>
        // A couple of pixels of slack, so a vertical scrollbar on its own
        // doesn't read as sideways overflow.
        expect(scroll.scrollWidth).toBeGreaterThan(scroll.clientWidth + 2)
      );
      // The `Scrollable` already contains the table and has a height for the
      // header to pin to. A second scroll area here would become the
      // scrollport instead, and the header would pin to that.
      expect(table.closest('[data-scrolls]')).toBeNull();
    });

    await step('the header stays pinned through both axes', async () => {
      scroll.scrollLeft = scroll.scrollWidth;
      scroll.scrollTop = 150;

      await waitFor(() => {
        expect(scroll.scrollLeft).toBeGreaterThan(0);
        expect(scroll.scrollTop).toBeGreaterThan(0);
      });

      // Sideways scrolling moves the header with the rows, downwards
      // scrolling leaves it at the top edge of the `Scrollable`.
      await waitFor(() =>
        expect(header.getBoundingClientRect().top).toBeCloseTo(
          scroll.getBoundingClientRect().top,
          0
        )
      );
    });
  }
);

/**
 * A price matrix wider than its container: the price category labels every
 * value in its row, and the actions apply to the whole row, so both stay put
 * while the dates scroll.
 */
const PriceMatrix = ({
  categoryWidth = 160,
  stickyActions = true,
  ...args
}: TableProps & { categoryWidth?: number; stickyActions?: boolean }) => {
  const dates = Array.from(
    { length: 12 },
    (_, i) => `${String(i + 1).padStart(2, '0')}.12.2026`
  );
  const categories = ['Kategorie A', 'Kategorie B', 'Kategorie C', 'Loge'];

  return (
    <Scrollable>
      <Table aria-label="Price matrix" {...args}>
        <Table.Header>
          <Table.Column
            id="category"
            rowHeader
            sticky="start"
            width={categoryWidth}
          >
            Preiskategorie
          </Table.Column>
          {dates.map(date => (
            <Table.Column key={date} id={date} alignX="right" width={120}>
              {date}
            </Table.Column>
          ))}
          <Table.Column
            id="actions"
            sticky={stickyActions ? 'end' : undefined}
            width={72}
          >
            Actions
          </Table.Column>
        </Table.Header>
        <Table.Body>
          {categories.map((category, row) => (
            <Table.Row key={category} id={category}>
              <Table.Cell>{category}</Table.Cell>
              {dates.map((date, col) => (
                <Table.Cell key={date} alignX="right">
                  {euro(89 - row * 15 + col)}
                </Table.Cell>
              ))}
              <Table.Cell>
                <ActionMenu
                  variant="ghost"
                  size="icon"
                  aria-label={`Actions for ${category}`}
                >
                  <ActionMenu.Item key="edit">Edit</ActionMenu.Item>
                  <ActionMenu.Item key="delete" variant="destructive">
                    Delete
                  </ActionMenu.Item>
                </ActionMenu>
              </Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table>
    </Scrollable>
  );
};

const euro = (value: number) => (
  <NumericFormat style="currency" currency="EUR" value={value} />
);

/** The selection, category and actions cells in the matrix's first row. */
const priceCells = (canvas: Queries) => ({
  row: canvas.getByRole('row', { name: /Kategorie A/ }),
  selection: canvas.getAllByRole('checkbox')[1].closest('td')!,
  category: canvas.getByRole('rowheader', { name: 'Kategorie A' }),
  actions: canvas
    .getByRole('button', { name: 'Actions for Kategorie A' })
    .closest('td')!,
});

export const StickyColumns = meta.story({
  tags: ['component-test'],
  // At rest it looks like any table, so a test snapshots it scrolled.
  parameters: { chromatic: { disableSnapshot: true } },
  args: { selectionMode: 'multiple' },
  render: args => <PriceMatrix {...args} />,
});

StickyColumns.test(
  'Keeps the sticky columns at their edges while scrolling sideways',
  // Ends scrolled halfway: sticky cells, their fill and edge over the dates.
  { parameters: { chromatic: { disableSnapshot: false } } },
  async ({ canvas, step }) => {
    const scroller = scrollerOf(canvas);
    const cells = priceCells(canvas);
    const rects = () => ({
      selection: cells.selection.getBoundingClientRect(),
      category: cells.category.getBoundingClientRect(),
      actions: cells.actions.getBoundingClientRect(),
      box: scroller.getBoundingClientRect(),
    });

    await step('Scroll halfway', async () => {
      expect(scroller.scrollWidth).toBeGreaterThan(scroller.clientWidth);

      scroller.scrollLeft = (scroller.scrollWidth - scroller.clientWidth) / 2;
      expect(scroller.scrollLeft).toBeGreaterThan(0);
    });

    await step('The leading columns stay at the start', async () => {
      const { selection, category, box } = rects();

      expect(Math.abs(selection.left - box.left)).toBeLessThan(2);
      expect(Math.abs(category.left - selection.right)).toBeLessThan(2);
    });

    await step('The actions column stays at the end', async () => {
      const { actions, box } = rects();

      expect(Math.abs(box.right - actions.right)).toBeLessThan(
        scroller.offsetWidth - scroller.clientWidth + 2
      );
    });

    await step('Only the innermost sticky cells draw the edge', async () => {
      const drawsEdge = (element: Element) =>
        getComputedStyle(element, '::after').content !== 'none';

      expect(drawsEdge(cells.selection)).toBe(false);
      expect(drawsEdge(cells.category)).toBe(true);
      expect(drawsEdge(cells.actions)).toBe(true);
    });

    await step('Sticky cells hide what scrolls underneath', async () => {
      // Any alpha below 1 lets the scrolled values show through.
      const isOpaque = (element: Element) => {
        const color = getComputedStyle(element).backgroundColor;
        return !/transparent|\/\s*0?\.\d|rgba\([^)]*,\s*0?\.\d+\)/.test(color);
      };

      expect(isOpaque(cells.category)).toBe(true);
      expect(isOpaque(cells.actions)).toBe(true);
      expect(
        isOpaque(canvas.getByRole('columnheader', { name: 'Preiskategorie' }))
      ).toBe(true);
    });
  }
);

StickyColumns.test(
  'Fades the scrolling columns next to the sticky ones in the row color',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas }) => {
    const scroller = scrollerOf(canvas);
    const { row, category, actions } = priceCells(canvas);
    const fade = (cell: Element) => getComputedStyle(cell, '::after');

    scroller.scrollLeft = (scroller.scrollWidth - scroller.clientWidth) / 2;

    await waitFor(() => {
      expect(fade(category).opacity).toBe('1');
      expect(fade(actions).opacity).toBe('1');
    });
    expect(fade(category).width).toBe('32px');
    expect(fade(category).backgroundColor).toBe(
      getComputedStyle(row).backgroundColor
    );
    expect(fade(actions).backgroundColor).toBe(
      getComputedStyle(row).backgroundColor
    );
  }
);

StickyColumns.test(
  'Drops the fade next to a sticky column once that end is reached',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas }) => {
    const scroller = scrollerOf(canvas);
    const { category, actions } = priceCells(canvas);

    scroller.scrollLeft = scroller.scrollWidth;

    await waitFor(() => {
      expect(getComputedStyle(category, '::after').opacity).toBe('1');
      expect(getComputedStyle(actions, '::after').opacity).toBe('0');
    });
  }
);

StickyColumns.test(
  'Keeps sticky columns solid where the table scrolls on its own',
  {
    parameters: { chromatic: { disableSnapshot: true } },
    render: args => (
      <div className="w-80">
        <Table aria-label="Own scroll area" {...args}>
          <Table.Header>
            <Table.Column id="name" rowHeader sticky="start" width={100}>
              Name
            </Table.Column>
            <Table.Column id="city" width={400}>
              City
            </Table.Column>
          </Table.Header>
          <Table.Body>
            <Table.Row id="1">
              <Table.Cell>Ada</Table.Cell>
              <Table.Cell>London</Table.Cell>
            </Table.Row>
          </Table.Body>
        </Table>
      </div>
    ),
  },
  async ({ canvas }) => {
    const table = canvas.getByRole('grid');

    const scroll = await waitFor(() => {
      const element = table.closest('[data-scrolls]');
      expect(element).not.toBeNull();
      return element!;
    });

    const style = getComputedStyle(scroll);
    expect(style.getPropertyValue('--sc-fade-start')).toBe('0');
    expect(style.getPropertyValue('--sc-fade-end')).toBe('1');
  }
);

StickyColumns.test(
  'Keeps the focused cell clear of the sticky columns',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas, userEvent, step }) => {
    const scroller = scrollerOf(canvas);
    const { row, category, actions } = priceCells(canvas);
    const cells = within(row).getAllByRole('gridcell');

    await step('Start on the last date, scrolled to the end', async () => {
      scroller.scrollLeft = scroller.scrollWidth;
      // A real click: programmatic focus inside a grid lands on the row.
      await userEvent.click(cells.at(-2)!);

      expect(cells.at(-2)).toHaveFocus();
    });

    await step('Arrow back to the first date', async () => {
      for (const cell of cells.slice(1, -2).reverse()) {
        await userEvent.keyboard('{ArrowLeft}');

        expect(cell).toHaveFocus();
        // React Aria scrolls the cell into view after focusing it.
        await waitFor(() => {
          const box = cell.getBoundingClientRect();
          expect(box.left).toBeGreaterThanOrEqual(
            category.getBoundingClientRect().right - 1
          );
          expect(box.right).toBeLessThanOrEqual(
            actions.getBoundingClientRect().left + 1
          );
        });
      }
    });
  }
);

StickyColumns.test(
  'Arrow keys move through the row in DOM order, sticky cells included',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas, userEvent, step }) => {
    const { row, category } = priceCells(canvas);
    // Selection, category, the dates and actions, as they sit in the DOM.
    const cells = [...row.children] as HTMLElement[];
    // A cell with a single control hands focus to it, like the actions menu.
    const focusIsIn = (cell: HTMLElement) =>
      expect(cell).toContainElement(document.activeElement as HTMLElement);

    // A real click: programmatic focus inside a grid lands on the row.
    await userEvent.click(category);

    await step('Right to the actions column', async () => {
      for (const cell of cells.slice(2)) {
        await userEvent.keyboard('{ArrowRight}');

        focusIsIn(cell);
      }
    });

    await step('Left back to the selection column', async () => {
      for (const cell of cells.slice(0, -1).reverse()) {
        await userEvent.keyboard('{ArrowLeft}');

        focusIsIn(cell);
      }
    });
  }
);

StickyColumns.test(
  'Draws the focused row ring across the sticky cells',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas, userEvent }) => {
    const { row, selection, category, actions } = priceCells(canvas);
    const date = within(row).getAllByRole('gridcell')[1];
    const ring = (cell: Element) => getComputedStyle(cell, '::before');

    // A real click on the first date, then left past the sticky cells.
    await userEvent.click(date);
    await userEvent.keyboard('{ArrowLeft}{ArrowLeft}{ArrowLeft}');

    expect(row).toHaveFocus();
    expect(ring(category).borderTopWidth).toBe('2px');
    expect(ring(category).borderBottomWidth).toBe('2px');
    expect(ring(actions).borderRightWidth).toBe('2px');
    // The scrolling cells draw their part too, and only the ends close it.
    expect(ring(date).borderTopWidth).toBe('2px');
    expect(ring(date).borderLeftWidth).toBe('0px');
    expect(getComputedStyle(row).outlineStyle).toBe('none');
    // The fade next to a sticky cell leaves the ring uncovered.
    expect(getComputedStyle(category, '::after').top).toBe('2px');
    expect(getComputedStyle(selection, '::after').content).toBe('none');
  }
);

// The recommended setup at the smallest supported width: only the column that
// names the row sticks, so the dates keep room to scroll through.
export const StickyColumnsMobile = meta.story({
  // For trying the width budget in Storybook. The docs carry the guidance.
  parameters: { chromatic: { disableSnapshot: true } },
  args: { selectionMode: 'multiple' },
  globals: {
    viewport: { value: 'extraSmallScreen' },
  },
  render: args => (
    <PriceMatrix {...args} categoryWidth={128} stickyActions={false} />
  ),
});

const reclaims = Array.from({ length: 24 }, (_, i) => ({
  id: `RF-${String(2401 + i)}`,
  event: ['Night market', 'Summer party', 'Jazz brunch', 'Open air'][i % 4],
  customer: ['Stadthalle', 'Kulturbüro', 'Theater am Ring'][i % 3],
  created: `${String((i % 28) + 1).padStart(2, '0')}.10.2026`,
  due: `${String((i % 28) + 1).padStart(2, '0')}.11.2026`,
  amount: 120 + i * 37.5,
  paid: (120 + i * 37.5) * (i % 3 === 0 ? 1 : 0.5),
  status: ['Open', 'Partly paid', 'Settled'][i % 3],
  variant: i === 2 ? 'admin' : i === 5 ? 'master' : undefined,
}));

/**
 * A reclaim overview (ABR-V): the identifier and the row actions stay put on
 * both axes, so the header and footer cross the sticky columns in the corners.
 * Rows marked for admins and masters keep their fill in the sticky cells.
 */
export const StickyColumnsWithStickyHeader = meta.story({
  tags: ['component-test'],
  // At rest it looks like any table, so a test snapshots it scrolled.
  parameters: { chromatic: { disableSnapshot: true } },
  args: { selectionMode: 'multiple' },
  render: args => {
    const total = reclaims.reduce((sum, reclaim) => sum + reclaim.amount, 0);
    const paid = reclaims.reduce((sum, reclaim) => sum + reclaim.paid, 0);

    return (
      <Scrollable height="360px">
        <Table aria-label="Reclaims" {...args}>
          <Table.Header sticky>
            <Table.Column id="id" rowHeader sticky="start" width={120}>
              Reclaim
            </Table.Column>
            <Table.Column id="event" width={180}>
              Event
            </Table.Column>
            <Table.Column id="customer" width={180}>
              Customer
            </Table.Column>
            <Table.Column id="created" width={140}>
              Created
            </Table.Column>
            <Table.Column id="due" width={140}>
              Due
            </Table.Column>
            <Table.Column id="amount" alignX="right" width={140}>
              Amount
            </Table.Column>
            <Table.Column id="paid" alignX="right" width={140}>
              Paid
            </Table.Column>
            <Table.Column id="open" alignX="right" width={140}>
              Open
            </Table.Column>
            <Table.Column id="status" width={140}>
              Status
            </Table.Column>
            <Table.Column id="actions" sticky="end" width={72}>
              Actions
            </Table.Column>
          </Table.Header>
          <Table.Body>
            {reclaims.map(reclaim => (
              <Table.Row
                key={reclaim.id}
                id={reclaim.id}
                variant={reclaim.variant}
              >
                <Table.Cell>{reclaim.id}</Table.Cell>
                <Table.Cell>{reclaim.event}</Table.Cell>
                <Table.Cell>{reclaim.customer}</Table.Cell>
                <Table.Cell>{reclaim.created}</Table.Cell>
                <Table.Cell>{reclaim.due}</Table.Cell>
                <Table.Cell alignX="right">{euro(reclaim.amount)}</Table.Cell>
                <Table.Cell alignX="right">{euro(reclaim.paid)}</Table.Cell>
                <Table.Cell alignX="right">
                  {euro(reclaim.amount - reclaim.paid)}
                </Table.Cell>
                <Table.Cell>{reclaim.status}</Table.Cell>
                <Table.Cell>
                  <ActionMenu
                    variant="ghost"
                    size="icon"
                    aria-label={`Actions for ${reclaim.id}`}
                  >
                    <ActionMenu.Item key="view">View</ActionMenu.Item>
                    <ActionMenu.Item key="remind">
                      Send reminder
                    </ActionMenu.Item>
                  </ActionMenu>
                </Table.Cell>
              </Table.Row>
            ))}
          </Table.Body>
          <Table.Footer sticky>
            <Table.Row>
              <Table.Cell>Total</Table.Cell>
              <Table.Cell />
              <Table.Cell />
              <Table.Cell />
              <Table.Cell />
              <Table.Cell alignX="right">{euro(total)}</Table.Cell>
              <Table.Cell alignX="right">{euro(paid)}</Table.Cell>
              <Table.Cell alignX="right">{euro(total - paid)}</Table.Cell>
              <Table.Cell />
              <Table.Cell />
            </Table.Row>
          </Table.Footer>
        </Table>
      </Scrollable>
    );
  },
});

StickyColumnsWithStickyHeader.test(
  'Keeps the corners above the cells that pass under them',
  // Ends scrolled both ways: the corners, footer and access rows under them.
  { parameters: { chromatic: { disableSnapshot: false } } },
  async ({ canvas, step }) => {
    const scroller = scrollerOf(canvas);
    const onTop = (element: Element) => {
      const box = element.getBoundingClientRect();
      return document.elementFromPoint(
        box.left + box.width / 2,
        box.top + box.height / 2
      );
    };

    await step('Scroll down and sideways', async () => {
      scroller.scrollTop = 200;
      scroller.scrollLeft = 300;

      expect(scroller.scrollTop).toBeGreaterThan(0);
      expect(scroller.scrollLeft).toBeGreaterThan(0);
    });

    await step('The header corner covers the sticky body cells', async () => {
      const corner = canvas.getByRole('columnheader', { name: 'Reclaim' });

      expect(corner.contains(onTop(corner))).toBe(true);
    });

    await step('The footer corner covers them too', async () => {
      const corner = canvas.getByRole('rowheader', { name: 'Total' });

      expect(corner.contains(onTop(corner))).toBe(true);
    });
  }
);

/**
 * A sticky tree column with drag handles and checkboxes: all three leading
 * columns stay put, and expanding a group still works from the sticky column.
 */
export const StickyColumnsExpandable = meta.story({
  tags: ['component-test'],
  parameters: { chromatic: { disableSnapshot: true } },
  args: { treeColumn: 'clearing', selectionMode: 'multiple' },
  render: function Render(args) {
    const { list, dragAndDropHooks } = useReorderableSettlementRuns();

    return (
      <I18nProvider locale="en">
        <Scrollable>
          <Table
            aria-label="Clearings"
            dragAndDropHooks={dragAndDropHooks}
            defaultExpandedKeys={['run-2026-06-01']}
            {...args}
          >
            <Table.Header>
              <Table.Column id="clearing" rowHeader sticky="start" width={260}>
                Clearing no.
              </Table.Column>
              <Table.Column id="invoice" width={180}>
                Invoice no.
              </Table.Column>
              <Table.Column id="event" width={220}>
                Event
              </Table.Column>
              <Table.Column id="net" alignX="right" width={180}>
                Net
              </Table.Column>
              <Table.Column id="vat" alignX="right" width={180}>
                VAT
              </Table.Column>
              <Table.Column id="amount" alignX="right" width={180}>
                Amount
              </Table.Column>
            </Table.Header>
            <Table.Body items={list.items}>
              {function renderRow(row: SettlementRow) {
                return (
                  <Table.Row id={row.id} textValue={row.label ?? row.id}>
                    <Table.Cell>{row.label ?? row.id}</Table.Cell>
                    <Table.Cell>{row.invoice ?? '—'}</Table.Cell>
                    <Table.Cell>{row.event ?? '—'}</Table.Cell>
                    <Table.Cell alignX="right">
                      {euro(row.total / 1.19)}
                    </Table.Cell>
                    <Table.Cell alignX="right">
                      {euro(row.total - row.total / 1.19)}
                    </Table.Cell>
                    <Table.Cell alignX="right">{euro(row.total)}</Table.Cell>
                    <Table.ExpandableRows items={row.children}>
                      {renderRow}
                    </Table.ExpandableRows>
                  </Table.Row>
                );
              }}
            </Table.Body>
          </Table>
        </Scrollable>
      </I18nProvider>
    );
  },
});

StickyColumnsExpandable.test(
  'Holds the drag, selection and tree columns together at the start',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas, userEvent, step }) => {
    const scroller = scrollerOf(canvas, 'treegrid');
    const group = rowByName(canvas, 'Settlement run 1 Jun 2026');

    await step('Scroll sideways', async () => {
      expect(scroller.scrollWidth).toBeGreaterThan(scroller.clientWidth);

      scroller.scrollLeft = scroller.scrollWidth;
      expect(scroller.scrollLeft).toBeGreaterThan(0);
    });

    await step('The three leading columns sit side by side', async () => {
      const box = scroller.getBoundingClientRect();
      const [drag, selection, tree] = [
        within(group).getByRole('button', { name: /drag/i }).closest('td')!,
        within(group).getByRole('checkbox').closest('td')!,
        within(group).getByRole('rowheader'),
      ].map(cell => cell.getBoundingClientRect());

      expect(Math.abs(drag.left - box.left)).toBeLessThan(2);
      expect(Math.abs(selection.left - drag.right)).toBeLessThan(2);
      expect(Math.abs(tree.left - selection.right)).toBeLessThan(2);
    });

    await step('The group still collapses from the sticky column', async () => {
      await userEvent.click(chevronOf(group));

      expect(group).toHaveAttribute('aria-expanded', 'false');
    });
  }
);

// A content-sized parent: `Columns` sizes its tracks to the Table's width,
// while React Aria sizes the columns to the track's width.
/**
 * Regression story for DST-1836. The panel sits in `Columns`, so its width
 * comes from the table. Before the fix the columns only ever grew: widen the
 * container and they widened, narrow it again and they kept their widest width.
 *
 * Drag the slider up and back down. The columns should follow both ways and
 * never shrink below the sum of their minimum widths.
 */
export const FollowsParentWidth = meta.story({
  tags: ['component-test'],
  parameters: { chromatic: { disableSnapshot: true } },
  render: function Render(args) {
    const [maxWidth, setMaxWidth] = useState(1600);

    return (
      <Stack space={6}>
        <Slider<number>
          label="Container width (px)"
          minValue={400}
          maxValue={1600}
          step={50}
          value={maxWidth}
          onChange={setMaxWidth}
          width={96}
        />
        <div style={{ maxWidth }}>
          <Columns columns={[1, 2]} space={4}>
            <Panel>
              <Panel.Header>
                <Title>Sidebar</Title>
              </Panel.Header>
              <Panel.Content>
                <Text>Takes one third of the row.</Text>
              </Panel.Content>
            </Panel>
            <Panel>
              <Panel.Header>
                <Title>Organizers</Title>
              </Panel.Header>
              <Panel.Content bleed>
                <Table aria-label="Organizers" {...args}>
                  <Table.Header>
                    <Table.Column rowHeader width="2fr" minWidth={160}>
                      Name
                    </Table.Column>
                    <Table.Column width="1fr" minWidth={140}>
                      City
                    </Table.Column>
                    <Table.Column width="2fr" minWidth={180}>
                      Email
                    </Table.Column>
                    <Table.Column width={100}>Status</Table.Column>
                    <Table.Column defaultWidth={120}>Tickets</Table.Column>
                  </Table.Header>
                  <Table.Body>
                    {[1, 2, 3].map(id => (
                      <Table.Row key={id}>
                        <Table.Cell>{`Organizer ${id}`}</Table.Cell>
                        <Table.Cell>Freiburg im Breisgau</Table.Cell>
                        <Table.Cell>contact{id}@example.com</Table.Cell>
                        <Table.Cell>active</Table.Cell>
                        <Table.Cell>{id * 120}</Table.Cell>
                      </Table.Row>
                    ))}
                  </Table.Body>
                </Table>
              </Panel.Content>
            </Panel>
          </Columns>
        </div>
      </Stack>
    );
  },
});

FollowsParentWidth.test(
  'Columns narrow again after the viewport widens and shrinks',
  async ({ canvas, step }) => {
    // Only resolvable inside Vitest; a static import breaks the story in Storybook.
    const { page } = await import('vitest/browser');
    const table = canvas.getByRole('grid');
    const width = () => table.getBoundingClientRect().width;
    let narrow = 0;
    // The slider starts at its maximum, so the viewport is what limits the width.

    await page.viewport(900, 800);

    try {
      await step('measures the table at 900px', async () => {
        await waitFor(() => expect(width()).toBeGreaterThan(0));
        narrow = width();
      });

      await step('widens with the viewport', async () => {
        await page.viewport(1440, 800);
        await waitFor(() => expect(width()).toBeGreaterThan(narrow));
      });

      await step('narrows back with the viewport', async () => {
        await page.viewport(900, 800);
        await waitFor(() => expect(width()).toBeCloseTo(narrow, 0));
      });
    } finally {
      await page.viewport(1280, 720);
    }
  }
);

FollowsParentWidth.test(
  'Columns narrow again after the slider widens and narrows the container',
  async ({ canvas, userEvent, step }) => {
    const { page } = await import('vitest/browser');
    const table = canvas.getByRole('grid');
    const width = () => table.getBoundingClientRect().width;
    const slider = canvas.getByRole('slider');
    const setTo900 = async () => {
      await userEvent.keyboard('{Home}');
      for (let i = 0; i < 10; i++) await userEvent.keyboard('{ArrowRight}');
    };
    let narrow = 0;

    await page.viewport(1440, 800);

    try {
      await step('measures the table in a 900px container', async () => {
        await userEvent.click(slider);
        await setTo900();
        await waitFor(() => expect(slider).toHaveValue('900'));
        await waitFor(() => expect(width()).toBeGreaterThan(0));
        narrow = width();
      });

      await step('widens with the container', async () => {
        await userEvent.keyboard('{End}');
        await waitFor(() => expect(width()).toBeGreaterThan(narrow));
      });

      await step('narrows back with the container', async () => {
        await setTo900();
        await waitFor(() => expect(width()).toBeCloseTo(narrow, 0));
      });
    } finally {
      await page.viewport(1280, 720);
    }
  }
);

FollowsParentWidth.test(
  "Stays inside the panel with Core's fit-content rule",
  {
    decorators: [
      Story => (
        <>
          <style>{'[data-panel]:has(table) { min-width: fit-content; }'}</style>
          <Story />
        </>
      ),
    ],
  },
  async ({ canvas, step }) => {
    const { page } = await import('vitest/browser');
    const table = canvas.getByRole('grid');
    const panel = table.closest<HTMLElement>('[data-panel]')!;
    const width = () => table.getBoundingClientRect().width;
    const fitsPanel = () =>
      expect(table.getBoundingClientRect().right).toBeLessThanOrEqual(
        // 1px absorbs subpixel rounding of the fractional columns.
        panel.getBoundingClientRect().right + 1
      );
    let narrow = 0;

    // Narrower than the column minimums, so the floor alone sizes the panel.
    await page.viewport(600, 800);

    try {
      await step('fits the panel below the column minimums', async () => {
        await waitFor(() => expect(width()).toBeGreaterThan(0));
        await waitFor(fitsPanel);
      });

      await step('measures the table at 1100px', async () => {
        await page.viewport(1100, 800);
        await waitFor(() => expect(width()).toBeGreaterThan(0));
        narrow = width();
      });

      await step('widens with the viewport', async () => {
        await page.viewport(1440, 800);
        await waitFor(() => expect(width()).toBeGreaterThan(narrow));
      });

      await step('narrows back and still fits the panel', async () => {
        await page.viewport(1100, 800);
        await waitFor(() => expect(width()).toBeCloseTo(narrow, 0));
        await waitFor(fitsPanel);
      });
    } finally {
      await page.viewport(1280, 720);
    }
  }
);

const OrganizersTable = ({
  rows = 3,
  ...props
}: TableProps & { rows?: number }) => (
  <Table {...props}>
    {/* Sticky, to show what the scroll area costs: a table that fits keeps
        its header following the page, one that scrolls has nothing to pin to. */}
    <Table.Header sticky>
      <Table.Column rowHeader minWidth={160}>
        Name
      </Table.Column>
      <Table.Column minWidth={140}>City</Table.Column>
      <Table.Column minWidth={180}>Email</Table.Column>
    </Table.Header>
    <Table.Body>
      {Array.from({ length: rows }, (_, i) => i + 1).map(id => (
        <Table.Row key={id} id={id}>
          <Table.Cell>{`Organizer ${id}`}</Table.Cell>
          <Table.Cell>Freiburg im Breisgau</Table.Cell>
          <Table.Cell>{`contact${id}@example.com`}</Table.Cell>
        </Table.Row>
      ))}
    </Table.Body>
  </Table>
);

export const NarrowContainer = meta.story({
  tags: ['component-test'],
  parameters: { surface: false },
  render: function Render(args) {
    const table = (label: string) => (
      <OrganizersTable aria-label={label} {...args} />
    );

    return (
      <Stack space={6}>
        <div className="w-[320px]">
          <Panel>
            <Panel.Header>
              <Title>320px</Title>
            </Panel.Header>
            <Panel.Content bleed>{table('Organizers at 320px')}</Panel.Content>
          </Panel>
        </div>
        <Panel>
          <Panel.Header>
            <Title>Full width</Title>
          </Panel.Header>
          <Panel.Content bleed>
            {table('Organizers at full width')}
          </Panel.Content>
        </Panel>
      </Stack>
    );
  },
});

NarrowContainer.test(
  'Scrolls inside a 320px container instead of painting over it',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas, step }) => {
    const table = canvas.getByRole('grid', { name: 'Organizers at 320px' });
    const panel = table.closest<HTMLElement>('[data-panel]')!;
    const scrollArea = () => table.closest<HTMLElement>('[data-scrolls]');

    await step('the scroll area stays inside the panel', async () => {
      await waitFor(() =>
        expect(table.getBoundingClientRect().width).toBeGreaterThan(0)
      );
      // The table's own box is wider than the panel, which is the point: the
      // scroll area clips it, so nothing paints past the panel's edge.
      await waitFor(() => expect(scrollArea()).not.toBeNull());
      expect(scrollArea()!.getBoundingClientRect().right).toBeLessThanOrEqual(
        // 1px absorbs subpixel rounding.
        panel.getBoundingClientRect().right + 1
      );
    });

    await step('the hidden columns stay reachable by scrolling', () => {
      const scroll = scrollArea()!;
      expect(scroll.scrollWidth).toBeGreaterThan(scroll.clientWidth);

      scroll.scrollLeft = scroll.scrollWidth;
      expect(scroll.scrollLeft).toBeGreaterThan(0);
    });

    await step('the last column ends where the scroll area ends', async () => {
      const scroll = scrollArea()!;
      const lastColumn = within(table).getByRole('columnheader', {
        name: 'Email',
      });

      // At the end of the scroll there is nothing left to reveal, so the last
      // column's edge and the scroll area's edge are the same edge. A table
      // that overflowed its area instead would leave the column past it.
      await waitFor(() =>
        expect(lastColumn.getBoundingClientRect().right).toBeCloseTo(
          scroll.getBoundingClientRect().right,
          0
        )
      );
    });
  }
);

NarrowContainer.test(
  'Leaves a container that fits without a scroll area',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas }) => {
    const narrow = canvas.getByRole('grid', { name: 'Organizers at 320px' });
    const wide = canvas.getByRole('grid', {
      name: 'Organizers at full width',
    });

    // Waiting for the narrow table to gain its scroll area is what proves the
    // measurement has run. Both tables measure in the same commit, so by then
    // the absence below is a decision rather than the initial render, where
    // no table carries a scroll area yet.
    await waitFor(() =>
      expect(narrow.closest('[data-scrolls]')).not.toBeNull()
    );

    // A scroll container here would become the scrollport a `sticky` header
    // and the ActionBar pin to, and stop both from following the page.
    expect(wide.closest('[data-scrolls]')).toBeNull();
  }
);

NarrowContainer.test(
  'Costs a sticky header its anchor while the scroll area is on',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas, step }) => {
    const narrow = canvas.getByRole('grid', { name: 'Organizers at 320px' });
    const wide = canvas.getByRole('grid', { name: 'Organizers at full width' });
    const headerOf = (table: HTMLElement) =>
      within(table)
        .getByRole('columnheader', { name: 'Name' })
        .closest('thead')!;

    await waitFor(() =>
      expect(narrow.closest('[data-scrolls]')).not.toBeNull()
    );

    await step('both headers still ask to stick', () => {
      expect(headerOf(narrow)).toHaveClass('sticky');
      expect(headerOf(wide)).toHaveClass('sticky');
    });

    await step('the narrow one has nothing left to pin to', () => {
      const scroll = narrow.closest<HTMLElement>('[data-scrolls]')!;

      // `overflow-x: auto` forces the used `overflow-y` to `auto`, so this box
      // is the header's scrollport now. It is exactly as tall as its content,
      // so the header has no travel and stops following the page. That is the
      // documented cost of the scroll area, and a fix for it should land here
      // as a failure rather than quietly.
      expect(scroll.scrollHeight).toBe(scroll.clientHeight);
    });
  }
);

export const NarrowWithHiddenLabel = meta.story({
  // Only here for its test. The action column's label is invisible by design,
  // so there is nothing for a snapshot or the sidebar to show.
  tags: ['component-test', '!dev', '!autodocs'],
  parameters: { surface: false, chromatic: { disableSnapshot: true } },
  render: args => (
    // Positioned, like a page or panel the table could escape into. The header
    // is not sticky, because a sticky header would contain the label itself.
    <div className="relative w-[320px]">
      <Table aria-label="Organizers with actions" {...args}>
        <Table.Header>
          <Table.Column rowHeader minWidth={160}>
            Name
          </Table.Column>
          <Table.Column minWidth={140}>City</Table.Column>
          <Table.Column minWidth={180}>Email</Table.Column>
          <Table.Column width={90}>
            <VisuallyHidden>Actions</VisuallyHidden>
          </Table.Column>
        </Table.Header>
        <Table.Body>
          <Table.Row>
            <Table.Cell>Organizer 1</Table.Cell>
            <Table.Cell>Freiburg im Breisgau</Table.Cell>
            <Table.Cell>contact1@example.com</Table.Cell>
            <Table.Cell>Edit</Table.Cell>
          </Table.Row>
        </Table.Body>
      </Table>
    </div>
  ),
});

// A hidden label must stay inside the scroll area, or it widens the page.
// Firefox leaves it out of the outer scroll width, so assert its containing block.
NarrowWithHiddenLabel.test(
  'Keeps a hidden column label inside the scroll area',
  async ({ canvas }) => {
    const table = canvas.getByRole('grid', { name: 'Organizers with actions' });
    const scrollArea = () => table.closest<HTMLElement>('[data-scrolls]');

    await waitFor(() => expect(scrollArea()).not.toBeNull());

    const label = canvas.getByText('Actions');
    expect(scrollArea()!.contains(label.offsetParent)).toBe(true);
  }
);

/**
 * The `NarrowContainer` case in a real phone frame: the Storybook 320px
 * viewport rather than a fixed box inside a wide canvas. The page is the width
 * of the screen here, so the `Panel`, the scroll area and the `actionBar` sit
 * where a phone puts them. The three columns need 480px, so the table scrolls
 * sideways and the sticky header has nothing left to pin to.
 */
export const Mobile = meta.story({
  globals: {
    viewport: { value: 'extraSmallScreen' },
  },
  // The story brings its own panel, and the decorator's would nest.
  parameters: { surface: false },
  render: args => (
    <Panel>
      <Panel.Header>
        <Title>Organizers</Title>
      </Panel.Header>
      <Panel.Content bleed>
        <OrganizersTable
          aria-label="Organizers on a phone"
          rows={6}
          selectionMode="multiple"
          actionBar={() => (
            <ActionBar>
              <Button>Delete</Button>
            </ActionBar>
          )}
          {...args}
        />
      </Panel.Content>
    </Panel>
  ),
});

/**
 * Where a Table puts its `actionBar`, one case per box, with rows already
 * selected so every case shows the bar. A table that fits centres the bar on
 * itself. One that scrolls sideways centres it in what the reader can see and
 * keeps it there while the columns scroll under it, at the start of the scroll
 * as at the end. A bar wider than that space scrolls its own actions.
 */
const ActionBarCase = ({
  title,
  width,
  scrollToEnd,
  actions = ['Delete'],
  ...props
}: TableProps & {
  title: string;
  width?: string;
  scrollToEnd?: boolean;
  actions?: string[];
}) => {
  const ref = useRef<HTMLDivElement>(null);

  // The scroll area only exists once the table has measured itself, so wait
  // for it rather than scrolling a box that isn't there yet.
  useEffect(() => {
    if (!scrollToEnd) return;
    let frame = 0;
    const scroll = () => {
      const area = ref.current?.querySelector<HTMLElement>('[data-scrolls]');
      if (!area) {
        frame = requestAnimationFrame(scroll);
        return;
      }
      area.scrollLeft = area.scrollWidth;
    };
    scroll();
    return () => cancelAnimationFrame(frame);
  }, [scrollToEnd]);

  return (
    <div ref={ref} className={width}>
      <Panel>
        <Panel.Header>
          <Title>{title}</Title>
        </Panel.Header>
        <Panel.Content bleed>
          <OrganizersTable
            {...props}
            aria-label={title}
            rows={4}
            selectionMode="multiple"
            defaultSelectedKeys={new Set([1, 2])}
            actionBar={() => (
              <ActionBar>
                {actions.map(action => (
                  <Button key={action}>{action}</Button>
                ))}
              </ActionBar>
            )}
          />
        </Panel.Content>
      </Panel>
    </div>
  );
};

export const ActionBarWhileScrolling = meta.story({
  tags: ['component-test'],
  parameters: { surface: false },
  render: args => (
    <Stack space={6}>
      <ActionBarCase {...args} title="Fits" />
      <ActionBarCase
        {...args}
        title="Scrolls, at the start"
        width="w-[390px]"
      />
      <ActionBarCase
        {...args}
        title="Scrolls, at the end"
        width="w-[390px]"
        scrollToEnd
      />
      <div dir="rtl">
        <I18nProvider locale="he-IL">
          <ActionBarCase
            {...args}
            title="Scrolls, right to left"
            width="w-[390px]"
          />
        </I18nProvider>
      </div>
      {/* German, as its longer selection count leaves the actions less room. */}
      <I18nProvider locale="de-DE">
        <ActionBarCase
          {...args}
          title="Bar wider than the visible width"
          width="w-[320px]"
          actions={['Archive', 'Export', 'Delete']}
        />
      </I18nProvider>
    </Stack>
  ),
});

const barOf = (table: HTMLElement) => {
  // Each bar renders after its own table, inside the same panel.
  const bar = table
    .closest('[data-panel]')!
    .querySelector<HTMLElement>('[data-actionbar]');
  expect(bar).not.toBeNull();
  return bar!;
};

// What the reader sees of a box: inside its borders and without a scrollbar,
// which is what the bar centres in. 1px absorbs subpixel rounding.
const expectCentredIn = (bar: HTMLElement, area: HTMLElement) => {
  const box = bar.getBoundingClientRect();
  const left = area.getBoundingClientRect().left + area.clientLeft;
  const right = left + area.clientWidth;

  expect(box.left).toBeGreaterThanOrEqual(left - 1);
  expect(box.right).toBeLessThanOrEqual(right + 1);
  expect(
    Math.abs(box.left + box.width / 2 - (left + right) / 2)
  ).toBeLessThanOrEqual(1);
};

const scrollAreaOf = (table: HTMLElement) =>
  waitFor(() => {
    const el = table.closest<HTMLElement>('[data-scrolls]');
    expect(el).not.toBeNull();
    return el!;
  });

ActionBarWhileScrolling.test(
  'Centres the action bar on a table that fits',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas }) => {
    const table = canvas.getByRole('grid', { name: 'Fits' });
    const bar = await waitFor(() => barOf(table));

    expect(table.closest('[data-scrolls]')).toBeNull();
    await waitFor(() => expectCentredIn(bar, table));
  }
);

ActionBarWhileScrolling.test(
  'Centres the action bar in the visible width while the table scrolls',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas, step }) => {
    await step('at the start of the scroll', async () => {
      const table = canvas.getByRole('grid', { name: 'Scrolls, at the start' });
      const scroll = await scrollAreaOf(table);
      const bar = await waitFor(() => barOf(table));

      expect(scroll.scrollWidth).toBeGreaterThan(scroll.clientWidth);
      expect(scroll.scrollLeft).toBe(0);
      await waitFor(() => expectCentredIn(bar, scroll));
    });

    await step('at the end of the scroll', async () => {
      const table = canvas.getByRole('grid', { name: 'Scrolls, at the end' });
      const scroll = await scrollAreaOf(table);
      const bar = await waitFor(() => barOf(table));

      // The story scrolls this one to the end itself.
      await waitFor(() =>
        expect(scroll.scrollLeft + scroll.clientWidth).toBeGreaterThanOrEqual(
          scroll.scrollWidth - 1
        )
      );
      await waitFor(() => expectCentredIn(bar, scroll));
    });
  }
);

ActionBarWhileScrolling.test(
  'Centres the action bar right to left too',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas, step }) => {
    const table = canvas.getByRole('grid', { name: 'Scrolls, right to left' });
    const scroll = await scrollAreaOf(table);
    const bar = await waitFor(() => barOf(table));

    await step('at the start of the scroll', async () => {
      await waitFor(() => expectCentredIn(bar, scroll));
    });

    await step('at the end of the scroll', async () => {
      // Right to left, scrolling toward the end runs negative.
      scroll.scrollLeft = -scroll.scrollWidth;
      await waitFor(() => expect(scroll.scrollLeft).toBeLessThan(0));
      await waitFor(() => expectCentredIn(bar, scroll));
    });
  }
);

ActionBarWhileScrolling.test(
  'Keeps a bar wider than the visible width inside it',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas }) => {
    const table = canvas.getByRole('grid', {
      name: 'Bar wider than the visible width',
    });
    const scroll = await scrollAreaOf(table);
    const bar = await waitFor(() => barOf(table));

    await waitFor(() => expectCentredIn(bar, scroll));
    // Its content stays clear of the edge fade on both sides. Without
    // scroll-driven animations there is no fade to stay clear of.
    const fade = CSS.supports('animation-timeline: scroll()')
      ? parseFloat(
          getComputedStyle(scroll).getPropertyValue('--sc-mask-width')
        ) * parseFloat(getComputedStyle(document.documentElement).fontSize)
      : 0;
    const padding = parseFloat(getComputedStyle(bar).paddingInlineStart);
    const barRect = bar.getBoundingClientRect();
    const areaLeft = scroll.getBoundingClientRect().left + scroll.clientLeft;
    expect(barRect.left + padding - areaLeft).toBeGreaterThanOrEqual(fade - 1);
    expect(
      areaLeft + scroll.clientWidth - (barRect.right - padding)
    ).toBeGreaterThanOrEqual(fade - 1);
    // The actions it can't show scroll inside the bar instead.
    const toolbar = within(bar).getByRole('toolbar');
    expect(toolbar.scrollWidth).toBeGreaterThan(toolbar.clientWidth);
    // The first one shows in full, so the reader can tell there are actions.
    const view = toolbar.getBoundingClientRect();
    const first = within(toolbar)
      .getByRole('button', { name: 'Archive' })
      .getBoundingClientRect();
    expect(first.left).toBeGreaterThanOrEqual(view.left - 1);
    expect(first.right).toBeLessThanOrEqual(view.right + 1);
  }
);

/**
 * A long table in a narrow box with a fixed height, so it scrolls both ways.
 * Which box scrolls on which axis depends on who holds the height. A box that
 * only scrolls vertically leaves the sideways scroll to the table, which fades
 * its edge and puts its scrollbar under the last row, while the box's own
 * scrollbar runs down the side. A `Scrollable` scrolls both axes itself, so
 * both scrollbars and their corner share one box and the table adds no fade.
 */
export const ScrollsBothWays = meta.story({
  parameters: { surface: false },
  render: args => (
    <Stack space={6}>
      <div className="h-80 w-[320px] overflow-y-auto">
        <Panel>
          <Panel.Header>
            <Title>Fixed height</Title>
          </Panel.Header>
          <Panel.Content bleed>
            <OrganizersTable
              aria-label="Organizers in a fixed-height box"
              rows={20}
              {...args}
            />
          </Panel.Content>
        </Panel>
      </div>
      <div className="w-[320px]">
        <Panel>
          <Panel.Header>
            <Title>Scrollable</Title>
          </Panel.Header>
          <Panel.Content bleed>
            <Scrollable height="320px">
              <OrganizersTable
                aria-label="Organizers in a Scrollable"
                rows={20}
                {...args}
              />
            </Scrollable>
          </Panel.Content>
        </Panel>
      </div>
    </Stack>
  ),
});

/**
 * Regression story for the scroll guard. `DialogContent` scrolls vertically,
 * and CSS computes its `overflow-x` to `auto` along with it, so a guard that
 * read the style alone took the dialog for a sideways scroll area and left the
 * table to overflow the panel, which is the bug this ticket is about.
 */
export const InsideDialog = meta.story({
  tags: ['component-test'],
  parameters: { surface: false },
  render: args => (
    <Dialog.Trigger>
      <Button variant="primary">Open</Button>
      <Dialog size="xsmall" closeButton>
        <Dialog.Title>Organizers</Dialog.Title>
        <Dialog.Content>
          <Panel>
            <Panel.Content bleed>
              <Table aria-label="Organizers in a dialog" {...args}>
                {/* 600px of columns in a 480px dialog, so the table has to
                    take the overflow somewhere. */}
                <Table.Header>
                  <Table.Column rowHeader minWidth={160}>
                    Name
                  </Table.Column>
                  <Table.Column minWidth={140}>City</Table.Column>
                  <Table.Column minWidth={180}>Email</Table.Column>
                  <Table.Column minWidth={120}>Role</Table.Column>
                </Table.Header>
                <Table.Body>
                  {[1, 2, 3].map(id => (
                    <Table.Row key={id}>
                      <Table.Cell>{`Organizer ${id}`}</Table.Cell>
                      <Table.Cell>Freiburg im Breisgau</Table.Cell>
                      <Table.Cell>{`contact${id}@example.com`}</Table.Cell>
                      <Table.Cell>Owner</Table.Cell>
                    </Table.Row>
                  ))}
                </Table.Body>
              </Table>
            </Panel.Content>
          </Panel>
        </Dialog.Content>
      </Dialog>
    </Dialog.Trigger>
  ),
});

InsideDialog.test(
  'Scrolls inside the panel rather than sliding the dialog sideways',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas, userEvent, step }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Open' }));

    const table = await waitFor(() =>
      canvas.getByRole('grid', { name: 'Organizers in a dialog' })
    );
    const panel = table.closest<HTMLElement>('[data-panel]')!;

    await step('the Table takes the overflow itself', async () => {
      // The dialog reports `overflow-x: auto` without being a sideways scroll
      // area, so the table cannot hand its overflow over to it.
      await waitFor(() =>
        expect(table.closest('[data-scrolls]')).not.toBeNull()
      );
    });

    await step('nothing paints across the panel', () => {
      const scroll = table.closest<HTMLElement>('[data-scrolls]')!;

      expect(scroll.scrollWidth).toBeGreaterThan(scroll.clientWidth);
      expect(scroll.getBoundingClientRect().right).toBeLessThanOrEqual(
        // 1px absorbs subpixel rounding.
        panel.getBoundingClientRect().right + 1
      );
    });
  }
);

export const Links = meta.story({
  tags: ['component-test'],
  render: args => {
    const websites = [
      {
        name: 'Marigold',
        url: '#marigold',
        description: 'Design System & Component Library',
      },
      {
        name: 'Reservix',
        url: '#reservix',
        description: 'Ticketing Platform',
      },
      {
        name: 'ADticket',
        url: '#adticket',
        description: 'Event Ticketing Service',
      },
    ];

    return (
      <Table aria-label="Table with links" {...args}>
        <Table.Header>
          <Table.Column rowHeader>Name</Table.Column>
          <Table.Column>Description</Table.Column>
        </Table.Header>
        <Table.Body>
          {websites.map(site => (
            <Table.Row key={site.name} href={site.url}>
              <Table.Cell textValue={site.name}>
                <Text weight="medium">{site.name}</Text>
              </Table.Cell>
              <Table.Cell>{site.description}</Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table>
    );
  },
});

Links.test(
  'Renders rows as links with descriptions',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas, step }) => {
    await step('Verify table with links renders', async () => {
      expect(canvas.getByText('Marigold')).toBeInTheDocument();
      expect(canvas.getByText('Reservix')).toBeInTheDocument();
      expect(canvas.getByText('ADticket')).toBeInTheDocument();
    });

    await step('Verify row has link attribute', async () => {
      const marigoldRow = canvas.getByText('Marigold').closest('tr');
      expect(marigoldRow).toBeInTheDocument();
    });

    await step('Verify descriptions are displayed', async () => {
      expect(
        canvas.getByText('Design System & Component Library')
      ).toBeInTheDocument();
      expect(canvas.getByText('Ticketing Platform')).toBeInTheDocument();
      expect(canvas.getByText('Event Ticketing Service')).toBeInTheDocument();
    });
  }
);

export const DragAndDrop = meta.story({
  tags: ['component-test'],
  args: {
    selectionMode: 'multiple',
  },
  render: function Render(args) {
    const list = useListData({
      initialItems: users.slice(0, 5).map((user, index) => ({
        id: index + 1,
        name: user.name,
        email: user.email,
        location: user.location,
      })),
    });

    const { dragAndDropHooks } = useDragAndDrop({
      renderDropIndicator: Table.renderDropIndicator,
      renderDragPreview: Table.renderDragPreview,
      getItems: keys =>
        [...keys].map(key => ({
          'text/plain': list.getItem(key)!.name,
        })),
      onReorder(e) {
        if (e.target.dropPosition === 'before') {
          list.moveBefore(e.target.key, e.keys);
          return;
        }
        if (e.target.dropPosition === 'after') {
          list.moveAfter(e.target.key, e.keys);
          return;
        }
      },
    });

    return (
      <I18nProvider locale="en">
        <Table
          aria-label="Reorderable files"
          dragAndDropHooks={dragAndDropHooks}
          {...args}
        >
          <Table.Header>
            <Table.Column rowHeader>Name</Table.Column>
            <Table.Column>Email</Table.Column>
            <Table.Column>Location</Table.Column>
          </Table.Header>
          <Table.Body items={list.items}>
            {item => (
              <Table.Row textValue={item.name}>
                <Table.Cell>{item.name}</Table.Cell>
                <Table.Cell>{item.email}</Table.Cell>
                <Table.Cell>{item.location}</Table.Cell>
              </Table.Row>
            )}
          </Table.Body>
        </Table>
      </I18nProvider>
    );
  },
});

DragAndDrop.test(
  'Renders draggable rows in their initial order',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas, step }) => {
    await step('Verify table with drag and drop renders', async () => {
      const table = canvas.getByRole('grid');
      expect(table).toBeInTheDocument();
      expect(canvas.getByText('Hans Müller')).toBeInTheDocument();
      expect(canvas.getByText('Fritz Schneider')).toBeInTheDocument();
    });

    await step('Verify initial order of items', async () => {
      const rows = canvas.getAllByRole('row');
      expect(within(rows[1]).getByText('Hans Müller')).toBeInTheDocument();
      expect(within(rows[2]).getByText('Fritz Schneider')).toBeInTheDocument();
      expect(within(rows[3]).getByText('Klaus Becker')).toBeInTheDocument();
      expect(within(rows[4]).getByText('Helga Fischer')).toBeInTheDocument();
      expect(within(rows[5]).getByText('Ursula Weber')).toBeInTheDocument();
    });

    await step('Verify rows are draggable', async () => {
      // React Aria wires up drag and drop in an effect after mount, so the
      // `draggable` attribute appears asynchronously. Wait for it instead of
      // asserting synchronously, otherwise re-runs race the effect.
      await waitFor(() => {
        const firstRow = canvas.getByText('Hans Müller').closest('tr');
        expect(firstRow).toHaveAttribute('draggable', 'true');
      });
    });

    await step('Verify drop indicator has correct styling', async () => {
      // Drop indicators are created dynamically during drag operations
      // We verify the renderDropIndicator function is being used
      const table = canvas.getByRole('grid');
      expect(table).toBeInTheDocument();
    });
  }
);

DragAndDrop.test(
  'Aligns the injected drag-handle cell with the other cells',
  {
    parameters: { chromatic: { disableSnapshot: true } },
    args: { alignY: 'top' },
    // The story's rows are one line tall, where a handle centered on the cell
    // and one centered on the text line land in the same place. A taller
    // neighbour tells them apart.
    render: function Render(args) {
      const { dragAndDropHooks } = useDragAndDrop({
        getItems: () => [{ 'text/plain': 'Short' }],
      });

      return (
        <I18nProvider locale="en">
          <Table
            aria-label="Draggable row next to a tall cell"
            dragAndDropHooks={dragAndDropHooks}
            {...args}
          >
            <Table.Header>
              <Table.Column rowHeader>Item</Table.Column>
              <Table.Column>Description</Table.Column>
            </Table.Header>
            <Table.Body>
              <Table.Row textValue="Short">
                <Table.Cell>Short</Table.Cell>
                <Table.Cell>
                  <div className="h-20">Tall cell content</div>
                </Table.Cell>
              </Table.Row>
            </Table.Body>
          </Table>
        </I18nProvider>
      );
    },
  },
  async ({ canvas }) => {
    const [, firstRow] = canvas.getAllByRole('row');
    const [dragHandleCell] = within(firstRow).getAllByRole('gridcell');

    await expect(getComputedStyle(dragHandleCell).verticalAlign).toBe('top');
    await expectOnTextLine(
      within(firstRow).getByRole('button', { name: /drag/i }),
      firstRow
    );
  }
);

DragAndDrop.test(
  'Reorders rows with keyboard drag and drop',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas, userEvent, step }) => {
    // Because selection is enabled, React Aria adds a focusable drag affordance
    // ("Drag …" button) to each row for keyboard drag and drop.
    const firstRow = canvas.getByText('Hans Müller').closest('tr')!;
    const dragHandle = within(firstRow).getByRole('button', { name: /drag/i });

    await step('Pick up the first row (Hans Müller)', async () => {
      // Reach the handle by keyboard: Tab lands on the first row, ArrowRight
      // on its drag button. A programmatic `focus()` leaves React Aria's
      // interaction modality unset, so Enter selects the row instead of
      // starting the drag, unless an earlier test happened to set it.
      await userEvent.tab();
      await userEvent.keyboard('{ArrowRight}');
      await expect(dragHandle).toHaveFocus();

      // Enter starts the keyboard drag and moves focus straight to a drop
      // indicator inside the collection (Tab would leave drop navigation).
      await userEvent.keyboard('{Enter}');
    });

    await step('Drop it between Fritz Schneider and Klaus Becker', async () => {
      // Move to the topmost drop position, then arrow down until the focused
      // indicator targets the slot between Fritz and Klaus, and drop.
      for (let i = 0; i < 6; i++) {
        await userEvent.keyboard('{ArrowUp}');
      }

      const target = /Fritz Schneider[\s\S]*Klaus Becker/i;
      let dropped = false;

      for (let i = 0; i < 8; i++) {
        const label = document.activeElement?.getAttribute('aria-label') ?? '';

        if (target.test(label)) {
          await userEvent.keyboard('{Enter}');
          dropped = true;
          break;
        }
        await userEvent.keyboard('{ArrowDown}');
      }

      expect(dropped).toBe(true);
    });

    await step('Verify Hans Müller moved after Fritz Schneider', async () => {
      await waitFor(() => {
        const rows = canvas.getAllByRole('row');
        expect(
          within(rows[1]).getByText('Fritz Schneider')
        ).toBeInTheDocument();
        expect(within(rows[2]).getByText('Hans Müller')).toBeInTheDocument();
        expect(within(rows[3]).getByText('Klaus Becker')).toBeInTheDocument();
      });
    });
  }
);

export const AllowTextSelection = meta.story({
  tags: ['component-test'],
  parameters: { chromatic: { disableSnapshot: true } },
  args: {
    selectionMode: 'multiple',
  },
  render: function Render(args) {
    const [allowTextSelection, setAllowTextSelection] = useState(false);

    return (
      <Stack space={3}>
        <Switch
          label="Allow Text Selection"
          selected={allowTextSelection}
          onChange={setAllowTextSelection}
        />

        <Table
          key={String(allowTextSelection)}
          aria-label="Table demonstrating allowTextSelection prop"
          {...args}
          allowTextSelection={allowTextSelection}
        >
          <Table.Header>
            <Table.Column rowHeader>Name</Table.Column>
            <Table.Column>Email</Table.Column>
            <Table.Column>Location</Table.Column>
            <Table.Column>Status</Table.Column>
          </Table.Header>
          <Table.Body>
            {users.slice(0, 3).map(user => (
              <Table.Row key={user.email}>
                <Table.Cell>{user.name}</Table.Cell>
                <Table.Cell>{user.email}</Table.Cell>
                <Table.Cell>{user.location}</Table.Cell>
                <Table.Cell>
                  <Badge>{user.status}</Badge>
                </Table.Cell>
              </Table.Row>
            ))}
          </Table.Body>
        </Table>
      </Stack>
    );
  },
});

AllowTextSelection.test(
  'Toggles text selection behavior',
  { parameters: { chromatic: { disableSnapshot: false } } },
  async ({ canvas, userEvent, step }) => {
    const cell = canvas.getByText('Hans Müller');

    await step(
      'Verify that clicking on cell text, when allowTextSelection is false, does select the row instead',
      async () => {
        await userEvent.click(cell);

        const selection = window.getSelection();
        expect(selection?.toString()).toBe('');

        // Verify the row is selected by checking the checkbox in Hans Müller's row
        const hansRow = cell.closest('tr');
        const checkbox = hansRow?.querySelector('input[type="checkbox"]');
        expect(checkbox).toBeChecked();
      }
    );

    await step('Enable text selection via toggle', async () => {
      const switchElement = canvas.getByLabelText('Allow Text Selection');
      await userEvent.click(switchElement);
    });

    await step('Try to select text in a cell', async () => {
      // Wait for the component to re-render with allowTextSelection=true
      await waitFor(() => {
        const cellElement = canvas.getByText('Hans Müller');
        const wrapper = cellElement.parentElement;
        expect(wrapper).toHaveAttribute('tabindex', '-1');
      });

      // Get the cell element fresh after the re-render
      const cellAfterToggle = canvas.getByText('Hans Müller');
      await userEvent.tripleClick(cellAfterToggle);

      await waitFor(() => {
        const selection = window.getSelection();
        expect(selection?.toString()).toBe('Hans Müller');
      });
    });
  }
);

export const EditableCell = meta.story({
  tags: ['component-test'],
  parameters: { chromatic: { disableSnapshot: true } },
  render: function Render(args) {
    const [data, setData] = useState(users.slice(0, 5).map(u => ({ ...u })));

    const handleSubmit = (
      index: number,
      e: React.FormEvent<HTMLFormElement>
    ) => {
      const formData = new FormData(e.currentTarget);
      setData(prev => {
        const next = [...prev];
        next[index] = {
          ...next[index],
          name: (formData.get('name') as string) || next[index].name,
          email: (formData.get('email') as string) || next[index].email,
          status: (formData.get('status') as string) || next[index].status,
          balance: formData.has('balance')
            ? Number(formData.get('balance'))
            : next[index].balance,
        };
        return next;
      });
    };

    return (
      <I18nProvider locale="en">
        <Table aria-label="Editable table" {...args}>
          <Table.Header>
            <Table.Column rowHeader>Name</Table.Column>
            <Table.Column>Email</Table.Column>
            <Table.Column>Location</Table.Column>
            <Table.Column>Status</Table.Column>
            <Table.Column alignX="right">Balance</Table.Column>
          </Table.Header>
          <Table.Body>
            {data.map((user, i) => (
              <Table.Row key={user.email}>
                <Table.EditableCell
                  field={
                    <TextField
                      aria-label="Name"
                      name="name"
                      defaultValue={user.name}
                    />
                  }
                  onSubmit={e => handleSubmit(i, e)}
                >
                  {user.name}
                </Table.EditableCell>
                <Table.EditableCell
                  field={
                    <TextField
                      aria-label="Email"
                      name="email"
                      defaultValue={user.email}
                    />
                  }
                  onSubmit={e => handleSubmit(i, e)}
                >
                  {user.email}
                </Table.EditableCell>
                <Table.Cell>{user.location}</Table.Cell>
                <Table.EditableCell
                  field={
                    <Select
                      aria-label="Status"
                      name="status"
                      defaultValue={user.status}
                    >
                      <Select.Option id="active">active</Select.Option>
                      <Select.Option id="inactive">inactive</Select.Option>
                      <Select.Option id="suspended">suspended</Select.Option>
                    </Select>
                  }
                  onSubmit={e => handleSubmit(i, e)}
                >
                  <Badge>{user.status}</Badge>
                </Table.EditableCell>
                <Table.EditableCell
                  alignX="right"
                  field={
                    <NumberField
                      aria-label="Balance"
                      name="balance"
                      defaultValue={user.balance}
                      formatOptions={{
                        style: 'currency',
                        currency: 'EUR',
                      }}
                      hideStepper
                    />
                  }
                  onSubmit={e => handleSubmit(i, e)}
                >
                  <NumericFormat
                    value={user.balance}
                    style="currency"
                    currency="EUR"
                  />
                </Table.EditableCell>
              </Table.Row>
            ))}
          </Table.Body>
        </Table>
      </I18nProvider>
    );
  },
});

EditableCell.test(
  'Type to select finds a row by its editable cell',
  async ({ canvas, userEvent, step }) => {
    // The row header here is itself editable, so the row's name has to come off
    // `Table.EditableCell`.
    const rowOf = (name: string) =>
      canvas.getByRole('row', { name: new RegExp(name) });

    await step('Focus the first row', async () => {
      await userEvent.click(rowOf('Hans Müller'));
      await expect(rowOf('Hans Müller')).toHaveFocus();
    });

    await step('Typing moves focus to the matching row', async () => {
      await userEvent.keyboard('U');
      await expect(rowOf('Ursula Weber')).toHaveFocus();
    });
  }
);

EditableCell.test(
  'Edits, saves and cancels editable cells',
  async ({ canvas, userEvent, step }) => {
    const editButtons = canvas.getAllByLabelText('Edit');

    await step('Open editor, verify focus and text selection', async () => {
      await userEvent.click(editButtons[0]);

      await waitFor(() => {
        expect(canvas.getByLabelText('Name')).toBeInTheDocument();
      });

      const nameInput = canvas.getByLabelText('Name') as HTMLInputElement;
      expect(nameInput).toHaveFocus();
      expect(nameInput.selectionStart).toBe(0);
      expect(nameInput.selectionEnd).toBe(nameInput.value.length);
    });

    await step('Cancel closes editor without saving', async () => {
      const cancelButton = canvas.getByRole('button', { name: 'Cancel' });
      await userEvent.click(cancelButton);

      await waitFor(() => {
        expect(canvas.queryByLabelText('Name')).not.toBeInTheDocument();
      });

      expect(canvas.getByText('Hans Müller')).toBeInTheDocument();
    });

    await step('Edit and save cell value', async () => {
      await userEvent.click(editButtons[0]);

      await waitFor(() => {
        expect(canvas.getByLabelText('Name')).toBeInTheDocument();
      });

      const nameInput = canvas.getByLabelText('Name');
      await userEvent.clear(nameInput);
      await userEvent.type(nameInput, 'New Name');

      const saveButton = canvas.getByRole('button', { name: 'Save' });
      await userEvent.click(saveButton);

      await waitFor(() => {
        expect(canvas.getByText('New Name')).toBeInTheDocument();
      });
    });

    await step('Cancel after editing does not save changes', async () => {
      await userEvent.click(editButtons[0]);

      await waitFor(() => {
        expect(canvas.getByLabelText('Name')).toBeInTheDocument();
      });

      const nameInput = canvas.getByLabelText('Name');
      await userEvent.clear(nameInput);
      await userEvent.type(nameInput, 'Should Not Save');

      const cancelButton = canvas.getByRole('button', { name: 'Cancel' });
      await userEvent.click(cancelButton);

      await waitFor(() => {
        expect(canvas.queryByLabelText('Name')).not.toBeInTheDocument();
      });

      expect(canvas.queryByText('Should Not Save')).not.toBeInTheDocument();
      expect(canvas.getByText('New Name')).toBeInTheDocument();
    });

    await step('Email field has focus and text selection', async () => {
      await userEvent.click(editButtons[1]);

      await waitFor(() => {
        expect(canvas.getByLabelText('Email')).toBeInTheDocument();
      });

      const emailInput = canvas.getByLabelText('Email') as HTMLInputElement;
      expect(emailInput).toHaveFocus();
      expect(emailInput.selectionStart).toBe(0);
      expect(emailInput.selectionEnd).toBe(emailInput.value.length);

      const cancelButton = canvas.getByRole('button', { name: 'Cancel' });
      await userEvent.click(cancelButton);

      await waitFor(() => {
        expect(canvas.queryByLabelText('Email')).not.toBeInTheDocument();
      });
    });

    await step('Save then cancel cycle resets correctly', async () => {
      await userEvent.click(editButtons[0]);
      await waitFor(() => {
        expect(canvas.getByLabelText('Name')).toBeInTheDocument();
      });

      const saveButton = canvas.getByRole('button', { name: 'Save' });
      await userEvent.click(saveButton);

      await waitFor(() => {
        expect(canvas.queryByLabelText('Name')).not.toBeInTheDocument();
      });

      await userEvent.click(editButtons[0]);
      await waitFor(() => {
        expect(canvas.getByLabelText('Name')).toBeInTheDocument();
      });

      const cancelButton = canvas.getByRole('button', { name: 'Cancel' });
      await userEvent.click(cancelButton);

      await waitFor(() => {
        expect(canvas.queryByLabelText('Name')).not.toBeInTheDocument();
      });
    });
  }
);

// Keep the snapshot so Chromatic captures the open inline editor.
EditableCell.test(
  'Opens the editor with an edited value',
  { parameters: { chromatic: { disableSnapshot: false } } },
  async ({ canvas, userEvent, step }) => {
    await step('Open the first cell editor and change its value', async () => {
      const editButtons = canvas.getAllByLabelText('Edit');
      await userEvent.click(editButtons[0]);

      await waitFor(() => {
        expect(canvas.getByLabelText('Name')).toBeInTheDocument();
      });

      const nameInput = canvas.getByLabelText('Name');
      await userEvent.clear(nameInput);
      await userEvent.type(nameInput, 'Edited Name');

      // Leave the editor open so the snapshot captures the inline editing state.
      expect(nameInput).toHaveValue('Edited Name');
      expect(canvas.getByRole('button', { name: 'Save' })).toBeVisible();
      expect(canvas.getByRole('button', { name: 'Cancel' })).toBeVisible();
    });
  }
);

export const DynamicColumnsAndRows = meta.story({
  tags: ['component-test'],
  parameters: { chromatic: { disableSnapshot: true } },
  render: function Render(args) {
    const columns = [
      { name: 'Name', id: 'name', rowHeader: true },
      { name: 'Email', id: 'email', rowHeader: false },
      { name: 'Handle', id: 'handle', rowHeader: false },
      { name: 'Location', id: 'location', rowHeader: false },
      { name: 'Status', id: 'status', rowHeader: false },
    ] as const;

    const [showColumns, setShowColumns] = useState([
      'name',
      'email',
      'handle',
      'location',
      'status',
    ]);
    const visibleColumns = columns.filter(column =>
      showColumns.includes(column.id)
    );

    const [rows, setRows] = useState(
      users.slice(0, 3).map((user, index) => ({ ...user, id: index + 1 }))
    );
    const [nextId, setNextId] = useState(4);

    const addRow = () => {
      const user = users[nextId % users.length];
      setRows(rows => [...rows, { ...user, id: nextId }]);
      setNextId(id => id + 1);
    };

    return (
      <Stack space={3}>
        <Checkbox.Group
          label="Show columns"
          value={showColumns}
          onChange={setShowColumns}
          orientation="horizontal"
        >
          <Checkbox value="location" label="Location" />
          <Checkbox value="handle" label="Handle" />
        </Checkbox.Group>

        <Table aria-label="Users" {...args}>
          <Table.Header columns={visibleColumns}>
            {column => (
              <Table.Column rowHeader={column.rowHeader} id={column.id}>
                {column.name}
              </Table.Column>
            )}
          </Table.Header>
          <Table.Body items={rows} dependencies={[visibleColumns]}>
            {item => (
              <Table.Row id={item.id} columns={visibleColumns}>
                {column => (
                  <Table.Cell>
                    {column.id === 'status' ? (
                      <Badge>{item[column.id]}</Badge>
                    ) : (
                      item[column.id]
                    )}
                  </Table.Cell>
                )}
              </Table.Row>
            )}
          </Table.Body>
        </Table>

        <div>
          <Button variant="primary" onPress={addRow}>
            Add row
          </Button>
        </div>
      </Stack>
    );
  },
});

DynamicColumnsAndRows.test(
  'Toggles columns and adds rows',
  async ({ canvas, userEvent, step }) => {
    await step('Verify initial columns are visible', async () => {
      expect(
        canvas.getByRole('columnheader', { name: 'Name' })
      ).toBeInTheDocument();
      expect(
        canvas.getByRole('columnheader', { name: 'Email' })
      ).toBeInTheDocument();
      expect(
        canvas.getByRole('columnheader', { name: 'Handle' })
      ).toBeInTheDocument();
      expect(
        canvas.getByRole('columnheader', { name: 'Location' })
      ).toBeInTheDocument();
      expect(
        canvas.getByRole('columnheader', { name: 'Status' })
      ).toBeInTheDocument();
    });

    await step('Verify initial rows are rendered', async () => {
      expect(canvas.getByText('Hans Müller')).toBeInTheDocument();
      expect(canvas.getByText('Fritz Schneider')).toBeInTheDocument();
      expect(canvas.getByText('Klaus Becker')).toBeInTheDocument();
    });

    await step('Toggle Location column off', async () => {
      const locationCheckbox = canvas.getByLabelText('Location');
      await userEvent.click(locationCheckbox);
    });

    await step('Verify Location column is hidden', async () => {
      await waitFor(() => {
        const headers = canvas.getAllByRole('columnheader');
        expect(headers).toHaveLength(4);
        expect(
          canvas.queryByRole('columnheader', { name: 'Location' })
        ).not.toBeInTheDocument();
      });
    });

    await step('Toggle Location column back on', async () => {
      const locationCheckbox = canvas.getByLabelText('Location');
      await userEvent.click(locationCheckbox);
    });

    await step('Verify Location column is visible again', async () => {
      await waitFor(() => {
        expect(
          canvas.getByRole('columnheader', { name: 'Location' })
        ).toBeInTheDocument();
      });
    });

    await step('Toggle Handle column off', async () => {
      const handleCheckbox = canvas.getByLabelText('Handle');
      await userEvent.click(handleCheckbox);
    });

    await step('Verify Handle column is hidden', async () => {
      await waitFor(() => {
        const headers = canvas.getAllByRole('columnheader');
        expect(headers).toHaveLength(4);
        expect(
          canvas.queryByRole('columnheader', { name: 'Handle' })
        ).not.toBeInTheDocument();
      });
    });

    await step('Add a new row', async () => {
      const addButton = canvas.getByRole('button', { name: 'Add row' });
      await userEvent.click(addButton);
    });

    await step('Verify new row is added', async () => {
      await waitFor(() => {
        const rows = canvas.getAllByRole('row');
        // 3 initial users + 1 header row + 1 new user = 5 rows
        expect(rows).toHaveLength(5);
      });
    });

    await step('Add another row', async () => {
      const addButton = canvas.getByRole('button', { name: 'Add row' });
      await userEvent.click(addButton);
    });

    await step('Verify second new row is added', async () => {
      await waitFor(() => {
        const rows = canvas.getAllByRole('row');
        expect(rows).toHaveLength(6);
      });
    });
  }
);

/* ================ STORIES FOR TESTING ================ */

export const CellOverrideTableTruncate = meta.story({
  parameters: { chromatic: { disableSnapshot: true } },
  tags: ['component-test'],
  args: {
    overflow: 'truncate',
  },
  render: args => (
    <Table aria-label="Table with truncate default" {...args}>
      <Table.Header>
        <Table.Column rowHeader>Inherit Truncate</Table.Column>
        <Table.Column>Override to Wrap</Table.Column>
      </Table.Header>
      <Table.Body>
        <Table.Row>
          <Table.Cell>
            Long text that inherits table truncate behavior
          </Table.Cell>
          <Table.Cell overflow="wrap">
            Long text with wrap override that should wrap
          </Table.Cell>
        </Table.Row>
      </Table.Body>
    </Table>
  ),
});

// Story already disables its snapshot, so the test case inherits that.
CellOverrideTableTruncate.test(
  'Inherits the table truncate default and overrides per cell',
  async ({ canvas, step }) => {
    await step('Verify first cell uses table default (truncate)', async () => {
      const cell = canvas.getByText(/truncate behavior/);
      expect(cell).toHaveClass('truncate');
    });

    await step('Verify second cell overrides to wrap', async () => {
      const cell = canvas.getByText(/wrap override/);
      expect(cell).toHaveClass('wrap-break-word');
      expect(cell).not.toHaveClass('truncate');
    });
  }
);

// Sharing the cell's edge isn't enough: a 16px control has to sit on the middle
// of the neighbouring text line, which is taller than the control.
const expectOnTextLine = async (control: Element, row: HTMLElement) => {
  const text = within(row).getByText('Short');
  const center = (el: Element) => {
    const { top, height } = el.getBoundingClientRect();
    return top + height / 2;
  };

  await expect(center(control)).toBeCloseTo(center(text), 0);
};

// The selection checkbox has no label text, so its label is exactly the box.
// Measuring the label keeps the check off Checkbox's inner markup.
const expectCheckboxOnTextLine = async (row: HTMLElement) => {
  const label = within(row).getByRole('checkbox').closest('label');

  await expect(label).not.toBeNull();
  await expectOnTextLine(label!, row);
};

export const VerticalAlignment = meta.story({
  tags: ['component-test'],
  args: {
    alignY: 'top',
  },
  render: args => (
    <Table aria-label="Table with vertical alignment" {...args}>
      <Table.Header>
        <Table.Column rowHeader>Item</Table.Column>
        <Table.Column>Description</Table.Column>
      </Table.Header>
      <Table.Body>
        <Table.Row>
          <Table.Cell>Short</Table.Cell>
          <Table.Cell>
            <div className="h-20">
              Tall cell content to demonstrate vertical alignment. The content
              in the first column will align to the top of this tall cell.
            </div>
          </Table.Cell>
        </Table.Row>
        <Table.Row>
          <Table.Cell>Override</Table.Cell>
          <Table.Cell>
            <div className="h-20">
              This row&apos;s first cell demonstrates table-level alignment.
            </div>
          </Table.Cell>
        </Table.Row>
      </Table.Body>
    </Table>
  ),
});

VerticalAlignment.test(
  'Aligns the injected selection cell with the other cells',
  // Keep the snapshot: it is the only baseline of a top-aligned checkbox.
  { args: { selectionMode: 'multiple' } },
  async ({ canvas }) => {
    const [, firstRow] = canvas.getAllByRole('row');
    const selectionCell = within(firstRow).getByRole('checkbox').closest('td')!;

    await expect(getComputedStyle(selectionCell).verticalAlign).toBe('top');
    await expectCheckboxOnTextLine(firstRow);
  }
);

VerticalAlignment.test(
  'Centers the selection checkbox on the text line with bottom alignment',
  {
    parameters: { chromatic: { disableSnapshot: true } },
    args: { selectionMode: 'multiple', alignY: 'bottom' },
  },
  async ({ canvas }) => {
    const [, firstRow] = canvas.getAllByRole('row');

    await expectCheckboxOnTextLine(firstRow);
  }
);

// Baseline is the case that relies on `lineBox`'s zero-width strut: without
// it the box has no text baseline and the checkbox sits 3px high.
VerticalAlignment.test(
  'Centers the selection checkbox on the text line with baseline alignment',
  {
    parameters: { chromatic: { disableSnapshot: true } },
    args: { selectionMode: 'multiple', alignY: 'baseline' },
  },
  async ({ canvas }) => {
    const [, firstRow] = canvas.getAllByRole('row');

    await expectCheckboxOnTextLine(firstRow);
  }
);

export const DragPreview = meta.story({
  tags: ['component-test'],
  render: () => {
    const singleItem = [{ 'text/plain': 'Single Item' }];
    const multipleItems = [
      { 'text/plain': 'Item 1' },
      { 'text/plain': 'Item 2' },
      { 'text/plain': 'Item 3' },
    ];
    const emptyTextItem = [{ 'text/plain': '' }];
    const noTextItem = [{ 'application/json': 'data' }];

    return (
      <I18nProvider locale="en">
        <Stack space={3} alignX="left">
          <div data-testid="single-item-preview">
            <Text weight="medium">Single item:</Text>
            <TableDragPreview items={singleItem} />
          </div>
          <div data-testid="multiple-items-preview">
            <Text weight="medium">Multiple items:</Text>
            <TableDragPreview items={multipleItems} />
          </div>
          <div data-testid="empty-text-preview">
            <Text weight="medium">Empty text/plain:</Text>
            <TableDragPreview items={emptyTextItem} />
          </div>
          <div data-testid="no-text-preview">
            <Text weight="medium">No text/plain property:</Text>
            <TableDragPreview items={noTextItem} />
          </div>
          <div data-testid="variant-size-preview">
            <Text weight="medium">With variant and size:</Text>
            <TableDragPreview
              items={multipleItems}
              variant="compact"
              size="small"
            />
          </div>
        </Stack>
      </I18nProvider>
    );
  },
});

DragPreview.test(
  'Renders drag previews with first item text and counts',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas, step }) => {
    await step('Verify single item renders with text and count', async () => {
      const section = canvas.getByTestId('single-item-preview');
      expect(within(section).getByText('Single Item')).toBeInTheDocument();
      expect(within(section).getByText('1')).toBeInTheDocument();
    });

    await step(
      'Verify multiple items show first item text and count',
      async () => {
        const section = canvas.getByTestId('multiple-items-preview');
        expect(within(section).getByText('Item 1')).toBeInTheDocument();
        expect(within(section).getByText('3')).toBeInTheDocument();
      }
    );

    await step('Verify empty text/plain shows fallback text', async () => {
      const section = canvas.getByTestId('empty-text-preview');
      expect(within(section).getByText('1')).toBeInTheDocument();
    });

    await step(
      'Verify no text/plain property shows fallback text',
      async () => {
        const section = canvas.getByTestId('no-text-preview');
        expect(within(section).getByText('Items')).toBeInTheDocument();
        expect(within(section).getByText('1')).toBeInTheDocument();
      }
    );

    await step('Verify variant and size props work', async () => {
      const section = canvas.getByTestId('variant-size-preview');
      expect(within(section).getByText('Item 1')).toBeInTheDocument();
      expect(within(section).getByText('3')).toBeInTheDocument();
    });
  }
);

export const ColumnAlignment = meta.story({
  tags: ['component-test'],
  render: args => (
    <Table aria-label="Column alignment" {...args}>
      <Table.Header>
        <Table.Column alignX="right">ID</Table.Column>
        <Table.Column alignX="center">Name</Table.Column>
        <Table.Column alignX="right">Balance</Table.Column>
      </Table.Header>
      <Table.Body>
        <Table.Row key="1">
          <Table.Cell>001</Table.Cell>
          <Table.Cell>Hans</Table.Cell>
          <Table.Cell>
            <NumericFormat style="currency" currency="EUR" value={1250.75} />
          </Table.Cell>
        </Table.Row>
        <Table.Row key="2">
          <Table.Cell>002</Table.Cell>
          <Table.Cell>Fritz</Table.Cell>
          <Table.Cell>
            <NumericFormat style="currency" currency="EUR" value={980.5} />
          </Table.Cell>
        </Table.Row>
      </Table.Body>
    </Table>
  ),
});

// Story already disables its snapshot, so the test case inherits that.
ColumnAlignment.test(
  'Inherits column alignment in cells',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas, step }) => {
    await step(
      'First column (index 0) inherits alignX from Column',
      async () => {
        const cells = canvas.getAllByRole('gridcell');
        const firstCellContent = cells[0].querySelector(
          '[data-cell-content]'
        ) as HTMLElement;

        expect(firstCellContent).toHaveClass('text-right');
      }
    );

    await step(
      'Second column (index 1) inherits alignX from Column',
      async () => {
        const cells = canvas.getAllByRole('gridcell');
        const secondCellContent = cells[1].querySelector(
          '[data-cell-content]'
        ) as HTMLElement;

        expect(secondCellContent).toHaveClass('text-center');
      }
    );
  }
);

export const FooterTotals = meta.story({
  render: args => {
    const totalBalance = users.reduce((sum, user) => sum + user.balance, 0);

    return (
      <Table aria-label="Users with totals" {...args}>
        <Table.Header>
          <Table.Column rowHeader>Name</Table.Column>
          <Table.Column>Email</Table.Column>
          <Table.Column>Location</Table.Column>
          <Table.Column>Status</Table.Column>
          <Table.Column alignX="right">Balance</Table.Column>
        </Table.Header>
        <Table.Body>
          {users.map(user => (
            <Table.Row key={user.email}>
              <Table.Cell>{user.name}</Table.Cell>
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
        <Table.Footer>
          <Table.Row>
            <Table.Cell colSpan={4}>Total</Table.Cell>
            <Table.Cell>
              <NumericFormat
                style="currency"
                currency="EUR"
                value={totalBalance}
              />
            </Table.Cell>
          </Table.Row>
        </Table.Footer>
      </Table>
    );
  },
});

export const StickyFooter = meta.story({
  tags: ['component-test'],
  parameters: { chromatic: { disableSnapshot: true } },
  render: args => {
    const totalBalance = users.reduce((sum, user) => sum + user.balance, 0);

    return (
      <Scrollable height="300px">
        <Table aria-label="Users with sticky totals" {...args}>
          <Table.Header>
            <Table.Column rowHeader>Name</Table.Column>
            <Table.Column>Email</Table.Column>
            <Table.Column>Location</Table.Column>
            <Table.Column>Status</Table.Column>
            <Table.Column alignX="right">Balance</Table.Column>
          </Table.Header>
          <Table.Body>
            {users.map(user => (
              <Table.Row key={user.email}>
                <Table.Cell>{user.name}</Table.Cell>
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
          <Table.Footer sticky>
            <Table.Row>
              <Table.Cell colSpan={4}>Total</Table.Cell>
              <Table.Cell>
                <NumericFormat
                  style="currency"
                  currency="EUR"
                  value={totalBalance}
                />
              </Table.Cell>
            </Table.Row>
          </Table.Footer>
        </Table>
      </Scrollable>
    );
  },
});

StickyFooter.test(
  'Keeps the footer sticky while scrolling',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas, step }) => {
    const scrollContainer = scrollerOf(canvas);

    await step('Footer sticks to the bottom of the scroll viewport', () => {
      const tfoot = canvas.getByText('Total').closest('tfoot') as HTMLElement;
      expect(tfoot).toHaveClass('sticky', 'bottom-0');

      const footerBottom = tfoot.getBoundingClientRect().bottom;
      const containerBottom = scrollContainer.getBoundingClientRect().bottom;
      expect(Math.abs(footerBottom - containerBottom)).toBeLessThan(5);
    });
  }
);

const DataEntryGridTable = (args: Partial<TableProps>) => (
  <Table aria-label="Data entry grid" {...args}>
    <Table.Header>
      <Table.Column rowHeader>Name</Table.Column>
      <Table.Column>Note</Table.Column>
      <Table.Column alignX="right">Balance</Table.Column>
    </Table.Header>
    <Table.Body>
      {users.slice(0, 3).map(user => (
        <Table.Row key={user.email}>
          <Table.Cell>{user.name}</Table.Cell>
          <Table.Cell>
            <TextField
              aria-label={`Note for ${user.name}`}
              defaultValue={user.name}
            />
          </Table.Cell>
          <Table.Cell>
            <NumberField
              aria-label={`Balance for ${user.name}`}
              defaultValue={user.balance}
              hideStepper
            />
          </Table.Cell>
        </Table.Row>
      ))}
    </Table.Body>
  </Table>
);

/**
 * Form controls in cells need `keyboardNavigationBehavior="tab"`, otherwise the
 * grid keeps the arrow keys and focus is pushed onto the row.
 */
export const DataEntryGrid = meta.story({
  tags: ['component-test'],
  parameters: { chromatic: { disableSnapshot: true } },
  args: {
    keyboardNavigationBehavior: 'tab',
    selectionMode: 'none',
  },
  render: args => <DataEntryGridTable {...args} />,
});

DataEntryGrid.test(
  'Keeps typing and caret movement inside cell fields, and Tab moves in and out of a cell',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas, userEvent, step }) => {
    const first = canvas.getByLabelText(
      `Note for ${users[0].name}`
    ) as HTMLInputElement;
    const balance = canvas.getByLabelText(`Balance for ${users[0].name}`);

    await step(
      'Typing edits the field instead of triggering typeahead',
      async () => {
        await userEvent.click(first);
        await userEvent.keyboard('Zulu');

        expect(document.activeElement).toBe(first);
        expect(first.value).toContain('Zulu');
      }
    );

    await step(
      'Arrow keys move the caret rather than leaving the field',
      async () => {
        first.setSelectionRange(first.value.length, first.value.length);
        const before = first.selectionStart as number;

        await userEvent.keyboard('{ArrowLeft}');

        expect(document.activeElement).toBe(first);
        expect(first.selectionStart).toBe(before - 1);
      }
    );

    await step('Home and End keep focus inside a text field', async () => {
      await userEvent.click(first);
      first.setSelectionRange(2, 2);

      await userEvent.keyboard('{Home}');
      expect(document.activeElement).toBe(first);
      expect(first.selectionStart).toBe(0);

      await userEvent.keyboard('{End}');
      expect(document.activeElement).toBe(first);
      expect(first.selectionStart).toBe(first.value.length);
    });

    await step('Shift+Tab steps back out onto the cell', async () => {
      await userEvent.keyboard('{Shift>}{Tab}{/Shift}');

      expect(document.activeElement).toHaveAttribute('role', 'gridcell');
    });

    await step('An arrow key then Tab reaches the next field', async () => {
      await userEvent.keyboard('{ArrowRight}');
      await userEvent.keyboard('{Tab}');

      expect(document.activeElement).toBe(balance);
    });

    // The field has no minValue or maxValue, so useSpinButton claims both keys
    // and they no-op. Focus is all there is to assert. Give the field a bound
    // and they start jumping the value while these assertions still pass.
    await step('Home and End keep focus inside a number field', async () => {
      await userEvent.keyboard('{Home}');
      expect(document.activeElement).toBe(balance);

      await userEvent.keyboard('{End}');
      expect(document.activeElement).toBe(balance);
    });

    // Tab inside a field leaving the table is not asserted: the runner moves
    // focus in DOM order instead of letting the grid handle the key, so it
    // reports the opposite. Verified by hand in Chromium and Firefox.
  }
);

/**
 * The same grid with no `keyboardNavigationBehavior`, so the arrow keys stay
 * with the grid. This is the keyboard trap the prop exists to avoid.
 */
export const DataEntryGridDefaultNavigation = meta.story({
  tags: ['component-test'],
  parameters: { chromatic: { disableSnapshot: true } },
  args: {
    selectionMode: 'none',
  },
  render: args => <DataEntryGridTable {...args} />,
});

// Pins the upstream default the docs rest on. Without this, a change to it would
// leave both callouts wrong while the rest of the suite stayed green.
DataEntryGridDefaultNavigation.test(
  'Defaults to arrow navigation, so an arrow key leaves the field',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas, userEvent, step }) => {
    const first = canvas.getByLabelText(
      `Note for ${users[0].name}`
    ) as HTMLInputElement;

    await step(
      'An arrow key navigates the grid instead of the caret',
      async () => {
        await userEvent.click(first);
        first.setSelectionRange(first.value.length, first.value.length);

        await userEvent.keyboard('{ArrowLeft}');

        // Focus does not just leave the field, it moves a cell to the left —
        // which here is the rowHeader column rather than a plain gridcell.
        expect(document.activeElement).not.toBe(first);
        expect(document.activeElement).toHaveAttribute('role', 'rowheader');
      }
    );

    // The other half of the Home/End row asserted in the DataEntryGrid test:
    // on the default, the key belongs to the grid rather than the caret.
    await step('Home leaves the field as well', async () => {
      await userEvent.click(first);
      first.setSelectionRange(2, 2);

      await userEvent.keyboard('{Home}');

      expect(document.activeElement).not.toBe(first);
    });

    // Unlike the TextField above, useSpinButton claims Home before the grid
    // sees it, so the number field keeps focus under arrow navigation too.
    await step('Home stays put in a number field', async () => {
      const balance = canvas.getByLabelText(`Balance for ${users[0].name}`);

      await userEvent.click(balance);

      await userEvent.keyboard('{Home}');

      expect(document.activeElement).toBe(balance);
    });
  }
);

/**
 * Row selection keeps working alongside always-on cell inputs, at the cost of
 * one extra tab stop per row.
 */
export const DataEntryGridWithSelection = meta.story({
  tags: ['component-test'],
  parameters: { chromatic: { disableSnapshot: true } },
  args: {
    keyboardNavigationBehavior: 'tab',
    selectionMode: 'multiple',
  },
  render: args => <DataEntryGridTable {...args} />,
});

// Named for what it asserts. The per-row tab stop is not covered, because Tab
// in this runner moves focus in DOM order instead of letting the grid handle it,
// the same limitation noted in the DataEntryGrid test above.
DataEntryGridWithSelection.test(
  'Row checkboxes render and toggle',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas, userEvent, step }) => {
    await step('Every row has a checkbox alongside the select-all', () => {
      // 3 rows + 1 select-all
      expect(canvas.getAllByRole('checkbox')).toHaveLength(4);
    });

    await step('A row checkbox still toggles', async () => {
      const rowCheckbox = canvas.getAllByRole('checkbox')[1];

      await userEvent.click(rowCheckbox);

      expect(rowCheckbox).toBeChecked();
    });
  }
);

/**
 * Always-on cell inputs and `<Table.EditableCell>` in one table. Both keep
 * working — the pattern docs discourage mixing them because it gives the user
 * two ways to edit, not because either one breaks.
 */
export const DataEntryGridWithEditableCell = meta.story({
  tags: ['component-test'],
  parameters: { chromatic: { disableSnapshot: true } },
  args: {
    keyboardNavigationBehavior: 'tab',
    selectionMode: 'none',
  },
  render: function Render(args) {
    const [data, setData] = useState(users.slice(0, 3).map(u => ({ ...u })));

    return (
      <Table aria-label="Mixed editing table" {...args}>
        <Table.Header>
          <Table.Column rowHeader>Name</Table.Column>
          <Table.Column>Note</Table.Column>
          <Table.Column>Status</Table.Column>
        </Table.Header>
        <Table.Body>
          {data.map((user, i) => (
            <Table.Row key={user.email}>
              <Table.Cell>{user.name}</Table.Cell>
              <Table.Cell>
                <TextField
                  aria-label={`Note for ${user.name}`}
                  defaultValue={user.name}
                />
              </Table.Cell>
              <Table.EditableCell
                field={
                  <TextField
                    aria-label="Status"
                    name="status"
                    defaultValue={user.status}
                  />
                }
                onSubmit={e => {
                  const value = new FormData(e.currentTarget).get(
                    'status'
                  ) as string;
                  setData(prev => {
                    const next = [...prev];
                    next[i] = { ...next[i], status: value || next[i].status };
                    return next;
                  });
                }}
              >
                {user.status}
              </Table.EditableCell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table>
    );
  },
});

// Closes DST-1687 open question 1, where the original probe was inconclusive.
DataEntryGridWithEditableCell.test(
  'An always-on input and an editable cell both work in one table',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas, userEvent, step }) => {
    const note = canvas.getByLabelText(
      `Note for ${users[0].name}`
    ) as HTMLInputElement;

    await step(
      'The always-on input keeps typing and caret movement',
      async () => {
        await userEvent.click(note);
        await userEvent.keyboard('Zulu');
        note.setSelectionRange(note.value.length, note.value.length);
        const before = note.selectionStart as number;

        await userEvent.keyboard('{ArrowLeft}');

        expect(document.activeElement).toBe(note);
        expect(note.value).toContain('Zulu');
        expect(note.selectionStart).toBe(before - 1);
      }
    );

    await step('The editable cell still opens its editor', async () => {
      await userEvent.click(canvas.getAllByLabelText('Edit')[0]);

      await waitFor(() => {
        expect(canvas.getByLabelText('Status')).toBeInTheDocument();
      });

      expect(canvas.getByLabelText('Status')).toHaveFocus();
    });

    await step('Saving the editor commits the new value', async () => {
      const status = canvas.getByLabelText('Status');
      await userEvent.clear(status);
      await userEvent.type(status, 'archived');

      await userEvent.click(canvas.getByRole('button', { name: 'Save' }));

      await waitFor(() => {
        expect(canvas.getByText('archived')).toBeInTheDocument();
      });
    });

    await step('The always-on input is unaffected by the edit', () => {
      expect(note.value).toContain('Zulu');
    });
  }
);

// Expandable rows (tree grid)
// ---------------
/**
 * Modelled on the TenantClearing case: a settlement run bundles several
 * individual clearings, each with its own clearing number, invoice number and
 * amount.
 */
interface SettlementRow {
  id: string;
  /** Only a settlement run has a label; a clearing is named by its id. */
  label?: string;
  invoice?: string;
  event?: string;
  total: number;
  children?: SettlementRow[];
}

const settlementRuns: SettlementRow[] = [
  {
    id: 'run-2026-07-01',
    label: 'Settlement run 1 Jul 2026',
    total: 12480.5,
    children: [
      {
        id: 'CLR-10231',
        invoice: 'INV-4711',
        event: 'Night market',
        total: 4200,
      },
      {
        id: 'CLR-10232',
        invoice: 'INV-4712',
        event: 'Summer party',
        total: 8280.5,
      },
    ],
  },
  {
    id: 'run-2026-06-01',
    label: 'Settlement run 1 Jun 2026',
    total: 5450,
    children: [
      {
        id: 'CLR-10188',
        invoice: 'INV-4655',
        event: 'Spring run',
        total: 3300,
      },
      {
        id: 'CLR-10189',
        invoice: 'INV-4656',
        event: 'Reading night',
        total: 1200,
      },
      {
        id: 'CLR-10190',
        invoice: 'INV-4657',
        event: 'Cinema night',
        total: 950,
      },
    ],
  },
  {
    id: 'CLR-10240',
    invoice: 'INV-4720',
    event: 'City tour',
    total: 990,
  },
];

const useReorderableSettlementRuns = () => {
  const list = useListData({ initialItems: settlementRuns });
  const { dragAndDropHooks } = useDragAndDrop({
    renderDropIndicator: Table.renderDropIndicator,
    renderDragPreview: Table.renderDragPreview,
    getItems: keys =>
      [...keys].map(key => ({
        'text/plain': String(list.getItem(key)?.label ?? key),
      })),
    onReorder(e) {
      if (e.target.dropPosition === 'before') {
        list.moveBefore(e.target.key, e.keys);
        return;
      }
      list.moveAfter(e.target.key, e.keys);
    },
  });

  return { list, dragAndDropHooks };
};

export const ExpandableRows = meta.story({
  tags: ['component-test'],
  args: { treeColumn: 'clearing' },
  render: args => (
    <Table aria-label="Clearings" {...args}>
      <Table.Header>
        <Table.Column id="clearing" rowHeader>
          Clearing no.
        </Table.Column>
        <Table.Column id="invoice">Invoice no.</Table.Column>
        <Table.Column id="event">Event</Table.Column>
        <Table.Column id="amount" alignX="right">
          Amount
        </Table.Column>
        {/* Fits "Total PDF" — a fixed column doesn't clip, it spills. */}
        <Table.Column id="actions" width={120} alignX="right">
          Actions
        </Table.Column>
      </Table.Header>
      <Table.Body>
        <Table.Row id="run-2026-07-01">
          <Table.Cell>Settlement run 1 Jul 2026</Table.Cell>
          <Table.Cell>
            <Badge>2 clearings</Badge>
          </Table.Cell>
          <Table.Cell>—</Table.Cell>
          <Table.Cell alignX="right">
            <NumericFormat style="currency" currency="EUR" value={12480.5} />
          </Table.Cell>
          <Table.Cell alignX="right">
            <Button variant="ghost" size="small">
              Total PDF
            </Button>
          </Table.Cell>

          <Table.Row id="CLR-10231">
            <Table.Cell>CLR-10231</Table.Cell>
            <Table.Cell>INV-4711</Table.Cell>
            <Table.Cell>Night market</Table.Cell>
            <Table.Cell alignX="right">
              <NumericFormat style="currency" currency="EUR" value={4200} />
            </Table.Cell>
            <Table.Cell alignX="right">
              <Button variant="ghost" size="small">
                PDF
              </Button>
            </Table.Cell>
          </Table.Row>
          <Table.Row id="CLR-10232">
            <Table.Cell>CLR-10232</Table.Cell>
            <Table.Cell>INV-4712</Table.Cell>
            <Table.Cell>Summer party</Table.Cell>
            <Table.Cell alignX="right">
              <NumericFormat style="currency" currency="EUR" value={8280.5} />
            </Table.Cell>
            <Table.Cell alignX="right">
              <Button variant="ghost" size="small">
                PDF
              </Button>
            </Table.Cell>
          </Table.Row>
        </Table.Row>

        <Table.Row id="CLR-10240">
          <Table.Cell>CLR-10240</Table.Cell>
          <Table.Cell>INV-4720</Table.Cell>
          <Table.Cell>City tour</Table.Cell>
          <Table.Cell alignX="right">
            <NumericFormat style="currency" currency="EUR" value={990} />
          </Table.Cell>
          <Table.Cell alignX="right">
            <Button variant="ghost" size="small">
              PDF
            </Button>
          </Table.Cell>
        </Table.Row>
      </Table.Body>
    </Table>
  ),
});

// React Aria labels the chevron "Expand"/"Collapse" plus the row's own label,
// so match on the action word rather than the whole accessible name.
const EXPAND_CONTROL = /expand|collapse/i;

const chevronOf = (row: HTMLElement) =>
  within(row).getByRole('button', { name: EXPAND_CONTROL });

const rowByName = (
  canvas: { getByText: (text: string) => HTMLElement },
  name: string
) => canvas.getByText(name).closest('tr')!;

ExpandableRows.test(
  'Expands and collapses a group row on click',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas, userEvent, step }) => {
    const group = rowByName(canvas, 'Settlement run 1 Jul 2026');

    await step('Groups start collapsed, so children are not rendered', () => {
      expect(group).toHaveAttribute('aria-expanded', 'false');
      expect(canvas.queryByText('CLR-10231')).not.toBeInTheDocument();
    });

    await step('Clicking the chevron reveals the child rows', async () => {
      await userEvent.click(chevronOf(group));

      expect(group).toHaveAttribute('aria-expanded', 'true');
      expect(canvas.getByText('CLR-10231')).toBeInTheDocument();
      expect(canvas.getByText('CLR-10232')).toBeInTheDocument();
    });

    await step('Child rows are real rows one level deeper', () => {
      expect(rowByName(canvas, 'CLR-10231')).toHaveAttribute('aria-level', '2');
      expect(rowByName(canvas, 'CLR-10231')).toHaveAttribute(
        'aria-posinset',
        '1'
      );
      expect(rowByName(canvas, 'CLR-10231')).toHaveAttribute(
        'aria-setsize',
        '2'
      );
    });

    await step(
      'Clicking again collapses and unmounts the children',
      async () => {
        await userEvent.click(chevronOf(group));

        expect(group).toHaveAttribute('aria-expanded', 'false');
        expect(canvas.queryByText('CLR-10231')).not.toBeInTheDocument();
      }
    );
  }
);

ExpandableRows.test(
  'Expands and collapses with the arrow keys',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas, userEvent, step }) => {
    const group = rowByName(canvas, 'Settlement run 1 Jul 2026');

    await step('Focus the group row', async () => {
      // Clicking lands on the cell; expansion keys act on the row, and
      // ArrowLeft from the first cell is how you step out to it.
      await userEvent.click(canvas.getByText('Settlement run 1 Jul 2026'));
      await userEvent.keyboard('{ArrowLeft}');

      expect(group).toHaveFocus();
    });

    await step('ArrowRight expands', async () => {
      await userEvent.keyboard('{ArrowRight}');

      expect(group).toHaveAttribute('aria-expanded', 'true');
    });

    await step('ArrowLeft collapses', async () => {
      await userEvent.keyboard('{ArrowLeft}');

      expect(group).toHaveAttribute('aria-expanded', 'false');
    });
  }
);

ExpandableRows.test(
  'Collapsing a child row moves focus to its group row',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas, userEvent, step }) => {
    const group = rowByName(canvas, 'Settlement run 1 Jul 2026');

    await step('Expand and focus a child row', async () => {
      await userEvent.click(chevronOf(group));
      await userEvent.click(canvas.getByText('CLR-10231'));
      // Step out of the cell onto the child row itself.
      await userEvent.keyboard('{ArrowLeft}');

      expect(rowByName(canvas, 'CLR-10231')).toHaveFocus();
    });

    await step('ArrowLeft on a leaf jumps up to the parent', async () => {
      await userEvent.keyboard('{ArrowLeft}');

      expect(group).toHaveFocus();
    });
  }
);

ExpandableRows.test(
  'Leaf rows render no chevron',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas }) => {
    // That they stay aligned anyway is asserted below, on the real promise —
    // matching x — rather than on how the gutter is held open.
    const leaf = rowByName(canvas, 'CLR-10240');

    expect(leaf).not.toHaveAttribute('aria-expanded');
    expect(
      within(leaf).queryByRole('button', { name: EXPAND_CONTROL })
    ).not.toBeInTheDocument();
  }
);

ExpandableRows.test(
  'Depth is visible, and one level shares one x',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas, userEvent, step }) => {
    const group = rowByName(canvas, 'Settlement run 1 Jul 2026');

    await userEvent.click(chevronOf(group));

    const left = (el: Element) => Math.round(el.getBoundingClientRect().left);
    const valueX = (name: string) =>
      left(
        rowByName(canvas, name)
          .querySelector('[data-tree-column]')!
          .querySelector('[data-cell-content]')!
      );

    await step('A root row is not indented by a group above it', () => {
      // The regression this guards: with every level flush, CLR-10240 read as a
      // fourth child of the group it follows.
      expect(valueX('CLR-10240')).toBe(valueX('Settlement run 1 Jul 2026'));
      expect(valueX('CLR-10231')).toBeGreaterThan(valueX('CLR-10240'));
    });

    await step('Rows at the same level share an x', () => {
      expect(valueX('CLR-10232')).toBe(valueX('CLR-10231'));
    });

    await step('The caret adds no padding of its own', () => {
      // Its hit target is wider than the caret, and that surplus hangs into the
      // cell's edge padding rather than pushing the column further in.
      const cell = group.querySelector('[data-tree-column]')!;
      const edge = parseFloat(getComputedStyle(cell).paddingInlineStart || '0');

      expect(left(chevronOf(group).querySelector('svg')!)).toBe(
        Math.round(cell.getBoundingClientRect().left + edge)
      );
    });

    await step('A child starts where its parent value starts', () => {
      // One level in is one gutter in, so the step between levels is the same
      // distance as the one from a caret to the value beside it.
      const gutter =
        valueX('Settlement run 1 Jul 2026') -
        left(chevronOf(group).querySelector('svg')!);

      expect(valueX('CLR-10231') - valueX('Settlement run 1 Jul 2026')).toBe(
        gutter
      );
    });

    await step('The column label sits above the values it heads', () => {
      const header = canvas.getByRole('columnheader', { name: /clearing no/i });

      expect(left(header.querySelector('[role=presentation]')!)).toBe(
        valueX('CLR-10240')
      );
    });
  }
);

ExpandableRows.test(
  'Nested rows are banded, rows at the root are not',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas, userEvent, step }) => {
    const group = rowByName(canvas, 'Settlement run 1 Jul 2026');

    await userEvent.click(chevronOf(group));

    const fillOf = (name: string) =>
      getComputedStyle(rowByName(canvas, name)).backgroundColor;
    const rootFill = fillOf('CLR-10240');

    await step('The children carry the band', () => {
      // The affordance the indent alone did not carry: it spans the whole row,
      // so the leading drag and selection columns are inside the group too.
      expect(fillOf('CLR-10231')).not.toBe(rootFill);
      expect(fillOf('CLR-10232')).toBe(fillOf('CLR-10231'));
    });

    await step('A group row and a root row do not', () => {
      // A root row that follows an expanded group has to stay outside it.
      expect(fillOf('Settlement run 1 Jul 2026')).toBe(rootFill);
    });
  }
);

ExpandableRows.test(
  'Tab reaches the row actions, not the chevron',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas, userEvent, step }) => {
    const group = rowByName(canvas, 'Settlement run 1 Jul 2026');

    await step('The chevron is excluded from the tab order', () => {
      expect(chevronOf(group)).toHaveAttribute('tabindex', '-1');
    });

    await step('The group row keeps its own action reachable', async () => {
      await userEvent.click(chevronOf(group));

      expect(
        canvas.getByRole('button', { name: 'Total PDF' })
      ).toBeInTheDocument();
      // Each child clearing gets an independent action, not a shared menu.
      expect(canvas.getAllByRole('button', { name: 'PDF' })).toHaveLength(3);
    });
  }
);

ExpandableRows.test(
  'Keeps the focus ring of a control in a truncated cell unclipped',
  {
    parameters: { chromatic: { disableSnapshot: true } },
    args: { overflow: 'truncate' },
  },
  async ({ canvas, userEvent }) => {
    const button = canvas.getByRole('button', { name: 'Total PDF' });

    // Enter the grid with a click: programmatic focus lands on the row.
    await userEvent.click(canvas.getByText('Settlement run 1 Jul 2026'));
    for (let i = 0; i < 6 && document.activeElement !== button; i++) {
      await userEvent.keyboard('{ArrowRight}');
    }

    const ring = parseFloat(getComputedStyle(button).outlineWidth);
    const clip = button.closest('[data-cell-content]')!.getBoundingClientRect();
    const box = button.getBoundingClientRect();

    expect(button).toHaveFocus();
    expect(ring).toBeGreaterThan(0);
    expect(box.top - ring).toBeGreaterThanOrEqual(clip.top);
    expect(box.bottom + ring).toBeLessThanOrEqual(clip.bottom);
    expect(box.left - ring).toBeGreaterThanOrEqual(clip.left);
    expect(box.right + ring).toBeLessThanOrEqual(clip.right);
  }
);

ExpandableRows.test(
  'Keeps the whole chevron target clickable in a truncated tree cell',
  {
    parameters: { chromatic: { disableSnapshot: true } },
    args: { overflow: 'truncate' },
  },
  async ({ canvas }) => {
    const chevron = chevronOf(rowByName(canvas, 'Settlement run 1 Jul 2026'));
    const box = chevron.getBoundingClientRect();
    const y = box.top + box.height / 2;

    const atRightEdge = document.elementFromPoint(box.right - 1, y);
    const atLeftEdge = document.elementFromPoint(box.left + 1, y);

    expect(chevron.contains(atRightEdge)).toBe(true);
    expect(chevron.contains(atLeftEdge)).toBe(true);
  }
);

/**
 * The same table built from data, where `Table.ExpandableRows` renders the child rows
 * and the render function recurses.
 */
export const ExpandableRowsDynamic = meta.story({
  tags: ['component-test'],
  args: { treeColumn: 'clearing' },
  render: args => (
    <Table
      aria-label="Clearings"
      defaultExpandedKeys={['run-2026-06-01']}
      {...args}
    >
      <Table.Header>
        <Table.Column id="clearing" rowHeader>
          Clearing no.
        </Table.Column>
        <Table.Column id="invoice" minWidth={120}>
          Invoice no.
        </Table.Column>
        <Table.Column id="event">Event</Table.Column>
        <Table.Column id="amount" alignX="right">
          Amount
        </Table.Column>
      </Table.Header>
      <Table.Body items={settlementRuns}>
        {function renderRow(row: SettlementRow) {
          return (
            <Table.Row id={row.id}>
              <Table.Cell>{row.label ?? row.id}</Table.Cell>
              <Table.Cell>
                {row.children ? (
                  <Badge>{row.children.length} clearings</Badge>
                ) : (
                  row.invoice
                )}
              </Table.Cell>
              <Table.Cell>{row.event ?? '—'}</Table.Cell>
              <Table.Cell alignX="right">
                <NumericFormat
                  style="currency"
                  currency="EUR"
                  value={row.total}
                />
              </Table.Cell>
              <Table.ExpandableRows items={row.children}>
                {renderRow}
              </Table.ExpandableRows>
            </Table.Row>
          );
        }}
      </Table.Body>
    </Table>
  ),
});

ExpandableRowsDynamic.test(
  'Renders child rows from data and honours defaultExpandedKeys',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas, userEvent, step }) => {
    await step('The pre-expanded group shows its children', () => {
      expect(canvas.getByText('CLR-10188')).toBeInTheDocument();
      expect(canvas.getByText('CLR-10190')).toBeInTheDocument();
    });

    await step('The other group is still collapsed', () => {
      expect(canvas.queryByText('CLR-10231')).not.toBeInTheDocument();
    });

    await step('Expanding it renders its children too', async () => {
      await userEvent.click(
        chevronOf(rowByName(canvas, 'Settlement run 1 Jul 2026'))
      );

      expect(canvas.getByText('CLR-10231')).toBeInTheDocument();
    });
  }
);

/**
 * Modelled on managing packages: a price level bundles the articles linked to
 * it. Bulk actions act on price levels, so only they can be selected. The
 * articles are the price level's contents, not records of their own.
 */
interface PriceLevelRow {
  id: string;
  name: string;
  articles?: PriceLevelRow[];
}

const priceLevels: PriceLevelRow[] = [
  {
    id: 'level-0',
    name: 'Standard price',
    articles: [
      { id: 'article-79104', name: 'Dinner menu (79104)' },
      { id: 'article-79105', name: 'Welcome drink (79105)' },
    ],
  },
  {
    id: 'level-1',
    name: 'Reduced',
    articles: [{ id: 'article-79106', name: 'Kids menu (79106)' }],
  },
  // A price level without articles is still a price level, so it stays
  // selectable: the level decides, not whether the row has children.
  { id: 'level-2', name: 'Staff' },
];

export const ExpandableRowsSelectableLevel = meta.story({
  tags: ['component-test'],
  args: {
    treeColumn: 'name',
    selectionMode: 'multiple',
    selectableRows: 'top-level',
  },
  argTypes: {
    selectableRows: {
      control: { type: 'select' },
      options: ['all', 'top-level', 'nested'],
    },
    treeIndent: {
      control: { type: 'select' },
      options: ['default', 'aligned'],
    },
  },
  render: args => (
    <Table
      aria-label="Packages"
      defaultExpandedKeys={['level-0', 'level-1']}
      {...args}
    >
      <Table.Header>
        <Table.Column id="name" rowHeader>
          Price level
        </Table.Column>
        <Table.Column id="articles">Articles</Table.Column>
      </Table.Header>
      <Table.Body items={priceLevels}>
        {function renderRow(row: PriceLevelRow) {
          return (
            <Table.Row id={row.id}>
              <Table.Cell>{row.name}</Table.Cell>
              <Table.Cell>
                {row.articles ? row.articles.length : '—'}
              </Table.Cell>
              <Table.ExpandableRows items={row.articles}>
                {renderRow}
              </Table.ExpandableRows>
            </Table.Row>
          );
        }}
      </Table.Body>
    </Table>
  ),
});

ExpandableRowsSelectableLevel.test(
  'Only rows on the selectable level carry a checkbox',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas, userEvent, step }) => {
    const level = rowByName(canvas, 'Standard price');
    const article = rowByName(canvas, 'Dinner menu (79104)');

    await step('A price level has a checkbox, an article has none', () => {
      expect(within(level).getByRole('checkbox')).toBeInTheDocument();
      expect(within(article).queryByRole('checkbox')).not.toBeInTheDocument();
    });

    await step('Clicking an article selects nothing', async () => {
      await userEvent.click(canvas.getByText('Dinner menu (79104)'));

      // `aria-selected` is never on such a row, so check the selection state.
      expect(article).not.toHaveAttribute('data-selected');
    });

    await step('Select all selects every price level only', async () => {
      await userEvent.click(
        canvas.getByRole('checkbox', { name: /select all/i })
      );

      expect(level).toHaveAttribute('aria-selected', 'true');
      expect(rowByName(canvas, 'Staff')).toHaveAttribute(
        'aria-selected',
        'true'
      );
      expect(article).not.toHaveAttribute('data-selected');
    });
  }
);

ExpandableRowsSelectableLevel.test(
  'Clicking or pressing Space on a row outside the level selects nothing',
  {
    parameters: { chromatic: { disableSnapshot: true } },
    args: { onSelectionChange: fn() },
  },
  async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByText('Dinner menu (79104)'));
    await userEvent.keyboard(' ');

    await expect(args.onSelectionChange).not.toHaveBeenCalled();
  }
);

ExpandableRowsSelectableLevel.test(
  'A Shift+click range skips rows outside the level',
  {
    parameters: { chromatic: { disableSnapshot: true } },
    args: { onSelectionChange: fn() },
  },
  async ({ args, canvas, userEvent }) => {
    const checkboxOf = (name: string) =>
      within(rowByName(canvas, name)).getByRole('checkbox');

    await userEvent.click(checkboxOf('Standard price'));
    await userEvent.keyboard('{Shift>}');
    await userEvent.click(checkboxOf('Staff'));
    await userEvent.keyboard('{/Shift}');

    const selection = mocked(args.onSelectionChange!).mock.lastCall![0];
    await expect([...selection].sort()).toEqual([
      'level-0',
      'level-1',
      'level-2',
    ]);
  }
);

ExpandableRowsSelectableLevel.test(
  'Rows outside the level keep row actions and keyboard focus',
  {
    parameters: { chromatic: { disableSnapshot: true } },
    args: { onRowAction: fn() },
  },
  async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByText('Dinner menu (79104)'));
    await expect(args.onRowAction).toHaveBeenCalledWith('article-79104');

    // A click focuses the cell, so arrow keys move cell by cell, as in any row.
    await userEvent.keyboard('{ArrowDown}');
    await expect(
      within(rowByName(canvas, 'Welcome drink (79105)')).getByRole('rowheader')
    ).toHaveFocus();
  }
);

ExpandableRowsSelectableLevel.test(
  '"nested" select-all reaches the children of unselectable groups',
  {
    parameters: { chromatic: { disableSnapshot: true } },
    args: { selectableRows: 'nested', onSelectionChange: fn() },
  },
  async ({ args, canvas, userEvent }) => {
    await userEvent.click(
      canvas.getByRole('checkbox', { name: /select all/i })
    );
    await expect(rowByName(canvas, 'Dinner menu (79104)')).toHaveAttribute(
      'aria-selected',
      'true'
    );
    await expect(rowByName(canvas, 'Standard price')).not.toHaveAttribute(
      'aria-selected'
    );

    // Materialising the `all` sentinel must not drop the other children.
    await userEvent.click(
      within(rowByName(canvas, 'Dinner menu (79104)')).getByRole('checkbox')
    );
    const selection = mocked(args.onSelectionChange!).mock.lastCall![0];
    await expect([...selection].sort()).toEqual([
      'article-79105',
      'article-79106',
    ]);
  }
);

ExpandableRowsSelectableLevel.test(
  '"nested": deselecting after select-all drops the children of a collapsed group',
  {
    parameters: { chromatic: { disableSnapshot: true } },
    args: {
      selectableRows: 'nested',
      defaultExpandedKeys: ['level-0'],
      onSelectionChange: fn(),
    },
  },
  async ({ args, canvas, userEvent }) => {
    await userEvent.click(
      canvas.getByRole('checkbox', { name: /select all/i })
    );
    await expect(args.onSelectionChange).toHaveBeenLastCalledWith('all');

    // A known React Aria limitation, not a design decision: deselecting one
    // child turns `all` into the keys of the rendered rows only. The collapsed
    // group's "Kids menu (79106)" was never deselected, yet it drops out.
    await userEvent.click(
      within(rowByName(canvas, 'Dinner menu (79104)')).getByRole('checkbox')
    );
    const selection = mocked(args.onSelectionChange!).mock.lastCall![0];
    await expect([...selection].sort()).toEqual(['article-79105']);
  }
);

/**
 * When nested rows are fetched on demand they don't exist yet, so the row has to
 * declare itself `expandable` to get a control at all — otherwise there is
 * nothing to press that could start the fetch.
 */
export const ExpandableRowsLazyChildren = meta.story({
  tags: ['component-test'],
  args: { treeColumn: 'clearing' },
  // Pixel-identical to a collapsed group row in `ExpandableRows`; what's special
  // about it is an attribute, and the unit test asserts that.
  parameters: { chromatic: { disableSnapshot: true } },
  render: args => (
    <Table aria-label="Clearings" {...args}>
      <Table.Header>
        <Table.Column id="clearing" rowHeader>
          Clearing no.
        </Table.Column>
        <Table.Column id="invoice">Invoice no.</Table.Column>
      </Table.Header>
      <Table.Body>
        <Table.Row id="run-2026-05-01" expandable>
          <Table.Cell>Settlement run 1 May 2026</Table.Cell>
          <Table.Cell>
            <Badge>Loading …</Badge>
          </Table.Cell>
        </Table.Row>
      </Table.Body>
    </Table>
  ),
});

/**
 * Inline editing composes with nested rows: a child row's cells are editable the
 * same way a root row's are, and the tree column keeps its expand control even
 * when that cell is the editable one.
 */
export const ExpandableRowsWithEditableCell = meta.story({
  tags: ['component-test'],
  args: { treeColumn: 'clearing' },
  parameters: { chromatic: { disableSnapshot: true } },
  render: function Render(args) {
    const [notes, setNotes] = useState<Record<string, string>>({
      'run-2026-06-01': 'Checked by Finance',
      'CLR-10188': 'Awaiting receipt',
      'CLR-10189': '—',
      'CLR-10190': '—',
    });
    const [labels, setLabels] = useState<Record<string, string>>({});
    const labelOf = (row: SettlementRow) =>
      labels[row.id] ?? row.label ?? row.id;

    const submit =
      (setter: typeof setNotes, id: string, field: string) =>
      (e: React.FormEvent<HTMLFormElement>) => {
        const value = new FormData(e.currentTarget).get(field);
        if (typeof value === 'string' && value) {
          setter(prev => ({ ...prev, [id]: value }));
        }
      };

    return (
      <I18nProvider locale="en">
        <Table
          aria-label="Clearings"
          defaultExpandedKeys={['run-2026-06-01']}
          {...args}
        >
          <Table.Header>
            <Table.Column id="clearing" rowHeader>
              Clearing no.
            </Table.Column>
            <Table.Column id="note">Note</Table.Column>
            <Table.Column id="amount" alignX="right">
              Amount
            </Table.Column>
          </Table.Header>
          {/*
            Both collections need `dependencies`: rendered rows are cached by
            item identity, and the items here never change — only the edits do.
          */}
          <Table.Body
            items={[settlementRuns[1]]}
            dependencies={[notes, labels]}
          >
            {function renderRow(row: SettlementRow) {
              return (
                <Table.Row id={row.id}>
                  {/*
                    The tree column, editable. `Table.EditableCell` renders the
                    column's gutter itself; without that the row would lose the
                    only control that can collapse it.
                  */}
                  <Table.EditableCell
                    field={
                      <TextField
                        aria-label="Label"
                        name="label"
                        defaultValue={labelOf(row)}
                      />
                    }
                    onSubmit={submit(setLabels, row.id, 'label')}
                  >
                    {labelOf(row)}
                  </Table.EditableCell>
                  <Table.EditableCell
                    field={
                      <TextField
                        aria-label="Note"
                        name="note"
                        defaultValue={notes[row.id]}
                      />
                    }
                    onSubmit={submit(setNotes, row.id, 'note')}
                  >
                    {notes[row.id]}
                  </Table.EditableCell>
                  <Table.Cell alignX="right">
                    <NumericFormat
                      style="currency"
                      currency="EUR"
                      value={row.total}
                    />
                  </Table.Cell>
                  <Table.ExpandableRows
                    items={row.children}
                    dependencies={[notes, labels]}
                  >
                    {renderRow}
                  </Table.ExpandableRows>
                </Table.Row>
              );
            }}
          </Table.Body>
        </Table>
      </I18nProvider>
    );
  },
});

// Every editable cell's trigger carries the same label, so pick one by column.
const editTriggerIn = (row: Element, column: number) =>
  within(row.children[column] as HTMLElement).getByLabelText('Edit');

ExpandableRowsWithEditableCell.test(
  'Edits a cell in a nested row',
  async ({ canvas, userEvent, step }) => {
    const child = rowByName(canvas, 'CLR-10188');

    await step('The editor opens from a nested row', async () => {
      await userEvent.click(editTriggerIn(child, 1));

      await waitFor(() =>
        expect(canvas.getByLabelText('Note')).toBeInTheDocument()
      );
    });

    await step('Saving writes back to the nested row', async () => {
      await userEvent.clear(canvas.getByLabelText('Note'));
      await userEvent.type(canvas.getByLabelText('Note'), 'Receipt attached');
      await userEvent.click(canvas.getByLabelText('Save'));

      await waitFor(() =>
        expect(
          within(rowByName(canvas, 'CLR-10188')).getByText('Receipt attached')
        ).toBeInTheDocument()
      );
    });
  }
);

// The editor is capped at the table's width, which has to be found by element:
// a tree table's role is `treegrid`, so matching `role="grid"` collapsed the
// overlay to its padding.
ExpandableRowsWithEditableCell.test(
  'Sizes the editor to the cell it edits',
  async ({ canvas, userEvent, step }) => {
    const widthOf = (el: Element) => el.getBoundingClientRect().width;

    const check = async (row: Element, column: number, field: string) => {
      await userEvent.click(editTriggerIn(row, column));

      const editor = await waitFor(() => {
        const input = canvas.getByLabelText(field);
        return input.closest('[data-placement]')!;
      });

      expect(widthOf(editor)).toBeGreaterThanOrEqual(
        widthOf(row.children[column])
      );
      await userEvent.keyboard('{Escape}');
    };

    await step('From a nested row', () =>
      check(rowByName(canvas, 'CLR-10188'), 1, 'Note')
    );

    await step('And from the tree column of its parent', () =>
      check(rowByName(canvas, 'Settlement run 1 Jun 2026'), 0, 'Label')
    );
  }
);

ExpandableRowsWithEditableCell.test(
  'Keeps the expand control when the tree column is editable',
  async ({ canvas, userEvent, step }) => {
    const group = rowByName(canvas, 'Settlement run 1 Jun 2026');

    await step('The editable tree cell renders both controls', () => {
      expect(chevronOf(group)).toBeInTheDocument();
      expect(editTriggerIn(group, 0)).toBeInTheDocument();
    });

    await step('And the expand control still collapses the row', async () => {
      await userEvent.click(chevronOf(group));

      expect(group).toHaveAttribute('aria-expanded', 'false');
      expect(canvas.queryByText('CLR-10188')).not.toBeInTheDocument();
    });
  }
);

/**
 * Reordering and nesting coexist: a group row carries both a drag handle and an
 * expand control. Only root-level rows are reorderable — moving a row across
 * levels is not supported.
 */
export const ExpandableRowsWithDragAndDrop = meta.story({
  tags: ['component-test'],
  args: { treeColumn: 'clearing', selectionMode: 'multiple' },
  parameters: { chromatic: { disableSnapshot: true } },
  render: function Render(args) {
    const { list, dragAndDropHooks } = useReorderableSettlementRuns();

    return (
      <I18nProvider locale="en">
        <Table
          aria-label="Clearings"
          dragAndDropHooks={dragAndDropHooks}
          defaultExpandedKeys={['run-2026-06-01']}
          {...args}
        >
          <Table.Header>
            <Table.Column id="clearing" rowHeader>
              Clearing no.
            </Table.Column>
            <Table.Column id="invoice">Invoice no.</Table.Column>
            <Table.Column id="amount" alignX="right">
              Amount
            </Table.Column>
          </Table.Header>
          <Table.Body items={list.items}>
            {function renderRow(row: SettlementRow) {
              return (
                <Table.Row id={row.id} textValue={row.label ?? row.id}>
                  <Table.Cell>{row.label ?? row.id}</Table.Cell>
                  <Table.Cell>{row.invoice ?? '—'}</Table.Cell>
                  <Table.Cell alignX="right">
                    <NumericFormat
                      style="currency"
                      currency="EUR"
                      value={row.total}
                    />
                  </Table.Cell>
                  <Table.ExpandableRows items={row.children}>
                    {renderRow}
                  </Table.ExpandableRows>
                </Table.Row>
              );
            }}
          </Table.Body>
        </Table>
      </I18nProvider>
    );
  },
});

ExpandableRowsWithDragAndDrop.test(
  'A group row carries a drag handle, a checkbox and an expand control',
  async ({ canvas, userEvent, step }) => {
    const group = rowByName(canvas, 'Settlement run 1 Jun 2026');

    await step('All three controls coexist in the row', () => {
      expect(
        within(group).getByRole('button', { name: /drag/i })
      ).toBeInTheDocument();
      expect(within(group).getByRole('checkbox')).toBeInTheDocument();
      expect(chevronOf(group)).toBeInTheDocument();
    });

    await step('The expand control still works', async () => {
      await userEvent.click(chevronOf(group));

      expect(group).toHaveAttribute('aria-expanded', 'false');
      expect(canvas.queryByText('CLR-10188')).not.toBeInTheDocument();
    });
  }
);

ExpandableRowsWithDragAndDrop.test(
  'The expand control does not make its row taller',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas }) => {
    // The control is taller than the line it sits on, so without the negative
    // block margin a group row would outgrow every row that has no control.
    const heights = new Set(
      canvas
        .getAllByRole('row')
        .filter(row => row.hasAttribute('aria-level'))
        .map(row => Math.round(row.getBoundingClientRect().height))
    );

    expect([...heights]).toHaveLength(1);
  }
);

/**
 * Inside a bled `Panel.Content` the tree column keeps the panel's edge padding,
 * so the expand control lines up with the panel's own header.
 */
export const ExpandableRowsInPanel = meta.story({
  tags: ['component-test'],
  args: { treeColumn: 'clearing' },
  render: args => (
    <Panel>
      <Panel.Header>
        <Title>Clearings</Title>
      </Panel.Header>
      <Panel.Content bleed>
        <Table
          aria-label="Clearings"
          defaultExpandedKeys={['run-2026-06-01']}
          {...args}
        >
          <Table.Header>
            <Table.Column id="clearing" rowHeader>
              Clearing no.
            </Table.Column>
            <Table.Column id="invoice">Invoice no.</Table.Column>
            <Table.Column id="amount" alignX="right">
              Amount
            </Table.Column>
          </Table.Header>
          <Table.Body items={[settlementRuns[1]]}>
            {function renderRow(row: SettlementRow) {
              return (
                <Table.Row id={row.id}>
                  <Table.Cell>{row.label ?? row.id}</Table.Cell>
                  <Table.Cell>{row.invoice ?? '—'}</Table.Cell>
                  <Table.Cell alignX="right">
                    <NumericFormat
                      style="currency"
                      currency="EUR"
                      value={row.total}
                    />
                  </Table.Cell>
                  <Table.ExpandableRows items={row.children}>
                    {renderRow}
                  </Table.ExpandableRows>
                </Table.Row>
              );
            }}
          </Table.Body>
        </Table>
      </Panel.Content>
    </Panel>
  ),
});

ExpandableRowsInPanel.test(
  'The tree column starts at the panel edge padding',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas }) => {
    const left = (el: Element) => Math.round(el.getBoundingClientRect().left);
    const group = rowByName(canvas, 'Settlement run 1 Jun 2026');

    // The caret, not the value, is what carries the edge: it replaces the text
    // at the panel's inline start. Its hit target is wider and hangs into the
    // panel's padding, so measure the caret rather than the button around it.
    expect(left(chevronOf(group).querySelector('svg')!)).toBe(
      left(canvas.getByText('Clearings'))
    );
  }
);

DragAndDrop.test(
  'Keyboard focus draws a ring that clears 3:1 on the drag handle',
  { parameters: { chromatic: { disableSnapshot: false } } },
  async ({ canvas, userEvent }) => {
    const handle = canvas.getByRole('button', { name: 'Drag Hans Müller' });

    canvas.getByRole('row', { name: /Hans Müller/ }).focus();

    await userEvent.keyboard('{ArrowRight}');

    await expect(handle).toHaveFocus();
    await waitFor(() => expectFocusRingContrast(handle));
  }
);

// The drag column's header is empty, so it takes focus itself (`focus-visible:`).
DragAndDrop.test(
  'Keyboard focus on the empty drag header clears 3:1',
  { parameters: { chromatic: { disableSnapshot: false } } },
  async ({ canvas, userEvent }) => {
    canvas.getByRole('row', { name: /Hans Müller/ }).focus();

    await userEvent.keyboard('{ArrowRight}{ArrowUp}');

    const header = document.activeElement as HTMLElement;
    await expect(header).toHaveAttribute('role', 'columnheader');
    await expect(header).toHaveTextContent('');
    await waitFor(() => expectInsetFocusRingContrast(header));
  }
);

EditableCell.test(
  'Keyboard focus draws a ring that clears 3:1 on cancel and save',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas, userEvent, step }) => {
    await userEvent.click(canvas.getAllByRole('button', { name: 'Edit' })[0]!);

    for (const name of ['Cancel', 'Save']) {
      await step(name, async () => {
        const button = await screen.findByRole('button', { name });
        await userEvent.tab();

        await expect(button).toHaveFocus();
        await waitFor(() => expectFocusRingContrast(button));
      });
    }
  }
);

/**
 * A disabled group row disables its expand button too (React Aria passes the
 * row's disabled state to the chevron slot). The button has no surface, so
 * disabled it takes the ghost treatment: no fill, a faded caret. DST-2073.
 */
export const ExpandableRowsDisabled = meta.story({
  tags: ['component-test'],
  parameters: { chromatic: { disableSnapshot: true } },
  args: { treeColumn: 'clearing', disabledBehavior: 'all' },
  render: args => (
    <Table aria-label="Clearings" {...args}>
      <Table.Header>
        <Table.Column id="clearing" rowHeader>
          Clearing no.
        </Table.Column>
        <Table.Column id="event">Event</Table.Column>
      </Table.Header>
      <Table.Body>
        <Table.Row id="run-2026-07-01">
          <Table.Cell>Settlement run 1 Jul 2026</Table.Cell>
          <Table.Cell>—</Table.Cell>
          <Table.Row id="CLR-10231">
            <Table.Cell>CLR-10231</Table.Cell>
            <Table.Cell>Night market</Table.Cell>
          </Table.Row>
        </Table.Row>
        <Table.Row id="run-2026-06-01" disabled>
          <Table.Cell>Settlement run 1 Jun 2026</Table.Cell>
          <Table.Cell>—</Table.Cell>
          <Table.Row id="CLR-10101">
            <Table.Cell>CLR-10101</Table.Cell>
            <Table.Cell>Spring fair</Table.Cell>
          </Table.Row>
        </Table.Row>
      </Table.Body>
    </Table>
  ),
});

ExpandableRowsDisabled.test(
  'A disabled row shows its expand button without a fill',
  async ({ canvas }) => {
    const enabled = chevronOf(rowByName(canvas, 'Settlement run 1 Jul 2026'));
    const disabled = chevronOf(rowByName(canvas, 'Settlement run 1 Jun 2026'));

    await expect(disabled).toBeDisabled();
    // The reference: the enabled caret is opaque and has no fill.
    await expect(alpha(getComputedStyle(enabled).color)).toBe(1);
    await expect(getComputedStyle(enabled).backgroundColor).toBe(
      'rgba(0, 0, 0, 0)'
    );

    const style = getComputedStyle(disabled);
    await expect(style.backgroundColor).toBe('rgba(0, 0, 0, 0)');
    await expect(alpha(style.color)).toBeLessThan(1);
    await expect(style.cursor).toBe('not-allowed');
  }
);
