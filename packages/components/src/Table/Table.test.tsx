import { render, renderHook, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ComponentProps } from 'react';
import { afterEach, vi } from 'vitest';
import { announce } from '@react-aria/live-announcer';
import { theme } from '@marigold/theme-rui';
import { MarigoldProvider } from '../Provider/MarigoldProvider';
import { mockMatchMedia } from '../test.utils';
import { useTableContext } from './Context';
import { Table } from './Table';
import {
  Basic,
  ExpandableRows,
  ExpandableRowsDynamic,
  ExpandableRowsLazyChildren,
  ExpandableRowsSelectableLevel,
  FooterTotals,
  RowTypeahead,
  ScrollableAndSticky,
  VerticalAlignment,
  WidthsAndOverflow,
} from './Table.stories';
import { renderDragPreview } from './TableDragPreview';
import { TableDropIndicator, renderDropIndicator } from './TableDropIndicator';
import type { TableRowProps } from './TableRow';
import { GuestTable, rowNamed, typeFromTheFirstRow } from './test.utils';

const smallScreenQuery = `(width < ${theme.screens!.sm})`;

window.matchMedia = mockMatchMedia([smallScreenQuery]);

vi.mock('@react-aria/live-announcer', () => ({
  announce: vi.fn(),
}));

afterEach(() => {
  vi.mocked(announce).mockClear();
});

describe('Row text value', () => {
  // React Aria reads strings only, so the number case is Marigold's addition
  // and would regress silently without a case of its own.
  test.each([
    ['a plain string cell', 'Z', /Zoe Novak/],
    ['a number cell', '4', /4711/],
    ['the textValue a composite cell declares', 'B', /Bruno Weiss/],
  ])('names a row from %s', async (_, key, expected) => {
    render(<RowTypeahead.Component />);

    await typeFromTheFirstRow(key);

    expect(rowNamed(expected)).toHaveFocus();
  });

  test('an explicit cell textValue wins over the cell content', async () => {
    render(
      <GuestTable>
        <Table.Row id="a">
          <Table.Cell>Alma Fischer</Table.Cell>
          <Table.Cell>12</Table.Cell>
        </Table.Row>
        <Table.Row id="b">
          <Table.Cell textValue="Zebra">Bruno Weiss</Table.Cell>
          <Table.Cell>4</Table.Cell>
        </Table.Row>
      </GuestTable>
    );

    await typeFromTheFirstRow('Z');

    expect(rowNamed(/Bruno Weiss/)).toHaveFocus();
  });

  test('an explicit row textValue wins over the derived value', async () => {
    render(
      <GuestTable>
        <Table.Row id="a">
          <Table.Cell>Alma Fischer</Table.Cell>
          <Table.Cell>12</Table.Cell>
        </Table.Row>
        <Table.Row id="b" textValue="Zebra">
          <Table.Cell>Bruno Weiss</Table.Cell>
          <Table.Cell>4</Table.Cell>
        </Table.Row>
      </GuestTable>
    );

    await typeFromTheFirstRow('Z');

    expect(rowNamed(/Bruno Weiss/)).toHaveFocus();
  });

  test('composite content without a textValue still derives nothing', async () => {
    // Upstream behaviour, not ours: react-aria reads a cell's text off plain
    // string children, so wrapped content is unreadable in a plain react-aria
    // table too. Pinned so the limitation stays documented.
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});

    render(
      <GuestTable>
        <Table.Row id="a">
          <Table.Cell>Alma Fischer</Table.Cell>
          <Table.Cell>12</Table.Cell>
        </Table.Row>
        <Table.Row id="z">
          <Table.Cell>
            <span>Zoe Novak</span>
          </Table.Cell>
          <Table.Cell>7</Table.Cell>
        </Table.Row>
      </GuestTable>
    );

    await typeFromTheFirstRow('Z');

    expect(rowNamed(/Alma Fischer/)).toHaveFocus();

    warnSpy.mockRestore();
  });

  test('warns once for a row header cell that cannot be read', () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});

    render(
      <GuestTable>
        <Table.Row id="named">
          <Table.Cell textValue="Alma Fischer">
            <span>Alma Fischer</span>
          </Table.Cell>
          <Table.Cell>12</Table.Cell>
        </Table.Row>
        <Table.Row id="unnamed">
          <Table.Cell>
            <span>Bruno Weiss</span>
          </Table.Cell>
          <Table.Cell>4</Table.Cell>
        </Table.Row>
      </GuestTable>
    );

    expect(warnSpy).toHaveBeenCalledTimes(1);
    expect(warnSpy.mock.calls[0][0]).toContain('`textValue`');

    warnSpy.mockRestore();
  });

  test('stays silent for a composite cell outside the row header', () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});

    render(
      <GuestTable>
        <Table.Row id="a">
          <Table.Cell>Alma Fischer</Table.Cell>
          <Table.Cell>
            <span>12</span>
          </Table.Cell>
        </Table.Row>
      </GuestTable>
    );

    expect(warnSpy).not.toHaveBeenCalled();

    warnSpy.mockRestore();
  });

  test('stays silent for a composite row header when the row has a textValue', () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});

    render(
      <GuestTable>
        <Table.Row id="a" textValue="Bruno Weiss">
          <Table.Cell>
            <span>Bruno Weiss</span>
          </Table.Cell>
          <Table.Cell>4</Table.Cell>
        </Table.Row>
      </GuestTable>
    );

    expect(warnSpy).not.toHaveBeenCalled();

    warnSpy.mockRestore();
  });
});

