import { expect } from 'storybook/test';
import preview from '.storybook/preview';
import { ArrowUp } from '@marigold/icons';
import { NumericFormat } from '@marigold/system';
import { Badge } from '../Badge/Badge';
import { Headline } from '../Headline/Headline';
import { Inline } from '../Inline/Inline';
import { Stack } from '../Stack/Stack';
import { Text } from '../Text/Text';
import { VisuallyHidden } from '../VisuallyHidden/VisuallyHidden';
import { DataList } from './DataList';

const meta = preview.meta({
  title: 'Components/DataList',
  component: DataList,
  argTypes: {
    orientation: {
      control: { type: 'radio' },
      options: ['horizontal', 'vertical'],
      description: 'Where the label sits: beside or above the value',
      table: { defaultValue: { summary: 'horizontal' } },
    },
    alignValue: {
      control: { type: 'radio' },
      options: ['right', 'left'],
      description: 'How values line up in a horizontal list',
      table: { defaultValue: { summary: 'right' } },
    },
    size: {
      control: { type: 'radio' },
      options: ['default', 'large'],
      description: 'Size of the values. `large` makes them key figures',
      table: { defaultValue: { summary: 'default' } },
    },
  },
  args: {
    orientation: 'horizontal',
    alignValue: 'right',
  },
});

// Use case 1: facts in a narrow panel, label beside the value.
export const Basic = meta.story({
  tags: ['component-test'],
  decorators: [
    Story => (
      <div className="max-w-80">
        <Story />
      </div>
    ),
  ],
  render: args => (
    <DataList {...args} aria-label="Subscription">
      <DataList.Item>
        <DataList.Label>Plan</DataList.Label>
        <DataList.Value>Pro, yearly</DataList.Value>
      </DataList.Item>
      <DataList.Item>
        <DataList.Label>Users</DataList.Label>
        <DataList.Value>18 of 25</DataList.Value>
      </DataList.Item>
      <DataList.Item>
        <DataList.Label>Next invoice</DataList.Label>
        <DataList.Value>1 Jan 2027</DataList.Value>
      </DataList.Item>
      <DataList.Item>
        <DataList.Label>Support</DataList.Label>
        <DataList.Value>
          <Badge variant="success">Priority</Badge>
        </DataList.Value>
      </DataList.Item>
    </DataList>
  ),
});

Basic.test(
  'Renders a description list of label and value pairs',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas }) => {
    const list = canvas.getByLabelText('Subscription');
    await expect(list.tagName).toBe('DL');

    const terms = canvas.getAllByRole('term');
    const definitions = canvas.getAllByRole('definition');
    await expect(terms.map(t => t.textContent)).toEqual([
      'Plan',
      'Users',
      'Next invoice',
      'Support',
    ]);
    await expect(definitions).toHaveLength(4);

    // Every term is directly followed by its value inside one item.
    for (const term of terms) {
      await expect(term.nextElementSibling?.tagName).toBe('DD');
    }
  }
);

Basic.test(
  'Pushes values to the end of the row by default',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas }) => {
    const list = canvas.getByLabelText('Subscription');
    const value = canvas.getByText('Pro, yearly');

    await expect(
      Math.round(
        list.getBoundingClientRect().right - value.getBoundingClientRect().right
      )
    ).toBe(0);
  }
);

// Use case 2: an overview in a wide panel, label above the value, in columns.
export const Overview = meta.story({
  tags: ['component-test'],
  args: { orientation: 'vertical' },
  render: args => (
    <DataList {...args} aria-label="Overview">
      <DataList.Item>
        <DataList.Label>Date</DataList.Label>
        <DataList.Value>Sat, 12 Dec 2026</DataList.Value>
      </DataList.Item>
      <DataList.Item>
        <DataList.Label>Doors</DataList.Label>
        <DataList.Value>19:00</DataList.Value>
      </DataList.Item>
      <DataList.Item>
        <DataList.Label>Venue</DataList.Label>
        <DataList.Value>Hillcrest Open Pavilion</DataList.Value>
      </DataList.Item>
      <DataList.Item>
        <DataList.Label>Capacity</DataList.Label>
        <DataList.Value>1,700</DataList.Value>
      </DataList.Item>
      <DataList.Item>
        <DataList.Label>Organiser</DataList.Label>
        <DataList.Value>Riverside Events GmbH</DataList.Value>
      </DataList.Item>
      <DataList.Item>
        <DataList.Label>Status</DataList.Label>
        <DataList.Value>
          <Badge variant="success">On sale</Badge>
        </DataList.Value>
      </DataList.Item>
    </DataList>
  ),
});

