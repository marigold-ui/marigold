import { useState } from 'react';
import { Form } from 'react-aria-components/Form';
import { TextField } from 'react-aria-components/TextField';
import { expect, waitFor } from 'storybook/test';
import preview from '.storybook/preview';
import { Button } from '../Button/Button';
import { Input } from '../Input/Input';
import { Label } from '../Label/Label';
import { Stack } from '../Stack/Stack';
import { TextField as MarigoldTextField } from '../TextField/TextField';
import { HelpText } from './HelpText';

const meta = preview.meta({
  title: 'Components/HelpText',
  component: HelpText,
  argTypes: {
    description: {
      control: {
        type: 'text',
      },
      description: 'The description',
      table: {
        type: { summary: 'string' },
        defaultValue: { summary: 'This is a help text description' },
      },
    },
    errorMessage: {
      control: {
        type: 'text',
      },
      description: 'The error message',
      table: {
        type: { summary: 'string' },
        defaultValue: { summary: 'Something went wrong' },
      },
    },
  },
  args: {
    errorMessage: 'Something went wrong',
    description: 'This is a help text description',
  },
});

export const Basic = meta.story({
  render: args => <HelpText {...args} />,
});

export const WithinAField = meta.story({
  render: () => (
    <>
      <Form onSubmit={e => e.preventDefault()}>
        <Stack space={8} alignX="left">
          <TextField name="email" type="email" isRequired>
            <Label>Email</Label>
            <Input />
            <HelpText description="Please enter your email!" />
          </TextField>
          <Button variant="primary" type="submit">
            Submit
          </Button>
          <hr />
          <p>Note that the HelpText is not styled in this example!</p>
        </Stack>
      </Form>
    </>
  ),
});

export const OverflowSmallScreen = meta.story({
  globals: {
    viewport: { value: 'extraSmallScreen' },
  },
  tags: ['component-test'],
  render: () => (
    <TextField isInvalid>
      <Label>Password</Label>
      <Input />
      <HelpText
        errorMessage={[
          'Passwortrichtlinienverstossbenachrichtigungsdokumentation.pdf',
        ]}
      />
    </TextField>
  ),
});

OverflowSmallScreen.test(
  'breaks a message without break opportunities instead of overflowing',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvasElement }) => {
    expect(canvasElement.scrollWidth).toBeLessThanOrEqual(
      canvasElement.clientWidth
    );
  }
);

export const MultipleMessages = meta.story({
  render: function Render() {
    const [password, setPassword] = useState('');
    const errors = [];

    if (password.length < 8) {
      errors.push('Password must be 8 characters or more.');
    }
    if ((password.match(/[A-Z]/g) ?? []).length < 2) {
      errors.push('Password must include at least 2 upper case letters.');
    }
    if ((password.match(/[^a-z]/gi) ?? []).length < 2) {
      errors.push('Password must include at least 2 symbols.');
    }

    return (
      <div className="max-w-96">
        <Stack space={8} alignX="left">
          <TextField
            isInvalid={errors.length > 0}
            value={password}
            onChange={setPassword}
          >
            <Label>Name</Label>
            <Input />
            <HelpText errorMessage={errors} />
          </TextField>
          <hr />
          <p>Note that the HelpText is not styled in this example!</p>
        </Stack>
      </div>
    );
  },
});

const FixThenSubmitForm = ({ description }: { description?: string }) => {
  const [submitted, setSubmitted] = useState(0);

  return (
    <Form
      onSubmit={e => {
        e.preventDefault();
        setSubmitted(count => count + 1);
      }}
    >
      <Stack space={4} alignX="left">
        <MarigoldTextField
          label="Code"
          name="code"
          description={description}
          validate={value => (value === 'ok' ? null : 'Type "ok".')}
        />
        <Button variant="primary" type="submit">
          Submit
        </Button>
        <output>Submitted {submitted} times</output>
      </Stack>
    </Form>
  );
};

export const FixThenSubmit = meta.story({
  tags: ['component-test'],
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => <FixThenSubmitForm />,
});

FixThenSubmit.test(
  'submits on the first click after the error is fixed',
  async ({ canvas, userEvent, step }) => {
    const button = canvas.getByRole('button', { name: 'Submit' });
    await userEvent.click(button);
    await userEvent.type(canvas.getByLabelText('Code'), 'ok');
    const top = button.offsetTop;

    await step('Press keeps the button in place', async () => {
      await userEvent.pointer({ target: button, keys: '[MouseLeft>]' });

      await expect(canvas.queryByText('Type "ok".')).not.toBeInTheDocument();
      await expect(button.offsetTop).toBe(top);
    });

    await step('Release submits and frees the space', async () => {
      await userEvent.pointer({ target: button, keys: '[/MouseLeft]' });

      await expect(canvas.getByText('Submitted 1 times')).toBeInTheDocument();
      await waitFor(() => expect(button.offsetTop).toBeLessThan(top));
    });
  }
);

FixThenSubmit.test(
  'holds space again when the error is fixed a second time',
  async ({ canvas, userEvent }) => {
    const button = canvas.getByRole('button', { name: 'Submit' });
    const field = canvas.getByLabelText('Code');
    await userEvent.click(button);
    await userEvent.type(field, 'ok');
    await userEvent.click(button);
    await userEvent.type(field, 'x');
    await userEvent.click(button);
    await userEvent.click(field);
    await userEvent.keyboard('{Backspace}');
    const top = button.offsetTop;

    await userEvent.pointer({ target: button, keys: '[MouseLeft>]' });

    await expect(button.offsetTop).toBe(top);
  }
);

