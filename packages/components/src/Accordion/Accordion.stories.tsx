import { expect, userEvent, waitFor } from 'storybook/test';
import preview from '.storybook/preview';
import {
  Accessibility,
  EllipsisVertical,
  ParkingCircle,
} from '@marigold/icons';
import { Badge } from '../Badge/Badge';
import { Button } from '../Button/Button';
import { Columns } from '../Columns/Columns';
import { Headline } from '../Headline/Headline';
import { Inline } from '../Inline/Inline';
import { NumberField } from '../NumberField/NumberField';
import { Panel } from '../Panel/Panel';
import { Scrollable } from '../Scrollable/Scrollable';
import { Split } from '../Split/Split';
import { Stack } from '../Stack/Stack';
import { Text } from '../Text/Text';
import { TextField } from '../TextField/TextField';
import { Title } from '../Title/Title';
import { expectInsetFocusRingContrast } from '../contrast.utils';
import { Accordion } from './Accordion';

const meta = preview.meta({
  title: 'Components/Accordion',
  component: Accordion,
  argTypes: {
    defaultExpandedKeys: {
      description: 'Expanded Keys per default',
      control: {
        type: 'object',
      },
      table: {
        type: { summary: 'string' },
        defaultValue: {
          summary: '["1"]',
        },
      },
    },
    allowsMultipleExpanded: {
      description: 'if the Accordion can open more than one item',
      control: {
        type: 'boolean',
      },

      table: {
        type: { summary: 'boolean' },
        defaultValue: { summary: 'false' },
      },
    },
    variant: {
      control: {
        type: 'radio',
      },
      options: ['default', 'card'],
    },
    iconPosition: {
      control: {
        type: 'radio',
      },
      options: ['right', 'left'],
    },
  },
  args: {
    defaultExpandedKeys: ['1'],
    variant: 'default',
    iconPosition: 'right',
  },
});

export const Basic = meta.story({
  tags: ['component-test'],
  render: args => (
    <Accordion {...args}>
      <Accordion.Item id="1">
        <Accordion.Header>Informations</Accordion.Header>
        <Accordion.Content>Here are some infos</Accordion.Content>
      </Accordion.Item>
      <Accordion.Item id="2">
        <Accordion.Header>Personal Settings</Accordion.Header>
        <Accordion.Content>
          Some longer Text to see if it looks good
        </Accordion.Content>
      </Accordion.Item>
      <Accordion.Item id="3">
        <Accordion.Header>Billing Adress</Accordion.Header>
        <Accordion.Content>
          Please provide your billing adress
        </Accordion.Content>
      </Accordion.Item>
    </Accordion>
  ),
});

Basic.test(
  'collapses the previously expanded item when another is opened',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas }) => {
    const user = userEvent.setup();

    const item = canvas.getByText('Informations');
    const itemtwo = canvas.getByText('Personal Settings');

    await user.click(item);
    await user.click(itemtwo);

    await expect(
      canvas.getByText('Here are some infos').parentElement
    ).toHaveAttribute('aria-hidden', 'true');
    await expect(
      canvas.getByText('Some longer Text to see if it looks good').parentElement
    ).toHaveAttribute('aria-hidden', 'false');
  }
);

let items = [
  {
    key: 'one',
    title: (
      <Inline space={3} alignY="center">
        <ParkingCircle />
        <Text weight="bold">Parking passes</Text>
      </Inline>
    ),
    children: (
      <Columns columns={[2, 2]} space={3}>
        <TextField
          label="Parking Slots"
          description="Available parking passes"
        />
        <NumberField
          label="Costs"
          description="Amount in euros"
          defaultValue={5}
          formatOptions={{
            style: 'currency',
            currency: 'EUR',
          }}
        />
      </Columns>
    ),
  },
  {
    key: 'two',
    title: (
      <Inline space={3} alignY="center">
        <EllipsisVertical />
        <Text weight="bold">Settings</Text>
      </Inline>
    ),
    children: (
      <TextField
        label="Parking Stations"
        description="Available parking stations"
      />
    ),
  },
  {
    key: 'three',
    title: (
      <Inline space={3} alignY="center">
        <Accessibility />
        <Text weight="bold">Handicapped parking spaces</Text>
      </Inline>
    ),
    children: (
      <Columns columns={[2, 2]} space={3}>
        <TextField
          label="Parking Slots"
          description="Available parking passes"
        />
        <NumberField
          label="Costs"
          description="Amount in euros"
          defaultValue={5}
          formatOptions={{
            style: 'currency',
            currency: 'EUR',
          }}
        />
      </Columns>
    ),
  },
];

export const MultipleExpanded = meta.story({
  render: args => (
    <Accordion
      {...args}
      allowsMultipleExpanded
      defaultExpandedKeys={['two', 'one']}
    >
      {items.map(item => (
        <Accordion.Item key={item.key} id={item.key}>
          <Accordion.Header>{item.title}</Accordion.Header>
          <Accordion.Content>{item.children}</Accordion.Content>
        </Accordion.Item>
      ))}
    </Accordion>
  ),
});

export const CoreExample = meta.story({
  render: args => (
    <div className="w-1/2">
      <Accordion {...args}>
        <Accordion.Item key={1}>
          <Accordion.Header>
            <Inline space={2} alignX="left" alignY="center">
              <ParkingCircle className="fill-text-info" />
              <Text weight="bold">Parking tickets:</Text>
              <Split />
              <div className="block group-aria-expanded:hidden">
                <Badge variant="info">34/100</Badge>
              </div>
            </Inline>
          </Accordion.Header>
          <Accordion.Content>
            <Stack space={4}>
              <TextField label="Parking amout" />
              <Inline space={4} alignY="center" alignX="right">
                <Text weight="bold">Parking tickets:</Text>
                <Badge variant="info">34 / 100</Badge>
              </Inline>
            </Stack>
          </Accordion.Content>
        </Accordion.Item>
      </Accordion>
    </div>
  ),
});

export const ButtonInHeader = meta.story({
  render: args => (
    <Stack space={8}>
      <Accordion {...args}>
        <Accordion.Item id="1">
          <Columns columns={[1, 'fit']} space={4}>
            <Accordion.Header>
              Accordion with button on the right
            </Accordion.Header>
            <Button onPress={() => alert('Do NOT click! Come on!')}>
              Do not Click
            </Button>
          </Columns>
          <Accordion.Content>Don&apos;t click the Button</Accordion.Content>
        </Accordion.Item>
      </Accordion>
      <Accordion {...args}>
        <Accordion.Item id="1">
          <Inline alignY="center" space={4}>
            <Button onPress={() => alert('Do NOT click! Come on!')}>
              Do not Click
            </Button>
            <Accordion.Header>
              Accordion with button on the left
            </Accordion.Header>
          </Inline>
          <Accordion.Content>Don&apos;t click the Button</Accordion.Content>
        </Accordion.Item>
      </Accordion>
    </Stack>
  ),
});

export const Disabled = meta.story({
  render: args => (
    <Accordion {...args} disabled>
      <Accordion.Item id="1">
        <Accordion.Header>You can&apos;t open me</Accordion.Header>
        <Accordion.Content>Don&apos;t click the Button</Accordion.Content>
      </Accordion.Item>
    </Accordion>
  ),
});

const stickyHeaderActions = (
  <Inline space={2}>
    <Button onPress={() => alert('Do NOT click! Come on!')}>Delete</Button>
    <Button onPress={() => alert('Do NOT click! Come on!')}>Edit</Button>
  </Inline>
);

const stickyScrollParagraph =
  'Lorem ipsum dolor sit amet, consetetur sadipscing elitr, sed diam nonumy eirmod tempor invidunt ut labore et dolore magna aliquyam erat, sed diam voluptua. At vero eos et accusam et justo duo dolores et ea rebum. Stet clita kasd gubergren, no sea takimata sanctus est Lorem ipsum dolor sit amet.';