Overview.test(
  'Puts the label above the value',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas }) => {
    const label = canvas.getByText('Venue');
    const value = canvas.getByText('Hillcrest Open Pavilion');

    await expect(label.getBoundingClientRect().bottom).toBeLessThanOrEqual(
      value.getBoundingClientRect().top
    );
  }
);

// Use case 3: several lists whose label columns line up.
export const Group = meta.story({
  tags: ['component-test'],
  args: { alignValue: 'left' },
  render: args => (
    <DataList.Group>
      <Headline level={3}>Source</Headline>
      <DataList {...args} aria-label="Source">
        <DataList.Item>
          <DataList.Label>Subscription</DataList.Label>
          <DataList.Value>Season 2026/27</DataList.Value>
        </DataList.Item>
        <DataList.Item>
          <DataList.Label>Bundles</DataList.Label>
          <DataList.Value>4 of 4</DataList.Value>
        </DataList.Item>
      </DataList>
      <Headline level={3}>Bookings</Headline>
      <DataList {...args} aria-label="Bookings">
        <DataList.Item>
          <DataList.Label>Internal bookings</DataList.Label>
          <DataList.Value>Copied as reservations</DataList.Value>
        </DataList.Item>
        <DataList.Item>
          <DataList.Label>Filter</DataList.Label>
          <DataList.Value>Only paid orders</DataList.Value>
        </DataList.Item>
      </DataList>
    </DataList.Group>
  ),
});

Group.test(
  'Lines up the values of every list in the group',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas }) => {
    const first = canvas.getByText('Season 2026/27');
    const second = canvas.getByText('Copied as reservations');

    await expect(Math.round(first.getBoundingClientRect().left)).toBe(
      Math.round(second.getBoundingClientRect().left)
    );
  }
);

// A list wrapped with its heading is no direct child of the group, so it can't
// share the group's columns. It keeps its own two columns instead.
export const GroupWithWrappedLists = meta.story({
  tags: ['component-test'],
  args: { alignValue: 'left' },
  render: args => (
    <DataList.Group>
      <Stack space="related">
        <Headline level={3}>Source</Headline>
        <DataList {...args} aria-label="Source">
          <DataList.Item>
            <DataList.Label>Subscription</DataList.Label>
            <DataList.Value>Season 2026/27</DataList.Value>
          </DataList.Item>
        </DataList>
      </Stack>
      <Stack space="related">
        <Headline level={3}>Bookings</Headline>
        <DataList {...args} aria-label="Bookings">
          <DataList.Item>
            <DataList.Label>Internal bookings</DataList.Label>
            <DataList.Value>Copied as reservations</DataList.Value>
          </DataList.Item>
        </DataList>
      </Stack>
    </DataList.Group>
  ),
});

GroupWithWrappedLists.test(
  'Keeps the value beside its label in a wrapped list',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas }) => {
    for (const text of ['Subscription', 'Internal bookings']) {
      const label = canvas.getByText(text);
      const value = label.nextElementSibling as HTMLElement;

      await expect(value.getBoundingClientRect().left).toBeGreaterThan(
        label.getBoundingClientRect().right
      );
      await expect(Math.round(value.getBoundingClientRect().top)).toBeLessThan(
        Math.round(label.getBoundingClientRect().bottom)
      );
    }
  }
);

// Use case 4: an amount breakdown, any content in the label, figures right-aligned.
const Marker = ({ color }: { color: string }) => (
  <span
    aria-hidden="true"
    className={`mr-2 inline-block size-2 rounded-full ${color}`}
  />
);

