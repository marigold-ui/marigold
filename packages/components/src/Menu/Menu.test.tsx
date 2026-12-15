import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ReactElement, SVGProps } from 'react';
import { vi } from 'vitest';
import { theme } from '@marigold/theme-rui';
import { MarigoldProvider } from '../Provider/MarigoldProvider';
import { mockMatchMedia, renderWithOverlay } from '../test.utils';
import { ActionMenu } from './ActionMenu';
import { Menu } from './Menu';
import {
  AccessSections,
  Basic,
  ItemNames,
  LabelledByActionMenu,
  MultiSelection,
  WithDisabledItem,
} from './Menu.stories';
import type { MenuItemProps } from './MenuItem';

const smallScreenQuery = `(width < ${theme.screens!.sm})`;

window.matchMedia = mockMatchMedia([smallScreenQuery]);

const user = userEvent.setup();

test('renders the button but no menu by default', () => {
  renderWithOverlay(<Basic.Component />);
  const button = screen.queryByText('Hogwarts Houses');
  const gryffindor = screen.queryByText('Gryffindor');
  const hufflepuff = screen.queryByText('Hufflepuff');
  const ravenclaw = screen.queryByText('Ravenclaw');
  const slytherin = screen.queryByText('Slytherin');

  expect(button).toBeInTheDocument();
  expect(gryffindor).not.toBeInTheDocument();
  expect(hufflepuff).not.toBeInTheDocument();
  expect(ravenclaw).not.toBeInTheDocument();
  expect(slytherin).not.toBeInTheDocument();
});

test('supports onOpenChange property', async () => {
  const onOpenChange = vi.fn();
  renderWithOverlay(
    <Basic.Component data-testid="menu" onOpenChange={() => onOpenChange()} />
  );
  expect(onOpenChange).toBeCalledTimes(0);
  await user.click(screen.getByRole('button'));
  expect(onOpenChange).toBeCalledTimes(1);
});

test('pass "aria-label" to button (when you use a menu with only an icon)', () => {
  const Icon = (props: SVGProps<SVGSVGElement>) => (
    <svg {...props}>
      <circle cx={12} cy={12} r={10} />
    </svg>
  );

  renderWithOverlay(
    <Basic.Component
      data-testid="menu"
      aria-label="Descriptive label for the button"
      label={<Icon />}
    />
  );

  const btn = screen.getByLabelText('Descriptive label for the button');
  expect(btn).toBeInTheDocument();
});

describe('tray accessible name (small screen)', () => {
  test('Menu names the tray after its visible trigger label', async () => {
    renderWithOverlay(<Basic.Component />);
    await user.click(screen.getByRole('button', { name: 'Hogwarts Houses' }));

    expect(
      await screen.findByRole('dialog', { name: 'Hogwarts Houses' })
    ).toBeInTheDocument();
  });

  test('Menu prefers its aria-label over the trigger label', async () => {
    renderWithOverlay(<Basic.Component aria-label="Houses" />);
    await user.click(screen.getByRole('button', { name: 'Houses' }));

    expect(
      await screen.findByRole('dialog', { name: 'Houses' })
    ).toBeInTheDocument();
  });

  test('ActionMenu forwards its aria-label to the tray', async () => {
    renderWithOverlay(<AccessSections.Component />);
    await user.click(screen.getByRole('button', { name: 'Filial-Aktionen' }));

    expect(
      await screen.findByRole('dialog', { name: 'Filial-Aktionen' })
    ).toBeInTheDocument();
  });

  test('ActionMenu forwards its aria-labelledby to the tray', async () => {
    renderWithOverlay(<LabelledByActionMenu.Component />);
    await user.click(screen.getByRole('button', { name: 'Angebot 42' }));

    expect(
      await screen.findByRole('dialog', { name: 'Angebot 42' })
    ).toBeInTheDocument();
  });

  const unlabelledDialogWarning = expect.stringContaining(
    'must have an aria-label or aria-labelledby'
  );

  test.each([
    ['Menu named after its trigger', Basic.Component],
    ['ActionMenu with an aria-label', AccessSections.Component],
  ])('does not warn about an unlabelled dialog: %s', async (_, Story) => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      renderWithOverlay(<Story />);
      await user.click(screen.getByRole('button'));
      await screen.findByRole('dialog');

      expect(warn).not.toHaveBeenCalledWith(unlabelledDialogWarning);
    } finally {
      warn.mockRestore();
    }
  });

  test('still warns when an ActionMenu has no label at all', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      renderWithOverlay(
        <LabelledByActionMenu.Component aria-labelledby={undefined} />
      );
      await user.click(screen.getByRole('button'));
      await screen.findByRole('dialog');

      expect(warn).toHaveBeenCalledWith(unlabelledDialogWarning);
    } finally {
      warn.mockRestore();
    }
  });
});

