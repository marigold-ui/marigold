import { useState } from 'react';
import { expect, userEvent, waitFor } from 'storybook/test';
import preview from '.storybook/preview';
import { Copy, Pencil } from '@marigold/icons';
import { Button } from '../Button/Button';
import { ButtonGroup } from '../ButtonGroup/ButtonGroup';
import { Description } from '../Description/Description';
import { Inset } from '../Inset/Inset';
import { Stack } from '../Stack/Stack';
import { Text } from '../Text/Text';
import { Title } from '../Title/Title';
import { TRAY_CONTENT_ATTR } from './Context';
import { Tray } from './Tray';

const meta = preview.meta({
  title: 'Components/Tray',
  parameters: {
    // Known violations: DST-2094
    a11y: {
      config: {
        rules: [{ id: 'scrollable-region-focusable', enabled: false }],
      },
    },
    surface: false,
  },
  component: Tray,
  decorators: [
    Story => (
      <div id="storybook-root">
        <Story />
      </div>
    ),
  ],
  globals: {
    viewport: { value: 'smallScreen' },
  },
  argTypes: {
    dismissable: {
      control: {
        type: 'boolean',
      },
      description: 'Whether clicking outside closes the tray.',
    },
    keyboardDismissable: {
      control: {
        type: 'boolean',
      },
      description: 'Whether pressing the escape key closes the tray.',
    },
  },
  args: {},
});

export const Basic = meta.story({
  tags: ['component-test'],
  parameters: { chromatic: { disableSnapshot: true } },
  render: args => (
    <Tray.Trigger>
      <Button>Open Tray</Button>
      <Tray {...args}>
        <Tray.Title>Tray Title</Tray.Title>
        <Tray.Content>
          <Text>
            This is a tray component that slides in from the bottom of the
            screen. It's useful for mobile-friendly interactions and quick
            actions.
          </Text>
          <Text>
            Trays are commonly used for filters, settings, or contextual menus
            on mobile devices.
          </Text>
        </Tray.Content>
        <Tray.Actions>
          <Button slot="close">Close</Button>
          <Button slot="close" variant="primary">
            Confirm
          </Button>
        </Tray.Actions>
      </Tray>
    </Tray.Trigger>
  ),
});

Basic.test('Opens and closes the tray', async ({ canvas, step }) => {
  await step('Opens when trigger is clicked', async () => {
    const openButton = canvas.getByRole('button', { name: 'Open Tray' });
    await userEvent.click(openButton);

    await waitFor(() =>
      expect(canvas.getByText('Tray Title')).toBeInTheDocument()
    );
  });

  await step('Closes when close button is clicked', async () => {
    const closeButton = canvas.getByRole('button', { name: 'Close' });
    await userEvent.click(closeButton);

    await waitFor(() =>
      expect(canvas.queryByRole('dialog')).not.toBeInTheDocument()
    );
  });

  await step('Can be closed with escape key', async () => {
    const openButton = canvas.getByRole('button', { name: 'Open Tray' });
    await userEvent.click(openButton);

    await waitFor(() => expect(canvas.getByRole('dialog')).toBeInTheDocument());

    await userEvent.keyboard('{Escape}');

    await waitFor(() =>
      expect(canvas.queryByRole('dialog')).not.toBeInTheDocument()
    );
  });
});

Basic.test(
  'Opens the tray',
  // Keep the snapshot so Chromatic captures the opened tray.
  { parameters: { chromatic: { disableSnapshot: false } } },
  async ({ canvas, step }) => {
    await step('Open the tray and keep it open', async () => {
      const openButton = canvas.getByRole('button', { name: 'Open Tray' });
      await userEvent.click(openButton);

      const dialog = await waitFor(() => canvas.getByRole('dialog'));

      expect(dialog).toBeVisible();
      expect(canvas.getByText('Tray Title')).toBeInTheDocument();
    });
  }
);

