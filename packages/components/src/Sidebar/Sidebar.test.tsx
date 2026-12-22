import {
  act,
  fireEvent,
  render,
  renderHook,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef, useState } from 'react';
import type { ReactNode, Ref } from 'react';
import { I18nProvider } from 'react-aria-components/I18nProvider';
import { vi } from 'vitest';
import { theme } from '@marigold/theme-rui';
import { MarigoldProvider } from '../Provider/MarigoldProvider';
import { RouterProvider } from '../RouterProvider/RouterProvider';
import { TextField } from '../TextField/TextField';
import {
  ensureOverlayContainer,
  mockMatchMedia,
  shortcutKeys,
} from '../test.utils';
import { useSidebar } from './Context';
import { Sidebar } from './Sidebar';
import {
  Basic,
  Complex,
  Controlled,
  DefaultCollapsed,
  WithActiveBranch,
} from './Sidebar.stories';

const smallScreenQuery = `(width < ${theme.screens!.sm})`;

// Testing Library has no API for querying ancestor elements.
// eslint-disable-next-line testing-library/no-node-access
const closest = (el: HTMLElement, sel: string) => el.closest(sel);

// In-browser tests: `inert` panels remove elements from the a11y tree,
// so getByRole can't find them. Use getByText (DOM search) + closest instead.
const linkByText = (name: string) =>
  screen.getByText(name, { selector: 'a' }) as HTMLElement;

const user = userEvent.setup();

beforeEach(() => {
  vi.useFakeTimers({
    shouldAdvanceTime: true,
    // Fast-forward idle tooltip/overlay timers (2500ms tooltip delay etc.)
    advanceTimeDelta: 40,
  });
  window.matchMedia = mockMatchMedia([]);
  document.cookie = 'marigold:sidebar:state=;max-age=0';
});

afterEach(async () => {
  // Flush remaining timers (tooltip delays, modal transitions)
  await vi.runAllTimersAsync();
  vi.useRealTimers();

  // Remove overlay container to prevent React Aria modal/portal state leaking
  // eslint-disable-next-line testing-library/no-node-access
  document.getElementById('storybook-root')?.remove();

  document.body.removeAttribute('aria-hidden');
  document.body.removeAttribute('style');
  document.documentElement.removeAttribute('style');
});

