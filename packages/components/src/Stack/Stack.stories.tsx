import { expect, waitFor } from 'storybook/test';
import preview from '.storybook/preview';
import { Headline } from '../Headline/Headline';
import { Text } from '../Text/Text';
import { Block } from '../__internal__/Block';
import { alignment } from '../utils/styleProps';
import { Stack } from './Stack';

const meta = preview.meta({
  title: 'Components/Stack',
  component: Stack,
  parameters: {
    surface: false,
  },
  argTypes: {
    space: {
      control: {
        type: 'select',
      },
      options: ['collapsed', 'tight', 'related', 'regular', 'group', 'section'],
      description: 'Responsive Style Value',
    },
    alignX: {
      control: {
        type: 'select',
      },
      options: Object.keys(alignment.vertical.alignmentX),
      description: 'Horizontal Alignment',
    },
    alignY: {
      control: {
        type: 'select',
      },
      options: Object.keys(alignment.vertical.alignmentY),
      description: 'Vertical Alignment',
    },
    stretch: {
      control: {
        type: 'boolean',
      },
      description:
        'Stretch to fill space (vertical AND horizontal, useful if you want to change y alignment)',
    },
  },
});

export const Basic = meta.story({
  args: {
    space: 'regular',
  },
  render: args => (
    <Block>
      <Stack {...args}>
        <Block>
          <Headline level={2}>Getting Started with Stack</Headline>
        </Block>
        <Block>
          The Stack component provides a flexible layout system for arranging
          content vertically or horizontally with consistent spacing. It&apos;s
          designed to handle responsive layouts without writing custom CSS.
        </Block>
        <Block>
          Use the space prop to control the distance between elements. You can
          also combine Stack with alignment props to create complex layouts that
          adapt to different screen sizes.
        </Block>
        <Stack {...args} space={4}>
          <Block>
            <Headline level={2}>With Medium Spacing</Headline>
          </Block>
          <Block>
            <Text>
              Part 1: Lorem ipsum dolor sit amet, consectetur adipiscing elit.
              Suspendisse dignissim dapibus elit, vel egestas felis pharetra
              non. Cras malesuada, massa nec ultricies efficitur, lectus ante
              consequat magna, a porttitor massa ex ut quam.
            </Text>
          </Block>
          <Block>
            <Text>
              Part 2: Lorem ipsum dolor sit amet, consectetur adipiscing elit.
              Suspendisse dignissim dapibus elit, vel egestas felis pharetra
              non. Cras malesuada, massa nec ultricies efficitur, lectus ante
              consequat magna, a porttitor massa ex ut quam.
            </Text>
          </Block>
        </Stack>
      </Stack>
    </Block>
  ),
});

export const AsList = meta.story({
  render: args => (
    <Stack {...args} asList>
      <Block>first</Block>
      <Block>second</Block>
    </Stack>
  ),
});

export const HideByBreakpoint = meta.story({
  tags: ['component-test'],
  render: () => (
    <Stack space="regular">
      <Stack hideBelow="sm">
        <Block>Hidden below sm</Block>
      </Stack>
      <Stack hideAbove="sm">
        <Block>Hidden from sm up</Block>
      </Stack>
      <Stack hideBelow="md" hideAbove="xl">
        <Block>Only between md and xl</Block>
      </Stack>
    </Stack>
  ),
});

HideByBreakpoint.test(
  'hides on the correct side of each breakpoint',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas, step }) => {
    // Imported here, not at module scope: `vitest/browser` throws on import
    // outside Browser Mode, and Storybook itself loads this file too.
    const { page } = await import('vitest/browser');
    const below = canvas.getByText('Hidden below sm');
    const above = canvas.getByText('Hidden from sm up');
    const between = canvas.getByText('Only between md and xl');

    try {
      await step('639px, just below sm', async () => {
        await page.viewport(639, 800);

        await waitFor(() => expect(below).not.toBeVisible());
        await waitFor(() => expect(above).toBeVisible());
        await waitFor(() => expect(between).not.toBeVisible());
      });

      await step('640px, sm itself', async () => {
        await page.viewport(640, 800);

        await waitFor(() => expect(below).toBeVisible());
        await waitFor(() => expect(above).not.toBeVisible());
        await waitFor(() => expect(between).not.toBeVisible());
      });

      await step('768px, md itself', async () => {
        await page.viewport(768, 800);

        await waitFor(() => expect(between).toBeVisible());
      });

      await step('1279px, just below xl', async () => {
        await page.viewport(1279, 800);

        await waitFor(() => expect(between).toBeVisible());
      });

      await step('1280px, xl itself', async () => {
        await page.viewport(1280, 800);

        await waitFor(() => expect(between).not.toBeVisible());
      });
    } finally {
      await page.viewport(1280, 720);
    }
  }
);
