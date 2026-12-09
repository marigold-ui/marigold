import { useEffect, useState } from 'react';
import { expect } from 'storybook/test';
import preview from '.storybook/preview';
import { Copy, Download, Pencil, Trash2 } from '@marigold/icons';
import { AppShell } from '../AppShell/AppShell';
import { Breadcrumbs } from '../Breadcrumbs/Breadcrumbs';
import { Button } from '../Button/Button';
import { ButtonGroup } from '../ButtonGroup/ButtonGroup';
import { Description } from '../Description/Description';
import { Inline } from '../Inline/Inline';
import { LinkButton } from '../LinkButton/LinkButton';
import { ActionMenu } from '../Menu/ActionMenu';
import { Panel } from '../Panel/Panel';
import { RouterProvider } from '../RouterProvider/RouterProvider';
import { Sidebar } from '../Sidebar/Sidebar';
import { Stack } from '../Stack/Stack';
import { Text } from '../Text/Text';
import { Title } from '../Title/Title';
import { TopNavigation } from '../TopNavigation/TopNavigation';
import { Page } from './Page';
import { usePageFocus } from './usePageFocus';

const meta = preview.meta({
  title: 'Components/Page',
  component: Page,
  parameters: {
    layout: 'fullscreen',
    surface: false,
  },
  argTypes: {
    space: {
      control: { type: 'select' },
      options: ['collapsed', 'tight', 'related', 'regular', 'group', 'section'],
      description: 'Vertical rhythm between the page header and the sections.',
    },
  },
  args: {
    children: undefined,
  } as const,
});

export const Basic = meta.story({
  tags: ['component-test'],
  render: args => (
    <Page {...args}>
      <Page.Header>
        <Title>Billing</Title>
        <Description>Manage your plan and invoices.</Description>
        <Button variant="primary">Upgrade plan</Button>
      </Page.Header>
      <Panel>
        <Panel.Header>
          <Title>Current plan</Title>
          <Description>You are on the Team plan.</Description>
        </Panel.Header>
        <Panel.Content>
          <Text>Renews on the 1st of every month.</Text>
        </Panel.Content>
      </Panel>
    </Page>
  ),
});

Basic.test(
  'Names the main landmark with the page title',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas }) => {
    const main = canvas.getByRole('main');
    const h1 = canvas.getByRole('heading', { level: 1, name: 'Billing' });

    await expect(main).toHaveAttribute('aria-labelledby', h1.id);
  }
);

Basic.test(
  'Renders the header content and the heading outline below it',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas }) => {
    // Page.Header title is the page h1; Panel.Header title is h2.
    await expect(
      canvas.getByRole('heading', { level: 2, name: 'Current plan' })
    ).toBeInTheDocument();

    // Description renders as a paragraph.
    await expect(
      canvas.getByText('Manage your plan and invoices.').tagName
    ).toBe('P');

    // Primary page action is a slot-aware Button.
    await expect(
      canvas.getByRole('button', { name: 'Upgrade plan' })
    ).toBeInTheDocument();
  }
);

// With `leading-none` the lines of a wrapping title or description touch.
Basic.test(
  'Gives the title and description room between wrapped lines',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas }) => {
    const title = canvas.getByRole('heading', { level: 1, name: 'Billing' });
    const description = canvas.getByText('Manage your plan and invoices.');

    for (const el of [title, description]) {
      const style = getComputedStyle(el);
      await expect(parseFloat(style.lineHeight)).toBeGreaterThan(
        parseFloat(style.fontSize)
      );
    }
  }
);

// The taller line heights must not widen the gap between a single-line title
// and description. Measured between the text, without the half-leading.
Basic.test(
  'Keeps a 4px gap between the title text and the description text',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas }) => {
    const title = canvas.getByRole('heading', { level: 1, name: 'Billing' });
    const description = canvas.getByText('Manage your plan and invoices.');

    const halfLeading = (el: HTMLElement) => {
      const style = getComputedStyle(el);
      return (parseFloat(style.lineHeight) - parseFloat(style.fontSize)) / 2;
    };
    const titleTextBottom =
      title.getBoundingClientRect().bottom - halfLeading(title);
    const descriptionTextTop =
      description.getBoundingClientRect().top + halfLeading(description);

    await expect(descriptionTextTop - titleTextBottom).toBeCloseTo(4, 0);
  }
);