describe('Edge cell padding', () => {
  test('derives from --bleed-px only, never from --panel-px', () => {
    render(<Basic.Component />);

    const table = screen.getByRole('grid', { name: 'label' });

    // `--panel-px` inherits into non-bled content, so reading it would offset
    // those edge cells twice.
    expect(table.className).toContain(
      '[--cell-edge-padding:var(--bleed-px,var(--cell-x-padding))]'
    );
    expect(table.className).not.toContain('--panel-px');
  });
});

describe('Basic Rendering', () => {
  test('applies colspans to cells', () => {
    render(<WidthsAndOverflow.Component />);

    // eslint-disable-next-line testing-library/no-node-access
    const totalCell = screen.getByText('Total').closest('td');

    expect(totalCell).toBeInTheDocument();
    expect(totalCell).toHaveAttribute('colspan', '4');
  });
});

describe('Advanced Features', () => {
  test('renders scrollable table with sticky header', () => {
    render(<ScrollableAndSticky.Component />);

    const table = screen.getByRole('grid');

    expect(table).toBeInTheDocument();
  });
});

describe('Props and Variants', () => {
  test('applies variant class to table', () => {
    render(<Basic.Component />);

    const table = screen.getByRole('grid');

    expect(table).toHaveClass('group/table');
  });

  test('applies overflow prop to cells', () => {
    render(<WidthsAndOverflow.Component />);

    const cells = screen.getAllByRole('gridcell');
    // eslint-disable-next-line testing-library/no-node-access
    const innerDiv = cells[0].querySelector('div');

    expect(innerDiv).toHaveClass('wrap-break-word');
  });

  test('defaults to wrap overflow', () => {
    render(<Basic.Component />);

    const cell = screen.getAllByRole('gridcell')[0];
    // eslint-disable-next-line testing-library/no-node-access
    const innerDiv = cell.querySelector('div');

    expect(innerDiv).toHaveClass('wrap-break-word');
  });

  test('applies alignY prop to cells', () => {
    render(<VerticalAlignment.Component />);

    const cells = screen.getAllByRole('gridcell');

    expect(cells[0]).toHaveClass('align-top');
  });

  test('defaults to middle vertical alignment', () => {
    render(<Basic.Component alignY={undefined} />);

    const cell = screen.getAllByRole('gridcell')[0];

    expect(cell).toHaveClass('align-middle');
  });
});

describe('Accessibility', () => {
  test('applies aria-label to table', () => {
    render(<Basic.Component />);

    const table = screen.getByRole('grid', { name: 'label' });

    expect(table).toBeInTheDocument();
  });

  test('uses grid role for table', () => {
    render(<Basic.Component />);

    const grid = screen.getByRole('grid');

    expect(grid).toBeInstanceOf(HTMLTableElement);
  });

  test('marks the grid busy and announces loading on mount', () => {
    render(<Basic.Component loading />);

    expect(screen.getByRole('grid')).toHaveAttribute('aria-busy', 'true');
    expect(announce).toHaveBeenCalledExactlyOnceWith('Loading...', 'polite');
  });

  test('is not busy once loaded, and announces nothing when loading finishes', () => {
    const { rerender } = render(<Basic.Component loading />);

    rerender(<Basic.Component />);

    expect(screen.getByRole('grid')).not.toHaveAttribute('aria-busy');
    expect(announce).toHaveBeenCalledTimes(1);
  });

  test('announces again each time loading starts', () => {
    const { rerender } = render(<Basic.Component />);

    expect(announce).not.toHaveBeenCalled();

    rerender(<Basic.Component loading />);
    rerender(<Basic.Component />);
    rerender(<Basic.Component loading />);

    expect(announce).toHaveBeenCalledTimes(2);
  });

  test('renders no status region of its own', () => {
    render(<Basic.Component loading />);

    // The shared announcer owns the live region, so a table next to an
    // ActionBar leaves a single `status` on the page.
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });
});

