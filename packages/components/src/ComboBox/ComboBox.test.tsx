import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import { theme } from '@marigold/theme-rui';
import { mockMatchMedia, renderWithOverlay } from '../test.utils';
import { Basic } from './ComboBox.stories';

const smallScreenQuery = `(width < ${theme.screens!.sm})`;

const user = userEvent.setup();

window.matchMedia = mockMatchMedia([]);

test('renders an input', () => {
  renderWithOverlay(<Basic.Component />);

  const textField = screen.getAllByLabelText(/Label/i)[0];

  expect(textField).toBeInTheDocument();
  expect(textField).toHaveAttribute('type', 'text');
});

test('check classname slots', () => {
  renderWithOverlay(<Basic.Component />);

  // eslint-disable-next-line testing-library/no-node-access
  const container = screen.getByText('Label').parentElement;
  const label = screen.getByText('Label');
  const button = screen.getByRole('button');

  expect(button.className).toMatchInlineSnapshot(
    `"shrink-0 cursor-pointer outline-0 text-secondary/80"`
  );
  expect(container?.className).toMatchInlineSnapshot(
    `"group/field flex min-w-0 flex-col w-auto"`
  );
  expect(label.className).toMatchInlineSnapshot(
    `"items-center gap-1 text-sm font-medium leading-none text-foreground group-disabled/field:cursor-not-allowed group-disabled/field:text-disabled group-required/field:after:ui-required-indicator group-required/field:after:-ml-1 group-required/field:after:text-destructive-accent in-field:mb-1.5 inline-flex wrap-anywhere hyphens-auto"`
  );
});

test('supports disabled', () => {
  renderWithOverlay(<Basic.Component disabled />);

  const textField = screen.getAllByLabelText(/Label/i)[0];

  expect(textField).toBeDisabled();
});

test('supports required', () => {
  renderWithOverlay(<Basic.Component required />);

  const textField = screen.getAllByLabelText(/Label/i)[0];

  expect(textField).toBeRequired();
});

test('supports readonly', () => {
  renderWithOverlay(<Basic.Component readOnly />);

  const textField = screen.getAllByLabelText(/Label/i)[0];

  expect(textField).toHaveAttribute('readonly');
});

test('uses field structure', () => {
  renderWithOverlay(
    <Basic.Component
      label="Label"
      description="Some helpful text"
      errorMessage="Whoopsie"
    />
  );

  const label = screen.queryByText('Label');
  const description = screen.queryAllByText('Some helpful text')[0];
  const error = screen.queryByText('Whoopsie');

  expect(label).toBeInTheDocument();
  expect(description).toBeInTheDocument();
  expect(error).not.toBeInTheDocument();
});

test('supporst showing a help text', () => {
  renderWithOverlay(<Basic.Component description="This is a description" />);

  const description = screen.getAllByText('This is a description')[0];

  expect(description).toBeInTheDocument();
});

test('supporst showing an error', () => {
  renderWithOverlay(<Basic.Component error errorMessage="Error!" />);

  expect(screen.getByText('Error!')).toBeInTheDocument();
});

test('supports default value', () => {
  renderWithOverlay(<Basic.Component defaultValue="garlic" />);

  const textField = screen.getAllByLabelText(/Label/i)[0];

  expect(textField).toHaveValue('garlic');
});

test('supports loading state', () => {
  renderWithOverlay(<Basic.Component label="Label" loading />);
  expect(screen.getByRole('progressbar')).toBeInTheDocument();
});

test('hides loading state when loading is false', () => {
  renderWithOverlay(<Basic.Component label="Label" loading={false} />);
  expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
});

test('does not allow width="fit"', () => {
  renderWithOverlay(
    // @ts-expect-error - `width="fit"` is intentionally unsupported; assert it is not applied
    <Basic.Component label="Label" width="fit" />
  );

  // eslint-disable-next-line testing-library/no-node-access
  const container = screen.getByText('Label').parentElement;

  expect(container).not.toHaveClass('w-fit');
});

test('supports specific empty state text', async () => {
  renderWithOverlay(
    <Basic.Component
      label="Label"
      allowsEmptyCollection
      emptyState="No vegetables found"
    />
  );

  const input = screen.getAllByLabelText(/Label/i)[0];
  await user.type(input, 'xyz');

  const emptyState = await screen.findByText('No vegetables found');
  expect(emptyState).toBeInTheDocument();
});

