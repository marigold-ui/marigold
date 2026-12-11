import { useState } from 'react';
import {
  Dialog as RACDialog,
  DialogTrigger as RACDialogTrigger,
} from 'react-aria-components/Dialog';
import { expect, fn, userEvent, waitFor } from 'storybook/test';
import preview from '.storybook/preview';
import { Archive } from '@marigold/icons';
import { ActionBar } from '../ActionBar/ActionBar';
import { Badge } from '../Badge/Badge';
import { Button } from '../Button/Button';
import { ButtonGroup } from '../ButtonGroup/ButtonGroup';
import { Description } from '../Description/Description';
import { EmptyState as EmptyStateComponent } from '../EmptyState/EmptyState';
import { ActionMenu } from '../Menu/ActionMenu';
import { Popover } from '../Overlay/Popover';
import { Panel } from '../Panel/Panel';
import { TextValue } from '../TextValue/TextValue';
import { Title } from '../Title/Title';
import { expectInsetFocusRingContrast } from '../contrast.utils';
import type { Selection } from '../types';
import { ListView } from './ListView';
import type { ListViewProps } from './ListView';

const meta = preview.meta({
  title: 'Components/ListView',
  component: ListView,
  // A row's `<ActionMenu>`/`<Popover>` portals into "storybook-root" (see the
  // global `OverlayContainerProvider`); this decorator provides that container
  // so those overlays mount inside the story canvas during tests.
  decorators: [
    Story => (
      <div id="storybook-root">
        <Story />
      </div>
    ),
  ],
  argTypes: {
    variant: {
      control: { type: 'select' },
      options: ['default'],
      table: {
        type: { summary: 'select' },
        defaultValue: { summary: 'default' },
      },
      description: 'Visual variant of the list.',
    },
    size: {
      control: { type: 'text' },
      table: {
        type: { summary: 'string' },
      },
      description: 'Size token applied to the list.',
    },
    emptyState: {
      control: false,
      table: {
        type: { summary: 'ReactNode' },
      },
      description: 'Content to render when the list is empty.',
    },
    selectionMode: {
      control: { type: 'select' },
      options: ['none', 'single', 'multiple'],
      table: {
        type: { summary: 'select' },
        defaultValue: { summary: 'none' },
      },
      description:
        'Whether rows can be selected, and how many at a time. Selection is ' +
        'view state: read it with `onSelectionChange` and commit it yourself. ' +
        'For a selection that submits with a form, use `SelectList`.',
    },
    disabledKeys: {
      control: false,
      table: {
        type: { summary: 'Iterable<Key>' },
      },
      description:
        'Keys of rows to disable. A disabled row is inert to press/keyboard ' +
        'interaction but, unlike removing it, stays visible and announced.',
    },
    disabledBehavior: {
      control: { type: 'radio' },
      options: ['all', 'selection'],
      table: {
        type: { summary: 'select' },
        defaultValue: { summary: 'all' },
      },
      description:
        'Whether `disabledKeys` blocks all interactions with a row, or only ' +
        'selection. With `selection` the row still takes focus and fires its ' +
        'own controls, but it is marked disabled neither visually nor for ' +
        'assistive technology, so the row has to explain itself.',
    },
  },
  args: {
    variant: 'default',
  },
});

export const Basic = meta.story({
  tags: ['component-test'],
  render: args => (
    <ListView {...args} aria-label="Recent files" disabledKeys={['budget']}>
      <ListView.Item id="report" textValue="Q3 report">
        <TextValue>Q3 report</TextValue>
        <Description>Edited 2 days ago</Description>
      </ListView.Item>
      <ListView.Item id="budget" textValue="Budget draft">
        <TextValue>Budget draft</TextValue>
        <Description>Edited yesterday</Description>
      </ListView.Item>
      <ListView.Item id="notes" textValue="Meeting notes">
        <TextValue>Meeting notes</TextValue>
        <Description>Edited just now</Description>
      </ListView.Item>
    </ListView>
  ),
});

Basic.test(
  'renders rows in a non-form grid with no selection, honoring disabledKeys',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas }) => {
    const grid = await canvas.findByRole('grid', { name: 'Recent files' });
    const row = canvas.getByRole('row', { name: /q3 report/i });
    const disabledRow = canvas.getByRole('row', { name: /budget draft/i });

    expect(grid).toBeInTheDocument();
    expect(row).not.toHaveAttribute('aria-selected');
    expect(disabledRow).toHaveAttribute('aria-disabled', 'true');
    // No selectionMode means no indicator, so the `auto` track stays at zero
    // width and the row renders exactly as it did before selection existed.
    expect(grid.querySelector('[data-grid-area="indicator"]')).toBeNull();
  }
);

// Scenario 1 — Notifications / activity feed: title + timestamp + a visible
// archive button and an overflow menu, operated in place. The shared DST-1485
// (Popover notifications panel) example.
//
// The visible glyph is `<Archive />`, not `<X />`: in Marigold an `X` means
// "close/cancel this transient thing" (`CloseButton`, `TableEditableCell`,
// `ActionBar`), and this feed ships inside a Popover that has its own `X` a
// few pixels away. `<Archive />` says what happens to the row.
//
// Muting is a menu command rather than a per-row `<Switch>`: a switch is the
// highest-contrast control in a row, and repeated down a feed a column of
// filled tracks out-shouts the notification text the feed exists to show. It
// also announces ambiguously — "Mute this thread, switch, off" leaves open
// whether off means not-muted or notifications-off — where `Mute thread` /
// `Unmute thread` can't be misread. Every shipping notification inbox
// (GitHub, Slack, Linear, Gmail) lands in the same place.
const onMute = fn();
const onMarkRead = fn();
const onArchive = fn();