export const DismissControlsWithCallbacks = meta.story({
  parameters: { chromatic: { disableSnapshot: true } },
  render: function Render(args) {
    const [open, setOpen] = useState(false);
    const [log, setLog] = useState<string[]>([]);

    const onOpenChange = (isOpen: boolean) => {
      setOpen(isOpen);
      setLog(prev => [...prev, isOpen ? 'Tray opened' : 'Tray closed']);
    };

    return (
      <Stack space={4} alignX="left">
        <Tray.Trigger open={open} onOpenChange={onOpenChange}>
          <Button>Open Tray</Button>
          <Tray {...args} dismissable keyboardDismissable>
            <Title>Dismiss Controls</Title>
            <Tray.Content>
              <Text>
                This tray demonstrates all dismiss methods with callback hooks.
                Try closing it via the close button, pressing Escape, or
                clicking the backdrop.
              </Text>
            </Tray.Content>
            <Tray.Actions>
              <Button slot="close">Cancel</Button>
              <Button slot="close" variant="primary">
                Save
              </Button>
            </Tray.Actions>
          </Tray>
        </Tray.Trigger>
        <pre>Tray is {open ? 'open' : 'closed'}</pre>
        <pre style={{ fontSize: 12, maxHeight: 120, overflow: 'auto' }}>
          {log.length ? log.join('\n') : 'No events yet'}
        </pre>
      </Stack>
    );
  },
});

DismissControlsWithCallbacks.test(
  'Dismiss controls and callback hooks',
  async ({ canvas, step }) => {
    await step('Shows closed state initially', async () => {
      expect(canvas.getByText('Tray is closed')).toBeInTheDocument();
    });

    await step('Opens tray and verifies callback fires', async () => {
      const openButton = canvas.getByRole('button', { name: 'Open Tray' });

      await userEvent.click(openButton);

      await waitFor(() =>
        expect(canvas.getByText('Dismiss Controls')).toBeInTheDocument()
      );
      expect(canvas.getByText('Tray is open')).toBeInTheDocument();
      expect(canvas.getByText(/Tray opened/)).toBeInTheDocument();
    });

    await step('Closes via close button and logs event', async () => {
      const cancelButton = canvas.getByRole('button', { name: 'Cancel' });

      await userEvent.click(cancelButton);

      await waitFor(() =>
        expect(canvas.queryByRole('dialog')).not.toBeInTheDocument()
      );
      expect(canvas.getByText('Tray is closed')).toBeInTheDocument();
      expect(canvas.getByText(/Tray closed/)).toBeInTheDocument();
    });

    await step('Closes via escape key and logs event', async () => {
      const openButton = canvas.getByRole('button', { name: 'Open Tray' });

      await userEvent.click(openButton);

      await waitFor(() =>
        expect(canvas.getByRole('dialog')).toBeInTheDocument()
      );

      await userEvent.keyboard('{Escape}');

      await waitFor(() =>
        expect(canvas.queryByRole('dialog')).not.toBeInTheDocument()
      );
    });
  }
);

/**
 * The slot-aware primitives `<Title>` / `<Description>` and the action
 * primitives can be used directly. `<Tray.Header>` groups the title and
 * description; a `<ButtonGroup>` inside `<Tray.Actions>` picks up its
 * defaults from the tray root.
 */
export const SlotPrimitives = meta.story({
  tags: ['component-test'],
  parameters: { chromatic: { disableSnapshot: true } },
  render: args => (
    <Tray.Trigger>
      <Button>Open Tray</Button>
      <Tray {...args}>
        <Tray.Header>
          <Title>Manage event</Title>
          <Description>Update or duplicate this event.</Description>
        </Tray.Header>
        <Tray.Content>
          <Inset p={4}>
            <Text>Choose an action below.</Text>
          </Inset>
        </Tray.Content>
        <Tray.Actions>
          <ButtonGroup aria-label="Event actions">
            <Button>
              <Pencil />
              Edit
            </Button>
            <Button>
              <Copy />
              Duplicate
            </Button>
          </ButtonGroup>
        </Tray.Actions>
      </Tray>
    </Tray.Trigger>
  ),
});

SlotPrimitives.test(
  'Renders slot primitives with grouped actions',
  {
    parameters: { chromatic: { disableSnapshot: false } },
  },
  async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Open Tray' }));
    await waitFor(() =>
      expect(canvas.getByText('Manage event')).toBeInTheDocument()
    );

    expect(
      canvas.getByRole('heading', { name: 'Manage event' })
    ).toBeInTheDocument();
    expect(canvas.getByText('Update or duplicate this event.').tagName).toBe(
      'P'
    );
    expect(
      canvas.getByRole('toolbar', { name: 'Event actions' })
    ).toBeInTheDocument();
  }
);

