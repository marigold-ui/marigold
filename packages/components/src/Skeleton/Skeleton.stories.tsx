import type { ReactNode } from 'react';
import { expect, within } from 'storybook/test';
import preview from '.storybook/preview';
import { Badge } from '../Badge/Badge';
import { Button } from '../Button/Button';
import { Card } from '../Card/Card';
import { Inline } from '../Inline/Inline';
import { Stack } from '../Stack/Stack';
import { Table } from '../Table/Table';
import { Tag } from '../TagGroup/Tag';
import { Text } from '../Text/Text';
import { TextField } from '../TextField/TextField';
import { Title } from '../Title/Title';
import { alphaOf } from '../contrast.utils';
import { fillOf } from '../control.utils';
import { Skeleton, type SkeletonProps } from './Skeleton';

// Placeholders are aria-hidden, so role queries can't reach them. The pulse
// tells them apart from other hidden boxes, such as a table's.
const skeletonsIn = (root: HTMLElement) =>
  Array.from(
    root.querySelectorAll<HTMLElement>(
      'div[aria-hidden="true"][class*="animate-pulse"]'
    )
  );

const meta = preview.meta({
  title: 'Components/Skeleton',
  component: Skeleton,
  argTypes: {
    width: {
      control: { type: 'text' },
      description: 'Spacing-scale value, fraction or keyword',
    },
    height: {
      control: { type: 'text' },
      description: 'Spacing-scale value',
    },
    variant: {
      control: { type: 'select' },
      options: [
        'text',
        'label',
        'description',
        'title',
        'field',
        'button',
        'badge',
        'tag',
        'rounded',
      ],
    },
    size: {
      control: { type: 'radio' },
      options: ['default', 'small', 'large'],
    },
  },
});

export const Basic = meta.story({
  tags: ['component-test'],
  parameters: { chromatic: { disableSnapshot: true } },
  args: {
    width: '1/2',
  },
  render: args => <Skeleton {...args} />,
});

/**
 * Text lines take the default height, a bar slightly thinner than the line.
 * Taller blocks stand in for headings, inputs and media.
 */
export const Sizes = meta.story({
  tags: ['component-test'],
  render: () => (
    <Stack space="regular">
      <Skeleton width="1/3" height={6} />
      <Stack space="related">
        <Skeleton />
        <Skeleton />
        <Skeleton width="2/3" />
      </Stack>
      <Skeleton height={32} />
    </Stack>
  ),
});

/**
 * The `rounded` variant fully rounds the ends: a circle for a round image when
 * width and height match. A badge has a variant of its own.
 */
export const Rounded = meta.story({
  tags: ['component-test'],
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Inline space="related" alignY="center">
      <Skeleton width={10} height={10} variant="rounded" />
      <Stack space="related">
        <Skeleton width={40} />
        <Skeleton width={24} height={3} />
      </Stack>
      <Skeleton variant="badge" />
    </Inline>
  ),
});

Rounded.test(
  'turns a square into a circle',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvasElement }) => {
    const [image] = skeletonsIn(canvasElement);
    const { width, height } = image.getBoundingClientRect();

    await expect(width).toBe(height);
    await expect(
      parseFloat(getComputedStyle(image).borderTopLeftRadius)
    ).toBeGreaterThanOrEqual(width / 2);
  }
);

/**
 * The fill derives from the text colour, so the placeholder stays visible on
 * the page background, a white surface and a tinted row alike.
 */
export const OnBackgrounds = meta.story({
  tags: ['component-test'],
  render: () => (
    <Stack space="regular">
      <div className="bg-surface border-surface-border rounded border p-4">
        <Skeleton width="2/3" />
      </div>
      <div className="bg-background text-foreground border-surface-border rounded border p-4">
        <Skeleton width="2/3" />
      </div>
      <div className="bg-selected text-foreground rounded p-4">
        <Skeleton width="2/3" />
      </div>
    </Stack>
  ),
});

OnBackgrounds.test(
  'stays a translucent tint on every ground',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvasElement }) => {
    const skeletons = skeletonsIn(canvasElement);

    await expect(skeletons).toHaveLength(3);

    for (const skeleton of skeletons) {
      const alpha = alphaOf(fillOf(skeleton));

      await expect(alpha).toBeGreaterThan(0);
      await expect(alpha).toBeLessThan(255);
    }
  }
);

/**
 * Skeletons mirror the layout they stand in for, so nothing jumps once the
 * content arrives. Here: a field (label and input) and a card.
 *
 * Fractions are relative to the container. A card sizes itself to its
 * content, and placeholders have none, so the card takes `stretch` and a
 * width from outside, as a card grid gives it.
 */
