import { expect, waitFor } from 'storybook/test';
import preview from '.storybook/preview';
import { Badge } from '../Badge/Badge';
import { ContextualHelp } from '../ContextualHelp/ContextualHelp';
import {
  WCAG_NON_TEXT,
  expectFocusRingContrast,
  inkContrast,
} from '../contrast.utils';
import {
  borderOf,
  controlIcon,
  fillOf,
  firstLineOffset,
  isSingleLine,
  labelBlockOf,
} from '../control.utils';
import { Checkbox } from './Checkbox';

const meta = preview.meta({
  title: 'Components/Checkbox',
  component: Checkbox,
  parameters: {
    // Known violations: DST-2092
    a11y: { config: { rules: [{ id: 'color-contrast', enabled: false }] } },
  },
  argTypes: {
    label: {
      control: {
        type: 'text',
      },
      description: 'Label text',
      table: {
        type: { summary: 'string' },
        defaultValue: { summary: 'This is a Checkbox' },
      },
    },
    disabled: {
      control: {
        type: 'boolean',
      },
      description: 'Disabled',
      table: {
        type: { summary: 'boolean' },
        defaultValue: { summary: 'false' },
      },
    },
    indeterminate: {
      control: {
        type: 'boolean',
      },
      description: 'Option to define an indeterminate state',
      table: {
        type: { summary: 'boolean' },
        defaultValue: { summary: 'false' },
      },
    },
    readOnly: {
      control: {
        type: 'boolean',
      },
      description: 'Read only',
      table: {
        type: { summary: 'boolean' },
        defaultValue: { summary: 'false' },
      },
    },
    size: {
      control: {
        type: 'radio',
      },
      options: ['default', 'small'],
      table: {
        type: { summary: 'string' },
        defaultValue: { summary: 'default' },
      },
      description: 'Padding y (top and bottom)',
    },
    description: {
      control: {
        type: 'text',
      },
      description: 'Description text',
    },
    errorMessage: {
      control: {
        type: 'text',
      },
      description: 'Error message shown when `error` is set',
    },
  },
  args: {
    readOnly: false,
    indeterminate: false,
    disabled: false,
    label: 'This is a Checkbox',
    size: 'default',
    defaultChecked: false,
    error: false,
    required: false,
    description: 'This is a description',
  },
});

export const Basic = meta.story({
  tags: ['component-test'],
});

Basic.test('Checks checkbox', async ({ canvas, userEvent }) => {
  const checkbox = await canvas.findByRole('checkbox');

  await userEvent.click(checkbox);

  expect(checkbox).toBeChecked();
});

Basic.test(
  'Read only can not uncheck the checkbox',
  {
    parameters: { chromatic: { disableSnapshot: true } },
  },
  async ({ canvas, userEvent }) => {
    const checkbox = await canvas.findByRole('checkbox');

    await userEvent.click(checkbox);

    expect(checkbox).toBeChecked();
  }
);

Basic.test(
  'Description is set and accessible',
  {
    parameters: { chromatic: { disableSnapshot: true } },
  },
  async ({ canvas }) => {
    const checkbox = await canvas.findByRole('checkbox');
    const description = await canvas.queryByText('This is a description');

    const helpTextId = description?.getAttribute('id');
    const checkboxDescribedBy = checkbox.getAttribute('aria-describedby');

    expect(description).toBeInTheDocument();
    expect(checkboxDescribedBy).toBe(helpTextId);
  }
);

// The one positive assertion: every "leaves the border alone" case below also
// passes against a rule that never matches, which is how the
// `group-[indeterminate]` bug this PR fixes stayed green for its whole life.
Basic.test(
  'Hover darkens the border',
  { parameters: { chromatic: { disableSnapshot: false } } },
  async ({ canvas, userEvent }) => {
    const checkbox = await canvas.findByRole('checkbox');
    const icon = controlIcon(checkbox);
    const idle = borderOf(icon);

    await userEvent.hover(checkbox);

    expect(borderOf(icon)).not.toBe(idle);
  }
);

// Hover recolors the border, so focus must not rely on it.
Basic.test(
  'Hover does not weaken the focus indicator',
  { parameters: { chromatic: { disableSnapshot: false } } },
  async ({ canvas, userEvent }) => {
    const checkbox = await canvas.findByRole('checkbox');
    const icon = controlIcon(checkbox);

    await userEvent.tab();
    await expect(checkbox).toHaveFocus();

    await userEvent.hover(checkbox);

    await waitFor(() => expectFocusRingContrast(icon));
  }
);