export const ScrollableContent = meta.story({
  tags: ['component-test'],
  // Snapshot the opened tray in the test below instead.
  parameters: { chromatic: { disableSnapshot: true } },
  render: args => (
    <Tray.Trigger>
      <Button>Open Tray</Button>
      <Tray {...args}>
        <Tray.Title>Pick a city</Tray.Title>
        <Tray.Content>
          <Stack space={2}>
            {Array.from({ length: 40 }, (_, i) => (
              <Text key={i}>City {i + 1}</Text>
            ))}
          </Stack>
        </Tray.Content>
        <Tray.Actions>
          <Button slot="close">Close</Button>
        </Tray.Actions>
      </Tray>
    </Tray.Trigger>
  ),
});

/** Current drag offset, in px. */
const translateY = (element: HTMLElement) => {
  const { transform } = getComputedStyle(element);
  return transform === 'none' ? 0 : new DOMMatrixReadOnly(transform).m42;
};

interface TrayTestContext {
  canvas: {
    getByRole: (role: string, options?: { name: string }) => HTMLElement;
  };
  userEvent: { click: (element: Element) => Promise<void> };
}

const openTray = async ({ canvas, userEvent: user }: TrayTestContext) => {
  await user.click(canvas.getByRole('button', { name: 'Open Tray' }));

  const dialog = await waitFor(() => canvas.getByRole('dialog'));
  const modal = dialog.parentElement as HTMLElement;
  const content = dialog.querySelector(`[${TRAY_CONTENT_ATTR}]`) as HTMLElement;

  await waitFor(() => expect(translateY(modal)).toBe(0));

  return { dialog, modal, content };
};

const closeButtonBottom = (canvas: TrayTestContext['canvas']) =>
  canvas.getByRole('button', { name: 'Close' }).getBoundingClientRect().bottom;

/** Drives a vertical touch drag; uses page coords and RAF frames so `PanSession`'s 3px threshold triggers. */
const dragVertically = async (
  // Must use the context's userEvent.pointer — the module-scope import is a
  // different instance.
  pointer: (input: Parameters<typeof userEvent.pointer>[0]) => Promise<unknown>,
  target: Element,
  { from, to, steps = 6 }: { from: number; to: number; steps?: number }
) => {
  const { left, width } = target.getBoundingClientRect();
  const x = Math.round(left + width / 2);
  const at = (y: number) => ({
    x,
    y,
    clientX: x,
    clientY: y,
    pageX: x + window.scrollX,
    pageY: y + window.scrollY,
  });
  const frame = () =>
    new Promise(resolve => requestAnimationFrame(() => resolve(null)));

  await pointer({ keys: '[TouchA>]', target, coords: at(from) });
  await frame();

  for (let i = 1; i <= steps; i++) {
    await pointer({
      pointerName: 'TouchA',
      target,
      coords: at(from + ((to - from) * i) / steps),
    });
    await frame();
  }

  await pointer({ keys: '[/TouchA]', target, coords: at(to) });
  await frame();
};

ScrollableContent.test(
  'Opens a tray whose content overflows',
  // Keep snapshot: the only story where content actually scrolls.
  { parameters: { chromatic: { disableSnapshot: false } } },
  async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Open Tray' }));

    const dialog = await waitFor(() => canvas.getByRole('dialog'));

    expect(dialog).toBeVisible();
    expect(canvas.getByText('City 1')).toBeInTheDocument();
  }
);

ScrollableContent.test(
  'drags only from the chrome, so a gesture in the content scrolls it',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas, userEvent, step }) => {
    const { dialog, modal, content } = await openTray({ canvas, userEvent });
    const handle = dialog.querySelector(
      '[class*="grid-area:drag"]'
    ) as HTMLElement;

    await step('the content can pan and select on touch', async () => {
      // pan-x/user-select come from motion's drag listener; fail if
      // `dragListener={false}` is dropped.
      expect(getComputedStyle(modal).touchAction).not.toBe('pan-x');
      expect(getComputedStyle(content).userSelect).not.toBe('none');
      // Chrome owns the vertical gesture.
      expect(getComputedStyle(handle).touchAction).toBe('none');
    });

    await step('the content is a scroll container', async () => {
      expect(content.scrollHeight).toBeGreaterThan(content.clientHeight);

      content.scrollTop = 120;
      expect(content.scrollTop).toBeGreaterThan(0);
      content.scrollTop = 0;
    });

    await step('a downward drag inside the content is ignored', async () => {
      const { top } = content.getBoundingClientRect();

      await dragVertically(userEvent.pointer, content, {
        from: top + 20,
        to: top + 20 + window.innerHeight,
      });

      // Without the `startsInTrayContent` guard, this would dismiss the tray.
      expect(translateY(modal)).toBe(0);
      expect(canvas.getByRole('dialog')).toBeInTheDocument();
    });

    await step('the same drag from the chrome dismisses the tray', async () => {
      const { top } = handle.getBoundingClientRect();

      await dragVertically(userEvent.pointer, handle, {
        from: top,
        to: top + window.innerHeight,
      });

      expect(translateY(modal)).toBeGreaterThan(0);
      await waitFor(() =>
        expect(canvas.queryByRole('dialog')).not.toBeInTheDocument()
      );
    });
  }
);

