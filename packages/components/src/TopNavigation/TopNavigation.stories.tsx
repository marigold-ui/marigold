import { I18nProvider } from 'react-aria-components';
import { expect } from 'storybook/test';
import preview from '.storybook/preview';
import {
  EllipsisVertical,
  LayoutDashboard,
  LogOut,
  User,
} from '@marigold/icons';
import { useResponsiveValue } from '@marigold/system';
import { AppShell } from '../AppShell/AppShell';
import { Badge } from '../Badge/Badge';
import { Breadcrumbs } from '../Breadcrumbs/Breadcrumbs';
import { Inline } from '../Inline/Inline';
import { LinkButton } from '../LinkButton';
import { ActionMenu } from '../Menu/ActionMenu';
import { Menu } from '../Menu/Menu';
import { SearchField } from '../SearchField/SearchField';
import { Sidebar } from '../Sidebar/Sidebar';
import { Stack } from '../Stack/Stack';
import { Text } from '../Text/Text';
import { TopNavigation, type TopNavigationProps } from './TopNavigation';

const UserMenu = () => (
  <ActionMenu aria-label="User menu" variant="ghost">
    <Menu.Section title="Account">
      <Menu.Item id="profile" textValue="Profile">
        <User size={16} /> Profile
      </Menu.Item>
      <Menu.Item id="settings" textValue="Settings">
        <EllipsisVertical size={16} /> Settings
      </Menu.Item>
      <Menu.Item id="sign-out" textValue="Sign out">
        <LogOut size={16} /> Sign out
      </Menu.Item>
    </Menu.Section>
  </ActionMenu>
);

const UserSection = () => {
  const showDetails = useResponsiveValue([false, false, true, true, true]);

  return (
    <Inline space={2} alignY="center" noWrap>
      <Stack>
        <Inline space={1} alignY="center" noWrap>
          <Text size="sm" weight="bold">
            {showDetails ? 'Jane Doe' : 'JD'}
          </Text>
          <Badge variant="master">{showDetails ? 'Master' : 'M'}</Badge>
        </Inline>
        {showDetails && (
          <Text size="xs" variant="muted">
            Global Entertainment Solutions Inc.
          </Text>
        )}
      </Stack>
      <UserMenu />
    </Inline>
  );
};

const meta = preview.meta({
  title: 'Components/TopNavigation',
  component: TopNavigation,
  argTypes: {
    sticky: {
      control: { type: 'boolean' },
      description: 'Make the navigation sticky',
    },
  },
  parameters: {
    layout: 'fullscreen',
    surface: false,
  },
});

export const WithSearchField = meta.story({
  render: args => (
    <Sidebar.Provider>
      <TopNavigation {...args}>
        <TopNavigation.Start>
          <Sidebar.Toggle />
        </TopNavigation.Start>
        <TopNavigation.Middle aria-label="SearchField" alignX="center">
          <SearchField placeholder="Search..." />
        </TopNavigation.Middle>
        <TopNavigation.End>
          <UserSection />
        </TopNavigation.End>
      </TopNavigation>
    </Sidebar.Provider>
  ),
});

const Trail = () => (
  <Breadcrumbs>
    <Breadcrumbs.Item href="/">Home</Breadcrumbs.Item>
    <Breadcrumbs.Item href="/events">Events</Breadcrumbs.Item>
    <Breadcrumbs.Item href="/events/summer">Summer</Breadcrumbs.Item>
    <Breadcrumbs.Item href="/events/details">Event Details</Breadcrumbs.Item>
  </Breadcrumbs>
);

const Shell = (args: TopNavigationProps) => (
  <TopNavigation {...args}>
    <TopNavigation.Start>
      <div className="min-h-topbar flex items-center">
        <Sidebar.Toggle />
      </div>
    </TopNavigation.Start>
    <TopNavigation.Middle>
      <div className="w-full min-w-0 max-sm:hidden">
        <Trail />
      </div>
    </TopNavigation.Middle>
    <TopNavigation.End>
      <UserSection />
    </TopNavigation.End>
    <div className="col-span-full min-w-0 pb-2 sm:hidden">
      <Trail />
    </div>
  </TopNavigation>
);

