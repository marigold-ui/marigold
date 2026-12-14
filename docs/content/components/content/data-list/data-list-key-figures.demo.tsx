import { DataList, NumericFormat, Panel, Title } from '@marigold/components';

export default () => (
  <Panel>
    <Panel.Header>
      <Title>Last 30 days</Title>
    </Panel.Header>
    <Panel.Content>
      <DataList orientation="vertical" size="large">
        <DataList.Item>
          <DataList.Label>Events on sale</DataList.Label>
          <DataList.Value>
            <NumericFormat value={26} />
          </DataList.Value>
        </DataList.Item>
        <DataList.Item>
          <DataList.Label>Tickets sold</DataList.Label>
          <DataList.Value>
            <NumericFormat value={8540} />
          </DataList.Value>
        </DataList.Item>
        <DataList.Item>
          <DataList.Label>Revenue</DataList.Label>
          <DataList.Value>
            <NumericFormat
              value={212760}
              style="currency"
              currency="EUR"
              maximumFractionDigits={0}
            />
          </DataList.Value>
        </DataList.Item>
      </DataList>
    </Panel.Content>
  </Panel>
);
