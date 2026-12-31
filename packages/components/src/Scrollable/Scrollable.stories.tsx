import { expect, waitFor } from 'storybook/test';
import preview from '.storybook/preview';
import { Button } from '../Button/Button';
import { Card } from '../Card/Card';
import { Table } from '../Table/Table';
import { Scrollable } from './Scrollable';

const meta = preview.meta({
  title: 'Components/Scrollable',
  component: Scrollable,
  parameters: {
    surface: false,
  },
  argTypes: {
    width: {
      control: {
        type: 'text',
      },
      description:
        'Set the width of the container. For that we use the width tailwind values.',
      table: {
        type: { summary: 'string' },
        defaultValue: { summary: 'full' },
      },
    },
    height: {
      control: {
        type: 'text',
      },
      description:
        'Set the height of the container. We use strings as pixel values.',
      table: {
        type: { summary: 'string' },
        defaultValue: { summary: 'none' },
      },
    },
  },
  args: {},
});

export const Basic = meta.story({
  render: args => (
    // A fraction of the canvas leaves too little room on a phone.
    <div className="max-w-xs">
      <Scrollable height="200px" width="full" {...args}>
        <div>
          This is some additional text that is always visible! Pellentesque
          habitant morbi tristique senectus et netus et malesuada fames ac
          turpis egestas. Vestibulum tortor quam, feugiat vitae, ultricies eget,
          tempor sit amet, ante. Donec eu libero sit amet quam egestas semper.
          Aenean ultricies mi vitae est. Mauris placerat eleifend leo. Quisque
          sit amet est et sapien ullamcorper pharetra. Vestibulum erat wisi,
          condimentum sed, commodo vitae, ornare sit amet, wisi. Aenean
          fermentum, elit eget tincidunt condimentum, eros ipsum rutrum orci,
          sagittis tempus lacus enim ac dui. Donec non enim in turpis pulvinar
          facilisis. Ut felis. Praesent dapibus, neque id cursus faucibus,
          tortor neque egestas augue, eu vulputate magna eros eu erat. Aliquam
          erat volutpat. Nam dui mi, tincidunt quis, accumsan porttitor,
          facilisis luctus, metus
        </div>
      </Scrollable>
    </div>
  ),
});

export const Horizontal = meta.story({
  render: args => (
    <Scrollable width="1/2" {...args}>
      <div className="inline-flex gap-2">
        <Card>
          <Card.Content>
            <div className="h-[100px] w-[200px] border border-[#ced4da] bg-[#e9ecef]" />
          </Card.Content>
        </Card>
        <Card>
          <Card.Content>
            <div className="h-[100px] w-[200px] border border-[#ced4da] bg-[#e9ecef]" />
          </Card.Content>
        </Card>
        <Card>
          <Card.Content>
            <div className="h-[100px] w-[200px] border border-[#ced4da] bg-[#e9ecef]" />
          </Card.Content>
        </Card>
        <Card>
          <Card.Content>
            <div className="h-[100px] w-[200px] border border-[#ced4da] bg-[#e9ecef]" />
          </Card.Content>
        </Card>
        <Card>
          <Card.Content>
            <div className="h-[100px] w-[200px] border border-[#ced4da] bg-[#e9ecef]" />
          </Card.Content>
        </Card>
        <Card>
          <Card.Content>
            <div className="h-[100px] w-[200px] border border-[#ced4da] bg-[#e9ecef]" />
          </Card.Content>
        </Card>
      </div>
    </Scrollable>
  ),
});

const fades = [
  ['top', '--sc-mask-top', '--sc-fade-top'],
  ['bottom', '--sc-mask-bottom', '--sc-fade-bottom'],
  ['start', '--sc-mask-left', '--sc-fade-start'],
  ['end', '--sc-mask-right', '--sc-fade-end'],
];

const fadedEdges = (scroller: HTMLElement) => {
  const style = getComputedStyle(scroller);
  const read = (name: string) => parseFloat(style.getPropertyValue(name));

  return fades
    .filter(([, size, on]) => read(size) * read(on) > 0)
    .map(([edge]) => edge);
};

const scrollToMiddle = (scroller: HTMLElement) =>
  scroller.scrollTo({ left: 200, top: 200, behavior: 'instant' });

export const Edges = meta.story({
  tags: ['component-test'],
  parameters: { chromatic: { disableSnapshot: true } },
  args: {
    role: 'region',
    'aria-label': 'Scroll area',
    height: '200px',
    children: <div className="h-200 w-200" />,
  },
  render: args => (
    <div className="w-75">
      <Scrollable {...args} />
    </div>
  ),
});

Edges.test('Fades every edge with more content at rest', async ({ canvas }) => {
  const scroller = canvas.getByRole('region');

  await waitFor(() => expect(fadedEdges(scroller)).toEqual(['bottom', 'end']));
});