export const Breakdown = meta.story({
  tags: ['component-test'],
  decorators: [
    Story => (
      <div className="max-w-80">
        <Story />
      </div>
    ),
  ],
  render: args => (
    <DataList {...args} aria-label="Fee composition">
      <DataList.Item>
        <DataList.Label>
          <Marker color="bg-primary" />
          Ticket price
        </DataList.Label>
        <DataList.Value>€ 1,240.00</DataList.Value>
      </DataList.Item>
      <DataList.Item>
        <DataList.Label>
          <Marker color="bg-info-accent" />
          Booking fee
        </DataList.Label>
        <DataList.Value>€ 86.80</DataList.Value>
      </DataList.Item>
      <DataList.Item>
        <DataList.Label>
          <Marker color="bg-warning-accent" />
          Resale fee
        </DataList.Label>
        <DataList.Value>€ 12.40</DataList.Value>
      </DataList.Item>
      <DataList.Item variant="total">
        <DataList.Label>Total</DataList.Label>
        <DataList.Value>€ 1,339.20</DataList.Value>
      </DataList.Item>
    </DataList>
  ),
});

Breakdown.test(
  'Right-aligns figures',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas }) => {
    const a = canvas.getByText('€ 1,240.00').getBoundingClientRect();
    const b = canvas.getByText('€ 12.40').getBoundingClientRect();

    await expect(Math.round(a.right)).toBe(Math.round(b.right));
  }
);

Breakdown.test(
  'Sets the total apart with a line above it',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas }) => {
    const total = canvas.getByText('Total').parentElement!;
    const style = getComputedStyle(total);

    await expect(total.dataset.variant).toBe('total');
    await expect(parseFloat(style.borderTopWidth)).toBeGreaterThan(0);
    await expect(total.nextElementSibling).toBeNull();
    // The line spans the label and the value column.
    await expect(Math.round(total.getBoundingClientRect().width)).toBe(
      Math.round(total.parentElement!.getBoundingClientRect().width)
    );
  }
);

// A label longer than the column's maximum wraps instead of pushing the value.
export const LongLabel = meta.story({
  tags: ['component-test'],
  render: args => (
    <DataList {...args} aria-label="Settings">
      <DataList.Item>
        <DataList.Label>
          Send a reminder to every attendee who has not checked in yet
        </DataList.Label>
        <DataList.Value>2 hours before</DataList.Value>
      </DataList.Item>
      <DataList.Item>
        <DataList.Label>Language</DataList.Label>
        <DataList.Value>German</DataList.Value>
      </DataList.Item>
    </DataList>
  ),
});

LongLabel.test(
  'Caps the label column and wraps long labels',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas }) => {
    const label = canvas.getByText(/Send a reminder/);
    const lineHeight = parseFloat(getComputedStyle(label).lineHeight);

    await expect(label.getBoundingClientRect().height).toBeGreaterThan(
      lineHeight
    );
  }
);

// One label with several values: each value is its own `<dd>`, stacked in the
// value column.
export const MultipleValues = meta.story({
  tags: ['component-test'],
  decorators: [
    Story => (
      <div className="max-w-96">
        <Story />
      </div>
    ),
  ],
  render: args => (
    <DataList {...args} aria-label="Event team">
      <DataList.Item>
        <DataList.Label>Organisers</DataList.Label>
        <DataList.Value>Jana Weber</DataList.Value>
        <DataList.Value>Tom Klein</DataList.Value>
        <DataList.Value>Aylin Demir</DataList.Value>
      </DataList.Item>
      <DataList.Item>
        <DataList.Label>Box office</DataList.Label>
        <DataList.Value>+49 761 000</DataList.Value>
      </DataList.Item>
    </DataList>
  ),
});

MultipleValues.test(
  'Stacks several values for one label in the value column',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas }) => {
    const [organisers] = canvas.getAllByRole('term');
    const values = ['Jana Weber', 'Tom Klein', 'Aylin Demir'].map(name =>
      canvas.getByText(name)
    );

    // All values belong to the one item, right after its label.
    for (const value of values) {
      await expect(value.tagName).toBe('DD');
      await expect(value.parentElement).toBe(organisers.parentElement);
    }

    // Each value starts on its own line, never in the label column.
    const labelRight = organisers.getBoundingClientRect().right;
    const tops = values.map(v => v.getBoundingClientRect().top);
    await expect(tops[1]).toBeGreaterThan(tops[0]);
    await expect(tops[2]).toBeGreaterThan(tops[1]);
    for (const value of values) {
      await expect(value.getBoundingClientRect().left).toBeGreaterThan(
        labelRight
      );
    }
  }
);