export const StickyHeader = meta.story({
  parameters: {
    controls: { exclude: ['iconPosition'] },
  },
  render: args => (
    <Accordion
      {...args}
      stickyHeader
      defaultExpandedKeys={['2']}
      iconPosition={'left'}
    >
      <Accordion.Item id="1">
        <Accordion.Header actions={stickyHeaderActions}>
          Symfonie Abo 2025/2026
        </Accordion.Header>
        <Accordion.Content>
          Lorem ipsum dolor sit amet, consetetur sadipscing elitr, sed diam
          nonumy eirmod tempor invidunt ut labore et dolore magna aliquyam erat,
          sed diam voluptua. At vero eos et accusam et justo duo dolores et ea
          rebum. Stet clita kasd gubergren, no sea takimata sanctus est Lorem
          ipsum dolor sit amet. Lorem ipsum dolor sit amet, consetetur
          sadipscing elitr, sed diam nonumy eirmod tempor invidunt ut labore et
          dolore magna aliquyam erat, sed diam voluptua. At vero eos et accusam
          et justo duo dolores et ea rebum. Stet clita kasd gubergren, no sea
          takimata sanctus est Lorem ipsum dolor sit amet. Lorem ipsum dolor sit
          amet, consetetur sadipscing elitr, sed diam nonumy eirmod tempor
          invidunt ut labore et dolore magna aliquyam erat, sed diam voluptua.
          At vero eos et accusam et justo duo dolores et ea rebum. Stet clita
          kasd gubergren, no sea takimata sanctus est Lorem ipsum dolor sit
          amet. Duis autem vel eum iriure dolor in hendrerit in vulputate velit
          esse molestie consequat, vel illum dolore eu feugiat nulla facilisis
          at vero eros et accumsan et iusto odio dignissim qui blandit praesent
          luptatum zzril delenit augue duis dolore te feugait nulla facilisi.
          Lorem ipsum dolor sit amet, consectetuer adipiscing elit, sed diam
          nonummy nibh euismod tincidunt ut laoreet dolore magna aliquam erat
          volutpat. Ut wisi enim ad minim veniam, quis nostrud exerci tation
          ullamcorper suscipit lobortis nisl ut aliquip ex ea commodo consequat.
          Duis autem vel eum iriure dolor in hendrerit in vulputate velit esse
          molestie consequat, vel illum dolore eu feugiat nulla facilisis at
          vero eros et accumsan et iusto odio dignissim qui blandit praesent
          luptatum zzril delenit augue duis dolore te feugait nulla facilisi.
          Nam liber tempor cum soluta nobis eleifend option congue nihil
          imperdiet doming id quod mazim placerat facer possim assum. Lorem
          ipsum dolor sit amet, consectetuer adipiscing elit, sed diam nonummy
          nibh euismod tincidunt ut laoreet dolore magna aliquam erat volutpat.
          Ut wisi enim ad minim veniam, quis nostrud exerci tation ullamcorper
          suscipit lobortis nisl ut aliquip ex ea commodo consequat. Duis autem
          vel eum iriure dolor in hendrerit in vulputate velit esse molestie
          consequat, vel illum dolore eu feugiat nulla facilisis. At vero eos et
          accusam et justo duo dolores et ea rebum. Stet clita kasd gubergren,
          no sea takimata sanctus est Lorem ipsum dolor sit amet. Lorem ipsum
          dolor sit amet, consetetur sadipscing elitr, sed diam nonumy eirmod
          tempor invidunt ut labore et dolore magna aliquyam erat, sed diam
          voluptua. At vero eos et accusam et justo duo dolores et ea rebum.
          Stet clita kasd gubergren, no sea takimata sanctus est Lorem ipsum
          dolor sit amet. Lorem ipsum dolor sit amet, consetetur sadipscing
          elitr, At accusam aliquyam diam diam dolore dolores duo eirmod eos
          erat, et nonumy sed tempor et et invidunt justo labore Stet clita ea
          et gubergren, kasd magna no rebum. sanctus sea sed takimata ut vero
          voluptua. est Lorem ipsum dolor sit amet. Lorem ipsum dolor sit amet,
          consetetur sadipscing elitr, sed diam nonumy eirmod tempor invidunt ut
          labore et dolore magna aliquyam erat. Consetetur sadipscing elitr, sed
          diam nonumy eirmod tempor invidunt ut labore et dolore magna aliquyam
          erat, sed diam voluptua. At vero eos et accusam et justo duo dolores
          et ea rebum. Stet clita kasd gubergren, no sea takimata sanctus est
          Lorem ipsum dolor sit amet. Lorem ipsum dolor sit amet, consetetur
          sadipscing elitr, sed diam nonumy eirmod tempor invidunt ut labore et
          dolore magna aliquyam erat, sed diam voluptua. At vero eos et accusam
          et justo duo dolores et ea rebum. Stet clita kasd gubergren, no sea
          takimata sanctus est Lorem ipsum dolor sit amet. Lorem ipsum dolor sit
          amet, consetetur sadipscing elitr, sed diam nonumy eirmod tempor
          invidunt ut labore et dolore magna aliquyam erat, sed diam voluptua.
          At vero eos et accusam et justo duo dolores et ea rebum. Stet clita
          kasd gubergren, no sea takimata sanctus. Lorem ipsum dolor sit amet,
          consetetur sadipscing elitr, sed diam nonumy eirmod tempor invidunt ut
          labore et dolore magna aliquyam erat, sed diam voluptua. At vero eos
          et accusam et justo duo dolores et ea rebum. Stet clita kasd
          gubergren, no sea takimata sanctus est Lorem ipsum dolor sit amet.
          Lorem ipsum dolor sit amet, consetetur sadipscing elitr, sed diam
          nonumy eirmod tempor invidunt ut labore et dolore magna aliquyam erat,
          sed diam voluptua. At vero eos et accusam et justo duo dolores et ea
          rebum. Stet clita kasd gubergren, no sea takimata sanctus est Lorem
          ipsum dolor sit amet. Lorem ipsum dolor sit amet, consetetur
          sadipscing elitr, sed diam nonumy eirmod tempor invidunt ut labore et
          dolore magna aliquyam erat, sed diam voluptua. At vero eos et accusam
          et justo duo dolores et ea rebum. Stet clita kasd gubergren, no sea
          takimata sanctus est Lorem ipsum dolor sit amet. Duis autem vel eum
          iriure dolor in hendrerit in vulputate velit esse molestie consequat,
          vel illum dolore eu feugiat nulla facilisis at vero eros et accumsan
          et iusto odio dignissim qui blandit praesent luptatum zzril delenit
          augue duis dolore te feugait nulla facilisi. Lorem ipsum dolor sit
          amet, consectetuer adipiscing elit, sed diam nonummy nibh euismod
          tincidunt ut laoreet dolore magna aliquam erat volutpat. Ut wisi enim
          ad minim veniam, quis nostrud exerci tation ullamcorper suscipit
          lobortis nisl ut aliquip ex ea commodo consequat. Duis autem vel eum
          iriure dolor in hendrerit in vulputate velit esse molestie consequat,
          vel illum dolore eu feugiat nulla facilisis at vero eros et accumsan
          et iusto odio dignissim qui blandit praesent luptatum zzril delenit
          augue duis dolore te feugait nulla facilisi. Nam liber tempor cum
          soluta nobis eleifend option congue nihil imperdiet doming id quod
          mazim placerat facer possim assum. Lorem ipsum dolor sit amet,
          consectetuer adipiscing elit, sed diam nonummy nibh euismod tincidunt
          ut laoreet dolore magna aliquam erat volutpat. Ut wisi enim ad minim
          veniam, quis nostrud exerci tation ullamcorper suscipit lobortis nisl
          ut aliquip ex ea commodo consequat. Duis autem vel eum iriure dolor in
          hendrerit in vulputate velit esse molestie consequat, vel illum dolore
          eu feugiat nulla facilisis. At vero eos et accusam et justo duo
          dolores et ea rebum. Stet clita kasd gubergren, no sea takimata
          sanctus est Lorem ipsum dolor sit amet. Lorem ipsum dolor sit amet,
          consetetur sadipscing elitr, sed diam nonumy eirmod tempor invidunt ut
          labore et dolore magna aliquyam erat, sed diam voluptua. At vero eos
          et accusam et justo duo dolores et ea rebum. Stet clita kasd
          gubergren, no sea takimata sanctus est Lorem ipsum dolor sit amet.
          Lorem ipsum dolor sit amet, consetetur sadipscing elitr, At accusam
          aliquyam diam diam dolore dolores duo eirmod eos erat, et nonumy sed
          tempor et et invidunt justo labore Stet clita ea et gubergren, kasd
          magna no rebum. sanctus sea sed takimata ut vero voluptua. est Lorem
          ipsum dolor sit amet. Lorem ipsum dolor sit amet, consetetur
          sadipscing elitr, sed diam nonumy eirmod tempor invidunt ut labore et
          dolore magna aliquyam erat. Consetetur sadipscing elitr, sed diam
          nonumy eirmod tempor invidunt ut labore et dolore magna aliquyam erat,
          sed diam voluptua. At vero eos et accusam et justo duo dolores et ea
          rebum. Stet clita kasd gubergren, no sea takimata sanctus est Lorem
          ipsum dolor sit amet. Lorem ipsum dolor sit amet, consetetur
          sadipscing elitr, sed diam nonumy eirmod tempor invidunt ut labore et
          dolore magna aliquyam erat, sed diam voluptua. At vero eos et accusam
          et justo duo dolores et ea rebum. Stet clita kasd gubergren, no sea
          takimata sanctus est Lorem ipsum dolor sit amet. Lorem ipsum dolor sit
          amet, consetetur sadipscing elitr, sed diam nonumy eirmod tempor
          invidunt ut labore et dolore magna aliquyam erat, sed diam voluptua.
          At vero eos et accusam et justo duo dolores et ea rebum. Stet clita
          kasd gubergren, no sea takimata sanctus. Lorem ipsum dolor sit amet,
          consetetur sadipscing elitr, sed diam nonumy eirmod tempor invidunt ut
          labore et dolore magna aliquyam erat, sed diam voluptua. At vero eos
          et accusam et justo duo dolores et ea rebum. Stet clita kasd
          gubergren, no sea takimata sanctus est Lorem ipsum dolor sit amet.
          Lorem ipsum dolor sit amet, consetetur sadipscing elitr, sed diam
          nonumy eirmod tempor invidunt ut labore et dolore magna aliquyam erat,
          sed diam voluptua. At vero eos et accusam et justo duo dolores et ea
          rebum. Stet clita kasd gubergren, no sea takimata sanctus est Lorem
          ipsum dolor sit amet. Lorem ipsum dolor sit amet, consetetur
          sadipscing elitr, sed diam nonumy eirmod tempor invidunt ut labore et
          dolore magna aliquyam erat, sed diam voluptua. At vero eos et accusam
          et justo duo dolores et ea rebum. Stet clita kasd gubergren, no sea
          takimata sanctus est Lorem ipsum dolor sit amet. Duis autem vel eum
          iriure dolor in hendrerit in vulputate velit esse molestie consequat,
          vel illum dolore eu feugiat nulla facilisis at vero eros et accumsan
          et iusto odio dignissim qui blandit praesent luptatum zzril delenit
          augue duis dolore te feugait nulla facilisi. Lorem ipsum dolor sit
          amet, consectetuer adipiscing elit, sed diam nonummy nibh euismod
          tincidunt ut laoreet dolore magna aliquam erat volutpat. Ut wisi enim
          ad minim veniam, quis nostrud exerci tation ullamcorper suscipit
          lobortis nisl ut aliquip ex ea commodo consequat. Duis autem vel eum
          iriure dolor in hendrerit in vulputate velit esse molestie consequat,
          vel illum dolore eu feugiat nulla facilisis at vero eros et accumsan
          et iusto odio dignissim qui blandit praesent luptatum zzril delenit
          augue duis dolore te feugait nulla facilisi. Nam liber tempor cum
          soluta nobis eleifend option congue nihil imperdiet doming id quod
          mazim placerat facer possim assum. Lorem ipsum dolor sit amet,
          consectetuer adipiscing elit, sed diam nonummy nibh euismod tincidunt
          ut laoreet dolore magna aliquam erat volutpat. Ut wisi enim ad minim
          veniam, quis nostrud exerci tation ullamcorper suscipit lobortis nisl
          ut aliquip ex ea commodo consequat. Duis autem vel eum iriure dolor in
          hendrerit in vulputate velit esse molestie consequat, vel illum dolore
          eu feugiat nulla facilisis. At vero eos et accusam et justo duo
          dolores et ea rebum. Stet clita kasd gubergren, no sea takimata
          sanctus est Lorem ipsum dolor sit amet. Lorem ipsum dolor sit amet,
          consetetur sadipscing elitr, sed diam nonumy eirmod tempor invidunt ut
          labore et dolore magna aliquyam erat, sed diam voluptua. At vero eos
          et accusam et justo duo dolores et ea rebum. Stet clita kasd
          gubergren, no sea takimata sanctus est Lorem ipsum dolor sit amet.
          Lorem ipsum dolor sit amet, consetetur sadipscing elitr, At accusam
          aliquyam diam diam dolore dolores duo eirmod eos erat, et nonumy sed
          tempor et et invidunt justo labore Stet clita ea et gubergren, kasd
          magna no rebum. sanctus sea sed takimata ut vero voluptua. est Lorem
          ipsum dolor sit amet. Lorem ipsum dolor sit amet, consetetur
          sadipscing elitr, sed diam nonumy eirmod tempor invidunt ut labore et
          dolore magna aliquyam erat. Consetetur sadipscing elitr, sed diam
          nonumy eirmod tempor invidunt ut labore et dolore magna aliquyam erat,
          sed diam voluptua. At vero eos et accusam et justo duo dolores et ea
          rebum. Stet clita kasd gubergren, no sea takimata sanctus est Lorem
          ipsum dolor sit amet. Lorem ipsum dolor sit amet, consetetur
          sadipscing elitr, sed diam nonumy eirmod tempor invidunt ut labore et
          dolore magna aliquyam erat, sed diam voluptua. At vero eos et accusam
          et justo duo dolores et ea rebum. Stet clita kasd gubergren, no sea
          takimata sanctus est Lorem ipsum dolor sit amet. Lorem ipsum dolor sit
          amet, consetetur sadipscing elitr, sed diam nonumy eirmod tempor
          invidunt ut labore et dolore magna aliquyam erat, sed diam voluptua.
          At vero eos et accusam et justo duo dolores et ea rebum. Stet clita
          kasd gubergren, no sea takimata sanctus. Lorem ipsum dolor sit amet,
          consetetur sadipscing elitr, sed diam nonumy eirmod tempor invidunt ut
          labore et dolore magna aliquyam erat, sed diam voluptua. At vero eos
          et accusam et justo duo dolores et ea rebum. Stet clita kasd
          gubergren, no sea takimata sanctus est Lorem ipsum dolor sit amet.
          Lorem ipsum dolor sit amet, consetetur sadipscing elitr, sed diam
          nonumy eirmod tempor invidunt ut labore et dolore magna aliquyam erat,
          sed diam voluptua. At vero eos et accusam et justo duo dolores et ea
          rebum. Stet clita kasd gubergren, no sea takimata sanctus est Lorem
          ipsum dolor sit amet. Lorem ipsum dolor sit amet, consetetur
          sadipscing elitr, sed diam nonumy eirmod tempor invidunt ut labore et
          dolore magna aliquyam erat, sed diam voluptua. At vero eos et accusam
          et justo duo dolores et ea rebum. Stet clita kasd gubergren, no sea
          takimata sanctus est Lorem ipsum dolor sit amet. Duis autem vel eum
          iriure dolor in hendrerit in vulputate velit esse molestie consequat,
          vel illum dolore eu feugiat nulla facilisis at vero eros et accumsan
          et iusto odio dignissim qui blandit praesent luptatum zzril delenit
          augue duis dolore te feugait nulla facilisi. Lorem ipsum dolor sit
          amet, consectetuer adipiscing elit, sed diam nonummy nibh euismod
          tincidunt ut laoreet dolore magna aliquam erat volutpat. Ut wisi enim
          ad minim veniam, quis nostrud exerci tation ullamcorper suscipit
          lobortis nisl ut aliquip ex ea commodo consequat. Duis autem vel eum
          iriure dolor in hendrerit in vulputate velit esse molestie consequat,
          vel illum dolore eu feugiat nulla facilisis at vero eros et accumsan
          et iusto odio dignissim qui blandit praesent luptatum zzril delenit
          augue duis dolore te feugait nulla facilisi. Nam liber tempor cum
          soluta nobis eleifend option congue nihil imperdiet doming id quod
          mazim placerat facer possim assum. Lorem ipsum dolor sit amet,
          consectetuer adipiscing elit, sed diam nonummy nibh euismod tincidunt
          ut laoreet dolore magna aliquam erat volutpat. Ut wisi enim ad minim
          veniam, quis nostrud exerci tation ullamcorper suscipit lobortis nisl
          ut aliquip ex ea commodo consequat. Duis autem vel eum iriure dolor in
          hendrerit in vulputate velit esse molestie consequat, vel illum dolore
          eu feugiat nulla facilisis. At vero eos et accusam et justo duo
          dolores et ea rebum. Stet clita kasd gubergren, no sea takimata
          sanctus est Lorem ipsum dolor sit amet. Lorem ipsum dolor sit amet,
          consetetur sadipscing elitr, sed diam nonumy eirmod tempor invidunt ut
          labore et dolore magna aliquyam erat, sed diam voluptua. At vero eos
          et accusam et justo duo dolores et ea rebum. Stet clita kasd
          gubergren, no sea takimata sanctus est Lorem ipsum dolor sit amet.
          Lorem ipsum dolor sit amet, consetetur sadipscing elitr, At accusam
          aliquyam diam diam dolore dolores duo eirmod eos erat, et nonumy sed
          tempor et et invidunt justo labore Stet clita ea et gubergren, kasd
          magna no rebum. sanctus sea sed takimata ut vero voluptua. est Lorem
          ipsum dolor sit amet. Lorem ipsum dolor sit amet, consetetur
          sadipscing elitr, sed diam nonumy eirmod tempor invidunt ut labore et
          dolore magna aliquyam erat. Consetetur sadipscing elitr, sed diam
          nonumy eirmod tempor invidunt ut labore et dolore magna aliquyam erat,
          sed diam voluptua. At vero eos et accusam et justo duo dolores et ea
          rebum. Stet clita kasd gubergren, no sea takimata sanctus est Lorem
          ipsum dolor sit amet. Lorem ipsum dolor sit amet, consetetur
          sadipscing elitr, sed diam nonumy eirmod tempor invidunt ut labore et
          dolore magna aliquyam erat, sed diam voluptua. At vero eos et accusam
          et justo duo dolores et ea rebum. Stet clita kasd gubergren, no sea
          takimata sanctus est Lorem ipsum dolor sit amet. Lorem ipsum dolor sit
          amet, consetetur sadipscing elitr, sed diam nonumy eirmod tempor
          invidunt ut labore et dolore magna aliquyam erat, sed diam voluptua.
          At vero eos et accusam et justo duo dolores et ea rebum. Stet clita
          kasd gubergren, no sea takimata sanctus. Lorem ipsum dolor sit amet,
          consetetur sadipscing elitr, sed diam nonumy eirmod tempor invidunt ut
          labore et dolore magna aliquyam erat, sed diam voluptua. At vero eos
          et accusam et justo duo dolores et ea rebum. Stet clita kasd
          gubergren, no sea takimata sanctus est Lorem ipsum dolor sit amet.
          Lorem ipsum dolor sit amet, consetetur sadipscing elitr, sed diam
          nonumy eirmod tempor invidunt ut labore et dolore magna aliquyam erat,
          sed diam voluptua. At vero eos et accusam et justo duo dolores et ea
          rebum. Stet clita kasd gubergren, no sea takimata sanctus est Lorem
          ipsum dolor sit amet. Lorem ipsum dolor sit amet, consetetur
          sadipscing elitr, sed diam nonumy eirmod tempor invidunt ut labore et
          dolore magna aliquyam erat, sed diam voluptua. At vero eos et accusam
          et justo duo dolores et ea rebum. Stet clita kasd gubergren, no sea
          takimata sanctus est Lorem ipsum dolor sit amet. Duis autem vel eum
          iriure dolor in hendrerit in vulputate velit esse molestie consequat,
          vel illum dolore eu feugiat nulla facilisis at vero eros et accumsan
          et iusto odio dignissim qui blandit praesent luptatum zzril delenit
          augue duis dolore te feugait nulla facilisi. Lorem ipsum dolor sit
          amet, consectetuer adipiscing elit, sed diam nonummy nibh euismod
          tincidunt ut laoreet dolore magna aliquam erat volutpat. Ut wisi enim
          ad minim veniam, quis nostrud exerci tation ullamcorper suscipit
          lobortis nisl ut aliquip ex ea commodo consequat. Duis autem vel eum
          iriure dolor in hendrerit in vulputate velit esse molestie consequat,
          vel illum dolore eu feugiat nulla facilisis at vero eros et accumsan
          et iusto odio dignissim qui blandit praesent luptatum zzril delenit
          augue duis dolore te feugait nulla facilisi. Nam liber tempor cum
          soluta nobis eleifend option congue nihil imperdiet doming id quod
          mazim placerat facer possim assum. Lorem ipsum dolor sit amet,
          consectetuer adipiscing elit, sed diam nonummy nibh euismod tincidunt
          ut laoreet dolore magna aliquam erat volutpat. Ut wisi enim ad minim
          veniam, quis nostrud exerci tation ullamcorper suscipit lobortis nisl
          ut aliquip ex ea commodo consequat. Duis autem vel eum iriure dolor in
          hendrerit in vulputate velit esse molestie consequat, vel illum dolore
          eu feugiat nulla facilisis. At vero eos et accusam et justo duo
          dolores et ea rebum. Stet clita kasd gubergren, no sea takimata
          sanctus est Lorem ipsum dolor sit amet. Lorem ipsum dolor sit amet,
          consetetur sadipscing elitr, sed diam nonumy eirmod tempor invidunt ut
          labore et dolore magna aliquyam erat, sed diam voluptua. At vero eos
          et accusam et justo duo dolores et ea rebum. Stet clita kasd
          gubergren, no sea takimata sanctus est Lorem ipsum dolor sit amet.
          Lorem ipsum dolor sit amet, consetetur sadipscing elitr, At accusam
          aliquyam diam diam dolore dolores duo eirmod eos erat, et nonumy sed
          tempor et et invidunt justo labore Stet clita ea et gubergren, kasd
          magna no rebum. sanctus sea sed takimata ut vero voluptua. est Lorem
          ipsum dolor sit amet. Lorem ipsum dolor sit amet, consetetur
          sadipscing elitr, sed diam nonumy eirmod tempor invidunt ut labore et
          dolore magna aliquyam erat. Consetetur sadipscing elitr, sed diam
          nonumy eirmod tempor invidunt ut labore et dolore magna aliquyam erat,
          sed diam voluptua. At vero eos et accusam et justo duo dolores et ea
          rebum. Stet clita kasd gubergren, no sea takimata sanctus est Lorem
          ipsum dolor sit amet. Lorem ipsum dolor sit amet, consetetur
          sadipscing elitr, sed diam nonumy eirmod tempor invidunt ut labore et
          dolore magna aliquyam erat, sed diam voluptua. At vero eos et accusam
          et justo duo dolores et ea rebum. Stet clita kasd gubergren, no sea
          takimata sanctus est Lorem ipsum dolor sit amet. Lorem ipsum dolor sit
          amet, consetetur sadipscing elitr, sed diam nonumy eirmod tempor
          invidunt ut labore et dolore magna aliquyam erat, sed diam voluptua.
          At vero eos et accusam et justo duo dolores et ea rebum. Stet clita
          kasd gubergren, no sea takimata sanctus. Lorem ipsum dolor sit amet,
          consetetur sadipscing elitr, sed diam nonumy eirmod tempor invidunt ut
          labore et dolore magna aliquyam erat, sed diam voluptua. At vero eos
          et accusam et justo duo dolores et ea rebum. Stet clita kasd
          gubergren, no sea takimata sanctus est Lorem ipsum dolor sit amet.
          Lorem ipsum dolor sit amet, consetetur sadipscing elitr, sed diam
          nonumy eirmod tempor invidunt ut labore et dolore magna aliquyam erat,
          sed diam voluptua. At vero eos et accusam et justo duo dolores et ea
          rebum. Stet clita kasd gubergren, no sea takimata sanctus est Lorem
          ipsum dolor sit amet. Lorem ipsum dolor sit amet, consetetur
          sadipscing elitr, sed diam nonumy eirmod tempor invidunt ut labore et
          dolore magna aliquyam erat, sed diam voluptua. At vero eos et accusam
          et justo duo dolores et ea rebum. Stet clita kasd gubergren, no sea
          takimata sanctus est Lorem ipsum dolor sit amet. Duis autem vel eum
          iriure dolor in hendrerit in vulputate velit esse molestie consequat,
          vel illum dolore eu feugiat nulla facilisis at vero eros et accumsan
          et iusto odio dignissim qui blandit praesent luptatum zzril delenit
          augue duis dolore te feugait nulla facilisi. Lorem ipsum dolor sit
          amet, consectetuer adipiscing elit, sed diam nonummy nibh euismod
          tincidunt ut laoreet dolore magna aliquam erat volutpat. Ut wisi enim
          ad minim veniam, quis nostrud exerci tation ullamcorper suscipit
          lobortis nisl ut aliquip ex ea commodo consequat. Duis autem vel eum
          iriure dolor in hendrerit in vulputate velit esse molestie consequat,
          vel illum dolore eu feugiat nulla facilisis at vero eros et accumsan
          et iusto odio dignissim qui blandit praesent luptatum zzril delenit
          augue duis dolore te feugait nulla facilisi. Nam liber tempor cum
          soluta nobis eleifend option congue nihil imperdiet doming id quod
          mazim placerat facer possim assum. Lorem ipsum dolor sit amet,
          consectetuer adipiscing elit, sed diam nonummy nibh euismod tincidunt
          ut laoreet dolore magna aliquam erat volutpat. Ut wisi enim ad minim
          veniam, quis nostrud exerci tation ullamcorper suscipit lobortis nisl
          ut aliquip ex ea commodo consequat. Duis autem vel eum iriure dolor in
          hendrerit in vulputate velit esse molestie consequat, vel illum dolore
          eu feugiat nulla facilisis. At vero eos et accusam et justo duo
          dolores et ea rebum. Stet clita kasd gubergren, no sea takimata
          sanctus est Lorem ipsum dolor sit amet. Lorem ipsum dolor sit amet,
          consetetur sadipscing elitr, sed diam nonumy eirmod tempor invidunt ut
          labore et dolore magna aliquyam erat, sed diam voluptua. At vero eos
          et accusam et justo duo dolores et ea rebum. Stet clita kasd
          gubergren, no sea takimata sanctus est Lorem ipsum dolor sit amet.
          Lorem ipsum dolor sit amet, consetetur sadipscing elitr, At accusam
          aliquyam diam diam dolore dolores duo eirmod eos erat, et nonumy sed
          tempor et et invidunt justo labore Stet clita ea et gubergren, kasd
          magna no rebum. sanctus sea sed takimata ut vero voluptua. est Lorem
          ipsum dolor sit amet. Lorem ipsum dolor sit amet, consetetur
          sadipscing elitr, sed diam nonumy eirmod tempor invidunt ut labore et
          dolore magna aliquyam erat. Consetetur sadipscing elitr, sed diam
          nonumy eirmod tempor invidunt ut labore et dolore magna aliquyam erat,
          sed diam voluptua. At vero eos et accusam et justo duo dolores et ea
          rebum. Stet clita kasd gubergren, no sea takimata sanctus est Lorem
          ipsum dolor sit amet. Lorem ipsum dolor sit amet, consetetur
          sadipscing elitr, sed diam nonumy eirmod tempor invidunt ut labore et
          dolore magna aliquyam erat, sed diam voluptua. At vero eos et accusam
          et justo duo dolores et ea rebum. Stet clita kasd gubergren, no sea
          takimata sanctus est Lorem ipsum dolor sit amet. Lorem ipsum dolor sit
          amet, consetetur sadipscing elitr, sed diam nonumy eirmod tempor
          invidunt ut labore et dolore magna aliquyam erat, sed diam voluptua.
          At vero eos et accusam et justo duo dolores et ea rebum. Stet clita
          kasd gubergren, no sea takimata sanctus. Lorem ipsum dolor sit amet,
          consetetur sadipscing elitr, sed diam nonumy eirmod tempor invidunt ut
          labore et dolore magna aliquyam erat, sed diam voluptua. At vero eos
          et accusam et justo duo dolores et ea rebum. Stet clita kasd
          gubergren, no sea takimata sanctus est Lorem ipsum dolor sit amet.
          Lorem ipsum dolor sit amet, consetetur sadipscing elitr, sed diam
          nonumy eirmod tempor invidunt ut labore et dolore magna aliquyam erat,
          sed diam voluptua. At vero eos et accusam et justo duo dolores et ea
          rebum. Stet clita kasd gubergren, no sea takimata sanctus est Lorem
          ipsum dolor sit amet. Lorem ipsum dolor sit amet, consetetur
          sadipscing elitr, sed diam nonumy eirmod tempor invidunt ut labore et
          dolore magna aliquyam erat, sed diam voluptua. At vero eos et accusam
          et justo duo dolores et ea rebum. Stet clita kasd gubergren, no sea
          takimata sanctus est Lorem ipsum dolor sit amet. Duis autem vel eum
          iriure dolor in hendrerit in vulputate velit esse molestie consequat,
          vel illum dolore eu feugiat nulla facilisis at vero eros et accumsan
          et iusto odio dignissim qui blandit praesent luptatum zzril delenit
          augue duis dolore te feugait nulla facilisi. Lorem ipsum dolor sit
          amet, consectetuer adipiscing elit, sed diam nonummy nibh euismod
          tincidunt ut laoreet dolore magna aliquam erat volutpat. Ut wisi enim
          ad minim veniam, quis nostrud exerci tation ullamcorper suscipit
          lobortis nisl ut aliquip ex ea commodo consequat. Duis autem vel eum
          iriure dolor in hendrerit in vulputate velit esse molestie consequat,
          vel illum dolore eu feugiat nulla facilisis at vero eros et accumsan
          et iusto odio dignissim qui blandit praesent luptatum zzril delenit
          augue duis dolore te feugait nulla facilisi. Nam liber tempor cum
          soluta nobis eleifend option congue nihil imperdiet doming id quod
          mazim placerat facer possim assum. Lorem ipsum dolor sit amet,
          consectetuer adipiscing elit, sed diam nonummy nibh euismod tincidunt
          ut laoreet dolore magna aliquam erat volutpat. Ut wisi enim ad minim
          veniam, quis nostrud exerci tation ullamcorper suscipit lobortis nisl
          ut aliquip ex ea commodo consequat. Duis autem vel eum iriure dolor in
          hendrerit in vulputate velit esse molestie consequat, vel illum dolore
          eu feugiat nulla facilisis. At vero eos et accusam et justo duo
          dolores et ea rebum. Stet clita kasd gubergren, no sea takimata
          sanctus est Lorem ipsum dolor sit amet. Lorem ipsum dolor sit amet,
          consetetur sadipscing elitr, sed diam nonumy eirmod tempor invidunt ut
          labore et dolore magna aliquyam erat, sed diam voluptua. At vero eos
          et accusam et justo duo dolores et ea rebum. Stet clita kasd
          gubergren, no sea takimata sanctus est Lorem ipsum dolor sit amet.
          Lorem ipsum dolor sit amet, consetetur sadipscing elitr, At accusam
          aliquyam diam diam dolore dolores duo eirmod eos erat, et nonumy sed
          tempor et et invidunt justo labore Stet clita ea et gubergren, kasd
          magna no rebum. sanctus sea sed takimata ut vero voluptua. est Lorem
          ipsum dolor sit amet. Lorem ipsum dolor sit amet, consetetur
          sadipscing elitr, sed diam nonumy eirmod tempor invidunt ut labore et
          dolore magna aliquyam erat. Consetetur sadipscing elitr, sed diam
          nonumy eirmod tempor invidunt ut labore et dolore magna aliquyam erat,
          sed diam voluptua. At vero eos et accusam et justo duo dolores et ea
          rebum. Stet clita kasd gubergren, no sea takimata sanctus est Lorem
          ipsum dolor sit amet. Lorem ipsum dolor sit amet, consetetur
          sadipscing elitr, sed diam nonumy eirmod tempor invidunt ut labore et
          dolore magna aliquyam erat, sed diam voluptua. At vero eos et accusam
          et justo duo dolores et ea rebum. Stet clita kasd gubergren, no sea
          takimata sanctus est Lorem ipsum dolor sit amet. Lorem ipsum dolor sit
          amet, consetetur sadipscing elitr, sed diam nonumy eirmod tempor
          invidunt ut labore et dolore magna aliquyam erat, sed diam voluptua.
          At vero eos et accusam et justo duo dolores et ea rebum. Stet clita
          kasd gubergren, no sea takimata sanctus. Lorem ipsum dolor sit amet,
          consetetur sadipscing elitr, sed diam nonumy eirmod tempor invidunt ut
          labore et dolore magna aliquyam erat, sed diam voluptua. At vero eos
          et accusam et justo duo dolores et ea rebum. Stet clita kasd
          gubergren, no sea takimata sanctus est Lorem ipsum dolor sit amet.
          Lorem ipsum dolor sit amet, consetetur sadipscing elitr, sed diam
          nonumy eirmod tempor invidunt ut labore et dolore magna aliquyam erat,
          sed diam voluptua. At vero eos et accusam et justo duo dolores et ea
          rebum. Stet clita kasd gubergren, no sea takimata sanctus est Lorem
          ipsum dolor sit amet. Lorem ipsum dolor sit amet, consetetur
          sadipscing elitr, sed diam nonumy eirmod tempor invidunt ut labore et
          dolore magna aliquyam erat, sed diam voluptua. At vero eos et accusam
          et justo duo dolores et ea rebum. Stet clita kasd gubergren, no sea
          takimata sanctus est Lorem ipsum dolor sit amet. Duis autem vel eum
          iriure dolor in hendrerit in vulputate velit esse molestie consequat,
          vel illum dolore eu feugiat nulla facilisis at vero eros et accumsan
          et iusto odio dignissim qui blandit praesent luptatum zzril delenit
          augue duis dolore te feugait nulla facilisi. Lorem ipsum dolor sit
          amet, consectetuer adipiscing elit, sed diam nonummy nibh euismod
          tincidunt ut laoreet dolore magna aliquam erat volutpat. Ut wisi enim
          ad minim veniam, quis nostrud exerci tation ullamcorper suscipit
          lobortis nisl ut aliquip ex ea commodo consequat. Duis autem vel eum
          iriure dolor in hendrerit in vulputate velit esse molestie consequat,
          vel illum dolore eu feugiat nulla facilisis at vero eros et accumsan
          et iusto odio dignissim qui blandit praesent luptatum zzril delenit
          augue duis dolore te feugait nulla facilisi. Nam liber tempor cum
          soluta nobis eleifend option congue nihil imperdiet doming id quod
          mazim placerat facer possim assum. Lorem ipsum dolor sit amet,
          consectetuer adipiscing elit, sed diam nonummy nibh euismod tincidunt
          ut laoreet dolore magna aliquam erat volutpat. Ut wisi enim ad minim
          veniam, quis nostrud exerci tation ullamcorper suscipit lobortis nisl
          ut aliquip ex ea commodo consequat. Duis autem vel eum iriure dolor in
          hendrerit in vulputate velit esse molestie consequat, vel illum dolore
          eu feugiat nulla facilisis. At vero eos et accusam et justo duo
          dolores et ea rebum. Stet clita kasd gubergren, no sea takimata
          sanctus est Lorem ipsum dolor sit amet. Lorem ipsum dolor sit amet,
          consetetur sadipscing elitr, sed diam nonumy eirmod tempor invidunt ut
          labore et dolore magna aliquyam erat, sed diam voluptua. At vero eos
          et accusam et justo duo dolores et ea rebum. Stet clita kasd
          gubergren, no sea takimata sanctus est Lorem
        </Accordion.Content>
      </Accordion.Item>
      <Accordion.Item id="2">
        <Accordion.Header actions={stickyHeaderActions}>
          Scroll Me Abo Season 25/26
        </Accordion.Header>
        <Accordion.Content>
          Lorem ipsum dolor sit amet, consetetur sadipscing elitr, sed diam
          nonumy eirmod tempor invidunt ut labore et dolore magna aliquyam erat,
          sed diam voluptua. At vero eos et accusam et justo duo dolores et ea
          rebum. Stet clita kasd gubergren, no sea takimata sanctus est Lorem
          ipsum dolor sit amet. Lorem ipsum dolor sit amet, consetetur
          sadipscing elitr, sed diam nonumy eirmod tempor invidunt ut labore et
          dolore magna aliquyam erat, sed diam voluptua. At vero eos et accusam
          et justo duo dolores et ea rebum. Stet clita kasd gubergren, no sea
          takimata sanctus est Lorem ipsum dolor sit amet. Lorem ipsum dolor sit
          amet, consetetur sadipscing elitr, sed diam nonumy eirmod tempor
          invidunt ut labore et dolore magna aliquyam erat, sed diam voluptua.
          At vero eos et accusam et justo duo dolores et ea rebum. Stet clita
          kasd gubergren, no sea takimata sanctus est Lorem ipsum dolor sit
          amet. Duis autem vel eum iriure dolor in hendrerit in vulputate velit
          esse molestie consequat, vel illum dolore eu feugiat nulla facilisis
          at vero eros et accumsan et iusto odio dignissim qui blandit praesent
          luptatum zzril delenit augue duis dolore te feugait nulla facilisi.
          Lorem ipsum dolor sit amet, consectetuer adipiscing elit, sed diam
          nonummy nibh euismod tincidunt ut laoreet dolore magna aliquam erat
          volutpat. Ut wisi enim ad minim veniam, quis nostrud exerci tation
          ullamcorper suscipit lobortis nisl ut aliquip ex ea commodo consequat.
          Duis autem vel eum iriure dolor in hendrerit in vulputate velit esse
          molestie consequat, vel illum dolore eu feugiat nulla facilisis at
          vero eros et accumsan et iusto odio dignissim qui blandit praesent
          luptatum zzril delenit augue duis dolore te feugait nulla facilisi.
          Nam liber tempor cum soluta nobis eleifend option congue nihil
          imperdiet doming id quod mazim placerat facer possim assum. Lorem
          ipsum dolor sit amet, consectetuer adipiscing elit, sed diam nonummy
          nibh euismod tincidunt ut laoreet dolore magna aliquam erat volutpat.
          Ut wisi enim ad minim veniam, quis nostrud exerci tation ullamcorper
          suscipit lobortis nisl ut aliquip ex ea commodo consequat. Duis autem
          vel eum iriure dolor in hendrerit in vulputate velit esse molestie
          consequat, vel illum dolore eu feugiat nulla facilisis. At vero eos et
          accusam et justo duo dolores et ea rebum. Stet clita kasd gubergren,
          no sea takimata sanctus est Lorem ipsum dolor sit amet. Lorem ipsum
          dolor sit amet, consetetur sadipscing elitr, sed diam nonumy eirmod
          tempor invidunt ut labore et dolore magna aliquyam erat, sed diam
          voluptua. At vero eos et accusam et justo duo dolores et ea rebum.
          Stet clita kasd gubergren, no sea takimata sanctus est Lorem ipsum
          dolor sit amet. Lorem ipsum dolor sit amet, consetetur sadipscing
          elitr, At accusam aliquyam diam diam dolore dolores duo eirmod eos
          erat, et nonumy sed tempor et et invidunt justo labore Stet clita ea
          et gubergren, kasd magna no rebum. sanctus sea sed takimata ut vero
          voluptua. est Lorem ipsum dolor sit amet. Lorem ipsum dolor sit amet,
          consetetur sadipscing elitr, sed diam nonumy eirmod tempor invidunt ut
          labore et dolore magna aliquyam erat. Consetetur sadipscing elitr, sed
          diam nonumy eirmod tempor invidunt ut labore et dolore magna aliquyam
          erat, sed diam voluptua. At vero eos et accusam et justo duo dolores
          et ea rebum. Stet clita kasd gubergren, no sea takimata sanctus est
          Lorem ipsum dolor sit amet. Lorem ipsum dolor sit amet, consetetur
          sadipscing elitr, sed diam nonumy eirmod tempor invidunt ut labore et
          dolore magna aliquyam erat, sed diam voluptua. At vero eos et accusam
          et justo duo dolores et ea rebum. Stet clita kasd gubergren, no sea
          takimata sanctus est Lorem ipsum dolor sit amet. Lorem ipsum dolor sit
          amet, consetetur sadipscing elitr, sed diam nonumy eirmod tempor
          invidunt ut labore et dolore magna aliquyam erat, sed diam voluptua.
          At vero eos et accusam et justo duo dolores et ea rebum. Stet clita
          kasd gubergren, no sea takimata sanctus. Lorem ipsum dolor sit amet,
          consetetur sadipscing elitr, sed diam nonumy eirmod tempor invidunt ut
          labore et dolore magna aliquyam erat, sed diam voluptua. At vero eos
          et accusam et justo duo dolores et ea rebum. Stet clita kasd
          gubergren, no sea takimata sanctus est Lorem ipsum dolor sit amet.
          Lorem ipsum dolor sit amet, consetetur sadipscing elitr, sed diam
          nonumy eirmod tempor invidunt ut labore et dolore magna aliquyam erat,
          sed diam voluptua. At vero eos et accusam et justo duo dolores et ea
          rebum. Stet clita kasd gubergren, no sea takimata sanctus est Lorem
          ipsum dolor sit amet. Lorem ipsum dolor sit amet, consetetur
          sadipscing elitr, sed diam nonumy eirmod tempor invidunt ut labore et
          dolore magna aliquyam erat, sed diam voluptua. At vero eos et accusam
          et justo duo dolores et ea rebum. Stet clita kasd gubergren, no sea
          takimata sanctus est Lorem ipsum dolor sit amet. Duis autem vel eum
          iriure dolor in hendrerit in vulputate velit esse molestie consequat,
          vel illum dolore eu feugiat nulla facilisis at vero eros et accumsan
          et iusto odio dignissim qui blandit praesent luptatum zzril delenit
          augue duis dolore te feugait nulla facilisi. Lorem ipsum dolor sit
          amet, consectetuer adipiscing elit, sed diam nonummy nibh euismod
          tincidunt ut laoreet dolore magna aliquam erat volutpat. Ut wisi enim
          ad minim veniam, quis nostrud exerci tation ullamcorper suscipit
          lobortis nisl ut aliquip ex ea commodo consequat. Duis autem vel eum
          iriure dolor in hendrerit in vulputate velit esse molestie consequat,
          vel illum dolore eu feugiat nulla facilisis at vero eros et accumsan
          et iusto odio dignissim qui blandit praesent luptatum zzril delenit
          augue duis dolore te feugait nulla facilisi. Nam liber tempor cum
          soluta nobis eleifend option congue nihil imperdiet doming id quod
          mazim placerat facer possim assum. Lorem ipsum dolor sit amet,
          consectetuer adipiscing elit, sed diam nonummy nibh euismod tincidunt
          ut laoreet dolore magna aliquam erat volutpat. Ut wisi enim ad minim
          veniam, quis nostrud exerci tation ullamcorper suscipit lobortis nisl
          ut aliquip ex ea commodo consequat. Duis autem vel eum iriure dolor in
          hendrerit in vulputate velit esse molestie consequat, vel illum dolore
          eu feugiat nulla facilisis. At vero eos et accusam et justo duo
          dolores et ea rebum. Stet clita kasd gubergren, no sea takimata
          sanctus est Lorem ipsum dolor sit amet. Lorem ipsum dolor sit amet,
          consetetur sadipscing elitr, sed diam nonumy eirmod tempor invidunt ut
          labore et dolore magna aliquyam erat, sed diam voluptua. At vero eos
          et accusam et justo duo dolores et ea rebum. Stet clita kasd
          gubergren, no sea takimata sanctus est Lorem ipsum dolor sit amet.
          Lorem ipsum dolor sit amet, consetetur sadipscing elitr, At accusam
          aliquyam diam diam dolore dolores duo eirmod eos erat, et nonumy sed
          tempor et et invidunt justo labore Stet clita ea et gubergren, kasd
          magna no rebum. sanctus sea sed takimata ut vero voluptua. est Lorem
          ipsum dolor sit amet. Lorem ipsum dolor sit amet, consetetur
          sadipscing elitr, sed diam nonumy eirmod tempor invidunt ut labore et
          dolore magna aliquyam erat. Consetetur sadipscing elitr, sed diam
          nonumy eirmod tempor invidunt ut labore et dolore magna aliquyam erat,
          sed diam voluptua. At vero eos et accusam et justo duo dolores et ea
          rebum. Stet clita kasd gubergren, no sea takimata sanctus est Lorem
          ipsum dolor sit amet. Lorem ipsum dolor sit amet, consetetur
          sadipscing elitr, sed diam nonumy eirmod tempor invidunt ut labore et
          dolore magna aliquyam erat, sed diam voluptua. At vero eos et accusam
          et justo duo dolores et ea rebum. Stet clita kasd gubergren, no sea
          takimata sanctus est Lorem ipsum dolor sit amet. Lorem ipsum dolor sit
          amet, consetetur sadipscing elitr, sed diam nonumy eirmod tempor
          invidunt ut labore et dolore magna aliquyam erat, sed diam voluptua.
          At vero eos et accusam et justo duo dolores et ea rebum. Stet clita
          kasd gubergren, no sea takimata sanctus. Lorem ipsum dolor sit amet,
          consetetur sadipscing elitr, sed diam nonumy eirmod tempor invidunt ut
          labore et dolore magna aliquyam erat, sed diam voluptua. At vero eos
          et accusam et justo duo dolores et ea rebum.
        </Accordion.Content>
      </Accordion.Item>
    </Accordion>
  ),
});