export const WithBreadcrumbs = meta.story({
  tags: ['component-test'],
  render: args => (
    <Sidebar.Provider>
      <div style={{ height: '200vh' }}>
        <Shell {...args} />
        <div style={{ padding: '2rem' }}>
          <Stack space={4}>
            <Text weight="bold" size="xl">
              Summer Festival
            </Text>
            <Text>
              Manage your event details, ticket sales, and attendee information
              from this dashboard.
            </Text>
          </Stack>
        </div>
      </div>
    </Sidebar.Provider>
  ),
});

// Height of `--spacing-topbar`, measured on a probe so the check does not
// depend on the token's unit.
const topbarHeight = () => {
  const probe = document.createElement('div');
  probe.className = 'h-topbar';
  document.body.append(probe);
  const height = probe.getBoundingClientRect().height;
  probe.remove();
  return height;
};

// Regression guard for DST-2035: `Shell` puts a full-height (`min-h-topbar`)
// wrapper in the start slot. The bar's bottom line must sit inside
// `--spacing-topbar`, not add to it, or a SidebarRail
// (`100dvh - --spacing-topbar`) leaves the page 1px taller than the viewport.
WithBreadcrumbs.test(
  'stays --spacing-topbar tall with full-height content',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas }) => {
    const bar = canvas.getByRole('banner');

    await expect(bar.getBoundingClientRect().height).toBe(topbarHeight());
  }
);

// Forced-colors mode (Windows High Contrast) drops every `box-shadow`, but
// keeps borders in a system colour. The line has to be a border to survive.
WithBreadcrumbs.test(
  'draws the bottom line as a border, so it stays visible in forced-colors mode',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas }) => {
    const bar = canvas.getByRole('banner');
    const line = getComputedStyle(bar, '::after');

    await expect(line.borderBottomWidth).toBe('1px');
    await expect(line.borderBottomStyle).toBe('solid');
    await expect(line.position).toBe('absolute');
    await expect(getComputedStyle(bar).boxShadow).toBe('none');
  }
);

// The line is absolutely positioned, so a non-sticky bar must still be its
// containing block, or the line would land at the bottom of the page.
WithBreadcrumbs.test(
  'keeps the bottom line on the bar when it is not sticky',
  {
    parameters: { chromatic: { disableSnapshot: true } },
    args: { sticky: false },
  },
  async ({ canvas }) => {
    const bar = canvas.getByRole('banner');

    await expect(getComputedStyle(bar).position).toBe('relative');
  }
);

export const WithSidebarRail = meta.story({
  tags: ['component-test'],
  parameters: { layout: 'fullscreen' },
  render: args => (
    <AppShell>
      <Sidebar>
        <Sidebar.Rail>
          <Sidebar.RailItem icon={<LayoutDashboard />} href="#overview">
            Overview
          </Sidebar.RailItem>
        </Sidebar.Rail>
      </Sidebar>
      <Shell {...args} />
    </AppShell>
  ),
});

// The symptom DST-2035 was filed for: the rail is the viewport minus
// `--spacing-topbar` tall, so a bar that grows by its line makes the page
// scroll by 1px.
WithSidebarRail.test(
  'keeps a page with a SidebarRail and short content from scrolling',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas }) => {
    const bar = canvas.getByRole('banner');

    await expect(document.documentElement.scrollHeight).toBeLessThanOrEqual(
      document.documentElement.clientHeight
    );
    await expect(bar.getBoundingClientRect().height).toBe(topbarHeight());
  }
);

export const OverflowSmallScreen = meta.story({
  tags: ['component-test'],
  globals: {
    viewport: { value: 'extraSmallScreen' },
  },
  parameters: { chromatic: { viewports: [320] } },
  render: args => (
    <Sidebar.Provider>
      <Shell {...args} />
    </Sidebar.Provider>
  ),
});

OverflowSmallScreen.test(
  'keeps the trail readable at 320px without overflowing',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas, canvasElement }) => {
    await expect(canvasElement.scrollWidth).toBeLessThanOrEqual(
      canvasElement.clientWidth
    );

    const list = canvas.getByRole('list');
    await expect(list.scrollWidth).toBeLessThanOrEqual(list.clientWidth);

    const current = canvas.getByRole('link', { name: 'Event Details' });
    await expect(current.scrollWidth).toBeLessThanOrEqual(current.clientWidth);

    for (const link of canvas.getAllByRole('link')) {
      await expect(link.scrollWidth).toBeLessThanOrEqual(link.clientWidth);
    }
  }
);

