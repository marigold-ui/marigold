import { useState } from 'react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import preview from '.storybook/preview';
import { Facebook } from '@marigold/icons';
import { IconButton } from '../IconButton/IconButton';
import { ActionMenu } from '../Menu/ActionMenu';
import { Menu } from '../Menu/Menu';
import { Stack } from '../Stack/Stack';
import { expectFocusRingContrast } from '../contrast.utils';
import { ChevronRight } from '../icons/ChevronRight';
import { Button } from './Button';

const meta = preview.meta({
  title: 'Components/Button',
  component: Button,
  parameters: {
    surface: false,
  },
  argTypes: {
    disabled: {
      control: {
        type: 'boolean',
      },
      description: 'Disable the button',
      table: {
        type: { summary: 'boolean' },
        defaultValue: { summary: 'false' },
      },
    },
    loading: {
      control: {
        type: 'boolean',
      },
      description: 'Whether the button is in a loading state.',
      table: {
        type: { summary: 'boolean' },
        defaultValue: { summary: 'false' },
      },
    },
    fullWidth: {
      control: {
        type: 'boolean',
      },
      description: 'Take availble width',
      table: {
        type: { summary: 'boolean' },
        defaultValue: { summary: 'false' },
      },
    },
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
      options: [
        'primary',
        'secondary',
        'destructive',
        'destructive-ghost',
        'ghost',
        'link',
      ],
      description: 'Variant of the button',
    },
    children: {
      control: 'text',
      description: 'Label of the button',
      table: {
        type: { summary: 'string' },
        defaultValue: { summary: undefined },
      },
    },
  },
  args: {
    variant: undefined,
    children: 'Submit',
    size: 'default',
    loading: false,
  },
});

export const Basic = meta.story({
  tags: ['component-test'],
  render: args => <Button {...args}>Button</Button>,
});

Basic.test(
  'Calls onPress when clicked',
  {
    parameters: {
      chromatic: { disableSnapshot: true },
    },
    args: {
      onPress: fn(),
    },
  },
  async ({ canvas, args }) => {
    await userEvent.click(canvas.getByRole('button'));

    await expect(args.onPress).toHaveBeenCalled();
  }
);

for (const variant of ['primary', 'secondary', 'destructive'] as const) {
  Basic.test(
    `Keeps the ${variant} outline unscaled while pressed, so its edge stays sharp`,
    {
      parameters: { chromatic: { disableSnapshot: true } },
      args: { variant },
    },
    async ({ canvas, userEvent }) => {
      const button = canvas.getByRole('button');

      await userEvent.pointer({ keys: '[MouseLeft>]', target: button });

      await waitFor(() => expect(button).toHaveAttribute('data-pressed'));

      const cap = getComputedStyle(button, '::before');

      await waitFor(() => expect(getComputedStyle(button).scale).toBe('0.97'));
      // The ring moves inside without the cap's box moving.
      await waitFor(() =>
        expect(cap.boxShadow).toMatch(/0px 0px 0px 1px inset/)
      );

      expect(cap.top).toBe('-1px');

      expect(0.97 * Number(cap.scale)).toBeCloseTo(1, 3);

      await userEvent.pointer({ keys: '[/MouseLeft]', target: button });
    }
  );
}

Basic.test(
  'Drops the top glint when disabled, like every disabled surface',
  {
    parameters: { chromatic: { disableSnapshot: true } },
    args: { variant: 'primary', disabled: true },
  },
  async ({ canvas }) => {
    const button = canvas.getByRole('button');

    expect(getComputedStyle(button, '::before').boxShadow).toContain(
      'rgba(0, 0, 0, 0) 0px 1px 1.5px -1px inset'
    );
  }
);

