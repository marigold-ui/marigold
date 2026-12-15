import { useState } from 'react';
import { expect, spyOn, userEvent, waitFor, within } from 'storybook/test';
import { keepSheetsOpenInChromatic } from '.storybook/chromatic';
import preview, { smallScreenWidth } from '.storybook/preview';
import { Key } from '@react-types/shared';
import { ClipboardPaste, Copy, Delete, Scissors } from '@marigold/icons';
import { Description } from '../Description/Description';
import { Divider } from '../Divider/Divider';
import { Keyboard } from '../Keyboard/Keyboard';
import { TextValue } from '../TextValue/TextValue';
import {
  WCAG_NON_TEXT,
  contrast,
  flatten,
  insetFocusRing,
  paintedGround,
} from '../contrast.utils';
import { ActionMenu } from './ActionMenu';
import { Menu } from './Menu';

const meta = preview.meta({
  title: 'Components/Menu',
  component: Menu,
  decorators: [
    Story => (
      <div id="storybook-root">
        <Story />
      </div>
    ),
  ],
  argTypes: {
    size: {
      control: {
        type: 'radio',
      },
      description: 'Size of the button',
      options: ['default', 'small', 'large', 'icon'],
    },
    variant: {
      control: {
        type: 'radio',
      },
      options: ['default', 'ghost'],
      description: 'Variant of the button',
    },
    open: {
      control: {
        type: 'boolean',
      },
      table: {
        type: { summary: 'boolean' },
      },
    },
    disabled: {
      control: {
        type: 'boolean',
      },
      table: {
        type: { summary: 'boolean' },
      },
    },
    label: {
      control: {
        type: 'text',
      },
      description: 'The text for the button.',
      table: {
        type: { summary: 'string' },
        defaultValue: { summary: 'none' },
      },
    },
    placement: {
      description:
        'The placement of the element with respect to its anchor element.',
      control: {
        type: 'select',
      },
      options: [
        'bottom',
        'bottom left',
        'bottom right',
        'bottom start',
        'bottom end',
        'top',
        'top left',
        'top right',
        'top start',
        'top end',
        'left',
        'left top',
        'left bottom',
        'start',
        'start top',
        'start bottom',
        'right',
        'right top',
        'right bottom',
        'end',
        'end top',
        'end bottom',
      ],
      table: {
        type: { summary: 'string' },
        defaultValue: { summary: 'bottom' },
      },
    },
    selectionMode: {
      description: 'if the Menu can select one MenuItem',
      control: {
        type: 'select',
      },
      options: ['none', 'single', 'multiple'],
      table: {
        type: { summary: 'string' },
        defaultValue: { summary: 'none' },
      },
    },
  },
  args: {
    placement: undefined,
    variant: undefined,
    size: undefined,
  },
});

export const Basic = meta.story({
  tags: ['component-test'],
  render: args => (
    <Menu {...args} label="Hogwarts Houses">
      <Menu.Item id="gryffindor">Gryffindor</Menu.Item>
      <Menu.Item id="hufflepuff">Hufflepuff</Menu.Item>
      <Menu.Item id="ravenclaw">Ravenclaw</Menu.Item>
      <Menu.Item id="slytherin">Slytherin</Menu.Item>
    </Menu>
  ),
});

Basic.test('Opens the menu', async ({ canvas }) => {
  const button = canvas.getByText('Hogwarts Houses');

  await userEvent.click(button);

  expect(canvas.getByText('Hogwarts Houses')).toHaveAttribute(
    'aria-expanded',
    'true'
  );
  expect(canvas.getByText('Gryffindor')).toBeVisible();
  expect(canvas.getByText('Hufflepuff')).toBeVisible();
  expect(canvas.getByText('Ravenclaw')).toBeVisible();
  expect(canvas.getByText('Slytherin')).toBeVisible();
});

Basic.test(
  'Opens the menu and selects an item',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas, step }) => {
    await step('Open the menu', async () => {
      const button = canvas.getByText('Hogwarts Houses');

      await userEvent.click(button);
    });

    await step('Select an item from the menu and close menu', async () => {
      const gryffindor = canvas.getByText('Gryffindor');

      await userEvent.click(gryffindor);

      expect(canvas.getByText('Hogwarts Houses')).toHaveAttribute(
        'aria-expanded',
        'false'
      );
      expect(gryffindor).not.toBeVisible();
    });
  }
);