ScrollableContent.test(
  'keeps the actions inside the tray when the viewport shrinks',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas, userEvent, step }) => {
    // Imported here, not at module scope: `vitest/browser` throws on import
    // outside Browser Mode, and Storybook itself loads this file too.
    const { page } = await import('vitest/browser');

    await page.viewport(400, 844);

    try {
      await step('opens with the actions on screen', async () => {
        await openTray({ canvas, userEvent });

        expect(closeButtonBottom(canvas)).toBeLessThanOrEqual(
          window.innerHeight
        );
      });

      await step('keeps them on screen after a shrink', async () => {
        await page.viewport(400, 500);

        await waitFor(() =>
          expect(closeButtonBottom(canvas)).toBeLessThanOrEqual(
            window.innerHeight
          )
        );
      });
    } finally {
      await page.viewport(1280, 720);
    }
  }
);

export const ShrinkingContent = meta.story({
  tags: ['component-test'],
  parameters: { chromatic: { disableSnapshot: true } },
  render: function Render(args) {
    const [count, setCount] = useState(40);

    return (
      <Tray.Trigger>
        <Button>Open Tray</Button>
        <Tray {...args}>
          <Tray.Title>Pick a city</Tray.Title>
          <Tray.Content>
            <Stack space={2}>
              <Button onPress={() => setCount(2)}>Filter</Button>
              {Array.from({ length: count }, (_, i) => (
                <Text key={i}>City {i + 1}</Text>
              ))}
            </Stack>
          </Tray.Content>
          <Tray.Actions>
            <Button slot="close">Close</Button>
          </Tray.Actions>
        </Tray>
      </Tray.Trigger>
    );
  },
});

ShrinkingContent.test(
  'keeps the height it opened with when the content shrinks',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas, userEvent, step }) => {
    const { page } = await import('vitest/browser');

    await page.viewport(400, 844);

    try {
      const { dialog } = await openTray({ canvas, userEvent });
      const opened = dialog.getBoundingClientRect().height;

      await step('filtering the list down keeps the height', async () => {
        await userEvent.click(canvas.getByRole('button', { name: 'Filter' }));

        await waitFor(() =>
          expect(canvas.queryByText('City 3')).not.toBeInTheDocument()
        );
        expect(dialog.getBoundingClientRect().height).toBeCloseTo(opened, 0);
      });

      await step('and a viewport change afterwards restores it', async () => {
        await page.viewport(400, 500);
        await waitFor(() =>
          expect(dialog.getBoundingClientRect().height).toBeLessThan(opened)
        );

        await page.viewport(400, 844);
        await waitFor(() =>
          expect(dialog.getBoundingClientRect().height).toBeCloseTo(opened, 0)
        );
      });
    } finally {
      await page.viewport(1280, 720);
    }
  }
);

/**
 * A bare `<Title slot="title">` (no `<Tray.Header>`, no description) labels the
 * tray dialog automatically via `aria-labelledby`.
 */
export const TitleOnlyWithoutHeader = meta.story({
  tags: ['component-test'],
  parameters: { chromatic: { disableSnapshot: true } },
  render: args => (
    <Tray.Trigger>
      <Button>Open Tray</Button>
      <Tray {...args}>
        <Title>Quick settings</Title>
        <Tray.Content>
          <Inset p={4}>
            <Text>Adjust your preferences below.</Text>
          </Inset>
        </Tray.Content>
      </Tray>
    </Tray.Trigger>
  ),
});

TitleOnlyWithoutHeader.test(
  'Labels the tray with a bare Title',
  async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Open Tray' }));

    const tray = await waitFor(() =>
      canvas.getByRole('dialog', { name: 'Quick settings' })
    );
    const title = canvas.getByRole('heading', { name: 'Quick settings' });

    expect(title.tagName).toBe('H2');
    expect(tray).toHaveAttribute('aria-labelledby', title.id);
  }
);