/**
 * `<Page.Header>` accepts the same action components as `<Panel.Header>`.
 * Wrap the actions in a `<ButtonGroup>` whenever the header holds more than
 * one — two buttons, or a button beside an overflow `<ActionMenu>`. A lone
 * action needs no group and sits in the header on its own.
 *
 * Pick the element by what the action does. An action that acts in place is a
 * `<Button variant="primary">` (a `<button>`). An action that navigates,
 * like a "Create" that opens a new page, is a `<LinkButton variant="primary">`
 * (an `<a>`) that looks identical but behaves like a link. This story shows the
 * common arrangements.
 *
 * Each example is its own `<Page>`, so the canvas intentionally renders several
 * `<main>` landmarks. The duplicate-main accessibility rule is turned off for
 * this showcase only.
 */
export const Actions = meta.story({
  tags: ['component-test'],
  parameters: {
    a11y: {
      config: {
        rules: [{ id: 'landmark-no-duplicate-main', enabled: false }],
      },
    },
  },
  render: () => (
    <Stack space="section">
      {/* No actions */}
      <Page>
        <Page.Header>
          <Title>No actions</Title>
          <Description>A header with only a title and description.</Description>
        </Page.Header>
      </Page>

      {/* A single primary button that acts in place (renders a <button>) */}
      <Page>
        <Page.Header>
          <Title>Single primary action</Title>
          <Description>The page's primary call to action.</Description>
          <Button variant="primary">Upgrade plan</Button>
        </Page.Header>
      </Page>

      {/* A navigating primary action (renders an <a>, styled the same) */}
      <Page>
        <Page.Header>
          <Title>Navigating primary action</Title>
          <Description>A "Create" action that opens its own page.</Description>
          <LinkButton variant="primary" href="/events/new">
            Create event
          </LinkButton>
        </Page.Header>
      </Page>

      {/* Two buttons, one of them primary, grouped in a ButtonGroup */}
      <Page>
        <Page.Header>
          <Title>Primary and secondary</Title>
          <Description>Group multiple buttons in a ButtonGroup.</Description>
          <ButtonGroup aria-label="Plan actions">
            <Button variant="primary">Upgrade plan</Button>
            <Button variant="secondary">Compare plans</Button>
          </ButtonGroup>
        </Page.Header>
      </Page>

      {/* An overflow menu on its own */}
      <Page>
        <Page.Header>
          <Title>Overflow menu</Title>
          <Description>Collect actions in an ActionMenu.</Description>
          <ActionMenu size="icon" aria-label="Plan actions">
            <ActionMenu.Item id="edit">
              <Pencil />
              Edit plan
            </ActionMenu.Item>
            <ActionMenu.Item id="duplicate">
              <Copy />
              Duplicate plan
            </ActionMenu.Item>
            <ActionMenu.Item id="export">
              <Download />
              Export invoices
            </ActionMenu.Item>
            <ActionMenu.Item id="cancel" variant="destructive">
              <Trash2 />
              Cancel plan
            </ActionMenu.Item>
          </ActionMenu>
        </Page.Header>
      </Page>

      {/* A primary button with an overflow menu to its right */}
      <Page>
        <Page.Header>
          <Title>Primary action with overflow</Title>
          <Description>A button beside an overflow menu.</Description>
          <ButtonGroup aria-label="Plan actions">
            <Button variant="primary">Upgrade plan</Button>
            <ActionMenu size="icon" aria-label="More plan actions">
              <ActionMenu.Item id="duplicate">
                <Copy />
                Duplicate plan
              </ActionMenu.Item>
              <ActionMenu.Item id="export">
                <Download />
                Export invoices
              </ActionMenu.Item>
              <ActionMenu.Item id="cancel" variant="destructive">
                <Trash2 />
                Cancel plan
              </ActionMenu.Item>
            </ActionMenu>
          </ButtonGroup>
        </Page.Header>
      </Page>
    </Stack>
  ),
});

