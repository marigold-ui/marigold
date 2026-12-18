import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithOverlay } from '../test.utils';
import { Basic } from './Tray.stories';

// Kept apart from `Tray.test.tsx`, which mocks `motion`: these tests need the
// real exit animation, which keeps the dialog mounted after it closes.
const user = userEvent.setup();

// The slide-in only starts once motion's lazy features have loaded, and a tray
// closed before it moves skips the exit animation. Wait until it is fully open.
const waitForTrayOpen = async () => {
  const dialog = await screen.findByRole('dialog');
  await waitFor(
    () =>
      expect(dialog.getBoundingClientRect().bottom).toBeLessThanOrEqual(
        window.innerHeight
      ),
    { timeout: 2000 }
  );
};

test('focus returns to the trigger after Escape', async () => {
  renderWithOverlay(<Basic.Component />);
  const trigger = screen.getByRole('button', { name: 'Open Tray' });
  await user.tab();
  await user.keyboard('{Enter}');
  await waitForTrayOpen();

  await user.keyboard('{Escape}');

  expect(screen.getByRole('dialog')).toBeInTheDocument();
  await waitFor(() => {
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });
});

test('focus returns to the trigger after the close button', async () => {
  renderWithOverlay(<Basic.Component />);
  const trigger = screen.getByRole('button', { name: 'Open Tray' });
  await user.click(trigger);
  await waitForTrayOpen();

  await user.click(screen.getByRole('button', { name: 'Close' }));

  expect(screen.getByRole('dialog')).toBeInTheDocument();
  await waitFor(() => {
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });
});
