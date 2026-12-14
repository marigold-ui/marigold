import { Badge, DataList, Panel, Title } from '@marigold/components';

export default () => (
  <Panel>
    <Panel.Header>
      <Title>Overview</Title>
    </Panel.Header>
    <Panel.Content>
      <DataList orientation="vertical">
        <DataList.Item>
          <DataList.Label>Date</DataList.Label>
          <DataList.Value>Sat, 12 Dec 2026</DataList.Value>
        </DataList.Item>
        <DataList.Item>
          <DataList.Label>Doors</DataList.Label>
          <DataList.Value>19:00</DataList.Value>
        </DataList.Item>
        <DataList.Item>
          <DataList.Label>Venue</DataList.Label>
          <DataList.Value>Hillcrest Open Pavilion</DataList.Value>
        </DataList.Item>
        <DataList.Item>
          <DataList.Label>Capacity</DataList.Label>
          <DataList.Value>1,700</DataList.Value>
        </DataList.Item>
        <DataList.Item>
          <DataList.Label>Organiser</DataList.Label>
          <DataList.Value>Riverside Events GmbH</DataList.Value>
        </DataList.Item>
        <DataList.Item>
          <DataList.Label>Status</DataList.Label>
          <DataList.Value>
            <Badge variant="success">On sale</Badge>
          </DataList.Value>
        </DataList.Item>
      </DataList>
    </Panel.Content>
  </Panel>
);