Actions.test(
  'Renders each action arrangement in the header',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas }) => {
    // The no-actions header renders with just its heading.
    await expect(
      canvas.getByRole('heading', { level: 1, name: 'No actions' })
    ).toBeInTheDocument();

    // The primary action appears in the single, grouped, and overflow examples.
    await expect(
      canvas.getAllByRole('button', { name: 'Upgrade plan' })
    ).toHaveLength(3);

    // The secondary button renders alongside the primary inside the group.
    await expect(
      canvas.getByRole('button', { name: 'Compare plans' })
    ).toBeInTheDocument();

    // Each overflow menu renders as its own trigger button.
    await expect(
      canvas.getByRole('button', { name: 'Plan actions' })
    ).toBeInTheDocument();
    await expect(
      canvas.getByRole('button', { name: 'More plan actions' })
    ).toBeInTheDocument();
  }
);

Actions.test(
  'Renders a navigating primary action as a real link',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas }) => {
    const createLink = canvas.getByRole('link', { name: 'Create event' });

    // The navigating primary is an <a>, not a button.
    await expect(createLink.tagName).toBe('A');
    await expect(createLink).toHaveAttribute('href', '/events/new');
  }
);

Actions.test(
  'Keeps a gap between the description and the actions',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvasElement }) => {
    // Select the actions cell structurally: `LinkButton` takes the slot's
    // className but not its `data-grid-area` marker.
    const actionsCell =
      ':scope > :not([data-grid-area="title"]):not([data-grid-area="description"])';
    const headers = canvasElement.querySelectorAll('[data-page-header]');
    const withActions = [...headers].filter(header =>
      header.querySelector(actionsCell)
    );
    await expect(withActions).toHaveLength(5);

    for (const header of withActions) {
      const description = header
        .querySelector('[data-grid-area="description"]')!
        .getBoundingClientRect();
      const actions = header
        .querySelector(actionsCell)!
        .getBoundingClientRect();

      await expect(actions.left - description.right).toBeGreaterThanOrEqual(16);
    }
  }
);

const HEADER_ACTIONS = {
  'No action': null,
  'Primary button': <Button variant="primary">Upgrade plan</Button>,
  'Link button': (
    <LinkButton variant="primary" href="/events/new">
      Create event
    </LinkButton>
  ),
  'Button group': (
    <ButtonGroup aria-label="Plan actions">
      <Button variant="primary">Upgrade plan</Button>
      <Button variant="secondary">Compare plans</Button>
    </ButtonGroup>
  ),
  'Overflow menu': (
    <ActionMenu size="icon" aria-label="Plan actions">
      <ActionMenu.Item id="edit">Edit plan</ActionMenu.Item>
    </ActionMenu>
  ),
  'Primary with overflow': (
    <ButtonGroup aria-label="Plan actions">
      <Button variant="primary">Upgrade plan</Button>
      <ActionMenu size="icon" aria-label="More plan actions">
        <ActionMenu.Item id="export">Export invoices</ActionMenu.Item>
      </ActionMenu>
    </ButtonGroup>
  ),
};

/**
 * Every header configuration side by side: a title on its own and a title
 * with a description, each paired with every kind of action. Kept as a visual
 * regression guard, so a layout change that only breaks one combination still
 * shows up in a snapshot.
 */
export const HeaderConfigurations = meta.story({
  tags: ['component-test'],
  parameters: {
    a11y: {
      config: {
        rules: [{ id: 'landmark-no-duplicate-main', enabled: false }],
      },
    },
  },
  render: () => (
    <Stack space="section">
      {Object.entries(HEADER_ACTIONS).flatMap(([name, action]) =>
        [false, true].map(withDescription => (
          <Page key={`${name}-${withDescription}`}>
            <Page.Header>
              <Title>
                {name}
                {withDescription ? ' with description' : ''}
              </Title>
              {withDescription && (
                <Description>Manage your plan and invoices.</Description>
              )}
              {action}
            </Page.Header>
          </Page>
        ))
      )}
    </Stack>
  ),
});

