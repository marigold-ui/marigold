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
import { alphaOf } from '../contrast.utils';
import { fillOf } from '../control.utils';
import { Skeleton, type SkeletonProps } from './Skeleton';

// Placeholders are aria-hidden, so role queries can't reach them. Each one
// carries its own size variables, which nothing else in these stories sets.
const skeletonsIn = (root: HTMLElement) =>
  Array.from(
    root.querySelectorAll<HTMLElement>('[aria-hidden="true"][style*="--width"]')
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
      control: { type: 'radio' },
      options: ['default', 'rounded'],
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
 * The `rounded` variant fully rounds the ends: a circle for an avatar when
 * width and height match, a pill for a badge.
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
      <Skeleton width={16} height={5} variant="rounded" />
    </Inline>
  ),
});

Rounded.test(
  'turns a square into a circle',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvasElement }) => {
    const [avatar] = skeletonsIn(canvasElement);
    const { width, height } = avatar.getBoundingClientRect();

    await expect(width).toBe(height);
    await expect(
      parseFloat(getComputedStyle(avatar).borderTopLeftRadius)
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
        <Skeleton width={32} height="3.5" />
        <Skeleton height={9} />
      </Stack>
      <div className="w-80">
        <Card aria-hidden="true" stretch>
          <Card.Content>
            <Inline space="related" alignY="center" noWrap>
              <Skeleton width={12} height={12} variant="rounded" />
              <Stack space="related" stretch>
                <Skeleton width="1/2" height={5} />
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
    // After the label and the input comes the card's avatar.
    const avatar = skeletonsIn(canvasElement)[2];
    const { width, height } = avatar.getBoundingClientRect();

    await expect(width).toBeGreaterThan(0);
    await expect(width).toBe(height);
  }
);

type Canvas = ReturnType<typeof within>;

// The size table on the docs page, row by row. Only the rows that claim an
// exact height: text bars are thinner than their line on purpose, and a
// title or a description falls between two steps of the scale.
const sizeTable: {
  standsInFor: string;
  height: SkeletonProps['height'];
  width: SkeletonProps['width'];
  variant?: SkeletonProps['variant'];
  component: ReactNode;
  find: (row: Canvas) => HTMLElement;
}[] = [
  {
    standsInFor: 'Small text, full line',
    height: 5,
    width: '3/4',
    component: <Text size="sm">Stadtpark, Bielefeld</Text>,
    find: row => row.getByText('Stadtpark, Bielefeld'),
  },
  {
    standsInFor: 'Body text, full line',
    height: 6,
    width: '3/4',
    component: <Text>Summer Open Air</Text>,
    find: row => row.getByText('Summer Open Air'),
  },
  {
    standsInFor: 'Label',
    height: '3.5',
    width: 32,
    component: <TextField label="Venue" />,
    find: row => row.getByText('Venue'),
  },
  {
    standsInFor: 'Input',
    height: 9,
    width: 'full',
    component: <TextField aria-label="Venue" />,
    find: row => row.getByRole('textbox'),
  },
  {
    standsInFor: 'Button',
    height: 9,
    width: 24,
    component: <Button>Save</Button>,
    find: row => row.getByRole('button'),
  },
  {
    standsInFor: 'Small button',
    height: 8,
    width: 24,
    component: <Button size="small">Edit</Button>,
    find: row => row.getByRole('button'),
  },
  {
    standsInFor: 'Large button',
    height: 10,
    width: 24,
    component: <Button size="large">Buy</Button>,
    find: row => row.getByRole('button'),
  },
  {
    standsInFor: 'Badge',
    height: 5,
    width: 16,
    variant: 'rounded',
    component: <Badge>Draft</Badge>,
    find: row => row.getByText('Draft'),
  },
  {
    standsInFor: 'Tag',
    height: 6,
    width: 20,
    component: (
      <Tag.Group aria-label="Genres">
        <Tag id="jazz">Jazz</Tag>
      </Tag.Group>
    ),
    find: row => row.getByRole('row'),
  },
];

// The props as JSX, as the docs table writes them: `height={9} width="full"`.
const propsOf = (props: Record<string, string | number | undefined>) =>
  Object.entries(props)
    .filter(([, value]) => value !== undefined)
    .map(([name, value]) =>
      typeof value === 'number' ? `${name}={${value}}` : `${name}="${value}"`
    )
    .join(' ');

/**
 * The size table from the docs page: each row shows the real component and
 * the skeleton that stands in for it, with the props the table gives. Both
 * must be equally tall, which the test checks, so a theme change can't leave
 * the docs table wrong.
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
      {sizeTable.map(({ standsInFor, component, height, width, variant }) => (
        <div
          key={standsInFor}
          role="group"
          aria-label={standsInFor}
          className="border-border col-span-4 grid grid-cols-subgrid items-center border-t py-3"
        >
          <Text size="sm">{standsInFor}</Text>
          <div>{component}</div>
          <Skeleton height={height} width={width} variant={variant} />
          <code className="text-xs">{propsOf({ height, width, variant })}</code>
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
