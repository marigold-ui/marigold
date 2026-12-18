import type { ReactNode } from 'react';
import { useState } from 'react';
import { expect } from 'storybook/test';
import preview from '.storybook/preview';
import { LogOut, Settings, User } from '@marigold/icons';
import { Badge } from '../Badge/Badge';
import { Breadcrumbs } from '../Breadcrumbs/Breadcrumbs';
import { Button } from '../Button/Button';
import { Description } from '../Description/Description';
import { Inline } from '../Inline/Inline';
import { ActionMenu } from '../Menu/ActionMenu';
import { Menu } from '../Menu/Menu';
import { Page } from '../Page/Page';
import { Panel } from '../Panel/Panel';
import { RouterProvider } from '../RouterProvider/RouterProvider';
import { Select } from '../Select/Select';
import { Sidebar } from '../Sidebar/Sidebar';
import { Stack } from '../Stack/Stack';
import { Text } from '../Text/Text';
import { Title } from '../Title/Title';
import { TopNavigation } from '../TopNavigation/TopNavigation';
import { AppShell } from './AppShell';

const meta = preview.meta({
  title: 'Components/AppShell',
  component: AppShell,
  parameters: {
    layout: 'fullscreen',
    surface: false,
  },
});

const pages: Record<string, { label: string; description: string }> = {
  '/dashboard': {
    label: 'Dashboard',
    description: 'An overview of your account activity.',
  },
  '/analytics': {
    label: 'Analytics',
    description: 'Traffic and conversion metrics.',
  },
  '/users': { label: 'Users', description: 'Manage people in your workspace.' },
  '/teams': { label: 'Teams', description: 'Organize people into teams.' },
  '/billing': {
    label: 'Billing',
    description: 'Manage your plan and invoices.',
  },
  '/general': { label: 'General', description: 'Workspace-wide settings.' },
  '/security': {
    label: 'Security',
    description: 'Authentication and access control.',
  },
};

const UserMenu = () => (
  <ActionMenu aria-label="User menu" variant="ghost">
    <Menu.Section title="Account">
      <Menu.Item id="profile" textValue="Profile">
        <User size={16} /> Profile
      </Menu.Item>
      <Menu.Item id="settings" textValue="Settings">
        <Settings size={16} /> Settings
      </Menu.Item>
      <Menu.Item id="sign-out" textValue="Sign out">
        <LogOut size={16} /> Sign out
      </Menu.Item>
    </Menu.Section>
  </ActionMenu>
);

// A long nav group that forces the nav into its scrolling state, so the sticky
// header/footer seams are exercised.
const workspaceSections = Array.from({ length: 40 }, (_, i) => ({
  href: `/section-${i + 1}`,
  label: `Section ${i + 1}`,
}));

// Tall page content so the document scrolls under the sticky TopNavigation
// (which carries an always-on bottom border).
const reportPanels = Array.from({ length: 10 }, (_, i) => i + 1);