export const TrailInStartLinkInMiddle = meta.story({
  tags: ['component-test'],
  render: args => (
    <Sidebar.Provider>
      {/* A bar narrower than trail, link and user section together. */}
      <div style={{ width: 720 }}>
        <TopNavigation {...args}>
          <TopNavigation.Start>
            <div className="min-h-topbar flex items-center">
              <Sidebar.Toggle />
            </div>
            <div className="w-full min-w-0">
              <Breadcrumbs>
                <Breadcrumbs.Item href="/organisation">
                  Organisation
                </Breadcrumbs.Item>
                <Breadcrumbs.Item href="/organisation/users">
                  Users
                </Breadcrumbs.Item>
                <Breadcrumbs.Item href="/organisation/users/headliner">
                  Chip &apos;Headliner&apos; Patterson
                </Breadcrumbs.Item>
              </Breadcrumbs>
            </div>
          </TopNavigation.Start>
          <TopNavigation.Middle aria-label="Pattern" alignX="right">
            <LinkButton variant="ghost" size="small" href="/patterns/app-frame">
              App Frame Pattern
            </LinkButton>
          </TopNavigation.Middle>
          <TopNavigation.End>
            <UserSection />
          </TopNavigation.End>
        </TopNavigation>
      </div>
    </Sidebar.Provider>
  ),
});

TrailInStartLinkInMiddle.test(
  'keeps the middle content clear of the start content',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas }) => {
    const middle = canvas.getByRole('navigation', { name: 'Pattern' });
    const link = canvas.getByRole('link', { name: 'App Frame Pattern' });
    const start = canvas.getByRole('banner').firstElementChild!;

    const middleBox = middle.getBoundingClientRect();
    const linkBox = link.getBoundingClientRect();

    await expect(middleBox.width).toBeGreaterThanOrEqual(linkBox.width);
    await expect(linkBox.left).toBeGreaterThanOrEqual(
      start.getBoundingClientRect().right
    );
  }
);

export const LongTrailInMiddle = meta.story({
  tags: ['component-test'],
  render: args => (
    // English, so the collapse button's label is stable on any runner locale.
    <I18nProvider locale="en-US">
      <Sidebar.Provider>
        {/* A bar narrower than the full trail. */}
        <div style={{ width: 720 }}>
          <TopNavigation {...args}>
            <TopNavigation.Start>
              <div className="min-h-topbar flex items-center">
                <Sidebar.Toggle />
              </div>
            </TopNavigation.Start>
            <TopNavigation.Middle aria-label="Breadcrumbs">
              <div className="w-full min-w-0">
                <Breadcrumbs>
                  <Breadcrumbs.Item href="/">Home</Breadcrumbs.Item>
                  <Breadcrumbs.Item href="/organisation">
                    Organisation settings
                  </Breadcrumbs.Item>
                  <Breadcrumbs.Item href="/organisation/users">
                    Users and permissions
                  </Breadcrumbs.Item>
                  <Breadcrumbs.Item href="/organisation/users/headliner">
                    Chip &apos;Headliner&apos; Patterson
                  </Breadcrumbs.Item>
                </Breadcrumbs>
              </div>
            </TopNavigation.Middle>
            <TopNavigation.End>
              <UserSection />
            </TopNavigation.End>
          </TopNavigation>
        </div>
      </Sidebar.Provider>
    </I18nProvider>
  ),
});

LongTrailInMiddle.test(
  'shortens a long trail in the middle instead of overflowing the bar',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas }) => {
    const header = canvas.getByRole('banner');
    const list = canvas.getByRole('list');

    await expect(header.scrollWidth).toBeLessThanOrEqual(header.clientWidth);
    await expect(list.scrollWidth).toBeLessThanOrEqual(list.clientWidth);
    await expect(
      await canvas.findByRole('button', {
        name: 'These breadcrumbs are hidden',
      })
    ).toBeVisible();
  }
);

export const WithoutMiddle = meta.story({
  render: args => (
    <Sidebar.Provider>
      <TopNavigation {...args}>
        <TopNavigation.Start>
          <Sidebar.Toggle />
        </TopNavigation.Start>
        <TopNavigation.End>
          <UserSection />
        </TopNavigation.End>
      </TopNavigation>
    </Sidebar.Provider>
  ),
});
