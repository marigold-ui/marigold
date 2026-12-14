import { DataList, Headline, Panel, Text, Title } from '@marigold/components';

export default () => (
  <Panel>
    <Panel.Header>
      <Title>Check your order</Title>
    </Panel.Header>
    <Panel.Content>
      <DataList.Group>
        <Headline level={3}>Tickets</Headline>
        <DataList alignValue="left">
          <DataList.Item>
            <DataList.Label>Event</DataList.Label>
            <DataList.Value>
              <Text>Riverside Jazz Night</Text>
              <Text variant="muted" fontSize="sm">
                Sat, 12 Dec 2026, 19:00, Hillcrest Open Pavilion
              </Text>
            </DataList.Value>
          </DataList.Item>
          <DataList.Item>
            <DataList.Label>Tickets</DataList.Label>
            <DataList.Value>2 × Category 1, Block B, Row 4</DataList.Value>
          </DataList.Item>
          <DataList.Item>
            <DataList.Label>Delivery</DataList.Label>
            <DataList.Value>Mobile ticket</DataList.Value>
          </DataList.Item>
        </DataList>
        <Headline level={3}>Your details</Headline>
        <DataList alignValue="left">
          <DataList.Item>
            <DataList.Label>Email</DataList.Label>
            <DataList.Value>jana.weber@example.com</DataList.Value>
          </DataList.Item>
          <DataList.Item>
            <DataList.Label>Billing address</DataList.Label>
            <DataList.Value>
              Jana Weber
              <br />
              Uferweg 12
              <br />
              12345 Riverside
            </DataList.Value>
          </DataList.Item>
          <DataList.Item>
            <DataList.Label>Payment method</DataList.Label>
            <DataList.Value>Credit card ending in 4242</DataList.Value>
          </DataList.Item>
        </DataList>
      </DataList.Group>
    </Panel.Content>
  </Panel>
);