const ShellFrame = ({
  pageExtra,
  longNav = false,
  longPage = false,
}: {
  pageExtra?: React.ReactNode;
  longNav?: boolean;
  longPage?: boolean;
}) => {
  const [currentPath, setCurrentPath] = useState('/dashboard');
  // Fall back to a generic page for the synthesized long-nav routes.
  const page = pages[currentPath] ?? {
    label: 'Section',
    description: 'A workspace section.',
  };

  return (
    <RouterProvider navigate={setCurrentPath}>
      <AppShell defaultSidebarOpen>
        <Sidebar>
          <Sidebar.Header>
            <Text weight="bold" fontSize="lg">
              reservix
            </Text>
          </Sidebar.Header>
          <Sidebar.Nav current={currentPath}>
            <Sidebar.Item href="/dashboard">Dashboard</Sidebar.Item>
            <Sidebar.Item href="/analytics">Analytics</Sidebar.Item>
            <Sidebar.Separator />
            <Sidebar.Item id="management" textValue="Management">
              Management
              <Sidebar.Item href="/users">Users</Sidebar.Item>
              <Sidebar.Item href="/teams">Teams</Sidebar.Item>
              <Sidebar.Item href="/billing">Billing</Sidebar.Item>
            </Sidebar.Item>
            <Sidebar.GroupLabel>Settings</Sidebar.GroupLabel>
            <Sidebar.Item href="/general">General</Sidebar.Item>
            <Sidebar.Item href="/security">Security</Sidebar.Item>
            {longNav && [
              <Sidebar.GroupLabel key="workspace-label">
                Workspace
              </Sidebar.GroupLabel>,
              ...workspaceSections.map(section => (
                <Sidebar.Item key={section.href} href={section.href}>
                  {section.label}
                </Sidebar.Item>
              )),
            ]}
          </Sidebar.Nav>
          <Sidebar.Footer>
            <Text fontSize="xs">v1.0.0</Text>
          </Sidebar.Footer>
        </Sidebar>
        <TopNavigation>
          <TopNavigation.Start>
            <Sidebar.Toggle />
          </TopNavigation.Start>
          <TopNavigation.Middle>
            <Breadcrumbs>
              <Breadcrumbs.Item href="/">Home</Breadcrumbs.Item>
              <Breadcrumbs.Item href={currentPath}>
                {page?.label}
              </Breadcrumbs.Item>
            </Breadcrumbs>
          </TopNavigation.Middle>
          <TopNavigation.End>
            <Inline space="related" alignY="center" noWrap>
              <Stack>
                <Inline space="tight" alignY="center" noWrap>
                  <Text size="sm" weight="bold">
                    Jane Doe
                  </Text>
                  <Badge variant="master">Master</Badge>
                </Inline>
                <Text size="xs" variant="muted">
                  Global Entertainment Solutions Inc.
                </Text>
              </Stack>
              <UserMenu />
            </Inline>
          </TopNavigation.End>
        </TopNavigation>
        <Page>
          <Page.Header>
            <Title>{page?.label}</Title>
            <Description>{page?.description}</Description>
            <Button variant="primary">Create</Button>
          </Page.Header>
          <Panel>
            <Panel.Header>
              <Title>Overview</Title>
            </Panel.Header>
            <Panel.Content>
              <Text>
                You are viewing the <strong>{page?.label}</strong> page.
              </Text>
            </Panel.Content>
          </Panel>
          {pageExtra}
          {longPage &&
            reportPanels.map(n => (
              <Panel key={n}>
                <Panel.Header>
                  <Title>Report {n}</Title>
                </Panel.Header>
                <Panel.Content>
                  <Text>
                    Placeholder content so the page is tall enough to scroll
                    under the top navigation.
                  </Text>
                </Panel.Content>
              </Panel>
            ))}
        </Page>
      </AppShell>
    </RouterProvider>
  );
};

export const Basic = meta.story({
  tags: ['component-test'],
  render: () => <ShellFrame />,
});

Basic.test(
  'renders layout areas, labels main, toggles and navigates',
  async ({ canvas, userEvent, step }) => {
    await step('Renders all layout areas', async () => {
      await expect(canvas.getByRole('complementary')).toBeInTheDocument();
      await expect(canvas.getByRole('banner')).toBeInTheDocument();
      await expect(canvas.getByRole('main')).toBeInTheDocument();
    });

    await step('Page renders an h1 from Page.Header', async () => {
      await expect(
        canvas.getByRole('heading', { level: 1, name: 'Dashboard' })
      ).toBeInTheDocument();
    });

    await step('main landmark is labelled by the page title', async () => {
      const main = canvas.getByRole('main');
      const heading = canvas.getByRole('heading', { level: 1 });
      await expect(main).toHaveAttribute('aria-labelledby', heading.id);
    });

    await step('Toggle sidebar collapses and expands', async () => {
      const toggle = canvas.getByRole('button', {
        name: /toggle navigation/i,
      });
      await userEvent.click(toggle);
      await expect(toggle).toHaveAttribute('aria-expanded', 'false');
      await userEvent.click(toggle);
      await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    });

    await step('Navigate via sidebar', async () => {
      await userEvent.click(canvas.getByRole('link', { name: 'Analytics' }));
      await expect(
        canvas.getByRole('heading', { level: 1, name: 'Analytics' })
      ).toBeInTheDocument();
    });
  }
);