HeaderConfigurations.test(
  'Centers the title on the actions when there is no description',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvasElement }) => {
    const headers = [
      ...canvasElement.querySelectorAll('[data-page-header]'),
    ].filter(
      header =>
        !header.querySelector('[data-grid-area="description"]') &&
        header.children.length > 1
    );
    await expect(headers).toHaveLength(5);

    const center = (rect: DOMRect) => rect.top + rect.height / 2;
    for (const header of headers) {
      const [title, actions] = [...header.children].map(el =>
        el.getBoundingClientRect()
      );

      await expect(Math.abs(center(title) - center(actions))).toBeLessThan(1);
    }
  }
);

HeaderConfigurations.test(
  'Centers the actions on the title and description together',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvasElement }) => {
    const headers = [
      ...canvasElement.querySelectorAll('[data-page-header]'),
    ].filter(
      header =>
        header.querySelector('[data-grid-area="description"]') &&
        header.children.length > 2
    );
    await expect(headers).toHaveLength(5);

    for (const header of headers) {
      const [title, description, actions] = [...header.children].map(el =>
        el.getBoundingClientRect()
      );

      // The description sits right below the title, with only its own margin.
      const descriptionMargin = parseFloat(
        getComputedStyle(header.children[1]).marginTop
      );
      await expect(description.top - title.bottom).toBeLessThanOrEqual(
        descriptionMargin + 0.5
      );
      await expect(
        Math.abs(
          (title.top + description.bottom) / 2 -
            (actions.top + actions.height / 2)
        )
      ).toBeLessThan(1);
    }
  }
);

/**
 * Use the optional `<Page.Content>` wrapper when the rhythm between sections
 * should differ from the header-to-content gap.
 */
export const WithContent = meta.story({
  render: args => (
    <Page {...args}>
      <Page.Header>
        <Title>Settings</Title>
        <Description>Workspace-wide configuration.</Description>
      </Page.Header>
      <Page.Content space="regular">
        <Panel>
          <Panel.Header>
            <Title>Profile</Title>
          </Panel.Header>
          <Panel.Content>
            <Text>Profile settings.</Text>
          </Panel.Content>
        </Panel>
        <Panel>
          <Panel.Header>
            <Title>Security</Title>
          </Panel.Header>
          <Panel.Content>
            <Text>Security settings.</Text>
          </Panel.Content>
        </Panel>
      </Page.Content>
    </Page>
  ),
});

/**
 * A page that has only a title, with no description or actions, can skip
 * `<Page.Header>` and drop a bare `<Title>` directly inside `<Page>`. The title
 * still becomes the page `<h1>` and names the `<main>` landmark, exactly as it
 * does inside the header. As soon as the page needs a description or actions,
 * reach for `<Page.Header>` so it can arrange them in the grid.
 */
export const TitleOnly = meta.story({
  tags: ['component-test'],
  render: () => (
    <Page>
      <Title>Reports</Title>
      <Panel>
        <Panel.Header>
          <Title>Summary</Title>
        </Panel.Header>
        <Panel.Content>
          <Text>No page header on this screen.</Text>
        </Panel.Content>
      </Panel>
    </Page>
  ),
});

TitleOnly.test(
  'Uses a bare Title as the page h1 and the landmark name',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas }) => {
    const main = canvas.getByRole('main');

    // The bare title becomes the page h1 even without <Page.Header>, and
    // still names the main landmark.
    const h1 = canvas.getByRole('heading', { level: 1, name: 'Reports' });

    await expect(main).toHaveAttribute('aria-labelledby', h1.id);

    // The heading outline below it is unaffected: the panel keeps its h2.
    await expect(
      canvas.getByRole('heading', { level: 2, name: 'Summary' })
    ).toBeInTheDocument();
  }
);

/**
 * Without a `<Title>`, the page must be given an `aria-label` so the `<main>`
 * landmark still has an accessible name.
 */