describe('Skeleton rows', () => {
  test('keeps every row of a one-shot iterable while loading', () => {
    function* venues() {
      yield { id: 'hall', name: 'Concert hall' };
      yield { id: 'club', name: 'Jazz club' };
      yield { id: 'arena', name: 'Arena' };
    }

    render(
      <MarigoldProvider theme={theme}>
        <Table aria-label="Venues" loading>
          <Table.Header>
            <Table.Column rowHeader>Name</Table.Column>
          </Table.Header>
          <Table.Body items={venues()} skeletonRowCount={3}>
            {venue => (
              <Table.Row id={venue.id}>
                <Table.Cell>{venue.name}</Table.Cell>
              </Table.Row>
            )}
          </Table.Body>
        </Table>
      </MarigoldProvider>
    );

    expect(screen.getByText('Concert hall')).toBeInTheDocument();
    expect(screen.getAllByRole('row')).toHaveLength(4);
  });

  const VenueTable = ({
    loading,
    venues,
    skeletonRowCount,
  }: {
    loading: boolean;
    venues: { id: number; name: string }[];
    skeletonRowCount: number;
  }) => (
    <MarigoldProvider theme={theme}>
      <Table aria-label="Venues" loading={loading}>
        <Table.Header>
          <Table.Column rowHeader>Name</Table.Column>
        </Table.Header>
        <Table.Body
          items={venues}
          skeletonRowCount={skeletonRowCount}
          emptyState={() => 'No venues.'}
        >
          {venue => (
            <Table.Row id={venue.id}>
              <Table.Cell>{venue.name}</Table.Cell>
            </Table.Row>
          )}
        </Table.Body>
      </Table>
    </MarigoldProvider>
  );

  test('swaps the skeleton rows for rows with numeric ids', () => {
    const { rerender } = render(
      <VenueTable loading venues={[]} skeletonRowCount={3} />
    );

    rerender(
      <VenueTable
        loading={false}
        venues={[
          { id: 1, name: 'Concert hall' },
          { id: 2, name: 'Jazz club' },
        ]}
        skeletonRowCount={3}
      />
    );

    expect(screen.getByText('Concert hall')).toBeInTheDocument();
    expect(screen.getAllByRole('row')).toHaveLength(3);
  });

  test('shows the empty state for a negative count', () => {
    render(<VenueTable loading venues={[]} skeletonRowCount={-3} />);

    expect(screen.getByText('No venues.')).toBeInTheDocument();
  });

  test('rounds a fractional count down', () => {
    render(<VenueTable loading venues={[]} skeletonRowCount={2.7} />);

    // Header plus two skeleton rows.
    expect(screen.getAllByRole('row')).toHaveLength(3);
  });
});

describe('Cell Alignment', () => {
  test('aligns cell content to the right', () => {
    render(<Basic.Component />);

    const balanceCells = screen
      .getAllByRole('gridcell')
      .filter(cell => cell.textContent?.includes('€'));
    // eslint-disable-next-line testing-library/no-node-access
    const innerDiv = balanceCells[0].querySelector('div');

    expect(innerDiv).toHaveClass('text-right');
  });

  test('defaults to left alignment', () => {
    render(<Basic.Component />);

    const cells = screen.getAllByRole('gridcell');
    const nameCell = cells[0];
    // eslint-disable-next-line testing-library/no-node-access
    const innerDiv = nameCell.querySelector('div');

    expect(innerDiv).toHaveClass('text-left');
  });

  test('outer cell retains only theme classes, inner div has styling classes', () => {
    render(<Basic.Component />);

    const cell = screen.getAllByRole('gridcell')[0];
    // eslint-disable-next-line testing-library/no-node-access
    const innerDiv = cell.querySelector('div');

    expect(cell).not.toHaveClass('text-left');
    expect(cell).toHaveClass('align-middle');
    expect(cell).not.toHaveClass('wrap-break-word');
    expect(innerDiv).toHaveClass('text-left');
    expect(innerDiv).not.toHaveClass('align-middle');
    expect(innerDiv).toHaveClass('wrap-break-word');
  });
});

describe('Sticky Header', () => {
  test('applies sticky class to header', () => {
    render(<ScrollableAndSticky.Component />);

    const columnHeader = screen.getByRole('columnheader', { name: 'ID' });
    // eslint-disable-next-line testing-library/no-node-access
    const header = columnHeader.closest('thead');

    expect(header).toHaveClass('sticky');
    expect(header).toHaveClass('top-0');
  });

  test('header without sticky prop does not have sticky class', () => {
    render(<Basic.Component />);

    const columnHeader = screen.getByRole('columnheader', { name: 'Name' });
    // eslint-disable-next-line testing-library/no-node-access
    const header = columnHeader.closest('thead');

    expect(header).not.toHaveClass('sticky');
  });
});

describe('Footer', () => {
  test('renders a semantic footer with the row content', () => {
    render(<FooterTotals.Component />);

    // eslint-disable-next-line testing-library/no-node-access
    const footer = screen.getByText('Total').closest('tfoot');

    expect(footer).toBeInTheDocument();
  });

  test('respects colSpan on footer cells', () => {
    render(<FooterTotals.Component />);

    // eslint-disable-next-line testing-library/no-node-access
    const totalCell = screen.getByText('Total').closest('td');

    expect(totalCell).toHaveAttribute('colspan', '4');
  });

  test('footer without sticky prop does not have sticky class', () => {
    render(<FooterTotals.Component />);

    // eslint-disable-next-line testing-library/no-node-access
    const footer = screen.getByText('Total').closest('tfoot');

    expect(footer).not.toHaveClass('sticky');
  });
});