Basic.test(
  'Keyboard focus draws a ring around a checked box',
  {
    args: { defaultChecked: true },
    parameters: { chromatic: { disableSnapshot: false } },
  },
  async ({ canvas, userEvent }) => {
    const checkbox = await canvas.findByRole('checkbox');
    const icon = controlIcon(checkbox);

    await userEvent.tab();

    await expect(checkbox).toHaveFocus();
    await waitFor(() => expectFocusRingContrast(icon));
  }
);

// One test per state, because each needs its own `args`. Note `.test()` calls are
// collected statically — registering them from a loop yields no tests at all.
Basic.test(
  'Hover leaves the border alone when checked',
  {
    parameters: { chromatic: { disableSnapshot: true } },
    args: { defaultChecked: true },
  },
  async ({ canvas, userEvent }) => {
    const checkbox = await canvas.findByRole('checkbox');
    const icon = controlIcon(checkbox);
    const before = borderOf(icon);

    await userEvent.hover(checkbox);

    expect(borderOf(icon)).toBe(before);
  }
);

Basic.test(
  'Hover leaves the border alone when indeterminate',
  {
    parameters: { chromatic: { disableSnapshot: true } },
    args: { indeterminate: true },
  },
  async ({ canvas, userEvent }) => {
    const checkbox = await canvas.findByRole('checkbox');
    const icon = controlIcon(checkbox);
    const before = borderOf(icon);

    await userEvent.hover(checkbox);

    expect(borderOf(icon)).toBe(before);
  }
);

Basic.test(
  'Hover leaves the border alone when disabled',
  {
    parameters: { chromatic: { disableSnapshot: true } },
    args: { disabled: true },
  },
  async ({ canvas, userEvent }) => {
    const checkbox = await canvas.findByRole('checkbox');
    const icon = controlIcon(checkbox);
    const before = borderOf(icon);

    await userEvent.hover(checkbox);

    expect(borderOf(icon)).toBe(before);
  }
);

Basic.test(
  'Hover leaves the border alone when read only',
  {
    parameters: { chromatic: { disableSnapshot: true } },
    args: { readOnly: true },
  },
  async ({ canvas, userEvent }) => {
    const checkbox = await canvas.findByRole('checkbox');
    const icon = controlIcon(checkbox);
    const before = borderOf(icon);

    await userEvent.hover(checkbox);

    expect(borderOf(icon)).toBe(before);
  }
);

Basic.test(
  'Indeterminate fills the box like a checked one',
  {
    parameters: { chromatic: { disableSnapshot: false } },
    args: { indeterminate: true },
  },
  async ({ canvas }) => {
    const checkbox = await canvas.findByRole('checkbox');
    const style = getComputedStyle(controlIcon(checkbox));

    expect(style.backgroundColor).toBe(style.borderColor);
  }
);

export const ReadOnly = meta.story({
  tags: ['component-test'],
  parameters: {
    docs: {
      description: {
        story:
          'A read-only checkbox keeps its value legible and drops the ' +
          'affordances: an outlined box instead of a filled one, no hover, ' +
          '`cursor-default`. It stays focusable and announces ' +
          '`aria-readonly`, which is what separates it from `disabled`.',
      },
    },
  },
  args: { label: undefined, description: undefined },
  render: args => (
    <div className="grid grid-cols-2 gap-x-6 gap-y-2">
      <Checkbox {...args} label="Editable, unchecked" />
      <Checkbox {...args} label="Read-only, unchecked" readOnly />
      <Checkbox {...args} label="Editable, checked" defaultChecked />
      <Checkbox {...args} label="Read-only, checked" defaultChecked readOnly />
      <Checkbox {...args} label="Editable, indeterminate" indeterminate />
      <Checkbox
        {...args}
        label="Read-only, indeterminate"
        indeterminate
        readOnly
      />
    </div>
  ),
});

ReadOnly.test(
  'A read-only box is distinguishable from an editable one at rest',
  { parameters: { chromatic: { disableSnapshot: false } } },
  async ({ canvas, step }) => {
    for (const state of ['checked', 'indeterminate'] as const) {
      await step(state, async () => {
        const editable = canvas.getByRole('checkbox', {
          name: `Editable, ${state}`,
        });
        const readOnly = canvas.getByRole('checkbox', {
          name: `Read-only, ${state}`,
        });

        expect(fillOf(controlIcon(readOnly))).not.toBe(
          fillOf(controlIcon(editable))
        );
      });
    }
  }
);

