import { useState } from 'react';
import { expect, waitFor } from 'storybook/test';
import preview from '.storybook/preview';
import { Button } from '../Button/Button';
import { Card } from '../Card/Card';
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

const edgeOf = (scroller: HTMLElement, name: string) =>
  scroller.querySelector<HTMLElement>(`[data-edge="${name}"]`)!;

const visibleEdges = (scroller: HTMLElement) =>
  [...scroller.querySelectorAll<HTMLElement>('[data-edge]')]
    .filter(edge => Number(getComputedStyle(edge).opacity) > 0)
    .map(edge => edge.dataset.edge)
    .sort();

const GrowingContent = () => {
  const [grown, setGrown] = useState(false);

  return (
    <div className={grown ? 'h-60 w-200' : 'h-20 w-200'}>
      <Button onPress={() => setGrown(true)}>Grow</Button>
    </div>
  );
};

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

Edges.test(
  'Shows a shadow at rest on every edge with more content',
  async ({ canvas }) => {
    const scroller = canvas.getByRole('region');

    await waitFor(() =>
      expect(visibleEdges(scroller)).toEqual(['bottom', 'end'])
    );
  }
);

Edges.test('Shows all shadows between the ends', async ({ canvas }) => {
  const scroller = canvas.getByRole('region');

  scroller.scrollTo({ left: 200, top: 200, behavior: 'instant' });

  await waitFor(() =>
    expect(visibleEdges(scroller)).toEqual(['bottom', 'end', 'start', 'top'])
  );
});

Edges.test('Drops the shadow of an end once reached', async ({ canvas }) => {
  const scroller = canvas.getByRole('region');

  scroller.scrollTo({
    left: scroller.scrollWidth,
    top: scroller.scrollHeight,
    behavior: 'instant',
  });

  await waitFor(() => expect(visibleEdges(scroller)).toEqual(['start', 'top']));
});

Edges.test(
  'Shows a shadow only on the axis that overflows',
  { args: { children: <div className="h-200" /> } },
  async ({ canvas }) => {
    const scroller = canvas.getByRole('region');

    await waitFor(() => expect(visibleEdges(scroller)).toEqual(['bottom']));
  }
);

Edges.test(
  'Shows no shadow when everything fits',
  { args: { children: <div className="h-10" /> } },
  async ({ canvas }) => {
    const scroller = canvas.getByRole('region');

    await waitFor(() => expect(edgeOf(scroller, 'bottom')).toBeInTheDocument());

    expect(visibleEdges(scroller)).toEqual([]);
  }
);

Edges.test(
  'Adds no overflow around content shorter than the shadow',
  { args: { height: undefined, children: <div className="h-2 w-200" /> } },
  async ({ canvas }) => {
    const scroller = canvas.getByRole('region');

    await waitFor(() => expect(visibleEdges(scroller)).toEqual(['end']));

    expect(scroller.scrollHeight).toBe(scroller.clientHeight);
  }
);

Edges.test(
  'Side shadows follow the height of growing content',
  { args: { height: undefined, children: <GrowingContent /> } },
  async ({ canvas, userEvent }) => {
    const scroller = canvas.getByRole('region');

    await userEvent.click(canvas.getByRole('button', { name: 'Grow' }));

    await waitFor(() => {
      expect(scroller.clientHeight).toBe(240);
      expect(edgeOf(scroller, 'end').offsetHeight).toBe(240);
    });
  }
);

Edges.test(
  'Shows the end shadow on the left in right-to-left',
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

    await waitFor(() =>
      expect(visibleEdges(scroller)).toEqual(['bottom', 'end'])
    );

    expect(edgeOf(scroller, 'end').getBoundingClientRect().left).toBeCloseTo(
      scroller.getBoundingClientRect().left,
      0
    );
  }
);

Edges.test(
  'Leaves the content under a shadow clickable',
  {
    args: {
      children: (
        <button type="button" className="h-200 w-200">
          Under the shadow
        </button>
      ),
    },
  },
  async ({ canvas }) => {
    const scroller = canvas.getByRole('region');
    await waitFor(() => expect(visibleEdges(scroller)).toContain('bottom'));
    const { left, top, width, height } = edgeOf(
      scroller,
      'bottom'
    ).getBoundingClientRect();

    const hit = document.elementFromPoint(left + width / 2, top + height / 2);

    expect(hit).toBe(canvas.getByRole('button'));
  }
);

Edges.test(
  'Keeps a focused item clear of the shadow',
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
        edgeOf(scroller, 'bottom').getBoundingClientRect().top
      )
    );
  }
);

Edges.test('Adds nothing to the accessibility tree', async ({ canvas }) => {
  const scroller = canvas.getByRole('region');

  await waitFor(() => expect(edgeOf(scroller, 'bottom')).toBeInTheDocument());

  expect(edgeOf(scroller, 'bottom').closest('[aria-hidden="true"]')).not.toBe(
    null
  );
  expect(scroller.querySelectorAll('[tabindex]')).toHaveLength(0);
});