export const StickyHeaderScrollContainer = meta.story({
  tags: ['component-test'],
  parameters: {
    controls: { exclude: ['iconPosition'] },
    chromatic: { disableSnapshot: true },
  },
  render: args => (
    <Scrollable height="150px">
      <Accordion
        {...args}
        stickyHeader
        iconPosition="left"
        defaultExpandedKeys={['1']}
      >
        <Accordion.Item id="1">
          <Accordion.Header actions={stickyHeaderActions}>
            Symfonie Abo 2025/2026
          </Accordion.Header>
          <Accordion.Content>
            <Stack space={4}>
              <Text>
                Scroll inside this box: the header stays pinned to the top while
                the text below moves underneath it.
              </Text>
              <Text>{stickyScrollParagraph}</Text>
              <Text>{stickyScrollParagraph}</Text>
              <Text>{stickyScrollParagraph}</Text>
              <Text>{stickyScrollParagraph}</Text>
              <Text>{stickyScrollParagraph}</Text>
              <Text>{stickyScrollParagraph}</Text>
            </Stack>
          </Accordion.Content>
        </Accordion.Item>
      </Accordion>
    </Scrollable>
  ),
});

StickyHeaderScrollContainer.test(
  'keeps the header pinned to the top of the scroll container while scrolling',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas }) => {
    const trigger = canvas.getByRole('button', {
      name: /Symfonie Abo 2025\/2026/i,
    });

    // `Scrollable` is the nearest `.overflow-auto` ancestor; the accordion's
    // own header wrapper is the nearest `.sticky` ancestor (closer than
    // `Scrollable`, which also carries `sticky`).
    const scrollContainer = trigger.closest('.overflow-auto') as HTMLElement;
    const stickyWrapper = trigger.closest('.sticky') as HTMLElement;

    expect(scrollContainer.scrollHeight).toBeGreaterThan(
      scrollContainer.clientHeight
    );

    scrollContainer.scrollTop = 120;
    expect(scrollContainer.scrollTop).toBeGreaterThan(0);

    // With the fix the header clamps to the top of the scroll viewport instead
    // of scrolling away with the panel content.
    const headerTop = stickyWrapper.getBoundingClientRect().top;
    const containerTop = scrollContainer.getBoundingClientRect().top;
    expect(Math.abs(headerTop - containerTop)).toBeLessThan(5);
  }
);

