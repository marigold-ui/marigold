import { Accordion, TextField } from '@marigold/components';

export default () => (
  <Accordion
    py="padding-regular"
    space="related"
    defaultExpandedKeys={['buyer']}
  >
    <Accordion.Item id="buyer">
      <Accordion.Header>Buyer</Accordion.Header>
      <Accordion.Content>
        <TextField label="First name" />
        <TextField label="Last name" />
        <TextField label="Email" type="email" />
      </Accordion.Content>
    </Accordion.Item>
    <Accordion.Item id="delivery">
      <Accordion.Header>Delivery</Accordion.Header>
      <Accordion.Content>
        <TextField label="Street" />
        <TextField label="City" />
      </Accordion.Content>
    </Accordion.Item>
  </Accordion>
);
