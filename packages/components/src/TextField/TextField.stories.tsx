import { useState } from 'react';
import { expect } from 'storybook/test';
import preview from '.storybook/preview';
import { Button } from '../Button/Button';
import { Form } from '../Form/Form';
import { Inline } from '../Inline/Inline';
import { Stack } from '../Stack/Stack';
import { TextField } from './TextField';

const meta = preview.meta({
  title: 'Components/TextField',
  component: TextField,
  argTypes: {
    label: {
      control: {
        type: 'text',
      },
      description: 'The label',
      table: {
        type: { summary: 'string' },
        defaultValue: { summary: 'Label' },
      },
    },
    description: {
      control: {
        type: 'text',
      },
      description: 'Help Text',
      table: {
        type: { summary: 'string' },
        defaultValue: { summary: 'This is a help text description' },
      },
    },
    error: {
      control: {
        type: 'boolean',
      },
      description: 'Is the input invalid?',
      table: {
        type: { summary: 'boolean' },
        defaultValue: { summary: 'false' },
      },
    },
    errorMessage: {
      control: {
        type: 'text',
      },
      description: 'Error Message',
      table: {
        type: { summary: 'string' },
        defaultValue: { summary: 'Something went wrong' },
      },
    },
    required: {
      control: {
        type: 'boolean',
      },
      table: {
        type: { summary: 'boolean' },
        defaultValue: { summary: 'false' },
      },
    },
    disabled: {
      control: {
        type: 'boolean',
      },
      table: {
        type: { summary: 'boolean' },
        defaultValue: { summary: 'false' },
      },
    },
    readOnly: {
      control: {
        type: 'boolean',
      },
      table: {
        type: { summary: 'boolean' },
        defaultValue: { summary: 'false' },
      },
    },
    type: {
      control: {
        type: 'select',
      },
      options: [
        'date',
        'datetime-local',
        'email',
        'month',
        'password',
        'search',
        'tel',
        'text',
        'time',
        'time',
        'url',
        'week',
      ],
      table: {
        type: { summary: 'select' },
        defaultValue: { summary: 'text' },
      },
    },
    width: {
      control: {
        type: 'text',
      },
      description: 'The width of the field',
    },
  },
  args: {
    label: 'Label',
    description: 'This is a help text description',
    errorMessage: 'Something went wrong',
    type: 'text',
    readOnly: false,
    disabled: false,
    required: false,
    error: false,
  },
});

export const Basic = meta.story({
  args: {
    label: 'My label is great.',
  },
  render: args => <TextField {...args} />,
});

export const WithError = meta.story({
  args: {
    label: 'My label is great.',
    error: true,
  },
  render: args => <TextField {...args} />,
});

export const Controlled = meta.story({
  parameters: { chromatic: { disableSnapshot: true } },
  render: function Render(args) {
    const [value, setValue] = useState('');
    return (
      <>
        <TextField
          {...args}
          value={value}
          onChange={setValue}
          placeholder="Placeholder"
        />
        <pre>
          <strong>Input Value:</strong>
          {value}
        </pre>
      </>
    );
  },
});

export const WithCustomValidation = meta.story({
  parameters: { chromatic: { disableSnapshot: true } },
  args: {
    label: 'Email Address',
    description: '',
    error: undefined,
    errorMessage: undefined,
  },
  render: args => (
    <TextField
      {...args}
      data-testid="text-field"
      name="email"
      type="email"
      placeholder="Enter your email address"
      required
      validate={(val: string) =>
        val.length && /^\S+@\S+\.\S+$/.test(val)
          ? ''
          : 'Please enter a valid email address!'
      }
    />
  ),
});

export const WithFormValidation = meta.story({
  parameters: { chromatic: { disableSnapshot: true } },
  args: {
    label: 'Email Address',
    description: '',
    error: undefined,
    errorMessage: undefined,
  },
  render: args => (
    <Form>
      <Stack space={2}>
        <TextField
          {...args}
          data-testid="text-field"
          name="email"
          type="email"
          placeholder="Enter your email address"
          required
          errorMessage={({ validationDetails }) =>
            validationDetails.valueMissing
              ? 'Please enter your email address!'
              : ''
          }
        />
        <Button variant="primary" type="submit" data-testid="button">
          Subscribe
        </Button>
      </Stack>
    </Form>
  ),
});

