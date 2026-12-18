import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { vi } from 'vitest';
import { theme } from '@marigold/theme-rui';
import { Badge } from '../Badge/Badge';
import { Description } from '../Description/Description';
import { Form } from '../Form/Form';
import { MarigoldProvider } from '../Provider/MarigoldProvider';
import { renderInDialog } from '../test.utils';
import { SelectList } from './SelectList';
import {
  Basic,
  Bordered,
  Disabled,
  EmptyState,
  GridLayout,
  GridLayoutMultiple,
  Horizontal,
  WithActionMenu,
  WithError,
  WithIconAction,
  WithMultiSelection,
  WithSelectAll,
} from './SelectList.stories';

const user = userEvent.setup({ pointerEventsCheck: 0 });
const modKey = /^Mac/i.test(navigator.platform) ? 'Meta' : 'Control';

describe('SelectList', () => {
  describe('rendering', () => {
    test('renders a grid with the expected number of rows', () => {
      render(<Basic.Component aria-label="Test" />);

      const grid = screen.getByRole('grid');
      const rows = screen.getAllByRole('row');

      expect(grid).toBeInTheDocument();
      expect(rows).toHaveLength(3);
    });

    test('forwards arbitrary DOM props to the grid', () => {
      render(<Basic.Component aria-label="Test" data-foo="bar" />);

      const grid = screen.getByRole('grid');

      expect(grid).toHaveAttribute('data-foo', 'bar');
    });

    test('forwards the "slot" prop to the grid', () => {
      render(<Basic.Component aria-label="Test" slot="test" />);

      const grid = screen.getByRole('grid');

      expect(grid).toHaveAttribute('slot', 'test');
    });

    test('cascades the ghost variant to a nested Button inside an option', () => {
      render(<WithIconAction.Component aria-label="Payments" />);

      // The story's Button sets no `variant`; the option cascades `ghost`.
      const [button] = screen.getAllByRole('button', {
        name: /Learn more about/,
      });

      expect(button).toHaveClass('hover:ui-state-hover-ghost');
    });

    test('forwards refs to the underlying HTMLElement', () => {
      const ref: { current: HTMLDivElement | null } = { current: null };

      render(<Basic.Component aria-label="Test" ref={ref as any} />);

      expect(ref.current).toBeInstanceOf(HTMLElement);
    });
  });

  describe('label, description, and error message', () => {
    test('renders the label and connects it via aria-labelledby', () => {
      render(<Basic.Component />);

      const labelId = screen.getByText('Payment method').getAttribute('id');
      const grid = screen.getByRole('grid');

      expect(labelId).toBeTruthy();
      expect(grid).toHaveAttribute('aria-labelledby', labelId!);
    });

    test('renders the visible label as a span (for accessibility)', () => {
      render(<Basic.Component />);

      const label = screen.getByText('Payment method');

      expect(label.tagName).toBe('SPAN');
    });

    test('renders the description below the list', () => {
      render(<Basic.Component />);

      const description = screen.getByText("Choose how you'd like to pay.");

      expect(description).toBeInTheDocument();
    });

    test('describes the grid by its description', () => {
      render(<Basic.Component />);

      expect(screen.getByRole('grid')).toHaveAccessibleDescription(
        "Choose how you'd like to pay."
      );
    });

    test('describes the grid by the error message instead of the description', () => {
      render(<WithError.Component description="Pick one." />);

      expect(screen.getByRole('grid')).toHaveAccessibleDescription(
        'Please choose a payment method to continue.'
      );
    });

    test('renders nested label/description slots inside options', () => {
      render(<Basic.Component />);

      const label = screen.getByText('Credit card');
      const description = screen.getByText(
        'Visa, Mastercard, and Amex accepted.'
      );

      expect(label).toBeInTheDocument();
      expect(description).toBeInTheDocument();
    });

    test('shows the errorMessage when error is true', () => {
      render(<WithError.Component />);

      const message = screen.getByText(
        'Please choose a payment method to continue.'
      );

      expect(message).toBeInTheDocument();
    });

    test('shows the errorMessage inside a Dialog', () => {
      renderInDialog(<WithError.Component />);

      expect(
        screen.getByText('Please choose a payment method to continue.')
      ).toBeInTheDocument();
    });

    test('shows a Form validation error inside a Dialog', () => {
      renderInDialog(
        <Form validationErrors={{ payment: 'Please choose a payment method.' }}>
          <Basic.Component name="payment" />
        </Form>
      );

      expect(screen.getByRole('grid')).toHaveAccessibleDescription(
        'Please choose a payment method.'
      );
    });

    test('does not render an errorMessage when error is not set', () => {
      render(<Basic.Component />);

      const message = screen.queryByText(
        'Please choose a payment method to continue.'
      );

      expect(message).not.toBeInTheDocument();
    });

    test('marks the field with RAC-compatible invalid attributes when error is true', () => {
      const { container } = render(<WithError.Component />);

      /* eslint-disable testing-library/no-node-access, testing-library/no-container */
      const field = container.querySelector('.group\\/field');
      /* eslint-enable testing-library/no-node-access, testing-library/no-container */

      expect(field).toHaveAttribute('data-rac');
      expect(field).toHaveAttribute('data-invalid', 'true');
      expect(field).toHaveAttribute('data-error', 'true');
    });

    test('supports aria-label as a label substitute', () => {
      render(<EmptyState.Component aria-label="Saved methods" />);

      const grid = screen.getByRole('grid');

      expect(grid).toHaveAttribute('aria-label', 'Saved methods');
    });

    test('describes the list by its addon', () => {
      render(
        <Basic.Component addon={<Badge variant="master">Master</Badge>} />
      );

      const grid = screen.getByRole('grid');

      expect(grid).toHaveAccessibleDescription(/Master/);
    });
  });

  describe('variants and orientation', () => {
    test('renders the bordered variant content', () => {
      render(<Bordered.Component />);

      const item = screen.getByText('Visa ending in 4242');

      expect(item).toBeInTheDocument();
    });

    test('defaults to vertical orientation', () => {
      render(<Basic.Component aria-label="Test" />);

      const grid = screen.getByRole('grid');

      expect(grid).toHaveAttribute('data-orientation', 'vertical');
    });

    test('reflects horizontal orientation via data-orientation', () => {
      render(<Horizontal.Component aria-label="Test" />);

      const grid = screen.getByRole('grid');

      expect(grid).toHaveAttribute('data-orientation', 'horizontal');
    });

    test('horizontal lists are wrapped in an @container/selectlist scope', () => {
      render(<Horizontal.Component aria-label="Test" />);

      const grid = screen.getByRole('grid');
      // eslint-disable-next-line testing-library/no-node-access
      const containerScope = grid.closest('.\\@container\\/selectlist');

      expect(containerScope).not.toBeNull();
      expect(containerScope).toHaveClass('w-(--container-width)');
    });
  });

  describe('width', () => {
    test('applies the container-width class via the width prop', () => {
      render(<Basic.Component width="1/2" />);

      // eslint-disable-next-line testing-library/no-node-access
      const wrapper = screen.getByText('Payment method').parentElement;

      expect(wrapper).toHaveClass('w-(--container-width)');
    });
  });

  describe('single selection', () => {
    test('respects defaultSelectedKeys (uncontrolled)', () => {
      render(<Basic.Component />);

      const selectedRow = screen.getByRole('row', { name: /credit card/i });

      expect(selectedRow).toHaveAttribute('aria-selected', 'true');
    });

    test('respects selectedKeys (controlled)', () => {
      render(<Basic.Component selectedKeys={['paypal']} />);

      const paypalRow = screen.getByRole('row', { name: /paypal/i });
      const creditRow = screen.getByRole('row', { name: /credit card/i });

      expect(paypalRow).toHaveAttribute('aria-selected', 'true');
      expect(creditRow).toHaveAttribute('aria-selected', 'false');
    });
  });

  describe('multiple selection', () => {
    test('renders a visible checkbox indicator on every row', () => {
      render(<WithMultiSelection.Component />);

      const checkboxes = screen.getAllByRole('checkbox');

      expect(checkboxes.length).toBeGreaterThan(0);
    });

    test('renders all multi-selection options', () => {
      render(<WithMultiSelection.Component />);

      const insurance = screen.getByText('Parcel insurance');
      const giftWrap = screen.getByText('Gift wrap');

      expect(insurance).toBeInTheDocument();
      expect(giftWrap).toBeInTheDocument();
    });
  });

  describe('keyboard navigation', () => {
    test('moves focus to the selected row on Tab and shows focus ring', async () => {
      render(<Basic.Component />);
      const creditRow = screen.getByRole('row', { name: /credit card/i });

      await user.tab();

      /* eslint-disable testing-library/no-node-access */
      expect(document.activeElement).toBe(creditRow);
      /* eslint-enable testing-library/no-node-access */
      expect(creditRow).toHaveAttribute('data-focus-visible', 'true');
    });

    test('removes focus ring when focus leaves the grid', async () => {
      render(<Basic.Component />);
      const creditRow = screen.getByRole('row', { name: /credit card/i });
      await user.tab();

      await user.tab();

      expect(creditRow).not.toHaveAttribute('data-focus-visible');
    });

    test('moves focus to the next row on ArrowDown', async () => {
      render(<Basic.Component />);
      await user.tab();

      await user.keyboard('{ArrowDown}');

      const paypalRow = screen.getByRole('row', { name: /paypal/i });
      /* eslint-disable testing-library/no-node-access */
      expect(document.activeElement).toBe(paypalRow);
      /* eslint-enable testing-library/no-node-access */
    });

    test('moves focus to the previous row on ArrowUp', async () => {
      render(<Basic.Component />);
      await user.tab();
      await user.keyboard('{ArrowDown}');
      await user.keyboard('{ArrowDown}');

      await user.keyboard('{ArrowUp}');

      const paypalRow = screen.getByRole('row', { name: /paypal/i });
      /* eslint-disable testing-library/no-node-access */
      expect(document.activeElement).toBe(paypalRow);
      /* eslint-enable testing-library/no-node-access */
    });

    // Guards the hardcoded `layout="grid"`: under RAC's `"stack"` default the row
    // captures Left/Right to walk its own focusable children instead, and a
    // horizontal list stops being navigable.
    test('moves focus between rows on ArrowRight/ArrowLeft when horizontal', async () => {
      render(<Horizontal.Component />);
      const standardRow = screen.getByRole('row', { name: /standard/i });
      const expressRow = screen.getByRole('row', { name: /express/i });

      /* eslint-disable testing-library/no-node-access */
      await user.tab();
      // Tab lands here only because the story sets `defaultSelectedKeys`.
      expect(document.activeElement).toBe(standardRow);

      await user.keyboard('{ArrowRight}');

      expect(document.activeElement).toBe(expressRow);

      await user.keyboard('{ArrowLeft}');

      expect(document.activeElement).toBe(standardRow);
      /* eslint-enable testing-library/no-node-access */
    });
  });

  describe('grid layout', () => {
    // Narrow enough that the six story tiles wrap onto more than one row.
    const Narrow = ({ children }: { children: ReactNode }) => (
      <div style={{ width: 600 }}>{children}</div>
    );

    // Tiles that share the first tile's top edge make up the first row.
    const firstRowLength = (rows: HTMLElement[]) => {
      const top = rows[0].getBoundingClientRect().top;
      return rows.filter(
        row => Math.abs(row.getBoundingClientRect().top - top) < 1
      ).length;
    };

    test('lays the options out as a wrapping grid', () => {
      render(<GridLayout.Component />, { wrapper: Narrow });

      const grid = screen.getByRole('grid');
      const rows = screen.getAllByRole('row');

      expect(getComputedStyle(grid).display).toBe('grid');
      expect(firstRowLength(rows)).toBeGreaterThan(1);
      expect(firstRowLength(rows)).toBeLessThan(rows.length);
    });

    test('keeps the list layout by default', () => {
      render(<Basic.Component />);

      const grid = screen.getByRole('grid');

      expect(getComputedStyle(grid).display).toBe('flex');
    });

    test('moves focus in two dimensions with the arrow keys', async () => {
      render(<GridLayout.Component />, { wrapper: Narrow });
      const rows = screen.getAllByRole('row');
      const columns = firstRowLength(rows);

      await user.tab();
      expect(rows[0]).toHaveFocus();

      await user.keyboard('{ArrowRight}');
      expect(rows[1]).toHaveFocus();

      await user.keyboard('{ArrowLeft}');
      await user.keyboard('{ArrowDown}');
      // Focus lands on a later row in the same column.
      const below = rows.find(row => row.matches(':focus'));
      expect(below).toBeDefined();
      expect(rows.indexOf(below!)).toBeGreaterThanOrEqual(columns);
      expect(
        Math.abs(
          below!.getBoundingClientRect().left -
            rows[0].getBoundingClientRect().left
        )
      ).toBeLessThan(1);

      await user.keyboard('{ArrowUp}');
      expect(rows[0]).toHaveFocus();
    });

    test('ignores orientation and flows row by row', () => {
      render(
        <MarigoldProvider theme={theme}>
          <SelectList
            aria-label="Images"
            layout="grid"
            // @ts-expect-error grid layout rejects `orientation` at the type level
            orientation="horizontal"
          >
            <SelectList.Option id="a" textValue="A" />
            <SelectList.Option id="b" textValue="B" />
          </SelectList>
        </MarigoldProvider>
      );

      const grid = screen.getByRole('grid');

      expect(grid).toHaveAttribute('data-orientation', 'vertical');
    });

    test('selects several tiles and all of them with select-all', async () => {
      const onChange = vi.fn();
      render(<GridLayoutMultiple.Component onChange={onChange} />);

      await user.click(screen.getByRole('row', { name: /logo-round/i }));

      expect(onChange).toHaveBeenLastCalledWith(['logo-square', 'logo-round']);

      await user.click(screen.getByRole('checkbox', { name: /select all/i }));

      // Disabled tiles are not selectable, so select-all skips them.
      expect(onChange).toHaveBeenLastCalledWith([
        'logo-square',
        'logo-round',
        'icon-dark',
        'icon-light',
      ]);
    });

    test('keeps an inset image inside the tile padding by default', () => {
      render(<GridLayout.Component />);

      const tile = screen.getByRole('row', { name: /logo-round/i });
      /* eslint-disable testing-library/no-node-access */
      const media = tile.querySelector('img')!.parentElement!;
      /* eslint-enable testing-library/no-node-access */

      expect(media).not.toHaveAttribute('data-bleed');
      expect(media.getBoundingClientRect().left).toBeGreaterThan(
        tile.getBoundingClientRect().left
      );
    });

    test('shows a check badge instead of a radio or checkbox', () => {
      render(<GridLayoutMultiple.Component />);

      const tile = screen.getByRole('row', { name: /logo-round/i });

      // Only select-all is a checkbox; the badge is decorative and the row
      // carries the selection state.
      expect(screen.getAllByRole('checkbox')).toHaveLength(1);
      expect(within(tile).queryByRole('checkbox')).not.toBeInTheDocument();
      expect(within(tile).queryByRole('radio')).not.toBeInTheDocument();
    });

    test('fades the media of a disabled tile', () => {
      render(<GridLayout.Component />);

      const banner = screen.getByRole('row', { name: /header-banner/i });
      const square = screen.getByRole('row', { name: /logo-square/i });

      /* eslint-disable testing-library/no-node-access */
      const bannerMedia = banner.querySelector('img')!.parentElement!;
      const squareMedia = square.querySelector('img')!.parentElement!;
      /* eslint-enable testing-library/no-node-access */

      expect(getComputedStyle(bannerMedia).opacity).toBe('0.5');
      expect(getComputedStyle(squareMedia).opacity).toBe('1');
    });
  });

  describe('disabled state', () => {
    test('marks every row as data-disabled when the list is disabled', () => {
      render(<Disabled.Component />);

      const rows = screen.getAllByRole('row');

      rows.forEach(row => expect(row).toHaveAttribute('data-disabled', 'true'));
    });

    test('marks the field wrapper data-disabled when the list is disabled', () => {
      const { container } = render(<Disabled.Component />);

      /* eslint-disable testing-library/no-node-access, testing-library/no-container */
      const field = container.querySelector('.group\\/field');
      /* eslint-enable testing-library/no-node-access, testing-library/no-container */

      expect(field).toHaveAttribute('data-disabled', 'true');
    });
  });

  describe('empty state', () => {
    test('renders the emptyState content when there are no items', () => {
      render(<EmptyState.Component aria-label="Test" />);

      const empty = screen.getByText('No saved payment methods yet.');

      expect(empty).toBeInTheDocument();
    });

    test('does not render the emptyState content when there are items', () => {
      render(<Basic.Component />);

      const empty = screen.queryByText('No saved payment methods yet.');

      expect(empty).not.toBeInTheDocument();
    });
  });

  describe('SelectList.Option', () => {
    test('renders non-string children with their textValue', () => {
      render(<WithIconAction.Component />);

      const label = screen.getByText('Credit card');
      const row = screen.getByRole('row', { name: /credit card/i });

      expect(label).toBeInTheDocument();
      expect(row).toBeInTheDocument();
    });

    test('a missing textValue warns exactly once (RAC only)', () => {
      const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});

      render(
        <MarigoldProvider theme={theme}>
          <SelectList aria-label="Test">
            <SelectList.Option id="named" textValue="Named option">
              <Description>Has a textValue</Description>
            </SelectList.Option>
            <SelectList.Option id="option">
              <Description>No textValue provided</Description>
            </SelectList.Option>
          </SelectList>
        </MarigoldProvider>
      );

      expect(warnSpy).toHaveBeenCalledTimes(1);
      expect(warnSpy).toHaveBeenCalledWith(
        expect.stringContaining('<GridListItem>')
      );

      warnSpy.mockRestore();
    });

    test('an option named by aria-label does not warn', () => {
      const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});

      render(
        <MarigoldProvider theme={theme}>
          <SelectList aria-label="Test">
            <SelectList.Option id="option" aria-label="Named by aria-label">
              <Description>No textValue provided</Description>
            </SelectList.Option>
          </SelectList>
        </MarigoldProvider>
      );

      // RAC accepts an `aria-label` in place of a `textValue`, so the row is
      // named correctly and neither layer should complain.
      expect(warnSpy).not.toHaveBeenCalled();

      warnSpy.mockRestore();
    });

    test('applies the action slot placement to a trailing action button', () => {
      render(<WithIconAction.Component />);

      const action = screen.getByRole('button', {
        name: /learn more about credit card/i,
      });

      // Action spans both rows so a tall control doesn't stretch the title row and gap the description.
      expect(action).toHaveClass('col-start-3', 'row-span-2');
    });

    test('applies the action slot placement to a trailing ActionMenu trigger', () => {
      render(<WithActionMenu.Component />);

      // ActionMenu's trigger reads the Marigold ButtonContext through a different chain than a plain Button.
      const trigger = screen.getAllByRole('button', { name: /manage/i })[0];

      expect(trigger).toHaveClass('col-start-3', 'row-span-2');
    });
  });

  describe('item padding', () => {
    const paddingHost = () =>
      // eslint-disable-next-line testing-library/no-node-access
      screen.getByRole('grid').parentElement as HTMLElement;

    test('writes the vars on the list too, so a theme declaring them there cannot win', () => {
      render(<Basic.Component p="square-loose" />);

      for (const element of [paddingHost(), screen.getByRole('grid')]) {
        expect(element.style.getPropertyValue('--selectlist-item-px')).toBe(
          'var(--spacing-square-loose-x)'
        );
        expect(element.style.getPropertyValue('--selectlist-item-py')).toBe(
          'var(--spacing-square-loose-y)'
        );
      }
    });

    test('does not set inline padding vars when no prop is passed (theme provides defaults)', () => {
      render(<Basic.Component aria-label="Test" />);

      const grid = paddingHost();

      expect(grid.style.getPropertyValue('--selectlist-item-px')).toBe('');
      expect(grid.style.getPropertyValue('--selectlist-item-py')).toBe('');
    });

    test('numeric `p` writes both axis vars as scale values (not -x/-y suffixed)', () => {
      render(<Basic.Component p={4} />);

      const grid = paddingHost();

      expect(grid.style.getPropertyValue('--selectlist-item-px')).toBe(
        'calc(var(--spacing) * 4)'
      );
      expect(grid.style.getPropertyValue('--selectlist-item-py')).toBe(
        'calc(var(--spacing) * 4)'
      );
    });

    test('uniform `p` writes both axis vars inline, deriving from the inset token', () => {
      render(<Basic.Component p="square-loose" />);

      const grid = paddingHost();

      expect(grid.style.getPropertyValue('--selectlist-item-px')).toBe(
        'var(--spacing-square-loose-x)'
      );
      expect(grid.style.getPropertyValue('--selectlist-item-py')).toBe(
        'var(--spacing-square-loose-y)'
      );
    });

    test('`p="collapsed"` writes the unsuffixed token on both axes', () => {
      render(<Basic.Component p="collapsed" />);

      const grid = paddingHost();

      // `collapsed` means "no spacing" on both axes, so there is no
      // `--spacing-collapsed-x` / `-y` for a theme to declare.
      expect(grid.style.getPropertyValue('--selectlist-item-px')).toBe(
        'var(--spacing-collapsed)'
      );
      expect(grid.style.getPropertyValue('--selectlist-item-py')).toBe(
        'var(--spacing-collapsed)'
      );
    });

    test('axis-specific `px` / `py` write only the matching axis var inline', () => {
      render(<Basic.Component px="padding-relaxed" py="padding-tight" />);

      const grid = paddingHost();

      expect(grid.style.getPropertyValue('--selectlist-item-px')).toBe(
        'var(--spacing-padding-relaxed)'
      );
      expect(grid.style.getPropertyValue('--selectlist-item-py')).toBe(
        'var(--spacing-padding-tight)'
      );
    });

    test('options consume the cascading CSS vars via Tailwind classes', () => {
      render(<Basic.Component />);

      const rows = screen.getAllByRole('row');
      rows.forEach(row =>
        expect(row).toHaveClass(
          'px-(--selectlist-item-px)',
          'py-(--selectlist-item-py)'
        )
      );
    });
  });

  describe('forms', () => {
    test('renders a hidden native select inside the field', () => {
      const { container } = render(<Basic.Component name="payment" />);

      // eslint-disable-next-line testing-library/no-node-access, testing-library/no-container
      const select = container.querySelector('select[name="payment"]');

      expect(select).toBeInTheDocument();
    });

    test('reflects single selection in the hidden select value', () => {
      const { container } = render(
        <Basic.Component name="payment" selectedKeys={['paypal']} />
      );

      // eslint-disable-next-line testing-library/no-node-access, testing-library/no-container
      const select = container.querySelector(
        'select[name="payment"]'
      ) as HTMLSelectElement;

      expect(select.multiple).toBe(false);
      expect(select.value).toBe('paypal');
    });

    test('reflects multiple selections in the hidden select', () => {
      const { container } = render(
        <WithMultiSelection.Component
          name="addons"
          selectedKeys={['insurance', 'gift-wrap']}
        />
      );

      // eslint-disable-next-line testing-library/no-node-access, testing-library/no-container
      const select = container.querySelector(
        'select[name="addons"]'
      ) as HTMLSelectElement;
      const values = Array.from(select.selectedOptions, o => o.value);

      expect(select.multiple).toBe(true);
      expect(values).toEqual(
        expect.arrayContaining(['insurance', 'gift-wrap'])
      );
    });

    test('marks the hidden select required for native validation', () => {
      const { container } = render(
        <Basic.Component
          name="payment"
          required
          validationBehavior="native"
          defaultSelectedKeys={[]}
        />
      );

      // eslint-disable-next-line testing-library/no-node-access, testing-library/no-container
      const select = container.querySelector(
        'select[name="payment"]'
      ) as HTMLSelectElement;

      expect(select.required).toBe(true);
    });

    test('does not mark the hidden select required when validationBehavior is aria', () => {
      const { container } = render(
        <Basic.Component
          name="payment"
          required
          validationBehavior="aria"
          defaultSelectedKeys={[]}
        />
      );

      // eslint-disable-next-line testing-library/no-node-access, testing-library/no-container
      const select = container.querySelector(
        'select[name="payment"]'
      ) as HTMLSelectElement;

      expect(select.required).toBe(false);
    });

    test('disables the hidden select when the list is disabled', () => {
      const { container } = render(<Disabled.Component name="shipping" />);

      // eslint-disable-next-line testing-library/no-node-access, testing-library/no-container
      const select = container.querySelector(
        'select[name="shipping"]'
      ) as HTMLSelectElement;

      expect(select.disabled).toBe(true);
    });
  });

  describe('select-all header', () => {
    test('is not an option of the collection', () => {
      render(<WithSelectAll.Component />);

      const selectAll = screen.getByRole('checkbox', { name: 'Select all' });

      expect(screen.getAllByRole('row')).toHaveLength(3);
      expect(screen.getByRole('grid')).not.toContainElement(selectAll);
    });

    test('renders nothing in single selection mode', () => {
      render(<WithSelectAll.Component selectionMode="single" />);

      expect(
        screen.queryByRole('checkbox', { name: 'Select all' })
      ).not.toBeInTheDocument();
    });

    test('disables the select-all with the list', () => {
      render(<WithSelectAll.Component disabled />);

      expect(
        screen.getByRole('checkbox', { name: 'Select all' })
      ).toBeDisabled();
    });

    test('keeps a preselected disabled option when selecting everything', async () => {
      const onChange = vi.fn();
      render(
        <WithSelectAll.Component
          disabledKeys={['gift-wrap']}
          defaultSelectedKeys={['gift-wrap']}
          onChange={onChange}
        />
      );

      await user.click(screen.getByRole('checkbox', { name: 'Select all' }));

      expect(onChange).toHaveBeenLastCalledWith([
        'insurance',
        'signature',
        'gift-wrap',
      ]);
    });

    test('keeps a preselected disabled option when clearing', async () => {
      const onChange = vi.fn();
      render(
        <WithSelectAll.Component
          disabledKeys={['gift-wrap']}
          defaultSelectedKeys={['gift-wrap', 'insurance', 'signature']}
          onChange={onChange}
        />
      );

      await user.click(screen.getByRole('checkbox', { name: 'Select all' }));

      expect(onChange).toHaveBeenLastCalledWith(['gift-wrap']);
    });

    test('leaves the selection alone when it may not be emptied', async () => {
      const onChange = vi.fn();
      render(
        <WithSelectAll.Component
          disallowEmptySelection
          defaultSelectedKeys={['insurance', 'signature', 'gift-wrap']}
          onChange={onChange}
        />
      );

      const selectAll = screen.getByRole('checkbox', { name: 'Select all' });
      expect(selectAll).toBeChecked();

      await user.click(selectAll);

      expect(onChange).not.toHaveBeenCalled();
      expect(selectAll).toBeChecked();
    });

    test('reads as mixed while only a disabled option is selected', () => {
      render(
        <WithSelectAll.Component
          disabledKeys={['gift-wrap']}
          defaultSelectedKeys={['gift-wrap']}
        />
      );

      // `<Table>` reads `!isEmpty && !isSelectAll`: mixed, not unchecked.
      expect(
        screen.getByRole('checkbox', { name: 'Select all' })
      ).toBePartiallyChecked();
    });

    test('names the list in the description so two can be told apart', () => {
      render(<WithSelectAll.Component />);

      expect(
        screen.getByRole('checkbox', { name: 'Select all' })
      ).toHaveAccessibleDescription('0 of 3 selected Shipping add-ons');
    });

    const Addon = ({ addOn }: { addOn: { id: string; name: string } }) => (
      <SelectList.Option id={addOn.id} textValue={addOn.name} />
    );

    const renderAddons = (options: ReactNode) => {
      const onChange = vi.fn();
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => null);
      const { container } = render(
        <MarigoldProvider theme={theme}>
          <SelectList
            label="Add-ons"
            name="addons"
            selectionMode="multiple"
            allowSelectAll
            onChange={onChange}
          >
            {options}
          </SelectList>
        </MarigoldProvider>
      );
      warn.mockRestore();

      // eslint-disable-next-line testing-library/no-node-access, testing-library/no-container
      const select = container.querySelector(
        'select[name="addons"]'
      ) as HTMLSelectElement;
      const submitted = () =>
        Array.from(select.selectedOptions, option => option.value);

      return { onChange, submitted };
    };

    const selectAllPaths = [
      ['Mod+A', () => user.keyboard(`{${modKey}>}a{/${modKey}}`)],
      [
        'the select-all',
        () => user.click(screen.getByRole('checkbox', { name: 'Select all' })),
      ],
    ] as const;

    test.each(selectAllPaths)(
      '%s selects the options it can address, and reports exactly those',
      async (_, selectAll) => {
        const { onChange, submitted } = renderAddons([
          <SelectList.Option
            key="insurance"
            id="insurance"
            textValue="Insurance"
          />,
          <SelectList.Option
            key="signature"
            id="signature"
            textValue="Signature"
          />,
          <Addon
            key="gift-wrap"
            addOn={{ id: 'gift-wrap', name: 'Gift wrap' }}
          />,
        ]);

        await user.click(screen.getByRole('row', { name: /insurance/i }));
        await selectAll();

        expect(screen.getByRole('row', { name: /insurance/i })).toHaveAttribute(
          'aria-selected',
          'true'
        );
        expect(screen.getByRole('row', { name: /signature/i })).toHaveAttribute(
          'aria-selected',
          'true'
        );
        expect(screen.getByRole('row', { name: /gift wrap/i })).toHaveAttribute(
          'aria-selected',
          'false'
        );
        expect(onChange).toHaveBeenLastCalledWith(['insurance', 'signature']);
        expect(submitted()).toEqual(['insurance', 'signature']);
      }
    );

    test('Mod+A keeps the selection when it can address nothing', async () => {
      const { onChange, submitted } = renderAddons([
        <Addon
          key="insurance"
          addOn={{ id: 'insurance', name: 'Insurance' }}
        />,
        <Addon
          key="gift-wrap"
          addOn={{ id: 'gift-wrap', name: 'Gift wrap' }}
        />,
      ]);

      await user.click(screen.getByRole('row', { name: /insurance/i }));
      await user.keyboard(`{${modKey}>}a{/${modKey}}`);

      expect(onChange).toHaveBeenLastCalledWith(['insurance']);
      expect(submitted()).toEqual(['insurance']);
      expect(screen.getByRole('row', { name: /gift wrap/i })).toHaveAttribute(
        'aria-selected',
        'false'
      );
    });

    test('submits concrete keys for a controlled `selectedKeys="all"`', () => {
      const { container } = render(
        <MarigoldProvider theme={theme}>
          <SelectList
            label="Add-ons"
            name="addons"
            selectionMode="multiple"
            allowSelectAll
            selectedKeys="all"
          >
            <SelectList.Option id="insurance" textValue="Insurance" />
            <SelectList.Option id="gift-wrap" textValue="Gift wrap" />
          </SelectList>
        </MarigoldProvider>
      );

      // eslint-disable-next-line testing-library/no-node-access, testing-library/no-container
      const select = container.querySelector(
        'select[name="addons"]'
      ) as HTMLSelectElement;
      const values = Array.from(select.selectedOptions, o => o.value);

      expect(values).toEqual(['insurance', 'gift-wrap']);
    });
  });
});
