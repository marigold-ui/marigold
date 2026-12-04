import type { ReactNode } from 'react';
import { useState } from 'react';
import { expect } from 'storybook/test';
import preview from '.storybook/preview';
import { Button } from '../Button/Button';
import { Card } from '../Card/Card';
import { Columns } from '../Columns/Columns';
import { Dialog } from '../Dialog/Dialog';
import { Drawer } from '../Drawer/Drawer';
import { Form } from '../Form/Form';
import { Inline } from '../Inline/Inline';
import { Panel } from '../Panel/Panel';
import { OverlayContainerProvider } from '../Provider/OverlayContainerProvider';
import { Stack } from '../Stack/Stack';
import { Text } from '../Text/Text';
import { Title } from '../Title/Title';
import { Divider } from './Divider';

const meta = preview.meta({
  title: 'Components/Divider',
  component: Divider,
  argTypes: {
    variant: {
      control: {
        type: 'select',
      },
      options: ['default', 'bold'],
      description: 'Thick or thin line',
      table: {
        defaultValue: {
          summary: 'default',
        },
      },
    },
    size: {
      control: {
        type: 'text',
      },
      description: 'size',
    },
    orientation: {
      control: {
        type: 'select',
      },
      options: ['horizontal', 'vertical'],
      description: 'Orientation of the divider',
      table: {
        defaultValue: {
          summary: 'horizontal',
        },
      },
    },
  },
  args: {
    variant: 'default',
  },
});

export const Basic = meta.story({
  render: args => (
    <>
      <p>Above</p>
      <Divider {...args} />
      <p>Below</p>
    </>
  ),
});

export const Bold = meta.story({
  args: {
    variant: 'bold',
  },
  render: args => (
    <>
      <p>Above</p>
      <Divider {...args} />
      <p>Below</p>
    </>
  ),
});

export const Vertical = meta.story({
  args: {
    orientation: 'vertical',
  },
  render: args => (
    <Inline space={2}>
      <p>Left</p>
      <Divider {...args} />
      <p>Right</p>
    </Inline>
  ),
});
export const VerticalAndBold = meta.story({
  args: {
    orientation: 'vertical',
    variant: 'bold',
  },
  render: args => (
    <Inline space={2}>
      <p>Left</p>
      <Divider {...args} />
      <p>Right</p>
    </Inline>
  ),
});

const insetOf = (el: HTMLElement, part: HTMLElement) => {
  const a = el.getBoundingClientRect();
  const b = part.getBoundingClientRect();
  return { left: a.left - b.left, right: b.right - a.right };
};

const expectEdgeToEdge = async (divider: HTMLElement, part: HTMLElement) => {
  const { left, right } = insetOf(divider, part);
  await expect(Math.abs(left)).toBeLessThan(1);
  await expect(Math.abs(right)).toBeLessThan(1);
};

const expectInset = async (divider: HTMLElement, part: HTMLElement) => {
  const { left, right } = insetOf(divider, part);
  await expect(left).toBeGreaterThan(1);
  await expect(right).toBeGreaterThan(1);
};

const parentOf = (el: HTMLElement) => el.parentElement!;

export const InSurfaceContent = meta.story({
  tags: ['component-test'],
  render: args => (
    <Card stretch>
      <Card.Header>
        <Title>Event settings</Title>
      </Card.Header>
      <Card.Content>
        <Stack space="regular">
          <Text>Breaks out of the content padding.</Text>
          <Divider {...args} />
          <Text>Nested in Columns, keeps the inset.</Text>
          <Columns columns={[1, 1]} space="regular">
            <Stack space="related">
              <Text>Left</Text>
              <Divider {...args} />
            </Stack>
            <Text>Right</Text>
          </Columns>
          <Stack space="related" alignX="left">
            <Text>A left-aligned Stack keeps the inset.</Text>
            <Divider {...args} />
          </Stack>
          <Stack space="related">
            <Text>A nested Stack keeps the inset.</Text>
            <Divider {...args} />
          </Stack>
        </Stack>
      </Card.Content>
    </Card>
  ),
});

InSurfaceContent.test(
  'A divider in a top-level Stack reaches the content edges',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas }) => {
    const [topLevel] = canvas.getAllByRole('separator');

    await expectEdgeToEdge(topLevel, parentOf(parentOf(topLevel)));
  }
);

InSurfaceContent.test(
  'A nested divider keeps the inset',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas }) => {
    const [topLevel, inColumns, inLeftStack, inNestedStack] =
      canvas.getAllByRole('separator');
    const part = parentOf(parentOf(topLevel));

    await expectInset(inColumns, part);
    await expectInset(inLeftStack, part);
    await expectInset(inNestedStack, part);
  }
);

export const InPanelContent = meta.story({
  tags: ['component-test'],
  render: args => (
    <Panel>
      <Panel.Header>
        <Title>Organizer</Title>
      </Panel.Header>
      <Panel.Content>
        <Text>Contact</Text>
        <Divider {...args} />
        <Text>Billing</Text>
      </Panel.Content>
    </Panel>
  ),
});

InPanelContent.test(
  'A direct child divider reaches the content edges',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas }) => {
    const divider = canvas.getByRole('separator');

    await expectEdgeToEdge(divider, parentOf(divider));
  }
);

export const InFormContent = meta.story({
  tags: ['component-test'],
  render: args => (
    <Panel>
      <Panel.Header>
        <Title>Bulk edit</Title>
      </Panel.Header>
      <Panel.Content>
        <Form>
          <Text>Directly in the form</Text>
          <Divider {...args} />
          <Stack space="related">
            <Text>In a Stack inside the form</Text>
            <Divider {...args} />
          </Stack>
        </Form>
      </Panel.Content>
    </Panel>
  ),
});

