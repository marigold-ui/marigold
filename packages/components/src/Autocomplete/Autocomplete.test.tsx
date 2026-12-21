import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import { theme } from '@marigold/theme-rui';
import { mockMatchMedia, renderWithOverlay } from '../test.utils';
import { Basic, WithSections } from './Autocomplete.stories';

const smallScreenQuery = `(width < ${theme.screens!.sm})`;

const user = userEvent.setup();

window.matchMedia = mockMatchMedia([]);

// Tests
// ---------------
test('renders an input', () => {
  renderWithOverlay(<Basic.Component />);

  const textField = screen.getByRole('combobox');

  expect(textField).toBeInTheDocument();
  expect(textField).toHaveAttribute('type', 'search');
});

test('renders a label', () => {
  renderWithOverlay(<Basic.Component label="Label" />);

  const label = screen.getByText('Label');

  expect(label).toBeInTheDocument();
});

test('supports disabled', () => {
  renderWithOverlay(<Basic.Component disabled />);

  const textField = screen.getByRole('combobox');

  expect(textField).toBeDisabled();
});

test('supports required', () => {
  renderWithOverlay(<Basic.Component required />);

  const textField = screen.getByRole('combobox');

  expect(textField).toBeRequired();
});

test('supports readonly', () => {
  renderWithOverlay(<Basic.Component readOnly />);

  const textField = screen.getByRole('combobox');

  expect(textField).toHaveAttribute('readonly');
});