export const IconPositionLeft = meta.story({
  parameters: {
    controls: { exclude: ['iconPosition'] },
  },
  render: args => (
    <Accordion {...args} iconPosition="left">
      <Accordion.Item id="1">
        <Accordion.Header>Settings</Accordion.Header>
        <Accordion.Content>
          <Headline level={3}>Some setting options</Headline>
        </Accordion.Content>
      </Accordion.Item>
      <Accordion.Item id="2">
        <Accordion.Header>Settings</Accordion.Header>
        <Accordion.Content>
          <Headline level={3}>Some setting options</Headline>
        </Accordion.Content>
      </Accordion.Item>
      <Accordion.Item id="3">
        <Accordion.Header>Settings</Accordion.Header>
        <Accordion.Content>
          <Headline level={3}>Some setting options</Headline>
        </Accordion.Content>
      </Accordion.Item>
    </Accordion>
  ),
});

Basic.test(
  'Keyboard focus draws an inset ring that clears 3:1 on the header',
  { parameters: { chromatic: { disableSnapshot: false } } },
  async ({ canvas, userEvent }) => {
    const header = await canvas.findByRole('button', { name: 'Informations' });

    header.focus();
    await userEvent.tab();

    await userEvent.tab({ shift: true });

    await expect(header).toHaveFocus();
    await waitFor(() => expectInsetFocusRingContrast(header));
  }
);

