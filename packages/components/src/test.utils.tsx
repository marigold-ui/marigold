import { RenderOptions, RenderResult, render } from '@testing-library/react';
import { ReactElement, ReactNode } from 'react';
import { vi } from 'vitest';
import { isAppleDevice } from '@react-aria/utils';
import { Theme, ThemeProvider, ThemeProviderProps } from '@marigold/system';
import { theme } from '@marigold/theme-rui';
import { Button } from './Button/Button';
import { Dialog } from './Dialog/Dialog';
import { MarigoldProvider } from './Provider/MarigoldProvider';

export type SetupProps<T extends Theme> = Omit<
  ThemeProviderProps<T>,
  'children'
>;

// eslint-disable-next-line @typescript-eslint/no-unsafe-function-type
export const setup: Function = <T extends Theme>({ theme }: SetupProps<T>) => {
  return {
    render: (
      element: ReactElement<any>,
      options?: Omit<RenderOptions, 'wrapper'>
    ) =>
      render(element, {
        wrapper: ({ children }) => (
          <ThemeProvider theme={theme}>{children}</ThemeProvider>
        ),
        ...options,
      }),
  };
};

/**
 * Ensures the overlay container exists for story-based tests.
 * Stories expect "storybook-root" container for overlay portals (Select, Dialog, etc.).
 * Call this before rendering overlay components from stories.
 */
export const ensureOverlayContainer = () => {
  if (!document.getElementById('storybook-root')) {
    const container = document.createElement('div');
    container.id = 'storybook-root';
    document.body.appendChild(container);
  }
};

/**
 * Render helper for overlay components when using stories.
 * Creates the required portal container and renders the component.
 */
export const renderWithOverlay = (ui: ReactNode): RenderResult => {
  ensureOverlayContainer();
  return render(ui as ReactElement);
};

/**
 * Renders `ui` inside an open `<Dialog>`. Overlays publish their own
 * slot-keyed `TextContext`, so this catches a field whose help text reads it
 * instead of its own.
 */
export const renderInDialog = (ui: ReactNode): RenderResult =>
  render(
    <MarigoldProvider theme={theme}>
      <Dialog.Trigger open>
        <Button>Open</Button>
        <Dialog aria-label="Dialog">
          <Dialog.Content>{ui}</Dialog.Content>
        </Dialog>
      </Dialog.Trigger>
    </MarigoldProvider>
  );

/**
 * Mock `matchMedia` for jsdom which does not implement it.
 * Returns a mock that supports the `addEventListener`/`removeEventListener`
 * API used by the `useSmallScreen` hook.
 */
export const mockMatchMedia = (matches: string[]) =>
  vi.fn().mockImplementation(query => ({
    matches: matches.includes(query),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));

/**
 * The media query `useSmallScreen` derives from the theme's `sm` breakpoint.
 * Assign `window.matchMedia = mockMatchMedia([smallScreenQuery])` to put a
 * test on a small screen.
 */
export const smallScreenQuery = `(width < ${theme.screens!.sm})`;

/**
 * Waits two animation frames, so a change made now has been laid out and its
 * transitions have started.
 */
export const nextFrames = () =>
  new Promise(resolve =>
    requestAnimationFrame(() => requestAnimationFrame(resolve))
  );

/**
 * user-event keys for a global ⌘/Ctrl shortcut on the platform the browser
 * reports, e.g. `shortcutKeys('b')`. Pass `{ other: true }` for the modifier
 * the platform does not use, to assert it is ignored.
 */
export const shortcutKeys = (key: string, { other = false } = {}) => {
  const modifier = isAppleDevice() !== other ? 'Meta' : 'Control';
  return `{${modifier}>}${key}{/${modifier}}`;
};