Basic.test(
  'Groups items under section headings when open',
  {
    render: () => (
      <Menu label="Menu with sections">
        <Menu.Section title="Food">
          <Menu.Item id="pizza">🍕 Pizza</Menu.Item>
          <Menu.Item id="salad">🥗 Salad</Menu.Item>
          <Menu.Item id="fries">🍟 Fries</Menu.Item>
        </Menu.Section>
        <Menu.Section title="Fruits">
          <Menu.Item id="apple">🍎 Apple</Menu.Item>
          <Menu.Item id="banana">🍌 Banana</Menu.Item>
          <Menu.Item id="mango">🥭 Mango</Menu.Item>
          <Menu.Item id="strawberry">🍓 Strawberry</Menu.Item>
        </Menu.Section>
      </Menu>
    ),
  },
  async ({ canvas }) => {
    await userEvent.click(
      canvas.getByRole('button', { name: 'Menu with sections' })
    );

    // The open menu groups its items under the two section headings.
    expect(canvas.getByRole('menu')).toBeVisible();
    expect(canvas.getByText('Food')).toBeVisible();
    expect(canvas.getByText('Fruits')).toBeVisible();
    expect(canvas.getByText('🍕 Pizza')).toBeVisible();
    expect(canvas.getByText('🍎 Apple')).toBeVisible();
  }
);

Basic.test(
  'Marks the configured keys as disabled when open',
  {
    render: () => (
      <Menu label="Menu with disabled keys" disabledKeys={['mango', 'salad']}>
        <Menu.Section title="Food">
          <Menu.Item id="pizza">🍕 Pizza</Menu.Item>
          <Menu.Item id="salad">🥗 Salad</Menu.Item>
          <Menu.Item id="fries">🍟 Fries</Menu.Item>
        </Menu.Section>
        <Menu.Section title="Fruits">
          <Menu.Item id="apple">🍎 Apple</Menu.Item>
          <Menu.Item id="banana">🍌 Banana</Menu.Item>
          <Menu.Item id="mango">🥭 Mango</Menu.Item>
          <Menu.Item id="strawberry">🍓 Strawberry</Menu.Item>
        </Menu.Section>
      </Menu>
    ),
  },
  async ({ canvas }) => {
    await userEvent.click(
      canvas.getByRole('button', { name: 'Menu with disabled keys' })
    );

    // Disabled keys expose aria-disabled in the open menu...
    expect(canvas.getByRole('menuitem', { name: /Salad/ })).toHaveAttribute(
      'aria-disabled',
      'true'
    );
    expect(canvas.getByRole('menuitem', { name: /Mango/ })).toHaveAttribute(
      'aria-disabled',
      'true'
    );

    // ...while the remaining items stay enabled.
    expect(canvas.getByRole('menuitem', { name: /Pizza/ })).not.toHaveAttribute(
      'aria-disabled',
      'true'
    );
  }
);

Basic.test(
  'Renders items with an href as links when open',
  {
    render: () => (
      <Menu label="Links">
        <Menu.Item href="https://adobe.com/" target="_blank">
          Adobe
        </Menu.Item>
        <Menu.Item href="https://apple.com/" target="_blank">
          Apple
        </Menu.Item>
        <Menu.Item href="https://google.com/" target="_blank">
          Google
        </Menu.Item>
        <Menu.Item href="https://microsoft.com/" target="_blank">
          Microsoft
        </Menu.Item>
      </Menu>
    ),
  },
  async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Links' }));

    // Menu items with an href render as anchors that keep their menuitem role.
    const adobe = canvas.getByRole('menuitem', { name: 'Adobe' });
    expect(adobe).toHaveAttribute('href', 'https://adobe.com/');
    expect(adobe).toHaveAttribute('target', '_blank');
    expect(canvas.getByRole('menuitem', { name: 'Google' })).toHaveAttribute(
      'href',
      'https://google.com/'
    );
  }
);