// An unpadded `Scrollable` clips anything past its edge, so the header must
// not overhang the column, or its inset ring loses a side.
StickyHeaderScrollContainer.test(
  'Keeps the header and its focus ring inside the scroll container',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas, userEvent }) => {
    const header = canvas.getByRole('button', {
      name: /Symfonie Abo 2025\/2026/i,
    });
    const scroller = header.closest('.overflow-auto') as HTMLElement;

    header.focus();
    await userEvent.tab();

    await userEvent.tab({ shift: true });

    const box = header.getBoundingClientRect();
    const frame = scroller.getBoundingClientRect();
    await expect(header).toHaveFocus();
    expect(box.left).toBeGreaterThanOrEqual(frame.left);
    expect(box.right).toBeLessThanOrEqual(frame.right);
    await waitFor(() => expectInsetFocusRingContrast(header));
  }
);

// Spacing
// ---------------
const spacingTokens = [
  undefined,
  'collapsed',
  'padding-tight',
  'padding-snug',
  'padding-regular',
  'padding-relaxed',
  'padding-loose',
];

const spacingArgTypes = {
  space: {
    control: { type: 'select' },
    options: [
      undefined,
      'collapsed',
      'tight',
      'related',
      'regular',
      'group',
      'section',
    ],
  },
  p: {
    control: { type: 'select' },
    options: [
      undefined,
      'collapsed',
      'square-regular',
      'squish-regular',
      'stretch-regular',
    ],
  },
  px: { control: { type: 'select' }, options: spacingTokens },
  py: { control: { type: 'select' }, options: spacingTokens },
} as const;