Basic.test(
  'skip-link is the first tab stop',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas, userEvent }) => {
    await userEvent.tab();

    await expect(
      canvas.getByRole('link', { name: 'Skip to main content' })
    ).toHaveFocus();
  }
);

Basic.test(
  'skip-link is visually hidden until focused',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas }) => {
    const skipLink = canvas.getByRole('link', { name: 'Skip to main content' });

    await expect(skipLink.getBoundingClientRect().width).toBeLessThanOrEqual(1);
  }
);

Basic.test(
  'skip-link is revealed on focus',
  { parameters: { chromatic: { disableSnapshot: false } } },
  async ({ canvas, userEvent }) => {
    await userEvent.tab();

    await expect(
      canvas
        .getByRole('link', { name: 'Skip to main content' })
        .getBoundingClientRect().width
    ).toBeGreaterThan(1);
  }
);

Basic.test(
  'skip-link moves focus to the main landmark',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas, userEvent }) => {
    await userEvent.tab();
    await userEvent.keyboard('{Enter}');

    await expect(canvas.getByRole('main')).toHaveFocus();
  }
);

Basic.test(
  'main landmark drops the skip-link tabindex once focus leaves it',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas, userEvent }) => {
    await userEvent.tab();
    await userEvent.keyboard('{Enter}');
    await userEvent.tab();

    await expect(canvas.getByRole('main')).not.toHaveAttribute('tabindex');
  }
);

/**
 * Controlled sidebar state via an outer `Sidebar.Provider`. `<AppShell>`
 * detects the provider and passes through instead of creating its own.
 */
export const ControlledSidebar = meta.story({
  tags: ['component-test'],
  render: function Render() {
    const [open, setOpen] = useState(false);
    return (
      <Sidebar.Provider open={open} onOpenChange={setOpen}>
        <ShellFrame />
      </Sidebar.Provider>
    );
  },
});

ControlledSidebar.test(
  'toggle drives the controlled sidebar state',
  async ({ canvas, userEvent, step }) => {
    const toggle = canvas.getByRole('button', { name: /toggle navigation/i });

    await step('Sidebar starts closed (controlled)', async () => {
      await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    });

    await step('Open via toggle drives controlled state', async () => {
      await userEvent.click(toggle);
      await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    });
  }
);

// The `main` grid track is `1fr` (= `minmax(auto, 1fr)`), which lets wide
// content push the column past the viewport unless it can shrink. `<Page>`'s
// `<main>` carries `min-w-0` so the track shrinks and clips overflow instead.
export const WideContentDoesNotOverflow = meta.story({
  tags: ['component-test'],
  render: () => (
    <ShellFrame
      pageExtra={
        <Panel>
          <Panel.Content>
            <Select
              label="Picks"
              name="picks"
              selectionMode="multiple"
              width="full"
              defaultValue={[
                'Lord of the Rings',
                'Star Wars',
                'Star Trek',
                'Firefly',
              ]}
            >
              <Select.Option id="Harry Potter">
                Harry Potter and the Philosopher’s Stone
              </Select.Option>
              <Select.Option id="Lord of the Rings">
                The Lord of the Rings: The Fellowship of the Ring
              </Select.Option>
              <Select.Option id="Star Wars">
                Star Wars: Episode IV – A New Hope
              </Select.Option>
              <Select.Option id="Star Trek">
                Star Trek: The Original Series
              </Select.Option>
              <Select.Option id="Firefly">
                Firefly: The Complete Series
              </Select.Option>
            </Select>
          </Panel.Content>
        </Panel>
      }
    />
  ),
});

WideContentDoesNotOverflow.test(
  'wide content does not push the main column past the viewport',
  async ({ canvas }) => {
    const main = canvas.getByRole('main');
    const grid = main.parentElement!;
    await expect(main.getBoundingClientRect().width).toBeLessThanOrEqual(
      grid.getBoundingClientRect().width
    );
    await expect(grid.scrollWidth).toBeLessThanOrEqual(grid.clientWidth);
  }
);