describe('renderDragPreview Hook', () => {
  test('returns TableDragPreview component for multiple items', () => {
    const items = [{ 'text/plain': 'Item 1' }, { 'text/plain': 'Item 2' }];

    const preview = renderDragPreview!(items);

    expect(preview).not.toBeUndefined();
    expect(preview).toBeTruthy();
  });

  test('returns undefined for single item to use default preview', () => {
    const items = [{ 'text/plain': 'Single Item' }];

    const preview = renderDragPreview!(items);

    expect(preview).toBeUndefined();
  });

  test('returns undefined for empty items array', () => {
    const items: Record<string, string>[] = [];

    const preview = renderDragPreview!(items);

    expect(preview).toBeUndefined();
  });

  test('handles two items correctly', () => {
    const items = [{ 'text/plain': 'First' }, { 'text/plain': 'Second' }];

    const preview = renderDragPreview!(items);

    expect(preview).not.toBeUndefined();
    expect(preview).toBeTruthy();
  });

  test('handles large number of items', () => {
    const items = Array.from({ length: 100 }, (_, i) => ({
      'text/plain': `Item ${i + 1}`,
    }));

    const preview = renderDragPreview!(items);

    expect(preview).not.toBeUndefined();
    expect(preview).toBeTruthy();
  });

  test('returns component for multiple items with mixed properties', () => {
    const items: Record<string, string>[] = [
      { 'text/plain': 'Item 1', 'application/json': '{}' },
      { 'text/plain': 'Item 2', 'text/html': '<div></div>' },
      { 'application/json': '[]' },
    ];

    const preview = renderDragPreview!(items);

    expect(preview).not.toBeUndefined();
    expect(preview).toBeTruthy();
  });

  test('boundary case: exactly one item returns undefined', () => {
    const items = [{ 'text/plain': 'Only One', other: 'data' }];

    const preview = renderDragPreview!(items);

    expect(preview).toBeUndefined();
  });

  test('boundary case: exactly two items returns component', () => {
    const items = [{ 'text/plain': 'First' }, { 'text/plain': 'Second' }];

    const preview = renderDragPreview!(items);

    expect(preview).not.toBeUndefined();
  });
});

describe('renderDropIndicator Hook', () => {
  test('returns TableDropIndicator component', () => {
    const target = {
      type: 'item' as const,
      key: '1',
      dropPosition: 'before' as const,
    };

    const dropIndicator = renderDropIndicator!(target);

    expect(dropIndicator).toBeDefined();
    expect(dropIndicator.type).toBe(TableDropIndicator);
  });

  test('passes target prop correctly', () => {
    const target = {
      type: 'item' as const,
      key: 'test-key',
      dropPosition: 'before' as const,
    };

    const dropIndicator = renderDropIndicator!(target);

    expect(dropIndicator.props.target).toEqual(target);
  });

  test('handles different target types', () => {
    const itemTarget = {
      type: 'item' as const,
      key: '1',
      dropPosition: 'before' as const,
    };
    const rootTarget = { type: 'root' as const };

    const dropIndicator1 = renderDropIndicator!(itemTarget);
    const dropIndicator2 = renderDropIndicator!(rootTarget);

    expect(dropIndicator1.props.target).toEqual(itemTarget);
    expect(dropIndicator2.props.target).toEqual(rootTarget);
  });

  test('handles target with dropPosition', () => {
    const target = {
      type: 'item' as const,
      key: '1',
      dropPosition: 'before' as const,
    };

    const dropIndicator = renderDropIndicator!(target);

    expect(dropIndicator.props.target).toEqual(target);
  });

  test('creates React element with correct structure', () => {
    const target = {
      type: 'item' as const,
      key: 'test-id',
      dropPosition: 'after' as const,
    };

    const dropIndicator = renderDropIndicator!(target);

    expect(dropIndicator).toHaveProperty('type');
    expect(dropIndicator).toHaveProperty('props');
    expect(dropIndicator.props).toHaveProperty('target');
  });

  test('returned element has target property in props', () => {
    const target = {
      type: 'item' as const,
      key: 'complex-key',
      dropPosition: 'after' as const,
    };

    const dropIndicator = renderDropIndicator!(target);

    expect(dropIndicator.props.target.type).toBe('item');
    expect(dropIndicator.props.target.key).toBe('complex-key');
    expect(dropIndicator.props.target.dropPosition).toBe('after');
  });
});

describe('Table Static Properties - Drop Indicator', () => {
  test('Table.renderDropIndicator is accessible', () => {
    expect(Table.renderDropIndicator).toBeDefined();
    expect(typeof Table.renderDropIndicator).toBe('function');
  });

  test('Table.renderDropIndicator matches renderDropIndicator export', () => {
    expect(Table.renderDropIndicator).toBe(renderDropIndicator);
  });

  test('Table has all drag and drop related exports', () => {
    expect(Table.renderDropIndicator).toBeDefined();
    expect(Table.renderDragPreview).toBeDefined();
  });
});