test('supports showing an error', () => {
  renderWithOverlay(<Basic.Component error errorMessage="Error!" />);

  expect(screen.getByText('Error!')).toBeInTheDocument();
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

test('supports default value', () => {
  renderWithOverlay(<Basic.Component defaultValue="garlic" />);

  expect(screen.getByRole('combobox')).toHaveValue('garlic');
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
  expect(label).toBeInTheDocument();

  const description = screen.queryAllByText('Some helpful text')[0];
  expect(description).toBeInTheDocument();

  const error = screen.queryByText('Whoopsie');
  expect(error).not.toBeInTheDocument();
});

test('opens the suggestions on user input', async () => {
  renderWithOverlay(<Basic.Component label="Label" />);

  const input = screen.getByRole('combobox');
  await user.type(input, 'ha');

  const suggestions = await screen.findByText('Harry Potter');
  expect(suggestions).toBeVisible();
});

test('supports default empty state text', async () => {
  renderWithOverlay(<Basic.Component label="Label" allowsEmptyCollection />);

  const input = screen.getByRole('combobox');
  await user.type(input, 'xyz');

  const result = await screen.findByText('No result found');
  expect(result).toBeVisible();
});

test('supports passting  empty state text', async () => {
  renderWithOverlay(
    <Basic.Component
      label="Label"
      emptyState={<span>can not find value</span>}
      allowsEmptyCollection
    />
  );

  const input = screen.getByRole('combobox');
  await user.type(input, 'xyz');

  const result = await screen.findByText('can not find value');
  expect(result).toBeVisible();
});

test('opens the suggestions on focus', async () => {
  renderWithOverlay(<Basic.Component label="Label" menuTrigger="focus" />);

  const input = screen.getByRole('combobox');
  await user.click(input);

  const suggestions = await screen.findByText('Harry Potter');
  expect(suggestions).toBeVisible();
});

test('opens the suggestions on arrow down (manual)', async () => {
  renderWithOverlay(<Basic.Component label="Label" menuTrigger="manual" />);

  const input = screen.getByRole('combobox');
  await user.type(input, '{arrowdown}');

  const suggestion = await screen.findByRole('option', {
    name: 'Harry Potter',
  });
  expect(suggestion).toBeVisible();
});

test('shows suggestions based on user input', async () => {
  renderWithOverlay(<Basic.Component label="Label" />);

  const input = screen.getByRole('combobox');
  await user.type(input, 'ha');

  expect(
    screen.getByRole('option', { name: 'Harry Potter' })
  ).toBeInTheDocument();

  expect(
    screen.queryByRole('option', { name: 'Lord of the Rings' })
  ).not.toBeInTheDocument();
  expect(
    screen.queryByRole('option', { name: 'Star Trek' })
  ).not.toBeInTheDocument();
  expect(
    screen.queryByRole('option', { name: 'Firefly' })
  ).not.toBeInTheDocument();
});

test('supports disabling suggestions', async () => {
  renderWithOverlay(
    <Basic.Component label="Label" disabledKeys={['Firefly']} />
  );

  const input = screen.getAllByLabelText(/Label/i)[0];
  await user.type(input, 'fi');

  const spinach = screen.getByRole('option', { name: 'Firefly' });
  expect(spinach).toHaveAttribute('aria-disabled', 'true');
});

test('supports sections', async () => {
  renderWithOverlay(<WithSections.Component label="Label" />);

  const input = screen.getAllByLabelText(/Label/i)[0];
  await user.type(input, 'a');

  const s1 = await screen.findByText('Veggies');
  const s2 = await screen.findByText('Protein');
  const s3 = await screen.findByText('Condiments');

  expect(s1).toBeVisible();
  expect(s2).toBeVisible();
  expect(s3).toBeVisible();
});

test('supporst showing a help text', () => {
  renderWithOverlay(
    <Basic.Component label="Label" description="This is a description" />
  );

  const description = screen.queryAllByText('This is a description')[0];
  expect(description).toBeInTheDocument();
});

test('supports loading state', () => {
  renderWithOverlay(
    <Basic.Component
      label="Label"
      loading
      description="This is a description"
    />
  );

  expect(screen.getByRole('progressbar')).toBeInTheDocument();
});

test('hides loading state when loading is false', () => {
  renderWithOverlay(
    <Basic.Component
      label="Label"
      loading={false}
      description="This is a description"
    />
  );

  expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
});

test('calls onSubmit with custom value on Enter when no option is focused', async () => {
  const onSubmit = vi.fn();
  renderWithOverlay(<Basic.Component label="Label" onSubmit={onSubmit} />);

  const input = screen.getByRole('combobox');
  await user.type(input, 'custom value{Enter}');

  expect(onSubmit).toHaveBeenCalledWith(null, 'custom value');
});

test('calls onSubmit with the selected key when an option is chosen', async () => {
  const onSubmit = vi.fn();
  renderWithOverlay(<Basic.Component label="Label" onSubmit={onSubmit} />);

  const input = screen.getByRole('combobox');
  await user.type(input, 'ha');

  const option = await screen.findByRole('option', { name: 'Harry Potter' });
  await user.click(option);

  expect(onSubmit).toHaveBeenCalledWith('Harry Potter', null);
});

describe('mobile view', () => {
  beforeEach(() => {
    window.matchMedia = mockMatchMedia([smallScreenQuery]);
  });

  afterEach(() => {
    window.matchMedia = mockMatchMedia([]);
  });

  test('renders mobile trigger with placeholder', () => {
    renderWithOverlay(
      <Basic.Component label="Label" placeholder="Search..." />
    );

    expect(screen.getByText('Search...')).toBeInTheDocument();
  });

  test('opens tray and shows empty state', async () => {
    renderWithOverlay(<Basic.Component label="Label" allowsEmptyCollection />);

    const trigger = screen.getByRole('button');
    await user.click(trigger);

    const input = await screen.findByRole('combobox');
    await user.type(input, 'xyz');

    expect(await screen.findByText('No result found')).toBeVisible();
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
      <Basic.Component label="Label" defaultSelectedKey="Harry Potter" />
    );

    expect(
      screen.getByRole('button', { name: 'Harry Potter Label' })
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
        defaultSelectedKey="Harry Potter"
      />
    );

    expect(
      screen.getByRole('button', { name: 'Harry Potter Hidden label' })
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
        defaultValue="Star Wars"
      />
    );

    expect(
      screen.getByRole('button', { name: 'Star Wars Label' })
    ).toBeInTheDocument();
  });

  test('shows typed text after closing the tray', async () => {
    renderWithOverlay(<Basic.Component label="Label" placeholder="Pick one" />);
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
      />
    );
    const trigger = screen.getByRole('button');

    await user.click(trigger);
    await user.clear(await screen.findByRole('combobox'));
    await user.click(screen.getByRole('button', { name: 'Close' }));

    await waitFor(() => expect(trigger).toHaveAccessibleName('Pick one Label'));
  });

  test('keeps the edited text of a selected option', async () => {
    renderWithOverlay(
      <Basic.Component label="Label" defaultSelectedKey="Star Wars" />
    );
    const trigger = screen.getByRole('button');

    await user.click(trigger);
    await user.type(await screen.findByRole('combobox'), ' 2');
    await user.click(screen.getByRole('button', { name: 'Close' }));

    await waitFor(() =>
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    );
    expect(trigger).toHaveAccessibleName('Star Wars 2 Label');
  });

  test('goes back to the selected option on Escape', async () => {
    renderWithOverlay(
      <Basic.Component label="Label" defaultSelectedKey="Star Wars" />
    );
    const trigger = screen.getByRole('button');

    await user.click(trigger);
    await user.type(await screen.findByRole('combobox'), ' 2');
    await user.keyboard('{Escape}');

    await waitFor(() =>
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    );
    expect(trigger).toHaveAccessibleName('Star Wars Label');
  });

  test('keeps the option selected on Escape', async () => {
    renderWithOverlay(
      <Basic.Component label="Label" defaultSelectedKey="Star Wars" />
    );
    const trigger = screen.getByRole('button');
    await user.click(trigger);
    await user.type(await screen.findByRole('combobox'), ' 2');
    await user.keyboard('{Escape}');
    await waitFor(() =>
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    );

    await user.click(trigger);

    expect(
      await screen.findByRole('option', { name: 'Star Wars' })
    ).toHaveAttribute('aria-selected', 'true');
  });

  test('validates the text when the tray closes', async () => {
    renderWithOverlay(
      <Basic.Component
        label="Label"
        description={undefined}
        errorMessage="Enter a title"
        defaultValue="Star Wars"
        required
      />
    );
    const trigger = screen.getByRole('button');

    await user.click(trigger);
    await user.clear(await screen.findByRole('combobox'));

    expect(trigger).not.toHaveAccessibleDescription('Enter a title');

    await user.click(screen.getByRole('button', { name: 'Close' }));

    await waitFor(() =>
      expect(trigger).toHaveAccessibleDescription('Enter a title')
    );
  });
});
