import { CalendarDate } from '@internationalized/date';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ReactNode } from 'react';
import { I18nProvider } from 'react-aria-components/I18nProvider';
import {
  mockMatchMedia,
  renderInDialog,
  smallScreenQuery,
} from '../test.utils';
import {
  Basic,
  Presets,
  ThreeMonths,
  TwoMonths,
  WithErrorMessage,
} from './RangeCalendar.stories';

const renderWithLocale = (ui: ReactNode) =>
  render(<I18nProvider locale="en-US">{ui}</I18nProvider>);

describe('RangeCalendar', () => {
  test('renders with default range value', () => {
    renderWithLocale(
      <Basic.Component
        defaultValue={{
          start: new CalendarDate(2019, 6, 5),
          end: new CalendarDate(2019, 6, 10),
        }}
      />
    );

    const selected = screen
      .getAllByRole('gridcell')
      .filter(cell => cell.getAttribute('aria-selected') === 'true');

    expect(selected.length).toBeGreaterThanOrEqual(2);
  });

  test('marks all cells aria-disabled when disabled', () => {
    renderWithLocale(
      <Basic.Component
        defaultValue={{
          start: new CalendarDate(2019, 6, 5),
          end: new CalendarDate(2019, 6, 10),
        }}
        disabled
      />
    );

    const cells = screen.getAllByRole('gridcell');
    expect(cells.every(c => c.getAttribute('aria-disabled') === 'true')).toBe(
      true
    );
  });

  test('renders error message when provided', () => {
    renderWithLocale(<WithErrorMessage.Component />);

    expect(screen.getByText(/please select/i)).toBeInTheDocument();
  });

  test('describes the calendar by its description', () => {
    renderWithLocale(
      <Basic.Component description="Pick a start and end date for your reservation." />
    );

    expect(screen.getByRole('application')).toHaveAccessibleDescription(
      'Pick a start and end date for your reservation.'
    );
  });

  test('describes the calendar by the error message', () => {
    renderWithLocale(<WithErrorMessage.Component />);

    expect(screen.getByRole('application')).toHaveAccessibleDescription(
      'Please select a valid date range.'
    );
  });

  test('renders error message inside a Dialog', () => {
    renderInDialog(
      <I18nProvider locale="en-US">
        <WithErrorMessage.Component />
      </I18nProvider>
    );

    expect(screen.getByText(/please select/i)).toBeInTheDocument();
  });
});

describe('RangeCalendar - Multi-month', () => {
  test('renders two months with visibleDuration', () => {
    renderWithLocale(<TwoMonths.Component />);

    const grids = screen.getAllByRole('grid');
    expect(grids).toHaveLength(2);

    const calendar = screen.getByRole('application');
    expect(calendar).toHaveTextContent(/February 2025/i);
    expect(calendar).toHaveTextContent(/March 2025/i);
  });

  test('renders three months with visibleDuration', () => {
    renderWithLocale(<ThreeMonths.Component />);

    const grids = screen.getAllByRole('grid');
    expect(grids).toHaveLength(3);

    const calendar = screen.getByRole('application');
    expect(calendar).toHaveTextContent(/May 2025/i);
    expect(calendar).toHaveTextContent(/June 2025/i);
    expect(calendar).toHaveTextContent(/July 2025/i);
  });
});

// Two presets can resolve to the same range, e.g. "This week" and "Next 7
// days" on a Sunday in en-US. The one the user picked must stay marked.
const samePresets = [
  {
    label: 'Kickoff week',
    value: {
      start: new CalendarDate(2027, 1, 3),
      end: new CalendarDate(2027, 1, 9),
    },
  },
  {
    label: 'Launch week',
    value: {
      start: new CalendarDate(2027, 1, 3),
      end: new CalendarDate(2027, 1, 9),
    },
  },
];

