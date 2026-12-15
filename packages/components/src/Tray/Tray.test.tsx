import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { mockMatchMedia, renderWithOverlay } from '../test.utils';
import { Basic, DismissControlsWithCallbacks } from './Tray.stories';

// Lets the hidden-pass test drive the `useIsHidden()` guard (DSTSUP-261).
// `vi.mock` is hoisted to module scope by Vitest, so it can't be nested inside
// the `describe` block below — but the partial mock keeps every other export of
// `@react-aria/collections` real and defaults `useIsHidden` to `false`, which is
// exactly what the real hook returns outside a hidden pass. So the rest of the
// file behaves identically; only the scoped block toggles it to `true`.
const hiddenState = vi.hoisted(() => ({ isHidden: false }));
vi.mock('@react-aria/collections', async importActual => {
  const actual = await importActual<typeof import('@react-aria/collections')>();
  return { ...actual, useIsHidden: () => hiddenState.isHidden };
});

const user = userEvent.setup();

test('renders trigger button', () => {
  renderWithOverlay(<Basic.Component />);

  expect(screen.getByRole('button', { name: 'Open Tray' })).toBeInTheDocument();
});

test('tray content is not visible when closed', () => {
  renderWithOverlay(<Basic.Component />);

  expect(screen.queryByText('Tray Title')).not.toBeInTheDocument();
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
});

test('calls onOpenChange callback when closing', async () => {
  renderWithOverlay(<DismissControlsWithCallbacks.Component />);
  await user.click(screen.getByRole('button', { name: 'Open Tray' }));
  await waitFor(() => {
    expect(screen.getByText('Tray is open')).toBeInTheDocument();
  });

  await user.click(screen.getByRole('button', { name: 'Cancel' }));

  await waitFor(() => {
    expect(screen.getByText('Tray is closed')).toBeInTheDocument();
  });
  expect(screen.getByText(/Tray closed/)).toBeInTheDocument();
});

test('returns focus to the trigger under reduced motion', async () => {
  const matchMedia = window.matchMedia;
  // The query RAC's Sheet reads to skip its smooth scroll.
  window.matchMedia = mockMatchMedia(['(prefers-reduced-motion: reduce)']);

  try {
    renderWithOverlay(<Basic.Component />);
    const trigger = screen.getByRole('button', { name: 'Open Tray' });
    await user.click(trigger);
    const dialog = await screen.findByRole('dialog');
    // RAC focuses the dialog once it has entered.
    await waitFor(() => expect(dialog).toHaveFocus());

    await user.keyboard('{Escape}');

    await waitFor(() =>
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    );
    await waitFor(() => expect(trigger).toHaveFocus());
  } finally {
    window.matchMedia = matchMedia;
  }
});

describe('hidden dismiss buttons', () => {
  // VoiceOver on iOS moves through a tray by swiping. RAC's modal renders one
  // hidden dismiss button before the dialog, the sheet adds one after it, so a
  // screen reader user can leave from either end (DSTSUP-344).
  test('renders a hidden dismiss button before and after the dialog', async () => {
    renderWithOverlay(<Basic.Component />);
    await user.click(screen.getByRole('button', { name: 'Open Tray' }));
    const dialog = await screen.findByRole('dialog');

    const dismiss = screen.getAllByRole('button', { name: 'Dismiss' });
    expect(dismiss).toHaveLength(2);
    const [before, after] = dismiss;
    expect(
      before.compareDocumentPosition(dialog) & Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
    expect(
      dialog.compareDocumentPosition(after) & Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
  });

  // In German RAC labels it "Schließen", like a visible close button, so a
  // query inside the dialog must not find it.
  test('keeps the dismiss buttons outside the dialog', async () => {
    renderWithOverlay(<Basic.Component />);
    await user.click(screen.getByRole('button', { name: 'Open Tray' }));
    const dialog = await screen.findByRole('dialog');

    expect(
      within(dialog).queryByRole('button', { name: 'Dismiss' })
    ).not.toBeInTheDocument();
  });

  test('closes the tray from the dismiss button after the content', async () => {
    renderWithOverlay(<Basic.Component />);
    await user.click(screen.getByRole('button', { name: 'Open Tray' }));
    await screen.findByRole('dialog');
    const dismiss = screen.getAllByRole('button', { name: 'Dismiss' });
    expect(dismiss).toHaveLength(2);

    await user.click(dismiss[1]);

    await waitFor(() =>
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    );
  });

  test('renders no hidden dismiss button when the tray is not dismissable', async () => {
    renderWithOverlay(<Basic.Component dismissable={false} />);
    await user.click(screen.getByRole('button', { name: 'Open Tray' }));
    await screen.findByRole('dialog');

    expect(
      screen.queryByRole('button', { name: 'Dismiss' })
    ).not.toBeInTheDocument();
  });

  test('reports the close to a controlled tray', async () => {
    renderWithOverlay(<DismissControlsWithCallbacks.Component />);
    await user.click(screen.getByRole('button', { name: 'Open Tray' }));
    await screen.findByRole('dialog');

    await user.click(screen.getAllByRole('button', { name: 'Dismiss' })[1]);

    expect(await screen.findByText(/Tray closed/)).toBeInTheDocument();
  });
});

// DSTSUP-261 hidden-pass guard contract.
//
// During a collection's hidden build pass, `useIsHidden()` is `true` and the
// Tray must render its children WITHOUT mounting the portalled modal — otherwise
// a `Select`/`ComboBox` that builds its collection through a Tray would leak an
// empty modal into the DOM. This locks that behavior so the guard can't be
// dropped. The provider/consumer must share one `HiddenContext` for the real
// `useIsHidden()` to ever return `true`; when a dependency-resolution split
// breaks that sharing, the Tray's DOM probe takes over (covered by
// `Select.hiddenContext.test.tsx`).
//
// Scoped to its own block so the `useIsHidden` toggle is reset here and never
// leaks into the tests above (the mock itself is necessarily file-scoped).
describe('hidden collection pass', () => {
  beforeEach(() => {
    hiddenState.isHidden = false;
  });

  test('renders children without mounting the modal', async () => {
    hiddenState.isHidden = true;

    renderWithOverlay(<Basic.Component />);

    // Children render inline (so the collection can still be built) even though
    // the trigger was never pressed...
    expect(screen.getByText('Tray Title')).toBeInTheDocument();
    // ...but no portalled modal/overlay is mounted during the hidden pass.
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
