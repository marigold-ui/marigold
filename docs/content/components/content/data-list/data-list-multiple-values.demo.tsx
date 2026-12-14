import { DataList, Panel, Title } from '@marigold/components';

export default () => (
  <div className="max-w-sm">
    <Panel>
      <Panel.Header>
        <Title>Seats</Title>
      </Panel.Header>
      <Panel.Content>
        <DataList>
          <DataList.Item>
            <DataList.Label>Block B, Row 4</DataList.Label>
            <DataList.Value>Seat 12</DataList.Value>
            <DataList.Value>Seat 13</DataList.Value>
            <DataList.Value>Seat 14</DataList.Value>
          </DataList.Item>
          <DataList.Item>
            <DataList.Label>Entrance</DataList.Label>
            <DataList.Value>Gate C</DataList.Value>
          </DataList.Item>
        </DataList>
      </Panel.Content>
    </Panel>
  </div>
);