Basic.test(
  'Opens an action menu and fires the chosen action',
  {
    parameters: { chromatic: { disableSnapshot: true } },
    render: () => (
      <ActionMenu onAction={action => alert(`Action: ${String(action)}`)}>
        <ActionMenu.Item id="edit">Open in editor</ActionMenu.Item>
        <ActionMenu.Item id="settings">
          <Delete /> Settings
        </ActionMenu.Item>
        <ActionMenu.Item id="delete" variant="destructive">
          <Delete /> Delete
        </ActionMenu.Item>
      </ActionMenu>
    ),
  },
  async ({ canvas }) => {
    const alertMock = spyOn(window, 'alert').mockImplementation(() => {});

    await userEvent.click(canvas.getByRole('button'));

    expect(canvas.getByText('Open in editor')).toBeVisible();
    expect(canvas.getByText('Settings')).toBeVisible();
    expect(canvas.getByText('Delete')).toBeVisible();

    await userEvent.click(canvas.getByText('Open in editor'));
    expect(alertMock).toHaveBeenCalledWith('Action: edit');

    alertMock.mockRestore();
  }
);

Basic.test(
  'Calls onAction with the selected item key',
  {
    parameters: { chromatic: { disableSnapshot: true } },
    args: {
      onAction: key => {
        alert(key);
      },
    },
  },
  async ({ canvas }) => {
    const alertMock = spyOn(window, 'alert').mockImplementation(() => {});

    const button = canvas.getByText('Hogwarts Houses');

    await userEvent.click(button);
    await userEvent.click(canvas.getByText('Gryffindor'));

    expect(alertMock).toHaveBeenCalledWith('gryffindor');
    expect(alertMock).not.toHaveBeenCalledWith('pizza');

    alertMock.mockRestore();
  }
);

Basic.test(
  'Keyboard focus draws a ring that clears 3:1 against both adjacent colors',
  // Snapshot on, unlike the other Basic tests: this is the one interaction in
  // the file that produces :focus-visible, so it is the only baseline that
  // shows the ring. Every snapshotted test elsewhere drives the UI with
  // `click` alone. The assertions below catch token and utility regressions;
  // the snapshot catches the ring being clipped, doubled or misaligned.
  { parameters: { chromatic: { disableSnapshot: false } } },
  async ({ canvas }) => {
    await userEvent.click(
      canvas.getByRole('button', { name: 'Hogwarts Houses' })
    );
    await userEvent.keyboard('{ArrowDown}');

    const item = await waitFor(() => {
      const focused = canvas
        .getByRole('menu')
        .querySelector<HTMLElement>('[data-focus-visible]');
      expect(focused).not.toBeNull();
      return focused!;
    });

    // The background wash measures ~1.11:1 on its own and, because focus
    // follows the mouse in a menu, it also fires on hover. It cannot be the
    // indicator. Assert the ring is a separate, real layer.
    const { boxShadow, ring, color: ringColor } = insetFocusRing(item);
    expect(
      ring,
      `no inset focus ring in box-shadow: ${boxShadow}`
    ).toBeTruthy();
    expect(ringColor, `no color found in shadow: ${ring}`).toBeTruthy();

    // WCAG's "adjacent colors": the row's own fill inside the ring, and the
    // menu surface outside it.
    const inside = paintedGround(item);
    const outside = paintedGround(item.parentElement);

    // Guard on `paintedGround`, not on the wash. If the walk came back empty,
    // `flatten` would silently fall back to bare white and the ratios below
    // would be measured against a ground that is not on screen -- passing
    // against nothing, the DST-1590 failure mode. Asserting the walk found a
    // real fill covers that without pinning the wash in place: the wash is the
    // roving cursor, not the indicator, so this test stays honest if it is
    // ever restyled or dropped.
    expect(outside.length).toBeGreaterThan(0);

    for (const [side, ground] of [
      ['inside (row fill)', inside],
      ['outside (menu surface)', outside],
    ] as const) {
      const ratio = contrast(flatten([...ground, ringColor!]), flatten(ground));
      expect(
        ratio,
        `focus ring vs ${side} is ${ratio.toFixed(2)}:1, needs ${WCAG_NON_TEXT}:1`
      ).toBeGreaterThanOrEqual(WCAG_NON_TEXT);
    }
  }
);

export const MultiSelection = meta.story({
  tags: ['component-test'],
  parameters: { chromatic: { disableSnapshot: true } },
  render: function Render(args) {
    const [selectedKeys, setSelectedKeys] = useState(() => new Set());
    const selected = Array.from(selectedKeys);

    return (
      <>
        <Menu
          {...args}
          label="Choose"
          selectionMode="multiple"
          selectedKeys={selectedKeys as Iterable<Key>}
          onSelectionChange={key => setSelectedKeys(new Set(key))}
        >
          <Menu.Item id="burger">🍔 Burger</Menu.Item>
          <Menu.Item id="pizza">🍕 Pizza</Menu.Item>
          <Menu.Item id="salad">🥗 Salad</Menu.Item>
          <Menu.Item id="fries">🍟 Fries</Menu.Item>
        </Menu>
        <p>Current selection (controlled): {[selected].join(',')}</p>
      </>
    );
  },
});