describe('renderDropIndicator Function Signature', () => {
  test('accepts item target with key and dropPosition', () => {
    const dropIndicator = renderDropIndicator!({
      type: 'item',
      key: '123',
      dropPosition: 'before',
    });

    expect(dropIndicator).toBeDefined();
  });

  test('accepts root target without key', () => {
    const dropIndicator = renderDropIndicator!({ type: 'root' });

    expect(dropIndicator).toBeDefined();
  });

  test('preserves all target properties', () => {
    const complexTarget = {
      type: 'item' as const,
      key: 'item-1',
      dropPosition: 'before' as const,
    };

    const dropIndicator = renderDropIndicator!(complexTarget);

    expect(dropIndicator.props.target).toStrictEqual(complexTarget);
  });
});

test('useTableContext throws outside Table', () => {
  expect(() => renderHook(() => useTableContext())).toThrow(
    'useTableContext must be used within a <Table> component'
  );
});

describe('Expandable rows', () => {
  const EXPAND_CONTROL = /expand|collapse/i;

  const rowOf = (text: string) =>
    // eslint-disable-next-line testing-library/no-node-access
    screen.getByText(text).closest('tr')!;

  test('setting treeColumn turns the table into a treegrid', () => {
    render(<ExpandableRows.Component />);

    expect(screen.getByRole('treegrid')).toBeInTheDocument();
    expect(screen.queryByRole('grid')).not.toBeInTheDocument();
  });

  test('marks the treegrid busy while loading', () => {
    const { rerender } = render(<ExpandableRows.Component loading />);

    expect(screen.getByRole('treegrid')).toHaveAttribute('aria-busy', 'true');

    rerender(<ExpandableRows.Component />);

    expect(screen.getByRole('treegrid')).not.toHaveAttribute('aria-busy');
  });

  test('a table without treeColumn stays a plain grid', () => {
    render(<Basic.Component />);

    expect(screen.getByRole('grid')).toBeInTheDocument();
    expect(screen.queryByRole('treegrid')).not.toBeInTheDocument();
  });

  test('group rows announce their collapsed state, leaf rows do not', () => {
    render(<ExpandableRows.Component />);

    expect(rowOf('Settlement run 1 Jul 2026')).toHaveAttribute(
      'aria-expanded',
      'false'
    );
    expect(rowOf('CLR-10240')).not.toHaveAttribute('aria-expanded');
  });

  test('collapsed child rows are not rendered at all', () => {
    render(<ExpandableRows.Component />);

    expect(screen.queryByText('CLR-10231')).not.toBeInTheDocument();
  });

  test('expanded child rows are real rows with tree semantics', () => {
    render(<ExpandableRowsDynamic.Component />);

    // `defaultExpandedKeys` pre-expands the June settlement run.
    const child = rowOf('CLR-10188');

    expect(child).toHaveAttribute('aria-level', '2');
    expect(child).toHaveAttribute('aria-posinset', '1');
    expect(child).toHaveAttribute('aria-setsize', '3');
    expect(child).toHaveAttribute('data-level', '2');
  });

  test('exactly one cell per row is marked as the tree column', () => {
    render(<ExpandableRowsDynamic.Component />);

    const child = rowOf('CLR-10188');
    // eslint-disable-next-line testing-library/no-node-access
    const cells = Array.from(child.querySelectorAll('[data-tree-column]'));

    expect(cells).toHaveLength(1);
    expect(cells[0]).toHaveTextContent('CLR-10188');
  });

  test('Table.ExpandableRows renders nothing for a row without children', () => {
    render(<ExpandableRowsDynamic.Component />);

    // The standalone clearing has no `children`, so it stays a leaf.
    expect(rowOf('CLR-10240')).not.toHaveAttribute('aria-expanded');
    expect(rowOf('CLR-10240')).toHaveAttribute('aria-level', '1');
  });

  test('selecting a group row leaves its children alone', async () => {
    render(<ExpandableRowsDynamic.Component selectionMode="multiple" />);

    // June is pre-expanded, so its children are there to check.
    const group = rowOf('Settlement run 1 Jun 2026');
    await userEvent.click(within(group).getByRole('checkbox'));

    expect(group).toHaveAttribute('aria-selected', 'true');
    expect(rowOf('CLR-10188')).toHaveAttribute('aria-selected', 'false');
    // No partial state either: `mixed` would promise a cascade that we don't do.
    expect(
      within(rowOf('CLR-10188')).getByRole<HTMLInputElement>('checkbox')
        .indeterminate
    ).toBe(false);
  });

  test('select-all yields the all sentinel and covers collapsed rows', async () => {
    // Easy to get backwards: select-all never enumerates keys, so the rows
    // missing from the DOM are covered anyway.
    const onSelectionChange = vi.fn();
    render(
      <ExpandableRowsDynamic.Component
        selectionMode="multiple"
        onSelectionChange={onSelectionChange}
      />
    );

    await userEvent.click(
      screen.getByRole('checkbox', { name: /select all/i })
    );

    expect(onSelectionChange).toHaveBeenCalledWith('all');

    // July was collapsed while select-all ran.
    const collapsed = rowOf('Settlement run 1 Jul 2026');
    await userEvent.click(
      within(collapsed).getByRole('button', { name: EXPAND_CONTROL })
    );

    expect(rowOf('CLR-10231')).toHaveAttribute('aria-selected', 'true');
  });

  test('expandable drives both the visuals and aria-expanded', () => {
    // `hasChildItems` drives the visuals, `hasChildRows` drives `aria-expanded`
    // — see TableRow. Both have to survive.
    render(<ExpandableRowsLazyChildren.Component />);

    const row = rowOf('Settlement run 1 May 2026');

    expect(row).toHaveAttribute('aria-expanded', 'false');
    expect(row).toHaveAttribute('data-has-child-items', 'true');
  });
});

