import { useState } from 'react';
import { Key } from 'react-aria-components/ToggleButtonGroup';
import { expect, userEvent, waitFor } from 'storybook/test';
import { Bold, Italic, Underline } from '@marigold/icons';
import preview from '../../../../.storybook/preview';
import { expectOutlineFocusRingContrast } from '../contrast.utils';
import { ToggleButton } from './ToggleButton';
import { ToggleButtonGroup } from './ToggleButtonGroup';

const meta = preview.meta({
  title: 'Components/ToggleButtonGroup',
  component: ToggleButtonGroup,
  parameters: {
    surface: false,
  },
  decorators: [
    Story => (
      <div className="self-start">
        <Story />
      </div>
    ),
  ],
  argTypes: {
    disabled: {
      control: {
        type: 'boolean',
      },
      description: 'Whether the toggle button group is disabled',
      table: {
        type: { summary: 'boolean' },
        defaultValue: { summary: 'false' },
      },
    },
    selectionMode: {
      control: {
        type: 'radio',
      },
      description: 'Selection mode of the toggle button group',
      options: ['single', 'multiple', 'none'],
      table: {
        type: { summary: 'string' },
        defaultValue: { summary: 'single' },
      },
    },
    size: {
      control: {
        type: 'radio',
      },
      description: 'Size of the toggle buttons',
      options: ['default', 'small', 'icon'],
      table: {
        type: { summary: 'string' },
        defaultValue: { summary: 'default' },
      },
    },
  },
  args: {
    disabled: false,
    size: 'default',
  },
});

export const Basic = meta.story({
  tags: ['component-test'],
  render: function Render(args) {
    const [selectedKeys, setSelectedKeys] = useState(
      () => new Set<Key>(['sum'])
    );

    return (
      <>
        <ToggleButton.Group
          {...args}
          selectedKeys={selectedKeys}
          onSelectionChange={keys => setSelectedKeys(keys)}
        >
          <ToggleButton id="sum">Sum</ToggleButton>
          <ToggleButton id="median">Median</ToggleButton>
          <ToggleButton id="average">Average</ToggleButton>
        </ToggleButton.Group>
        <div data-testid="selected-keys">
          Selected: {Array.from(selectedKeys).join(', ')}
        </div>
      </>
    );
  },
});

Basic.test(
  'Clicking buttons updates selection',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas, step }) => {
    await step('Initial state - sum is selected', async () => {
      expect(canvas.getByTestId('selected-keys')).toHaveTextContent(
        'Selected: sum'
      );
    });

    await step('Click median button', async () => {
      await userEvent.click(canvas.getByText('Median'));

      await waitFor(() => {
        expect(canvas.getByTestId('selected-keys')).toHaveTextContent(
          'Selected: median'
        );
      });
    });

    await step('Click sum button again', async () => {
      const sumButton = canvas.getByText('Sum');

      await userEvent.click(sumButton);

      await waitFor(() => {
        expect(canvas.getByTestId('selected-keys')).toHaveTextContent(
          'Selected: sum'
        );
      });
    });
  }
);

// Buttons are positioned, and an outline paints under positioned children.
Basic.test(
  'keeps the buttons off the group frame',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas }) => {
    const group = canvas.getByRole('radiogroup');
    const frame = parseFloat(getComputedStyle(group).outlineWidth);
    const outer = group.getBoundingClientRect();

    for (const button of canvas.getAllByRole('radio')) {
      const inner = button.getBoundingClientRect();
      expect(inner.top - outer.top).toBeGreaterThanOrEqual(frame);
      expect(outer.bottom - inner.bottom).toBeGreaterThanOrEqual(frame);
    }
  }
);

export const BothSurfaces = meta.story({
  parameters: {
    chromatic: { disableSnapshot: true },
    surface: 'both',
  },
  args: {
    selectionMode: 'single',
  },
  render: args => (
    <ToggleButton.Group {...args}>
      <ToggleButton id="sum">Sum</ToggleButton>
      <ToggleButton id="median">Median</ToggleButton>
      <ToggleButton id="average">Average</ToggleButton>
    </ToggleButton.Group>
  ),
});

