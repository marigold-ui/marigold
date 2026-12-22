import { expect } from 'storybook/test';
import preview from '.storybook/preview';
import { ArrowDown, ArrowUp } from '@marigold/icons';
import { VisuallyHidden } from '../VisuallyHidden/VisuallyHidden';
import { Text } from './Text';

const meta = preview.meta({
  title: 'Components/Text',
  component: Text,
  argTypes: {
    variant: {
      control: {
        type: 'select',
      },
      options: ['default', 'muted', 'positive', 'negative'],
      description: 'The variant of the text',
    },
    align: {
      control: {
        type: 'text',
      },
      description: 'The align of the text',
    },
    fontSize: {
      control: {
        type: 'text',
      },
      description: 'The font size of the text',
    },
    weight: {
      control: {
        type: 'text',
      },
      description: 'The font weight of the text',
    },
    color: {
      control: {
        type: 'text',
      },
      description: 'The color of the text',
    },
    fontStyle: {
      control: {
        type: 'text',
      },
      description: 'The font style of the text',
    },
    as: {
      control: {
        type: 'select',
      },
      options: ['div', 'p', 'span'],
      description: 'Element to render as Text',
    },
    cursor: {
      control: {
        type: 'text',
      },
      description: 'The cursor for the text',
    },
    lineHeight: {
      control: {
        type: 'select',
      },
      options: [
        'inherit',
        'none',
        'tight',
        'snug',
        'normal',
        'relaxed',
        'loose',
      ],
      description: 'The line height of the text',
    },
  },
});

export const Basic = meta.story({
  args: {
    children:
      'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Suspendisse dignissim dapibus elit, vel egestas felis pharetra non. Cras malesuada, massa nec ultricies efficitur, lectus ante consequat magna, a porttitor massa ex ut quam.',
  },
  render: args => <Text {...args} />,
});

// A good and a bad change. Both sit inside a line of text, so they render as a
// `span`.
export const Change = meta.story({
  tags: ['component-test'],
  render: args => (
    <>
      <Text>
        Revenue{' '}
        <Text {...args} as="span" variant="positive">
          <ArrowUp size={14} aria-hidden />
          9.4%
          <VisuallyHidden>, improvement</VisuallyHidden>
        </Text>
      </Text>
      <Text>
        Tickets sold{' '}
        <Text {...args} as="span" variant="negative">
          <ArrowDown size={14} aria-hidden />
          2.1%
          <VisuallyHidden>, decline</VisuallyHidden>
        </Text>
      </Text>
    </>
  ),
});

Change.test(
  'Colors only the icon, differently for a good and a bad change',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas }) => {
    const color = (el: Element) => getComputedStyle(el).color;
    const changes = [canvas.getByText(/9\.4%/), canvas.getByText(/2\.1%/)];
    const icons = changes.map(el => el.querySelector('svg') as SVGElement);

    for (const [index, change] of changes.entries()) {
      await expect(color(change)).toBe(color(change.parentElement!));
      await expect(color(icons[index])).not.toBe(color(change));
    }
    await expect(color(icons[0])).not.toBe(color(icons[1]));
  }
);