Basic.test(
  'Ghost shrinks as a whole while pressed, it has no outline to keep',
  {
    parameters: { chromatic: { disableSnapshot: true } },
    args: { variant: 'ghost' },
  },
  async ({ canvas, userEvent }) => {
    const button = canvas.getByRole('button');

    await userEvent.pointer({ keys: '[MouseLeft>]', target: button });

    await waitFor(() => expect(button).toHaveAttribute('data-pressed'));
    await waitFor(() => expect(getComputedStyle(button).scale).toBe('0.97'));

    expect(getComputedStyle(button, '::before').content).toBe('none');

    await userEvent.pointer({ keys: '[/MouseLeft]', target: button });
  }
);

Basic.test(
  'Eases the press instead of jumping',
  {
    parameters: { chromatic: { disableSnapshot: true } },
    args: { variant: 'primary' },
  },
  async ({ canvas, userEvent }) => {
    const button = canvas.getByRole('button');

    await userEvent.pointer({ keys: '[MouseLeft>]', target: button });

    await waitFor(() => expect(button).toHaveAttribute('data-pressed'));

    const { transitionProperty, transitionDuration } = getComputedStyle(button);

    expect(transitionProperty).toContain('scale');
    expect(transitionDuration).toBe('0.09s');

    await userEvent.pointer({ keys: '[/MouseLeft]', target: button });
  }
);

export const ButtonVariants = meta.story({
  tags: ['component-test'],
  parameters: {
    surface: 'both',
    controls: { exclude: ['variant', 'children', 'loading'] },
  },
  args: {
    onPress: fn(),
  },
  render: args => (
    <Stack space={4} alignX="left">
      <Button {...args} variant="primary">
        Primary
      </Button>
      <Button {...args}>Secondary</Button>
      <Button {...args} variant="ghost">
        Ghost
      </Button>
      <Button {...args} variant="destructive">
        Destructive
      </Button>
      <Button {...args} variant="destructive-ghost">
        Destructive Ghost
      </Button>
      <Button {...args} variant="link">
        Link
      </Button>
      <Button {...args}>
        <Facebook size={30} data-testid="facebook" />
        Submit
      </Button>
    </Stack>
  ),
});

export const GhostOnBackground = meta.story({
  render: args => (
    <Stack space={4}>
      <div className="bg-primary text-primary-foreground flex items-center justify-center rounded p-8">
        <Button {...args} variant="ghost">
          Ghost on Dark
        </Button>
      </div>
      <div className="bg-background text-foreground flex items-center justify-center rounded border p-8">
        <Button {...args} variant="ghost">
          Ghost on Light
        </Button>
      </div>
    </Stack>
  ),
});

/**
 * A ghost Button in every state, on each ground it actually lands on.
 *
 * `GhostOnBackground` above covers the resting state. The inactive ones take
 * their look from `ui-state-disabled-ghost`, which derives the label from the
 * ink and adds no fill, so they recede on `bg-surface`, `bg-background` and
 * `bg-primary` alike.
 */
export const GhostStatesOnBackground = meta.story({
  parameters: {
    controls: { exclude: ['variant', 'loading', 'disabled', 'children'] },
  },
  render: args => {
    const states = (
      <>
        <Button {...args} variant="ghost">
          Rest
        </Button>
        <Button {...args} variant="ghost" disabled>
          Disabled
        </Button>
        <Button {...args} variant="ghost" loading>
          Loading
        </Button>
      </>
    );

    return (
      <Stack space={4}>
        <div className="bg-surface flex items-center gap-3 rounded border p-6">
          {states}
        </div>
        <div className="bg-background text-foreground flex items-center gap-3 rounded border p-6">
          {states}
        </div>
        <div className="bg-primary text-primary-foreground flex items-center gap-3 rounded p-6">
          {states}
        </div>
      </Stack>
    );
  },
});

/**
 * Inactive ghost and link controls next to an enabled ghost and an inactive
 * secondary Button, on a light and a dark ground. A ghost or link control has no
 * surface while enabled, so it keeps none while disabled or pending: only the
 * label and icon dim. The secondary Button keeps its tint.
 */