export const MultipleSelection = meta.story({
  tags: ['component-test'],
  parameters: { chromatic: { disableSnapshot: true } },
  args: {
    selectionMode: 'multiple',
    defaultSelectedKeys: ['bold'],
    size: 'icon',
  },
  render: args => (
    <ToggleButton.Group {...args}>
      <ToggleButton id="bold" aria-label="Bold">
        <Bold />
      </ToggleButton>
      <ToggleButton id="italic" aria-label="Italic">
        <Italic />
      </ToggleButton>
      <ToggleButton id="underline" aria-label="Underline">
        <Underline />
      </ToggleButton>
    </ToggleButton.Group>
  ),
});

MultipleSelection.test(
  'Select multiple buttons',
  { parameters: { chromatic: { disableSnapshot: false } } },
  async ({ canvas, step }) => {
    await step('Initial state - bold is selected', async () => {
      const boldButton = canvas.getByLabelText('Bold');

      expect(boldButton).toHaveAttribute('data-selected', 'true');
    });

    await step('Click italic button to select it too', async () => {
      const italicButton = canvas.getByLabelText('Italic');

      await userEvent.click(italicButton);

      await waitFor(() => {
        expect(italicButton).toHaveAttribute('data-selected', 'true');
      });
    });

    await step('Both bold and italic are selected', async () => {
      const boldButton = canvas.getByLabelText('Bold');
      const italicButton = canvas.getByLabelText('Italic');

      expect(boldButton).toHaveAttribute('data-selected', 'true');
      expect(italicButton).toHaveAttribute('data-selected', 'true');
    });
  }
);

MultipleSelection.test(
  'focus ring reaches 3:1 on selected and unselected buttons',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas, step, userEvent }) => {
    await step('Selected button', async () => {
      await userEvent.tab();

      const bold = canvas.getByLabelText('Bold');
      await expect(bold).toHaveFocus();
      expectOutlineFocusRingContrast(bold);
    });

    await step('Unselected button', async () => {
      await userEvent.keyboard('{ArrowRight}');

      const italic = canvas.getByLabelText('Italic');
      await expect(italic).toHaveFocus();
      expectOutlineFocusRingContrast(italic);
    });
  }
);

export const DisabledButton = meta.story({
  tags: ['component-test'],
  parameters: { chromatic: { disableSnapshot: true } },
  render: function Render(args) {
    const [selectedKeys, setSelectedKeys] = useState(() => new Set<Key>());

    return (
      <ToggleButton.Group
        {...args}
        selectedKeys={selectedKeys}
        onSelectionChange={setSelectedKeys}
      >
        <ToggleButton id="option1">Option 1</ToggleButton>
        <ToggleButton id="option2" disabled>
          Option 2
        </ToggleButton>
        <ToggleButton id="option3">Option 3</ToggleButton>
      </ToggleButton.Group>
    );
  },
});

DisabledButton.test(
  'Disabled button does not respond to clicks',
  { parameters: { chromatic: { disableSnapshot: false } } },
  async ({ canvas, step }) => {
    await step('Option 2 is disabled', async () => {
      const option1 = canvas.getByText('Option 1');
      const option2 = canvas.getByText('Option 2');
      const option3 = canvas.getByText('Option 3');

      expect(option2).toBeDisabled();
      expect(option1).not.toBeDisabled();
      expect(option3).not.toBeDisabled();
    });

    await step('Clicking disabled button does nothing', async () => {
      const option2 = canvas.getByText('Option 2');

      await userEvent.click(option2);

      expect(option2).not.toHaveAttribute('data-selected');
    });

    await step('Other buttons still work', async () => {
      const option1 = canvas.getByText('Option 1');

      await userEvent.click(option1);

      expect(option1).toHaveAttribute('data-selected', 'true');
    });
  }
);

// Regression guard for the 320px audit (DST-1615): more buttons than fit must
// scroll inside the group instead of overflowing the viewport.
export const OverflowSmallScreen = meta.story({
  tags: ['component-test'],
  globals: {
    viewport: { value: 'extraSmallScreen' },
  },
  args: {
    selectionMode: 'multiple',
    'aria-label': 'Canvas options',
  },
  render: args => (
    <ToggleButton.Group {...args}>
      <ToggleButton id="grid">Show grid</ToggleButton>
      <ToggleButton id="snap">Snap to grid</ToggleButton>
      <ToggleButton id="ruler">Show ruler</ToggleButton>
      <ToggleButton id="guides">Guides</ToggleButton>
      <ToggleButton id="outlines">Outlines</ToggleButton>
      <ToggleButton id="layers">Layers</ToggleButton>
    </ToggleButton.Group>
  ),
});

