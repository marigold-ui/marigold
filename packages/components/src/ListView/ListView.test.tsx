import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode, Ref } from 'react';
import { memo } from 'react';
import { afterEach, vi } from 'vitest';
import { announce } from '@react-aria/live-announcer';
import { theme } from '@marigold/theme-rui';
import { Button } from '../Button/Button';
import { ButtonGroup } from '../ButtonGroup/ButtonGroup';
import { Description } from '../Description/Description';
import { MarigoldProvider } from '../Provider/MarigoldProvider';
import { Text } from '../Text/Text';
import { TextValue } from '../TextValue/TextValue';
import { ListView } from './ListView';
import type { ListViewProps } from './ListView';
import {
  Basic,
  EmptyState,
  InPanel,
  MultipleSelection,
  NotificationsFeed,
  SkeletonItems,
  WithDescription,
  WithSelectAll,
} from './ListView.stories';
import { __resetStackedActionsWarning } from './ListViewItem';

vi.mock('@react-aria/live-announcer', () => ({
  announce: vi.fn(),
}));

afterEach(() => {
  vi.mocked(announce).mockClear();
});

const user = userEvent.setup({ pointerEventsCheck: 0 });

// What react-aria's `isMac()` reads in a browser without `userAgentData`.
const modKey = /^Mac/i.test(navigator.platform) ? 'Meta' : 'Control';