export const Composition = meta.story({
  tags: ['component-test'],
  render: () => (
    <Stack space="group">
      <Stack space="tight">
        <Skeleton variant="label" />
        <Skeleton variant="field" />
      </Stack>
      <div className="w-80">
        <Card aria-hidden="true" stretch>
          <Card.Content>
            <Inline space="related" alignY="center" noWrap>
              <Skeleton width={12} height={12} variant="rounded" />
              <Stack space="related" stretch>
                <Skeleton variant="title" />
                <Skeleton />
                <Skeleton width="3/4" />
              </Stack>
            </Inline>
          </Card.Content>
        </Card>
      </div>
    </Stack>
  ),
});

Composition.test(
  'keeps a fixed size in a row that has no room to spare',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvasElement }) => {
    // After the label and the input comes the card's round image.
    const image = skeletonsIn(canvasElement)[2];
    const { width, height } = image.getBoundingClientRect();

    await expect(width).toBeGreaterThan(0);
    await expect(width).toBe(height);
  }
);

type Canvas = ReturnType<typeof within>;

// The variants from the docs page, each next to the component it stands in
// for, plus the full-line heights the page gives for text. Only rows that
// claim an exact height: a text bar is thinner than its line on purpose.
const sizeTable: {
  standsInFor: string;
  props: Pick<SkeletonProps, 'variant' | 'size' | 'height' | 'width'>;
  component: ReactNode;
  find: (row: Canvas) => HTMLElement;
}[] = [
  {
    standsInFor: 'Small text, full line',
    props: { height: 5, width: '3/4' },
    component: <Text size="sm">Stadtpark, Bielefeld</Text>,
    find: row => row.getByText('Stadtpark, Bielefeld'),
  },
  {
    standsInFor: 'Body text, full line',
    props: { height: 6, width: '3/4' },
    component: <Text>Summer Open Air</Text>,
    find: row => row.getByText('Summer Open Air'),
  },
  {
    standsInFor: 'Label',
    props: { variant: 'label' },
    component: <TextField label="Venue" />,
    find: row => row.getByText('Venue'),
  },
  {
    standsInFor: 'Description',
    props: { variant: 'description' },
    component: <TextField aria-label="Venue" description="As on the ticket" />,
    find: row => row.getByText('As on the ticket'),
  },
  {
    standsInFor: 'Card title',
    props: { variant: 'title' },
    component: (
      <Card>
        <Card.Header>
          <Title>Summer Open Air</Title>
        </Card.Header>
      </Card>
    ),
    find: row => row.getByText('Summer Open Air'),
  },
  {
    standsInFor: 'Input',
    props: { variant: 'field' },
    component: <TextField aria-label="Venue" />,
    find: row => row.getByRole('textbox'),
  },
  {
    standsInFor: 'Button',
    props: { variant: 'button' },
    component: <Button>Save</Button>,
    find: row => row.getByRole('button'),
  },
  {
    standsInFor: 'Small button',
    props: { variant: 'button', size: 'small' },
    component: <Button size="small">Edit</Button>,
    find: row => row.getByRole('button'),
  },
  {
    standsInFor: 'Large button',
    props: { variant: 'button', size: 'large' },
    component: <Button size="large">Buy</Button>,
    find: row => row.getByRole('button'),
  },
  {
    standsInFor: 'Badge',
    props: { variant: 'badge' },
    component: <Badge>Draft</Badge>,
    find: row => row.getByText('Draft'),
  },
  {
    standsInFor: 'Tag',
    props: { variant: 'tag' },
    component: (
      <Tag.Group aria-label="Genres">
        <Tag id="jazz">Jazz</Tag>
      </Tag.Group>
    ),
    find: row => row.getByRole('row'),
  },
];

// The props as JSX, as the docs write them: `variant="button" size="small"`.
const propsOf = (props: Record<string, string | number | undefined>) =>
  Object.entries(props)
    .filter(([, value]) => value !== undefined)
    .map(([name, value]) =>
      typeof value === 'number' ? `${name}={${value}}` : `${name}="${value}"`
    )
    .join(' ');

/**
 * Each variant next to the real component it stands in for. Both must be
 * equally tall, which the test checks, so a theme change to a component
 * can't leave its skeleton behind.
 */