// Long values without spaces, like email addresses or IBANs, wrap inside the
// value column instead of running out of it.
export const LongValue = meta.story({
  tags: ['component-test'],
  decorators: [
    Story => (
      <div className="max-w-64">
        <Story />
      </div>
    ),
  ],
  render: args => (
    <DataList {...args} aria-label="Contact">
      <DataList.Item>
        <DataList.Label>Email</DataList.Label>
        <DataList.Value>
          accounting.riversideeventsgmbh@exampleorganiser.com
        </DataList.Value>
      </DataList.Item>
    </DataList>
  ),
});

LongValue.test(
  'Wraps long values inside the list',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas }) => {
    const list = canvas.getByLabelText('Contact').getBoundingClientRect();
    const label = canvas.getByText('Email').getBoundingClientRect();
    const value = canvas.getByText(/riversideevents/).getBoundingClientRect();

    // Neither runs over the label nor out of the list.
    await expect(Math.round(value.left)).toBeGreaterThanOrEqual(
      Math.round(label.right)
    );
    await expect(Math.round(value.right)).toBeLessThanOrEqual(
      Math.round(list.right)
    );
  }
);

// In a narrow container the label column gives up space first: it is capped
// at 40% of the list, and a label without spaces breaks instead of pushing the
// value out.
export const NarrowContainer = meta.story({
  tags: ['component-test'],
  decorators: [
    Story => (
      <div className="w-60">
        <Story />
      </div>
    ),
  ],
  render: args => (
    <DataList {...args} aria-label="Settlement">
      <DataList.Item>
        <DataList.Label>
          Abrechnungsverantwortlichkeitsbescheinigung
        </DataList.Label>
        <DataList.Value>Received on 12 March 2026</DataList.Value>
      </DataList.Item>
      <DataList.Item>
        <DataList.Label>Payment method</DataList.Label>
        <DataList.Value>Bank transfer</DataList.Value>
      </DataList.Item>
    </DataList>
  ),
});

NarrowContainer.test(
  'Keeps room for the values when labels are long or cannot wrap',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas }) => {
    const list = canvas.getByLabelText('Settlement');
    const listWidth = list.getBoundingClientRect().width;

    for (const label of canvas.getAllByRole('term')) {
      await expect(label.getBoundingClientRect().width).toBeLessThanOrEqual(
        listWidth * 0.4 + 1
      );
    }
    for (const value of canvas.getAllByRole('definition')) {
      await expect(value.getBoundingClientRect().width).toBeGreaterThan(
        listWidth * 0.4
      );
    }
    await expect(list.scrollWidth).toBeLessThanOrEqual(list.clientWidth);
  }
);

// A list is an ordinary block: it can sit in one cell of a parent grid. Only
// `DataList.Group` stretches its lists across all columns.
export const InGrid = meta.story({
  tags: ['component-test'],
  decorators: [
    Story => (
      <div className="grid w-[500px] grid-cols-2 gap-6">
        <Story />
      </div>
    ),
  ],
  render: args => (
    <>
      <DataList {...args} aria-label="Order">
        <DataList.Item>
          <DataList.Label>Order</DataList.Label>
          <DataList.Value>2026-118734</DataList.Value>
        </DataList.Item>
      </DataList>
      <DataList {...args} aria-label="Payment">
        <DataList.Item>
          <DataList.Label>Method</DataList.Label>
          <DataList.Value>PayPal</DataList.Value>
        </DataList.Item>
      </DataList>
    </>
  ),
});

InGrid.test(
  'Takes one cell of a parent grid',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas }) => {
    const order = canvas.getByLabelText('Order').getBoundingClientRect();
    const payment = canvas.getByLabelText('Payment').getBoundingClientRect();

    await expect(Math.round(payment.top)).toBe(Math.round(order.top));
    await expect(payment.left).toBeGreaterThan(order.right);
  }
);

// Values align to the end of the line, which is the left in right-to-left
// languages.
export const RightToLeft = meta.story({
  tags: ['component-test'],
  decorators: [
    Story => (
      <div dir="rtl" className="max-w-64">
        <Story />
      </div>
    ),
  ],
  render: args => (
    <DataList {...args} aria-label="عنوان">
      <DataList.Item>
        <DataList.Label>العنوان</DataList.Label>
        <DataList.Value>
          شارع الملك فهد ١٢، الرياض، المملكة العربية السعودية
        </DataList.Value>
      </DataList.Item>
    </DataList>
  ),
});