export const DisabledGhost = meta.story({
  tags: ['component-test'],
  parameters: {
    controls: { exclude: ['variant', 'loading', 'disabled', 'children'] },
  },
  render: () => {
    const controls = (
      <>
        <Button variant="ghost">Enabled ghost</Button>
        <Button variant="ghost" disabled>
          Ghost
        </Button>
        <Button variant="destructive-ghost" disabled>
          Destructive ghost
        </Button>
        <Button variant="ghost" loading>
          Pending ghost
        </Button>
        <ActionMenu variant="ghost" aria-label="Row actions" disabled>
          <ActionMenu.Item id="edit">Edit</ActionMenu.Item>
        </ActionMenu>
        <Menu variant="ghost" label="Menu" disabled>
          <Menu.Item id="edit">Edit</Menu.Item>
        </Menu>
        <IconButton variant="navigation" aria-label="Next month" disabled>
          <ChevronRight size="20" />
        </IconButton>
        <IconButton variant="navigation" aria-label="Pending month" loading>
          <ChevronRight size="20" />
        </IconButton>
        <Button variant="link" disabled>
          Link
        </Button>
        <Button variant="link" loading>
          Pending link
        </Button>
        <Button variant="secondary" disabled>
          Secondary
        </Button>
        <Button variant="secondary" loading>
          Pending secondary
        </Button>
      </>
    );

    return (
      <Stack space={4}>
        <div
          role="group"
          aria-label="Light ground"
          className="bg-background text-foreground flex items-center gap-3 rounded border p-6"
        >
          {controls}
        </div>
        <div
          role="group"
          aria-label="Dark ground"
          className="bg-primary text-primary-foreground flex items-center gap-3 rounded p-6"
        >
          {controls}
        </div>
      </Stack>
    );
  },
});

DisabledGhost.test(
  'Inactive ghost controls have no surface, secondary keeps its tint',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas }) => {
    // The alpha of a computed colour, from `rgba(r, g, b, a)` or a
    // `… / a)` form such as `oklab(l a b / a)`. Opaque when it has neither.
    const alpha = (color: string) => {
      const match =
        color.match(/\/\s*([\d.]+)(%?)\s*\)$/) ??
        color.match(/^rgba\((?:[^,]+,){3}\s*([\d.]+)()\)$/);
      if (!match) return 1;
      return match[2] === '%' ? Number(match[1]) / 100 : Number(match[1]);
    };

    for (const groundName of ['Light ground', 'Dark ground']) {
      const scope = within(canvas.getByRole('group', { name: groundName }));
      // The reference: an enabled ghost label is opaque.
      await expect(
        alpha(
          getComputedStyle(scope.getByRole('button', { name: 'Enabled ghost' }))
            .color
        ),
        groundName
      ).toBe(1);
      // [accessible name, expected cursor]. A pending Button forces the
      // progress cursor (Button.tsx); IconButton draws no spinner and doesn't.
      const ghosts: [string | RegExp, string][] = [
        ['Ghost', 'not-allowed'],
        ['Destructive ghost', 'not-allowed'],
        [/Pending ghost/, 'progress'],
        ['Row actions', 'not-allowed'],
        ['Menu', 'not-allowed'],
        ['Next month', 'not-allowed'],
        ['Pending month', 'not-allowed'],
        ['Link', 'not-allowed'],
        [/Pending link/, 'progress'],
      ];

      for (const [name, cursor] of ghosts) {
        const style = getComputedStyle(scope.getByRole('button', { name }));
        const label = `${groundName}: ${String(name)}`;
        await expect(style.backgroundColor, label).toBe('rgba(0, 0, 0, 0)');
        await expect(style.backgroundImage, label).toBe('none');
        await expect(style.cursor, label).toBe(cursor);
        // The label still dims, so the state reads as inactive.
        await expect(alpha(style.color), label).toBeLessThan(1);
      }

      for (const name of ['Secondary', /Pending secondary/]) {
        const button = scope.getByRole('button', { name });
        await expect(
          getComputedStyle(button).backgroundColor,
          String(name)
        ).not.toBe('rgba(0, 0, 0, 0)');
      }
    }
  }
);