Edges.test('Fades all edges between the ends', async ({ canvas }) => {
  const scroller = canvas.getByRole('region');

  scrollToMiddle(scroller);

  await waitFor(() =>
    expect(fadedEdges(scroller)).toEqual(['top', 'bottom', 'start', 'end'])
  );
});

Edges.test('Drops the fade of an end once reached', async ({ canvas }) => {
  const scroller = canvas.getByRole('region');

  scroller.scrollTo({
    left: scroller.scrollWidth,
    top: scroller.scrollHeight,
    behavior: 'instant',
  });

  await waitFor(() => expect(fadedEdges(scroller)).toEqual(['top', 'start']));
});

Edges.test(
  'Fades only the axis that overflows',
  { args: { children: <div className="h-200" /> } },
  async ({ canvas }) => {
    const scroller = canvas.getByRole('region');

    await waitFor(() => expect(fadedEdges(scroller)).toEqual(['bottom']));
  }
);

Edges.test(
  'Fades nothing when everything fits',
  { args: { children: <div className="h-10" /> } },
  async ({ canvas }) => {
    const scroller = canvas.getByRole('region');

    expect(scroller).toHaveClass('ui-scroll-mask');
    expect(fadedEdges(scroller)).toEqual([]);
  }
);

// The browser the tests run in may float its scrollbars, so the room they take
// is set by hand.
const reserveScrollbars = (scroller: HTMLElement) => {
  scroller.style.setProperty('--scrollbar-width', '15px');
  scroller.style.setProperty('--scrollbar-height', '12px');
};

const maskLayers = (scroller: HTMLElement) => {
  const { maskPosition, maskSize } = getComputedStyle(scroller);
  const [, top, bottom, start, end] = maskPosition.split(', ');
  const sizes = maskSize.split(/, (?![^(]*\))/).slice(1);

  return { position: { top, bottom, start, end }, sizes };
};

Edges.test('Leaves the scrollbars out of the fade', async ({ canvas }) => {
  const scroller = canvas.getByRole('region');

  reserveScrollbars(scroller);

  const { position, sizes } = maskLayers(scroller);
  expect(position.bottom).toBe('0px calc(100% - 12px)');
  expect(position.end).toBe('calc(100% - 15px) 0px');
  expect(sizes[0]).toMatch(/^calc\(100% - 15px\)/);
  expect(sizes[3]).toMatch(/calc\(100% - 12px\)$/);
});

Edges.test(
  'Mirrors the fades and the scrollbar in right-to-left',
  {
    decorators: [
      Story => (
        <div dir="rtl">
          <Story />
        </div>
      ),
    ],
  },
  async ({ canvas }) => {
    const scroller = canvas.getByRole('region');

    reserveScrollbars(scroller);

    const { position } = maskLayers(scroller);
    expect(position.start).toBe('100% 0px');
    expect(position.end).toBe('15px 0px');
  }
);

Edges.test(
  'Keeps edges with a sticky table header, footer or column solid',
  {
    args: {
      children: (
        <div className="h-200 w-200">
          <Table aria-label="Sticky">
            <Table.Header sticky>
              <Table.Column id="name" rowHeader sticky="start" width={120}>
                Name
              </Table.Column>
              <Table.Column id="city" width={400}>
                City
              </Table.Column>
              <Table.Column id="actions" sticky="end" width={72}>
                Actions
              </Table.Column>
            </Table.Header>
            <Table.Body>
              <Table.Row id="1">
                <Table.Cell>Ada</Table.Cell>
                <Table.Cell>London</Table.Cell>
                <Table.Cell>Edit</Table.Cell>
              </Table.Row>
            </Table.Body>
            <Table.Footer sticky>
              <Table.Row>
                <Table.Cell>Total</Table.Cell>
                <Table.Cell>1</Table.Cell>
                <Table.Cell />
              </Table.Row>
            </Table.Footer>
          </Table>
        </div>
      ),
    },
  },
  async ({ canvas }) => {
    const scroller = canvas.getByRole('region');

    scrollToMiddle(scroller);

    await waitFor(() =>
      expect(
        parseFloat(getComputedStyle(scroller).getPropertyValue('--sc-mask-top'))
      ).toBeGreaterThan(0)
    );
    expect(fadedEdges(scroller)).toEqual([]);
  }
);

Edges.test(
  'Keeps a focused item clear of the fade',
  {
    args: {
      children: (
        <div className="h-200">
          <Button>First</Button>
          <div className="h-60" />
          <Button>Second</Button>
        </div>
      ),
    },
  },
  async ({ canvas, userEvent }) => {
    const scroller = canvas.getByRole('region');
    await userEvent.click(canvas.getByRole('button', { name: 'First' }));

    await userEvent.tab();

    const second = canvas.getByRole('button', { name: 'Second' });
    expect(second).toHaveFocus();
    await waitFor(() =>
      expect(second.getBoundingClientRect().bottom).toBeLessThanOrEqual(
        scroller.getBoundingClientRect().bottom - 48
      )
    );
  }
);