describe('selectableRows', () => {
  // eslint-disable-next-line testing-library/no-node-access
  const rowOf = (text: string) => screen.getByText(text).closest('tr')!;
  const checkboxOf = (text: string) =>
    within(rowOf(text)).queryByRole('checkbox');

  const LEVEL = 'Standard price';
  const EMPTY_LEVEL = 'Staff';
  const ARTICLE = 'Dinner menu (79104)';

  test('a row outside the level has an empty selection cell and no selection state', () => {
    render(<ExpandableRowsSelectableLevel.Component />);

    expect(checkboxOf(ARTICLE)).toBeNull();
    // `false` would tell assistive technology the row could be selected.
    expect(rowOf(ARTICLE)).not.toHaveAttribute('aria-selected');
    // Unselectable by structure, which is not the same as disabled.
    expect(rowOf(ARTICLE)).not.toHaveAttribute('aria-disabled');
    // The cell stays, so the columns stay aligned.
    expect(rowOf(ARTICLE).cells).toHaveLength(rowOf(LEVEL).cells.length);
  });

  describe('a render prop on Table.Row', () => {
    const MarkedTable = (props: { selectableRows?: 'all' | 'top-level' }) => (
      <MarigoldProvider theme={theme}>
        <Table
          aria-label="Marked rows"
          selectionMode="multiple"
          treeColumn="name"
          defaultExpandedKeys={['group']}
          {...props}
        >
          <Table.Header>
            <Table.Column id="name" rowHeader>
              Name
            </Table.Column>
          </Table.Header>
          <Table.Body>
            <Table.Row
              id="group"
              render={domProps => (
                <tr
                  {...(domProps as ComponentProps<'tr'>)}
                  data-marked="group"
                />
              )}
            >
              <Table.Cell>Group</Table.Cell>
              <Table.Row
                id="child"
                render={domProps => (
                  <tr
                    {...(domProps as ComponentProps<'tr'>)}
                    data-marked="child"
                  />
                )}
              >
                <Table.Cell>Child</Table.Cell>
              </Table.Row>
            </Table.Row>
          </Table.Body>
        </Table>
      </MarigoldProvider>
    );

    test('still reaches the DOM when selectableRows is not set', () => {
      render(<MarkedTable />);

      expect(rowOf('Group')).toHaveAttribute('data-marked', 'group');
      expect(rowOf('Child')).toHaveAttribute('data-marked', 'child');
    });

    test('still reaches the DOM on a row outside the level, without aria-selected', () => {
      render(<MarkedTable selectableRows="top-level" />);

      expect(rowOf('Group')).toHaveAttribute('data-marked', 'group');
      expect(rowOf('Child')).toHaveAttribute('data-marked', 'child');
      expect(rowOf('Child')).not.toHaveAttribute('aria-selected');
    });
  });

  test('the level decides, not whether a row has children', () => {
    render(<ExpandableRowsSelectableLevel.Component />);

    expect(checkboxOf(LEVEL)).toBeInTheDocument();
    expect(checkboxOf(EMPTY_LEVEL)).toBeInTheDocument();
    expect(rowOf(EMPTY_LEVEL)).toHaveAttribute('aria-selected', 'false');
  });

  test('the table-wide disabledBehavior does not disable rows outside the level', () => {
    render(
      <ExpandableRowsSelectableLevel.Component
        disabledKeys={['level-1']}
        disabledBehavior="all"
      />
    );

    expect(rowOf('Reduced')).toHaveAttribute('aria-disabled', 'true');
    expect(rowOf(ARTICLE)).not.toHaveAttribute('aria-disabled');
  });

  test('a row outside the level that the consumer disabled stays disabled', () => {
    render(
      <ExpandableRowsSelectableLevel.Component
        disabledKeys={['article-79105']}
        disabledBehavior="all"
      />
    );

    expect(rowOf('Welcome drink (79105)')).toHaveAttribute(
      'aria-disabled',
      'true'
    );
    expect(rowOf(ARTICLE)).not.toHaveAttribute('aria-disabled');
  });

  test('a consumer-disabled row outside the level stays disabled in a dynamic collection without ids', () => {
    // React Aria clones the key from `item.id` onto a row without an `id`
    // prop, scoped to its parent for nested rows ("group:child-b"). The row
    // sees the same key `disabledKeys` is matched against.
    type Item = { id: string; name: string; rows?: Item[] };
    const items: Item[] = [
      {
        id: 'group',
        name: 'Group',
        rows: [
          { id: 'child-a', name: 'Child A' },
          { id: 'child-b', name: 'Child B' },
        ],
      },
    ];
    const renderRow = (item: Item) => (
      <Table.Row>
        <Table.Cell>{item.name}</Table.Cell>
        <Table.ExpandableRows items={item.rows}>
          {renderRow}
        </Table.ExpandableRows>
      </Table.Row>
    );

    render(
      <MarigoldProvider theme={theme}>
        <Table
          aria-label="Dynamic rows"
          selectionMode="multiple"
          treeColumn="name"
          selectableRows="top-level"
          defaultExpandedKeys={['group']}
          disabledKeys={['group:child-b']}
          disabledBehavior="all"
        >
          <Table.Header>
            <Table.Column id="name" rowHeader>
              Name
            </Table.Column>
          </Table.Header>
          <Table.Body items={items}>{renderRow}</Table.Body>
        </Table>
      </MarigoldProvider>
    );

    expect(rowOf('Child B')).toHaveAttribute('aria-disabled', 'true');
    expect(rowOf('Child A')).not.toHaveAttribute('aria-disabled');
  });

  test.each(['disabled', 'isDisabled'] as const)(
    'a row outside the level disabled with `%s` stays disabled',
    prop => {
      type Item = { id: string; name: string; rows?: Item[] };
      const items: Item[] = [
        {
          id: 'group',
          name: 'Group',
          rows: [
            { id: 'child-a', name: 'Child A' },
            { id: 'child-b', name: 'Child B' },
          ],
        },
      ];
      const renderRow = (item: Item) => (
        <Table.Row {...(item.id === 'child-b' && { [prop]: true })}>
          <Table.Cell>{item.name}</Table.Cell>
          <Table.ExpandableRows items={item.rows}>
            {renderRow}
          </Table.ExpandableRows>
        </Table.Row>
      );

      render(
        <MarigoldProvider theme={theme}>
          <Table
            aria-label="Dynamic rows"
            selectionMode="multiple"
            treeColumn="name"
            selectableRows="top-level"
            defaultExpandedKeys={['group']}
            disabledBehavior="all"
          >
            <Table.Header>
              <Table.Column id="name" rowHeader>
                Name
              </Table.Column>
            </Table.Header>
            <Table.Body items={items}>{renderRow}</Table.Body>
          </Table>
        </MarigoldProvider>
      );

      expect(rowOf('Child B')).toHaveAttribute('aria-disabled', 'true');
      expect(rowOf('Child A')).not.toHaveAttribute('aria-disabled');
    }
  );

  describe('disabledKeys in the table context', () => {
    // An inline `disabledKeys` is a new array on every render. In the context
    // it would re-render every row, so it is only there when rows read it.
    const seen: unknown[] = [];
    const Probe = () => {
      seen.push(useTableContext().disabledKeys);
      return null;
    };
    const ProbedTable = (props: { selectableRows?: 'all' | 'top-level' }) => (
      <MarigoldProvider theme={theme}>
        <Table
          aria-label="Probed"
          selectionMode="multiple"
          disabledKeys={['a']}
          {...props}
        >
          <Table.Header>
            <Table.Column rowHeader>Name</Table.Column>
          </Table.Header>
          <Table.Body>
            <Table.Row id="a">
              <Table.Cell>
                <Probe />A
              </Table.Cell>
            </Table.Row>
          </Table.Body>
        </Table>
      </MarigoldProvider>
    );

    afterEach(() => {
      seen.length = 0;
    });

    test('is left out when every row is selectable', () => {
      render(<ProbedTable />);

      expect(seen.length).toBeGreaterThan(0);
      expect(seen.every(keys => keys === undefined)).toBe(true);
    });

    test('is passed when a level is selectable', () => {
      render(<ProbedTable selectableRows="top-level" />);

      expect(seen.at(-1)).toEqual(['a']);
    });
  });

  test('a disabled row on the selectable level keeps its disabled checkbox', () => {
    render(
      <ExpandableRowsSelectableLevel.Component
        disabledKeys={['level-1']}
        disabledBehavior="selection"
      />
    );

    expect(checkboxOf('Reduced')).toBeDisabled();
  });

  test('"nested" moves the checkbox from the groups to their children', () => {
    render(<ExpandableRowsSelectableLevel.Component selectableRows="nested" />);

    expect(checkboxOf(LEVEL)).toBeNull();
    expect(rowOf(LEVEL)).not.toHaveAttribute('aria-selected');
    expect(checkboxOf(ARTICLE)).toBeInTheDocument();
  });

  test('"all" leaves every row selectable, as before', () => {
    render(<ExpandableRowsSelectableLevel.Component selectableRows="all" />);

    expect(checkboxOf(LEVEL)).toBeInTheDocument();
    expect(checkboxOf(ARTICLE)).toBeInTheDocument();
    expect(rowOf(ARTICLE)).toHaveAttribute('aria-selected', 'false');
  });

  test('warns when "nested" is set without a treeColumn', () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});

    render(
      <ExpandableRowsSelectableLevel.Component
        selectableRows="nested"
        treeColumn={undefined}
      />
    );

    expect(warnSpy).toHaveBeenCalledWith(
      expect.stringContaining('[Table] `selectableRows="nested"`')
    );

    warnSpy.mockRestore();
  });

  test('does not warn for "top-level" without a treeColumn', () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});

    render(<ExpandableRowsSelectableLevel.Component treeColumn={undefined} />);

    expect(warnSpy).not.toHaveBeenCalledWith(
      expect.stringContaining('selectableRows')
    );

    warnSpy.mockRestore();
  });
});