InFormContent.test(
  'A form lets dividers through like a Stack',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas }) => {
    const [inForm, inFormStack] = canvas.getAllByRole('separator');
    const part = parentOf(parentOf(inForm));

    await expectEdgeToEdge(inForm, part);
    await expectEdgeToEdge(inFormStack, part);
  }
);

export const InNarrowFormContent = meta.story({
  tags: ['component-test'],
  render: args => (
    <Panel>
      <Panel.Header>
        <Title>Narrow form</Title>
      </Panel.Header>
      <Panel.Content>
        <Form maxWidth={64}>
          <Text>A form narrower than the content</Text>
          <Divider {...args} />
        </Form>
      </Panel.Content>
    </Panel>
  ),
});

InNarrowFormContent.test(
  'A narrower form keeps its divider inside the form',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas }) => {
    const divider = canvas.getByRole('separator');

    await expectEdgeToEdge(divider, parentOf(divider));
  }
);

export const InUnstyledFormContent = meta.story({
  tags: ['component-test'],
  render: args => (
    <Panel>
      <Panel.Header>
        <Title>Unstyled form</Title>
      </Panel.Header>
      <Panel.Content>
        <Form unstyled maxWidth={64}>
          <Text>An unstyled form ignores its maxWidth</Text>
          <Divider {...args} />
        </Form>
      </Panel.Content>
    </Panel>
  ),
});

InUnstyledFormContent.test(
  'An unstyled form lets dividers through despite a maxWidth',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas }) => {
    const divider = canvas.getByRole('separator');

    await expectEdgeToEdge(divider, parentOf(parentOf(divider)));
  }
);

export const InPanelCollapsibleContent = meta.story({
  tags: ['component-test'],
  render: args => (
    <Panel>
      <Panel.Collapsible defaultExpanded>
        <Panel.CollapsibleHeader>
          <Title>Advanced options</Title>
        </Panel.CollapsibleHeader>
        <Panel.CollapsibleContent>
          <Text>Tracking</Text>
          <Divider {...args} />
          <Text>Custom URL</Text>
        </Panel.CollapsibleContent>
      </Panel.Collapsible>
    </Panel>
  ),
});

InPanelCollapsibleContent.test(
  'A divider in collapsible content reaches the content edges',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas }) => {
    const divider = canvas.getByRole('separator');

    await expectEdgeToEdge(divider, parentOf(divider));
  }
);

export const InBledContent = meta.story({
  tags: ['component-test'],
  render: args => (
    <Card stretch aria-label="Bled content">
      <Card.Content bleed>
        <Text>Bled content</Text>
        <Divider {...args} />
      </Card.Content>
    </Card>
  ),
});

InBledContent.test(
  'A divider in bled content does not overflow',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas }) => {
    const divider = canvas.getByRole('separator');

    await expectEdgeToEdge(divider, parentOf(divider));
  }
);

// Renders an open overlay inside the canvas instead of portalling it away.
const OverlayCell = ({ id, children }: { id: string; children: ReactNode }) => {
  const [cell, setCell] = useState<HTMLDivElement | null>(null);

  return (
    <div
      id={id}
      ref={setCell}
      className="relative h-112 transform-[translateZ(0)] overflow-hidden"
    >
      {cell && (
        <OverlayContainerProvider container={id}>
          {children}
        </OverlayContainerProvider>
      )}
    </div>
  );
};

export const InDialogContent = meta.story({
  tags: ['component-test'],
  render: args => (
    <OverlayCell id="divider-dialog">
      <Dialog open size="xsmall">
        <Dialog.Title>Edit event</Dialog.Title>
        <Dialog.Content>
          <Text>Details</Text>
          <Divider {...args} />
          <Text>Pricing</Text>
        </Dialog.Content>
        <Dialog.Actions>
          <Button slot="close">Cancel</Button>
        </Dialog.Actions>
      </Dialog>
    </OverlayCell>
  ),
});

InDialogContent.test(
  'A divider lines up with the dialog edges',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas }) => {
    const divider = await canvas.findByRole('separator');

    await expectEdgeToEdge(divider, parentOf(divider));
  }
);

export const InDrawerContent = meta.story({
  tags: ['component-test'],
  render: args => (
    <OverlayCell id="divider-drawer">
      <Drawer open>
        <Drawer.Title>Edit events</Drawer.Title>
        <Drawer.Content>
          <Form>
            <Stack space="regular">
              <Text>Status</Text>
              <Divider {...args} />
              <Text>Visibility</Text>
            </Stack>
          </Form>
        </Drawer.Content>
        <Drawer.Actions>
          <Button slot="close">Cancel</Button>
        </Drawer.Actions>
      </Drawer>
    </OverlayCell>
  ),
});

InDrawerContent.test(
  'A divider in a form and Stack lines up with the drawer edges',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas }) => {
    const divider = await canvas.findByRole('separator');

    await expectEdgeToEdge(
      divider,
      divider.closest<HTMLElement>('[data-slot=content]')!
    );
  }
);

export const InBledDrawerContent = meta.story({
  tags: ['component-test'],
  render: args => (
    <OverlayCell id="divider-bled-drawer">
      <Drawer open>
        <Drawer.Title>Edit events</Drawer.Title>
        <Drawer.Content bleed>
          <Text>Status</Text>
          <Divider {...args} />
          <Text>Visibility</Text>
        </Drawer.Content>
        <Drawer.Actions>
          <Button slot="close">Cancel</Button>
        </Drawer.Actions>
      </Drawer>
    </OverlayCell>
  ),
});

InBledDrawerContent.test(
  'A divider in bled drawer content does not overflow',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas }) => {
    const divider = await canvas.findByRole('separator');

    await expectEdgeToEdge(divider, parentOf(divider));
  }
);