export const WithoutTitle = meta.story({
  render: () => (
    <Page aria-label="Reports">
      <Panel aria-label="Summary">
        <Panel.Content>
          <Text>No header on this page.</Text>
        </Panel.Content>
      </Panel>
    </Page>
  ),
});

/**
 * Invalid usage: with neither a `<Title>` nor an `aria-label`, the `<main>`
 * landmark has no accessible name. `<Page>` warns about this in development.
 * Always provide one of the two (this story exists to document the warning).
 *
 * No snapshot: it renders identically to `WithoutTitle`. The difference is the
 * missing accessible name, which a pixel baseline cannot see.
 */
export const Unlabelled = meta.story({
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Page>
      <Panel aria-label="Summary">
        <Panel.Content>
          <Text>No title and no aria-label.</Text>
        </Panel.Content>
      </Panel>
    </Page>
  ),
});

/**
 * When there is no `<Title>`, a caller can still name the `<main>` landmark by
 * passing their own `aria-labelledby` (or `aria-label`). Marigold preserves a
 * caller-supplied `aria-labelledby` instead of overwriting it.
 *
 * No snapshot: the page renders the same as `WithoutTitle`, and what this story
 * documents is which `aria-labelledby` survives, not a visual difference.
 */
export const ExternalLabel = meta.story({
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <>
      <h2 id="external-heading">Reports</h2>
      <Page aria-labelledby="external-heading">
        <Panel aria-label="Summary">
          <Panel.Content>
            <Text>Named by an external heading.</Text>
          </Panel.Content>
        </Panel>
      </Page>
    </>
  ),
});

// A component that persists across "routes": it calls `usePageFocus` with the
// current route key so a route change moves focus to the new screen. It lives
// inside `<Page>` (the hook reads the page context) and renders nothing.
const RouteFocus = ({ routeKey }: { routeKey: string }) => {
  usePageFocus(routeKey);
  return null;
};

// Focus moves are invisible (a `tabIndex={-1}` target draws no ring), so the
// focus demos below report the focused element instead of asserting in prose.
const describeFocus = (el: Element | null) => {
  if (!el || el === document.body) {
    return 'document body';
  }

  const name = el.getAttribute('aria-label') ?? el.textContent?.trim();

  return `<${el.tagName.toLowerCase()}>${name ? ` "${name.slice(0, 40)}"` : ''}`;
};

const FocusReadout = () => {
  const [focused, setFocused] = useState(() =>
    describeFocus(document.activeElement)
  );

  useEffect(() => {
    const update = () => setFocused(describeFocus(document.activeElement));
    // `focusout` fires before focus settles, so read it on the next microtask.
    // Without it, focus dropping to <body> never updates the readout, and that
    // is the state worth seeing: it is the one the hook exists to prevent.
    const updateAfterBlur = () => queueMicrotask(update);
    document.addEventListener('focusin', update);
    document.addEventListener('focusout', updateAfterBlur);

    return () => {
      document.removeEventListener('focusin', update);
      document.removeEventListener('focusout', updateAfterBlur);
    };
  }, []);

  return <Text>Focus is on: {focused}</Text>;
};

const ROUTES: Record<string, string> = {
  '/billing': 'Billing',
  '/team': 'Team members',
};

const RouteFocusHarness = ({
  untitledRoutes = [],
}: {
  untitledRoutes?: string[];
}) => {
  const [route, setRoute] = useState('/billing');
  const untitled = untitledRoutes.includes(route);

  return (
    <>
      <nav aria-label="Demo navigation">
        <Inline space={2}>
          {Object.entries(ROUTES).map(([path, label]) => (
            <Button key={path} onPress={() => setRoute(path)}>
              {`Open ${label}`}
            </Button>
          ))}
        </Inline>
      </nav>
      <FocusReadout />
      <Page aria-label={untitled ? ROUTES[route] : undefined}>
        <RouteFocus routeKey={route} />
        {!untitled && (
          <Page.Header>
            <Title>{ROUTES[route]}</Title>
            <Description>You are viewing {ROUTES[route]}.</Description>
          </Page.Header>
        )}
        <Panel>
          <Panel.Content>
            <Text>Route: {route}</Text>
          </Panel.Content>
        </Panel>
      </Page>
    </>
  );
};