export const SizeTable = meta.story({
  tags: ['component-test'],
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <div className="grid grid-cols-[10rem_14rem_14rem_auto] items-center gap-x-6">
      {['Stands in for', 'Component', 'Skeleton', 'Props'].map(heading => (
        <Text key={heading} size="sm" variant="muted">
          {heading}
        </Text>
      ))}
      {sizeTable.map(({ standsInFor, component, props }) => (
        <div
          key={standsInFor}
          role="group"
          aria-label={standsInFor}
          className="border-border col-span-4 grid grid-cols-subgrid items-center border-t py-3"
        >
          <Text size="sm">{standsInFor}</Text>
          <div>{component}</div>
          <div>
            <Skeleton {...props} />
          </div>
          <code className="text-xs">{propsOf(props)}</code>
        </div>
      ))}
    </div>
  ),
});

SizeTable.test(
  'makes each skeleton as tall as the component it stands in for',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas, step }) => {
    for (const { standsInFor, find } of sizeTable) {
      await step(standsInFor, async () => {
        const row = canvas.getByRole('group', { name: standsInFor });
        const [skeleton] = skeletonsIn(row);

        await expect(skeleton.getBoundingClientRect().height).toBe(
          find(within(row)).getBoundingClientRect().height
        );
      });
    }
  }
);

const columns = [
  { name: 'Name', width: '3/4', alignX: 'left' },
  { name: 'Email', width: 'full', alignX: 'left' },
  { name: 'Total', width: '1/2', alignX: 'right' },
] as const;

const skeletonRows = Array.from({ length: 5 }, (_, i) => `skeleton-${i}`);

/**
 * Skeleton rows inside the real table, for the first load. The header stays
 * real, and `loading` on the table marks it busy and announces the load, so
 * the placeholders themselves stay silent.
 */
export const InTable = meta.story({
  tags: ['component-test'],
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Table
      aria-label="Orders"
      loading
      selectionMode="multiple"
      // Placeholder rows can't be selected, but the checkbox column stays.
      disabledKeys={skeletonRows}
      // "Select all" would also select the real rows once they arrive, so keep it empty.
      selectedKeys={[]}
    >
      <Table.Header>
        {columns.map(({ name, alignX }, i) => (
          <Table.Column key={name} rowHeader={i === 0} alignX={alignX}>
            {name}
          </Table.Column>
        ))}
      </Table.Header>
      <Table.Body>
        {skeletonRows.map(id => (
          <Table.Row key={id} id={id}>
            {columns.map(({ name, width }, i) => (
              // A row header needs text for type-to-select, and there is none yet.
              <Table.Cell key={name} textValue={i === 0 ? '' : undefined}>
                <Skeleton width={width} />
              </Table.Cell>
            ))}
          </Table.Row>
        ))}
      </Table.Body>
    </Table>
  ),
});

// Table's own `Loading` story guards the busy state and the announcement.
InTable.test(
  'renders one placeholder per cell',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvasElement }) => {
    await expect(skeletonsIn(canvasElement)).toHaveLength(15);
  }
);

InTable.test(
  'follows the alignment of its column',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvasElement }) => {
    // The last placeholder sits in the right-aligned "Total" column.
    const skeleton = skeletonsIn(canvasElement).at(-1)!;
    const cell = skeleton.closest<HTMLElement>('[data-cell-content]')!;

    await expect(skeleton.getBoundingClientRect().right).toBeCloseTo(
      cell.getBoundingClientRect().right,
      0
    );
  }
);

InTable.test(
  'keeps placeholder rows out of selection',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas, userEvent }) => {
    const [selectAll, ...rowCheckboxes] = canvas.getAllByRole('checkbox');

    await expect(rowCheckboxes).toHaveLength(5);
    for (const checkbox of rowCheckboxes) {
      await expect(checkbox).toBeDisabled();
    }

    await userEvent.click(selectAll);

    await expect(selectAll).not.toBeChecked();
    for (const row of canvas.getAllByRole('row').slice(1)) {
      await expect(row).not.toHaveAttribute('aria-selected', 'true');
    }
  }
);

InTable.test(
  'keeps keyboard focus out of placeholder rows',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas, userEvent }) => {
    const placeholderRows = canvas.getAllByRole('row').slice(1);

    await userEvent.tab();
    await userEvent.keyboard('{ArrowDown}{ArrowDown}');

    // Focus reached the table and stayed there, so the check below can't pass
    // by focus missing the table.
    await expect(canvas.getByRole('grid', { name: 'Orders' })).toHaveFocus();
    for (const row of placeholderRows) {
      await expect(row.contains(document.activeElement)).toBe(false);
    }
  }
);