/**
 * Both scroll axes of the shell at once:
 *
 * - **Sidebar nav** overflows, so the sticky footer shows its scroll-revealed
 *   top seam — a hairline that holds while the list has content below and fades
 *   out as it bottoms out. (The header carries a plain always-on bottom border.)
 * - **Page content** is tall, so the document scrolls under the sticky
 *   `TopNavigation`, which carries its own always-on bottom border.
 *
 * The footer seam is scroll-linked (not autonomous), so intentionally not gated
 * by reduced-motion; in browsers without scroll-driven animations it falls back
 * to an always-on hairline.
 */
export const ScrollingSidebar = meta.story({
  tags: ['component-test'],
  // A behavior test, not a visual one: the seam reveals are scroll-driven and
  // can't be captured in a static Chromatic frame, and the 40-item + 10-panel
  // layout would only add a large, noisy snapshot over what Basic already
  // covers. The assertions below guard the behavior instead.
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => <ShellFrame longNav longPage />,
});

ScrollingSidebar.test(
  'scrolls both axes: nav overflow keeps the footer seam, page scrolls under the top bar',
  async ({ canvas }) => {
    const nav = canvas.getByRole('navigation', { name: /app navigation/i });

    // A long nav in a scroll container, so the sticky header/footer regions are
    // actually exercised (the docs demos never scroll). Asserted
    // viewport-independently: the nav scrolls its own overflow, and the tail of
    // the long list is present.
    await expect(getComputedStyle(nav).overflowY).toBe('auto');
    await expect(
      canvas.getByRole('link', { name: 'Section 40' })
    ).toBeInTheDocument();
    await expect(nav.scrollHeight).toBeGreaterThan(600);

    // The footer shows its seam whenever nav content sits below it — which it
    // does at load (nav rests at the top of an overflowing list). That holds
    // both where scroll-driven animations run (the timeline pins the "content
    // below" keyframe) and in the always-on fallback, so the box-shadow
    // hairline is present here regardless of engine.
    // Anchored on the footer's structural grid slot (owned by the Sidebar.Footer
    // component) rather than a compiled theme class, so a theme-side style rename
    // can't silently break the lookup.
    const footer = canvas
      .getByRole('complementary')
      .querySelector<HTMLElement>('[class*="grid-area:footer"]');
    await expect(footer).not.toBeNull();
    await expect(getComputedStyle(footer!).boxShadow).not.toBe('none');

    // And the page itself is tall enough to scroll under the sticky top bar
    // (which carries an always-on bottom border); the test guards that the
    // story actually exercises page scroll. The last filler panel renders below
    // the fold.
    await expect(canvas.getByText('Report 10')).toBeInTheDocument();
    await expect(document.documentElement.scrollHeight).toBeGreaterThan(
      window.innerHeight
    );
  }
);

// Route focus
// ---------------
const routeLabels: Record<string, string> = {
  '/billing': 'Billing',
  '/team': 'Team members',
  '/audit': 'Audit log',
  '/reports': 'Reports',
};

const RouteFocusFrame = ({
  route,
  routerReady = true,
  navigate,
  children,
}: {
  route: string;
  routerReady?: boolean;
  navigate: (path: string) => void;
  children: ReactNode;
}) => (
  <RouterProvider navigate={navigate}>
    <AppShell routeKey={routerReady ? route : undefined}>
      <Sidebar>
        <Sidebar.Header>
          <Text weight="bold" fontSize="lg">
            reservix
          </Text>
        </Sidebar.Header>
        <Sidebar.Nav current={route} aria-label="Sections">
          {Object.entries(routeLabels).map(([path, label]) => (
            <Sidebar.Item key={path} href={path}>
              {label}
            </Sidebar.Item>
          ))}
        </Sidebar.Nav>
      </Sidebar>
      {children}
    </AppShell>
  </RouterProvider>
);

// The button shows that the next `Tab` after a navigation lands in the page.
const RouteContent = ({ route }: { route: string }) => (
  <Panel>
    <Panel.Content>
      <Text>Route: {route}</Text>
      <Button>Export</Button>
    </Panel.Content>
  </Panel>
);