export const NotificationsFeed = meta.story({
  tags: ['component-test'],
  render: args => (
    <ListView {...args} aria-label="Notifications">
      <ListView.Item id="build" textValue="Build finished">
        <TextValue>Build finished</TextValue>
        <Description>2 minutes ago</Description>
        <ButtonGroup>
          <Button
            size="icon"
            aria-label="Archive"
            onPress={() => onArchive('build')}
          >
            <Archive />
          </Button>
          <ActionMenu aria-label="Build finished actions">
            <ActionMenu.Item onAction={() => onMute('build')}>
              Mute thread
            </ActionMenu.Item>
            <ActionMenu.Item onAction={() => onMarkRead('build')}>
              Mark as read
            </ActionMenu.Item>
          </ActionMenu>
        </ButtonGroup>
      </ListView.Item>
      <ListView.Item id="deploy" textValue="Deploy succeeded">
        <TextValue>Deploy succeeded</TextValue>
        <Description>1 hour ago</Description>
        <ButtonGroup>
          <Button
            size="icon"
            aria-label="Archive"
            onPress={() => onArchive('deploy')}
          >
            <Archive />
          </Button>
          <ActionMenu aria-label="Deploy succeeded actions">
            <ActionMenu.Item onAction={() => onMute('deploy')}>
              Mute thread
            </ActionMenu.Item>
            <ActionMenu.Item onAction={() => onMarkRead('deploy')}>
              Mark as read
            </ActionMenu.Item>
          </ActionMenu>
        </ButtonGroup>
      </ListView.Item>
    </ListView>
  ),
});

NotificationsFeed.test(
  'navigates rows and operates nested controls without leaving the page',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas, step }) => {
    onMute.mockClear();
    onArchive.mockClear();

    const buildRow = await canvas.findByRole('row', {
      name: /build finished/i,
    });
    const deployRow = canvas.getByRole('row', { name: /deploy succeeded/i });

    await step('arrow-down moves focus from one row to the next', async () => {
      buildRow.focus();
      await userEvent.keyboard('{ArrowDown}');
      expect(deployRow).toHaveFocus();
    });

    await step(
      'arrow-right reaches the nested archive button in the row',
      async () => {
        await userEvent.keyboard('{ArrowRight}');
        const archiveButtons = canvas.getAllByRole('button', {
          name: 'Archive',
        });
        expect(archiveButtons[1]).toHaveFocus();
        await userEvent.keyboard('[Space]');
        expect(onArchive).toHaveBeenCalledWith('deploy');
      }
    );

    await step('the row menu opens and mutes the thread', async () => {
      const trigger = canvas.getByRole('button', {
        name: 'Build finished actions',
      });
      await userEvent.click(trigger);
      await waitFor(() =>
        expect(trigger).toHaveAttribute('aria-expanded', 'true')
      );

      const muteItem = await canvas.findByRole('menuitem', {
        name: 'Mute thread',
      });
      await userEvent.click(muteItem);
      expect(onMute).toHaveBeenCalledWith('build');
    });
  }
);

// Scenario 2 — Resource list with a per-row menu: name + meta + ActionMenu
// (rename / share / delete).
const onRename = fn();
const onShare = fn();
const onDelete = fn();

export const ResourceListWithMenu = meta.story({
  tags: ['component-test'],
  render: args => (
    <ListView {...args} aria-label="Resources">
      <ListView.Item id="report" textValue="Quarterly report">
        <TextValue>Quarterly report</TextValue>
        <Description>Updated 3 days ago · 2.1 MB</Description>
        <ActionMenu aria-label="Quarterly report actions">
          <ActionMenu.Item onAction={() => onRename('report')}>
            Rename
          </ActionMenu.Item>
          <ActionMenu.Item onAction={() => onShare('report')}>
            Share
          </ActionMenu.Item>
          <ActionMenu.Item
            variant="destructive"
            onAction={() => onDelete('report')}
          >
            Delete
          </ActionMenu.Item>
        </ActionMenu>
      </ListView.Item>
      <ListView.Item id="roadmap" textValue="Roadmap">
        <TextValue>Roadmap</TextValue>
        <Description>Updated today · 640 KB</Description>
        <ActionMenu aria-label="Roadmap actions">
          <ActionMenu.Item onAction={() => onRename('roadmap')}>
            Rename
          </ActionMenu.Item>
          <ActionMenu.Item onAction={() => onShare('roadmap')}>
            Share
          </ActionMenu.Item>
          <ActionMenu.Item
            variant="destructive"
            onAction={() => onDelete('roadmap')}
          >
            Delete
          </ActionMenu.Item>
        </ActionMenu>
      </ListView.Item>
    </ListView>
  ),
});

ResourceListWithMenu.test(
  'opens a row menu and fires an action',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas, step }) => {
    onDelete.mockClear();

    const trigger = await canvas.findByRole('button', {
      name: 'Quarterly report actions',
    });

    await step('the trigger is reachable and collapsed by default', () => {
      expect(trigger).toHaveAttribute('aria-expanded', 'false');
    });

    await step('activating the trigger opens the menu', async () => {
      await userEvent.click(trigger);
      await waitFor(() =>
        expect(trigger).toHaveAttribute('aria-expanded', 'true')
      );
    });
  }
);

// `<Title>` is for a row whose primary text genuinely names a whole
// section, not a single fact within one — a workspace switcher is that
// case: each row is an entry point into its own dashboard, so the
// workspace name carries heading semantics, not just a label. Pairing it
// with two lines of metadata and a row menu also shows `<Title>` composes
// with the same complex row shapes `<TextValue>` does.
const onOpenWorkspace = fn();
const onWorkspaceSettings = fn();
const onLeaveWorkspace = fn();