/**
 * Regression guard for DST-1482: a fixed `width` must size the input element
 * itself, not just the FieldBase wrapper. `width={64}` maps to the spacing
 * scale, i.e. `calc(var(--spacing) * 64)` = 16rem (256px at default root
 * font-size), and must drive the input's layout without an outer wrapper.
 */
export const FixedWidth = meta.story({
  tags: ['component-test'],
  args: {
    label: 'Name',
    width: 64,
  },
  render: args => <TextField {...args} placeholder="Type" />,
});

// Story already disables its snapshot, so the test case inherits that.
FixedWidth.test(
  'Sizes the input to the fixed width',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas, step }) => {
    await step('Input width matches the requested scale value', async () => {
      // The --field-width consumer is the `group/input` wrapper of the input.
      const wrapper = canvas.getByRole('textbox').closest('.group\\/input')!;
      const rem = parseFloat(
        getComputedStyle(document.documentElement).fontSize
      );
      // width={64} => calc(var(--spacing) * 64) = 64 * 0.25rem = 16rem
      const expected = 16 * rem;
      const { width } = wrapper.getBoundingClientRect();

      expect(width).toBeGreaterThan(rem * 12);
      expect(Math.abs(width - expected)).toBeLessThanOrEqual(1);
    });
  }
);

/**
 * The help text of the first field wraps inside the field's width and does
 * not widen it.
 */
const expectHelpTextInsideField = (
  input: HTMLElement,
  helpText: HTMLElement
) => {
  const inputWidth = input.getBoundingClientRect().width;
  const fieldWidth = input
    .closest('.group\\/field')!
    .getBoundingClientRect().width;
  expect(Math.abs(fieldWidth - inputWidth)).toBeLessThanOrEqual(1);
  expect(helpText.getBoundingClientRect().width).toBeLessThanOrEqual(
    inputWidth + 1
  );
};

/**
 * The next field in an `Inline space="related"` starts right after the
 * input, so the help text did not push it.
 */
const expectNextFieldRightAfter = (input: HTMLElement, next: HTMLElement) => {
  const gap =
    next.getBoundingClientRect().left - input.getBoundingClientRect().right;
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
  // `related` is `--spacing(2)`, half a rem (8px). Allow 1px for rounding.
  expect(gap).toBeLessThanOrEqual(rem / 2 + 1);
};

/**
 * Regression guard for DST-2032: help text longer than a fixed-width field
 * wraps inside the field instead of widening it, so the next field in the row
 * keeps its place.
 */
export const FixedWidthLongDescription = meta.story({
  tags: ['component-test'],
  render: () => (
    <Inline space="related" alignY="top">
      <TextField
        label="End date"
        width={44}
        description="Leave empty for a one-day event that ends the same day."
      />
      <TextField label="End time" width={32} />
    </Inline>
  ),
});

FixedWidthLongDescription.test(
  'Wraps the help text inside the field width',
  async ({ canvas, step }) => {
    const [dateInput, timeInput] = canvas.getAllByRole('textbox');

    await step('The field is as wide as its input', async () => {
      expectHelpTextInsideField(dateInput, canvas.getByText(/one-day event/));
    });

    await step('The next field starts right after the input', async () => {
      expectNextFieldRightAfter(dateInput, timeInput);
    });
  }
);

/**
 * Same guard for an error message, which adds the icon row.
 */
export const FixedWidthLongErrorMessage = meta.story({
  tags: ['component-test'],
  render: () => (
    <Inline space="related" alignY="top">
      <TextField
        label="End date"
        width={44}
        error
        errorMessage="Choose an end date on or after the start date of the event."
      />
      <TextField label="End time" width={32} />
    </Inline>
  ),
});

FixedWidthLongErrorMessage.test(
  'Wraps the error message inside the field width',
  async ({ canvas, step }) => {
    const [dateInput, timeInput] = canvas.getAllByRole('textbox');

    await step('The field is as wide as its input', async () => {
      expectHelpTextInsideField(dateInput, canvas.getByText(/on or after/));
    });

    await step('The next field starts right after the input', async () => {
      expectNextFieldRightAfter(dateInput, timeInput);
    });
  }
);
