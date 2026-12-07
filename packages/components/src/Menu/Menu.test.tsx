import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ReactElement, ReactNode, SVGProps } from 'react';
import { vi } from 'vitest';
import { theme } from '@marigold/theme-rui';
import { Description } from '../Description/Description';
import { MarigoldProvider } from '../Provider/MarigoldProvider';
import { TextValue } from '../TextValue/TextValue';
import { mockMatchMedia, renderWithOverlay } from '../test.utils';
import { Menu } from './Menu';
import {
  AccessSections,
  Basic,
  LabelledByActionMenu,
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

// A plain-text label next to a description: RAC names the item by its label
// slot. Without one the name is computed from all the content, so the
// description would be read twice, in the name and in the description.
describe('plain-text label with a description', () => {
  const openItem = async (children: ReactNode) => {
    renderWithOverlay(
      <MarigoldProvider theme={theme}>
        <Menu label="Actions">
          <Menu.Item id="duplicate" textValue="Duplicate">
            {children}
          </Menu.Item>
        </Menu>
      </MarigoldProvider>
    );
    await user.click(screen.getByRole('button', { name: 'Actions' }));
    return screen.getByRole('menuitem');
  };

  test('names the item by the label only', async () => {
    const item = await openItem([
      'Duplicate',
      <Description key="d">Creates a copy next to the original.</Description>,
    ]);
    expect(item).toHaveAccessibleName('Duplicate');
    expect(item).toHaveAccessibleDescription(
      'Creates a copy next to the original.'
    );
  });

  test('keeps a label next to a leading icon', async () => {
    const item = await openItem([
      <svg key="i" aria-hidden="true" />,
      'Dupli',
      'cate',
      <Description key="d">Creates a copy next to the original.</Description>,
    ]);
    expect(item).toHaveAccessibleName('Duplicate');
    expect(within(item).getByText('Duplicate')).toHaveAttribute(
      'slot',
      'label'
    );
  });

  test('leaves an existing TextValue alone', async () => {
    const item = await openItem([
      <TextValue key="l">Duplicate</TextValue>,
      <Description key="d">Creates a copy next to the original.</Description>,
    ]);
    expect(item).toHaveAccessibleName('Duplicate');
    expect(within(item).getByText('Duplicate')).toHaveAttribute(
      'slot',
      'label'
    );
  });
});

describe('access level in a TextValue label', () => {
  const openItem = async (children: MenuItemProps['children']) => {
    renderWithOverlay(
      <MarigoldProvider theme={theme}>
        <Menu label="Actions">
          <Menu.Item id="move" variant="master" textValue="Move">
            {children}
          </Menu.Item>
        </Menu>
      </MarigoldProvider>
    );
    await user.click(screen.getByRole('button', { name: 'Actions' }));
    return screen.getByRole('menuitem');
  };

  test('names the item by the label and the access level', async () => {
    const item = await openItem(<TextValue>Move</TextValue>);
    expect(item).toHaveAccessibleName('Move Master');
  });

  test('adds the access level once when the label sits in a fragment', async () => {
    const item = await openItem(() => (
      <>
        <TextValue>Move</TextValue>
        <Description>To another folder</Description>
      </>
    ));
    expect(item).toHaveAccessibleName('Move Master');
    expect(within(item).getAllByText('Master')).toHaveLength(1);
  });
});