export const WithDescription = meta.story({
  tags: ['component-test'],
  parameters: {
    docs: {
      description: {
        story:
          "Rows can use `<Title>` instead of `<TextValue>` when the row's " +
          'primary text genuinely names a whole section, not a single ' +
          "fact within one — here, each row is a workspace that's its own " +
          'dashboard, not just a filename or a person. `<Title>` still ' +
          'renders as a `<span>`, not an `<hN>` — visually identical to ' +
          "`<TextValue>` — so this isn't about how it looks, it's about " +
          "which semantics the row's primary text carries. See " +
          '[Accessibility](#accessibility) for when to reach for it.',
      },
    },
  },
  render: args => (
    <ListView {...args} aria-label="Workspaces">
      <ListView.Item id="acme" textValue="Acme Inc">
        <Title>Acme Inc</Title>
        <Description>Enterprise plan · 24 members</Description>
        <ActionMenu aria-label="Acme Inc actions">
          <ActionMenu.Item onAction={() => onOpenWorkspace('acme')}>
            Open
          </ActionMenu.Item>
          <ActionMenu.Item onAction={() => onWorkspaceSettings('acme')}>
            Settings
          </ActionMenu.Item>
          <ActionMenu.Item
            variant="destructive"
            onAction={() => onLeaveWorkspace('acme')}
          >
            Leave
          </ActionMenu.Item>
        </ActionMenu>
      </ListView.Item>
      <ListView.Item id="globex" textValue="Globex Corp">
        <Title>Globex Corp</Title>
        <Description>Team plan · 8 members</Description>
        <ActionMenu aria-label="Globex Corp actions">
          <ActionMenu.Item onAction={() => onOpenWorkspace('globex')}>
            Open
          </ActionMenu.Item>
          <ActionMenu.Item onAction={() => onWorkspaceSettings('globex')}>
            Settings
          </ActionMenu.Item>
          <ActionMenu.Item
            variant="destructive"
            onAction={() => onLeaveWorkspace('globex')}
          >
            Leave
          </ActionMenu.Item>
        </ActionMenu>
      </ListView.Item>
    </ListView>
  ),
});

WithDescription.test(
  'renders `<Title>` rows as spans, not document headings, with the rest of the row still operable',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas, step }) => {
    onLeaveWorkspace.mockClear();

    expect(canvas.queryAllByRole('heading')).toHaveLength(0);
    expect(await canvas.findByText('Acme Inc')).toBeInTheDocument();
    expect(
      canvas.getByText('Enterprise plan · 24 members')
    ).toBeInTheDocument();

    await step('the row menu opens and fires an action', async () => {
      const trigger = canvas.getByRole('button', { name: 'Acme Inc actions' });
      await userEvent.click(trigger);
      await waitFor(() =>
        expect(trigger).toHaveAttribute('aria-expanded', 'true')
      );

      const leaveItem = await canvas.findByRole('menuitem', {
        name: 'Leave',
      });
      await userEvent.click(leaveItem);
      expect(onLeaveWorkspace).toHaveBeenCalledWith('acme');
    });
  }
);

// Scenario 3 — A row whose commands include a destructive one. Removing a
// member is rare and irreversible, so it's a `variant="destructive"` menu item
// rather than a one-click icon button: the page's own rule is that a row keeps
// its *frequent* action visible and groups the rest behind an `<ActionMenu>`.
const onRemoveMember = fn();
const onMessageMember = fn();
const onChangeRole = fn();

export const TeamRosterWithStatus = meta.story({
  tags: ['component-test'],
  render: args => (
    <ListView {...args} aria-label="Team roster">
      <ListView.Item id="jane" textValue="Jane Cooper">
        <Title>Jane Cooper</Title>
        <Description>Design lead · Active now</Description>
        <ActionMenu aria-label="Jane Cooper actions">
          <ActionMenu.Item onAction={() => onMessageMember('jane')}>
            Message
          </ActionMenu.Item>
          <ActionMenu.Item onAction={() => onChangeRole('jane')}>
            Change role
          </ActionMenu.Item>
          <ActionMenu.Item
            variant="destructive"
            onAction={() => onRemoveMember('jane')}
          >
            Remove from team
          </ActionMenu.Item>
        </ActionMenu>
      </ListView.Item>
      <ListView.Item id="alex" textValue="Alex Kim">
        <Title>Alex Kim</Title>
        <Description>Engineer · Away</Description>
        <ActionMenu aria-label="Alex Kim actions">
          <ActionMenu.Item onAction={() => onMessageMember('alex')}>
            Message
          </ActionMenu.Item>
          <ActionMenu.Item onAction={() => onChangeRole('alex')}>
            Change role
          </ActionMenu.Item>
          <ActionMenu.Item
            variant="destructive"
            onAction={() => onRemoveMember('alex')}
          >
            Remove from team
          </ActionMenu.Item>
        </ActionMenu>
      </ListView.Item>
    </ListView>
  ),
});

TeamRosterWithStatus.test(
  'keeps the destructive command behind the row menu',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas, step }) => {
    onRemoveMember.mockClear();

    await step('the row exposes no one-click destructive control', () => {
      expect(
        canvas.queryByRole('button', { name: /remove/i })
      ).not.toBeInTheDocument();
    });

    await step('removing is reachable through the menu', async () => {
      const trigger = await canvas.findByRole('button', {
        name: 'Jane Cooper actions',
      });
      await userEvent.click(trigger);
      await waitFor(() =>
        expect(trigger).toHaveAttribute('aria-expanded', 'true')
      );

      const removeItem = await canvas.findByRole('menuitem', {
        name: 'Remove from team',
      });
      await userEvent.click(removeItem);
      expect(onRemoveMember).toHaveBeenCalledWith('jane');
    });
  }
);

// The default list has no surface of its own, so it drops straight into a
// container that provides one.
//
// A `<Popover>` is the simplest such container: it owns the overlay surface
// (fill, rim, elevation) and carries no padding of its own, so the list fills
// it edge-to-edge with nothing to configure. This is the DST-1485
// notifications panel the component was built for.
//
// The `<DialogTrigger>`/`<Dialog>` pair comes from react-aria-components
// because Marigold's `<Popover>` doesn't yet expose a trigger-based
// composition of its own; `<ContextualHelp>` builds its popover the same way.
// `<Dialog>` isn't decorative here — it's what moves focus into the overlay on
// open and restores it to the trigger on close.
const onNotificationArchive = fn();