describe('tray close controls (small screen)', () => {
  const openTray = async (name: string) => {
    await user.click(screen.getByRole('button', { name }));
    return screen.findByRole('dialog');
  };

  test('shows no visible close control by default', async () => {
    renderWithOverlay(<Basic.Component />);
    const tray = await openTray('Hogwarts Houses');

    expect(
      within(tray).queryByRole('button', { name: 'Close' })
    ).not.toBeInTheDocument();
  });

  test('keeps the hidden dismiss buttons by default', async () => {
    renderWithOverlay(<Basic.Component />);
    await openTray('Hogwarts Houses');

    expect(screen.getAllByRole('button', { name: 'Dismiss' })).toHaveLength(2);
  });

  test('shows a close button in the header with closeButton', async () => {
    renderWithOverlay(<Basic.Component closeButton />);
    const tray = await openTray('Hogwarts Houses');

    const close = within(tray).getByRole('button', { name: 'Close' });
    expect(close).toHaveAttribute('data-slot', 'close');
    expect(close).toBe(within(tray).getAllByRole('button')[0]);
  });

  test('closes the tray from the close button', async () => {
    renderWithOverlay(<Basic.Component closeButton />);
    const tray = await openTray('Hogwarts Houses');

    await user.click(within(tray).getByRole('button', { name: 'Close' }));

    await waitFor(() =>
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    );
  });

  test('ActionMenu shows a close button with closeButton', async () => {
    renderWithOverlay(<AccessSections.Component closeButton />);
    const tray = await openTray('Filial-Aktionen');

    expect(within(tray).getByRole('button', { name: 'Close' })).toHaveAttribute(
      'data-slot',
      'close'
    );
  });

  test('keeps the footer close button for multiple selection', async () => {
    renderWithOverlay(<MultiSelection.Component />);
    const tray = await openTray('Choose');

    const close = within(tray).getByRole('button', { name: 'Close' });
    expect(close).not.toHaveAttribute('data-slot', 'close');

    await user.click(close);
    await waitFor(() =>
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    );
  });

  test('shows only the header close button for multiple selection with closeButton', async () => {
    renderWithOverlay(<MultiSelection.Component closeButton />);
    const tray = await openTray('Choose');

    const close = within(tray).getAllByRole('button', { name: 'Close' });
    expect(close).toHaveLength(1);
    expect(close[0]).toHaveAttribute('data-slot', 'close');
  });

  test('keeps the footer close button when picking an item keeps the menu open', async () => {
    renderWithOverlay(<Basic.Component shouldCloseOnSelect={false} />);
    const tray = await openTray('Hogwarts Houses');

    await user.click(
      within(tray).getByRole('menuitem', { name: 'Gryffindor' })
    );

    const close = within(tray).getByRole('button', { name: 'Close' });
    expect(close).not.toHaveAttribute('data-slot', 'close');
  });

  test('drops the footer when a multiple selection menu closes on each pick', async () => {
    renderWithOverlay(<MultiSelection.Component shouldCloseOnSelect />);
    const tray = await openTray('Choose');

    expect(
      within(tray).queryByRole('button', { name: 'Close' })
    ).not.toBeInTheDocument();
  });

  // A single item's `shouldCloseOnSelect` is not a prop of the menu, so these
  // render the smallest possible tree.
  test('keeps the footer close button when one item keeps the menu open', async () => {
    renderWithOverlay(
      <MarigoldProvider theme={theme}>
        <Menu label="Filters">
          <Menu.Item id="reset">Reset</Menu.Item>
          <Menu.Item id="archived" shouldCloseOnSelect={false}>
            Show archived
          </Menu.Item>
        </Menu>
      </MarigoldProvider>
    );
    const tray = await openTray('Filters');

    await user.click(
      within(tray).getByRole('menuitem', { name: 'Show archived' })
    );

    const close = within(tray).getByRole('button', { name: 'Close' });
    expect(close).not.toHaveAttribute('data-slot', 'close');

    await user.click(close);
    await waitFor(() =>
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    );
  });

  test('keeps the footer close button when a generated item keeps the menu open', async () => {
    const items = [
      { id: 'reset', name: 'Reset', staysOpen: false },
      { id: 'archived', name: 'Show archived', staysOpen: true },
    ];
    renderWithOverlay(
      <MarigoldProvider theme={theme}>
        <Menu label="Filters">
          {items.map(item => (
            <Menu.Item
              key={item.id}
              id={item.id}
              shouldCloseOnSelect={item.staysOpen ? false : undefined}
            >
              {item.name}
            </Menu.Item>
          ))}
        </Menu>
      </MarigoldProvider>
    );
    const tray = await openTray('Filters');

    expect(
      within(tray).getByRole('button', { name: 'Close' })
    ).not.toHaveAttribute('data-slot', 'close');
  });

  test('shows only the header close button when one item keeps the menu open and closeButton is set', async () => {
    renderWithOverlay(
      <MarigoldProvider theme={theme}>
        <Menu label="Filters" closeButton>
          <Menu.Item id="reset">Reset</Menu.Item>
          <Menu.Item id="archived" shouldCloseOnSelect={false}>
            Show archived
          </Menu.Item>
        </Menu>
      </MarigoldProvider>
    );
    const tray = await openTray('Filters');

    const close = within(tray).getAllByRole('button', { name: 'Close' });
    expect(close).toHaveLength(1);
    expect(close[0]).toHaveAttribute('data-slot', 'close');
  });

  test('ActionMenu keeps the footer close button when one item keeps the menu open', async () => {
    renderWithOverlay(
      <MarigoldProvider theme={theme}>
        <ActionMenu aria-label="Row actions">
          <ActionMenu.Item id="edit">Edit</ActionMenu.Item>
          <ActionMenu.Item id="pin" shouldCloseOnSelect={false}>
            Pin
          </ActionMenu.Item>
        </ActionMenu>
      </MarigoldProvider>
    );
    const tray = await openTray('Row actions');

    expect(
      within(tray).getByRole('button', { name: 'Close' })
    ).not.toHaveAttribute('data-slot', 'close');
  });
});