ReadOnly.test(
  'The read-only value clears 3:1 against its own fill',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas, step }) => {
    for (const state of ['checked', 'indeterminate'] as const) {
      await step(state, async () => {
        const box = canvas.getByRole('checkbox', {
          name: `Read-only, ${state}`,
        });
        const ratio = inkContrast(controlIcon(box));

        expect(
          ratio,
          `read-only ${state} mark is ${ratio.toFixed(2)}:1, needs ${WCAG_NON_TEXT}:1`
        ).toBeGreaterThanOrEqual(WCAG_NON_TEXT);
      });
    }
  }
);

ReadOnly.test(
  'A read-only box stays focusable and announces aria-readonly',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas, userEvent, step }) => {
    const checkbox = await canvas.findByRole('checkbox', {
      name: 'Read-only, checked',
    });

    await step('announces aria-readonly', async () => {
      expect(checkbox).toHaveAttribute('aria-readonly', 'true');
    });

    await step('stays focusable', async () => {
      canvas.getByRole('checkbox', { name: 'Editable, checked' }).focus();
      await userEvent.tab();

      await expect(checkbox).toHaveFocus();
    });

    await step('ignores a click', async () => {
      await userEvent.click(checkbox);

      expect(checkbox).toBeChecked();
    });
  }
);

ReadOnly.test(
  'Disabled still wins over read-only',
  {
    parameters: { chromatic: { disableSnapshot: true } },
    args: { disabled: true },
  },
  async ({ canvas, step }) => {
    for (const state of ['unchecked', 'checked', 'indeterminate'] as const) {
      await step(state, async () => {
        const editable = controlIcon(
          canvas.getByRole('checkbox', { name: `Editable, ${state}` })
        );
        const readOnly = controlIcon(
          canvas.getByRole('checkbox', { name: `Read-only, ${state}` })
        );

        expect(fillOf(readOnly)).toBe(fillOf(editable));
        expect(borderOf(readOnly)).toBe(borderOf(editable));
      });
    }
  }
);

export const WithBadge = meta.story({
  tags: ['component-test'],
  args: {
    label: 'Enable early bird pricing',
    addon: <Badge variant="master">Master</Badge>,
    description: undefined,
  },
});

WithBadge.test(
  'The badge leaves the box on the label line',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas, step }) => {
    const checkbox = await canvas.findByRole('checkbox');
    const box = controlIcon(checkbox);
    const labelBlock = labelBlockOf(
      canvas.getByText('Enable early bird pricing')
    );

    await step('the badge fits the line', async () => {
      expect(isSingleLine(labelBlock)).toBe(true);
    });

    await step('the box is centred on it', async () => {
      expect(firstLineOffset(box, labelBlock)).toBeLessThanOrEqual(0.5);
    });

    await step('and so is the badge', async () => {
      expect(
        firstLineOffset(canvas.getByText('Master'), labelBlock)
      ).toBeLessThanOrEqual(0.5);
    });
  }
);

export const LongMultilineLabel = meta.story({
  tags: ['component-test'],
  args: {
    label:
      'Send a reminder email to everyone on the guest list 24 hours before the event starts, including attendees who registered through a partner site',
    description: undefined,
  },
  render: args => (
    <div className="w-64">
      <Checkbox {...args} />
    </div>
  ),
});

LongMultilineLabel.test(
  'The box stays on the first line of a wrapping label',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas }) => {
    const checkbox = await canvas.findByRole('checkbox');
    const box = controlIcon(checkbox);
    const labelBlock = canvas.getByText(/Send a reminder email/);

    expect(isSingleLine(labelBlock)).toBe(false);

    expect(firstLineOffset(box, labelBlock)).toBeLessThanOrEqual(0.5);
  }
);

export const WrappingLabelWithBadge = meta.story({
  tags: ['component-test'],
  args: {
    label:
      'Send a reminder email to everyone on the guest list 24 hours before the event starts, including attendees who registered through a partner site',
    addon: <Badge variant="master">Master</Badge>,
    description: undefined,
  },
  render: args => (
    <div className="w-64">
      <Checkbox {...args} />
    </div>
  ),
});