const spacingItems = [
  <Accordion.Item key="tickets" id="tickets">
    <Accordion.Header>Tickets</Accordion.Header>
    <Accordion.Content>
      <TextField label="First name" />
      <TextField label="Last name" />
    </Accordion.Content>
  </Accordion.Item>,
  <Accordion.Item key="delivery" id="delivery">
    <Accordion.Header>Delivery</Accordion.Header>
    <Accordion.Content>
      <TextField label="Street" />
      <TextField label="City" />
    </Accordion.Content>
  </Accordion.Item>,
];

export const Spacing = meta.story({
  tags: ['component-test'],
  argTypes: spacingArgTypes,
  args: { defaultExpandedKeys: ['tickets'] },
  render: args => <Accordion {...args}>{spacingItems}</Accordion>,
});

export const SpacingInBledPanel = meta.story({
  tags: ['component-test'],
  argTypes: spacingArgTypes,
  args: { defaultExpandedKeys: ['tickets'] },
  render: args => (
    <Panel>
      <Panel.Header>
        <Title>Order</Title>
      </Panel.Header>
      <Panel.Content bleed>
        <Accordion {...args}>{spacingItems}</Accordion>
      </Panel.Content>
    </Panel>
  ),
});

// The spacing props travel as CSS variables, but every Accordion declares its
// own defaults, so a nested Accordion starts from the theme's padding again.
export const SpacingNested = meta.story({
  argTypes: spacingArgTypes,
  args: { defaultExpandedKeys: ['outer'], py: 'padding-relaxed' },
  tags: ['component-test'],
  render: args => (
    <Accordion {...args}>
      <Accordion.Item id="outer">
        <Accordion.Header>Event</Accordion.Header>
        <Accordion.Content>
          <Accordion defaultExpandedKeys={['inner']}>
            <Accordion.Item id="inner">
              <Accordion.Header>
                Nested, with its own default padding
              </Accordion.Header>
              <Accordion.Content>
                <Text>Nested content</Text>
              </Accordion.Content>
            </Accordion.Item>
          </Accordion>
        </Accordion.Content>
      </Accordion.Item>
    </Accordion>
  ),
});