describe('presets with the same range', () => {
  const user = userEvent.setup();

  afterEach(() => {
    window.matchMedia = mockMatchMedia([]);
  });

  test('marks the picked preset, not the first one with that range', async () => {
    renderWithLocale(<Basic.Component presets={samePresets} />);

    await user.click(screen.getByRole('option', { name: 'Launch week' }));

    expect(screen.getByRole('option', { name: 'Launch week' })).toHaveAttribute(
      'aria-selected',
      'true'
    );
    expect(
      screen.getByRole('option', { name: 'Kickoff week' })
    ).toHaveAttribute('aria-selected', 'false');
  });

  test('marks the first matching preset when the range was set another way', () => {
    renderWithLocale(
      <Basic.Component
        presets={samePresets}
        defaultValue={samePresets[0].value}
      />
    );

    expect(
      screen.getByRole('option', { name: 'Kickoff week' })
    ).toHaveAttribute('aria-selected', 'true');
  });

  test('keeps the picked preset marked when the small-screen tray reopens', async () => {
    window.matchMedia = mockMatchMedia([smallScreenQuery]);
    renderWithLocale(<Basic.Component presets={samePresets} />);
    const trigger = screen.getByRole('button', { name: 'Quick selection' });

    await user.click(trigger);
    await user.click(
      within(await screen.findByRole('dialog')).getByRole('option', {
        name: /Launch week/,
      })
    );
    await waitFor(() =>
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    );
    await user.click(trigger);
    const dialog = await screen.findByRole('dialog');

    expect(
      within(dialog).getByRole('option', { name: /Launch week/ })
    ).toHaveAttribute('aria-selected', 'true');
  });
});

describe('presets on small screens', () => {
  const user = userEvent.setup();

  afterEach(() => {
    window.matchMedia = mockMatchMedia([]);
  });

  test('quick selection opens a tray whose items show the resolved range as a trailing sublabel', async () => {
    window.matchMedia = mockMatchMedia([smallScreenQuery]);
    render(<Presets.Component />);

    await user.click(screen.getByRole('button', { name: 'Quick selection' }));
    const dialog = await screen.findByRole('dialog');
    const option = within(dialog).getByRole('option', { name: 'January 2027' });

    // Intl range formatting varies in dash/space characters across ICU
    // versions, so match loosely.
    expect(option.textContent).toMatch(/Jan 1.*31/);
  });

  test('the quick selection trigger renders as a closed dialog trigger next to the grid', async () => {
    window.matchMedia = mockMatchMedia([smallScreenQuery]);

    render(<Presets.Component />);
    const trigger = screen.getByRole('button', { name: 'Quick selection' });

    expect(screen.getByRole('grid')).toBeVisible();
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(trigger).not.toHaveFocus();
    expect(trigger).toHaveAttribute('aria-haspopup', 'dialog');
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
  });

  test('opening the tray shows the preset list while the grid stays visible', async () => {
    window.matchMedia = mockMatchMedia([smallScreenQuery]);
    render(<Presets.Component />);
    const trigger = screen.getByRole('button', { name: 'Quick selection' });

    await user.click(trigger);
    const dialog = await screen.findByRole('dialog');

    expect(
      within(dialog).getByRole('listbox', { name: 'Quick selection' })
    ).toBeVisible();
    // The grid is visible right behind the sheet.
    expect(screen.getByRole('grid')).toBeVisible();
  });

  test('selecting a preset in the tray applies and closes it', async () => {
    window.matchMedia = mockMatchMedia([smallScreenQuery]);
    render(<Presets.Component />);
    await user.click(screen.getByRole('button', { name: 'Quick selection' }));
    const dialog = await screen.findByRole('dialog');

    await user.click(
      within(dialog).getByRole('option', { name: 'Next 7 days' })
    );

    await waitFor(() =>
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    );
    expect(screen.getByRole('grid')).toBeVisible();
  });

  test('the tray close button dismisses without selecting', async () => {
    window.matchMedia = mockMatchMedia([smallScreenQuery]);
    render(<Presets.Component />);
    await user.click(screen.getByRole('button', { name: 'Quick selection' }));
    const dialog = await screen.findByRole('dialog');

    await user.click(within(dialog).getByRole('button', { name: 'Close' }));

    await waitFor(() =>
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    );
    expect(screen.getByRole('grid')).toBeVisible();
  });
});