WrappingLabelWithBadge.test(
  'The badge stays on the first line of a wrapping label',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas, step }) => {
    const checkbox = await canvas.findByRole('checkbox');
    const box = controlIcon(checkbox);
    const labelBlock = labelBlockOf(canvas.getByText(/Send a reminder email/));

    await step('the label still wraps', async () => {
      expect(isSingleLine(labelBlock)).toBe(false);
    });

    await step('the box stays on line one', async () => {
      expect(firstLineOffset(box, labelBlock)).toBeLessThanOrEqual(0.5);
    });

    await step('and so does the badge', async () => {
      expect(
        firstLineOffset(canvas.getByText('Master'), labelBlock)
      ).toBeLessThanOrEqual(0.5);
    });
  }
);

export const WithContextualHelp = meta.story({
  args: {
    label: 'Enable early bird pricing',
    addon: (
      <ContextualHelp>
        <ContextualHelp.Content>
          Early bird prices end a week before the event.
        </ContextualHelp.Content>
      </ContextualHelp>
    ),
    description: undefined,
  },
});

// Pins `LabelAddon`'s overflow guarantee: a consumer who ignores the
// slot's auto-sizing and passes a full-size badge still stays centred.
export const OversizedBadge = meta.story({
  tags: ['component-test'],
  args: {
    label: 'Enable early bird pricing',
    addon: (
      <Badge variant="master" size="default">
        Master
      </Badge>
    ),
    description: undefined,
  },
});

OversizedBadge.test(
  'A badge that outgrows the slot still overflows symmetrically',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas, step }) => {
    const checkbox = await canvas.findByRole('checkbox');
    const box = controlIcon(checkbox);
    const labelBlock = labelBlockOf(
      canvas.getByText('Enable early bird pricing')
    );

    await step('the line itself is unaffected', async () => {
      expect(isSingleLine(labelBlock)).toBe(true);
    });

    await step(
      'the box stays centred despite the oversized badge',
      async () => {
        expect(firstLineOffset(box, labelBlock)).toBeLessThanOrEqual(0.5);
      }
    );

    await step('and so does the badge, even past the slot bounds', async () => {
      expect(
        firstLineOffset(canvas.getByText('Master'), labelBlock)
      ).toBeLessThanOrEqual(0.5);
    });
  }
);

export const WithError = meta.story({
  tags: ['component-test'],
  args: {
    error: true,
    errorMessage: 'This selection is required',
    description: 'This is a description',
  },
});

WithError.test(
  'Error message replaces the description',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas }) => {
    const checkbox = await canvas.findByRole('checkbox');

    // The error message replaces the description when `error` is set.
    expect(canvas.queryByText('This is a description')).not.toBeInTheDocument();
    await expect(checkbox).toHaveAccessibleDescription(
      'This selection is required'
    );
  }
);

Basic.test(
  'Hidden input travels with the control inside a scroll container',
  {
    parameters: { surface: false, chromatic: { disableSnapshot: true } },
    render: () => (
      <div className="border-border h-32 w-64 overflow-auto rounded border p-3">
        <div className="flex flex-col gap-2">
          <Checkbox label="View events" />
          <Checkbox label="Create events" />
          <Checkbox label="Edit events" />
          <Checkbox label="Delete events" />
          <Checkbox label="Manage users" />
          <Checkbox label="Manage roles" />
          <Checkbox label="Export reports" />
          <Checkbox label="Manage billing" />
        </div>
      </div>
    ),
  },
  async ({ canvas }) => {
    // The last row, the one you have to scroll down to reach.
    const input = await canvas.findByRole('checkbox', {
      name: 'Manage billing',
    });
    const label = input.closest('label')!;
    const scroller = label.closest('.overflow-auto')!;

    const before = {
      input: input.getBoundingClientRect().top,
      label: label.getBoundingClientRect().top,
    };

    scroller.scrollTop = scroller.scrollHeight;

    // Read back the real offset instead of assuming how far the list overflows.
    const scrolled = scroller.scrollTop;

    const after = {
      input: input.getBoundingClientRect().top,
      label: label.getBoundingClientRect().top,
    };

    // Guard: without a real scroll, the comparison is two zeroes agreeing.
    expect(scrolled).toBeGreaterThan(0);
    expect(after.label - before.label).toBe(-scrolled);
    expect(after.input - before.input).toBe(after.label - before.label);
  }
);