// One `<Page>` for every route. Only its content changes.
const PersistentPage = ({ route }: { route: string }) => {
  const untitled = route === '/audit';

  return (
    <Page aria-label={untitled ? routeLabels[route] : undefined}>
      {!untitled && (
        <Page.Header>
          <Title>{routeLabels[route]}</Title>
        </Page.Header>
      )}
      <RouteContent route={route} />
    </Page>
  );
};

const TitledScreen = ({ route }: { route: string }) => (
  <Page>
    <Page.Header>
      <Title>{routeLabels[route]}</Title>
    </Page.Header>
    <RouteContent route={route} />
  </Page>
);

const AuditScreen = () => (
  <Page aria-label="Audit log">
    <RouteContent route="/audit" />
  </Page>
);

// Renders no `<Page>` until loaded, like a route guard or a data loader.
// "Reload" remounts the `<Page>` without a navigation.
const ReportsScreen = () => {
  const [loaded, setLoaded] = useState(false);

  if (!loaded) {
    return (
      <div className="p-4 [grid-area:main]">
        <Button onPress={() => setLoaded(true)}>Finish loading</Button>
      </div>
    );
  }

  return (
    <Page>
      <Page.Header>
        <Title>{routeLabels['/reports']}</Title>
        <Button onPress={() => setLoaded(false)}>Reload</Button>
      </Page.Header>
      <RouteContent route="/reports" />
    </Page>
  );
};

// Every route renders its own `<Page>`, which remounts on navigation.
const RouteScreen = ({ route }: { route: string }) => {
  switch (route) {
    case '/audit':
      return <AuditScreen />;
    case '/reports':
      return <ReportsScreen />;
    default:
      return <TitledScreen key={route} route={route} />;
  }
};

/**
 * `routeKey` moves focus to the new page's `<h1>` on every navigation, so
 * screen-reader and keyboard users notice the new screen. Here one `<Page>`
 * stays mounted and only its content changes. "Audit log" has no `<Title>`,
 * so focus falls back to its `<main>`. The initial load leaves focus alone.
 *
 * The focus moves are invisible, so `AppShell.test.tsx` covers them by
 * rendering this story.
 */
export const RouteFocus = meta.story({
  tags: ['component-test'],
  parameters: { chromatic: { disableSnapshot: true } },
  render: function Render() {
    const [route, setRoute] = useState('/billing');

    return (
      <RouteFocusFrame route={route} navigate={setRoute}>
        <PersistentPage route={route} />
      </RouteFocusFrame>
    );
  },
});

/**
 * The same with a `<Page>` per route, which remounts on every navigation. The
 * shell stays mounted, so it still notices the change. "Reports" shows a
 * loading view first, and focus moves once its `<Page>` appears. Its "Reload"
 * remounts the `<Page>` without a navigation, so focus stays put.
 */
export const RouteFocusPagePerRoute = meta.story({
  tags: ['component-test'],
  parameters: { chromatic: { disableSnapshot: true } },
  render: function Render() {
    const [route, setRoute] = useState('/billing');

    return (
      <RouteFocusFrame route={route} navigate={setRoute}>
        <RouteScreen route={route} />
      </RouteFocusFrame>
    );
  },
});

/**
 * A router that does not know the route yet, like the Next.js Pages Router
 * before hydration, passes `undefined` as the `routeKey`. The first key after
 * that is the initial load, so it leaves focus alone. "Router ready" stands in
 * for the router finishing hydration.
 */
export const RouteFocusRouterNotReady = meta.story({
  tags: ['component-test'],
  parameters: { chromatic: { disableSnapshot: true } },
  render: function Render() {
    const [route, setRoute] = useState('/billing');
    const [routerReady, setRouterReady] = useState(false);

    return (
      <RouteFocusFrame
        route={route}
        routerReady={routerReady}
        navigate={setRoute}
      >
        <TopNavigation>
          <TopNavigation.End>
            <Button onPress={() => setRouterReady(true)}>Router ready</Button>
          </TopNavigation.End>
        </TopNavigation>
        <PersistentPage route={route} />
      </RouteFocusFrame>
    );
  },
});
