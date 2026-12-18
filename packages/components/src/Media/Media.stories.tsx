import { expect } from 'storybook/test';
import preview from '.storybook/preview';
import { Media } from './Media';

const meta = preview.meta({
  title: 'Components/Media',
  component: Media,
  argTypes: {
    bleed: { control: { type: 'boolean' } },
  },
});

const photo =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="320" height="240"><rect width="320" height="240" fill="#6d28d9"/><circle cx="240" cy="70" r="36" fill="#fde68a"/></svg>'
  );

export const Basic = meta.story({
  tags: ['component-test'],
  render: args => (
    <div className="w-64">
      <Media {...args}>
        <img src={photo} alt="A purple sky with a yellow sun" />
      </Media>
    </div>
  ),
});

Basic.test(
  'renders its image',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas }) => {
    await expect(
      canvas.getByRole('img', { name: 'A purple sky with a yellow sun' })
    ).toBeInTheDocument();
  }
);