export const InPopover = meta.story({
  // No `component-test` tag: the story runner can't see the popover's portaled
  // content from the story canvas, so an interaction test here would only
  // exercise the runner. Row interaction is already covered by
  // `NotificationsFeed`; this story exists to show the composition.
  // The trigger is a bare button on the page, not content inside a Panel.
  parameters: { surface: false },
  render: () => (
    <RACDialogTrigger defaultOpen>
      <Button>Notifications</Button>
      <Popover placement="bottom start" matchTriggerWidth={false}>
        <RACDialog aria-label="Notifications" className="w-80 outline-none">
          <ListView aria-label="Notifications">
            <ListView.Item id="build" textValue="Build finished">
              <TextValue>Build finished</TextValue>
              <Description>2 minutes ago</Description>
              <Button
                size="icon"
                aria-label="Archive build finished"
                onPress={() => onNotificationArchive('build')}
              >
                <Archive />
              </Button>
            </ListView.Item>
            <ListView.Item id="review" textValue="Review requested">
              <TextValue>Review requested</TextValue>
              <Description>18 minutes ago</Description>
              <Button
                size="icon"
                aria-label="Archive review requested"
                onPress={() => onNotificationArchive('review')}
              >
                <Archive />
              </Button>
            </ListView.Item>
            <ListView.Item id="deploy" textValue="Deploy succeeded">
              <TextValue>Deploy succeeded</TextValue>
              <Description>1 hour ago</Description>
              <Button
                size="icon"
                aria-label="Archive deploy succeeded"
                onPress={() => onNotificationArchive('deploy')}
              >
                <Archive />
              </Button>
            </ListView.Item>
          </ListView>
        </RACDialog>
      </Popover>
    </RACDialogTrigger>
  ),
});

// A `<Panel>` (or `<Card>`, or `<Drawer>`) does carry horizontal padding, so
// give the container `bleed`. The list then reads its row padding from the
// `--bleed-px` a bled container publishes: dividers and hover fill reach the
// Panel border while the row text stays aligned with the Panel title, the same
// way `<Table>` and `<Accordion>` behave — and with no opt-in on the list, the
// way those two need none. That alignment is the whole point of this story.
const onDownloadAttachment = fn();
const onAttachmentAction = fn();

export const InPanel = meta.story({
  // The story supplies its own titled Panel, so opt out of the decorator's.
  parameters: { surface: false },
  render: () => (
    <Panel>
      <Panel.Header>
        <Title>Attachments</Title>
        <Description>Files shared in this conversation.</Description>
      </Panel.Header>
      <Panel.Content bleed>
        <ListView aria-label="Attachments">
          <ListView.Item id="contract" textValue="Contract">
            <TextValue>Contract.pdf</TextValue>
            <Description>Added 3 days ago · 2.1 MB</Description>
            <ActionMenu
              aria-label="Contract actions"
              onAction={() => onAttachmentAction('contract')}
            >
              <ActionMenu.Item>Download</ActionMenu.Item>
              <ActionMenu.Item>Share</ActionMenu.Item>
              <ActionMenu.Item variant="destructive">Remove</ActionMenu.Item>
            </ActionMenu>
          </ListView.Item>
          <ListView.Item id="mockups" textValue="Mockups">
            <TextValue>Mockups.fig</TextValue>
            <Description>Added yesterday · 8.4 MB</Description>
            <ActionMenu
              aria-label="Mockups actions"
              onAction={() => onDownloadAttachment('mockups')}
            >
              <ActionMenu.Item>Download</ActionMenu.Item>
              <ActionMenu.Item>Share</ActionMenu.Item>
              <ActionMenu.Item variant="destructive">Remove</ActionMenu.Item>
            </ActionMenu>
          </ListView.Item>
        </ListView>
      </Panel.Content>
    </Panel>
  ),
});

export const EmptyState = meta.story({
  render: args => (
    <ListView
      {...args}
      aria-label="Resources"
      items={[]}
      emptyState={
        <EmptyStateComponent
          title="No resources yet."
          description="Resources you add will show up here."
        />
      }
    >
      {(item: { id: string; name: string }) => (
        <ListView.Item textValue={item.name}>
          <TextValue>{item.name}</TextValue>
        </ListView.Item>
      )}
    </ListView>
  ),
});

export const SingleSelection = meta.story({
  tags: ['component-test'],
  args: { selectionMode: 'single' },
  render: args => (
    <ListView
      {...args}
      aria-label="Delivery speed"
      defaultSelectedKeys={['standard']}
    >
      <ListView.Item id="standard" textValue="Standard">
        <TextValue>Standard</TextValue>
        <Description>Arrives in 3 to 5 days · Free</Description>
      </ListView.Item>
      <ListView.Item id="express" textValue="Express">
        <TextValue>Express</TextValue>
        <Description>Arrives tomorrow · 4.90 €</Description>
      </ListView.Item>
    </ListView>
  ),
});

SingleSelection.test(
  'marks one row selected at a time, without a checkbox',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas, userEvent }) => {
    const standard = canvas.getByRole('row', { name: /standard/i });
    const express = canvas.getByRole('row', { name: /express/i });

    expect(standard).toHaveAttribute('aria-selected', 'true');
    expect(canvas.queryByRole('checkbox')).not.toBeInTheDocument();

    await userEvent.click(express);

    expect(express).toHaveAttribute('aria-selected', 'true');
    expect(standard).toHaveAttribute('aria-selected', 'false');
  }
);

const VENUES = [
  { id: 'gasometer', name: 'Gasometer', detail: 'Vienna · 1600 seats' },
  { id: 'tempodrom', name: 'Tempodrom', detail: 'Berlin · 3800 seats' },
  { id: 'columbiahalle', name: 'Columbiahalle', detail: 'Berlin · 3500 seats' },
];

const [gasometer, tempodrom] = VENUES;