OverflowSmallScreen.test(
  'scrolls inside the group instead of overflowing the viewport',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas, canvasElement, userEvent }) => {
    const toolbar = canvas.getByRole('toolbar', { name: 'Canvas options' });

    expect(toolbar.getBoundingClientRect().right).toBeLessThanOrEqual(
      Math.ceil(canvasElement.getBoundingClientRect().right)
    );
    expect(toolbar.scrollWidth).toBeGreaterThan(toolbar.clientWidth);

    await userEvent.tab();
    for (let i = 0; i < 5; i++) {
      await userEvent.keyboard('{ArrowRight}');
    }

    const layers = canvas.getByRole('button', { name: 'Layers' });
    await expect(layers).toHaveFocus();
    await waitFor(() =>
      expect(layers.getBoundingClientRect().right).toBeLessThanOrEqual(
        Math.ceil(toolbar.getBoundingClientRect().right)
      )
    );
  }
);

// Native focus leaves a partly visible button under the edge fade, so the group
// has to reveal it itself.
OverflowSmallScreen.test(
  'reveals a button clear of the edge fade when arrowing through the group',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas, step, userEvent }) => {
    const toolbar = canvas.getByRole('toolbar', { name: 'Canvas options' });
    const ruler = canvas.getByRole('button', { name: 'Show ruler' });
    const fade = parseFloat(getComputedStyle(toolbar).scrollPaddingRight);

    await step('moving right', async () => {
      await userEvent.tab();
      await userEvent.keyboard('{ArrowRight}{ArrowRight}');

      await expect(ruler).toHaveFocus();
      await waitFor(() =>
        expect(ruler.getBoundingClientRect().right).toBeLessThanOrEqual(
          toolbar.getBoundingClientRect().right - fade + 1
        )
      );
    });

    await step('moving left', async () => {
      await userEvent.keyboard('{ArrowRight}{ArrowRight}{ArrowRight}');
      await userEvent.keyboard('{ArrowLeft}{ArrowLeft}{ArrowLeft}');

      await expect(ruler).toHaveFocus();
      await waitFor(() =>
        expect(ruler.getBoundingClientRect().left).toBeGreaterThanOrEqual(
          toolbar.getBoundingClientRect().left + fade - 1
        )
      );
    });
  }
);

// `focus({ preventScroll: true })` takes the browser's native focus scrolling out,
// leaving only the group's own handler.
OverflowSmallScreen.test(
  'scrolls only the group, not a scrollable ancestor',
  {
    parameters: { chromatic: { disableSnapshot: true } },
    decorators: [
      Story => (
        <div role="region" aria-label="Page" className="h-24 overflow-y-auto">
          <div className="h-20" />
          <Story />
          <div className="h-96" />
        </div>
      ),
    ],
  },
  async ({ canvas, userEvent }) => {
    const scroller = canvas.getByRole('region', { name: 'Page' });
    const toolbar = canvas.getByRole('toolbar', { name: 'Canvas options' });
    const layers = canvas.getByRole('button', { name: 'Layers' });

    await userEvent.keyboard('{Escape}');
    layers.focus({ preventScroll: true });

    await waitFor(() => expect(toolbar.scrollLeft).toBeGreaterThan(0));
    expect(scroller.scrollTop).toBe(0);
  }
);

OverflowSmallScreen.test(
  'reveals a button when the theme sets no scroll padding',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas, userEvent }) => {
    const toolbar = canvas.getByRole('toolbar', { name: 'Canvas options' });
    const layers = canvas.getByRole('button', { name: 'Layers' });
    toolbar.style.scrollPadding = 'auto';

    await userEvent.keyboard('{Escape}');
    layers.focus({ preventScroll: true });

    await waitFor(() =>
      expect(layers.getBoundingClientRect().right).toBeLessThanOrEqual(
        toolbar.getBoundingClientRect().right + 1
      )
    );
  }
);

OverflowSmallScreen.test(
  'does not scroll the group on pointer focus',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas, userEvent }) => {
    const toolbar = canvas.getByRole('toolbar', { name: 'Canvas options' });
    const layers = canvas.getByRole('button', { name: 'Layers' });
    const nextFrame = () =>
      new Promise(resolve => requestAnimationFrame(resolve));

    await userEvent.click(canvas.getByRole('button', { name: 'Show grid' }));
    toolbar.scrollLeft = 0;
    layers.focus({ preventScroll: true });
    await nextFrame();
    await nextFrame();
    await nextFrame();

    expect(toolbar.scrollLeft).toBe(0);
  }
);

export default meta;
