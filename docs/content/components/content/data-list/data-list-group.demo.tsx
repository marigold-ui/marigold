import { DataList, Headline, Panel, Title } from '@marigold/components';

export default () => (
  <Panel>
    <Panel.Header>
      <Title>Check and save</Title>
    </Panel.Header>
    <Panel.Content>
      <DataList.Group>
        <Headline level={3}>Source</Headline>
        <DataList alignValue="left">
          <DataList.Item>
            <DataList.Label>Subscription</DataList.Label>
            <DataList.Value>Season 2026/27</DataList.Value>
          </DataList.Item>
          <DataList.Item>
            <DataList.Label>Bundles</DataList.Label>
            <DataList.Value>4 of 4</DataList.Value>
          </DataList.Item>
        </DataList>
        <Headline level={3}>Bookings</Headline>
        <DataList alignValue="left">
          <DataList.Item>
            <DataList.Label>Internal bookings</DataList.Label>
            <DataList.Value>Copied as reservations</DataList.Value>
          </DataList.Item>
          <DataList.Item>
            <DataList.Label>Filter</DataList.Label>
            <DataList.Value>Only paid orders</DataList.Value>
          </DataList.Item>
        </DataList>
      </DataList.Group>
    </Panel.Content>
  </Panel>
);