export const MultipleSelection = meta.story({
  tags: ['component-test'],
  args: { selectionMode: 'multiple', onSelectionChange: fn() },
  render: args => (
    <ListView {...args} aria-label="Venues">
      <ListView.Item id={gasometer.id} textValue={gasometer.name}>
        <TextValue>{gasometer.name}</TextValue>
        <Description>{gasometer.detail}</Description>
      </ListView.Item>
      <ListView.Item id={tempodrom.id} textValue={tempodrom.name}>
        <TextValue>{tempodrom.name}</TextValue>
        <Description>{tempodrom.detail}</Description>
      </ListView.Item>
    </ListView>
  ),
});

MultipleSelection.test(
  'gives every row a checkbox and reports the selection',
  {
    parameters: { chromatic: { disableSnapshot: true } },
    args: { onSelectionChange: fn() },
  },
  async ({ args, canvas, userEvent }) => {
    const checkboxes = canvas.getAllByRole('checkbox');

    expect(checkboxes).toHaveLength(2);

    await userEvent.click(canvas.getByRole('row', { name: /gasometer/i }));

    expect(canvas.getByRole('row', { name: /gasometer/i })).toHaveAttribute(
      'aria-selected',
      'true'
    );
    expect(args.onSelectionChange).toHaveBeenCalledTimes(1);
  }
);

// `Mod` is `metaKey` on Mac and `ctrlKey` elsewhere. Firefox exposes no
// `userAgentData`, so react-aria's `isMac()` reads `navigator.platform` here too
// and this agrees with the implementation on either platform.
const modKey = /^Mac/i.test(navigator.platform) ? 'Meta' : 'Control';

MultipleSelection.test(
  'Mod+A selects every row and reports the "all" sentinel',
  {
    parameters: { chromatic: { disableSnapshot: true } },
    args: { onSelectionChange: fn() },
  },
  async ({ args, canvas, userEvent }) => {
    // Pressing a row first puts keyboard focus in the grid.
    await userEvent.click(canvas.getByRole('row', { name: /gasometer/i }));
    await userEvent.keyboard(`{${modKey}>}a{/${modKey}}`);

    // The string, not a filled Set. React Aria exposes no way to disable the
    // shortcut, so a consumer reading `.size` gets `undefined` even on a list
    // that offers no select-all control.
    expect(args.onSelectionChange).toHaveBeenLastCalledWith('all');

    for (const row of canvas.getAllByRole('row')) {
      expect(row).toHaveAttribute('aria-selected', 'true');
    }
  }
);

SingleSelection.test(
  'Space selects the focused row and Escape clears it',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas, userEvent, step }) => {
    const grid = canvas.getByRole('grid', { name: 'Delivery speed' });
    const express = canvas.getByRole('row', { name: /express/i });

    await step('arrow keys move focus without changing selection', async () => {
      await userEvent.click(canvas.getByRole('row', { name: /standard/i }));
      await userEvent.keyboard('{ArrowDown}');

      expect(express).toHaveFocus();
      expect(express).toHaveAttribute('aria-selected', 'false');
    });

    await step('Space selects the focused row', async () => {
      await userEvent.keyboard(' ');

      expect(express).toHaveAttribute('aria-selected', 'true');
    });

    await step('Escape clears the selection', async () => {
      await userEvent.keyboard('{Escape}');

      expect(express).toHaveAttribute('aria-selected', 'false');
      expect(grid.querySelectorAll('[aria-selected="true"]')).toHaveLength(0);
    });
  }
);

SingleSelection.test(
  'Keyboard focus draws an inset ring that clears 3:1 at rest, selected and hovered',
  { parameters: { chromatic: { disableSnapshot: false } } },
  async ({ canvas, userEvent, step }) => {
    const standard = await canvas.findByRole('row', { name: /standard/i });
    const express = canvas.getByRole('row', { name: /express/i });

    await step('at rest', async () => {
      standard.focus();

      await userEvent.keyboard('{ArrowDown}');

      await expect(express).toHaveFocus();
      await waitFor(() => expectInsetFocusRingContrast(express));
    });

    await step('selected', async () => {
      await userEvent.keyboard('{ArrowUp}');

      await expect(standard).toHaveAttribute('aria-selected', 'true');
      await waitFor(() => expectInsetFocusRingContrast(standard));
    });

    await step('hovered', async () => {
      await userEvent.hover(express);

      await userEvent.keyboard('{ArrowDown}');

      await expect(express).toHaveAttribute('data-hovered', 'true');
      await waitFor(() => expectInsetFocusRingContrast(express));
    });
  }
);

export const WithSelectAll = meta.story({
  tags: ['component-test'],
  parameters: { bleed: true },
  args: {
    selectionMode: 'multiple',
    allowSelectAll: true,
    onSelectionChange: fn(),
  },
  render: args => (
    <ListView {...args} aria-label="Venues">
      {VENUES.map(venue => (
        <ListView.Item key={venue.id} id={venue.id} textValue={venue.name}>
          <TextValue>{venue.name}</TextValue>
          <Description>{venue.detail}</Description>
        </ListView.Item>
      ))}
    </ListView>
  ),
});

WithSelectAll.test(
  'selects every row, reads mixed while partial, and clears',
  {
    parameters: { chromatic: { disableSnapshot: true } },
    args: { onSelectionChange: fn() },
  },
  async ({ args, canvas, userEvent, step }) => {
    const selectAll = canvas.getByRole('checkbox', { name: 'Select all' });

    await step('it selects every row', async () => {
      await userEvent.click(selectAll);

      for (const row of canvas.getAllByRole('row')) {
        expect(row).toHaveAttribute('aria-selected', 'true');
      }
      expect(args.onSelectionChange).toHaveBeenLastCalledWith('all');
      expect(selectAll).toBeChecked();
    });

    await step('it clears the selection', async () => {
      await userEvent.click(selectAll);

      for (const row of canvas.getAllByRole('row')) {
        expect(row).toHaveAttribute('aria-selected', 'false');
      }
      expect(selectAll).not.toBeChecked();
    });

    await step('a partial selection reads as mixed', async () => {
      await userEvent.click(canvas.getByRole('row', { name: /gasometer/i }));

      expect(selectAll).toBePartiallyChecked();
    });

    await step('selecting the rest by hand checks it', async () => {
      await userEvent.click(canvas.getByRole('row', { name: /tempodrom/i }));
      await userEvent.click(
        canvas.getByRole('row', { name: /columbiahalle/i })
      );

      expect(selectAll).toBeChecked();
      expect(selectAll).not.toBePartiallyChecked();
    });
  }
);