MultiSelection.test(
  'Exposes the checkbox role in an unchecked state',
  async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Choose' }));

    expect(
      canvas.getByRole('menuitemcheckbox', { name: /Burger/ })
    ).toHaveAttribute('aria-checked', 'false');
  }
);

MultiSelection.test('Toggles selection on click', async ({ canvas }) => {
  await userEvent.click(canvas.getByRole('button', { name: 'Choose' }));

  await userEvent.click(
    canvas.getByRole('menuitemcheckbox', { name: /Burger/ })
  );

  expect(
    canvas.getByRole('menuitemcheckbox', { name: /Burger/ })
  ).toHaveAttribute('aria-checked', 'true');
});

export const AccessSections = meta.story({
  tags: ['component-test'],
  parameters: { chromatic: { disableSnapshot: true } },
  render: args => (
    <ActionMenu aria-label="Filial-Aktionen" closeButton={args.closeButton}>
      <ActionMenu.Item id="edit">Bearbeiten</ActionMenu.Item>
      <ActionMenu.Section title="Master-Aktionen">
        <ActionMenu.Item id="move" variant="master">
          Verschieben
        </ActionMenu.Item>
        <ActionMenu.Item id="tse" variant="master">
          TSE anbinden
        </ActionMenu.Item>
        {/* `variant` is a single axis: for restricted destructive actions the
            access variant takes precedence over `destructive`. */}
        <ActionMenu.Item id="delete" variant="master">
          Löschen
        </ActionMenu.Item>
      </ActionMenu.Section>
      <ActionMenu.Section title="Admin-Aktionen">
        <ActionMenu.Item id="release" variant="admin">
          Freigeben
        </ActionMenu.Item>
      </ActionMenu.Section>
    </ActionMenu>
  ),
});

AccessSections.test(
  'renders master and admin access sections',
  { parameters: { chromatic: { disableSnapshot: false } } },
  async ({ canvas }) => {
    await userEvent.click(
      canvas.getByRole('button', { name: 'Filial-Aktionen' })
    );

    expect(await canvas.findByText('Master-Aktionen')).toBeVisible();

    // The `name` filter asserts the accessible name: the visible label plus
    // the hidden "Master" label. The lock icon itself is decorative.
    const move = canvas.getByRole('menuitem', { name: 'Verschieben Master' });

    expect(move.querySelector('svg')).toBeInTheDocument();
  }
);

AccessSections.test(
  'restricted destructive actions use the access variant',
  async ({ canvas }) => {
    await userEvent.click(
      canvas.getByRole('button', { name: 'Filial-Aktionen' })
    );

    const del = canvas.getByRole('menuitem', { name: 'Löschen Master' });

    expect(del.querySelector('svg')).toBeInTheDocument();
    expect(del).not.toHaveClass('text-destructive-accent');
  }
);

// Left edge of an item's visible label: its first text node, which is the
// label whether it sits in a <Text> slot or directly in the item.
const labelLeft = (item: HTMLElement) => {
  const walker = document.createTreeWalker(item, NodeFilter.SHOW_TEXT, {
    acceptNode: node =>
      node.textContent?.trim()
        ? NodeFilter.FILTER_ACCEPT
        : NodeFilter.FILTER_REJECT,
  });
  const range = document.createRange();
  range.selectNodeContents(walker.nextNode()!);

  return range.getBoundingClientRect().left;
};

export const MixedIcons = meta.story({
  tags: ['component-test'],
  render: () => (
    <ActionMenu aria-label="Edit">
      <ActionMenu.Item id="cut">
        <Scissors />
        Cut
      </ActionMenu.Item>
      <ActionMenu.Item id="copy">
        <Copy />
        <TextValue>Copy</TextValue>
        <Keyboard>⌘C</Keyboard>
      </ActionMenu.Item>
      <ActionMenu.Item id="rename">Rename</ActionMenu.Item>
      <ActionMenu.Item id="duplicate" textValue="Duplicate">
        <TextValue>Duplicate</TextValue>
        <Description>Creates a copy next to the original.</Description>
      </ActionMenu.Item>
      <ActionMenu.Section title="Master-Aktionen">
        <ActionMenu.Item id="move" variant="master">
          Verschieben
        </ActionMenu.Item>
        <ActionMenu.Item id="archive">Archivieren</ActionMenu.Item>
      </ActionMenu.Section>
    </ActionMenu>
  ),
});