test('renders with sub-components', () => {
  render(<Basic.Component />);

  expect(screen.getByText('Acme Inc.')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Overview' })).toBeInTheDocument();
  expect(screen.getByText('Settings')).toBeInTheDocument();
  expect(screen.getByText('Footer content')).toBeInTheDocument();
  expect(screen.getByRole('separator')).toBeInTheDocument();
});

test('toggle button collapses expanded sidebar', async () => {
  render(<Basic.Component />);
  const trigger = screen.getByRole('button', { name: 'Toggle navigation' });

  await user.click(trigger);

  expect(trigger).toHaveAttribute('aria-expanded', 'false');
});

test('toggle button re-expands collapsed sidebar', async () => {
  render(<DefaultCollapsed.Component />);
  const trigger = screen.getByRole('button', { name: 'Toggle navigation' });

  await user.click(trigger);

  expect(trigger).toHaveAttribute('aria-expanded', 'true');
});

test('keyboard shortcut ⌘B / Ctrl+B collapses sidebar', async () => {
  render(<Basic.Component />);
  const toggle = screen.getByRole('button', { name: 'Toggle navigation' });

  await user.keyboard(shortcutKeys('b'));

  expect(toggle).toHaveAttribute('aria-expanded', 'false');
});

test('keyboard shortcut ⌘B / Ctrl+B expands sidebar', async () => {
  render(<Basic.Component />);
  const toggle = screen.getByRole('button', { name: 'Toggle navigation' });

  await user.keyboard(shortcutKeys('b'));
  await user.keyboard(shortcutKeys('b'));

  expect(toggle).toHaveAttribute('aria-expanded', 'true');
});

test('active state with aria-current', () => {
  render(<Basic.Component />);

  const overviewLink = screen.getByRole('link', { name: 'Overview' });
  const analyticsLink = screen.getByRole('link', { name: 'Analytics' });

  expect(overviewLink).toHaveAttribute('aria-current', 'page');
  expect(analyticsLink).not.toHaveAttribute('aria-current');
});

test('useSidebar throws outside provider', () => {
  // Suppress React error boundary output
  const spy = vi.spyOn(console, 'error').mockImplementation(() => {});

  expect(() => {
    renderHook(() => useSidebar());
  }).toThrow('useSidebar must be used within a <Sidebar.Provider>.');

  spy.mockRestore();
});

test('renders items as links with href', () => {
  render(<Basic.Component />);

  const link = screen.getByRole('link', { name: 'Overview' });
  expect(link).toHaveAttribute('href', '/overview');
});

test('branch items render as links with auto-derived href', () => {
  render(<Basic.Component />);

  const managementLink = screen.getByRole('link', { name: /Management/ });
  expect(managementLink).toHaveAttribute('href', '/users');
});

test('router useHref rewrites the rendered href while navigate gets the raw path', async () => {
  const navigate = vi.fn();
  render(
    <RouterProvider navigate={navigate} useHref={href => `/base${href}`}>
      <MarigoldProvider theme={theme}>
        <Sidebar.Provider>
          <Sidebar>
            <Sidebar.Nav>
              <Sidebar.Item href="/overview">Overview</Sidebar.Item>
            </Sidebar.Nav>
          </Sidebar>
        </Sidebar.Provider>
      </MarigoldProvider>
    </RouterProvider>
  );
  const link = screen.getByRole('link', { name: 'Overview' });

  expect(link).toHaveAttribute('href', '/base/overview');

  await user.click(link);

  expect(navigate).toHaveBeenCalledWith('/overview', undefined);
});

test('sub-panel opens when child is active', () => {
  render(<WithActiveBranch.Component />);

  const rootPanel = closest(linkByText('Overview'), '[data-position]');
  const usersLink = screen.getByRole('link', { name: 'Users' });
  const managementPanel = closest(usersLink, '[data-position]');
  const backButton = screen.getByRole('button', { name: /Back/ });

  expect(rootPanel).toHaveAttribute('data-position', 'before');
  expect(managementPanel).toHaveAttribute('data-position', 'active');
  expect(backButton).toBeInTheDocument();
});

test('a drilled-in level is headed and named by its section', () => {
  render(<WithActiveBranch.Component />);

  const heading = screen.getByRole('heading', { level: 2, name: 'Management' });
  const backButton = screen.getByRole('button', {
    name: 'Back to Management',
  });

  expect(backButton).not.toContainElement(heading);
  expect(screen.getByRole('region', { name: 'Management' })).toContainElement(
    heading
  );
});

test('group labels sit one level below the section heading', () => {
  render(
    <MarigoldProvider theme={theme}>
      <Sidebar.Provider>
        <Sidebar>
          <Sidebar.Nav current="/users">
            <Sidebar.GroupLabel>Workspace</Sidebar.GroupLabel>
            <Sidebar.Item id="management" textValue="Management">
              Management
              <Sidebar.GroupLabel>People</Sidebar.GroupLabel>
              <Sidebar.Item href="/users">Users</Sidebar.Item>
            </Sidebar.Item>
          </Sidebar.Nav>
        </Sidebar>
      </Sidebar.Provider>
    </MarigoldProvider>
  );

  // The root level is inert while Management is open, so query the DOM.
  expect(screen.getByText('Workspace')).toHaveAttribute('aria-level', '2');
  expect(
    screen.getByRole('heading', { level: 3, name: 'People' })
  ).toBeInTheDocument();
});

test('back button returns to root panel', async () => {
  render(<WithActiveBranch.Component />);
  const backButton = await screen.findByRole('button', { name: /Back/ });

  await user.click(backButton);

  const overviewLink = await screen.findByRole('link', { name: 'Overview' });
  expect(closest(overviewLink, '[data-position]')).toHaveAttribute(
    'data-position',
    'active'
  );
});

test('re-entering the same branch after back reopens sub-panel', async () => {
  render(<WithActiveBranch.Component />);

  const backButton = await screen.findByRole('button', { name: /Back/ });
  await user.click(backButton);
  await screen.findByRole('link', { name: 'Overview' });

  const managementTrigger = await screen.findByRole('link', {
    name: /Management/,
  });
  await user.click(managementTrigger);

  await waitFor(() => {
    expect(closest(linkByText('Users'), '[data-position]')).toHaveAttribute(
      'data-position',
      'active'
    );
  });
});

test('navigating between branches via stateful active prop', async () => {
  render(<Complex.Component />);

  await user.click(screen.getByRole('link', { name: 'Tickets' }));

  const myTicketsLink = await screen.findByRole('link', { name: 'My Tickets' });
  expect(closest(myTicketsLink, '[data-position]')).toHaveAttribute(
    'data-position',
    'active'
  );

  await user.click(
    await screen.findByRole('button', { name: /Back to Tickets/ })
  );

  const dashboardLink = await screen.findByRole('link', { name: 'Dashboard' });
  expect(closest(dashboardLink, '[data-position]')).toHaveAttribute(
    'data-position',
    'active'
  );

  await user.click(await screen.findByRole('link', { name: 'Projects' }));

  const activeLink = await screen.findByRole('link', { name: 'Active' });
  expect(closest(activeLink, '[data-position]')).toHaveAttribute(
    'data-position',
    'active'
  );

  await user.click(
    await screen.findByRole('button', { name: /Back to Projects/ })
  );

  const dashboardLink2 = await screen.findByRole('link', { name: 'Dashboard' });
  expect(closest(dashboardLink2, '[data-position]')).toHaveAttribute(
    'data-position',
    'active'
  );

  await user.click(await screen.findByRole('link', { name: 'Reports' }));

  const ticketVolume = await screen.findByRole('link', {
    name: 'Ticket Volume',
  });
  expect(closest(ticketVolume, '[data-position]')).toHaveAttribute(
    'data-position',
    'active'
  );
});

test('data-state attribute reflects collapsed after toggle', async () => {
  render(<Basic.Component />);
  const shell = closest(
    screen.getByRole('link', { name: 'Overview' }),
    '[data-state]'
  );
  const trigger = screen.getByRole('button', { name: 'Toggle navigation' });

  await user.click(trigger);

  expect(shell).toHaveAttribute('data-state', 'collapsed');
});

test('data-state attribute reflects expanded after toggle', async () => {
  render(<DefaultCollapsed.Component />);
  const shell = closest(
    screen.getByRole('link', { name: 'Overview' }),
    '[data-state]'
  );
  const trigger = screen.getByRole('button', { name: 'Toggle navigation' });

  await user.click(trigger);

  expect(shell).toHaveAttribute('data-state', 'expanded');
});

test('non-active panels have inert attribute', () => {
  render(<WithActiveBranch.Component />);

  // Use linkByText since inert elements are invisible to getByRole.
  const rootPanel = closest(linkByText('Overview'), '[data-position]');
  expect(rootPanel).toHaveAttribute('inert');

  const activePanel = closest(
    screen.getByRole('link', { name: 'Users' }),
    '[data-position]'
  );
  expect(activePanel).not.toHaveAttribute('inert');
});

test('focus moves to active item when drilling into branch with active child', async () => {
  render(<Basic.Component />);

  const managementTrigger = screen.getByRole('link', { name: /Management/ });
  await user.click(managementTrigger);

  // After drilling in, navigate callback sets path to /users, making Users
  // the active item. Focus goes to the active item, not the back button.
  const usersLink = await screen.findByRole('link', { name: 'Users' });
  // Focus is deferred until after panel transition in usePanelFocus — advance timers past the timeout fallback
  await vi.advanceTimersByTimeAsync(400);
  expect(usersLink).toHaveFocus();
});

test('focus returns to branch trigger when going back', async () => {
  render(<WithActiveBranch.Component />);

  const backButton = await screen.findByRole('button', {
    name: /Back to Management/,
  });
  await user.click(backButton);

  // After going back, root panel transitions to active (wait for visibility)
  const managementTrigger = await screen.findByRole('link', {
    name: /Management/,
  });
  await vi.advanceTimersByTimeAsync(400);
  expect(managementTrigger).toHaveFocus();
});

test('toggle writes collapsed state to cookie', async () => {
  render(<Basic.Component />);
  const trigger = screen.getByRole('button', { name: 'Toggle navigation' });

  await user.click(trigger);

  expect(document.cookie).toContain('marigold:sidebar:state=collapsed');
});

test('toggle writes expanded state to cookie', async () => {
  render(<DefaultCollapsed.Component />);
  const trigger = screen.getByRole('button', { name: 'Toggle navigation' });

  await user.click(trigger);

  expect(document.cookie).toContain('marigold:sidebar:state=expanded');
});

test('cookie overrides defaultOpen', () => {
  document.cookie = 'marigold:sidebar:state=collapsed;path=/;max-age=604800';
  render(<DefaultCollapsed.Component />);

  const trigger = screen.getByRole('button', { name: 'Toggle navigation' });
  const shell = closest(
    screen.getByRole('link', { name: 'Overview' }),
    '[data-state]'
  );

  expect(trigger).toHaveAttribute('aria-expanded', 'false');
  expect(shell).toHaveAttribute('data-state', 'collapsed');
});

test('defaultOpen={false} starts sidebar collapsed', () => {
  render(<DefaultCollapsed.Component />);
  const trigger = screen.getByRole('button', { name: 'Toggle navigation' });
  const shell = closest(
    screen.getByRole('link', { name: 'Overview' }),
    '[data-state]'
  );

  expect(trigger).toHaveAttribute('aria-expanded', 'false');
  expect(shell).toHaveAttribute('data-state', 'collapsed');
});

test('controlled mode toggles via onOpenChange', async () => {
  render(<Controlled.Component />);
  const trigger = screen.getByRole('button', { name: 'Toggle navigation' });

  await user.click(trigger);

  expect(screen.getByText('Sidebar is closed')).toBeInTheDocument();
});

test('controlled mode re-opens via onOpenChange', async () => {
  render(<Controlled.Component />);
  const trigger = screen.getByRole('button', { name: 'Toggle navigation' });

  await user.click(trigger);
  await user.click(trigger);

  expect(screen.getByText('Sidebar is open')).toBeInTheDocument();
});

test('mobile renders sheet overlay', () => {
  window.matchMedia = mockMatchMedia([smallScreenQuery]);
  ensureOverlayContainer();

  render(<Basic.Component />);

  expect(
    screen.queryByRole('link', { name: 'Overview' })
  ).not.toBeInTheDocument();
});

test('mobile toggle opens sheet, close button closes it', async () => {
  const mobileUser = userEvent.setup();
  window.matchMedia = mockMatchMedia([smallScreenQuery]);
  ensureOverlayContainer();

  render(<Basic.Component />);

  // Sidebar link is not visible on mobile until toggled
  expect(
    screen.queryByRole('link', { name: 'Overview' })
  ).not.toBeInTheDocument();

  const trigger = screen.getByRole('button', { name: 'Toggle navigation' });
  await mobileUser.click(trigger);
  expect(screen.getByRole('link', { name: 'Overview' })).toBeInTheDocument();

  const closeButton = screen.getByRole('button', {
    name: 'Close navigation',
  });
  await mobileUser.click(closeButton);

  // Modal close may be async (transition-based)
  await waitFor(() => {
    expect(
      screen.queryByRole('link', { name: 'Overview' })
    ).not.toBeInTheDocument();
  });
});

test('mobile closes sheet when leaf nav item is clicked', async () => {
  const mobileUser = userEvent.setup();
  window.matchMedia = mockMatchMedia([smallScreenQuery]);
  ensureOverlayContainer();

  render(<Basic.Component />);

  const trigger = screen.getByRole('button', { name: 'Toggle navigation' });
  await mobileUser.click(trigger);
  expect(screen.getByRole('link', { name: 'Overview' })).toBeInTheDocument();

  await mobileUser.click(screen.getByRole('link', { name: 'Overview' }));

  await waitFor(() => {
    expect(
      screen.queryByRole('link', { name: 'Overview' })
    ).not.toBeInTheDocument();
  });
});

test('mobile closes sheet when overlay backdrop is clicked', async () => {
  const mobileUser = userEvent.setup();
  window.matchMedia = mockMatchMedia([smallScreenQuery]);
  ensureOverlayContainer();

  render(<Basic.Component />);

  const trigger = screen.getByRole('button', { name: 'Toggle navigation' });
  await mobileUser.click(trigger);
  expect(screen.getByRole('link', { name: 'Overview' })).toBeInTheDocument();

  // Dismiss via react-aria's hidden dismiss button (simulates backdrop click)
  const dismissButton = screen.getByRole('button', { name: 'Dismiss' });
  await mobileUser.click(dismissButton);

  await waitFor(() => {
    expect(
      screen.queryByRole('link', { name: 'Overview' })
    ).not.toBeInTheDocument();
  });
});

test('mobile keeps sheet open when branch item is clicked', async () => {
  const mobileUser = userEvent.setup();
  window.matchMedia = mockMatchMedia([smallScreenQuery]);
  ensureOverlayContainer();

  render(<Basic.Component />);

  const trigger = screen.getByRole('button', { name: 'Toggle navigation' });
  await mobileUser.click(trigger);

  // Click a branch item — should NOT close the modal, should open sub-panel
  await mobileUser.click(screen.getByRole('link', { name: 'Management' }));

  expect(linkByText('Users')).toBeInTheDocument();
});

describe('focus when the mobile drawer opens', () => {
  const Drawer = ({
    current,
    header = <Sidebar.Header>Acme</Sidebar.Header>,
    footer,
    ref,
  }: {
    current?: string;
    header?: ReactNode;
    footer?: ReactNode;
    ref?: Ref<HTMLElement>;
  }) => (
    <RouterProvider navigate={() => {}}>
      <MarigoldProvider theme={theme}>
        <Sidebar.Provider>
          <Sidebar.Toggle />
          <Sidebar ref={ref}>
            {header}
            <Sidebar.Nav current={current}>
              <Sidebar.Item href="/overview">Overview</Sidebar.Item>
              <Sidebar.Item href="/analytics">Analytics</Sidebar.Item>
              <Sidebar.Item id="management" textValue="Management">
                Management
                <Sidebar.Item href="/users">Users</Sidebar.Item>
                <Sidebar.Item id="access" textValue="Access">
                  Access
                  <Sidebar.Item href="/roles">Roles</Sidebar.Item>
                </Sidebar.Item>
              </Sidebar.Item>
            </Sidebar.Nav>
            {footer}
          </Sidebar>
        </Sidebar.Provider>
      </MarigoldProvider>
    </RouterProvider>
  );

  const openWithKeyboard = async () => {
    const toggle = screen.getByRole('button', { name: 'Toggle navigation' });
    await user.tab();
    expect(toggle).toHaveFocus();
    await user.keyboard('{Enter}');
    return toggle;
  };

  // Assistive technology sends a bare `click` without pointer or key events.
  const openWithScreenReader = () =>
    fireEvent.click(screen.getByRole('button', { name: 'Toggle navigation' }));

  beforeEach(() => {
    window.matchMedia = mockMatchMedia([smallScreenQuery]);
    ensureOverlayContainer();
  });

  test('moves to the current item', async () => {
    render(<Drawer current="/analytics" />);

    await openWithKeyboard();

    await waitFor(() =>
      expect(screen.getByRole('link', { name: 'Analytics' })).toHaveFocus()
    );
  });

  test('moves to the current item inside an opened branch', async () => {
    render(<Drawer current="/users" />);

    await openWithKeyboard();

    await waitFor(() =>
      expect(screen.getByRole('link', { name: 'Users' })).toHaveFocus()
    );
  });

  test('moves to the close button when no item is current', async () => {
    render(<Drawer />);

    await openWithKeyboard();

    await waitFor(() =>
      expect(
        screen.getByRole('button', { name: 'Close navigation' })
      ).toHaveFocus()
    );
  });

  test('stays on content that focuses itself', async () => {
    render(
      <Drawer
        current="/analytics"
        header={
          <Sidebar.Header>
            <TextField aria-label="Search" autoFocus />
          </Sidebar.Header>
        }
      />
    );

    await openWithKeyboard();

    await waitFor(() =>
      expect(screen.getByRole('textbox', { name: 'Search' })).toHaveFocus()
    );
  });

  test('stays on content that focuses itself when opened by a screen reader', async () => {
    render(
      <Drawer
        current="/analytics"
        header={
          <Sidebar.Header>
            <TextField aria-label="Search" autoFocus />
          </Sidebar.Header>
        }
      />
    );

    openWithScreenReader();

    await waitFor(() =>
      expect(screen.getByRole('textbox', { name: 'Search' })).toHaveFocus()
    );
  });

  test('moves to the current item when opened by a screen reader', async () => {
    render(<Drawer current="/analytics" />);

    openWithScreenReader();

    await waitFor(() =>
      expect(screen.getByRole('link', { name: 'Analytics' })).toHaveFocus()
    );
  });

  test('moves to the visible branch when the current item is nested below it', async () => {
    render(<Drawer current="/roles" />);

    await openWithKeyboard();

    await waitFor(() =>
      expect(screen.getByRole('link', { name: 'Access' })).toHaveFocus()
    );
  });

  test('moves to the close button when the current item cannot take focus', async () => {
    render(
      <Drawer
        footer={
          <Sidebar.Footer>
            <span aria-current="page">Profile</span>
          </Sidebar.Footer>
        }
      />
    );

    await openWithKeyboard();

    await waitFor(() =>
      expect(
        screen.getByRole('button', { name: 'Close navigation' })
      ).toHaveFocus()
    );
  });

  test('does not move focus again when the app re-renders', async () => {
    // An inline `ref` is a new function on every render. The button stands in
    // for an overlay that was opened from the drawer.
    const App = () => (
      <>
        <Drawer current="/analytics" ref={() => {}} />
        <button data-react-aria-top-layer="true">Outside</button>
      </>
    );
    const { rerender } = render(<App />);
    await openWithKeyboard();
    await waitFor(() =>
      expect(screen.getByRole('link', { name: 'Analytics' })).toHaveFocus()
    );
    const outside = screen.getByText('Outside');
    act(() => outside.focus());
    expect(outside).toHaveFocus();

    rerender(<App />);

    expect(outside).toHaveFocus();
  });

  test('forwards the ref to the drawer', async () => {
    const ref = createRef<HTMLElement>();
    render(<Drawer ref={ref} />);

    await openWithKeyboard();

    // The sheet is the named dialog, the ref reaches the `aside` inside it.
    const drawer = await screen.findByRole('dialog', { name: 'Sidebar' });
    expect(ref.current?.tagName).toBe('ASIDE');
    expect(drawer).toContainElement(ref.current);
  });

  test('lets Escape close the drawer after a click on an empty spot', async () => {
    render(<Drawer current="/analytics" />);
    const toggle = await openWithKeyboard();
    const drawer = await screen.findByRole('dialog', { name: 'Sidebar' });
    await waitFor(() =>
      expect(
        within(drawer).getByRole('link', { name: 'Analytics' })
      ).toHaveFocus()
    );

    await user.click(within(drawer).getByText('Acme'));
    await user.keyboard('{Escape}');

    await waitFor(() => expect(drawer).not.toBeInTheDocument());
    await waitFor(() => expect(toggle).toHaveFocus());
  });

  test('lets Escape close the drawer right away and returns to the toggle', async () => {
    render(<Drawer current="/analytics" />);
    const toggle = await openWithKeyboard();
    expect(
      await screen.findByRole('link', { name: 'Analytics' })
    ).toBeInTheDocument();

    await user.keyboard('{Escape}');

    await waitFor(() =>
      expect(
        screen.queryByRole('link', { name: 'Analytics' })
      ).not.toBeInTheDocument()
    );
    await waitFor(() => expect(toggle).toHaveFocus());
  });
});

test('separator renders as divider element', () => {
  render(<Basic.Component />);

  expect(screen.getByRole('separator')).toBeInTheDocument();
});

test('onPress callback fires on item click', async () => {
  const handlePress = vi.fn();
  render(
    <RouterProvider navigate={() => {}}>
      <MarigoldProvider theme={theme}>
        <Sidebar.Provider>
          <Sidebar>
            <Sidebar.Nav>
              <Sidebar.Item href="/home" onPress={handlePress}>
                Home
              </Sidebar.Item>
            </Sidebar.Nav>
          </Sidebar>
        </Sidebar.Provider>
      </MarigoldProvider>
    </RouterProvider>
  );
  const link = screen.getByRole('link', { name: 'Home' });

  await user.click(link);

  expect(handlePress).toHaveBeenCalledOnce();
});

test('branch item onPress fires when clicking branch trigger', async () => {
  const handlePress = vi.fn();
  render(
    <RouterProvider navigate={() => {}}>
      <MarigoldProvider theme={theme}>
        <Sidebar.Provider>
          <Sidebar>
            <Sidebar.Nav>
              <Sidebar.Item
                id="settings"
                textValue="Settings"
                onPress={handlePress}
              >
                Settings
                <Sidebar.Item href="/general">General</Sidebar.Item>
              </Sidebar.Item>
            </Sidebar.Nav>
          </Sidebar>
        </Sidebar.Provider>
      </MarigoldProvider>
    </RouterProvider>
  );
  const settingsTrigger = screen.getByRole('link', { name: /Settings/ });

  await user.click(settingsTrigger);

  expect(handlePress).toHaveBeenCalledOnce();
});

test('nested branches derive href from deepest first leaf', () => {
  render(
    <RouterProvider navigate={() => {}}>
      <MarigoldProvider theme={theme}>
        <Sidebar.Provider>
          <Sidebar>
            <Sidebar.Nav>
              <Sidebar.Item id="outer" textValue="Outer">
                Outer
                <Sidebar.Item id="inner" textValue="Inner">
                  Inner
                  <Sidebar.Item href="/deep-leaf">Deep Leaf</Sidebar.Item>
                </Sidebar.Item>
              </Sidebar.Item>
            </Sidebar.Nav>
          </Sidebar>
        </Sidebar.Provider>
      </MarigoldProvider>
    </RouterProvider>
  );
  const outerLink = screen.getByRole('link', { name: /Outer/ });

  expect(outerLink).toHaveAttribute('href', '/deep-leaf');
});

test('branch without any leaf hrefs renders without href', () => {
  render(
    <RouterProvider navigate={() => {}}>
      <MarigoldProvider theme={theme}>
        <Sidebar.Provider>
          <Sidebar>
            <Sidebar.Nav>
              <Sidebar.Item id="empty-branch" textValue="Empty">
                Empty
                <Sidebar.Item>No href child</Sidebar.Item>
              </Sidebar.Item>
            </Sidebar.Nav>
          </Sidebar>
        </Sidebar.Provider>
      </MarigoldProvider>
    </RouterProvider>
  );
  const trigger = screen.getByRole('button', { name: /Empty/ });

  expect(trigger).not.toHaveAttribute('href');
});

test('group label inside branch renders correctly', () => {
  render(
    <RouterProvider navigate={() => {}}>
      <MarigoldProvider theme={theme}>
        <Sidebar.Provider>
          <Sidebar>
            <Sidebar.Nav>
              <Sidebar.Item id="settings" textValue="Settings">
                Settings
                <Sidebar.GroupLabel>Account</Sidebar.GroupLabel>
                <Sidebar.Item href="/profile" active>
                  Profile
                </Sidebar.Item>
                <Sidebar.Separator />
                <Sidebar.Item href="/security">Security</Sidebar.Item>
              </Sidebar.Item>
            </Sidebar.Nav>
          </Sidebar>
        </Sidebar.Provider>
      </MarigoldProvider>
    </RouterProvider>
  );

  expect(screen.getByText('Account')).toBeInTheDocument();
  expect(screen.getByText('Profile')).toBeInTheDocument();
  expect(screen.getByRole('separator')).toBeInTheDocument();
});

test('switching branches focuses active item in new branch', async () => {
  render(<Complex.Component />);

  await user.click(screen.getByRole('link', { name: 'Tickets' }));
  await screen.findByRole('link', { name: 'My Tickets' });
  await user.click(
    await screen.findByRole('button', { name: /Back to Tickets/ })
  );

  const projectsTrigger = await screen.findByRole('link', { name: 'Projects' });
  await user.click(projectsTrigger);

  // Active item receives focus (not back button) since it has aria-current="page"
  const activeLink = await screen.findByRole('link', { name: 'Active' });
  await vi.advanceTimersByTimeAsync(400);

  expect(closest(activeLink, '[data-position]')).toHaveAttribute(
    'data-position',
    'active'
  );
  expect(activeLink).toHaveFocus();
});

test('item with explicit id uses that id as key', () => {
  render(<Basic.Component />);
  const link = screen.getByRole('link', { name: /Management/ });

  expect(link).toHaveAttribute('data-key', 'management');
});

test('item without explicit id gets auto-generated key', () => {
  render(<Basic.Component />);
  const link = screen.getByRole('link', { name: 'Overview' });

  expect(link).toHaveAttribute('data-key');
  expect(link.getAttribute('data-key')).toMatch(/^item-\d+$/);
});

test('textValue auto-extracted from string children', () => {
  render(
    <RouterProvider navigate={() => {}}>
      <MarigoldProvider theme={theme}>
        <Sidebar.Provider>
          <Sidebar>
            <Sidebar.Nav>
              <Sidebar.Item id="branch">
                My Section
                <Sidebar.Item href="/child" active>
                  Child
                </Sidebar.Item>
              </Sidebar.Item>
            </Sidebar.Nav>
          </Sidebar>
        </Sidebar.Provider>
      </MarigoldProvider>
    </RouterProvider>
  );
  const backButton = screen.getByRole('button', {
    name: /Back to My Section/,
  });

  expect(backButton).toBeInTheDocument();
});

test('direct branch-to-branch switch via active prop change focuses active item', async () => {
  const DirectBranchSwitch = () => {
    const [currentPath, setCurrentPath] = useState('/users');

    return (
      <RouterProvider navigate={() => {}}>
        <MarigoldProvider theme={theme}>
          <button
            data-testid="switch-to-settings"
            onClick={() => setCurrentPath('/general')}
          >
            Go to Settings
          </button>
          <Sidebar.Provider>
            <Sidebar>
              <Sidebar.Nav>
                <Sidebar.Item id="management" textValue="Management">
                  Management
                  <Sidebar.Item href="/users" active={currentPath === '/users'}>
                    Users
                  </Sidebar.Item>
                </Sidebar.Item>
                <Sidebar.Item id="settings" textValue="Settings">
                  Settings
                  <Sidebar.Item
                    href="/general"
                    active={currentPath === '/general'}
                  >
                    General
                  </Sidebar.Item>
                </Sidebar.Item>
              </Sidebar.Nav>
            </Sidebar>
          </Sidebar.Provider>
        </MarigoldProvider>
      </RouterProvider>
    );
  };

  render(<DirectBranchSwitch />);

  // Management panel is active (because /users is active)
  const usersLink = await screen.findByRole('link', { name: 'Users' });
  expect(closest(usersLink, '[data-position]')).toHaveAttribute(
    'data-position',
    'active'
  );

  // Directly switch active branch from management → settings (no root in between)
  await user.click(screen.getByTestId('switch-to-settings'));

  // Settings panel transitions to active (wait for CSS visibility)
  const generalLink = await screen.findByRole('link', { name: 'General' });
  expect(closest(generalLink, '[data-position]')).toHaveAttribute(
    'data-position',
    'active'
  );

  await vi.advanceTimersByTimeAsync(400);
  expect(generalLink).toHaveFocus();
});

test('marker components return null when called directly', () => {
  expect(Sidebar.Item({})).toBeNull();
  expect(Sidebar.Separator()).toBeNull();
  expect(Sidebar.GroupLabel({})).toBeNull();
});

describe('Keyboard Navigation', () => {
  test('ArrowDown moves focus to next item', async () => {
    render(<Basic.Component />);
    const overview = screen.getByRole('link', { name: 'Overview' });
    const analytics = screen.getByRole('link', { name: 'Analytics' });
    overview.focus();

    await user.keyboard('{ArrowDown}');

    expect(analytics).toHaveFocus();
  });

  test('ArrowUp moves focus to previous item', async () => {
    render(<Basic.Component />);
    const overview = screen.getByRole('link', { name: 'Overview' });
    const analytics = screen.getByRole('link', { name: 'Analytics' });
    analytics.focus();

    await user.keyboard('{ArrowUp}');

    expect(overview).toHaveFocus();
  });

  test('ArrowDown wraps from last item to first', async () => {
    render(<Basic.Component />);
    const security = screen.getByRole('link', { name: 'Security' });
    const overview = screen.getByRole('link', { name: 'Overview' });
    security.focus();

    await user.keyboard('{ArrowDown}');

    expect(overview).toHaveFocus();
  });

  test('ArrowUp wraps from first item to last', async () => {
    render(<Basic.Component />);
    const overview = screen.getByRole('link', { name: 'Overview' });
    const security = screen.getByRole('link', { name: 'Security' });
    overview.focus();

    await user.keyboard('{ArrowUp}');

    expect(security).toHaveFocus();
  });

  test('Home key jumps to first item', async () => {
    render(<Basic.Component />);
    const security = screen.getByRole('link', { name: 'Security' });
    const overview = screen.getByRole('link', { name: 'Overview' });
    security.focus();

    await user.keyboard('{Home}');

    expect(overview).toHaveFocus();
  });

  test('End key jumps to last item', async () => {
    render(<Basic.Component />);
    const overview = screen.getByRole('link', { name: 'Overview' });
    const security = screen.getByRole('link', { name: 'Security' });
    overview.focus();

    await user.keyboard('{End}');

    expect(security).toHaveFocus();
  });

  test('separators and group labels are skipped during arrow navigation', async () => {
    render(<Basic.Component />);
    const analytics = screen.getByRole('link', { name: 'Analytics' });
    const management = screen.getByRole('link', { name: /Management/ });
    analytics.focus();

    await user.keyboard('{ArrowDown}');

    expect(management).toHaveFocus();

    const general = screen.getByRole('link', { name: 'General' });
    await user.keyboard('{ArrowDown}');

    expect(general).toHaveFocus();
  });

  test('arrow navigation in sub-panel includes back button', async () => {
    render(<WithActiveBranch.Component />);
    const usersLink = screen.getByRole('link', { name: 'Users' });
    const backButton = screen.getByRole('button', {
      name: /Back to Management/,
    });
    usersLink.focus();

    await user.keyboard('{ArrowUp}');

    expect(backButton).toHaveFocus();

    await user.keyboard('{ArrowDown}');

    expect(usersLink).toHaveFocus();
  });

  test('panel transition focuses active item when one exists (not back button)', async () => {
    const PanelFocusTest = () => {
      const [activePath, setActivePath] = useState<string | null>(null);

      return (
        <RouterProvider navigate={() => {}}>
          <MarigoldProvider theme={theme}>
            <button
              data-testid="activate-child-a"
              onClick={() => setActivePath('/child-a')}
            >
              Activate
            </button>
            <Sidebar.Provider>
              <Sidebar>
                <Sidebar.Nav>
                  <Sidebar.Item id="branch" textValue="Branch">
                    Branch
                    <Sidebar.Item
                      href="/child-a"
                      active={activePath === '/child-a'}
                    >
                      Child A
                    </Sidebar.Item>
                    <Sidebar.Item href="/child-b">Child B</Sidebar.Item>
                  </Sidebar.Item>
                </Sidebar.Nav>
              </Sidebar>
            </Sidebar.Provider>
          </MarigoldProvider>
        </RouterProvider>
      );
    };

    render(<PanelFocusTest />);

    const branchTrigger = screen.getByRole('link', { name: /Branch/ });
    await user.click(branchTrigger);

    // Sub-panel opens (no active child yet) — focus goes to back button
    const backButton = await screen.findByRole('button', {
      name: /Back to Branch/,
    });
    await vi.advanceTimersByTimeAsync(400);
    expect(backButton).toHaveFocus();

    await user.click(backButton);
    await vi.advanceTimersByTimeAsync(400);

    // Activate Child A which will auto-open the branch panel
    await user.click(screen.getByTestId('activate-child-a'));

    const childA = await screen.findByRole('link', { name: 'Child A' });
    await vi.advanceTimersByTimeAsync(400);
    expect(childA).toHaveFocus();
  });

  test('panel transition falls back to back button when no active item', async () => {
    render(
      <RouterProvider navigate={() => {}}>
        <MarigoldProvider theme={theme}>
          <Sidebar.Provider>
            <Sidebar>
              <Sidebar.Nav>
                <Sidebar.Item id="branch" textValue="Branch">
                  Branch
                  <Sidebar.Item href="/child-a">Child A</Sidebar.Item>
                  <Sidebar.Item href="/child-b">Child B</Sidebar.Item>
                </Sidebar.Item>
              </Sidebar.Nav>
            </Sidebar>
          </Sidebar.Provider>
        </MarigoldProvider>
      </RouterProvider>
    );

    // Click branch trigger — no children have active prop
    const branchTrigger = screen.getByRole('link', { name: /Branch/ });
    await user.click(branchTrigger);

    // Focus falls back to back button since no active item exists
    const backButton = await screen.findByRole('button', {
      name: /Back to Branch/,
    });
    await vi.advanceTimersByTimeAsync(400);
    expect(backButton).toHaveFocus();
  });
});

describe('Roving Tabindex', () => {
  test('only one nav item has tabIndex=0 in the active panel', () => {
    render(<Basic.Component />);
    const links = screen.getAllByRole('link');

    const tabbable = links.filter(l => l.tabIndex === 0);
    const nonTabbable = links.filter(l => l.tabIndex === -1);

    expect(tabbable).toHaveLength(1);
    expect(tabbable[0]).toHaveAttribute('aria-current', 'page');
    expect(nonTabbable.length).toBeGreaterThan(0);
  });

  test('arrow key updates which item has tabIndex=0', async () => {
    render(<Basic.Component />);
    const overview = screen.getByRole('link', { name: 'Overview' });
    const analytics = screen.getByRole('link', { name: 'Analytics' });
    overview.focus();

    await user.keyboard('{ArrowDown}');

    expect(analytics).toHaveFocus();
    expect(analytics).toHaveAttribute('tabindex', '0');
    expect(overview).toHaveAttribute('tabindex', '-1');
  });

  test('back button participates in roving tabindex', async () => {
    render(<WithActiveBranch.Component />);
    const backButton = screen.getByRole('button', {
      name: /Back to Management/,
    });
    const usersLink = screen.getByRole('link', { name: 'Users' });
    usersLink.focus();

    await user.keyboard('{ArrowUp}');

    expect(backButton).toHaveFocus();
    expect(backButton).toHaveAttribute('tabindex', '0');
    expect(usersLink).toHaveAttribute('tabindex', '-1');
  });
});

test('the other platform modifier does not toggle the sidebar', async () => {
  render(<Basic.Component />);
  const toggle = screen.getByRole('button', { name: 'Toggle navigation' });

  await user.keyboard(shortcutKeys('b', { other: true }));

  expect(toggle).toHaveAttribute('aria-expanded', 'true');
});

test('the shortcut yields to a field that claims it', async () => {
  render(
    <>
      <Basic.Component />
      {/* Stands in for a rich-text editor that binds ⌘B to "bold". */}
      <input
        aria-label="Editor"
        onKeyDown={e => {
          if (e.key === 'b' && (e.metaKey || e.ctrlKey)) e.preventDefault();
        }}
      />
    </>
  );
  const toggle = screen.getByRole('button', { name: 'Toggle navigation' });

  await user.click(screen.getByRole('textbox', { name: 'Editor' }));
  await user.keyboard(shortcutKeys('b'));

  expect(toggle).toHaveAttribute('aria-expanded', 'true');
});

describe('Sidebar.Nav `current` integration', () => {
  const renderSidebar = (
    current?: string | ((href: string | undefined, key: string) => boolean)
  ) =>
    render(
      <RouterProvider navigate={() => {}}>
        <MarigoldProvider theme={theme}>
          <Sidebar.Provider>
            <Sidebar>
              <Sidebar.Nav current={current}>
                <Sidebar.Item href="/overview">Overview</Sidebar.Item>
                <Sidebar.Item href="/analytics">Analytics</Sidebar.Item>
                <Sidebar.Item id="management" textValue="Management">
                  Management
                  <Sidebar.Item href="/users">Users</Sidebar.Item>
                  <Sidebar.Item href="/teams">Teams</Sidebar.Item>
                </Sidebar.Item>
              </Sidebar.Nav>
            </Sidebar>
          </Sidebar.Provider>
        </MarigoldProvider>
      </RouterProvider>
    );

  test('Sidebar.Nav current prop marks matching leaf as active', () => {
    renderSidebar('/analytics');

    const link = linkByText('Analytics');
    expect(link).toHaveAttribute('aria-current', 'page');
  });

  test('Sidebar.Nav current prop auto-opens branch when descendant matches', async () => {
    render(<WithActiveBranch.Component />);

    // Users link is inside the Management branch panel
    const usersLink = await screen.findByRole('link', { name: 'Users' });
    expect(usersLink).toHaveAttribute('aria-current', 'page');

    expect(closest(usersLink, '[data-position]')).toHaveAttribute(
      'data-position',
      'active'
    );
  });

  test('Sidebar.Nav current prop with predicate function', () => {
    renderSidebar(href => href === '/analytics');

    const link = linkByText('Analytics');
    expect(link).toHaveAttribute('aria-current', 'page');
  });

  test('Sidebar.Nav current prop matches dynamic routes via segment-prefix', async () => {
    renderSidebar('/users/abc-123');

    const usersLink = await screen.findByRole('link', { name: 'Users' });
    expect(usersLink).toHaveAttribute('aria-current', 'page');
  });

  test('Sidebar.Nav explicit `active` prop wins as local override', () => {
    // Explicit active on Overview, current points elsewhere — both should be active.
    render(
      <RouterProvider navigate={() => {}}>
        <MarigoldProvider theme={theme}>
          <Sidebar.Provider>
            <Sidebar>
              <Sidebar.Nav current="/analytics">
                <Sidebar.Item href="/overview" active>
                  Overview
                </Sidebar.Item>
                <Sidebar.Item href="/analytics">Analytics</Sidebar.Item>
              </Sidebar.Nav>
            </Sidebar>
          </Sidebar.Provider>
        </MarigoldProvider>
      </RouterProvider>
    );

    expect(linkByText('Overview')).toHaveAttribute('aria-current', 'page');
    expect(linkByText('Analytics')).toHaveAttribute('aria-current', 'page');
  });

  test('on desktop a branch holding the current page is not marked', async () => {
    renderSidebar('/users');

    // Leave the auto-opened branch so the root level (and its branch row) shows.
    await user.click(await screen.findByRole('button', { name: /Management/ }));

    // The ancestor marker is a mobile drawer feature only.
    expect(
      screen.getByRole('link', { name: 'Management' })
    ).not.toHaveAttribute('aria-current');
  });

  test('in the mobile drawer a branch holding the current page is marked', async () => {
    window.matchMedia = mockMatchMedia([smallScreenQuery]);
    ensureOverlayContainer();

    render(
      <RouterProvider navigate={() => {}}>
        <MarigoldProvider theme={theme}>
          <Sidebar.Provider>
            <Sidebar.Toggle />
            <Sidebar>
              <Sidebar.Nav current="/users">
                <Sidebar.Item href="/overview">Overview</Sidebar.Item>
                <Sidebar.Item id="management" textValue="Management">
                  Management
                  <Sidebar.Item href="/users">Users</Sidebar.Item>
                </Sidebar.Item>
              </Sidebar.Nav>
            </Sidebar>
          </Sidebar.Provider>
        </MarigoldProvider>
      </RouterProvider>
    );

    await user.click(screen.getByRole('button', { name: 'Toggle navigation' }));
    await user.click(await screen.findByRole('button', { name: /Management/ }));

    expect(screen.getByRole('link', { name: 'Management' })).toHaveAttribute(
      'aria-current',
      'true'
    );
    expect(screen.getByRole('link', { name: 'Overview' })).not.toHaveAttribute(
      'aria-current'
    );
  });

  test('Sidebar.Nav without current prop falls back to per-item active', () => {
    render(
      <RouterProvider navigate={() => {}}>
        <MarigoldProvider theme={theme}>
          <Sidebar.Provider>
            <Sidebar>
              <Sidebar.Nav>
                <Sidebar.Item href="/overview" active>
                  Overview
                </Sidebar.Item>
                <Sidebar.Item href="/analytics">Analytics</Sidebar.Item>
              </Sidebar.Nav>
            </Sidebar>
          </Sidebar.Provider>
        </MarigoldProvider>
      </RouterProvider>
    );

    expect(linkByText('Overview')).toHaveAttribute('aria-current', 'page');
    expect(linkByText('Analytics')).not.toHaveAttribute('aria-current');
  });
});

describe('link activation', () => {
  test('an onPress-only item activates with Enter and Space', async () => {
    const handlePress = vi.fn();
    render(
      <RouterProvider navigate={() => {}}>
        <MarigoldProvider theme={theme}>
          <Sidebar.Provider>
            <Sidebar>
              <Sidebar.Nav>
                <Sidebar.Item href="/home">Home</Sidebar.Item>
                <Sidebar.Item onPress={handlePress}>Log out</Sidebar.Item>
              </Sidebar.Nav>
            </Sidebar>
          </Sidebar.Provider>
        </MarigoldProvider>
      </RouterProvider>
    );

    // No href → rendered as <a role="button">, which gets no native
    // keyboard activation from the browser.
    const item = screen.getByRole('button', { name: 'Log out' });
    item.focus();

    await user.keyboard('{Enter}');

    expect(handlePress).toHaveBeenCalledTimes(1);

    await user.keyboard(' ');

    expect(handlePress).toHaveBeenCalledTimes(2);
  });

  test('a modified click leaves navigation to the browser and skips side effects', async () => {
    const navigate = vi.fn();
    render(
      <RouterProvider navigate={navigate}>
        <MarigoldProvider theme={theme}>
          <Sidebar.Provider>
            <Sidebar>
              <Sidebar.Nav>
                <Sidebar.Item id="settings" textValue="Settings">
                  Settings
                  <Sidebar.Item href="/general">General</Sidebar.Item>
                </Sidebar.Item>
              </Sidebar.Nav>
            </Sidebar>
          </Sidebar.Provider>
        </MarigoldProvider>
      </RouterProvider>
    );

    // The branch trigger wraps its text in a span, so query by role (the
    // root panel is active, not inert).
    const trigger = screen.getByRole('link', { name: 'Settings' });
    // Observe (last in the bubble chain) whether anything upstream prevented
    // the browser's default new-tab open; then prevent it ourselves so jsdom
    // does not attempt a real navigation.
    let prevented: boolean | null = null;
    const observe = (e: MouseEvent) => {
      prevented = e.defaultPrevented;
      e.preventDefault();
    };
    document.addEventListener('click', observe);

    await user.keyboard('{Control>}');
    await user.click(trigger);
    await user.keyboard('{/Control}');
    document.removeEventListener('click', observe);

    // The browser owns the click: no client routing, no drill-in.
    expect(prevented).toBe(false);
    expect(navigate).not.toHaveBeenCalled();
    const rootPanel = closest(trigger, '[data-position]');
    expect(rootPanel).toHaveAttribute('data-position', 'active');
  });
});

describe('roving tab stop follows the route', () => {
  const Nav = ({ current }: { current: string }) => (
    <RouterProvider navigate={() => {}}>
      <MarigoldProvider theme={theme}>
        <Sidebar.Provider>
          <Sidebar>
            <Sidebar.Nav current={current}>
              <Sidebar.Item href="/a">A</Sidebar.Item>
              <Sidebar.Item href="/b">B</Sidebar.Item>
              <Sidebar.Item href="/c">C</Sidebar.Item>
            </Sidebar.Nav>
          </Sidebar>
        </Sidebar.Provider>
      </MarigoldProvider>
    </RouterProvider>
  );

  test('an external route change re-syncs the tab stop to the current page', async () => {
    const { rerender } = render(<Nav current="/a" />);
    // The current page is the panel's single tab stop.
    expect(screen.getByRole('link', { name: 'A' })).toHaveAttribute(
      'tabindex',
      '0'
    );

    await user.tab();
    await user.keyboard('{ArrowDown}{ArrowDown}');

    // The user has roved focus down; that item takes over the tab stop.
    expect(screen.getByRole('link', { name: 'C' })).toHaveFocus();
    expect(screen.getByRole('link', { name: 'C' })).toHaveAttribute(
      'tabindex',
      '0'
    );
    expect(screen.getByRole('link', { name: 'A' })).toHaveAttribute(
      'tabindex',
      '-1'
    );

    rerender(<Nav current="/b" />);

    // Navigating elsewhere moves the tab stop to the new current page, not the
    // stale roved item.
    expect(screen.getByRole('link', { name: 'B' })).toHaveAttribute(
      'tabindex',
      '0'
    );
    expect(screen.getByRole('link', { name: 'C' })).toHaveAttribute(
      'tabindex',
      '-1'
    );
  });
});

describe('mobile drawer', () => {
  beforeEach(() => {
    window.matchMedia = mockMatchMedia([smallScreenQuery]);
    ensureOverlayContainer();
  });

  test('is a dialog named by the sidebar label', async () => {
    render(<Basic.Component />);

    await user.click(screen.getByRole('button', { name: 'Toggle navigation' }));

    const drawer = await screen.findByRole('dialog', { name: 'Sidebar' });
    // The dialog carries the name now, the `aside` inside no longer does.
    expect(
      screen.queryByRole('complementary', { name: 'Sidebar' })
    ).not.toBeInTheDocument();
    expect(
      within(drawer).getByRole('navigation', { name: 'App navigation' })
    ).toBeInTheDocument();
    expect(drawer).toContainElement(
      screen.getByRole('button', { name: 'Close navigation' })
    );
  });

  test('⌘B / Ctrl+B closes the open drawer', async () => {
    render(<Basic.Component />);
    const toggle = screen.getByRole('button', { name: 'Toggle navigation' });

    await user.click(toggle);
    await screen.findByRole('dialog', { name: 'Sidebar' });
    await user.keyboard(shortcutKeys('b'));

    await waitFor(() =>
      expect(toggle).toHaveAttribute('aria-expanded', 'false')
    );
    await waitFor(() =>
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    );
  });
});

// Off Apple devices the tooltip names the Control key as the locale labels
// it. The `Win32` platform stands in for Windows, so the test passes on a Mac.
describe('the toggle tooltip off Apple devices', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  test.each([
    { locale: 'de-DE', name: 'Navigation umschalten', tooltip: 'Strg+B' },
    { locale: 'en-US', name: 'Toggle navigation', tooltip: 'Ctrl+B' },
  ])('shows $tooltip in $locale', async ({ locale, name, tooltip }) => {
    vi.spyOn(navigator, 'platform', 'get').mockReturnValue('Win32');
    render(
      <I18nProvider locale={locale}>
        <MarigoldProvider theme={theme}>
          <Sidebar.Provider>
            <Sidebar.Toggle />
          </Sidebar.Provider>
        </MarigoldProvider>
      </I18nProvider>
    );

    await user.tab();
    expect(screen.getByRole('button', { name })).toHaveFocus();
    expect(await screen.findByRole('tooltip')).toHaveTextContent(
      `(${tooltip})`
    );
  });
});