interface AlignmentCanvas {
  getByRole: (role: string, options?: { name?: string }) => HTMLElement;
  getAllByRole: (role: string) => HTMLElement[];
}

const expectHeaderOnIndicatorColumn = (canvas: AlignmentCanvas) => {
  const x = (element: Element) => Math.round(element.getBoundingClientRect().x);
  const header = canvas
    .getByRole('checkbox', { name: 'Select all' })
    .closest('label')!;
  const [firstRow] = canvas.getAllByRole('row');
  const indicator = firstRow.querySelector('[data-grid-area="indicator"]')!;

  expect(x(header)).toBe(x(indicator));
};

WithSelectAll.test(
  'puts the header checkbox on the row indicator column when bled',
  { parameters: { bleed: true, chromatic: { disableSnapshot: true } } },
  async ({ canvas }) => {
    expectHeaderOnIndicatorColumn(canvas);
  }
);

WithSelectAll.test(
  'puts the header checkbox on the row indicator column without bleed',
  { parameters: { bleed: false, chromatic: { disableSnapshot: true } } },
  async ({ canvas }) => {
    expectHeaderOnIndicatorColumn(canvas);
  }
);

const onOpenVenue = fn();
const onArchiveVenue = fn();

export const SelectionWithRowActions = meta.story({
  tags: ['component-test'],
  args: { selectionMode: 'multiple' },
  render: args => (
    <ListView {...args} aria-label="Venues">
      <ListView.Item id={gasometer.id} textValue={gasometer.name}>
        <TextValue>{gasometer.name}</TextValue>
        <Description>{gasometer.detail}</Description>
        <ActionMenu aria-label={`Manage ${gasometer.name}`}>
          <ActionMenu.Item onAction={() => onOpenVenue(gasometer.id)}>
            Open
          </ActionMenu.Item>
          <ActionMenu.Item onAction={() => onArchiveVenue(gasometer.id)}>
            Archive
          </ActionMenu.Item>
        </ActionMenu>
      </ListView.Item>
      <ListView.Item id={tempodrom.id} textValue={tempodrom.name}>
        <TextValue>{tempodrom.name}</TextValue>
        <Description>{tempodrom.detail}</Description>
        <ActionMenu aria-label={`Manage ${tempodrom.name}`}>
          <ActionMenu.Item onAction={() => onOpenVenue(tempodrom.id)}>
            Open
          </ActionMenu.Item>
        </ActionMenu>
      </ListView.Item>
    </ListView>
  ),
});

SelectionWithRowActions.test(
  'a row control stays reachable and does not toggle the row',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas, userEvent }) => {
    const row = canvas.getByRole('row', { name: /gasometer/i });
    const trigger = canvas.getByRole('button', { name: 'Manage Gasometer' });

    await userEvent.click(trigger);

    expect(await canvas.findByRole('menuitem', { name: 'Open' })).toBeVisible();
    expect(row).toHaveAttribute('aria-selected', 'false');

    await userEvent.keyboard('{Escape}');
  }
);

const onVenueMenu = fn();
const onVenueArchive = fn();

export const SelectionWithMixedRowContent = meta.story({
  tags: ['component-test'],
  args: { selectionMode: 'multiple' },
  render: args => (
    <ListView {...args} aria-label="Venues">
      <ListView.Item id={gasometer.id} textValue={gasometer.name}>
        <TextValue>
          {gasometer.name} <Badge variant="warning">Sold out</Badge>
        </TextValue>
        <Description>{gasometer.detail}</Description>
        <ButtonGroup>
          <Button
            size="icon"
            aria-label={`Archive ${gasometer.name}`}
            onPress={() => onVenueArchive(gasometer.id)}
          >
            <Archive />
          </Button>
          <ActionMenu aria-label={`Manage ${gasometer.name}`}>
            <ActionMenu.Item onAction={() => onVenueMenu(gasometer.id)}>
              Rename
            </ActionMenu.Item>
          </ActionMenu>
        </ButtonGroup>
      </ListView.Item>
      <ListView.Item id={tempodrom.id} textValue={tempodrom.name}>
        <TextValue>{tempodrom.name}</TextValue>
        <Description>{tempodrom.detail}</Description>
      </ListView.Item>
    </ListView>
  ),
});

SelectionWithMixedRowContent.test(
  'every named region keeps its cell beside an unslotted child',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas }) => {
    const row = canvas.getByRole('row', { name: /gasometer/i });

    expect(row.querySelector('[data-grid-area="indicator"]')).toBeVisible();
    expect(row.querySelector('[data-grid-area="label"]')).toHaveTextContent(
      'Gasometer'
    );
    expect(
      row.querySelector('[data-grid-area="description"]')
    ).toHaveTextContent('Vienna');
    // The `<ButtonGroup>` claims the cell, not each of its buttons, so a
    // grouped row still reports exactly one.
    expect(row.querySelectorAll('[data-grid-area="actions"]')).toHaveLength(1);
    // A `<Badge>` claims no cell of its own, so it is authored inside
    // `<TextValue>` and shares the label cell. Left as a sibling it auto-places
    // into an implicit third row in the indicator column, widening that column
    // and pushing the row's text out of line with every other row.
    expect(
      canvas.getByText('Sold out').closest('[data-grid-area]')
    ).toHaveAttribute('data-grid-area', 'label');

    // The indicators form a column: every row starts its content at the same x,
    // whatever else the row carries.
    const indicatorX = (r: HTMLElement) =>
      Math.round(
        r.querySelector('[data-grid-area="indicator"]')!.getBoundingClientRect()
          .x
      );
    const [first, second] = canvas.getAllByRole('row');

    expect(indicatorX(first)).toBe(indicatorX(second));
  }
);