MixedIcons.test(
  'aligns every label when only some items have an icon',
  { parameters: { chromatic: { disableSnapshot: false } } },
  async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Edit' }));

    const items = await canvas.findAllByRole('menuitem');
    const lefts = items.map(labelLeft);

    expect(items).toHaveLength(6);
    lefts.forEach(left => expect(left).toBeCloseTo(lefts[0], 0));
  }
);

Basic.test(
  'keeps the compact layout when no item has an icon',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button'));

    const items = await canvas.findAllByRole('menuitem');

    items.forEach(item => {
      const padding = parseFloat(getComputedStyle(item).paddingInlineStart);

      expect(labelLeft(item) - item.getBoundingClientRect().left).toBeCloseTo(
        padding,
        0
      );
    });
  }
);

export const DisabledWithDescription = meta.story({
  tags: ['component-test'],
  parameters: { chromatic: { disableSnapshot: true } },
  render: args => (
    <Menu {...args} label="Sharing options" disabledKeys={['restricted']}>
      <Menu.Item id="public" textValue="Public">
        <TextValue>Public</TextValue>
        <Description>Anyone with the link can view.</Description>
      </Menu.Item>
      <Menu.Item id="restricted" textValue="Restricted">
        <TextValue>Restricted</TextValue>
        <Description>Only people you invite can view.</Description>
      </Menu.Item>
    </Menu>
  ),
});

DisabledWithDescription.test(
  'dims the description of a disabled item',
  // Keep the snapshot so Chromatic captures the open menu with the disabled
  // item's dimmed description.
  { parameters: { chromatic: { disableSnapshot: false } } },
  async ({ canvas }) => {
    await userEvent.click(
      canvas.getByRole('button', { name: 'Sharing options' })
    );

    const restricted = await canvas.findByRole('menuitem', {
      name: /Restricted/,
    });

    expect(restricted).toHaveAttribute('aria-disabled', 'true');
  }
);

// Each way of writing an item's label, for the accessible-name tests.
export const ItemNames = meta.story({
  tags: ['component-test'],
  parameters: { chromatic: { disableSnapshot: true } },
  render: args => (
    <Menu {...args} label="Actions">
      <Menu.Item id="duplicate" textValue="Duplicate">
        Duplicate
        <Description>Creates a copy next to the original.</Description>
      </Menu.Item>
      <Menu.Item id="copy" textValue="Copy">
        <Copy />
        Co{'py'}
        <Description>Copies to the clipboard.</Description>
      </Menu.Item>
      <Menu.Item id="paste" textValue="Paste">
        <TextValue>Paste</TextValue>
        <Description>Inserts from the clipboard.</Description>
      </Menu.Item>
      <Menu.Item id="rename" textValue="Rename">
        {() => (
          <>
            Rename
            <Description>Changes the name.</Description>
          </>
        )}
      </Menu.Item>
      <Menu.Item id="move" variant="master" textValue="Move">
        <TextValue>Move</TextValue>
      </Menu.Item>
      <Menu.Item id="archive" variant="master" textValue="Archive">
        {() => (
          <>
            <TextValue>Archive</TextValue>
            <Description>Hides it from the list.</Description>
          </>
        )}
      </Menu.Item>
    </Menu>
  ),
});

// On small screens: one item keeps the menu open, so the tray keeps a close
// button below the list. The items come from `.map()`, like data-driven menus.
const filterItems = [
  { id: 'reset', name: 'Reset filters', staysOpen: false },
  { id: 'archived', name: 'Show archived', staysOpen: true },
  { id: 'export', name: 'Export', staysOpen: false },
];

export const ItemStaysOpen = meta.story({
  tags: ['component-test'],
  parameters: { chromatic: { disableSnapshot: true } },
  globals: {
    viewport: { value: 'smallScreen' },
  },
  render: args => (
    <Menu {...args} label="Filters">
      {filterItems.map(item => (
        <Menu.Item
          key={item.id}
          id={item.id}
          shouldCloseOnSelect={item.staysOpen ? false : undefined}
        >
          {item.name}
        </Menu.Item>
      ))}
    </Menu>
  ),
});

