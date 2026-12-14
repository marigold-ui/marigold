import { DataList, NumericFormat, Panel, Title } from '@marigold/components';

export default () => (
  <Panel>
    <Panel.Header>
      <Title>Ticket, Gospel Choir Concert</Title>
    </Panel.Header>
    <Panel.Content>
      <DataList orientation="vertical">
        <DataList.Item>
          <DataList.Label>Entrance</DataList.Label>
          <DataList.Value>Gate C</DataList.Value>
        </DataList.Item>
        <DataList.Item>
          <DataList.Label>Block</DataList.Label>
          <DataList.Value>B</DataList.Value>
        </DataList.Item>
        <DataList.Item>
          <DataList.Label>Row</DataList.Label>
          <DataList.Value>4</DataList.Value>
        </DataList.Item>
        <DataList.Item>
          <DataList.Label>Seat</DataList.Label>
          <DataList.Value>12</DataList.Value>
        </DataList.Item>
        <DataList.Item>
          <DataList.Label>Price category</DataList.Label>
          <DataList.Value>Standard</DataList.Value>
        </DataList.Item>
        <DataList.Item>
          <DataList.Label>Price</DataList.Label>
          <DataList.Value>
            <NumericFormat style="currency" currency="EUR" value={30} />
          </DataList.Value>
        </DataList.Item>
      </DataList>
    </Panel.Content>
  </Panel>
);