export const FullWidth = meta.story({
  args: {
    fullWidth: true,
  },
});

export const Loading = meta.story({
  // Required for the `Loading.test(...)` blocks below to be picked up by the
  // test runner — without it they are silently never executed.
  tags: ['component-test'],
  parameters: {
    controls: { exclude: ['loading'] },
    // The idle state is a plain primary button — already covered by `Basic` and
    // `ButtonVariants`. The pending state is the one worth a baseline, so the
    // snapshot lives on the test below that actually reaches it.
    chromatic: { disableSnapshot: true },
  },
  render: function Render({ children, ...args }) {
    const [loading, setLoading] = useState<boolean | undefined>(false);
    const handleSubmit = async () => {
      //avoid multiple submits while loading
      if (loading) {
        return;
      }

      setLoading(true);
      try {
        await new Promise<void>(resolve => setTimeout(resolve, 8000));
      } finally {
        setLoading(false);
      }
    };

    return (
      <Button {...args} onPress={() => handleSubmit()} loading={loading}>
        {children}
      </Button>
    );
  },
});

Loading.test(
  'Shows a spinner while loading',
  {
    parameters: {
      // The one place the pending state gets a visual baseline: spinner
      // overlaid, label held at `opacity-0` so the width doesn't change.
      chromatic: { disableSnapshot: false },
    },
  },
  async ({ canvas }) => {
    const button = canvas.getByRole('button');

    await userEvent.click(button);

    await expect(await canvas.findByRole('progressbar')).toBeInTheDocument();
    await expect(button).toHaveAttribute('data-pending', 'true');
  }
);

Loading.test(
  'Keeps its accessible name while loading',
  {
    parameters: {
      chromatic: { disableSnapshot: true },
    },
  },
  async ({ canvas }) => {
    // The label is hidden with `opacity-0` rather than `invisible` precisely so
    // it survives here: `visibility: hidden` would drop it from the
    // accessibility tree and leave a pending button anonymous (WCAG 4.1.2).
    // Querying *by name* is the assertion — don't relax it to a state query.
    const button = canvas.getByRole('button', { name: 'Submit' });

    await userEvent.click(button);

    await expect(await canvas.findByRole('progressbar')).toBeInTheDocument();
    await expect(
      canvas.getByRole('button', { name: 'Submit' })
    ).toHaveAttribute('data-pending', 'true');
  }
);

ButtonVariants.test(
  'Keyboard focus draws a 1px ring that clears 3:1 on ghost buttons',
  { parameters: { chromatic: { disableSnapshot: false } } },
  async ({ canvas, userEvent, step }) => {
    for (const name of ['Ghost', 'Destructive Ghost']) {
      await step(name, async () => {
        const [button] = await canvas.findAllByRole('button', { name });
        button!.focus();
        await userEvent.tab();
        await userEvent.tab({ shift: true });

        await expect(button).toHaveFocus();
        await waitFor(() => expectFocusRingContrast(button!));
      });
    }
  }
);

ButtonVariants.test(
  'Keyboard focus leaves room between the link label and its ring',
  { parameters: { chromatic: { disableSnapshot: false } } },
  async ({ canvas, userEvent, step }) => {
    const links = await canvas.findAllByRole('button', { name: 'Link' });
    for (const [index, link] of links.entries()) {
      await step(index === 0 ? 'On surface' : 'On page', async () => {
        link.focus();
        await userEvent.tab();
        await userEvent.tab({ shift: true });

        const range = document.createRange();
        range.selectNodeContents(link);
        const gap =
          range.getBoundingClientRect().left -
          link.getBoundingClientRect().left;
        await expect(link).toHaveFocus();
        expect(gap).toBeGreaterThanOrEqual(4);
        await waitFor(() => expectFocusRingContrast(link));
      });
    }
  }
);