describe('ListView', () => {
  describe('rendering', () => {
    test('renders a non-form grid with the expected number of rows', () => {
      render(<Basic.Component />);

      const grid = screen.getByRole('grid', { name: 'Recent files' });
      const rows = screen.getAllByRole('row');

      expect(grid).toBeInTheDocument();
      expect(rows).toHaveLength(3);
    });

    test('rows have no aria-selected without a selectionMode', () => {
      render(<Basic.Component />);

      for (const row of screen.getAllByRole('row')) {
        expect(row).not.toHaveAttribute('aria-selected');
      }
    });

    test('forwards refs to the underlying HTMLElement', () => {
      const ref: { current: HTMLDivElement | null } = { current: null };

      render(<Basic.Component ref={ref as Ref<HTMLDivElement>} />);

      expect(ref.current).toBeInstanceOf(HTMLElement);
    });
  });

  describe('keyboard navigation', () => {
    test('arrow keys move focus between rows, skipping the disabled row', async () => {
      render(<Basic.Component />);

      const rows = screen.getAllByRole('row');
      rows[0].focus();
      expect(rows[0]).toHaveFocus();

      // rows[1] ("Budget draft") is in `disabledKeys` and is skipped.
      await user.keyboard('{ArrowDown}');
      expect(rows[2]).toHaveFocus();

      await user.keyboard('{ArrowUp}');
      expect(rows[0]).toHaveFocus();
    });

    test('arrow right reaches a nested interactive control inside the focused row', async () => {
      render(<NotificationsFeed.Component />);

      const rows = screen.getAllByRole('row');
      rows[0].focus();

      await user.keyboard('{ArrowRight}');

      const [archive] = screen.getAllByRole('button', { name: 'Archive' });
      expect(archive).toHaveFocus();
    });

    test('arrow left returns focus from a nested control to its row', async () => {
      render(<NotificationsFeed.Component />);

      const rows = screen.getAllByRole('row');
      rows[0].focus();
      await user.keyboard('{ArrowRight}');

      await user.keyboard('{ArrowLeft}');

      expect(rows[0]).toHaveFocus();
    });

    test('tab leaves the list rather than entering the focused row', async () => {
      render(<NotificationsFeed.Component />);

      const rows = screen.getAllByRole('row');
      rows[0].focus();

      await user.tab();

      for (const element of [
        ...screen.getAllByRole('row'),
        ...screen.getAllByRole('button'),
      ]) {
        expect(element).not.toHaveFocus();
      }
    });
  });

  describe('textValue', () => {
    test('names the row, and a missing one warns exactly once (RAC only)', () => {
      const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});

      render(
        <MarigoldProvider theme={theme}>
          <ListView aria-label="Test">
            <ListView.Item id="named" textValue="Named row">
              <Description>Has a textValue</Description>
            </ListView.Item>
            <ListView.Item id="row">
              <Description>No textValue provided</Description>
            </ListView.Item>
          </ListView>
        </MarigoldProvider>
      );

      // RAC appends a row's `<Description>` to its name via `aria-labelledby`,
      // so the accessible name starts with — but isn't only — the textValue.
      expect(
        screen.getByRole('row', { name: /^Named row/ })
      ).toBeInTheDocument();
      // RAC's GridList already warns about a missing `textValue`, so
      // ListView.Item deliberately adds none of its own — one mistake must
      // not produce two console lines.
      expect(warnSpy).toHaveBeenCalledTimes(1);
      expect(warnSpy).toHaveBeenCalledWith(
        expect.stringContaining('<GridListItem>')
      );

      warnSpy.mockRestore();
    });
  });

  describe('row layout', () => {
    // Every region is placed by the row's CSS grid, and `data-grid-area` is
    // what the slot contexts publish. Asserting it is asserting the placement.
    const RowText = memo(() => (
      <>
        <TextValue>Wrapped label</TextValue>
        <Description>Wrapped description</Description>
      </>
    ));

    const renderRow = (children: ReactNode) =>
      render(
        <MarigoldProvider theme={theme}>
          <ListView aria-label="Layout">
            <ListView.Item id="row" textValue="Wrapped label">
              {children}
            </ListView.Item>
          </ListView>
        </MarigoldProvider>
      );

    test('places text authored through a fragment behind `memo()`', () => {
      renderRow(<RowText />);

      expect(screen.getByText('Wrapped label')).toHaveAttribute(
        'data-grid-area',
        'label'
      );
      expect(screen.getByText('Wrapped description')).toHaveAttribute(
        'data-grid-area',
        'description'
      );
    });

    // A description is not restricted to a plain string: inline markup inside
    // it stays in the description cell, so a row can emphasise part of its
    // supporting text.
    test('keeps inline markup inside the description cell', () => {
      renderRow(
        <>
          <TextValue>Quarterly report</TextValue>
          <Description>
            Updated <strong>today</strong>
          </Description>
        </>
      );

      const description = screen.getByText(/Updated/);

      expect(description).toHaveAttribute('data-grid-area', 'description');
      expect(description).toContainElement(screen.getByText('today'));
    });

    test('places a single trailing control in the actions cell', () => {
      renderRow(
        <>
          <TextValue>Row</TextValue>
          <Button size="icon" aria-label="Dismiss" />
        </>
      );

      const dismiss = screen.getByRole('button', { name: 'Dismiss' });

      expect(dismiss).toHaveAttribute('data-grid-area', 'actions');
      // The placement className rides on the same context as the attribute.
      expect(dismiss.className).toContain('[grid-area:actions]');
    });

    test('places a `<ButtonGroup>` of controls in the actions cell, not its buttons', () => {
      renderRow(
        <>
          <TextValue>Row</TextValue>
          <ButtonGroup>
            <Button size="icon" aria-label="Dismiss" />
            <Button size="icon" aria-label="Archive" />
          </ButtonGroup>
        </>
      );

      const group = screen.getByRole('toolbar');
      const dismiss = screen.getByRole('button', { name: 'Dismiss' });

      // ButtonGroup re-provides its own context, so the positional className
      // stays on the group and only the cascade reaches its children.
      expect(group).toHaveAttribute('data-grid-area', 'actions');
      expect(dismiss).not.toHaveAttribute('data-grid-area');
    });

    test('wraps a string child so the shorthand row gets the label cell', () => {
      renderRow('Plain string row');

      expect(screen.getByText('Plain string row')).toHaveAttribute(
        'data-grid-area',
        'label'
      );
    });

    // Inline markup is how a row emphasises part of its text — `<Text>` reads
    // the row's slot context only when it renders through RAC, which it does
    // for `as="span"` inside a slotted parent.
    test('keeps a nested `<Text>` inside the cell of its slotted parent', () => {
      renderRow(
        <TextValue>
          Deploy{' '}
          <Text as="span" weight="bold">
            succeeded
          </Text>
        </TextValue>
      );

      const label = screen.getByText(/Deploy/);

      expect(label).toHaveAttribute('data-grid-area', 'label');
      expect(label).toContainElement(screen.getByText('succeeded'));
    });

    // A row with two trailing controls places both in the same cell, so they
    // stack. The types can't express "wrap them", so a dev warning does.
    test('warns when more than one control claims the actions cell', () => {
      // `hasWarnedStackedActions` is module-scoped and fires once per
      // process, so reset it here rather than relying on this being the
      // first offending row rendered in the file.
      __resetStackedActionsWarning();
      const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});

      renderRow(
        <>
          <TextValue>Row</TextValue>
          <Button size="icon" aria-label="Dismiss" />
          <Button size="icon" aria-label="Archive" />
        </>
      );

      expect(warnSpy).toHaveBeenCalledWith(
        expect.stringContaining('more than one trailing control')
      );

      warnSpy.mockRestore();
    });
  });

  describe('row padding inside a bled container', () => {
    // `--bleed-px` is a cross-component contract: a bled `Panel.Content`
    // publishes it, and the list sources its row padding from it so row text
    // lines up with the Panel title. Nothing type-checks that wiring, so
    // assert both halves the way `Accordion`/`Table` do — otherwise renaming
    // `--panel-px`, or moving which element publishes `--bleed-px`, silently
    // reverts the list to its standalone padding with every test still green.
    test('sources the row padding from the container `--bleed-px`', () => {
      render(<InPanel.Component />);

      const list = screen.getByRole('grid', { name: 'Attachments' });

      // eslint-disable-next-line testing-library/no-node-access
      expect(list.parentElement!.className).toContain(
        '[--listview-item-px:var(--bleed-px,var(--spacing-stretch-regular-x))]'
      );
      // The publisher half: `Panel.Content bleed` declares the property the
      // list above reads. Match the declaration (`--bleed-px:`), not a bare
      // `--bleed-px`, which the list's own `var()` reference would also match.
      // eslint-disable-next-line testing-library/no-node-access
      const contentWrapper = list.closest('[class*="[--bleed-px:"]')!;
      expect(contentWrapper).not.toBeNull();
      expect(contentWrapper.className).toContain(
        '[--bleed-px:var(--panel-px)]'
      );
    });

    test('falls back to the standalone padding outside a bled container', () => {
      render(
        <MarigoldProvider theme={theme}>
          <ListView aria-label="Standalone">
            <ListView.Item id="row" textValue="Row">
              <TextValue>Row</TextValue>
            </ListView.Item>
          </ListView>
        </MarigoldProvider>
      );

      const list = screen.getByRole('grid', { name: 'Standalone' });

      // eslint-disable-next-line testing-library/no-node-access
      expect(list.closest('[class*="[--bleed-px:"]')).toBeNull();
      // eslint-disable-next-line testing-library/no-node-access
      expect(list.parentElement!.className).toContain(
        'var(--bleed-px,var(--spacing-stretch-regular-x))'
      );
    });
  });

  describe('emptyState', () => {
    test('renders the emptyState content when there are no items', () => {
      render(<EmptyState.Component />);

      expect(screen.getByText('No resources yet.')).toBeInTheDocument();
      // RAC's GridList still renders one structural row to host the empty
      // state (for the grid's live region), so assert there's exactly that
      // one row rather than zero rows outright.
      expect(screen.getAllByRole('row')).toHaveLength(1);
    });

    // The story above covers the dynamic form (`items={[]}` + a render
    // function). Static children go through RAC's other collection path, and
    // that is the form the docs demo uses — mirroring `table-empty.demo.tsx`.
    test('renders the emptyState content for an empty static collection', () => {
      render(
        <MarigoldProvider theme={theme}>
          <ListView aria-label="Resources" emptyState={<div>Nothing here</div>}>
            {[]}
          </ListView>
        </MarigoldProvider>
      );

      expect(screen.getByText('Nothing here')).toBeInTheDocument();
      expect(screen.getAllByRole('row')).toHaveLength(1);
    });
  });

  describe('Title as span', () => {
    test('a row using <Title> does not emit a document heading', () => {
      render(<WithDescription.Component />);

      expect(screen.queryAllByRole('heading')).toHaveLength(0);
      expect(screen.getByText('Acme Inc').tagName).toBe('SPAN');
    });

    // `<Title>` and `<TextValue>` are alternatives for the same text, so they
    // resolve to the same cell — the attribute names the cell, not the slot.
    test('a <Title> row claims the label cell', () => {
      render(<WithDescription.Component />);

      expect(screen.getByText('Acme Inc')).toHaveAttribute(
        'data-grid-area',
        'label'
      );
    });
  });

  describe('selection', () => {
    test('marks the grid multiselectable in multiple mode', () => {
      render(<MultipleSelection.Component />);

      expect(screen.getByRole('grid')).toHaveAttribute(
        'aria-multiselectable',
        'true'
      );
    });

    test('leaves the grid single-selectable in single mode', () => {
      render(<MultipleSelection.Component selectionMode="single" />);

      expect(screen.getByRole('grid')).not.toHaveAttribute(
        'aria-multiselectable'
      );
    });

    test('reports the selection as a Set of keys', async () => {
      const onSelectionChange = vi.fn();
      render(
        <MultipleSelection.Component onSelectionChange={onSelectionChange} />
      );

      await user.click(screen.getByRole('row', { name: /gasometer/i }));

      // A `Selection` is a `Set` subclass, so compare contents not identity.
      expect([...onSelectionChange.mock.calls[0][0]]).toEqual(['gasometer']);
    });

    test('marks every row when the selection is the `all` sentinel', () => {
      render(<MultipleSelection.Component selectedKeys="all" />);

      for (const row of screen.getAllByRole('row')) {
        expect(row).toHaveAttribute('aria-selected', 'true');
      }
    });

    test('honors a controlled selection', () => {
      render(<MultipleSelection.Component selectedKeys={['tempodrom']} />);

      expect(screen.getByRole('row', { name: /tempodrom/i })).toHaveAttribute(
        'aria-selected',
        'true'
      );
      expect(screen.getByRole('row', { name: /gasometer/i })).toHaveAttribute(
        'aria-selected',
        'false'
      );
    });

    test('a disabled row cannot be selected', async () => {
      const onSelectionChange = vi.fn();
      render(
        <MultipleSelection.Component
          disabledKeys={['tempodrom']}
          onSelectionChange={onSelectionChange}
        />
      );

      await user.click(screen.getByRole('row', { name: /tempodrom/i }));

      expect(onSelectionChange).not.toHaveBeenCalled();
    });

    // `disabledBehavior="selection"` is deliberately not a story: RAC sets
    // neither `data-disabled` nor `aria-disabled` in that mode, so the row
    // renders and announces like any other and only its checkbox is disabled.
    // The behaviour is worth pinning; the appearance is not worth publishing.
    test('a selection-disabled row takes focus but cannot be selected', async () => {
      const onSelectionChange = vi.fn();
      render(
        <MultipleSelection.Component
          disabledKeys={['tempodrom']}
          disabledBehavior="selection"
          onSelectionChange={onSelectionChange}
        />
      );

      const rows = screen.getAllByRole('row');
      rows[0].focus();

      await user.keyboard('{ArrowDown}');

      expect(rows[1]).toHaveFocus();

      await user.keyboard(' ');

      // RAC drops `aria-selected` altogether rather than reporting `false`: a
      // row that cannot be selected should not advertise a selection state.
      expect(rows[1]).not.toHaveAttribute('aria-selected');
      expect(onSelectionChange).not.toHaveBeenCalled();
    });

    test('keeps the interactive cursor off a disabled row', () => {
      render(<MultipleSelection.Component disabledKeys={['tempodrom']} />);

      const enabled = screen.getByRole('row', { name: /gasometer/i });
      const disabled = screen.getByRole('row', { name: /tempodrom/i });

      // The pointer is gated behind `not-disabled:`: ungated, a
      // `data-selection-mode:cursor-pointer` outranks `disabled:cursor-not-allowed`
      // on source order and the disabled row still invites a click.
      expect(getComputedStyle(enabled).cursor).toBe('pointer');
      expect(getComputedStyle(disabled).cursor).toBe('not-allowed');
    });
  });

  describe('select-all header', () => {
    test('is not a row of the collection', () => {
      render(<WithSelectAll.Component />);

      const grid = screen.getByRole('grid', { name: 'Venues' });
      const selectAll = screen.getByRole('checkbox', { name: 'Select all' });

      expect(screen.getAllByRole('row')).toHaveLength(3);
      expect(grid).not.toContainElement(selectAll);
    });

    test('renders nothing in the other selection modes', () => {
      render(<WithSelectAll.Component selectionMode="single" />);

      expect(
        screen.queryByRole('checkbox', { name: 'Select all' })
      ).not.toBeInTheDocument();
    });

    test('reads as fully selected once every selectable row is', async () => {
      render(
        <WithSelectAll.Component
          disabledKeys={['tempodrom', 'columbiahalle']}
        />
      );

      await user.click(screen.getByRole('row', { name: /gasometer/i }));

      expect(
        screen.getByRole('checkbox', { name: 'Select all' })
      ).toBeChecked();
    });

    test('selects the remaining rows when pressed on a partial selection', async () => {
      const onSelectionChange = vi.fn();
      render(<WithSelectAll.Component onSelectionChange={onSelectionChange} />);

      await user.click(screen.getByRole('row', { name: /gasometer/i }));
      await user.click(screen.getByRole('checkbox', { name: 'Select all' }));

      expect(onSelectionChange).toHaveBeenLastCalledWith('all');
    });

    test('warns about a row it cannot address', () => {
      const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});

      render(
        <MarigoldProvider theme={theme}>
          <ListView aria-label="Venues" selectionMode="multiple" allowSelectAll>
            <ListView.Item textValue="Keyless" />
          </ListView>
        </MarigoldProvider>
      );

      expect(warnSpy).toHaveBeenCalledWith(
        expect.stringContaining('Give every item an `id`')
      );

      warnSpy.mockRestore();
    });

    test('describes the select-all with the count', () => {
      render(<WithSelectAll.Component />);

      expect(
        screen.getByRole('checkbox', { name: 'Select all' })
      ).toHaveAccessibleDescription('0 of 3 selected Venues');
    });

    test('has nothing to address in an empty list', () => {
      render(
        <MarigoldProvider theme={theme}>
          <ListView aria-label="Venues" selectionMode="multiple" allowSelectAll>
            {[]}
          </ListView>
        </MarigoldProvider>
      );

      expect(
        screen.getByRole('checkbox', { name: 'Select all' })
      ).toBeDisabled();
    });

    test('leaves the selection alone when it may not be emptied', async () => {
      const onSelectionChange = vi.fn();
      render(
        <WithSelectAll.Component
          disallowEmptySelection
          onSelectionChange={onSelectionChange}
        />
      );

      const selectAll = screen.getByRole('checkbox', { name: 'Select all' });
      await user.click(selectAll);
      onSelectionChange.mockClear();

      await user.click(selectAll);

      expect(onSelectionChange).not.toHaveBeenCalled();
      expect(selectAll).toBeChecked();
    });

    test('reports the sentinel even when a disabled row is selected', async () => {
      const onSelectionChange = vi.fn();
      render(
        <WithSelectAll.Component
          disabledKeys={['tempodrom']}
          defaultSelectedKeys={['tempodrom']}
          onSelectionChange={onSelectionChange}
        />
      );

      await user.click(screen.getByRole('checkbox', { name: 'Select all' }));

      // The sentinel goes out whatever the data holds.
      expect(onSelectionChange).toHaveBeenLastCalledWith('all');
    });

    test('reports the same value as Mod+A on the rows', async () => {
      const onSelectionChange = vi.fn();
      render(<WithSelectAll.Component onSelectionChange={onSelectionChange} />);

      await user.click(screen.getByRole('checkbox', { name: 'Select all' }));
      const fromHeader = onSelectionChange.mock.lastCall;

      await user.click(screen.getByRole('row', { name: /gasometer/i }));
      await user.keyboard(`{${modKey}>}a{/${modKey}}`);

      expect(onSelectionChange.mock.lastCall).toStrictEqual(fromHeader);
      expect(fromHeader).toStrictEqual(['all']);
    });

    test('does not select a disabled row when clearing from `all`', async () => {
      const onSelectionChange = vi.fn();
      render(
        <WithSelectAll.Component
          disabledKeys={['tempodrom']}
          onSelectionChange={onSelectionChange}
        />
      );

      const selectAll = screen.getByRole('checkbox', { name: 'Select all' });
      const disabledRow = screen.getByRole('row', { name: /tempodrom/i });

      await user.click(selectAll);
      expect(disabledRow).not.toHaveAttribute('aria-selected', 'true');

      await user.click(selectAll);

      expect(onSelectionChange).toHaveBeenLastCalledWith(new Set());
      expect(disabledRow).not.toHaveAttribute('aria-selected', 'true');
    });

    test('reads as mixed while only a disabled row is selected', () => {
      render(
        <WithSelectAll.Component
          disabledKeys={['tempodrom']}
          defaultSelectedKeys={['tempodrom']}
        />
      );

      // `<Table>` reads `!isEmpty && !isSelectAll`: mixed, not unchecked.
      expect(
        screen.getByRole('checkbox', { name: 'Select all' })
      ).toBePartiallyChecked();
    });

    test('names the list in the description when it has a visible label', () => {
      render(
        <MarigoldProvider theme={theme}>
          <span id="venues-label">Venues</span>
          <ListView
            aria-labelledby="venues-label"
            selectionMode="multiple"
            allowSelectAll
          >
            <ListView.Item id="gasometer" textValue="Gasometer">
              <TextValue>Gasometer</TextValue>
            </ListView.Item>
          </ListView>
        </MarigoldProvider>
      );

      expect(
        screen.getByRole('checkbox', { name: 'Select all' })
      ).toHaveAccessibleDescription('0 of 1 selected Venues');
    });
  });

  describe('types', () => {
    interface Venue {
      id: string;
      name: string;
    }
    const venues: Venue[] = [
      { id: 'a', name: 'Alte Oper' },
      { id: 'b', name: 'Bürgerhaus' },
    ];
    const renderThemed = (ui: ReactNode) =>
      render(<MarigoldProvider theme={theme}>{ui}</MarigoldProvider>);

    test('infers the item type from items and passes it to the render function', () => {
      renderThemed(
        <ListView aria-label="Venues" items={venues}>
          {venue => {
            expectTypeOf(venue).toEqualTypeOf<Venue>();
            return <ListView.Item id={venue.id}>{venue.name}</ListView.Item>;
          }}
        </ListView>
      );

      expect(screen.getAllByRole('row')).toHaveLength(2);
    });

    test('accepts a render function typed with the item type', () => {
      const renderVenue = (venue: Venue) => (
        <ListView.Item id={venue.id}>{venue.name}</ListView.Item>
      );

      renderThemed(
        <ListView aria-label="Venues" items={venues}>
          {renderVenue}
        </ListView>
      );

      expect(screen.getAllByRole('row')).toHaveLength(2);
    });

    test('keeps the patterns that compiled before', () => {
      const props: ListViewProps = { 'aria-label': 'Venues', items: venues };
      expectTypeOf(props.items).toEqualTypeOf<Iterable<object> | undefined>();

      renderThemed(
        <>
          <ListView {...props}>
            {(item: object) => (
              <ListView.Item id={(item as Venue).id}>row</ListView.Item>
            )}
          </ListView>
          {/* Consumer code typed with `any` must keep compiling. The `any` is
              the case under test, not a shortcut. */}
          <ListView aria-label="Any" items={venues as any[]}>
            {(item: any) => <ListView.Item id={item.id}>row</ListView.Item>}
          </ListView>
        </>
      );

      expect(screen.getAllByRole('row')).toHaveLength(4);
    });
  });

  describe('loading', () => {
    test('marks the grid busy and announces the loading state', () => {
      render(<EmptyState.Component loading />);

      expect(screen.getByRole('grid')).toHaveAttribute('aria-busy', 'true');
      expect(announce).toHaveBeenCalledExactlyOnceWith('Loading...', 'polite');
    });

    test('keeps the empty state without skeletonItemCount', () => {
      render(<EmptyState.Component loading />);

      expect(screen.getByText('No resources yet.')).toBeInTheDocument();
    });

    test('shows the rows, not skeletons, when they are already there', () => {
      render(<Basic.Component loading skeletonItemCount={2} />);

      expect(screen.queryByRole('row', { name: 'Loading...' })).toBeNull();
    });

    test('keeps every item of a one-shot iterable without skeleton props', () => {
      function* venues() {
        yield { id: 'hall', name: 'Concert hall' };
        yield { id: 'club', name: 'Jazz club' };
        yield { id: 'arena', name: 'Arena' };
      }

      render(
        <MarigoldProvider theme={theme}>
          <ListView aria-label="Venues" items={venues()}>
            {venue => (
              <ListView.Item textValue={venue.name}>{venue.name}</ListView.Item>
            )}
          </ListView>
        </MarigoldProvider>
      );

      expect(screen.getAllByRole('row')).toHaveLength(3);
    });

    test('keeps a controlled selection when Escape is pressed over skeletons', async () => {
      const onSelectionChange = vi.fn();
      render(
        <SkeletonItems.Component
          selectedKeys={['report']}
          onSelectionChange={onSelectionChange}
        />
      );

      await user.tab();
      expect(screen.getByRole('grid')).toHaveFocus();
      await user.keyboard('{Escape}');

      expect(onSelectionChange).not.toHaveBeenCalled();
    });

    const VenueList = ({
      loading,
      venues,
      skeletonItemCount,
    }: {
      loading: boolean;
      venues: { id: number; name: string }[];
      skeletonItemCount: number;
    }) => (
      <MarigoldProvider theme={theme}>
        <ListView
          aria-label="Venues"
          items={venues}
          loading={loading}
          skeletonItemCount={skeletonItemCount}
          emptyState="No venues."
        >
          {venue => <ListView.Item id={venue.id}>{venue.name}</ListView.Item>}
        </ListView>
      </MarigoldProvider>
    );

    test('swaps the skeleton items for items with numeric ids', () => {
      const { rerender } = render(
        <VenueList loading venues={[]} skeletonItemCount={3} />
      );

      rerender(
        <VenueList
          loading={false}
          venues={[
            { id: 1, name: 'Concert hall' },
            { id: 2, name: 'Jazz club' },
          ]}
          skeletonItemCount={3}
        />
      );

      expect(screen.getByText('Concert hall')).toBeInTheDocument();
      expect(screen.getAllByRole('row')).toHaveLength(2);
    });

    test('shows the empty state for a negative count', () => {
      render(<VenueList loading venues={[]} skeletonItemCount={-3} />);

      expect(screen.getByText('No venues.')).toBeInTheDocument();
    });

    test('rounds a fractional count down', () => {
      render(<VenueList loading venues={[]} skeletonItemCount={2.7} />);

      expect(screen.getAllByRole('row', { name: 'Loading...' })).toHaveLength(
        2
      );
    });

    test("keeps the consumer's render while loading", () => {
      render(
        <MarigoldProvider theme={theme}>
          <ListView
            aria-label="Venues"
            loading
            render={props => <div {...props} data-custom="" />}
          >
            <ListView.Item id="hall">Concert hall</ListView.Item>
          </ListView>
        </MarigoldProvider>
      );

      const grid = screen.getByRole('grid');
      expect(grid).toHaveAttribute('data-custom');
      expect(grid).toHaveAttribute('aria-busy', 'true');
    });
  });
});