ItemStaysOpen.test(
  'Keeps the tray and its close button after picking the item',
  async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Filters' }));
    const tray = await canvas.findByRole('dialog');

    await userEvent.click(
      within(tray).getByRole('menuitem', { name: 'Show archived' })
    );

    expect(canvas.getByRole('dialog')).toBeInTheDocument();
    expect(
      within(tray).getByRole('button', { name: 'Close' })
    ).not.toHaveAttribute('data-slot', 'close');
  }
);

export const Mobile = meta.story({
  beforeEach: keepSheetsOpenInChromatic,
  tags: ['component-test'],
  // Chromatic ignores the viewport global, so pin its capture to phone width.
  parameters: {
    chromatic: {
      disableSnapshot: true,
      viewports: [smallScreenWidth],
      cropToViewport: true,
    },
  },
  globals: {
    viewport: { value: 'smallScreen' },
  },
  render: args => {
    return (
      <Menu {...args} label="Mobile Menu">
        <Menu.Item id="home">Home</Menu.Item>
        <Menu.Item id="profile">Profile</Menu.Item>
        <Menu.Item id="settings">Settings</Menu.Item>
        <Menu.Item id="logout">Logout</Menu.Item>
      </Menu>
    );
  },
});

Mobile.test(
  'Displays the tray with its items',
  // Keep the snapshot so Chromatic captures the open tray (the small-screen
  // visual state), unlike the interaction-only tests below.
  { parameters: { chromatic: { disableSnapshot: false } } },
  async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Mobile Menu' }));

    const tray = await canvas.findByRole('dialog');
    await waitFor(() => expect(tray).toBeVisible());

    expect(canvas.getByText('Home')).toBeVisible();
    expect(canvas.getByText('Profile')).toBeVisible();
    expect(canvas.getByText('Settings')).toBeVisible();
    expect(canvas.getByText('Logout')).toBeVisible();
  }
);

Mobile.test('Mobile Menu interaction', async ({ canvas, step }) => {
  const trigger = canvas.getByRole('button', { name: 'Mobile Menu' });

  await step('Open tray by clicking trigger', async () => {
    await userEvent.click(trigger);
  });

  await step('Verify tray content is visible', async () => {
    const dialog = await canvas.findByRole('dialog');

    await waitFor(() => expect(dialog).toBeVisible());
  });

  await step('Verify menu items are visible', async () => {
    expect(canvas.getByText('Home')).toBeVisible();
    expect(canvas.getByText('Profile')).toBeVisible();
    expect(canvas.getByText('Settings')).toBeVisible();
    expect(canvas.getByText('Logout')).toBeVisible();
  });

  await step('Select menu item', async () => {
    const menuItem = canvas.getByText('Profile');

    await userEvent.click(menuItem);
  });

  await step('Verify tray is closed after selection', async () => {
    await waitFor(() => {
      expect(canvas.queryByRole('dialog')).not.toBeInTheDocument();
    });
  });
});

Mobile.test('Mobile Menu keyboard navigation', async ({ canvas, step }) => {
  const trigger = canvas.getByRole('button', { name: 'Mobile Menu' });

  await step('Open tray by clicking trigger', async () => {
    await userEvent.click(trigger);

    await waitFor(() => expect(canvas.getByRole('dialog')).toBeInTheDocument());
  });

  await step('Navigate menu with arrow keys', async () => {
    await userEvent.keyboard('{ArrowDown}');
    await userEvent.keyboard('{ArrowDown}');
  });

  await step('Select item with Enter key', async () => {
    await userEvent.keyboard('{Enter}');
  });

  await step('Verify tray is closed', async () => {
    await waitFor(() =>
      expect(canvas.queryByRole('dialog')).not.toBeInTheDocument()
    );
  });
});

Mobile.test('Mobile Menu close with Escape', async ({ canvas, step }) => {
  const trigger = canvas.getByRole('button', { name: 'Mobile Menu' });

  await step('Open tray by clicking trigger', async () => {
    await userEvent.click(trigger);

    await waitFor(() => expect(canvas.getByRole('dialog')).toBeInTheDocument());
  });

  await step('Close tray with Escape key', async () => {
    await userEvent.keyboard('{Escape}');

    await waitFor(() => {
      expect(canvas.queryByRole('dialog')).not.toBeInTheDocument();
    });
  });
});

