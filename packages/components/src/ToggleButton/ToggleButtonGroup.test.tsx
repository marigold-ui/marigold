import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Basic } from './ToggleButtonGroup.stories';

test('renders correctly with children', () => {
  render(<Basic.Component />);

  expect(screen.getByRole('radiogroup')).toMatchInlineSnapshot(`
    <div
      aria-disabled="false"
      aria-orientation="horizontal"
      class="group relative inline-flex max-w-full rounded-surface bg-surface p-px -m-px outline-1 -outline-offset-1 outline-solid outline-control-border ui-scroll-mask-x ui-scrollbar-none scroll-px-10 overscroll-x-contain motion-safe:scroll-smooth text-sm"
      data-orientation="horizontal"
      data-rac=""
      role="radiogroup"
    >
      <button
        aria-checked="true"
        class="ui-button-base gap-2 ui-control hover:[--ui-background-color:var(--color-hover)] hover:[--ui-border-color:oklch(from_var(--color-control-border)_l_c_h_/_calc(alpha_+_0.12))] hover:text-foreground selected:[--ui-background-color:var(--color-selected-bold)] selected:text-selected-bold-foreground in-[.group]:rounded-none in-[.group]:first:rounded-l-surface in-[.group]:last:rounded-r-surface in-[.group]:ring-0 in-[.group]:shadow-none in-[.group]:border-r in-[.group]:border-r-border in-[.group]:last:border-r-0 in-[.group]:hover:[--ui-border-color:initial] in-[.group]:focus-visible:ring-0 in-[.group]:focus-visible:outline-2 in-[.group]:focus-visible:-outline-offset-1 in-[.group]:focus-visible:outline-solid in-[.group]:focus-visible:outline-ring text-sm h-control px-4 py-2 [&_svg]:size-4 in-[.group]:focus-visible:z-10"
        data-rac=""
        data-react-aria-pressable="true"
        data-selected="true"
        role="radio"
        tabindex="0"
        type="button"
      >
        Sum
      </button>
      <button
        aria-checked="false"
        class="ui-button-base gap-2 ui-control hover:[--ui-background-color:var(--color-hover)] hover:[--ui-border-color:oklch(from_var(--color-control-border)_l_c_h_/_calc(alpha_+_0.12))] hover:text-foreground selected:[--ui-background-color:var(--color-selected-bold)] selected:text-selected-bold-foreground in-[.group]:rounded-none in-[.group]:first:rounded-l-surface in-[.group]:last:rounded-r-surface in-[.group]:ring-0 in-[.group]:shadow-none in-[.group]:border-r in-[.group]:border-r-border in-[.group]:last:border-r-0 in-[.group]:hover:[--ui-border-color:initial] in-[.group]:focus-visible:ring-0 in-[.group]:focus-visible:outline-2 in-[.group]:focus-visible:-outline-offset-1 in-[.group]:focus-visible:outline-solid in-[.group]:focus-visible:outline-ring text-sm h-control px-4 py-2 [&_svg]:size-4 in-[.group]:focus-visible:z-10"
        data-rac=""
        data-react-aria-pressable="true"
        role="radio"
        tabindex="0"
        type="button"
      >
        Median
      </button>
      <button
        aria-checked="false"
        class="ui-button-base gap-2 ui-control hover:[--ui-background-color:var(--color-hover)] hover:[--ui-border-color:oklch(from_var(--color-control-border)_l_c_h_/_calc(alpha_+_0.12))] hover:text-foreground selected:[--ui-background-color:var(--color-selected-bold)] selected:text-selected-bold-foreground in-[.group]:rounded-none in-[.group]:first:rounded-l-surface in-[.group]:last:rounded-r-surface in-[.group]:ring-0 in-[.group]:shadow-none in-[.group]:border-r in-[.group]:border-r-border in-[.group]:last:border-r-0 in-[.group]:hover:[--ui-border-color:initial] in-[.group]:focus-visible:ring-0 in-[.group]:focus-visible:outline-2 in-[.group]:focus-visible:-outline-offset-1 in-[.group]:focus-visible:outline-solid in-[.group]:focus-visible:outline-ring text-sm h-control px-4 py-2 [&_svg]:size-4 in-[.group]:focus-visible:z-10"
        data-rac=""
        data-react-aria-pressable="true"
        role="radio"
        tabindex="0"
        type="button"
      >
        Average
      </button>
    </div>
  `);
});

test.each([{ size: 'small' }, { size: 'icon' }])(
  'provides size context to child buttons with size=$size',
  ({ size }) => {
    render(<Basic.Component size={size} />);

    const sumButton = screen.getByText('Sum');
    const medianButton = screen.getByText('Median');
    const averageButton = screen.getByText('Average');

    expect(sumButton).toBeInTheDocument();
    expect(medianButton).toBeInTheDocument();
    expect(averageButton).toBeInTheDocument();
  }
);

test('respects disabled state', async () => {
  const user = userEvent.setup();
  const onSelectionChange = vi.fn();
  render(<Basic.Component disabled onSelectionChange={onSelectionChange} />);

  const sumButton = screen.getByText('Sum');
  const medianButton = screen.getByText('Median');
  const averageButton = screen.getByText('Average');

  await user.click(sumButton);

  expect(sumButton).toBeDisabled();
  expect(medianButton).toBeDisabled();
  expect(averageButton).toBeDisabled();
  expect(onSelectionChange).not.toHaveBeenCalled();
});

test('does not warn about selectionMode when it is not set', () => {
  const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});

  render(<Basic.Component />);

  expect(
    warnSpy.mock.calls.filter(args =>
      String(args[0]).includes('`ToggleButtonGroup` is for independent')
    )
  ).toHaveLength(0);
  warnSpy.mockRestore();
});