FixThenSubmit.test(
  'submits on the first tap after the error is fixed',
  async ({ canvas, userEvent, step }) => {
    const button = canvas.getByRole('button', { name: 'Submit' });
    await userEvent.click(button);
    await userEvent.type(canvas.getByLabelText('Code'), 'ok');
    const top = button.offsetTop;

    await step('Touch keeps the button in place', async () => {
      await userEvent.pointer({ target: button, keys: '[TouchA>]' });

      await expect(button.offsetTop).toBe(top);
    });

    await step('Lifting the finger submits and frees the space', async () => {
      await userEvent.pointer({ target: button, keys: '[/TouchA]' });

      await expect(canvas.getByText('Submitted 1 times')).toBeInTheDocument();
      await waitFor(() => expect(button.offsetTop).toBeLessThan(top));
    });
  }
);

FixThenSubmit.test(
  'frees the space when the mouse is released outside the window',
  async ({ canvas, userEvent }) => {
    const button = canvas.getByRole('button', { name: 'Submit' });
    await userEvent.click(button);
    await userEvent.type(canvas.getByLabelText('Code'), 'ok');
    const top = button.offsetTop;
    await userEvent.pointer({ target: button, keys: '[MouseLeft>]' });

    // No user-event sequence releases without a click, so dispatch the bare pointerup.
    button.ownerDocument.dispatchEvent(
      new PointerEvent('pointerup', { pointerType: 'mouse', bubbles: true })
    );

    await waitFor(() => expect(button.offsetTop).toBeLessThan(top));
    await expect(canvas.getByText('Submitted 0 times')).toBeInTheDocument();
  }
);

FixThenSubmit.test(
  'does not hold space when the error is fixed with the keyboard',
  async ({ canvas, userEvent, step }) => {
    const button = canvas.getByRole('button', { name: 'Submit' });
    await userEvent.click(button);
    await userEvent.type(canvas.getByLabelText('Code'), 'ok');
    const top = button.offsetTop;

    await step('Tab frees the space at once', async () => {
      await userEvent.tab();

      await expect(button.offsetTop).toBeLessThan(top);
    });

    await step('Enter submits', async () => {
      await userEvent.keyboard('{Enter}');

      await expect(canvas.getByText('Submitted 1 times')).toBeInTheDocument();
    });
  }
);

FixThenSubmit.test(
  'frees the space when the press opens the context menu',
  async ({ canvas, userEvent }) => {
    const button = canvas.getByRole('button', { name: 'Submit' });
    await userEvent.click(button);
    await userEvent.type(canvas.getByLabelText('Code'), 'ok');
    const top = button.offsetTop;
    await userEvent.pointer({ target: button, keys: '[MouseLeft>]' });

    await userEvent.pointer({ target: button, keys: '[MouseRight]' });

    await expect(button.offsetTop).toBeLessThan(top);
  }
);

FixThenSubmit.test(
  'does not hold space for a keyboard fix after a press without a click',
  async ({ canvas, userEvent }) => {
    const button = canvas.getByRole('button', { name: 'Submit' });
    await userEvent.click(button);
    await userEvent.pointer({
      target: canvas.getByLabelText('Code'),
      keys: '[MouseLeft>]',
    });
    await userEvent.keyboard('ok');
    const top = button.offsetTop;

    await userEvent.tab();

    await expect(button.offsetTop).toBeLessThan(top);
  }
);

FixThenSubmit.test(
  'holds space only under the field that was fixed',
  {
    decorators: [
      Story => (
        <>
          <Story />
          <Story />
        </>
      ),
    ],
  },
  async ({ canvas, userEvent }) => {
    const [first, second] = canvas.getAllByLabelText('Code');
    const [firstButton, secondButton] = canvas.getAllByRole('button', {
      name: 'Submit',
    });
    await userEvent.click(firstButton);
    await userEvent.click(secondButton);
    await userEvent.type(first, 'ok');
    const top = firstButton.offsetTop;

    await userEvent.pointer({ target: firstButton, keys: '[MouseLeft>]' });

    await expect(firstButton.offsetTop).toBe(top);
    await expect(canvas.getAllByText('Type "ok".')).toHaveLength(1);
    await expect(second).toHaveAttribute('aria-invalid', 'true');
  }
);

export const FixThenSubmitWithDescription = meta.story({
  tags: ['component-test'],
  parameters: { chromatic: { disableSnapshot: true } },
  decorators: [
    Story => (
      <div className="w-55">
        <Story />
      </div>
    ),
  ],
  render: () => (
    <FixThenSubmitForm description="Enter the code from the confirmation email we sent you after booking." />
  ),
});

FixThenSubmitWithDescription.test(
  'keeps the button in place when the description is taller than the error',
  async ({ canvas, userEvent, step }) => {
    const button = canvas.getByRole('button', { name: 'Submit' });
    await userEvent.click(button);
    await userEvent.type(canvas.getByLabelText('Code'), 'ok');
    const top = button.offsetTop;

    await step('Press keeps the button in place', async () => {
      await userEvent.pointer({ target: button, keys: '[MouseLeft>]' });

      await expect(button.offsetTop).toBe(top);
    });

    await step('Release submits and shows the description', async () => {
      await userEvent.pointer({ target: button, keys: '[/MouseLeft]' });

      await expect(canvas.getByText('Submitted 1 times')).toBeInTheDocument();
      await waitFor(() =>
        expect(canvas.getByText(/confirmation email/)).toBeInTheDocument()
      );
    });
  }
);