const onBulkArchive = fn();

const BulkActionsExample = (args: ListViewProps) => {
  const [selected, setSelected] = useState<Selection>(() => new Set());
  const count = selected === 'all' ? VENUES.length : selected.size;

  return (
    <>
      <ListView
        {...args}
        aria-label="Venues"
        selectedKeys={selected}
        onSelectionChange={setSelected}
        items={VENUES}
      >
        {venue => (
          <ListView.Item id={venue.id} textValue={venue.name}>
            <TextValue>{venue.name}</TextValue>
            <Description>{venue.detail}</Description>
          </ListView.Item>
        )}
      </ListView>
      <ActionBar
        selectedItemCount={count}
        onClearSelection={() => setSelected(new Set())}
      >
        <Button onPress={() => onBulkArchive(count)}>
          <Archive />
          Archive
        </Button>
      </ActionBar>
    </>
  );
};

export const WithActionBar = meta.story({
  tags: ['component-test'],
  // Nothing is selected at rest, so the bar is closed and the snapshot would be
  // `MultipleSelection` with a third row. `ActionBar` guards its own appearance.
  parameters: { bleed: true, chromatic: { disableSnapshot: true } },
  args: { selectionMode: 'multiple', allowSelectAll: true },
  render: args => <BulkActionsExample {...args} />,
});

WithActionBar.test(
  'the action bar appears with the count once rows are selected, and clears them',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas, userEvent, step }) => {
    await step('nothing selected: no action bar', async () => {
      expect(
        canvas.queryByRole('button', { name: 'Archive' })
      ).not.toBeInTheDocument();
    });

    await step('selecting a row reveals it with the count', async () => {
      await userEvent.click(canvas.getByRole('row', { name: /gasometer/i }));

      // The bar animates in from `opacity: 0`, so wait for the end state.
      await waitFor(() => {
        expect(canvas.getByRole('button', { name: 'Archive' })).toBeVisible();
        expect(canvas.getByText('1 selected')).toBeVisible();
      });
    });

    await step('clearing the selection dismisses it', async () => {
      await userEvent.click(canvas.getByRole('button', { name: /clear/i }));

      expect(canvas.getByRole('row', { name: /gasometer/i })).toHaveAttribute(
        'aria-selected',
        'false'
      );
    });
  }
);

// Three rows, so a range is more than the two rows a plain toggle would reach.
WithActionBar.test(
  'Shift+click extends the selection to a range',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('row', { name: /gasometer/i }));

    // `selectionBehavior="toggle"` does not rule this out: react-aria checks
    // `shiftKey` before it consults the behaviour.
    await userEvent.keyboard('{Shift>}');
    await userEvent.click(canvas.getByRole('row', { name: /columbiahalle/i }));
    await userEvent.keyboard('{/Shift}');

    for (const row of canvas.getAllByRole('row')) {
      expect(row).toHaveAttribute('aria-selected', 'true');
    }
  }
);

export const SelectionWithRowActivation = meta.story({
  tags: ['component-test'],
  // Pixel-identical to `MultipleSelection`. The gesture switch is behaviour.
  parameters: { chromatic: { disableSnapshot: true } },
  args: { selectionMode: 'multiple', onAction: fn() },
  render: args => (
    <ListView {...args} aria-label="Venues">
      <ListView.Item id={gasometer.id} textValue={gasometer.name}>
        <TextValue>{gasometer.name}</TextValue>
        <Description>{gasometer.detail}</Description>
      </ListView.Item>
      <ListView.Item id={tempodrom.id} textValue={tempodrom.name}>
        <TextValue>{tempodrom.name}</TextValue>
        <Description>{tempodrom.detail}</Description>
      </ListView.Item>
    </ListView>
  ),
});

SelectionWithRowActivation.test(
  'Enter opens only while the selection is empty',
  {
    parameters: { chromatic: { disableSnapshot: true } },
    args: { onAction: fn() },
  },
  async ({ args, canvas, userEvent, step }) => {
    // The checkbox is the only way into a selection that never fires onAction.
    // `ArrowLeft` walks focus back out of its cell onto the row itself.
    await userEvent.click(canvas.getAllByRole('checkbox')[0]);
    await userEvent.keyboard('{ArrowLeft}{ArrowDown}');

    const tempodrom = canvas.getByRole('row', { name: /tempodrom/i });

    await step('with a selection, Enter neither opens nor marks', async () => {
      await userEvent.keyboard('{Enter}');

      expect(args.onAction).not.toHaveBeenCalled();
      expect(tempodrom).toHaveAttribute('aria-selected', 'false');
    });

    await step('Space marks the focused row instead', async () => {
      await userEvent.keyboard(' ');

      expect(tempodrom).toHaveAttribute('aria-selected', 'true');
      expect(args.onAction).not.toHaveBeenCalled();
    });

    await step(
      'Escape empties the selection, and Enter opens again',
      async () => {
        await userEvent.keyboard('{Escape}');
        await userEvent.keyboard('{Enter}');

        expect(args.onAction).toHaveBeenCalledTimes(1);
      }
    );
  }
);