/**
 * `usePageFocus` moves focus to the page `<h1>` on a route change, the standard
 * SPA technique for announcing navigation to screen-reader and keyboard users.
 * The router is the source of the route signal — pass the current pathname to
 * the hook from a component that persists across navigations (here, a small
 * harness swaps the "route" via the nav buttons). The initial mount is skipped,
 * so first paint never steals focus. Watch the focus readout above the page: it
 * stays on the clicked button until the route changes, then moves to the `<h1>`.
 *
 * The focus-management behaviour itself is covered by unit tests in
 * `usePageFocus.test.tsx`, which render this story's `.Component`.
 */
export const FocusOnRouteChange = meta.story({
  tags: ['component-test'],
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => <RouteFocusHarness />,
});

const SETTINGS: Record<string, { name: string; panels: string[] }> = {
  '/settings/billing': {
    name: 'Billing',
    panels: ['Payment method', 'Invoices'],
  },
  '/settings/team': {
    name: 'Team members',
    panels: ['Members', 'Pending invites'],
  },
};

const NoHeadingFocusHarness = ({ tabIndex }: { tabIndex?: number }) => {
  const [route, setRoute] = useState('/settings/billing');
  const { name, panels } = SETTINGS[route];

  return (
    <RouterProvider
      navigate={path => {
        if (path in SETTINGS) {
          setRoute(path);
        }
      }}
    >
      <AppShell>
        <Sidebar>
          <Sidebar.Header>
            <Text weight="bold">Acme</Text>
          </Sidebar.Header>
          <Sidebar.Nav current={route} aria-label="Settings sections">
            {Object.entries(SETTINGS).map(([path, section]) => (
              <Sidebar.Item key={path} href={path}>
                {section.name}
              </Sidebar.Item>
            ))}
          </Sidebar.Nav>
        </Sidebar>
        <TopNavigation>
          <TopNavigation.Start>
            <Sidebar.Toggle />
          </TopNavigation.Start>
          <TopNavigation.Middle>
            <Breadcrumbs>
              <Breadcrumbs.Item href="/settings">Settings</Breadcrumbs.Item>
              <Breadcrumbs.Item href={route}>{name}</Breadcrumbs.Item>
            </Breadcrumbs>
          </TopNavigation.Middle>
        </TopNavigation>
        <Page aria-label={name} tabIndex={tabIndex}>
          <RouteFocus routeKey={route} />
          <FocusReadout />
          {panels.map(panel => (
            <Panel key={panel}>
              <Panel.Header>
                <Title>{panel}</Title>
              </Panel.Header>
              <Panel.Content>
                <Text>Settings for {panel.toLowerCase()}.</Text>
              </Panel.Content>
            </Panel>
          ))}
        </Page>
      </AppShell>
    </RouterProvider>
  );
};

/**
 * These screens are named by the `<Breadcrumbs>` above the page, so an `<h1>`
 * repeating "Billing" under "Settings / Billing" would be noise. They name
 * their `<main>` with an `aria-label` instead, which is the `<Page>` form with
 * no `<h1>` for `usePageFocus` to move to.
 *
 * It falls back to the `<main>`, so the screen is still announced. Watch the
 * focus readout: it reports `<main> "Team members"` where the titled story
 * above reports the `<h1>`.
 */
export const FocusWithoutHeading = meta.story({
  tags: ['component-test'],
  parameters: { chromatic: { disableSnapshot: true } },
  render: ({ tabIndex }) => <NoHeadingFocusHarness tabIndex={tabIndex} />,
});

/**
 * An app usually mixes both kinds of page under one persistent `<Page>`. Here
 * "Team members" has no `<h1>`, so focus falls back to the `<main>`. Going back
 * to "Billing" focuses its `<h1>` and removes the fallback `tabindex` again, so
 * the landmark does not stay focusable on titled routes.
 */
export const FocusAcrossMixedRoutes = meta.story({
  tags: ['component-test'],
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => <RouteFocusHarness untitledRoutes={['/team']} />,
});