describe('disabled on Menu.Item', () => {
  const openMenu = async (ui: ReactElement) => {
    renderWithOverlay(ui);
    await user.click(screen.getByRole('button', { name: 'Actions' }));
    return screen.getByRole('menuitem', { name: 'Delete' });
  };
  // `isDisabled` and precedence cannot be set through the story (the item is
  // fixed), so these render the smallest possible tree.
  const openItem = (props: Partial<MenuItemProps>) =>
    openMenu(
      <MarigoldProvider theme={theme}>
        <Menu label="Actions">
          <Menu.Item id="delete" {...props}>
            Delete
          </Menu.Item>
        </Menu>
      </MarigoldProvider>
    );

  test('disabled disables the item', async () => {
    expect(await openMenu(<WithDisabledItem.Component />)).toHaveAttribute(
      'aria-disabled',
      'true'
    );
  });

  test('isDisabled still disables the item', async () => {
    expect(await openItem({ isDisabled: true })).toHaveAttribute(
      'aria-disabled',
      'true'
    );
  });

  test('disabled wins over isDisabled', async () => {
    expect(
      await openItem({ disabled: false, isDisabled: true })
    ).not.toHaveAttribute('aria-disabled');
  });

  test('a disabled item does not fire onAction', async () => {
    const onAction = vi.fn();
    await user.click(
      await openMenu(<WithDisabledItem.Component onAction={onAction} />)
    );
    expect(onAction).not.toHaveBeenCalled();
  });
});

// RAC names an item by its label slot. Plain text has none, so without a
// wrapper the name would be all the content and a description read twice.
describe('item names', () => {
  const openMenu = async () => {
    renderWithOverlay(<ItemNames.Component />);
    await user.click(screen.getByRole('button', { name: 'Actions' }));

    return screen.findAllByRole('menuitem');
  };

  test('names a plain-text item by its label only', async () => {
    await openMenu();

    const item = screen.getByRole('menuitem', { name: 'Duplicate' });

    expect(item).toHaveAccessibleDescription(
      'Creates a copy next to the original.'
    );
  });

  test('keeps a split label next to a leading icon', async () => {
    await openMenu();

    const item = screen.getByRole('menuitem', { name: 'Copy' });

    expect(within(item).getByText('Copy')).toHaveAttribute('slot', 'label');
  });

  test('leaves an existing TextValue alone', async () => {
    await openMenu();

    const item = screen.getByRole('menuitem', { name: 'Paste' });

    expect(within(item).getByText('Paste')).toHaveAttribute('slot', 'label');
  });

  test('names an item by its label when a render function returns a fragment', async () => {
    await openMenu();

    const item = screen.getByRole('menuitem', { name: 'Rename' });

    expect(item).toHaveAccessibleDescription('Changes the name.');
  });

  test('adds the access level to a TextValue label', async () => {
    await openMenu();

    expect(
      screen.getByRole('menuitem', { name: 'Move Master' })
    ).toBeInTheDocument();
  });

  test('adds the access level once when the label sits in a fragment', async () => {
    await openMenu();

    const item = screen.getByRole('menuitem', { name: 'Archive Master' });

    expect(within(item).getAllByText('Master')).toHaveLength(1);
  });
});