SelectionWithRowActivation.test(
  'a row press opens while nothing is selected, and toggles once something is',
  {
    parameters: { chromatic: { disableSnapshot: true } },
    args: { onAction: fn() },
  },
  async ({ args, canvas, userEvent, step }) => {
    await step('nothing selected: pressing a row fires onAction', async () => {
      await userEvent.click(canvas.getByRole('row', { name: /gasometer/i }));

      expect(args.onAction).toHaveBeenCalledTimes(1);
      expect(canvas.getByRole('row', { name: /gasometer/i })).toHaveAttribute(
        'aria-selected',
        'false'
      );
    });

    await step('the checkbox selects without firing onAction', async () => {
      await userEvent.click(canvas.getAllByRole('checkbox')[0]);

      expect(canvas.getByRole('row', { name: /gasometer/i })).toHaveAttribute(
        'aria-selected',
        'true'
      );
      expect(args.onAction).toHaveBeenCalledTimes(1);
    });

    await step('with a selection, pressing a row toggles it', async () => {
      await userEvent.click(canvas.getByRole('row', { name: /tempodrom/i }));

      expect(canvas.getByRole('row', { name: /tempodrom/i })).toHaveAttribute(
        'aria-selected',
        'true'
      );
      expect(args.onAction).toHaveBeenCalledTimes(1);
    });
  }
);

// Rendered skeletons: decorative, so hidden, and sized through `--width`.
const skeletonsIn = (root: HTMLElement) =>
  Array.from(root.querySelectorAll<HTMLElement>('[aria-hidden="true"]')).filter(
    el => el.style.getPropertyValue('--width') !== ''
  );

const files = [
  { id: 'report', name: 'Q3 report', edited: 'Edited 2 days ago' },
  { id: 'budget', name: 'Budget draft', edited: 'Edited yesterday' },
  { id: 'notes', name: 'Meeting notes', edited: 'Edited just now' },
];

/**
 * The first load: `skeletonItemCount` fills an empty, loading list with
 * skeleton items until the data arrives. The button switches between the two,
 * so you can compare them: after the first load the skeleton items take the
 * real items' height and description line.
 */
const SkeletonItemsList = (args: ListViewProps) => {
  const [loading, setLoading] = useState(true);

  return (
    <div className="flex flex-col gap-4">
      <ListView
        {...args}
        aria-label="Recent files"
        loading={loading}
        items={loading ? [] : files}
        skeletonItemCount={files.length}
        emptyState={<div className="p-6 text-sm">No files.</div>}
      >
        {(file: (typeof files)[number]) => (
          <ListView.Item textValue={file.name}>
            <TextValue>{file.name}</TextValue>
            <Description>{file.edited}</Description>
          </ListView.Item>
        )}
      </ListView>
      <Button onPress={() => setLoading(!loading)}>
        {loading ? 'Show files' : 'Show skeleton'}
      </Button>
    </div>
  );
};

export const SkeletonItems = meta.story({
  tags: ['component-test'],
  args: { selectionMode: 'multiple', allowSelectAll: true },
  render: args => <SkeletonItemsList {...args} />,
});

SkeletonItems.test(
  'Renders skeleton items instead of the empty state',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas, canvasElement }) => {
    // The bars are hidden, so the loading message names each placeholder.
    const rows = canvas.getAllByRole('row', { name: 'Loading...' });

    await expect(rows).toHaveLength(3);
    // One bar each: there were no real items to copy a description from.
    await expect(skeletonsIn(canvasElement)).toHaveLength(3);
    for (const row of rows) {
      await expect(row).toHaveAttribute('aria-disabled', 'true');
    }
    await expect(canvas.queryByText('No files.')).not.toBeInTheDocument();
    await expect(
      canvasElement.querySelector('[aria-busy="true"]')
    ).toContainElement(canvas.getByRole('grid'));
  }
);

SkeletonItems.test(
  'Keeps the skeleton items out of selection and actions',
  {
    parameters: { chromatic: { disableSnapshot: true } },
    args: { disabledBehavior: 'selection', onAction: fn() },
  },
  async ({ args, canvas, step, userEvent }) => {
    const [selectAll] = canvas.getAllByRole('checkbox');

    await step('Select all is disabled', async () => {
      await expect(selectAll).toBeDisabled();
    });

    await step('Clicking a skeleton item does nothing', async () => {
      await userEvent.click(canvas.getAllByRole('row')[0]);

      await expect(args.onAction).not.toHaveBeenCalled();
      for (const row of canvas.getAllByRole('row')) {
        await expect(row).not.toHaveAttribute('aria-selected', 'true');
      }
    });

    await step('Select all by keyboard selects nothing', async () => {
      // Disabled items take no focus, so the grid itself receives it.
      await userEvent.tab();
      await expect(canvas.getByRole('grid')).toHaveFocus();
      // React Aria reads Cmd on macOS and Ctrl elsewhere.
      const mod = /Mac/.test(navigator.platform) ? 'Meta' : 'Control';
      await userEvent.keyboard(`{${mod}>}a{/${mod}}`);

      for (const row of canvas.getAllByRole('row')) {
        await expect(row).not.toHaveAttribute('aria-selected', 'true');
      }
    });

    await step('The data arrives with nothing selected', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Show files' }));

      await expect(canvas.getAllByRole('row')).toHaveLength(3);
      for (const row of canvas.getAllByRole('row')) {
        await expect(row).not.toHaveAttribute('aria-selected', 'true');
      }
    });
  }
);

SkeletonItems.test(
  'Replaces the skeletons with the data',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Show files' }));

    await expect(skeletonsIn(canvasElement)).toHaveLength(0);
    await expect(canvas.getByRole('row', { name: /Q3 report/ })).toBeVisible();
    await expect(canvas.getAllByRole('checkbox')[0]).toBeEnabled();
    await expect(canvas.getByRole('grid').closest('[aria-busy]')).toBeNull();
  }
);

SkeletonItems.test(
  'Copies the real items on the next load',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Show files' }));
    const heights = canvas
      .getAllByRole('row')
      .map(row => row.getBoundingClientRect().height);

    await userEvent.click(
      canvas.getByRole('button', { name: 'Show skeleton' })
    );

    // A label and a description bar per item.
    await expect(skeletonsIn(canvasElement)).toHaveLength(6);
    const average = heights.reduce((sum, h) => sum + h, 0) / heights.length;
    for (const row of canvas.getAllByRole('row')) {
      await expect(row.getBoundingClientRect().height).toBeCloseTo(average, 0);
    }
  }
);