const rem = () =>
  parseFloat(getComputedStyle(document.documentElement).fontSize);
const step = (n: number) => n * 0.25 * rem();

const paddingOf = (el: Element) => {
  const s = getComputedStyle(el);
  return {
    top: parseFloat(s.paddingTop),
    right: parseFloat(s.paddingRight),
    bottom: parseFloat(s.paddingBottom),
    left: parseFloat(s.paddingLeft),
  };
};

// `Accordion.Content` renders its children inside the disclosure panel, which
// the header points at with `aria-controls`.
const contentOf = (header: HTMLElement) =>
  document.getElementById(header.getAttribute('aria-controls')!)!
    .firstElementChild as HTMLElement;

// Where the header title and the content's children start, horizontally.
const textStart = (el: HTMLElement) =>
  el.getBoundingClientRect().left + paddingOf(el).left;

Spacing.test(
  'Default variant keeps its default padding without spacing props',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas }) => {
    const header = await canvas.findByRole('button', { name: 'Tickets' });
    const content = contentOf(header);

    await expect(paddingOf(header)).toMatchObject({
      top: step(2),
      bottom: step(2),
      left: step(2),
    });
    await expect(paddingOf(content)).toEqual({
      top: step(1),
      right: step(2),
      bottom: step(2),
      left: step(2),
    });
    await expect(getComputedStyle(content).display).toBe('block');
  }
);

Spacing.test(
  'Card variant keeps its default padding without spacing props',
  {
    parameters: { chromatic: { disableSnapshot: true } },
    args: { variant: 'card' },
  },
  async ({ canvas }) => {
    const header = await canvas.findByRole('button', { name: 'Tickets' });
    const content = contentOf(header);

    await expect(paddingOf(header)).toMatchObject({
      top: step(2),
      bottom: step(2),
      left: step(4),
      right: step(4),
    });
    await expect(paddingOf(content)).toEqual({
      top: step(1),
      right: step(4),
      bottom: step(2),
      left: step(4),
    });
    await expect(getComputedStyle(content).display).toBe('block');
  }
);

