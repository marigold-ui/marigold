import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Input } from 'react-aria-components/Input';
import { Label } from 'react-aria-components/Label';
import { TextField } from 'react-aria-components/TextField';
import { Basic, FixThenSubmit } from './HelpText.stories';

test('render nothing when no props provided', async () => {
  render(<Basic.Component description={undefined} errorMessage={undefined} />);

  // HelpText should render nothing when no description or errorMessage
  expect(screen.queryByText(/./)).toBeNull();
});

test('render description', () => {
  render(<Basic.Component description="This is a help text description" />);

  const element = screen.getByText('This is a help text description');
  expect(element).toBeInTheDocument();
});

test('render description even if error message is defined', () => {
  render(
    <Basic.Component
      description="This is a help text description"
      errorMessage="Something went wrong"
    />
  );

  const element = screen.getByText('This is a help text description');
  expect(element).toBeInTheDocument();

  const error = screen.queryByText('Something went wrong');
  expect(error).not.toBeInTheDocument();
});

test('show error message when control is invalid', () => {
  render(
    <TextField isInvalid>
      <Label>Name</Label>
      <Input />
      <Basic.Component errorMessage="This can't be right" />
    </TextField>
  );

  const element = screen.getByText("This can't be right");
  expect(element).toBeInTheDocument();
});

test('show multiple error messages when control is invalid', () => {
  render(
    <TextField isInvalid>
      <Label>Name</Label>
      <Input />
      <Basic.Component
        errorMessage={["This can't be right", 'Oh god, no! What did you do!?']}
      />
    </TextField>
  );

  expect(screen.getByText("This can't be right")).toBeInTheDocument();
  expect(screen.getByText('Oh god, no! What did you do!?')).toBeInTheDocument();
});

test('unmounts cleanly while holding space', async () => {
  const user = userEvent.setup();
  const consoleError = vi.spyOn(console, 'error');
  const { unmount } = render(<FixThenSubmit.Component />);
  const button = screen.getByRole('button', { name: 'Submit' });
  await user.click(button);
  await user.type(screen.getByLabelText('Code'), 'ok');
  await user.pointer({ target: button, keys: '[MouseLeft>]' });

  unmount();
  await user.pointer({ target: document.body, keys: '[/MouseLeft]' });

  expect(consoleError).not.toHaveBeenCalled();
  consoleError.mockRestore();
});