Mobile.test('Shows no visible close by default', async ({ canvas }) => {
  await userEvent.click(canvas.getByRole('button', { name: 'Mobile Menu' }));
  const tray = await canvas.findByRole('dialog');

  expect(
    within(tray).queryByRole('button', { name: 'Close' })
  ).not.toBeInTheDocument();
});

Mobile.test(
  'Closes from the close button in the header',
  {
    args: { closeButton: true },
    // The open tray with its X is the visual state this story guards.
    parameters: { chromatic: { disableSnapshot: false } },
  },
  async ({ canvas, step }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Mobile Menu' }));
    const tray = await canvas.findByRole('dialog');
    await waitFor(() => expect(tray).toBeVisible());

    const close = within(tray).getByRole('button', { name: 'Close' });
    await step('Shows the close button above the items', async () => {
      expect(close).toBeVisible();
      expect(close.getBoundingClientRect().bottom).toBeLessThanOrEqual(
        within(tray).getByText('Home').getBoundingClientRect().top
      );
    });

    await step('Closes the tray', async () => {
      await userEvent.click(close);
      await waitFor(() =>
        expect(canvas.queryByRole('dialog')).not.toBeInTheDocument()
      );
    });
  }
);

Mobile.test(
  'Stays open and keeps the footer close for multiple selection',
  { args: { selectionMode: 'multiple' } },
  async ({ canvas, step }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Mobile Menu' }));
    const tray = await canvas.findByRole('dialog');
    await waitFor(() => expect(tray).toBeVisible());

    await step('Stays open after a pick', async () => {
      await userEvent.click(
        within(tray).getByRole('menuitemcheckbox', { name: 'Home' })
      );
      expect(canvas.getByRole('dialog')).toBeInTheDocument();
    });

    await step('Closes from the footer button', async () => {
      await userEvent.click(
        within(tray).getByRole('button', { name: 'Close' })
      );
      await waitFor(() =>
        expect(canvas.queryByRole('dialog')).not.toBeInTheDocument()
      );
    });
  }
);

export const Advanced = meta.story({
  tags: ['component-test'],
  parameters: { chromatic: { disableSnapshot: true } },
  render: args => (
    <Menu {...args} label="Edit">
      <Menu.Item id="cut">
        <Scissors />
        Cut
        <Keyboard>⌘X</Keyboard>
      </Menu.Item>
      <Menu.Item id="copy">
        <Copy />
        Copy
        <Keyboard>⌘C</Keyboard>
      </Menu.Item>
      <Menu.Item id="paste">
        <ClipboardPaste />
        Paste
        <Keyboard>⌘V</Keyboard>
      </Menu.Item>
      <Divider />
      <Menu.Item id="delete" variant="destructive">
        <Delete />
        Delete
        <Keyboard>⌘⌫</Keyboard>
      </Menu.Item>
    </Menu>
  ),
});

Advanced.test(
  'Renders icons and a divider, and wires the shortcut to the item description',
  { parameters: { chromatic: { disableSnapshot: false } } },
  async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Edit' }));

    const copyItem = canvas.getByRole('menuitem', { name: /Copy/ });
    const shortcut = canvas.getByText('⌘C');

    expect(copyItem).toBeVisible();
    expect(shortcut).toBeVisible();
    expect(canvas.getByRole('separator')).toBeInTheDocument();

    // The shortcut <kbd> is the item's accessible description via aria-describedby.
    expect(shortcut.tagName).toBe('KBD');
    expect(shortcut.id).toBeTruthy();
    expect(copyItem.getAttribute('aria-describedby')).toContain(shortcut.id);
  }
);

export const WithDisabledItem = meta.story({
  parameters: { chromatic: { disableSnapshot: true } },
  render: args => (
    <Menu label="Actions" {...args}>
      <Menu.Item id="edit">Edit</Menu.Item>
      <Menu.Item id="delete" disabled>
        Delete
      </Menu.Item>
    </Menu>
  ),
});

export const LabelledByActionMenu = meta.story({
  parameters: { chromatic: { disableSnapshot: true } },
  args: { 'aria-labelledby': 'offer-label' },
  render: args => (
    <div className="flex items-center gap-2">
      <span id="offer-label">Angebot 42</span>
      <ActionMenu aria-labelledby={args['aria-labelledby']}>
        <ActionMenu.Item id="edit">Bearbeiten</ActionMenu.Item>
        <ActionMenu.Item id="withdraw">Zurückziehen</ActionMenu.Item>
      </ActionMenu>
    </div>
  ),
});