RightToLeft.test(
  'Aligns values to the end of the line in right-to-left text',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas }) => {
    const value = canvas.getByRole('definition');

    await expect(getComputedStyle(value).textAlign).toBe('end');
  }
);

// Key figures: a vertical list with large values, separated by lines. A
// change against the previous period is small text next to the figure. Its
// arrow shows the direction, the arrow's colour (from the Text variant) whether
// that is good, and hidden text says so to screen readers.
export const KeyFigures = meta.story({
  tags: ['component-test'],
  args: { orientation: 'vertical', size: 'large' },
  render: args => (
    <DataList {...args} aria-label="Last 30 days">
      <DataList.Item>
        <DataList.Label>Revenue</DataList.Label>
        <DataList.Value>
          <Inline space="related" alignY="center">
            <NumericFormat
              value={48210}
              style="currency"
              currency="EUR"
              maximumFractionDigits={0}
            />
            <Text as="span" variant="positive" fontSize="sm">
              <ArrowUp size={14} aria-hidden />
              <NumericFormat
                value={0.094}
                style="percent"
                maximumFractionDigits={1}
                signDisplay="exceptZero"
              />
              <VisuallyHidden>, improvement</VisuallyHidden>
            </Text>
          </Inline>
          <Text variant="muted" fontSize="xs">
            vs previous 30 days
          </Text>
        </DataList.Value>
      </DataList.Item>
      <DataList.Item>
        <DataList.Label>Tickets sold</DataList.Label>
        <DataList.Value>
          <NumericFormat value={1284} />
        </DataList.Value>
      </DataList.Item>
      <DataList.Item>
        <DataList.Label>Refund rate</DataList.Label>
        <DataList.Value>
          <Inline space="related" alignY="center">
            <NumericFormat
              value={0.021}
              style="percent"
              maximumFractionDigits={1}
            />
            <Text as="span" variant="negative" fontSize="sm">
              <ArrowUp size={14} aria-hidden />
              <NumericFormat
                value={0.004}
                style="percent"
                maximumFractionDigits={1}
                signDisplay="exceptZero"
              />
              <VisuallyHidden>, decline</VisuallyHidden>
            </Text>
          </Inline>
        </DataList.Value>
      </DataList.Item>
    </DataList>
  ),
});

KeyFigures.test(
  'Makes the values key figures and keeps labels small',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas }) => {
    const label = canvas.getByText('Tickets sold');
    const value = label.nextElementSibling as HTMLElement;
    const size = (el: Element) => parseFloat(getComputedStyle(el).fontSize);

    await expect(value.tagName).toBe('DD');
    await expect(size(value)).toBeGreaterThanOrEqual(size(label) * 1.5);

    // The line below the figure is not part of it, so it is not bold.
    const against = canvas.getByText('vs previous 30 days');
    const weight = (el: Element) => Number(getComputedStyle(el).fontWeight);
    await expect(weight(against)).toBeLessThan(weight(value));
  }
);

KeyFigures.test(
  'Says whether a change is good, not only its colour',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas }) => {
    const revenue = canvas.getByText('Revenue').nextElementSibling;
    const refunds = canvas.getByText('Refund rate').nextElementSibling;

    await expect(revenue).toHaveTextContent(/\+9\.4\s?%, improvement/);
    await expect(refunds).toHaveTextContent(/\+0\.4\s?%, decline/);
  }
);

KeyFigures.test(
  'Keeps a change small and readable, colouring only its arrow',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas }) => {
    const value = canvas.getByText('Revenue').nextElementSibling as HTMLElement;
    const arrow = value.querySelector('svg') as SVGElement;
    const change = arrow.parentElement as HTMLElement;
    const style = (el: Element) => getComputedStyle(el);

    await expect(parseFloat(style(change).fontSize)).toBeLessThan(
      parseFloat(style(value).fontSize)
    );
    // Small text needs 4.5:1, which the accent colors don't reach, so the
    // text keeps the value's color and only the arrow is green.
    await expect(style(change).color).toBe(style(value).color);
    await expect(style(arrow).color).not.toBe(style(value).color);
  }
);