describe('treeIndent', () => {
  // The value's own box, which sits in the tree column's second track.
  const xOf = (text: string) =>
    screen.getByText(text).getBoundingClientRect().left;

  const LEVEL = 'Standard price';
  const ARTICLE = 'Dinner menu (79104)';

  test('by default a child row indents one step past its group label', () => {
    render(<ExpandableRowsSelectableLevel.Component />);

    expect(xOf(ARTICLE)).toBeGreaterThan(xOf(LEVEL));
  });

  test('"aligned" puts the first nested level at the group label', () => {
    render(<ExpandableRowsSelectableLevel.Component treeIndent="aligned" />);

    expect(xOf(ARTICLE)).toBeCloseTo(xOf(LEVEL), 0);
  });

  test('"aligned" keeps the header at the same x as the top-level values', () => {
    render(<ExpandableRowsSelectableLevel.Component treeIndent="aligned" />);

    expect(xOf('Price level')).toBeCloseTo(xOf(LEVEL), 0);
  });
});

describe('sticky columns', () => {
  test('a cell spanning several columns does not stick', () => {
    render(
      <GuestTable
        columns={
          <>
            <Table.Column rowHeader sticky="start">
              Guest
            </Table.Column>
            <Table.Column>Seat</Table.Column>
          </>
        }
      >
        <Table.Row id="a">
          <Table.Cell>Alma Fischer</Table.Cell>
          <Table.Cell>12</Table.Cell>
        </Table.Row>
        <Table.Row id="b">
          <Table.Cell colSpan={2}>Nobody else yet</Table.Cell>
        </Table.Row>
      </GuestTable>
    );

    expect(
      screen.getByRole('rowheader', { name: 'Alma Fischer' })
    ).toHaveAttribute('data-sticky', 'start');
    expect(
      screen.getByRole('rowheader', { name: 'Nobody else yet' })
    ).not.toHaveAttribute('data-sticky');
  });

  // Without scroll-driven animations the edge is a static line by design.
  test.skipIf(!CSS.supports('animation-timeline: scroll()'))(
    'shows no edge while there is nothing to scroll',
    () => {
      render(
        <GuestTable
          columns={
            <>
              <Table.Column rowHeader sticky="start">
                Guest
              </Table.Column>
              <Table.Column>Seat</Table.Column>
            </>
          }
        >
          <Table.Row id="a">
            <Table.Cell>Alma Fischer</Table.Cell>
            <Table.Cell>12</Table.Cell>
          </Table.Row>
        </GuestTable>
      );

      const guest = screen.getByRole('rowheader', { name: 'Alma Fischer' });
      expect(getComputedStyle(guest, '::after').opacity).toBe('0');
    }
  );

  test('warns once when sticky is set away from its edge', () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});

    render(
      <GuestTable
        columns={
          <>
            <Table.Column rowHeader>Guest</Table.Column>
            <Table.Column sticky="start">Seat</Table.Column>
            <Table.Column sticky="end">Table</Table.Column>
            <Table.Column>Course</Table.Column>
          </>
        }
      >
        <Table.Row id="a">
          <Table.Cell>Alma Fischer</Table.Cell>
          <Table.Cell>12</Table.Cell>
          <Table.Cell>3</Table.Cell>
          <Table.Cell>Fish</Table.Cell>
        </Table.Row>
      </GuestTable>
    );

    const stickyWarnings = warnSpy.mock.calls.filter(([message]) =>
      String(message).includes('sticky')
    );

    expect(stickyWarnings).toHaveLength(1);
    expect(stickyWarnings[0][0]).toContain('column 2, column 3');

    warnSpy.mockRestore();
  });
});

describe('disabled on Table.Row', () => {
  const renderRow = (props: Partial<TableRowProps>) =>
    render(
      <GuestTable>
        <Table.Row id="anna">
          <Table.Cell>Anna</Table.Cell>
          <Table.Cell>A1</Table.Cell>
        </Table.Row>
        <Table.Row id="ben" {...props}>
          <Table.Cell>Ben</Table.Cell>
          <Table.Cell>A2</Table.Cell>
        </Table.Row>
      </GuestTable>
    );
  const ben = () => rowNamed(/Ben/);

  test('disabled disables the row', () => {
    renderRow({ disabled: true });
    expect(ben()).toHaveAttribute('aria-disabled', 'true');
  });

  test('isDisabled still disables the row', () => {
    renderRow({ isDisabled: true });
    expect(ben()).toHaveAttribute('aria-disabled', 'true');
  });

  test('disabled wins over isDisabled', () => {
    renderRow({ disabled: false, isDisabled: true });
    expect(ben()).not.toHaveAttribute('aria-disabled');
  });
});
