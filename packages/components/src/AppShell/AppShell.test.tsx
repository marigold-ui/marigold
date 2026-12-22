/* eslint-disable testing-library/no-node-access */
import { render, screen, waitFor } from '@testing-library/react';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import { StrictMode } from 'react';
import {
  mockMatchMedia,
  renderWithOverlay,
  smallScreenQuery,
} from '../test.utils';
import {
  Basic,
  RouteFocus,
  RouteFocusPagePerRoute,
  RouteFocusRouterNotReady,
} from './AppShell.stories';

describe('AppShell', () => {
  test('renders sidebar, header, and main landmarks', () => {
    render(<Basic.Component />);

    expect(screen.getByRole('complementary')).toBeInTheDocument();
    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByRole('main')).toBeInTheDocument();
  });

  test('applies the grid layout to the container', () => {
    render(<Basic.Component />);

    const container = screen.getByRole('main').parentElement;

    expect(container).toHaveClass('grid');
  });

  test('does not create an interior scroll container on main', () => {
    render(<Basic.Component />);

    // Scroll lives on the document; main must not scroll.
    expect(screen.getByRole('main')).not.toHaveClass('overflow-y-auto');
  });

  test('points the skip-link at the main landmark', () => {
    render(<Basic.Component />);

    const skipLink = screen.getByRole('link', { name: 'Skip to main content' });

    expect(skipLink).toHaveAttribute('href', `#${screen.getByRole('main').id}`);
  });

  test('leaves the main landmark out of the focus order until the skip-link is used', () => {
    render(<Basic.Component />);

    expect(screen.getByRole('main')).not.toHaveAttribute('tabindex');
  });

  test('absorbs Sidebar.Provider so the toggle is wired without extra setup', () => {
    render(<Basic.Component />);

    const toggle = screen.getByRole('button', { name: /toggle navigation/i });

    expect(toggle).toHaveAttribute('aria-expanded', 'true');
  });
});

describe('AppShell route focus', () => {
  // StrictMode runs mount effects twice, which is where a first-load guard
  // breaks. RTL's default render does not, so these tests wrap it.
  test.each([
    ['one persistent page', RouteFocus],
    ['a page per route', RouteFocusPagePerRoute],
  ])('does not move focus on the initial load with %s', (_, Story) => {
    render(
      <StrictMode>
        <Story.Component />
      </StrictMode>
    );

    expect(document.body).toHaveFocus();
  });

  test('does not move focus when the router becomes ready, only on the next navigation', async () => {
    const user = userEvent.setup();
    render(
      <StrictMode>
        <RouteFocusRouterNotReady.Component />
      </StrictMode>
    );
    const routerReady = screen.getByRole('button', { name: 'Router ready' });

    await user.click(routerReady);

    expect(routerReady).toHaveFocus();

    await user.click(screen.getByRole('link', { name: 'Team members' }));

    expect(
      screen.getByRole('heading', { level: 1, name: 'Team members' })
    ).toHaveFocus();
  });

  test('moves focus to the new page heading on navigation', async () => {
    const user = userEvent.setup();
    render(<RouteFocus.Component />);

    await user.click(screen.getByRole('link', { name: 'Team members' }));

    const heading = screen.getByRole('heading', {
      level: 1,
      name: 'Team members',
    });
    expect(heading).toHaveFocus();
    expect(heading).toHaveAttribute('tabindex', '-1');
  });

  test('moves focus when each route renders its own page', async () => {
    const user = userEvent.setup();
    render(
      <StrictMode>
        <RouteFocusPagePerRoute.Component />
      </StrictMode>
    );

    await user.click(screen.getByRole('link', { name: 'Team members' }));

    expect(
      screen.getByRole('heading', { level: 1, name: 'Team members' })
    ).toHaveFocus();
  });

  test('falls back to the main landmark on a page without a title', async () => {
    const user = userEvent.setup();
    render(<RouteFocusPagePerRoute.Component />);

    await user.click(screen.getByRole('link', { name: 'Audit log' }));

    const main = screen.getByRole('main', { name: 'Audit log' });
    expect(main).toHaveFocus();
    expect(main).toHaveAttribute('tabindex', '-1');
  });

  test('removes the fallback tabindex once a later route has a heading', async () => {
    const user = userEvent.setup();
    render(<RouteFocus.Component />);

    await user.click(screen.getByRole('link', { name: 'Audit log' }));
    expect(screen.getByRole('main')).toHaveAttribute('tabindex', '-1');

    await user.click(screen.getByRole('link', { name: 'Billing' }));
    expect(
      screen.getByRole('heading', { level: 1, name: 'Billing' })
    ).toHaveFocus();
    expect(screen.getByRole('main')).not.toHaveAttribute('tabindex');
  });

  test('moves focus once a page appears after a loading view', async () => {
    const user = userEvent.setup();
    render(<RouteFocusPagePerRoute.Component />);

    await user.click(screen.getByRole('link', { name: 'Reports' }));
    await user.click(screen.getByRole('button', { name: 'Finish loading' }));

    expect(
      screen.getByRole('heading', { level: 1, name: 'Reports' })
    ).toHaveFocus();
  });

  test('leaves focus alone when a page remounts without a navigation', async () => {
    const user = userEvent.setup();
    render(<RouteFocusPagePerRoute.Component />);
    await user.click(screen.getByRole('link', { name: 'Reports' }));
    await user.click(screen.getByRole('button', { name: 'Finish loading' }));

    await user.click(screen.getByRole('button', { name: 'Reload' }));
    await user.click(screen.getByRole('button', { name: 'Finish loading' }));

    // The pressed button unmounts, so focus falls back to <body>.
    expect(document.body).toHaveFocus();
  });

  test('leaves focus alone without a routeKey', async () => {
    const user = userEvent.setup();
    render(<Basic.Component />);
    const link = screen.getByRole('link', { name: 'Analytics' });

    await user.click(link);

    expect(link).toHaveFocus();
  });

  describe('from the mobile drawer', () => {
    const originalMatchMedia = window.matchMedia;

    beforeEach(() => {
      window.matchMedia = mockMatchMedia([smallScreenQuery]);
    });

    afterEach(() => {
      window.matchMedia = originalMatchMedia;
    });

    test.each([
      [
        'a click',
        (user: UserEvent) =>
          user.click(screen.getByRole('link', { name: 'Team members' })),
      ],
      [
        'the keyboard',
        (user: UserEvent) => {
          screen.getByRole('link', { name: 'Team members' }).focus();
          return user.keyboard('{Enter}');
        },
      ],
    ])(
      'moves focus to the new page heading after following a link with %s',
      async (_, follow) => {
        const user = userEvent.setup();
        renderWithOverlay(<RouteFocus.Component />);
        await user.click(
          screen.getByRole('button', { name: 'Toggle navigation' })
        );

        await follow(user);

        // Closing the drawer restores focus to its toggle, so check once it is gone.
        await waitFor(() => {
          expect(
            screen.queryByRole('link', { name: 'Team members' })
          ).not.toBeInTheDocument();
        });
        expect(
          screen.getByRole('heading', { level: 1, name: 'Team members' })
        ).toHaveFocus();
      }
    );
  });
});