KeyFigures.test(
  'Separates key figures with a line between the columns only',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas }) => {
    const list = canvas.getByText('Revenue').closest('dl');
    const items = Array.from(list!.children) as HTMLElement[];
    const listLeft = list!.getBoundingClientRect().left;

    for (const item of items) {
      await expect(getComputedStyle(item).borderLeftWidth).toBe('1px');
    }
    // The first column's line lies outside the list and is clipped, so no line
    // stands before the first figure. Only the left edge is clipped, so focus
    // rings on the other edges stay visible.
    await expect(getComputedStyle(list!).overflow).toBe('visible');
    await expect(getComputedStyle(list!).clipPath).toMatch(/^inset\(/);
    await expect(items[0].getBoundingClientRect().left).toBeLessThan(listLeft);
    await expect(items[1].getBoundingClientRect().left).toBeGreaterThan(
      listLeft
    );
  }
);

// `NumericFormat` never breaks inside a figure, so the columns have to be wide
// enough for a long amount.
const longFigures = [
  { label: 'Presale', value: 1212760.5 },
  { label: 'Box office', value: 2212760.5 },
  { label: 'Total revenue', value: 12212760.5 },
];

export const LongKeyFigures = meta.story({
  tags: ['component-test'],
  args: { orientation: 'vertical', size: 'large' },
  render: args => (
    <Stack space="section">
      {['w-80', 'w-130'].map(width => (
        <div key={width} className={width}>
          <DataList {...args} aria-label={`Revenue ${width}`}>
            {longFigures.map(({ label, value }) => (
              <DataList.Item key={label}>
                <DataList.Label>{label}</DataList.Label>
                <DataList.Value>
                  <NumericFormat
                    value={value}
                    style="currency"
                    currency="EUR"
                  />
                </DataList.Value>
              </DataList.Item>
            ))}
          </DataList>
        </div>
      ))}
    </Stack>
  ),
});

LongKeyFigures.test(
  'Keeps a long amount inside its column',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas }) => {
    const values = canvas.getAllByRole('definition');

    await expect(values).toHaveLength(6);
    for (const value of values) {
      const figure = value.firstElementChild as HTMLElement;

      await expect(figure.getBoundingClientRect().right).toBeLessThanOrEqual(
        Math.ceil(value.parentElement!.getBoundingClientRect().right)
      );
    }
  }
);

// The line, the space beside it and the clipped edge swap sides.
export const KeyFiguresRightToLeft = meta.story({
  tags: ['component-test'],
  args: { orientation: 'vertical', size: 'large' },
  render: args => (
    <div dir="rtl" className="w-130">
      <DataList {...args} aria-label="آخر ٣٠ يومًا">
        <DataList.Item>
          <DataList.Label>الإيرادات</DataList.Label>
          <DataList.Value>٤٨٬٢١٠</DataList.Value>
        </DataList.Item>
        <DataList.Item>
          <DataList.Label>التذاكر المباعة</DataList.Label>
          <DataList.Value>١٬٢٨٤</DataList.Value>
        </DataList.Item>
      </DataList>
    </div>
  ),
});

KeyFiguresRightToLeft.test(
  'Mirrors the line between the columns',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas }) => {
    const [first, second] = canvas
      .getAllByRole('term')
      .map(term => term.parentElement as HTMLElement);
    const list = first.parentElement as HTMLElement;
    const listRight = list.getBoundingClientRect().right;

    for (const item of [first, second]) {
      const style = getComputedStyle(item);
      await expect(style.borderRightWidth).toBe('1px');
      await expect(style.borderLeftWidth).toBe('0px');
      await expect(parseFloat(style.paddingRight)).toBeGreaterThan(0);
    }
    // The first column starts on the right, where its line is clipped.
    await expect(first.getBoundingClientRect().right).toBeGreaterThan(
      listRight
    );
    await expect(second.getBoundingClientRect().right).toBeLessThan(listRight);
    const [, right, , left] = getComputedStyle(list)
      .clipPath.replace(/^inset\(|\)$/g, '')
      .split(' ')
      .map(parseFloat);
    await expect(right).toBe(0);
    await expect(left).toBeLessThan(0);
  }
);
