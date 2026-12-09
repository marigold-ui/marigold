import {
  Columns,
  Divider,
  Panel,
  Stack,
  Text,
  Title,
} from '@marigold/components';

export default () => (
  <Panel>
    <Panel.Header>
      <Title>Booking summary</Title>
    </Panel.Header>
    <Panel.Content>
      <Stack space="regular">
        <Columns columns={[1, 1]} space="regular" collapseAt="30em">
          <Stack space="related">
            <Text weight="bold">Tickets</Text>
            <Divider />
            <Text>2 × Standing, 1 × Balcony</Text>
          </Stack>
          <Stack space="related">
            <Text weight="bold">Payment</Text>
            <Divider />
            <Text>Paid by card</Text>
          </Stack>
        </Columns>
        <Divider />
        <Text>Total: 146,00 €</Text>
      </Stack>
    </Panel.Content>
  </Panel>
);