describe('mobile view', () => {
  beforeEach(() => {
    window.matchMedia = mockMatchMedia([smallScreenQuery]);
  });

  afterEach(() => {
    window.matchMedia = mockMatchMedia([]);
  });

  test('keeps the tray in the accessibility tree (DST-1680)', async () => {
    renderWithOverlay(<Basic.Component label="Label" />);

    await user.click(screen.getByRole('button'));

    // `useComboBox` hides everything outside the combobox surface via
    // `ariaHideOutside`. Without `useComboBoxTrayRef` that surface is empty, so
    // the tray's own portal root gets `aria-hidden="true"` and screen readers
    // cannot reach the dialog, input or options at all. Queried with
    // `hidden: true` on purpose: the default role query already skips
    // `aria-hidden` subtrees, so it would fail on the lookup instead of naming
    // the invariant.
    const dialog = await screen.findByRole('dialog', { hidden: true });

    // eslint-disable-next-line testing-library/no-node-access
    expect(dialog.closest('[aria-hidden="true"]')).toBeNull();
  });

  test('can be reached with Tab (DST-2078)', async () => {
    renderWithOverlay(<Basic.Component label="Label" />);

    await user.tab();

    expect(screen.getByRole('button')).toHaveFocus();
  });

  test.each([
    ['Enter', '{Enter}'],
    ['Space', ' '],
  ])('opens with %s and gives focus back on close', async (_, key) => {
    renderWithOverlay(<Basic.Component label="Label" />);
    const trigger = screen.getByRole('button');

    await user.tab();
    await user.keyboard(key);

    const input = await screen.findByRole('combobox');
    await waitFor(() => expect(input).toHaveFocus());

    await user.keyboard('{Escape}');

    await waitFor(() => expect(trigger).toHaveFocus());
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  // The arrow keys toggle the field's own open state in React Aria, which is not
  // the tray's. Without the tray following, the button says it is expanded while
  // nothing is open.
  test.each([
    ['ArrowDown', '{ArrowDown}'],
    ['ArrowUp', '{ArrowUp}'],
  ])('opens with %s and is collapsed again on close', async (_, key) => {
    renderWithOverlay(<Basic.Component label="Label" />);
    const trigger = screen.getByRole('button');

    await user.tab();
    await user.keyboard(key);

    const input = await screen.findByRole('combobox');
    await waitFor(() => expect(input).toHaveFocus());

    await user.keyboard('{Escape}');

    await waitFor(() => expect(trigger).toHaveFocus());
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
  });

  test('stays out of the tab order when disabled', async () => {
    renderWithOverlay(<Basic.Component label="Label" disabled />);

    await user.tab();

    expect(screen.getByRole('button')).toBeDisabled();
    expect(screen.getByRole('button')).not.toHaveFocus();
  });

  test('is named by the selected value and the label', () => {
    renderWithOverlay(
      <Basic.Component label="Label" defaultSelectedKey="dog" />
    );

    expect(
      screen.getByRole('button', { name: 'Dog Label' })
    ).toBeInTheDocument();
  });

  test('is named by the placeholder and the label without a selection', () => {
    renderWithOverlay(<Basic.Component label="Label" placeholder="Pick one" />);

    expect(
      screen.getByRole('button', { name: 'Pick one Label' })
    ).toBeInTheDocument();
  });

  test('is named by the selected value and the aria-label', () => {
    renderWithOverlay(
      <Basic.Component
        label={undefined}
        aria-label="Hidden label"
        defaultSelectedKey="dog"
      />
    );

    expect(
      screen.getByRole('button', { name: 'Dog Hidden label' })
    ).toBeInTheDocument();
  });

  test('is described by the description', () => {
    renderWithOverlay(
      <Basic.Component label="Label" description="Some help" />
    );

    expect(screen.getByRole('button')).toHaveAccessibleDescription('Some help');
  });

  test('is described by the error message', () => {
    renderWithOverlay(
      <Basic.Component label="Label" error errorMessage="Something is wrong" />
    );

    expect(screen.getByRole('button')).toHaveAccessibleDescription(
      'Something is wrong'
    );
  });

  test.each([
    ['defaultValue', { defaultValue: 'My own place' }],
    ['value', { value: 'My own place' }],
  ])('shows text set with `%s`', (_, props) => {
    renderWithOverlay(
      <Basic.Component label="Label" placeholder="Pick one" {...props} />
    );

    expect(
      screen.getByRole('button', { name: 'My own place Label' })
    ).toBeInTheDocument();
    expect(screen.queryByText('Pick one')).not.toBeInTheDocument();
  });

  test('shows prefilled text that matches an option', () => {
    renderWithOverlay(
      <Basic.Component
        label="Label"
        placeholder="Pick one"
        defaultValue="Dog"
      />
    );

    expect(
      screen.getByRole('button', { name: 'Dog Label' })
    ).toBeInTheDocument();
  });

  test('shows typed text after closing the tray', async () => {
    renderWithOverlay(
      <Basic.Component label="Label" placeholder="Pick one" allowsCustomValue />
    );
    const trigger = screen.getByRole('button');

    await user.click(trigger);
    await user.type(await screen.findByRole('combobox'), 'My own place');
    await user.click(screen.getByRole('button', { name: 'Close' }));

    await waitFor(() =>
      expect(trigger).toHaveAccessibleName('My own place Label')
    );
  });

  test('shows the placeholder again when the text is cleared', async () => {
    renderWithOverlay(
      <Basic.Component
        label="Label"
        placeholder="Pick one"
        defaultValue="My own place"
        allowsCustomValue
      />
    );
    const trigger = screen.getByRole('button');

    await user.click(trigger);
    await user.clear(await screen.findByRole('combobox'));
    await user.click(screen.getByRole('button', { name: 'Close' }));

    await waitFor(() => expect(trigger).toHaveAccessibleName('Pick one Label'));
  });

  test.each([
    [
      'the Close button',
      () => user.click(screen.getByRole('button', { name: 'Close' })),
    ],
    ['Escape', () => user.keyboard('{Escape}')],
  ])('drops text without a matching option on %s', async (_, close) => {
    renderWithOverlay(<Basic.Component label="Label" placeholder="Pick one" />);
    const trigger = screen.getByRole('button');

    await user.click(trigger);
    await user.type(await screen.findByRole('combobox'), 'My own place');
    await close();

    await waitFor(() =>
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    );
    expect(trigger).toHaveAccessibleName('Pick one Label');

    await user.click(trigger);

    expect(await screen.findByRole('combobox')).toHaveValue('');
  });

  test('goes back to the selected option when its text was edited', async () => {
    renderWithOverlay(
      <Basic.Component label="Label" defaultSelectedKey="dog" />
    );
    const trigger = screen.getByRole('button');

    await user.click(trigger);
    await user.type(await screen.findByRole('combobox'), 'xyz');
    await user.click(screen.getByRole('button', { name: 'Close' }));

    await waitFor(() =>
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    );
    expect(trigger).toHaveAccessibleName('Dog Label');
  });

  test('keeps a custom-value field selected on Escape', async () => {
    const onSelectionChange = vi.fn();
    renderWithOverlay(
      <Basic.Component
        label="Label"
        allowsCustomValue
        defaultSelectedKey="dog"
        onSelectionChange={onSelectionChange}
      />
    );
    await user.click(screen.getByRole('button'));
    await user.type(await screen.findByRole('combobox'), 'xyz');

    await user.keyboard('{Escape}');

    await waitFor(() =>
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    );
    expect(onSelectionChange).not.toHaveBeenCalled();
  });

  test('validates the text when the tray closes', async () => {
    renderWithOverlay(
      <Basic.Component
        label="Label"
        // The story's `error: false` turns the field's own validation off.
        error={undefined}
        errorMessage={undefined}
        allowsCustomValue
        validate={({ inputValue }) =>
          inputValue === 'x' ? 'Not available' : null
        }
      />
    );
    const trigger = screen.getByRole('button');

    await user.click(trigger);
    await user.type(await screen.findByRole('combobox'), 'x');

    expect(trigger).not.toHaveAccessibleDescription('Not available');

    await user.click(screen.getByRole('button', { name: 'Close' }));

    await waitFor(() =>
      expect(trigger).toHaveAccessibleDescription('Not available')
    );
  });
});