Spacing.test(
  'space sets the gap between content children',
  {
    parameters: { chromatic: { disableSnapshot: true } },
    args: { space: 'related' },
  },
  async ({ canvas }) => {
    const header = await canvas.findByRole('button', { name: 'Tickets' });
    const content = contentOf(header);

    await expect(getComputedStyle(content).display).toBe('flex');
    await expect(getComputedStyle(content).flexDirection).toBe('column');
    await expect(getComputedStyle(content).rowGap).toBe(`${step(2)}px`);
  }
);

Spacing.test(
  'py sets the vertical content padding and leaves the header alone',
  {
    parameters: { chromatic: { disableSnapshot: true } },
    args: { py: 'padding-relaxed' },
  },
  async ({ canvas }) => {
    const header = await canvas.findByRole('button', { name: 'Tickets' });

    await expect(paddingOf(contentOf(header))).toMatchObject({
      top: step(4),
      bottom: step(4),
      left: step(2),
    });
    await expect(paddingOf(header)).toMatchObject({
      top: step(2),
      bottom: step(2),
    });
  }
);

Spacing.test(
  'px moves header and content together',
  {
    parameters: { chromatic: { disableSnapshot: true } },
    args: { px: 'padding-loose' },
  },
  async ({ canvas }) => {
    const header = await canvas.findByRole('button', { name: 'Tickets' });
    const content = contentOf(header);

    await expect(paddingOf(content)).toMatchObject({
      left: step(6),
      right: step(6),
      top: step(1),
    });
    await expect(textStart(header)).toBeCloseTo(textStart(content), 1);
  }
);

Spacing.test(
  'px also applies to the card variant',
  {
    parameters: { chromatic: { disableSnapshot: true } },
    args: { variant: 'card', px: 'padding-snug' },
  },
  async ({ canvas }) => {
    const header = await canvas.findByRole('button', { name: 'Tickets' });

    await expect(paddingOf(header)).toMatchObject({
      left: step(2),
      right: step(2),
    });
    await expect(paddingOf(contentOf(header))).toMatchObject({
      left: step(2),
      right: step(2),
    });
  }
);

Spacing.test(
  'p splits an inset token into px and py',
  {
    parameters: { chromatic: { disableSnapshot: true } },
    args: { p: 'squish-regular' },
  },
  async ({ canvas }) => {
    const header = await canvas.findByRole('button', { name: 'Tickets' });

    await expect(paddingOf(contentOf(header))).toEqual({
      top: step(2),
      right: step(3),
      bottom: step(2),
      left: step(3),
    });
    await expect(paddingOf(header)).toMatchObject({
      top: step(2),
      left: step(3),
    });
  }
);

Spacing.test(
  'p accepts collapsed',
  {
    parameters: { chromatic: { disableSnapshot: true } },
    args: { p: 'collapsed' },
  },
  async ({ canvas }) => {
    const header = await canvas.findByRole('button', { name: 'Tickets' });

    await expect(paddingOf(contentOf(header))).toEqual({
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
    });
  }
);

Spacing.test(
  'p accepts a numeric scale value',
  {
    parameters: { chromatic: { disableSnapshot: true } },
    args: { p: 5 },
  },
  async ({ canvas }) => {
    const header = await canvas.findByRole('button', { name: 'Tickets' });

    await expect(paddingOf(contentOf(header))).toEqual({
      top: step(5),
      right: step(5),
      bottom: step(5),
      left: step(5),
    });
  }
);

Spacing.test(
  'A consumer style still applies next to the spacing props',
  {
    parameters: { chromatic: { disableSnapshot: true } },
    args: { py: 'padding-relaxed', style: { maxWidth: '300px' } },
  },
  async ({ canvas, canvasElement }) => {
    const header = await canvas.findByRole('button', { name: 'Tickets' });
    // The root is the element that carries the spacing variables.
    const root = canvasElement.querySelector<HTMLElement>(
      '[style*="--accordion-pt"]'
    )!;

    await expect(root.style.maxWidth).toBe('300px');
    await expect(paddingOf(contentOf(header)).top).toBe(step(4));
  }
);

Spacing.test(
  'A consumer style function still applies next to the spacing props',
  {
    parameters: { chromatic: { disableSnapshot: true } },
    args: { py: 'padding-relaxed', style: () => ({ maxWidth: '300px' }) },
  },
  async ({ canvas, canvasElement }) => {
    const header = await canvas.findByRole('button', { name: 'Tickets' });
    // The root is the element that carries the spacing variables.
    const root = canvasElement.querySelector<HTMLElement>(
      '[style*="--accordion-pt"]'
    )!;

    await expect(root.style.maxWidth).toBe('300px');
    await expect(paddingOf(contentOf(header)).top).toBe(step(4));
  }
);

Spacing.test(
  'The panel opens to the full padded height',
  {
    parameters: { chromatic: { disableSnapshot: true } },
    args: { py: 'padding-loose', defaultExpandedKeys: [] },
  },
  async ({ canvas, userEvent }) => {
    const header = await canvas.findByRole('button', { name: 'Tickets' });

    await userEvent.click(header);

    const content = contentOf(header);
    const panel = content.parentElement!;
    await waitFor(() =>
      expect(panel.getBoundingClientRect().height).toBeCloseTo(
        content.getBoundingClientRect().height,
        0
      )
    );
    await expect(paddingOf(content).bottom).toBe(step(6));
  }
);

SpacingInBledPanel.test(
  'Without px, header and content follow the bleed inset',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas }) => {
    const header = await canvas.findByRole('button', { name: 'Tickets' });
    const title = canvas.getByRole('heading', { name: 'Order' });

    await expect(textStart(contentOf(header))).toBeCloseTo(
      title.getBoundingClientRect().left,
      0
    );
    await expect(textStart(header)).toBeCloseTo(
      textStart(contentOf(header)),
      0
    );
  }
);

SpacingInBledPanel.test(
  'An explicit px wins over the bleed inset',
  {
    parameters: { chromatic: { disableSnapshot: true } },
    args: { px: 'padding-loose' },
  },
  async ({ canvas }) => {
    const header = await canvas.findByRole('button', { name: 'Tickets' });
    const content = contentOf(header);

    await expect(paddingOf(content).left).toBe(step(6));
    await expect(textStart(header)).toBeCloseTo(textStart(content), 0);
  }
);

SpacingInBledPanel.test(
  'px="collapsed" keeps header text aligned with the content',
  {
    parameters: { chromatic: { disableSnapshot: true } },
    args: { px: 'collapsed' },
  },
  async ({ canvas }) => {
    const header = await canvas.findByRole('button', { name: 'Tickets' });
    const content = contentOf(header);

    await expect(paddingOf(content).left).toBe(0);
    await expect(textStart(header)).toBeCloseTo(textStart(content), 0);
  }
);

SpacingNested.test(
  'A nested Accordion keeps its own default padding',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas }) => {
    const outer = await canvas.findByRole('button', { name: 'Event' });
    const inner = canvas.getByRole('button', {
      name: 'Nested, with its own default padding',
    });

    await expect(paddingOf(contentOf(outer)).top).toBe(step(4));
    await expect(paddingOf(contentOf(inner))).toMatchObject({
      top: step(1),
      bottom: step(2),
    });
  }
);

// The panel clips its overflow for the height animation. With no vertical
// padding, the focus ring of the last field would lose its bottom edge.
// Firefox runs this test, so it must not count on a property Safari lacks.
Spacing.test(
  'py="collapsed" keeps the focus ring of the last field visible',
  {
    parameters: { chromatic: { disableSnapshot: true } },
    args: { py: 'collapsed' },
  },
  async ({ canvas, userEvent }) => {
    const header = await canvas.findByRole('button', { name: 'Tickets' });
    const panel = contentOf(header).parentElement!;
    const last = canvas.getByLabelText('Last name');

    last.focus();
    await userEvent.tab({ shift: true });
    await userEvent.tab();
    await expect(last).toHaveFocus();

    // The ring is drawn by the nearest ancestor with an outline.
    let ringed: HTMLElement = last;
    while (getComputedStyle(ringed).outlineStyle === 'none') {
      ringed = ringed.parentElement!;
    }

    await waitFor(() => {
      const ring = getComputedStyle(ringed);
      const ringBottom =
        ringed.getBoundingClientRect().bottom +
        parseFloat(ring.outlineOffset) +
        parseFloat(ring.outlineWidth);
      // Not clipped at all, without relying on `overflow-clip-margin`, which
      // Safari does not support.
      const clips = getComputedStyle(panel).overflowY !== 'visible';

      expect(
        clips ? ringBottom - panel.getBoundingClientRect().bottom : 0
      ).toBeLessThanOrEqual(0);
    });
  }
);

SpacingNested.test(
  'A nested Accordion without space keeps block flow',
  {
    parameters: { chromatic: { disableSnapshot: true } },
    args: { space: 'related' },
  },
  async ({ canvas }) => {
    const outer = await canvas.findByRole('button', { name: 'Event' });
    const inner = canvas.getByRole('button', {
      name: 'Nested, with its own default padding',
    });

    await expect(getComputedStyle(contentOf(outer)).display).toBe('flex');
    await expect(getComputedStyle(contentOf(inner)).display).toBe('block');
  }
);
